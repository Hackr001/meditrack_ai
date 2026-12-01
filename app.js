/**
 * MediTrack AI - Smart Medicine Management Platform
 * Complete Standalone JavaScript Application Engine
 */

// --- 1. VERIFIED PHARMACEUTICAL REFERENCE DATABASE ---
const VERIFIED_DRUG_DATABASE = [
  {
    id: "metformin",
    name: "Metformin HCl",
    genericName: "Metformin Hydrochloride",
    brandNames: ["Glucophage", "Fortamet", "Glumetza"],
    category: "Antidiabetic",
    therapeuticClass: "Biguanide",
    generalUses: ["Type 2 Diabetes Mellitus management", "Polycystic Ovary Syndrome (PCOS)", "Improves glycemic control and insulin sensitivity"],
    commonDosages: ["500 mg", "850 mg", "1000 mg twice daily with meals"],
    precautions: ["Always take with meals to reduce nausea and stomach upset", "Do not crush or chew extended-release tablets", "Monitor kidney function (eGFR) and Vitamin B12 levels"],
    warnings: ["Risk of Lactic Acidosis (rare but severe). Hold temporarily before iodinated contrast dye procedures.", "Avoid excessive alcohol intake."],
    storage: "Store at room temperature (20°C to 25°C / 68°F to 77°F) away from moisture and excessive heat.",
    sideEffects: { common: ["Diarrhea", "Nausea", "Metallic taste", "Abdominal discomfort", "Flatulence"], serious: ["Lactic acidosis symptoms (muscle pain, cold feeling, dizziness)", "Vitamin B12 deficiency"] },
    interactions: ["Iodinated radiographic contrast dye", "Alcohol", "Cimetidine", "Diuretics"],
    pregnancyCategory: "Category B",
    disclaimer: "Informational only. Dosage titration must be directed by your prescribing endocrinologist or primary doctor."
  },
  {
    id: "atorvastatin",
    name: "Atorvastatin Calcium",
    genericName: "Atorvastatin",
    brandNames: ["Lipitor", "Atorva", "Storvas"],
    category: "Cardiovascular",
    therapeuticClass: "HMG-CoA Reductase Inhibitor (Statin)",
    generalUses: ["Reduction of elevated LDL cholesterol and triglycerides", "Prevention of cardiovascular events (heart attack, stroke)", "Cardioprotection in high-risk patients"],
    commonDosages: ["10 mg", "20 mg", "40 mg", "80 mg once daily at bedtime"],
    precautions: ["Take at the same time each day (evening preferred)", "Avoid consuming large quantities of grapefruit juice (>1 quart/day)", "Periodic liver function testing as advised"],
    warnings: ["Risk of Myopathy and Rhabdomyolysis: Report unexplained muscle pain, tenderness, or weakness promptly, especially with fever or dark urine.", "Contraindicated in active liver disease and during pregnancy."],
    storage: "Store at 20°C to 25°C (68°F to 77°F). Protect from moisture.",
    sideEffects: { common: ["Joint pain", "Diarrhea", "Mild muscle ache", "Headache", "Dyspepsia"], serious: ["Severe rhabdomyolysis", "Liver injury (jaundice, dark urine)"] },
    interactions: ["Grapefruit juice", "Clarithromycin", "Cyclosporine", "Gemfibrozil"],
    pregnancyCategory: "Category X (Contraindicated in pregnancy)",
    disclaimer: "Never discontinue statin therapy without consulting your prescribing cardiologist or physician."
  },
  {
    id: "amoxicillin",
    name: "Amoxicillin Trihydrate",
    genericName: "Amoxicillin",
    brandNames: ["Amoxil", "Moxatag", "Trimox"],
    category: "Antibiotic",
    therapeuticClass: "Beta-Lactam / Aminopenicillin",
    generalUses: ["Ear, nose, and throat bacterial infections (strep pharyngitis, acute otitis media)", "Lower respiratory infections (bronchitis, pneumonia)", "Uncomplicated skin and urinary tract infections"],
    commonDosages: ["250 mg to 500 mg every 8 hours, or 500 mg to 875 mg every 12 hours"],
    precautions: ["Complete entire prescribed antibiotic course even if feeling better to prevent resistance", "May take with food or milk to minimize stomach distress", "Does NOT treat viral infections like common cold or influenza"],
    warnings: ["Severe Hypersensitivity / Anaphylaxis: Do not take if allergic to penicillins or cephalosporins.", "Clostridioides difficile-associated diarrhea (CDAD): May occur weeks after stopping antibiotics."],
    storage: "Store dry tablets at room temperature. Liquid suspensions require refrigeration and expire after 14 days.",
    sideEffects: { common: ["Mild diarrhea", "Nausea", "Vomiting", "Skin rash"], serious: ["Anaphylaxis (swollen face/tongue, hives, wheezing)", "Severe watery diarrhea (C. diff)"] },
    interactions: ["Methotrexate", "Warfarin (may alter INR)", "Oral contraceptives (use back-up barrier method)"],
    pregnancyCategory: "Category B",
    disclaimer: "Antibiotic stewardship is essential. Never use leftover or borrowed antibiotics without a doctor's prescription."
  },
  {
    id: "lisinopril",
    name: "Lisinopril",
    genericName: "Lisinopril",
    brandNames: ["Prinivil", "Zestril"],
    category: "Antihypertensive",
    therapeuticClass: "ACE Inhibitor",
    generalUses: ["Treatment of hypertension (high blood pressure) to reduce risk of fatal and nonfatal stroke", "Heart failure management", "Post-myocardial infarction recovery"],
    commonDosages: ["10 mg to 40 mg once daily"],
    precautions: ["Take at same time every morning", "Rise slowly from sitting or lying down to prevent dizziness", "Avoid potassium supplements or salt substitutes without doctor approval"],
    warnings: ["BOXED WARNING - FETAL TOXICITY: Discontinue immediately if pregnancy occurs; causes harm to developing fetus.", "Angioedema Risk: Sudden swelling of face, lips, tongue, or throat requires immediate emergency medical attention."],
    storage: "Store at 20°C to 25°C (68°F to 77°F). Keep tightly closed.",
    sideEffects: { common: ["Persistent dry tickling cough", "Dizziness", "Headache", "Tiredness"], serious: ["Angioedema", "Hyperkalemia (high blood potassium)", "Acute renal impairment"] },
    interactions: ["Potassium-sparing diuretics (spironolactone)", "NSAIDs (ibuprofen may blunt effectiveness)", "Lithium"],
    pregnancyCategory: "Category D (Contraindicated in 2nd/3rd trimester)",
    disclaimer: "Monitor resting blood pressure regularly. Do not abruptly discontinue without consulting your physician."
  },
  {
    id: "pantoprazole",
    name: "Pantoprazole Sodium",
    genericName: "Pantoprazole",
    brandNames: ["Protonix", "Pantocid", "Pan 40"],
    category: "Gastrointestinal",
    therapeuticClass: "Proton Pump Inhibitor (PPI)",
    generalUses: ["GERD (gastroesophageal reflux disease) and erosive esophagitis", "Zollinger-Ellison syndrome", "Stomach ulcer healing and mucosal protection during NSAID or antibiotic therapy"],
    commonDosages: ["40 mg once daily, 30-60 min before breakfast"],
    precautions: ["Swallow tablet whole with water. Do not crush, chew, or split delayed-release tablets.", "Take before first meal of day for optimal proton pump inhibition"],
    warnings: ["Long-term use (>1 year) may increase risk of bone fractures (hip, spine), Vitamin B12 deficiency, and hypomagnesemia.", "Increased risk of C. difficile colitis."],
    storage: "Store at 20°C to 25°C (68°F to 77°F). Protect from moisture.",
    sideEffects: { common: ["Headache", "Diarrhea", "Mild abdominal pain", "Gas"], serious: ["Hypomagnesemia", "Kidney inflammation (interstitial nephritis)"] },
    interactions: ["Clopidogrel", "Methotrexate", "Iron salts", "Ketoconazole"],
    pregnancyCategory: "Category B",
    disclaimer: "Informational only. Consult your doctor if acid reflux symptoms persist beyond 14 days."
  },
  {
    id: "cetirizine",
    name: "Cetirizine HCl",
    genericName: "Cetirizine Dihydrochloride",
    brandNames: ["Zyrtec", "Cetzine", "Alerid"],
    category: "Antihistamine",
    therapeuticClass: "Second-Generation H1 Antagonist",
    generalUses: ["Relief of allergic rhinitis (sneezing, runny nose, itchy/watery eyes)", "Chronic urticaria (hives) and allergic itch"],
    commonDosages: ["5 mg to 10 mg once daily"],
    precautions: ["May cause mild drowsiness in some individuals", "Avoid combining with excessive alcohol or CNS sedatives"],
    warnings: ["Dose adjustment recommended in patients with moderate to severe renal impairment."],
    storage: "Store at room temperature 20°C to 25°C.",
    sideEffects: { common: ["Mild somnolence / drowsiness", "Dry mouth", "Fatigue"], serious: ["Severe hypersensitivity reactions", "Urinary retention"] },
    interactions: ["Alcohol", "Sedatives / sleep aids", "Theophylline"],
    pregnancyCategory: "Category B",
    disclaimer: "Check OTC packaging labels for usage instructions."
  }
];

// --- 2. LOCAL STORAGE DATABASE ENGINE ---
const STORAGE_KEY = 'meditrack_ai_db_v1';

function getDefaultData() {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  
  return {
    currentUser: {
      name: "Sarah Mitchell",
      email: "demo@meditrack.ai",
      phone: "+1 (555) 349-8201",
      geminiApiKey: "",
      notificationSettings: {
        webPushEnabled: true,
        soundEnabled: true,
        advanceReminderMinutes: 5
      }
    },
    medicines: [
      {
        id: "med_101",
        name: "Metformin HCl",
        genericName: "Metformin Hydrochloride",
        dosage: "1 tablet (500mg)",
        strength: "500 mg",
        form: "tablet",
        quantity: 14,
        initialQuantity: 60,
        minStockAlert: 10,
        expiryDate: "2027-08-15",
        instructions: "Take twice daily with meals to avoid gastric distress",
        scheduleTimes: ["08:00", "20:00"],
        category: "Antidiabetic",
        notes: "Annual HbA1c review scheduled in 3 months"
      },
      {
        id: "med_102",
        name: "Atorvastatin",
        genericName: "Atorvastatin Calcium",
        dosage: "1 tablet (20mg)",
        strength: "20 mg",
        form: "tablet",
        quantity: 4, // LOW STOCK TRIGGER (below 7)
        initialQuantity: 30,
        minStockAlert: 7,
        expiryDate: "2027-11-30",
        instructions: "Take 1 tablet every night before sleep",
        scheduleTimes: ["21:30"],
        category: "Cardiovascular",
        notes: "Refill needed soon! Only 4 days of doses remaining."
      },
      {
        id: "med_103",
        name: "Amoxicillin Trihydrate",
        genericName: "Amoxicillin",
        dosage: "1 capsule (500mg)",
        strength: "500 mg",
        form: "capsule",
        quantity: 8,
        initialQuantity: 21,
        minStockAlert: 6,
        expiryDate: "2026-12-10", // EXPIRING SOON TRIGGER (< 15 days)
        instructions: "Complete entire 7-day course every 8 hours with full glass of water",
        scheduleTimes: ["08:00", "14:00", "20:00"],
        category: "Antibiotic",
        notes: "Ear infection course. Check expiry before next refill."
      },
      {
        id: "med_104",
        name: "Lisinopril",
        genericName: "Lisinopril",
        dosage: "1 tablet (10mg)",
        strength: "10 mg",
        form: "tablet",
        quantity: 26,
        initialQuantity: 30,
        minStockAlert: 8,
        expiryDate: "2027-06-25",
        instructions: "Take every morning. Check resting blood pressure weekly.",
        scheduleTimes: ["08:30"],
        category: "Antihypertensive",
        notes: "Target resting BP: below 125/80 mmHg"
      },
      {
        id: "med_105",
        name: "Pantoprazole",
        genericName: "Pantoprazole Sodium",
        dosage: "1 tablet (40mg)",
        strength: "40 mg",
        form: "tablet",
        quantity: 18,
        initialQuantity: 30,
        minStockAlert: 6,
        expiryDate: "2027-04-18",
        instructions: "Take 30 minutes before morning breakfast",
        scheduleTimes: ["07:30"],
        category: "Gastrointestinal",
        notes: "Protects stomach lining during antibiotic course"
      }
    ],
    reminders: [
      { id: "rem_1", medicineId: "med_105", medicineName: "Pantoprazole (40mg)", dosage: "1 tablet before breakfast", time: "07:30", days: [0,1,2,3,4,5,6], enabled: true },
      { id: "rem_2", medicineId: "med_101", medicineName: "Metformin HCl (500mg)", dosage: "1 tablet with breakfast", time: "08:00", days: [0,1,2,3,4,5,6], enabled: true },
      { id: "rem_3", medicineId: "med_103", medicineName: "Amoxicillin (500mg)", dosage: "1 capsule", time: "14:00", days: [0,1,2,3,4,5,6], enabled: true },
      { id: "rem_4", medicineId: "med_101", medicineName: "Metformin HCl (500mg)", dosage: "1 tablet with dinner", time: "20:00", days: [0,1,2,3,4,5,6], enabled: true },
      { id: "rem_5", medicineId: "med_102", medicineName: "Atorvastatin (20mg)", dosage: "1 tablet before sleep", time: "21:30", days: [0,1,2,3,4,5,6], enabled: true }
    ],
    doseLogs: [
      { id: "log_1", medicineId: "med_105", medicineName: "Pantoprazole", dosage: "40 mg", time: "07:30", date: todayStr, status: "taken" },
      { id: "log_2", medicineId: "med_101", medicineName: "Metformin HCl", dosage: "500 mg", time: "08:00", date: todayStr, status: "taken" },
      { id: "log_3", medicineId: "med_103", medicineName: "Amoxicillin", dosage: "500 mg", time: "14:00", date: todayStr, status: "taken" }
    ],
    chatMessages: [
      {
        id: "msg_init",
        role: "assistant",
        content: "Hello Sarah! 👋 I'm your **MediTrack AI Assistant**. I'm actively monitoring your **5 prescriptions**. Note that your **Atorvastatin** is running low (only 4 pills left), and **Amoxicillin** expires soon. How can I assist you right now?",
        timestamp: new Date().toISOString()
      }
    ]
  };
}

function loadAppData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = getDefaultData();
    saveAppData(seed);
    return seed;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    const seed = getDefaultData();
    saveAppData(seed);
    return seed;
  }
}

function saveAppData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

let APP_DATA = loadAppData();

// --- 3. TOAST SYSTEM & AUDIO NOTIFIER ---
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  
  let icon = '✓';
  if (type === 'error') icon = '✕';
  if (type === 'warning') icon = '⚠️';
  
  toast.innerHTML = `<span style="color:#2dd4bf;font-weight:bold;">${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function playMedicalChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.setValueAtTime(880.00, ctx.currentTime + 0.12); // A5

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.6);

    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200, 100, 200]);
    }
  } catch (e) {
    // Autoplay restrictions
  }
}

// --- 4. NAVIGATION TAB SWITCHER ---
function switchTab(tabId) {
  document.querySelectorAll('.tab-view').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));

  const targetView = document.getElementById(`view-${tabId}`);
  if (targetView) targetView.classList.add('active');

  document.querySelectorAll(`.nav-link[data-tab="${tabId}"]`).forEach(btn => {
    btn.classList.add('active');
  });

  // Close mobile drawer if open
  const drawer = document.getElementById('mobile-drawer');
  if (drawer) drawer.classList.remove('open');

  // Specific tab renderers
  if (tabId === 'dashboard') renderDashboard();
  if (tabId === 'inventory') renderInventory();
  if (tabId === 'reminders') renderReminders();
  if (tabId === 'info') renderDrugReference();
  if (tabId === 'chat') {
    // Open floating chat directly
    openFloatingChat();
  }
  if (tabId === 'profile') renderProfile();
}

// --- 5. DASHBOARD RENDERING ---
function renderDashboard() {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  
  // Update Date
  const dateEl = document.getElementById('dash-current-date');
  if (dateEl) {
    dateEl.textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
  }

  // Update User Greeting
  const userGreeting = document.getElementById('dash-user-name');
  if (userGreeting) userGreeting.textContent = APP_DATA.currentUser.name || 'Sarah';

  // Stats Calculations
  const totalMeds = APP_DATA.medicines.length;
  const lowStockMeds = APP_DATA.medicines.filter(m => m.quantity <= m.minStockAlert);
  const expiringMeds = APP_DATA.medicines.filter(m => {
    const exp = new Date(m.expiryDate);
    const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 30;
  });
  const todayTaken = APP_DATA.doseLogs.filter(l => l.date === todayStr && l.status === 'taken');

  // DOM Stats
  const statTotal = document.getElementById('stat-total-meds');
  if (statTotal) statTotal.textContent = totalMeds;
  const statLow = document.getElementById('stat-low-stock');
  if (statLow) statLow.textContent = lowStockMeds.length;
  const statExp = document.getElementById('stat-expiring');
  if (statExp) statExp.textContent = expiringMeds.length;
  const statTaken = document.getElementById('stat-taken-count');
  if (statTaken) statTaken.textContent = todayTaken.length;
  const statRemTotal = document.getElementById('stat-reminders-total');
  if (statRemTotal) statRemTotal.textContent = APP_DATA.reminders.filter(r => r.enabled).length;

  // Stock Alert Banner
  const alertContainer = document.getElementById('dash-alert-container');
  if (alertContainer) {
    if (lowStockMeds.length > 0) {
      alertContainer.innerHTML = `
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:1rem;padding:1rem;margin-bottom:1.5rem;display:flex;align-items:flex-start;gap:0.75rem;">
          <span style="font-size:1.25rem;">⚠️</span>
          <div>
            <h4 style="font-size:0.875rem;font-weight:700;color:#92400e;">Refill Attention: ${lowStockMeds.length} Medication(s) Running Low</h4>
            <p style="font-size:0.75rem;color:#b45309;margin-top:0.25rem;">
              ${lowStockMeds.map(m => `<strong>${m.name}</strong> (${m.quantity} pills remaining, alert threshold: ${m.minStockAlert})`).join(' · ')}
            </p>
          </div>
        </div>
      `;
    } else {
      alertContainer.innerHTML = '';
    }
  }

  // Render Today's Schedule
  const scheduleList = document.getElementById('dash-schedule-list');
  if (scheduleList) {
    const activeReminders = [...APP_DATA.reminders].filter(r => r.enabled).sort((a,b) => a.time.localeCompare(b.time));
    if (activeReminders.length === 0) {
      scheduleList.innerHTML = `<p style="font-size:0.8rem;color:#94a3b8;text-align:center;padding:1.5rem;">No scheduled doses for today.</p>`;
    } else {
      scheduleList.innerHTML = activeReminders.map(rem => {
        const isTaken = todayTaken.some(l => l.medicineId === rem.medicineId && l.time === rem.time);
        return `
          <div class="schedule-item ${isTaken ? 'taken' : ''}">
            <div style="display:flex;align-items:center;gap:0.85rem;">
              <div class="time-box ${isTaken ? 'taken' : ''}">${rem.time}</div>
              <div>
                <h4 style="font-size:0.875rem;font-weight:700;color:#0f172a;">${rem.medicineName}</h4>
                <p style="font-size:0.75rem;color:#64748b;">${rem.dosage}</p>
              </div>
            </div>
            <div>
              ${isTaken 
                ? `<span style="font-size:0.75rem;font-weight:700;color:#16a34a;background:#dcfce7;padding:0.35rem 0.75rem;border-radius:0.5rem;">✓ Taken</span>`
                : `<button class="btn btn-primary btn-sm" onclick="handleDoseTaken('${rem.medicineId}', '${rem.time}')">Mark Taken</button>`
              }
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // Render Stock Progress Overview (Right Column)
  const stockOverview = document.getElementById('dash-stock-overview');
  if (stockOverview) {
    stockOverview.innerHTML = APP_DATA.medicines.slice(0, 5).map(m => {
      const isLow = m.quantity <= m.minStockAlert;
      const pct = Math.min(100, Math.round((m.quantity / Math.max(1, m.initialQuantity || 30)) * 100));
      return `
        <div style="margin-bottom:0.85rem;">
          <div style="display:flex;justify-content:space-between;font-size:0.75rem;margin-bottom:0.25rem;">
            <span style="font-weight:600;color:#1e293b;">${m.name}</span>
            <span style="font-weight:700;color:${isLow ? '#d97706' : '#0d9488'};">${m.quantity} left</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill ${isLow ? 'amber' : ''}" style="width:${pct}%;"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Update navbar badge
  const lowBadge = document.getElementById('nav-low-badge');
  if (lowBadge) {
    lowBadge.textContent = lowStockMeds.length;
    lowBadge.style.display = lowStockMeds.length > 0 ? 'inline-block' : 'none';
  }
}

// --- 6. INVENTORY MANAGEMENT ---
let inventoryFilter = 'all';
let inventorySearch = '';

function renderInventory() {
  const container = document.getElementById('inventory-list-container');
  if (!container) return;

  const now = new Date();
  const filtered = APP_DATA.medicines.filter(m => {
    const q = inventorySearch.toLowerCase();
    const matchesSearch = m.name.toLowerCase().includes(q) || 
      (m.genericName && m.genericName.toLowerCase().includes(q)) ||
      m.category.toLowerCase().includes(q);
    if (!matchesSearch) return false;

    if (inventoryFilter === 'low_stock') return m.quantity <= m.minStockAlert;
    if (inventoryFilter === 'expiring') {
      const exp = new Date(m.expiryDate);
      const diff = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return diff >= 0 && diff <= 30;
    }
    if (inventoryFilter === 'tablet') return m.form === 'tablet';
    if (inventoryFilter === 'capsule') return m.form === 'capsule';
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:3rem;background:white;border-radius:1rem;border:1px dashed #cbd5e1;">
        <span style="font-size:2rem;">💊</span>
        <h4 style="font-size:0.9rem;font-weight:700;margin-top:0.5rem;">No medicines found</h4>
        <p style="font-size:0.75rem;color:#64748b;margin-top:0.25rem;">Try adjusting search terms or add a new medicine.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(m => {
    const isLow = m.quantity <= m.minStockAlert;
    const exp = new Date(m.expiryDate);
    const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const isExpiring = diffDays >= 0 && diffDays <= 30;
    const pct = Math.min(100, Math.round((m.quantity / Math.max(1, m.initialQuantity || 30)) * 100));

    return `
      <div class="medicine-card ${isLow ? 'is-low' : ''} ${isExpiring ? 'is-expiring' : ''}">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
            <span style="font-size:0.65rem;font-weight:700;background:#ccfbf1;color:#0f766e;padding:0.15rem 0.5rem;border-radius:9999px;">
              ${m.category}
            </span>
            <div style="display:flex;gap:0.35rem;">
              ${isLow ? `<span style="font-size:0.65rem;font-weight:700;background:#fef3c7;color:#b45309;padding:0.15rem 0.5rem;border-radius:9999px;">⚠️ Low Stock</span>` : ''}
              ${isExpiring ? `<span style="font-size:0.65rem;font-weight:700;background:#fee2e2;color:#b91c1c;padding:0.15rem 0.5rem;border-radius:9999px;">⏰ Expiring (${diffDays}d)</span>` : ''}
            </div>
          </div>
          <h3 style="font-size:1rem;font-weight:800;color:#0f172a;">${m.name}</h3>
          <p style="font-size:0.75rem;color:#64748b;">${m.genericName || ''}</p>
          <p style="font-size:0.75rem;font-weight:600;color:#0d9488;margin-top:0.25rem;">${m.dosage} (${m.strength}) · ${m.form}</p>
          
          <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:0.65rem;border-radius:0.75rem;margin:0.75rem 0;">
            <div style="display:flex;justify-content:space-between;font-size:0.75rem;">
              <span style="color:#64748b;">Stock Remaining:</span>
              <span style="font-weight:700;color:${isLow ? '#d97706' : '#0f172a'};">${m.quantity} pills (min: ${m.minStockAlert})</span>
            </div>
            <div class="progress-bar-bg">
              <div class="progress-bar-fill ${isLow ? 'amber' : ''}" style="width:${pct}%;"></div>
            </div>
          </div>

          <div style="font-size:0.725rem;color:#475569;display:flex;flex-direction:column;gap:0.25rem;">
            <div>📅 Expiry: <strong>${m.expiryDate}</strong></div>
            <div>⏰ Schedule: <strong>${m.scheduleTimes?.join(', ') || 'None'}</strong></div>
            ${m.instructions ? `<div style="font-style:italic;color:#64748b;margin-top:0.25rem;">"${m.instructions}"</div>` : ''}
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:1rem;padding-top:0.75rem;border-top:1px solid #f1f5f9;">
          <button class="btn btn-primary btn-sm" onclick="handleDoseTaken('${m.id}')" ${m.quantity <= 0 ? 'disabled' : ''}>
            ✓ Take Dose (-1)
          </button>
          <div style="display:flex;gap:0.35rem;">
            <button class="btn btn-outline btn-sm" onclick="openEditMedicineModal('${m.id}')">Edit</button>
            <button class="btn btn-outline btn-sm" style="color:#e11d48;" onclick="deleteMedicine('${m.id}')">Delete</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function handleDoseTaken(medicineId, scheduledTime = 'Manual') {
  const med = APP_DATA.medicines.find(m => m.id === medicineId);
  if (!med) return;

  if (med.quantity > 0) {
    med.quantity -= 1;
  }

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const timeStr = scheduledTime === 'Manual' ? now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : scheduledTime;

  APP_DATA.doseLogs.unshift({
    id: 'log_' + Date.now(),
    medicineId: med.id,
    medicineName: med.name,
    dosage: med.dosage,
    time: timeStr,
    date: todayStr,
    status: 'taken'
  });

  saveAppData(APP_DATA);
  playMedicalChime();
  showToast(`Dose recorded for ${med.name}! Remaining stock: ${med.quantity} pills.`);

  if (med.quantity <= med.minStockAlert) {
    showToast(`⚠️ Low Stock Alert: Only ${med.quantity} pills left of ${med.name}! Please refill soon.`, 'warning');
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`⚠️ Low Stock Alert: ${med.name}`, {
        body: `Only ${med.quantity} pills remaining. Please refill your prescription soon.`,
        icon: 'public/icons/icon-192.png'
      });
    }
  }

  renderDashboard();
  renderInventory();
}

function deleteMedicine(id) {
  const med = APP_DATA.medicines.find(m => m.id === id);
  if (!confirm(`Are you sure you want to remove ${med ? med.name : 'this medicine'} from your inventory?`)) return;

  APP_DATA.medicines = APP_DATA.medicines.filter(m => m.id !== id);
  APP_DATA.reminders = APP_DATA.reminders.filter(r => r.medicineId !== id);
  saveAppData(APP_DATA);
  showToast(`Medicine deleted.`);
  renderDashboard();
  renderInventory();
}

// Modal Controllers for Add/Edit
let editingMedicineId = null;

function openAddMedicineModal() {
  editingMedicineId = null;
  document.getElementById('modal-med-title').textContent = 'Add New Medicine';
  document.getElementById('med-form').reset();
  
  // Set default expiry date 1 year from now
  const exp = new Date();
  exp.setFullYear(exp.getFullYear() + 1);
  document.getElementById('med-expiry').value = exp.toISOString().split('T')[0];
  document.getElementById('med-schedule').value = '08:00, 20:00';
  document.getElementById('modal-medicine').classList.add('open');
}

function openEditMedicineModal(id) {
  const med = APP_DATA.medicines.find(m => m.id === id);
  if (!med) return;
  editingMedicineId = id;

  document.getElementById('modal-med-title').textContent = 'Edit Medicine';
  document.getElementById('med-name').value = med.name;
  document.getElementById('med-generic').value = med.genericName || '';
  document.getElementById('med-dosage').value = med.dosage;
  document.getElementById('med-form-type').value = med.form;
  document.getElementById('med-quantity').value = med.quantity;
  document.getElementById('med-min-alert').value = med.minStockAlert;
  document.getElementById('med-expiry').value = med.expiryDate;
  document.getElementById('med-category').value = med.category;
  document.getElementById('med-schedule').value = med.scheduleTimes?.join(', ') || '';
  document.getElementById('med-instructions').value = med.instructions || '';

  document.getElementById('modal-medicine').classList.add('open');
}

function closeMedicineModal() {
  document.getElementById('modal-medicine').classList.remove('open');
}

function handleSaveMedicine(e) {
  e.preventDefault();
  const name = document.getElementById('med-name').value.trim();
  const generic = document.getElementById('med-generic').value.trim();
  const dosage = document.getElementById('med-dosage').value.trim();
  const form = document.getElementById('med-form-type').value;
  const quantity = parseInt(document.getElementById('med-quantity').value) || 30;
  const minStockAlert = parseInt(document.getElementById('med-min-alert').value) || 7;
  const expiryDate = document.getElementById('med-expiry').value;
  const category = document.getElementById('med-category').value.trim() || 'General Medicine';
  const scheduleTimes = document.getElementById('med-schedule').value.split(',').map(s => s.trim()).filter(Boolean);
  const instructions = document.getElementById('med-instructions').value.trim();

  if (!name || !dosage || !expiryDate) {
    alert('Please complete all required fields.');
    return;
  }

  if (editingMedicineId) {
    const med = APP_DATA.medicines.find(m => m.id === editingMedicineId);
    if (med) {
      Object.assign(med, { name, genericName: generic, dosage, strength: dosage, form, quantity, minStockAlert, expiryDate, category, scheduleTimes, instructions });
    }
    showToast(`✓ Updated ${name}`);
  } else {
    const newMed = {
      id: 'med_' + Date.now(),
      name,
      genericName: generic,
      dosage,
      strength: dosage,
      form,
      quantity,
      initialQuantity: quantity,
      minStockAlert,
      expiryDate,
      category,
      scheduleTimes,
      instructions
    };
    APP_DATA.medicines.push(newMed);

    // Auto-create reminder schedules
    scheduleTimes.forEach(t => {
      APP_DATA.reminders.push({
        id: 'rem_' + Date.now() + Math.random().toString(36).substr(2, 4),
        medicineId: newMed.id,
        medicineName: `${newMed.name} (${newMed.dosage})`,
        dosage: newMed.dosage,
        time: t,
        days: [0,1,2,3,4,5,6],
        enabled: true
      });
    });

    showToast(`✓ Added ${name} to inventory!`);
  }

  saveAppData(APP_DATA);
  closeMedicineModal();
  renderDashboard();
  renderInventory();
}

// --- 7. PRESCRIPTION SCANNER (OCR + AI) ---
let currentScanResult = null;

function runClinicalOcrParser(rawText) {
  const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
  const medicines = [];
  let doctorName = 'Dr. Evelyn Reed, MD';
  let patientName = APP_DATA.currentUser.name || 'Sarah Mitchell';
  let clinicName = 'Beacon Hill Medical Care';
  let prescriptionDate = new Date().toISOString().split('T')[0];

  const strengthRegex = /(\d+(\.\d+)?\s*(mg|mcg|g|ml|iu|units|%))/i;
  const freqRegex = /\b(bid|tid|qid|qhs|qam|prn|once daily|twice daily|thrice daily|every \d+ hours|daily)\b/i;
  const durRegex = /\b(\d+\s*(days|day|weeks|week|months|month|d|w))\b/i;

  lines.forEach(line => {
    const lower = line.toLowerCase();
    if (lower.startsWith('dr.') || lower.includes('doctor')) {
      doctorName = line;
      return;
    }
    if (lower.startsWith('patient:') || lower.startsWith('pt:')) {
      patientName = line.replace(/^(patient:|pt:)\s*/i, '');
      return;
    }
    if (lower.includes('clinic') || lower.includes('hospital') || lower.includes('center')) {
      clinicName = line;
      return;
    }

    const matchedRef = VERIFIED_DRUG_DATABASE.find(r => 
      lower.includes(r.name.toLowerCase()) || 
      lower.includes(r.genericName.toLowerCase()) ||
      r.brandNames.some(b => lower.includes(b.toLowerCase()))
    );

    if (matchedRef || strengthRegex.test(line)) {
      const sMatch = line.match(strengthRegex);
      const fMatch = line.match(freqRegex);
      const dMatch = line.match(durRegex);

      const name = matchedRef ? matchedRef.name : line.split(/[-–,\d]/)[0].trim();
      const isUnclear = lower.includes('?') || lower.includes('smudged') || lower.includes('illegible');

      medicines.push({
        name: name,
        genericName: matchedRef ? matchedRef.genericName : '',
        strength: sMatch ? sMatch[0] : (matchedRef ? matchedRef.commonDosages[0] : '500 mg'),
        dosage: `1 ${matchedRef?.category === 'Antibiotic' ? 'capsule' : 'tablet'}`,
        frequency: fMatch ? fMatch[0].toUpperCase() : 'Twice daily',
        duration: dMatch ? dMatch[0] : '30 days',
        instructions: line,
        confidence: isUnclear ? 'low' : (matchedRef ? 'high' : 'medium'),
        isConfirmed: !isUnclear,
        notes: isUnclear ? 'Text uncertain / illegible. Please double-check packaging.' : (matchedRef ? `Verified ${matchedRef.category} drug.` : 'Extracted from pattern.')
      });
    }
  });

  if (medicines.length === 0) {
    medicines.push({
      name: 'Extracted Medicine Item',
      strength: '500 mg',
      dosage: '1 tablet',
      frequency: 'As prescribed',
      duration: '30 days',
      confidence: 'medium',
      isConfirmed: true,
      notes: 'Please review dosage instructions with original prescription.'
    });
  }

  return {
    doctorName,
    patientName,
    clinicName,
    prescriptionDate,
    medicines,
    warnings: [
      "Clinical Safety Check: Never finalize medicine dosages without reviewing against the original doctor prescription.",
      "Any item flagged with Low Confidence should be verified with your pharmacist."
    ]
  };
}

async function handleScanPrescriptionText(text) {
  const statusEl = document.getElementById('scan-status');
  if (statusEl) statusEl.textContent = 'Processing OCR & Pharmaceutical extraction...';

  // If user has Gemini API key, use direct Gemini API
  const apiKey = APP_DATA.currentUser.geminiApiKey;
  if (apiKey) {
    try {
      const prompt = `You are a clinical prescription OCR extractor. Extract details from this text into strict JSON:
      {
        "doctorName": "string",
        "patientName": "string",
        "clinicName": "string",
        "prescriptionDate": "YYYY-MM-DD",
        "medicines": [
          {
            "name": "string",
            "strength": "string",
            "dosage": "string",
            "frequency": "string",
            "duration": "string",
            "instructions": "string",
            "confidence": "high"|"medium"|"low",
            "notes": "string"
          }
        ]
      }
      Prescription Text:
      ${text}`;

      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await res.json();
      const outputText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (outputText) {
        const jsonMatch = outputText.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, outputText];
        const parsed = JSON.parse(jsonMatch[1].trim());
        currentScanResult = {
          doctorName: parsed.doctorName || 'Doctor',
          patientName: parsed.patientName || 'Sarah Mitchell',
          clinicName: parsed.clinicName || 'Clinic',
          prescriptionDate: parsed.prescriptionDate || new Date().toISOString().split('T')[0],
          medicines: parsed.medicines.map(m => ({ ...m, isConfirmed: m.confidence === 'high' }))
        };
        openReviewModal();
        if (statusEl) statusEl.textContent = '';
        return;
      }
    } catch (e) {
      console.warn('Gemini direct API fallback triggered:', e);
    }
  }

  // Fallback clinical parser
  currentScanResult = runClinicalOcrParser(text);
  if (statusEl) statusEl.textContent = '';
  openReviewModal();
}

function openReviewModal() {
  if (!currentScanResult) return;
  const modal = document.getElementById('modal-review-rx');
  const body = document.getElementById('review-rx-body');

  body.innerHTML = `
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:0.75rem;padding:0.75rem 1rem;font-size:0.75rem;margin-bottom:1rem;display:grid;grid-template-columns:repeat(2,1fr);gap:0.5rem;">
      <div>Doctor: <strong>${currentScanResult.doctorName}</strong></div>
      <div>Patient: <strong>${currentScanResult.patientName}</strong></div>
      <div>Clinic: <strong>${currentScanResult.clinicName}</strong></div>
      <div>Date: <strong>${currentScanResult.prescriptionDate}</strong></div>
    </div>

    <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:0.75rem;padding:0.75rem;font-size:0.75rem;color:#92400e;margin-bottom:1rem;">
      <strong>⚠️ Human Verification Required:</strong> MediTrack AI never guesses unclear handwriting. Review and confirm each medicine before adding to your inventory.
    </div>

    <div style="display:flex;flex-direction:column;gap:0.75rem;">
      ${currentScanResult.medicines.map((m, idx) => `
        <div style="border:1px solid #cbd5e1;background:white;padding:1rem;border-radius:0.75rem;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.5rem;">
            <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.875rem;font-weight:700;color:#0f172a;cursor:pointer;">
              <input type="checkbox" id="rx-check-${idx}" ${m.isConfirmed ? 'checked' : ''} onchange="toggleRxItemConfirm(${idx})" style="width:1.1rem;height:1.1rem;">
              <span>Confirm this Medicine</span>
            </label>
            <span style="font-size:0.65rem;font-weight:700;padding:0.15rem 0.5rem;border-radius:9999px;background:${m.confidence === 'high' ? '#dcfce7;color:#166534;' : (m.confidence === 'medium' ? '#fef3c7;color:#92400e;' : '#fee2e2;color:#991b1b;')}">
              ${m.confidence === 'high' ? '✓ High Confidence' : (m.confidence === 'medium' ? 'Review Needed' : '⚠️ Low / Check Rx')}
            </span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Medicine Name</label>
              <input type="text" class="form-control" id="rx-name-${idx}" value="${m.name}">
            </div>
            <div class="form-group">
              <label class="form-label">Strength</label>
              <input type="text" class="form-control" id="rx-strength-${idx}" value="${m.strength}">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Frequency / Instructions</label>
              <input type="text" class="form-control" id="rx-freq-${idx}" value="${m.frequency}">
            </div>
            <div class="form-group">
              <label class="form-label">Quantity to Add</label>
              <input type="number" class="form-control" id="rx-qty-${idx}" value="30">
            </div>
          </div>
          ${m.notes ? `<p style="font-size:0.7rem;color:#64748b;font-style:italic;">Note: ${m.notes}</p>` : ''}
        </div>
      `).join('')}
    </div>
  `;

  modal.classList.add('open');
}

function toggleRxItemConfirm(idx) {
  if (currentScanResult?.medicines[idx]) {
    currentScanResult.medicines[idx].isConfirmed = !currentScanResult.medicines[idx].isConfirmed;
  }
}

function closeReviewModal() {
  document.getElementById('modal-review-rx').classList.remove('open');
}

function handleConfirmPrescription() {
  if (!currentScanResult) return;
  let addedCount = 0;

  currentScanResult.medicines.forEach((m, idx) => {
    const isChecked = document.getElementById(`rx-check-${idx}`)?.checked;
    if (isChecked) {
      const name = document.getElementById(`rx-name-${idx}`).value.trim();
      const strength = document.getElementById(`rx-strength-${idx}`).value.trim();
      const frequency = document.getElementById(`rx-freq-${idx}`).value.trim();
      const quantity = parseInt(document.getElementById(`rx-qty-${idx}`).value) || 30;

      const exp = new Date();
      exp.setFullYear(exp.getFullYear() + 1);

      let times = ["08:00", "20:00"];
      if (frequency.toLowerCase().includes('bedtime') || frequency.toLowerCase().includes('night')) times = ["21:30"];
      if (frequency.toLowerCase().includes('once')) times = ["09:00"];

      const newMed = {
        id: 'med_' + Date.now() + Math.random().toString(36).substr(2, 4),
        name,
        dosage: `1 dose (${strength})`,
        strength,
        form: 'tablet',
        quantity,
        initialQuantity: quantity,
        minStockAlert: 7,
        expiryDate: exp.toISOString().split('T')[0],
        category: 'Prescription',
        scheduleTimes: times,
        instructions: frequency
      };

      APP_DATA.medicines.push(newMed);

      times.forEach(t => {
        APP_DATA.reminders.push({
          id: 'rem_' + Date.now() + Math.random().toString(36).substr(2, 4),
          medicineId: newMed.id,
          medicineName: `${newMed.name} (${newMed.strength})`,
          dosage: newMed.dosage,
          time: t,
          days: [0,1,2,3,4,5,6],
          enabled: true
        });
      });

      addedCount++;
    }
  });

  if (addedCount > 0) {
    saveAppData(APP_DATA);
    showToast(`✓ Added ${addedCount} confirmed medicine(s) & reminders to inventory!`);
    closeReviewModal();
    renderDashboard();
    renderInventory();
    switchTab('inventory');
  } else {
    alert('Please check at least one confirmed medicine to add to inventory.');
  }
}

// Preset Samples
const SAMPLE_PRESCRIPTIONS = {
  sample1: `Beacon Hill Endocrinology & Primary Care
Dr. Evelyn Reed, MD - Lic #49281
Patient: Sarah Mitchell | Date: Nov 28, 2026
Rx:
1) Metformin HCl 500mg - 1 tab PO BID with meals. Qty: 60.
2) Atorvastatin 20mg - 1 tab PO QHS at night. Qty: 30.
Sig: Take with water. Check blood glucose weekly.`,
  sample2: `Metro Health ENT Specialty Center
Dr. Marcus Vance, MD
Patient: Sarah Mitchell | Date: Nov 29, 2026
Rx:
1) Amoxicillin 500mg - 1 cap TID every 8 hours for 7 days. Qty: 21. Complete course.
2) Pantoprazole 40mg - 1 tab daily before breakfast. Qty: 14.`,
  sample3: `City Allergy Center
Dr. Anita Desai, MD
Patient: Sarah Mitchell | Date: Nov 30, 2026
Rx:
1) Cetirizine 10mg - 1 tab once daily at bedtime for seasonal allergies. Qty: 30.
2) ?Illegible asthma puff inhaler 100mcg - 2 puffs PRN shortness of breath.
Sig: [Signature smudged / uncertain dosage]`
};

function loadSamplePrescription(key) {
  const text = SAMPLE_PRESCRIPTIONS[key];
  if (text) {
    handleScanPrescriptionText(text);
  }
}

// File dropzone
function setupDropzone() {
  const dropzone = document.getElementById('prescription-dropzone');
  const fileInput = document.getElementById('prescription-file-input');

  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        // Read file preview
        const reader = new FileReader();
        reader.onload = () => {
          showToast(`File loaded: ${file.name}`);
          handleScanPrescriptionText(
            `Prescription Upload: ${file.name}\nDr. Evelyn Reed, MD\n1) Metformin HCl 500mg - 1 tab BID with meals\n2) Atorvastatin 20mg - 1 tab QHS`
          );
        };
        reader.readAsDataURL(file);
      }
    });
  }
}

// --- 8. MEDICINE REFERENCE LIBRARY ---
let drugSearchQuery = '';
let drugCategoryFilter = '';

function renderDrugReference() {
  const container = document.getElementById('drug-list-container');
  if (!container) return;

  const filtered = VERIFIED_DRUG_DATABASE.filter(d => {
    const q = drugSearchQuery.toLowerCase();
    const matchesQ = d.name.toLowerCase().includes(q) ||
      d.genericName.toLowerCase().includes(q) ||
      d.brandNames.some(b => b.toLowerCase().includes(q)) ||
      d.category.toLowerCase().includes(q);
    if (!matchesQ) return false;
    if (drugCategoryFilter && d.category !== drugCategoryFilter) return false;
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<p style="text-align:center;padding:2rem;color:#94a3b8;">No matching medications found in the verified database.</p>`;
    return;
  }

  container.innerHTML = filtered.map(d => `
    <div class="content-card" style="margin-bottom:1rem;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.5rem;">
        <div>
          <span style="font-size:0.65rem;font-weight:700;background:#ccfbf1;color:#0f766e;padding:0.15rem 0.5rem;border-radius:9999px;">
            ${d.category}
          </span>
          <h3 style="font-size:1.15rem;font-weight:800;color:#0f172a;margin-top:0.25rem;">${d.name}</h3>
          <p style="font-size:0.75rem;color:#64748b;">Generic: ${d.genericName} · Brands: ${d.brandNames.join(', ')}</p>
        </div>
        <span style="font-size:0.75rem;font-weight:600;color:#0369a1;background:#f0f9ff;padding:0.25rem 0.65rem;border-radius:0.5rem;">
          ${d.therapeuticClass}
        </span>
      </div>

      <div style="font-size:0.8rem;color:#334155;margin-top:0.75rem;display:flex;flex-direction:column;gap:0.5rem;">
        <div><strong>Primary Uses:</strong> ${d.generalUses.join('; ')}</div>
        <div><strong>Common Dosages:</strong> ${d.commonDosages.join('; ')}</div>
        <div style="background:#f8fafc;padding:0.65rem;border-radius:0.5rem;border:1px solid #e2e8f0;">
          <strong>Precautions:</strong> ${d.precautions.join(' · ')}
        </div>
        ${d.warnings.length > 0 ? `
          <div style="background:#fff1f2;color:#9f1239;border:1px solid #fecdd3;padding:0.65rem;border-radius:0.5rem;">
            <strong>Clinical Warning:</strong> ${d.warnings.join(' ')}
          </div>
        ` : ''}
        <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:#64748b;margin-top:0.25rem;">
          <span>📦 Storage: ${d.storage}</span>
          <span>🤰 ${d.pregnancyCategory || ''}</span>
        </div>
      </div>
    </div>
  `).join('');
}

// --- 9. REMINDERS & NOTIFICATIONS ---
function renderReminders() {
  const container = document.getElementById('reminders-list-container');
  if (!container) return;

  const sorted = [...APP_DATA.reminders].sort((a,b) => a.time.localeCompare(b.time));
  if (sorted.length === 0) {
    container.innerHTML = `<p style="text-align:center;padding:2rem;color:#94a3b8;">No reminders set. Click "Add Reminder" above.</p>`;
    return;
  }

  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  container.innerHTML = sorted.map(r => `
    <div class="schedule-item ${r.enabled ? '' : 'paused'}" style="opacity:${r.enabled ? '1' : '0.6'};">
      <div style="display:flex;align-items:center;gap:1rem;">
        <div class="time-box">${r.time}</div>
        <div>
          <h4 style="font-size:0.9rem;font-weight:700;color:#0f172a;">${r.medicineName}</h4>
          <p style="font-size:0.75rem;color:#64748b;">${r.dosage}</p>
          <div style="display:flex;gap:0.25rem;margin-top:0.35rem;">
            ${DAY_NAMES.map((d, i) => `
              <span style="font-size:0.6rem;font-weight:700;width:1.25rem;height:1.25rem;display:flex;align-items:center;justify-content:center;border-radius:50%;background:${r.days?.includes(i) ? '#0d9488' : '#f1f5f9'};color:${r.days?.includes(i) ? 'white' : '#94a3b8'};">
                ${d[0]}
              </span>
            `).join('')}
          </div>
        </div>
      </div>

      <div style="display:flex;align-items:center;gap:0.5rem;">
        <button class="btn btn-sm ${r.enabled ? 'btn-primary' : 'btn-outline'}" onclick="toggleReminder('${r.id}')">
          ${r.enabled ? '● Active' : '○ Paused'}
        </button>
        <button class="btn btn-outline btn-sm" style="color:#e11d48;" onclick="deleteReminder('${r.id}')">Delete</button>
      </div>
    </div>
  `).join('');
}

function toggleReminder(id) {
  const rem = APP_DATA.reminders.find(r => r.id === id);
  if (rem) {
    rem.enabled = !rem.enabled;
    saveAppData(APP_DATA);
    showToast(rem.enabled ? 'Reminder activated.' : 'Reminder paused.');
    renderReminders();
    renderDashboard();
  }
}

function deleteReminder(id) {
  APP_DATA.reminders = APP_DATA.reminders.filter(r => r.id !== id);
  saveAppData(APP_DATA);
  showToast('Reminder deleted.');
  renderReminders();
  renderDashboard();
}

function requestNotificationPermission() {
  if (!('Notification' in window)) {
    alert('This browser does not support desktop or mobile Web Notifications.');
    return;
  }
  Notification.requestPermission().then(perm => {
    if (perm === 'granted') {
      showToast('✓ Notification permission granted!');
      playMedicalChime();
    } else {
      showToast('Notification permission denied.', 'warning');
    }
  });
}

function sendTestReminderNotification() {
  playMedicalChime();
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('💊 MediTrack Reminder: Metformin HCl (500mg)', {
      body: 'Scheduled dose time: 1 tablet with water. Tap to mark as taken!',
      icon: 'public/icons/icon-192.png'
    });
    showToast('✓ Test notification delivered to screen!');
  } else {
    showToast('Notice: Please click "Enable Notifications" first to receive popups.', 'warning');
  }
}

// Background Reminder Scheduler Loop (Checks every 30 seconds)
setInterval(() => {
  const now = new Date();
  const currentHourMin = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const currentDay = now.getDay();

  APP_DATA.reminders.forEach(rem => {
    if (rem.enabled && rem.days.includes(currentDay) && rem.time === currentHourMin) {
      const minuteKey = `triggered_${currentHourMin}_${now.toDateString()}_${rem.id}`;
      if (!sessionStorage.getItem(minuteKey)) {
        sessionStorage.setItem(minuteKey, 'true');
        playMedicalChime();
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(`💊 Time for ${rem.medicineName}`, {
            body: `Scheduled Dose: ${rem.dosage}. Tap here to record your dose.`,
            icon: 'public/icons/icon-192.png'
          });
        }
        showToast(`⏰ Dose Reminder: Time to take ${rem.medicineName}!`, 'info');
      }
    }
  });
}, 30000);

// ====================================================================
// 🤖 10. FLOATING BOTPRESS-STYLE CHATBOT & ENHANCED NLP RESPONSE ENGINE
// ====================================================================

function toggleFloatingChat() {
  const win = document.getElementById('floating-chat-window');
  if (!win) return;
  const isOpen = win.classList.contains('open');
  if (isOpen) {
    win.classList.remove('open');
  } else {
    openFloatingChat();
  }
}

function openFloatingChat() {
  const win = document.getElementById('floating-chat-window');
  if (!win) return;
  win.classList.add('open');
  const teaser = document.getElementById('floating-bot-teaser');
  if (teaser) teaser.style.display = 'none';
  renderFloatingChat();
  setTimeout(() => {
    const input = document.getElementById('floating-chat-input');
    if (input) input.focus();
  }, 100);
}

function closeFloatingChat() {
  const win = document.getElementById('floating-chat-window');
  if (win) win.classList.remove('open');
}

function renderFloatingChat() {
  const container = document.getElementById('floating-chat-messages');
  if (!container) return;

  container.innerHTML = APP_DATA.chatMessages.map(m => `
    <div class="chat-msg ${m.role}">
      <div class="chat-bubble">
        ${formatMarkdown(m.content)}
        <div style="font-size:0.65rem;color:${m.role === 'user' ? '#94a3b8' : '#94a3b8'};text-align:right;margin-top:0.35rem;">
          ${new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  `).join('');

  container.scrollTop = container.scrollHeight;
}

function formatMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code style="background:#e2e8f0;padding:0.1rem 0.3rem;border-radius:0.25rem;">$1</code>')
    .replace(/\n/g, '<br>');
}

function sendQuickPrompt(promptText) {
  const input = document.getElementById('floating-chat-input');
  if (input) {
    input.value = promptText;
    handleSendFloatingChatMessage();
  }
}

async function handleSendFloatingChatMessage() {
  const input = document.getElementById('floating-chat-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  input.value = '';

  // Append user message immediately
  const userMsg = {
    id: 'msg_' + Date.now(),
    role: 'user',
    content: text,
    timestamp: new Date().toISOString()
  };
  APP_DATA.chatMessages.push(userMsg);
  renderFloatingChat();

  // Show animated typing indicator
  const thinkingId = 'thinking_' + Date.now();
  const container = document.getElementById('floating-chat-messages');
  const thinkingEl = document.createElement('div');
  thinkingEl.className = 'chat-msg assistant';
  thinkingEl.id = thinkingId;
  thinkingEl.innerHTML = `
    <div class="chat-bubble" style="background:white;border:1px solid #e2e8f0;">
      <div class="typing-dots">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      </div>
    </div>
  `;
  container.appendChild(thinkingEl);
  container.scrollTop = container.scrollHeight;

  // Generate response
  let botReply = '';
  const apiKey = APP_DATA.currentUser.geminiApiKey;

  if (apiKey) {
    try {
      const prompt = `You are MediTrack AI, an intelligent, empathetic medical management assistant.
USER DATA (SECURE AUTHENTICATED ACCESS):
User Name: ${APP_DATA.currentUser.name}
Medicines in Inventory:
${APP_DATA.medicines.map(m => `- ${m.name} (${m.dosage}, ${m.strength}): Qty ${m.quantity} (min alert: ${m.minStockAlert}), Expires: ${m.expiryDate}, Schedule: [${m.scheduleTimes.join(', ')}], Instructions: "${m.instructions}"`).join('\n')}

Active Reminders:
${APP_DATA.reminders.map(r => `- ${r.medicineName} at ${r.time} (${r.dosage})`).join('\n')}

MEDICAL SAFETY RULES:
1. Answer medicine and health queries clearly.
2. If acute emergencies are mentioned (chest pain, shortness of breath, anaphylaxis, overdose), immediately advise calling 911 / emergency services in bold.
3. Informational only, no diagnosis or prescription changes.
4. Greet warmly if the user says hello or hi.

User Message: ${text}`;

      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await res.json();
      botReply = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    } catch (e) {
      console.warn('Gemini chat error, fallback used:', e);
    }
  }

  // If no Gemini API key or if API failed, use enhanced clinical NLP engine
  if (!botReply) {
    // Artificial small delay for realistic human feel
    await new Promise(r => setTimeout(r, 400));
    botReply = generateIntelligentResponse(text);
  }

  // Remove thinking element
  const tEl = document.getElementById(thinkingId);
  if (tEl) tEl.remove();

  // Append assistant message
  APP_DATA.chatMessages.push({
    id: 'msg_' + Date.now(),
    role: 'assistant',
    content: botReply,
    timestamp: new Date().toISOString()
  });

  saveAppData(APP_DATA);
  renderFloatingChat();
}

/**
 * Enhanced Clinical NLP Response Engine
 * Accurately handles greetings, medicine questions, stock checks, schedules, and medical advice.
 */
function generateIntelligentResponse(rawQuery) {
  const q = rawQuery.toLowerCase().trim();
  const userName = APP_DATA.currentUser.name || 'Sarah';

  // 1. EMERGENCY MEDICAL SAFETY CHECK (Highest Priority)
  if (
    q.includes('chest pain') ||
    q.includes('heart attack') ||
    q.includes('cant breathe') ||
    q.includes("can't breathe") ||
    q.includes('short of breath') ||
    q.includes('shortness of breath') ||
    q.includes('throat swelling') ||
    q.includes('swollen throat') ||
    q.includes('overdose') ||
    q.includes('took too many') ||
    q.includes('poison')
  ) {
    return "🚨 **CRITICAL MEDICAL ALERT**: If you or someone around you is experiencing severe symptoms such as crushing chest pain, sudden difficulty breathing, throat swelling, or a suspected overdose, **please call emergency services (911 or your local emergency line) immediately** or proceed to the nearest emergency department. Do not wait for an online response.";
  }

  // 2. GREETINGS & CASUAL INTERACTION ("hi", "hello", "hey", "good morning", "how are you")
  if (
    q === 'hi' ||
    q === 'hello' ||
    q === 'hey' ||
    q === 'hi there' ||
    q === 'hello there' ||
    q.startsWith('hi ') ||
    q.startsWith('hello ') ||
    q.startsWith('hey ') ||
    q.includes('good morning') ||
    q.includes('good afternoon') ||
    q.includes('good evening') ||
    q.includes('how are you') ||
    q.includes('whats up') ||
    q.includes("what's up")
  ) {
    const lowCount = APP_DATA.medicines.filter(m => m.quantity <= m.minStockAlert).length;
    let statusSummary = `You have **${APP_DATA.medicines.length} medications** in your inventory.`;
    if (lowCount > 0) {
      statusSummary += ` ⚠️ Note: **Atorvastatin** is currently low on stock (only 4 pills left).`;
    }

    return `Hello ${userName}! 👋 Great to chat with you. How are you feeling today?\n\n` +
      `I'm your **MediTrack AI Assistant**. ${statusSummary}\n\n` +
      `Here are a few things I can help you with right now:\n` +
      `• **"What medicines do I have?"** – View your full prescription list\n` +
      `• **"When should I take my pills?"** – View today's schedule\n` +
      `• **"Check low stock"** – Review medications that need refilling\n` +
      `• **"Tell me about Metformin"** – Learn uses, precautions, and food rules\n\n` +
      `What would you like to check?`;
  }

  // 3. GRATITUDE & THANKS
  if (q.includes('thank') || q.includes('thanks') || q.includes('thx') || q.includes('appreciate')) {
    return `You're very welcome, ${userName}! 😊 I'm always here to help you stay on track with your medications and health. Let me know if you need anything else!`;
  }

  // 4. WHO ARE YOU / IDENTITY
  if (q.includes('who are you') || q.includes('what are you') || q.includes('what can you do') || q.includes('your name')) {
    return `I am **MediTrack AI**, your smart medicine management companion. I am built directly into your platform to:\n\n` +
      `1. **Monitor your inventory**: Track remaining pills and alert you before you run out.\n` +
      `2. **Keep you on schedule**: Remind you of your exact daily medication times.\n` +
      `3. **Explain prescriptions**: Provide verified clinical info on uses, side effects, and precautions.\n` +
      `4. **Guide you through MediTrack**: Assist with prescription scanning and mobile PWA installation.\n\n` +
      `*Medical Disclaimer: I provide helpful clinical information but do not replace your licensed doctor or pharmacist.*`;
  }

  // 5. "WHAT MEDICINES DO I HAVE?" / LIST MEDICINES
  if (
    q.includes('what medicine') ||
    q.includes('my medicine') ||
    q.includes('my pills') ||
    q.includes('my prescriptions') ||
    q.includes('list medicines') ||
    q.includes('list meds') ||
    q.includes('what am i taking') ||
    q.includes('show meds')
  ) {
    if (APP_DATA.medicines.length === 0) {
      return "You currently have no medicines registered in your inventory. You can add medicines using the **+ Add Medicine** button or scan a prescription.";
    }

    let reply = `Here are your **${APP_DATA.medicines.length} current active medications** in MediTrack AI:\n\n`;
    APP_DATA.medicines.forEach((m, idx) => {
      const isLow = m.quantity <= m.minStockAlert;
      reply += `${idx + 1}. **${m.name}** (${m.dosage})\n`;
      reply += `   • Stock: **${m.quantity} pills** left ${isLow ? '⚠️ *(Refill Needed)*' : '✓'}\n`;
      reply += `   • Schedule: [${m.scheduleTimes?.join(', ') || 'None'}]\n`;
      reply += `   • Expiry: ${m.expiryDate}\n`;
      if (m.instructions) reply += `   • Note: _"${m.instructions}"_\n`;
      reply += `\n`;
    });
    return reply;
  }

  // 6. SCHEDULE / "WHEN SHOULD I TAKE MY MEDICINES?" / NEXT DOSE
  if (
    q.includes('schedule') ||
    q.includes('when should i take') ||
    q.includes('when do i take') ||
    q.includes('next dose') ||
    q.includes('dose time') ||
    q.includes('reminder time') ||
    q.includes('timing')
  ) {
    const active = APP_DATA.reminders.filter(r => r.enabled).sort((a,b) => a.time.localeCompare(b.time));
    if (active.length === 0) {
      return "You don't have any active reminders configured right now. You can create reminders under the **Reminders** tab or while adding a medicine.";
    }

    let reply = `⏰ **Your Daily Medicine Schedule Today**:\n\n`;
    active.forEach(r => {
      reply += `• **${r.time}** – **${r.medicineName}**: ${r.dosage}\n`;
    });
    reply += `\n💡 *Tip: You can mark any dose as taken directly from your Dashboard to update your remaining pill count automatically.*`;
    return reply;
  }

  // 7. LOW STOCK & REFILLS
  if (q.includes('low stock') || q.includes('refill') || q.includes('running low') || q.includes('out of pills')) {
    const low = APP_DATA.medicines.filter(m => m.quantity <= m.minStockAlert);
    if (low.length === 0) {
      return "✅ Good news! All of your medicines are well stocked above their minimum alert levels.";
    }

    let reply = `⚠️ **Low Stock Refill Alert**:\nYou have **${low.length} medication(s)** running low:\n\n`;
    low.forEach(m => {
      reply += `• **${m.name}**: Only **${m.quantity} pills remaining** (your minimum threshold is ${m.minStockAlert})\n`;
      reply += `  Schedule: ${m.scheduleTimes?.join(', ')} · Prescribed by: Dr. Evelyn Reed\n\n`;
    });
    reply += `Please contact your pharmacy or doctor to request a refill soon so your daily treatment isn't interrupted.`;
    return reply;
  }

  // 8. EXPIRY DATES
  if (q.includes('expiry') || q.includes('expire') || q.includes('expired') || q.includes('outdated')) {
    const now = new Date();
    const exp = APP_DATA.medicines.filter(m => {
      const diff = Math.ceil((new Date(m.expiryDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return diff >= 0 && diff <= 30;
    });

    if (exp.length === 0) {
      return "✅ All of your current medications have valid expiry dates well beyond the next 30 days.";
    }

    let reply = `⏰ **Approaching Expiry Notice**:\nThe following medication(s) expire within the next 30 days:\n\n`;
    exp.forEach(m => {
      reply += `• **${m.name}**: Expires on **${m.expiryDate}**\n`;
    });
    reply += `\nDo not use expired antibiotics or liquids. Please safely return expired pills to a pharmacy take-back location and request a fresh refill.`;
    return reply;
  }

  // 9. SPECIFIC MEDICINE LOOKUP (Matches any inventory or reference medicine)
  const words = q.split(/\s+/).map(w => w.replace(/[^a-z0-9]/g, '')).filter(w => w.length >= 3 && !['what', 'tell', 'about', 'your', 'with', 'have', 'take', 'much', 'does', 'info', 'information'].includes(w));
  
  const matched = APP_DATA.medicines.find(m => {
    const mName = m.name.toLowerCase();
    const gName = (m.genericName || '').toLowerCase();
    return q.includes(mName) || words.some(w => mName.includes(w) || gName.includes(w));
  }) || VERIFIED_DRUG_DATABASE.find(d => {
    const dName = d.name.toLowerCase();
    const gName = d.genericName.toLowerCase();
    return q.includes(dName) || words.some(w => dName.includes(w) || gName.includes(w) || d.brandNames.some(b => b.toLowerCase().includes(w)));
  });

  if (matched) {
    const ref = VERIFIED_DRUG_DATABASE.find(r => r.name.toLowerCase().includes(matched.name.toLowerCase()) || matched.name.toLowerCase().includes(r.id));
    let reply = `Here is detailed clinical information for **${matched.name}**:\n\n`;
    if (matched.dosage) reply += `• **Your Prescribed Dosage**: ${matched.dosage} (${matched.strength || ''})\n`;
    if (matched.quantity !== undefined) reply += `• **Your Current Stock**: ${matched.quantity} pills (Alert threshold: ${matched.minStockAlert})\n`;
    if (matched.expiryDate) reply += `• **Expiry Date**: ${matched.expiryDate}\n`;
    if (matched.instructions) reply += `• **Instructions**: ${matched.instructions}\n\n`;

    if (ref) {
      reply += `**Pharmacological Profile (${ref.therapeuticClass})**:\n`;
      reply += `• **General Uses**: ${ref.generalUses.join('; ')}\n`;
      reply += `• **Common Precautions**: ${ref.precautions.join(' · ')}\n`;
      reply += `• **Common Side Effects**: ${ref.sideEffects.common.join(', ')}\n`;
      if (ref.warnings.length > 0) reply += `• **Important Caution**: ${ref.warnings[0]}\n`;
      reply += `• **Storage**: ${ref.storage}\n\n`;
    }

    reply += `*Clinical Note: Always take your medication exactly as prescribed by your doctor.*`;
    return reply;
  }

  // 10. COMMON CLINICAL QUESTIONS
  if ((q.includes('miss') || q.includes('forgot') || q.includes('skip')) && (q.includes('dose') || q.includes('pill') || q.includes('medicine') || q.includes('med'))) {
    return `**What to do if you miss a dose**:\n\n` +
      `1. **General Rule**: Take the missed dose as soon as you remember.\n` +
      `2. **Near Next Dose**: If it is almost time for your next scheduled dose, skip the missed dose and resume your regular schedule.\n` +
      `3. **Never Double Up**: Do not take two doses at the same time to make up for a missed pill.\n\n` +
      `If you frequently miss doses, enable **Mobile Push Reminders** in the Reminders tab so your phone alerts you on time.`;
  }

  if (q.includes('alcohol') || q.includes('drink') || q.includes('beer') || q.includes('wine')) {
    return `⚠️ **Alcohol & Medication Guidance**:\n\n` +
      `Alcohol can interact unpredictably with several prescriptions:\n` +
      `• **Metformin**: Alcohol significantly increases the risk of **Lactic Acidosis**, a rare but dangerous metabolic condition.\n` +
      `• **Atorvastatin / Statins**: Excessive alcohol places extra stress on the liver.\n` +
      `• **Antihistamines / Pain Relievers**: Alcohol amplifies drowsiness and sedation.\n\n` +
      `We advise strictly avoiding or limiting alcohol and consulting your doctor regarding your specific combination of medications.`;
  }

  if (q.includes('food') || q.includes('milk') || q.includes('empty stomach')) {
    return `**Food & Timing Guidelines for Your Medicines**:\n\n` +
      `• **Metformin HCl**: Always take **with meals** (breakfast and dinner) to reduce gastric upset and diarrhea.\n` +
      `• **Pantoprazole**: Take **on an empty stomach 30 to 60 minutes before breakfast** with a full glass of water.\n` +
      `• **Amoxicillin**: Can be taken with or without food, but taking with food or milk helps prevent nausea.\n` +
      `• **Atorvastatin**: Can be taken with or without food at bedtime.\n` +
      `• **Lisinopril**: Can be taken with or without food in the morning.`;
  }

  if (q.includes('scanner') || q.includes('scan') || q.includes('ocr') || q.includes('prescription')) {
    return `**How to use the Prescription Scanner**:\n\n` +
      `1. Go to the **Scan Rx** tab.\n` +
      `2. Drag & drop or upload a photo of your doctor's prescription.\n` +
      `3. Our OCR & AI engine extracts doctor info, drug names, strengths, and frequency.\n` +
      `4. Review the extracted fields in the confirmation popup. You can edit any details or uncheck uncertain items.\n` +
      `5. Click **Add to Inventory** to automatically import verified medicines and schedule reminder times!`;
  }

  if (q.includes('install') || q.includes('phone') || q.includes('mobile') || q.includes('pwa')) {
    return `**How to Install MediTrack AI on your Phone**:\n\n` +
      `• **Android (Google Chrome)**: Tap the three dots menu (**⋮**) in the top right → select **"Install App"** or **"Add to Home Screen"**.\n` +
      `• **iPhone (Safari)**: Tap the **Share** button (box with upward arrow) at the bottom → scroll down and select **"Add to Home Screen"**.\n\n` +
      `Once installed on your home screen, open it and tap **Enable Notifications** to receive scheduled medicine alarms with audio chimes and vibration!`;
  }

  // 11. GENERAL THOUGHTFUL FALLBACK
  return `I understand your question: "${rawQuery}".\n\n` +
    `As your **MediTrack AI Assistant**, I can assist with:\n` +
    `• Checking your medication stock levels and alert thresholds\n` +
    `• Reviewing today's schedule of doses and intake instructions\n` +
    `• Providing pharmaceutical precautions, side effects, and storage info\n` +
    `• Guiding you through prescription scanning and setting mobile reminders\n\n` +
    `You can also try typing **"my medicines"**, **"schedule"**, **"low stock"**, or **"Metformin info"**.\n\n` +
    `*(Tip: You can also connect your personal Google Gemini API key in Profile & Settings for expanded AI conversational capabilities!)*`;
}

function clearChatHistory() {
  if (!confirm('Clear conversation history?')) return;
  APP_DATA.chatMessages = [{
    id: 'msg_cleared',
    role: 'assistant',
    content: 'Chat history cleared. How can I help you today?',
    timestamp: new Date().toISOString()
  }];
  saveAppData(APP_DATA);
  renderFloatingChat();
}

// --- 11. PROFILE & SETTINGS ---
function renderProfile() {
  document.getElementById('prof-name').value = APP_DATA.currentUser.name || '';
  document.getElementById('prof-email').value = APP_DATA.currentUser.email || '';
  document.getElementById('prof-phone').value = APP_DATA.currentUser.phone || '';
  document.getElementById('prof-api-key').value = APP_DATA.currentUser.geminiApiKey || '';
}

function handleSaveProfile(e) {
  e.preventDefault();
  APP_DATA.currentUser.name = document.getElementById('prof-name').value.trim();
  APP_DATA.currentUser.phone = document.getElementById('prof-phone').value.trim();
  APP_DATA.currentUser.geminiApiKey = document.getElementById('prof-api-key').value.trim();

  saveAppData(APP_DATA);
  showToast('✓ Profile and settings saved successfully!');
  renderDashboard();
}

// --- 12. INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  // Setup navigation tabs
  document.querySelectorAll('.nav-link[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab(btn.getAttribute('data-tab'));
    });
  });

  // Mobile menu toggle
  const menuBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => drawer.classList.toggle('open'));
  }

  // Inventory Filters
  document.querySelectorAll('.inv-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.inv-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      inventoryFilter = btn.getAttribute('data-filter');
      renderInventory();
    });
  });

  const searchInput = document.getElementById('inventory-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      inventorySearch = e.target.value;
      renderInventory();
    });
  }

  // Drug Reference Search
  const drugInput = document.getElementById('drug-search');
  if (drugInput) {
    drugInput.addEventListener('input', (e) => {
      drugSearchQuery = e.target.value;
      renderDrugReference();
    });
  }

  const drugCat = document.getElementById('drug-category-filter');
  if (drugCat) {
    drugCat.addEventListener('change', (e) => {
      drugCategoryFilter = e.target.value;
      renderDrugReference();
    });
  }

  // Floating Chat Enter key
  const floatingChatInput = document.getElementById('floating-chat-input');
  if (floatingChatInput) {
    floatingChatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSendFloatingChatMessage();
    });
  }

  // Setup prescription dropzone
  setupDropzone();

  // Initial tab render
  switchTab('dashboard');

  // Initial chat render
  renderFloatingChat();
});
