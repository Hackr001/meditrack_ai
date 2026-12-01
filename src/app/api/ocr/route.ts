import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { analyzePrescriptionWithGemini, clinicalFallbackOcr } from '@/lib/gemini';
import { createPrescription } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { imageBase64, mimeType = 'image/jpeg', fileName = 'prescription_upload.jpg', rawText } = body;

    let scanResult;

    if (imageBase64) {
      // Analyze with Gemini 3.8 Flash Vision + fallback
      scanResult = await analyzePrescriptionWithGemini(
        imageBase64,
        mimeType,
        user.geminiApiKey
      );
    } else if (rawText) {
      // Direct raw text clinical parsing
      scanResult = clinicalFallbackOcr(rawText);
    } else {
      return NextResponse.json(
        { error: 'Either imageBase64 or rawText is required' },
        { status: 400 }
      );
    }

    // Save as draft prescription in history
    const savedRx = createPrescription({
      userId: user.id,
      fileName,
      doctorName: scanResult.doctorName,
      patientName: scanResult.patientName,
      clinicName: scanResult.clinicName,
      prescriptionDate: scanResult.prescriptionDate,
      ocrRawText: scanResult.rawText,
      extractedMedicines: scanResult.medicines,
      status: 'pending_review',
      notes: scanResult.generalAdvice,
    });

    return NextResponse.json({
      success: true,
      prescriptionId: savedRx.id,
      result: scanResult,
      message: 'Prescription analyzed successfully. Please review the extracted fields carefully before confirming.',
    });
  } catch (error: any) {
    console.error('OCR processing error:', error);
    return NextResponse.json(
      { error: error.message || 'Prescription analysis failed' },
      { status: 500 }
    );
  }
}
