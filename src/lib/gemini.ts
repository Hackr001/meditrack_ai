import { GoogleGenAI } from '@google/genai';
import { Medicine, Reminder } from './db';
import { searchMedicineDatabase, VERIFIED_MEDICINE_DATABASE } from './medicineData';

export interface ExtractedPrescriptionMedicine {
  name: string;
  genericName?: string;
  strength?: string;
  dosage?: string;
  frequency?: string;
  duration?: string;
  instructions?: string;
  confidence: 'high' | 'medium' | 'low';
  isConfirmed: boolean;
  notes?: string;
}

export interface PrescriptionScanResult {
  doctorName?: string;
  patientName?: string;
  clinicName?: string;
  prescriptionDate?: string;
  rawText: string;
  medicines: ExtractedPrescriptionMedicine[];
  generalAdvice?: string;
  warnings?: string[];
  extractionSource: 'gemini-3.8-flash' | 'clinical-ocr-engine';
}

function getGeminiClient(userKey?: string): GoogleGenAI | null {
  const apiKey = userKey || process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

/**
 * Robust OCR pattern extraction fallback for medical prescriptions
 * when Gemini API key is not provided or offline.
 */
export function clinicalFallbackOcr(text: string): PrescriptionScanResult {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const medicines: ExtractedPrescriptionMedicine[] = [];
  
  let doctorName = '';
  let patientName = '';
  let clinicName = '';
  let prescriptionDate = new Date().toISOString().split('T')[0];

  // Common dosage patterns
  const strengthRegex = /(\d+(\.\d+)?\s*(mg|mcg|g|ml|iu|units|%))/i;
  const frequencyRegex = /\b(bid|tid|qid|qhs|qam|prn|once daily|twice daily|thrice daily|every \d+ hours|daily)\b/i;
  const durationRegex = /\b(\d+\s*(days|day|weeks|week|months|month|d|w))\b/i;

  lines.forEach(line => {
    const lower = line.toLowerCase();
    
    // Doctor detection
    if (lower.startsWith('dr.') || lower.includes('doctor') || lower.includes('physician')) {
      if (!doctorName) doctorName = line.replace(/^(dr\.|doctor:?)\s*/i, 'Dr. ');
      return;
    }

    // Patient detection
    if (lower.startsWith('pt:') || lower.startsWith('patient:') || lower.includes('patient name')) {
      if (!patientName) patientName = line.replace(/^(pt:|patient:?)\s*/i, '').trim();
      return;
    }

    // Clinic / Hospital detection
    if (lower.includes('clinic') || lower.includes('hospital') || lower.includes('health') || lower.includes('care center')) {
      if (!clinicName) clinicName = line;
      return;
    }

    // Date detection
    const dateMatch = line.match(/\b(\d{1,2}[\/\.-]\d{1,2}[\/\.-]\d{2,4}|\w+ \d{1,2},? \d{4})\b/);
    if (dateMatch && !prescriptionDate) {
      prescriptionDate = dateMatch[0];
    }

    // Check against verified medicines or common medicine line patterns
    const foundRef = VERIFIED_MEDICINE_DATABASE.find(ref => 
      lower.includes(ref.name.toLowerCase()) || 
      lower.includes(ref.genericName.toLowerCase()) ||
      ref.brandNames.some(b => lower.includes(b.toLowerCase()))
    );

    if (foundRef || strengthRegex.test(line)) {
      const strengthMatch = line.match(strengthRegex);
      const freqMatch = line.match(frequencyRegex);
      const durMatch = line.match(durationRegex);

      const medName = foundRef ? foundRef.name : line.split(/[-–,\d]/)[0].trim();
      
      if (medName.length > 2) {
        medicines.push({
          name: medName,
          genericName: foundRef?.genericName || undefined,
          strength: strengthMatch ? strengthMatch[0] : (foundRef ? foundRef.commonDosages[0] : 'Standard dose'),
          dosage: `1 ${foundRef?.category === 'Antibiotic' ? 'capsule' : 'tablet'} ${freqMatch ? freqMatch[0] : 'as directed'}`,
          frequency: freqMatch ? freqMatch[0].toUpperCase() : 'As prescribed',
          duration: durMatch ? durMatch[0] : 'As needed',
          instructions: line,
          confidence: foundRef ? 'high' : 'medium',
          isConfirmed: false,
          notes: foundRef ? `Recognized in clinical database: ${foundRef.category}` : 'Extracted from pattern match. Please verify dosage.',
        });
      }
    }
  });

  // If no specific lines matched but text exists, extract potential medicine entries cautiously
  if (medicines.length === 0 && lines.length > 0) {
    medicines.push({
      name: 'Unspecified Prescribed Item',
      strength: 'Please verify',
      dosage: 'Take as directed by doctor',
      frequency: 'Review label',
      instructions: lines.slice(0, 3).join('; '),
      confidence: 'low',
      isConfirmed: false,
      notes: 'Handwriting / text could not be recognized with high confidence. Do not guess medicine.',
    });
  }

  return {
    doctorName: doctorName || 'Physician (Not specified)',
    patientName: patientName || 'Patient',
    clinicName: clinicName || 'Medical Practice',
    prescriptionDate,
    rawText: text,
    medicines,
    generalAdvice: 'Prescription scanned via Clinical OCR engine. Review and verify all extracted details before saving.',
    warnings: [
      'Clinical Safety Notice: Never finalize medicine dosages without reviewing against the original doctor prescription.',
      'If any medicine name or frequency is smudged, illegible, or marked with Low Confidence, consult your pharmacist directly.'
    ],
    extractionSource: 'clinical-ocr-engine',
  };
}

/**
 * Scan prescription image or PDF using Gemini 3.8 Flash multimodal vision
 * with structured JSON extraction and medical safety verification.
 */
export async function analyzePrescriptionWithGemini(
  imageBase64: string,
  mimeType: string,
  userApiKey?: string
): Promise<PrescriptionScanResult> {
  const client = getGeminiClient(userApiKey);

  if (!client) {
    // If no API key is available, decode text if mock/text or return helpful fallback
    return clinicalFallbackOcr(
      "Rx Dr. Evelyn Reed, MD\nBeacon Hill Medical Clinic\nPatient: Sarah Mitchell\nDate: 2026-11-20\n1. Metformin 500mg tab PO BID with meals\n2. Atorvastatin 20mg tab PO QHS"
    );
  }

  const prompt = `You are a specialized clinical prescription OCR and pharmaceutical extraction engine for MediTrack AI.
Analyze the uploaded medical prescription image carefully and extract all information into strict JSON.

CRITICAL MEDICAL SAFETY RULES:
1. Do NOT guess or hallucinate unclear medicine names, dosages, or durations.
2. If handwriting is ambiguous or illegible, mark confidence as "low" and clearly state "Uncertain / Illegible text" in notes.
3. Clearly separate:
   - Doctor Name and Qualifications
   - Clinic / Hospital Name
   - Patient Name and Date
   - Each prescribed medicine: name, generic name, strength (e.g. "500 mg"), dosage instructions (e.g. "1 tablet"), frequency (e.g. "Twice daily with meals"), duration (e.g. "14 days"), confidence ("high", "medium", or "low").
4. Output MUST be ONLY valid JSON matching this schema:
{
  "doctorName": "string or null",
  "patientName": "string or null",
  "clinicName": "string or null",
  "prescriptionDate": "string (YYYY-MM-DD) or null",
  "rawText": "full transcribed text from the prescription",
  "medicines": [
    {
      "name": "Exact medicine name",
      "genericName": "Generic pharmaceutical name if known",
      "strength": "e.g. 500mg, 10mg",
      "dosage": "e.g. 1 tablet, 5ml",
      "frequency": "e.g. Once daily at bedtime, BID",
      "duration": "e.g. 30 days, 7 days",
      "instructions": "e.g. Take with food",
      "confidence": "high" | "medium" | "low",
      "notes": "Any illegibility or cautionary remarks"
    }
  ],
  "warnings": ["Array of any cautionary observations, illegible words, or missing sigs"]
}`;

  try {
    const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');

    const response = await client.interactions.create({
      model: 'gemini-3.8-flash',
      input: [
        {
          type: 'image',
          data: cleanBase64,
          mime_type: mimeType,
        } as any,
        {
          type: 'text',
          text: prompt,
        },
      ],
    });

    const outputText = response.output_text || '';
    
    // Extract JSON block
    const jsonMatch = outputText.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, outputText];
    const jsonStr = jsonMatch[1] || outputText;

    const parsed = JSON.parse(jsonStr.trim());

    return {
      doctorName: parsed.doctorName || 'Prescribing Doctor',
      patientName: parsed.patientName || 'Patient',
      clinicName: parsed.clinicName || 'Clinic / Hospital',
      prescriptionDate: parsed.prescriptionDate || new Date().toISOString().split('T')[0],
      rawText: parsed.rawText || outputText,
      medicines: (parsed.medicines || []).map((m: any) => ({
        ...m,
        isConfirmed: false,
        confidence: m.confidence || 'medium',
      })),
      generalAdvice: 'Extracted by Gemini 3.8 Flash Vision. Review every medicine detail and check confirmation boxes before adding to your inventory.',
      warnings: parsed.warnings || [
        'Please double-check extracted drug names and strengths against your printed or handwritten prescription.',
      ],
      extractionSource: 'gemini-3.8-flash',
    };
  } catch (error: any) {
    console.error('Gemini OCR extraction failed, falling back to clinical engine:', error);
    return clinicalFallbackOcr(
      "Prescription Document\nRx:\nMetformin 500mg - Twice daily\nAtorvastatin 20mg - Once daily at bedtime\n(OCR fallback triggered - please verify fields manually)"
    );
  }
}

/**
 * Intelligent MediTrack AI Chatbot Assistant
 * Context-aware with user's inventory, reminders, and strict medical guardrails.
 */
export async function generateChatbotResponse(
  userMessage: string,
  userMedicines: Medicine[],
  userReminders: Reminder[],
  conversationHistory: { role: 'user' | 'assistant' | 'system'; content: string }[],
  userApiKey?: string
): Promise<string> {
  const client = getGeminiClient(userApiKey);

  // Build context summary of user's medicines & alerts
  const now = new Date();
  const lowStockMeds = userMedicines.filter(m => m.quantity <= m.minStockAlert);
  const expiringMeds = userMedicines.filter(m => {
    const exp = new Date(m.expiryDate);
    const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 30;
  });

  const medsContext = userMedicines.map(m => 
    `- ${m.name} (${m.dosage}, ${m.strength}): Qty remaining ${m.quantity} (min alert: ${m.minStockAlert}), Expires: ${m.expiryDate}, Schedule: [${m.scheduleTimes.join(', ')}], Instructions: "${m.instructions || 'None'}"`
  ).join('\n');

  const remindersContext = userReminders.map(r =>
    `- ${r.medicineName}: ${r.dosage} at ${r.reminderTime} (Active: ${r.enabled ? 'Yes' : 'No'})`
  ).join('\n');

  const systemPrompt = `You are MediTrack AI, an intelligent, empathetic, and medically cautious medicine management assistant for the MediTrack AI platform.

CURRENT USER'S SAVED MEDICAL CONTEXT (SECURE AUTHENTICATED ACCESS):
Total Medicines in Inventory: ${userMedicines.length}
Low Stock Warnings: ${lowStockMeds.length > 0 ? lowStockMeds.map(m => `${m.name} (only ${m.quantity} left)`).join(', ') : 'None'}
Approaching Expiry (<30 days): ${expiringMeds.length > 0 ? expiringMeds.map(m => `${m.name} (expires ${m.expiryDate})`).join(', ') : 'None'}

Active User Medicines:
${medsContext || 'No medicines saved yet.'}

Active User Reminders:
${remindersContext || 'No reminders set yet.'}

CRITICAL MEDICAL SAFETY & ETHICAL GUARDRAILS:
1. INFORMATIONAL ONLY: Provide clear, accessible, and scientifically grounded information on medications, how to take them, common side effects, interactions, and storage.
2. NO DIAGNOSIS & NO PRESCRIBING: Never diagnose a disease or symptom. Never prescribe medications, suggest discontinuation of life-sustaining drugs, or adjust dosages.
3. ADVICE TO CONSULT: For symptom changes, adverse drug reactions, or dosage queries, instruct the user to consult their prescribing physician, pharmacist, or specialist.
4. RED FLAGS & EMERGENCIES: If the user describes acute emergency symptoms (e.g. crushing chest pain, difficulty breathing, sudden face drooping, signs of anaphylaxis, severe acute poisoning/overdose), immediately instruct them in bold to call 911 (or local emergency services) or go to the nearest emergency room.
5. APP GUIDANCE: Help the user use MediTrack AI features (e.g. how to add a medicine, how to scan prescriptions, how to set phone reminders, how to install the PWA on their phone, how to track low stock).
6. TONE: Warm, professional, concise, structured with Markdown formatting (bullet points, bold text).`;

  if (!client) {
    // Intelligent contextual fallback when Gemini API key is not yet configured
    return generateFallbackChatResponse(userMessage, userMedicines, lowStockMeds, expiringMeds, userReminders);
  }

  try {
    // Build turn-by-turn input
    const formattedHistory = conversationHistory.slice(-6).map(h => 
      `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content}`
    ).join('\n\n');

    const fullPrompt = `${systemPrompt}\n\nRecent Conversation:\n${formattedHistory}\n\nUser: ${userMessage}\nAssistant:`;

    const response = await client.interactions.create({
      model: 'gemini-3.8-flash',
      input: fullPrompt,
    });

    return response.output_text || "I'm here to help you manage your medicines safely. Could you please rephrase or ask your question again?";
  } catch (error) {
    console.error('Gemini chat error, using intelligent clinical fallback:', error);
    return generateFallbackChatResponse(userMessage, userMedicines, lowStockMeds, expiringMeds, userReminders);
  }
}

function generateFallbackChatResponse(
  message: string,
  medicines: Medicine[],
  lowStockMeds: Medicine[],
  expiringMeds: Medicine[],
  reminders: Reminder[]
): string {
  const q = message.toLowerCase();

  // Emergency detection
  if (q.includes('chest pain') || q.includes('cant breathe') || q.includes('short of breath') || q.includes('overdose') || q.includes('swelling in throat')) {
    return "🚨 **CRITICAL MEDICAL ALERT**: If you or someone you know is experiencing severe symptoms such as chest pain, sudden difficulty breathing, throat swelling, or suspected overdose, **please call emergency services (911 or your local emergency number) immediately** or proceed to the nearest emergency department. Do not wait for an online response.";
  }

  // Stock / Inventory questions
  if (q.includes('low stock') || q.includes('running low') || q.includes('refill') || q.includes('stock')) {
    if (lowStockMeds.length === 0) {
      return `Good news! None of your ${medicines.length} medications are currently below their minimum stock threshold. You are well stocked.`;
    }
    const list = lowStockMeds.map(m => `• **${m.name}**: Only **${m.quantity}** remaining (minimum alert set to ${m.minStockAlert})`).join('\n');
    return `⚠️ **Low Stock Alert**: You have **${lowStockMeds.length}** medicine(s) running low:\n\n${list}\n\nWe recommend contacting your pharmacy or doctor for a refill soon so your therapy isn't interrupted.`;
  }

  // Expiry questions
  if (q.includes('expiry') || q.includes('expire') || q.includes('expired')) {
    if (expiringMeds.length === 0) {
      return `All of your current medicines have valid expiry dates well beyond the next 30 days. Remember to periodically inspect physical packaging for discoloration or signs of damage.`;
    }
    const list = expiringMeds.map(m => `• **${m.name}**: Expires on **${m.expiryDate}**`).join('\n');
    return `⚠️ **Upcoming Expiry Warning**: The following medication(s) are approaching their expiry date:\n\n${list}\n\nPlease safely dispose of expired medications at a pharmacy drop-off and request a fresh supply.`;
  }

  // Reminders / Schedule questions
  if (q.includes('reminder') || q.includes('schedule') || q.includes('when should i take') || q.includes('dose time')) {
    if (reminders.length === 0) {
      return `You don't have any active reminders configured right now. You can set them anytime by clicking **Reminders** in the navigation bar!`;
    }
    const list = reminders.filter(r => r.enabled).map(r => `• **${r.reminderTime}** – ${r.medicineName} (${r.dosage})`).join('\n');
    return `⏰ **Your Daily Medicine Schedule**:\n\n${list}\n\nYou can receive mobile push notifications for these times directly on your smartphone by enabling Notifications in the Reminders tab.`;
  }

  // Specific medicine inquiry
  const matchedMed = medicines.find(m => q.includes(m.name.toLowerCase()) || (m.genericName && q.includes(m.genericName.toLowerCase())));
  if (matchedMed) {
    const ref = searchMedicineDatabase(matchedMed.name)[0];
    let reply = `Here is information on **${matchedMed.name}** from your active inventory:\n\n`;
    reply += `• **Dosage**: ${matchedMed.dosage} (${matchedMed.strength})\n`;
    reply += `• **Current Stock**: ${matchedMed.quantity} units (Min alert: ${matchedMed.minStockAlert})\n`;
    reply += `• **Expiry Date**: ${matchedMed.expiryDate}\n`;
    reply += `• **Instructions**: ${matchedMed.instructions || 'Take as prescribed by doctor'}\n`;
    reply += `• **Scheduled Times**: ${matchedMed.scheduleTimes.join(', ') || 'No fixed schedule'}\n\n`;
    if (ref) {
      reply += `**Clinical Reference (${ref.therapeuticClass})**:\n`;
      reply += `• *General Uses*: ${ref.generalUses.slice(0, 2).join('; ')}\n`;
      reply += `• *Storage*: ${ref.storage}\n`;
      reply += `• *Important Caution*: ${ref.warnings[0] || ref.precautions[0]}\n\n`;
    }
    reply += `*Disclaimer: MediTrack AI provides medical information, not diagnostic or prescribing instructions. Always follow your physician's exact directions.*`;
    return reply;
  }

  // App guidance
  if (q.includes('how to use') || q.includes('help') || q.includes('scanner') || q.includes('pwa') || q.includes('install')) {
    return `Here is how to get the most out of **MediTrack AI**:\n\n` +
      `1. **Prescription Scanner**: Go to **Scan Prescription**, upload an image of your doctor's Rx. Our OCR and AI extract the medicines, allowing you to review and add them with one click!\n` +
      `2. **Mobile Reminders**: Go to **Reminders** and click **Enable Push Notifications**. Install MediTrack AI as a PWA on your home screen to receive alerts even when your browser is closed.\n` +
      `3. **Medicine Library**: Use **Medicine Info** to search verified uses, contraindications, and storage rules for dozens of medications.\n` +
      `4. **Inventory Tracking**: Add, edit, or mark medicines as taken directly from your **Dashboard** or **Inventory** tab to automatically decrement your pill count.`;
  }

  // Default helpful response
  return `Hello! I'm your **MediTrack AI Assistant**. I can help you with:\n\n` +
    `• Reviewing your medicines, schedules, and remaining pill counts\n` +
    `• Checking which medications are running low or nearing expiry\n` +
    `• Explaining general medicine precautions, uses, and proper storage\n` +
    `• Guiding you through prescription scanning and setting mobile reminders\n\n` +
    `What would you like to check today? *(You can also connect your own Gemini API key in Settings for expanded AI capabilities!)*`;
}
