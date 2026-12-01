export interface MedicineReference {
  id: string;
  name: string;
  genericName: string;
  brandNames: string[];
  category: string;
  therapeuticClass: string;
  generalUses: string[];
  commonDosages: string[];
  precautions: string[];
  warnings: string[];
  storage: string;
  sideEffects: {
    common: string[];
    serious: string[];
  };
  interactions: string[];
  pregnancyCategory?: string;
  disclaimer: string;
}

export const VERIFIED_MEDICINE_DATABASE: MedicineReference[] = [
  {
    id: "metformin",
    name: "Metformin",
    genericName: "Metformin Hydrochloride",
    brandNames: ["Glucophage", "Fortamet", "Glumetza", "Riomet"],
    category: "Antidiabetic",
    therapeuticClass: "Biguanide",
    generalUses: [
      "Management of Type 2 Diabetes Mellitus in adults and children 10 years and older",
      "Off-label: Management of Polycystic Ovary Syndrome (PCOS)",
      "Helps lower basal and postprandial blood glucose"
    ],
    commonDosages: ["500 mg", "850 mg", "1000 mg twice daily with meals"],
    precautions: [
      "Take with meals to reduce gastrointestinal upset (nausea, diarrhea)",
      "Swallow extended-release tablets whole; do not crush or chew",
      "Monitor kidney function (eGFR) and liver function regularly",
      "Stay well hydrated, especially in hot weather or during exercise"
    ],
    warnings: [
      "Risk of Lactic Acidosis: A rare but severe metabolic complication. Discontinue temporarily before iodinated contrast imaging or major surgery.",
      "Avoid excessive alcohol intake while taking metformin.",
      "Contraindicated in severe renal impairment (eGFR < 30 mL/min/1.73m²)."
    ],
    storage: "Store at room temperature (20°C to 25°C / 68°F to 77°F) away from moisture and direct heat.",
    sideEffects: {
      common: ["Nausea", "Diarrhea", "Abdominal discomfort", "Metallic taste", "Flatulence"],
      serious: ["Lactic acidosis symptoms (extreme fatigue, muscle pain, difficulty breathing, hypothermia)", "Vitamin B12 deficiency with long-term use"]
    },
    interactions: ["Iodinated radiographic contrast media", "Alcohol", "Cimetidine", "Diuretics"],
    pregnancyCategory: "B (Consult OB-GYN)",
    disclaimer: "Informational only. Dosage titration must be directed by your prescribing endocrinologist or primary physician."
  },
  {
    id: "atorvastatin",
    name: "Atorvastatin",
    genericName: "Atorvastatin Calcium",
    brandNames: ["Lipitor", "Atorva", "Storvas"],
    category: "Cardiovascular / Lipid-Lowering",
    therapeuticClass: "HMG-CoA Reductase Inhibitor (Statin)",
    generalUses: [
      "Reduction of elevated total cholesterol, LDL-C, and triglycerides in primary hyperlipidemia",
      "Prevention of cardiovascular events (heart attack, stroke) in high-risk patients",
      "Secondary prevention in established coronary artery disease"
    ],
    commonDosages: ["10 mg", "20 mg", "40 mg", "80 mg once daily at any time of day"],
    precautions: [
      "Can be taken with or without food, but should be taken at the same time each day",
      "Avoid consuming large quantities of grapefruit or grapefruit juice (>1 quart/day)",
      "Periodic liver enzyme monitoring as advised by physician"
    ],
    warnings: [
      "Risk of Myopathy and Rhabdomyolysis: Promptly report unexplained muscle pain, tenderness, or weakness, especially if accompanied by dark urine or fever.",
      "Contraindicated in active liver disease or unexplained persistent elevations in transaminases.",
      "Contraindicated in pregnancy and nursing mothers."
    ],
    storage: "Store at controlled room temperature 20°C to 25°C (68°F to 77°F). Protect from moisture.",
    sideEffects: {
      common: ["Mild muscle ache", "Headache", "Joint pain", "Diarrhea", "Dyspepsia"],
      serious: ["Severe rhabdomyolysis", "Liver injury (jaundice, dark urine)", "Elevated blood glucose"]
    },
    interactions: ["Grapefruit juice", "Clarithromycin", "Cyclosporine", "Gemfibrozil", "Protease inhibitors"],
    pregnancyCategory: "X (Contraindicated)",
    disclaimer: "Informational reference. Never discontinue statin therapy without consulting your cardiologist."
  },
  {
    id: "amoxicillin",
    name: "Amoxicillin",
    genericName: "Amoxicillin Trihydrate",
    brandNames: ["Amoxil", "Moxatag", "Trimox", "Augmentin (when with clavulanate)"],
    category: "Antibiotic",
    therapeuticClass: "Beta-Lactam / Aminopenicillin",
    generalUses: [
      "Bacterial infections of the ear, nose, throat (strep pharyngitis, acute otitis media)",
      "Lower respiratory tract infections (bronchitis, pneumonia)",
      "Urinary tract and uncomplicated skin infections",
      "H. pylori eradication (as part of combination therapy)"
    ],
    commonDosages: ["250 mg to 500 mg every 8 hours, or 500 mg to 875 mg every 12 hours"],
    precautions: [
      "Complete the entire prescribed course even if symptoms resolve early to prevent antibiotic resistance",
      "May be taken with food or milk to reduce stomach upset",
      "Does NOT treat viral infections like the common cold or influenza"
    ],
    warnings: [
      "Hypersensitivity / Anaphylaxis: Do not take if you have a known severe allergy to penicillin or cephalosporins.",
      "Clostridioides difficile-associated diarrhea (CDAD): May occur weeks after stopping antibiotics. Contact doctor if severe watery diarrhea develops."
    ],
    storage: "Store dry capsules/tablets at room temperature. Liquid suspensions may need refrigeration (check pharmacy label) and expire after 14 days.",
    sideEffects: {
      common: ["Mild diarrhea", "Nausea", "Vomiting", "Mild skin rash"],
      serious: ["Severe allergic reaction / anaphylaxis (swelling of face/lips, hives, wheezing)", "Severe watery diarrhea (C. diff)"]
    },
    interactions: ["Methotrexate", "Warfarin (may alter INR)", "Oral contraceptives (use back-up barrier method)"],
    pregnancyCategory: "B",
    disclaimer: "Antibiotic stewardship is essential. Never share or take leftover antibiotics without a doctor's order."
  },
  {
    id: "lisinopril",
    name: "Lisinopril",
    genericName: "Lisinopril",
    brandNames: ["Prinivil", "Zestril", "Qbrelis"],
    category: "Antihypertensive",
    therapeuticClass: "Angiotensin-Converting Enzyme (ACE) Inhibitor",
    generalUses: [
      "Treatment of hypertension (high blood pressure) to reduce risk of fatal and nonfatal stroke/MI",
      "Adjunctive therapy in heart failure",
      "Improvement of survival in hemodynamically stable patients within 24 hours of acute myocardial infarction"
    ],
    commonDosages: ["10 mg to 40 mg once daily"],
    precautions: [
      "Take at the same time every morning",
      "Rise slowly from sitting or lying down to prevent dizziness or orthostatic hypotension",
      "Avoid potassium supplements or salt substitutes containing potassium without physician approval"
    ],
    warnings: [
      "BOXED WARNING - FETAL TOXICITY: Discontinue immediately if pregnancy is detected; causes injury and death to developing fetus.",
      "Angioedema Risk: Sudden swelling of the face, lips, tongue, or larynx can cause fatal airway obstruction. Seek emergency care immediately."
    ],
    storage: "Store at 20°C to 25°C (68°F to 77°F). Keep container tightly closed.",
    sideEffects: {
      common: ["Persistent dry tickling cough", "Dizziness", "Headache", "Excessive tiredness"],
      serious: ["Angioedema", "Hyperkalemia (high blood potassium)", "Acute kidney injury"]
    },
    interactions: ["Potassium-sparing diuretics (spironolactone)", "NSAIDs (ibuprofen may blunt efficacy)", "Lithium"],
    pregnancyCategory: "D (Contraindicated in 2nd/3rd trimester)",
    disclaimer: "Monitor blood pressure regularly. Do not abruptly stop taking without physician consultation."
  },
  {
    id: "pantoprazole",
    name: "Pantoprazole",
    genericName: "Pantoprazole Sodium",
    brandNames: ["Protonix", "Pantocid", "Pan 40"],
    category: "Gastrointestinal",
    therapeuticClass: "Proton Pump Inhibitor (PPI)",
    generalUses: [
      "Short-term treatment of Erosive Esophagitis associated with Gastroesophageal Reflux Disease (GERD)",
      "Maintenance of healing of erosive esophagitis",
      "Pathological hypersecretory conditions including Zollinger-Ellison syndrome"
    ],
    commonDosages: ["40 mg once daily, preferably 30 to 60 minutes before breakfast"],
    precautions: [
      "Swallow tablet whole with water. Do not crush, chew, or split the delayed-release tablet.",
      "Take before meals for optimal inhibition of gastric proton pumps"
    ],
    warnings: [
      "Long-term use (>1 year) may increase the risk of bone fractures (hip, wrist, spine), Vitamin B12 deficiency, and hypomagnesemia.",
      "Increased risk of Clostridioides difficile-associated diarrhea."
    ],
    storage: "Store at controlled room temperature 20°C to 25°C (68°F to 77°F).",
    sideEffects: {
      common: ["Headache", "Diarrhea", "Nausea", "Abdominal pain", "Gas"],
      serious: ["Severe hypomagnesemia (seizures, arrhythmias)", "Interstitial nephritis", "Bone fractures with prolonged high doses"]
    },
    interactions: ["Clopidogrel", "Methotrexate", "Ketoconazole", "Warfarin"],
    pregnancyCategory: "B",
    disclaimer: "Informational only. Consult your gastroenterologist if reflux symptoms persist over 14 days."
  },
  {
    id: "cetirizine",
    name: "Cetirizine",
    genericName: "Cetirizine Dihydrochloride",
    brandNames: ["Zyrtec", "Cetzine", "Alerid"],
    category: "Antihistamine",
    therapeuticClass: "Second-Generation H1-Receptor Antagonist",
    generalUses: [
      "Relief of symptoms associated with seasonal and perennial allergic rhinitis (sneezing, runny nose, itchy/watery eyes)",
      "Treatment of uncomplicated skin manifestations of chronic idiopathic urticaria (hives)"
    ],
    commonDosages: ["5 mg to 10 mg once daily based on symptom severity"],
    precautions: [
      "May cause drowsiness in some individuals; exercise caution when operating heavy machinery",
      "Avoid alcohol and other central nervous system depressants"
    ],
    warnings: [
      "Dose adjustment recommended in patients with moderate to severe renal impairment (eGFR < 50 mL/min).",
      "Use with caution in elderly patients prone to urinary retention."
    ],
    storage: "Store between 20°C and 25°C (68°F to 77°F).",
    sideEffects: {
      common: ["Mild somnolence / drowsiness", "Dry mouth", "Fatigue", "Headache"],
      serious: ["Severe hypersensitivity reactions", "Urinary retention"]
    },
    interactions: ["Alcohol", "Sedatives / hypnotics", "Theophylline (may slightly decrease clearance)"],
    pregnancyCategory: "B",
    disclaimer: "Non-prescription / OTC information. Always check packaging label for specific indications."
  },
  {
    id: "paracetamol",
    name: "Paracetamol / Acetaminophen",
    genericName: "Acetaminophen / Paracetamol",
    brandNames: ["Tylenol", "Panadol", "Calpol", "Crocin", "Dolo 650"],
    category: "Analgesic / Antipyretic",
    therapeuticClass: "Non-Opioid Analgesic",
    generalUses: [
      "Temporary relief of mild to moderate pain (headaches, muscle aches, backaches, toothaches, minor arthritis pain)",
      "Reduction of fever"
    ],
    commonDosages: ["325 mg to 650 mg every 4 to 6 hours, or 1000 mg every 6 hours (Max 3000-4000 mg/day)"],
    precautions: [
      "Do NOT exceed 4,000 mg (4 grams) in a 24-hour period across all medications",
      "Check labels of combination cough, cold, and pain medicines to prevent accidental double-dosing",
      "Avoid alcohol consumption while taking acetaminophen"
    ],
    warnings: [
      "HEPATOTOXICITY WARNING: Severe liver damage may occur if you exceed maximum daily dose, take with 3+ alcoholic drinks daily, or take other acetaminophen-containing products.",
      "Immediately seek medical help if an overdose is suspected, even if asymptomatic."
    ],
    storage: "Store at room temperature 15°C to 30°C (59°F to 86°F).",
    sideEffects: {
      common: ["Rare at therapeutic doses; mild nausea"],
      serious: ["Acute liver failure / hepatotoxicity", "Rare serious skin reactions (Stevens-Johnson syndrome)"]
    },
    interactions: ["Warfarin (prolonged high doses may increase bleeding risk)", "Alcohol", "Isoniazid"],
    pregnancyCategory: "Generally considered safe under obstetric supervision",
    disclaimer: "First-line analgesic. Follow weight-based dosing strictly for infants and children."
  },
  {
    id: "ibuprofen",
    name: "Ibuprofen",
    genericName: "Ibuprofen",
    brandNames: ["Advil", "Motrin", "Brufen", "Nurofen"],
    category: "Analgesic / Anti-inflammatory",
    therapeuticClass: "Nonsteroidal Anti-inflammatory Drug (NSAID)",
    generalUses: [
      "Relief of signs and symptoms of rheumatoid arthritis and osteoarthritis",
      "Reduction of fever",
      "Relief of mild to moderate pain (dysmenorrhea, dental pain, musculoskeletal strain)"
    ],
    commonDosages: ["200 mg to 400 mg every 4 to 6 hours as needed with food (Max OTC 1200 mg/day, prescription 2400-3200 mg/day)"],
    precautions: [
      "Always take with food or milk to prevent stomach irritation and peptic ulcers",
      "Use the lowest effective dose for the shortest duration necessary",
      "Stay hydrated to protect renal function"
    ],
    warnings: [
      "BOXED WARNING - CARDIOVASCULAR & GI RISK: Increased risk of serious cardiovascular thrombotic events (myocardial infarction, stroke). Increased risk of serious gastrointestinal inflammation, ulceration, and bleeding, which can be fatal.",
      "Contraindicated for coronary artery bypass graft (CABG) perioperative pain.",
      "Avoid in the third trimester of pregnancy (causes premature closure of ductus arteriosus)."
    ],
    storage: "Store at 20°C to 25°C (68°F to 77°F). Protect from excessive heat and light.",
    sideEffects: {
      common: ["Dyspepsia / heartburn", "Nausea", "Stomach pain", "Dizziness"],
      serious: ["GI bleeding (black tarry stools, coffee-ground vomit)", "Acute renal failure", "Fluid retention / exacerbation of heart failure"]
    },
    interactions: ["Aspirin", "Anticoagulants (warfarin, apixaban)", "ACE inhibitors", "Lithium", "Corticosteroids"],
    pregnancyCategory: "Avoid, especially from 20 weeks gestation onwards",
    disclaimer: "NSAIDs require clinical caution in patients with history of ulcers, cardiovascular disease, or kidney disease."
  },
  {
    id: "levothyroxine",
    name: "Levothyroxine",
    genericName: "Levothyroxine Sodium",
    brandNames: ["Synthroid", "Levoxyl", "Euthyrox", "Thyronorm"],
    category: "Endocrine / Thyroid Hormone",
    therapeuticClass: "Synthetic T4 Thyroid Hormone",
    generalUses: [
      "Replacement therapy in congenital or acquired hypothyroidism of any etiology",
      "Pituitary TSH suppression in thyroid cancer and nodular goiters"
    ],
    commonDosages: ["25 mcg to 175 mcg once daily (individualized based on serum TSH)"],
    precautions: [
      "Take on an empty stomach with a full glass of water, at least 30 to 60 minutes before breakfast",
      "Separate by at least 4 hours from calcium supplements, iron supplements, antacids, or soy products which block absorption"
    ],
    warnings: [
      "BOXED WARNING: Thyroid hormones should not be used alone or in combination with other agents for the treatment of obesity or weight loss.",
      "Use with extreme caution and lower initial doses in elderly patients or those with underlying cardiovascular disease."
    ],
    storage: "Store at 20°C to 25°C (68°F to 77°F). Protect from light and moisture.",
    sideEffects: {
      common: ["Generally none if properly dosed"],
      serious: ["Symptoms of over-replacement / hyperthyroidism (palpitations, tremors, anxiety, weight loss, heat intolerance, insomnia)"]
    },
    interactions: ["Calcium carbonate", "Ferrous sulfate (iron)", "Proton pump inhibitors", "Cholestyramine", "Warfarin"],
    pregnancyCategory: "A (Crucial to maintain normal maternal thyroid hormone levels; dosage often increases during pregnancy)",
    disclaimer: "Dosage is strictly managed through periodic serum TSH laboratory blood tests."
  },
  {
    id: "amlodipine",
    name: "Amlodipine",
    genericName: "Amlodipine Besylate",
    brandNames: ["Norvasc", "Amlong", "Amlovas"],
    category: "Cardiovascular / Antihypertensive",
    therapeuticClass: "Dihydropyridine Calcium Channel Blocker",
    generalUses: [
      "Treatment of hypertension alone or in combination with other antihypertensive agents",
      "Management of chronic stable angina and vasospastic (Prinzmetal's) angina"
    ],
    commonDosages: ["2.5 mg, 5 mg, or 10 mg once daily"],
    precautions: [
      "Can be taken with or without food, at the same time each day",
      "Inspect feet and ankles for swelling (peripheral edema)",
      "Do not stop taking suddenly without consulting your doctor"
    ],
    warnings: [
      "Symptomatic hypotension is possible, particularly in patients with severe aortic stenosis.",
      "Rarely, patients with severe obstructive CAD have developed increased frequency, duration, or severity of angina upon starting or increasing dose."
    ],
    storage: "Store at 20°C to 25°C (68°F to 77°F). Keep in original container.",
    sideEffects: {
      common: ["Peripheral edema (swelling of ankles/feet)", "Dizziness", "Flushing", "Fatigue"],
      serious: ["Severe hypotension", "Syncope", "Worsening angina"]
    },
    interactions: ["Simvastatin (limit simvastatin dose to 20 mg/day)", "CYP3A4 inhibitors (ketoconazole, diltiazem)"],
    pregnancyCategory: "C",
    disclaimer: "Informational only. Regular home blood pressure tracking is recommended."
  },
  {
    id: "losartan",
    name: "Losartan",
    genericName: "Losartan Potassium",
    brandNames: ["Cozaar", "Losacar", "Repace"],
    category: "Antihypertensive",
    therapeuticClass: "Angiotensin II Receptor Blocker (ARB)",
    generalUses: [
      "Treatment of hypertension",
      "Reduction of stroke risk in patients with hypertension and left ventricular hypertrophy",
      "Treatment of diabetic nephropathy with elevated serum creatinine and proteinuria in type 2 diabetic patients"
    ],
    commonDosages: ["25 mg, 50 mg, or 100 mg once or twice daily"],
    precautions: [
      "May be taken with or without food",
      "Avoid salt substitutes containing potassium without consulting physician",
      "Stay well hydrated"
    ],
    warnings: [
      "BOXED WARNING - FETAL TOXICITY: Discontinue immediately when pregnancy is detected.",
      "Monitor serum potassium and renal function regularly."
    ],
    storage: "Store at 20°C to 25°C (68°F to 77°F). Protect from light.",
    sideEffects: {
      common: ["Dizziness", "Nasal congestion", "Back pain", "Fatigue"],
      serious: ["Hyperkalemia", "Renal impairment", "Angioedema (rare)"]
    },
    interactions: ["Potassium supplements", "NSAIDs", "Lithium", "Aliskiren"],
    pregnancyCategory: "D",
    disclaimer: "Informational reference. Regularly log blood pressure readings for your physician."
  },
  {
    id: "salbutamol",
    name: "Salbutamol / Albuterol",
    genericName: "Albuterol / Salbutamol Sulfate",
    brandNames: ["Ventolin", "ProAir", "Proventil", "Asthalin"],
    category: "Respiratory / Bronchodilator",
    therapeuticClass: "Short-Acting Beta-2 Adrenergic Agonist (SABA)",
    generalUses: [
      "Relief and prevention of bronchospasm in patients with reversible obstructive airway disease (asthma, COPD)",
      "Prevention of exercise-induced bronchospasm (EIB)"
    ],
    commonDosages: ["1 to 2 inhalations (90-108 mcg per puff) every 4 to 6 hours as needed for acute shortness of breath; 2 puffs 15-30 min prior to exercise"],
    precautions: [
      "Prime the inhaler before first use or if unused for >2 weeks",
      "Use a spacer device if having trouble coordinating inhalation with actuation",
      "Rinse mouth after inhalation if using combination products"
    ],
    warnings: [
      "Paradoxical Bronchospasm: Can cause life-threatening wheezing immediately after dosing. If this occurs, discontinue immediately and treat with alternative.",
      "Over-reliance on rescue inhalers (>2 canisters/year or >2 times/week) signifies poorly controlled asthma requiring anti-inflammatory controller therapy."
    ],
    storage: "Store between 15°C and 25°C (59°F and 77°F). Store with mouthpiece down. Do not puncture or incinerate canister.",
    sideEffects: {
      common: ["Tremor (hand shakiness)", "Tachycardia (fast heartbeat)", "Nervousness", "Headache"],
      serious: ["Arrhythmias", "Severe hypokalemia", "Hypertension or paradoxical bronchospasm"]
    },
    interactions: ["Non-cardioselective beta-blockers (propranolol)", "MAO inhibitors", "Tricyclic antidepressants", "Diuretics"],
    pregnancyCategory: "C",
    disclaimer: "Rescue inhaler for acute symptom relief. Seek immediate emergency medical care for severe asthma flare-ups unresponsive to rescue puffs."
  }
];

export function searchMedicineDatabase(query: string): MedicineReference[] {
  if (!query || query.trim() === "") return VERIFIED_MEDICINE_DATABASE.slice(0, 8);
  const q = query.toLowerCase().trim();
  return VERIFIED_MEDICINE_DATABASE.filter(med => 
    med.name.toLowerCase().includes(q) ||
    med.genericName.toLowerCase().includes(q) ||
    med.category.toLowerCase().includes(q) ||
    med.brandNames.some(b => b.toLowerCase().includes(q)) ||
    med.generalUses.some(u => u.toLowerCase().includes(q))
  );
}

export function getMedicineByIdOrName(query: string): MedicineReference | undefined {
  if (!query) return undefined;
  const q = query.toLowerCase().trim();
  return VERIFIED_MEDICINE_DATABASE.find(med =>
    med.id.toLowerCase() === q ||
    med.name.toLowerCase() === q ||
    med.genericName.toLowerCase() === q ||
    med.brandNames.some(b => b.toLowerCase() === q)
  );
}
