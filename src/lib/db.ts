import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  phone?: string;
  geminiApiKey?: string;
  notificationSettings?: {
    webPushEnabled: boolean;
    soundEnabled: boolean;
    emailAlerts: boolean;
    advanceReminderMinutes: number;
  };
  createdAt: string;
}

export interface Medicine {
  id: string;
  userId: string;
  name: string;
  genericName?: string;
  dosage: string; // e.g. "500 mg", "1 tablet"
  strength: string; // e.g. "500 mg"
  form: 'tablet' | 'capsule' | 'syrup' | 'injection' | 'drops' | 'inhaler' | 'other';
  quantity: number;
  initialQuantity: number;
  minStockAlert: number;
  expiryDate: string; // YYYY-MM-DD
  instructions?: string; // e.g. "Take after meals with water"
  scheduleTimes: string[]; // ["08:00", "20:00"]
  category: string;
  prescribedBy?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  userId: string;
  medicineId: string;
  medicineName: string;
  dosage: string;
  reminderTime: string; // "08:00"
  daysOfWeek: number[]; // [0,1,2,3,4,5,6] (0 = Sunday)
  enabled: boolean;
  sound: boolean;
  lastTriggered?: string;
  createdAt: string;
}

export interface DoseLog {
  id: string;
  userId: string;
  medicineId: string;
  medicineName: string;
  dosage: string;
  scheduledTime: string; // "08:00"
  takenAt: string; // ISO string
  status: 'taken' | 'skipped' | 'missed';
  notes?: string;
}

export interface Prescription {
  id: string;
  userId: string;
  fileName: string;
  fileUrl?: string;
  doctorName?: string;
  patientName?: string;
  clinicName?: string;
  prescriptionDate?: string;
  ocrRawText: string;
  extractedMedicines: {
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
  }[];
  notes?: string;
  status: 'pending_review' | 'confirmed';
  createdAt: string;
}

export interface PushSubscriptionRecord {
  id: string;
  userId: string;
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  userAgent?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

interface DatabaseSchema {
  users: User[];
  medicines: Medicine[];
  reminders: Reminder[];
  doseLogs: DoseLog[];
  prescriptions: Prescription[];
  pushSubscriptions: PushSubscriptionRecord[];
  chatMessages: ChatMessage[];
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'meditrack_db.json');

function ensureDbDirectory() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

function getSeedData(): DatabaseSchema {
  const salt = bcrypt.genSaltSync(10);
  const demoPasswordHash = bcrypt.hashSync('Password123!', salt);
  const demoUserId = 'usr_demo_101';
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  return {
    users: [
      {
        id: demoUserId,
        email: 'demo@meditrack.ai',
        passwordHash: demoPasswordHash,
        name: 'Sarah Mitchell',
        phone: '+1 (555) 349-8201',
        notificationSettings: {
          webPushEnabled: true,
          soundEnabled: true,
          emailAlerts: true,
          advanceReminderMinutes: 5,
        },
        createdAt: '2026-10-01T10:00:00.000Z',
      },
    ],
    medicines: [
      {
        id: 'med_101',
        userId: demoUserId,
        name: 'Metformin HCl',
        genericName: 'Metformin Hydrochloride',
        dosage: '1 tablet (500mg)',
        strength: '500 mg',
        form: 'tablet',
        quantity: 14,
        initialQuantity: 60,
        minStockAlert: 10,
        expiryDate: '2027-08-15',
        instructions: 'Take twice daily with meals to avoid gastric distress',
        scheduleTimes: ['08:00', '20:00'],
        category: 'Antidiabetic',
        prescribedBy: 'Dr. Evelyn Reed (Endocrinology)',
        notes: 'Annual HbA1c review scheduled in 3 months',
        createdAt: '2026-10-05T08:00:00.000Z',
        updatedAt: '2026-11-28T09:00:00.000Z',
      },
      {
        id: 'med_102',
        userId: demoUserId,
        name: 'Atorvastatin',
        genericName: 'Atorvastatin Calcium',
        dosage: '1 tablet (20mg)',
        strength: '20 mg',
        form: 'tablet',
        quantity: 4, // LOW STOCK TRIGGER (below min 7)
        initialQuantity: 30,
        minStockAlert: 7,
        expiryDate: '2027-11-30',
        instructions: 'Take 1 tablet every night before sleep',
        scheduleTimes: ['21:30'],
        category: 'Cardiovascular / Lipid',
        prescribedBy: 'Dr. Evelyn Reed (Endocrinology)',
        notes: 'Refill needed soon! Only 4 days of doses remaining.',
        createdAt: '2026-10-05T08:00:00.000Z',
        updatedAt: '2026-11-29T10:00:00.000Z',
      },
      {
        id: 'med_103',
        userId: demoUserId,
        name: 'Amoxicillin Trihydrate',
        genericName: 'Amoxicillin',
        dosage: '1 capsule (500mg)',
        strength: '500 mg',
        form: 'capsule',
        quantity: 8,
        initialQuantity: 21,
        minStockAlert: 6,
        expiryDate: '2026-12-10', // EXPIRING SOON TRIGGER (< 15 days away)
        instructions: 'Complete entire 7-day course every 8 hours with full glass of water',
        scheduleTimes: ['08:00', '14:00', '20:00'],
        category: 'Antibiotic',
        prescribedBy: 'Dr. Marcus Vance (ENT)',
        notes: 'Ear infection course. Check expiry before next refill.',
        createdAt: '2026-11-20T11:00:00.000Z',
        updatedAt: '2026-11-29T12:00:00.000Z',
      },
      {
        id: 'med_104',
        userId: demoUserId,
        name: 'Lisinopril',
        genericName: 'Lisinopril',
        dosage: '1 tablet (10mg)',
        strength: '10 mg',
        form: 'tablet',
        quantity: 26,
        initialQuantity: 30,
        minStockAlert: 8,
        expiryDate: '2027-06-25',
        instructions: 'Take every morning. Check resting blood pressure weekly.',
        scheduleTimes: ['08:30'],
        category: 'Antihypertensive',
        prescribedBy: 'Dr. Evelyn Reed',
        notes: 'BP target: below 125/80 mmHg',
        createdAt: '2026-11-01T09:00:00.000Z',
        updatedAt: '2026-11-25T09:00:00.000Z',
      },
      {
        id: 'med_105',
        userId: demoUserId,
        name: 'Pantoprazole',
        genericName: 'Pantoprazole Sodium',
        dosage: '1 tablet (40mg)',
        strength: '40 mg',
        form: 'tablet',
        quantity: 18,
        initialQuantity: 30,
        minStockAlert: 6,
        expiryDate: '2027-04-18',
        instructions: 'Take 30 minutes before morning breakfast',
        scheduleTimes: ['07:30'],
        category: 'Gastrointestinal (PPI)',
        prescribedBy: 'Dr. Marcus Vance',
        notes: 'Protects stomach lining during antibiotic course',
        createdAt: '2026-11-15T09:00:00.000Z',
        updatedAt: '2026-11-25T09:00:00.000Z',
      },
    ],
    reminders: [
      {
        id: 'rem_101',
        userId: demoUserId,
        medicineId: 'med_105',
        medicineName: 'Pantoprazole (40mg)',
        dosage: '1 tablet before breakfast',
        reminderTime: '07:30',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        enabled: true,
        sound: true,
        createdAt: '2026-11-15T09:00:00.000Z',
      },
      {
        id: 'rem_102',
        userId: demoUserId,
        medicineId: 'med_101',
        medicineName: 'Metformin HCl (500mg)',
        dosage: '1 tablet with breakfast',
        reminderTime: '08:00',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        enabled: true,
        sound: true,
        createdAt: '2026-10-05T08:00:00.000Z',
      },
      {
        id: 'rem_103',
        userId: demoUserId,
        medicineId: 'med_103',
        medicineName: 'Amoxicillin Trihydrate (500mg)',
        dosage: '1 capsule',
        reminderTime: '14:00',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        enabled: true,
        sound: true,
        createdAt: '2026-11-20T11:00:00.000Z',
      },
      {
        id: 'rem_104',
        userId: demoUserId,
        medicineId: 'med_101',
        medicineName: 'Metformin HCl (500mg)',
        dosage: '1 tablet with dinner',
        reminderTime: '20:00',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        enabled: true,
        sound: true,
        createdAt: '2026-10-05T08:00:00.000Z',
      },
      {
        id: 'rem_105',
        userId: demoUserId,
        medicineId: 'med_102',
        medicineName: 'Atorvastatin (20mg)',
        dosage: '1 tablet before sleep',
        reminderTime: '21:30',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        enabled: true,
        sound: true,
        createdAt: '2026-10-05T08:00:00.000Z',
      },
    ],
    doseLogs: [
      {
        id: 'log_01',
        userId: demoUserId,
        medicineId: 'med_105',
        medicineName: 'Pantoprazole',
        dosage: '40 mg',
        scheduledTime: '07:30',
        takenAt: `${todayStr}T07:32:00.000Z`,
        status: 'taken',
        notes: 'Taken 30 min before breakfast with water',
      },
      {
        id: 'log_02',
        userId: demoUserId,
        medicineId: 'med_101',
        medicineName: 'Metformin HCl',
        dosage: '500 mg',
        scheduledTime: '08:00',
        takenAt: `${todayStr}T08:05:00.000Z`,
        status: 'taken',
        notes: 'Taken after oatmeal breakfast',
      },
      {
        id: 'log_03',
        userId: demoUserId,
        medicineId: 'med_103',
        medicineName: 'Amoxicillin Trihydrate',
        dosage: '500 mg',
        scheduledTime: '14:00',
        takenAt: `${todayStr}T14:02:00.000Z`,
        status: 'taken',
        notes: 'Afternoon dose taken',
      },
    ],
    prescriptions: [
      {
        id: 'rx_demo_01',
        userId: demoUserId,
        fileName: 'prescription_dr_reed_nov.png',
        doctorName: 'Dr. Evelyn Reed, MD',
        patientName: 'Sarah Mitchell',
        clinicName: 'Beacon Hill Endocrinology & Primary Care',
        prescriptionDate: '2026-11-10',
        ocrRawText: 'Beacon Hill Medical Care\nDr. Evelyn Reed, MD - Lic #49281\nPatient: Sarah Mitchell | Date: Nov 10, 2026\nRx:\n1) Metformin 500mg - 1 tab PO BID with meals. Qty 60.\n2) Atorvastatin 20mg - 1 tab PO QHS. Qty 30.\nRefills: 2\nSig: Dr. E. Reed',
        extractedMedicines: [
          {
            name: 'Metformin',
            strength: '500 mg',
            dosage: '1 tablet twice daily with meals',
            frequency: 'BID (twice daily)',
            duration: '30 days',
            instructions: 'PO with food',
            confidence: 'high',
            isConfirmed: true,
          },
          {
            name: 'Atorvastatin',
            strength: '20 mg',
            dosage: '1 tablet once daily at bedtime',
            frequency: 'QHS (bedtime)',
            duration: '30 days',
            instructions: 'PO at night',
            confidence: 'high',
            isConfirmed: true,
          },
        ],
        status: 'confirmed',
        createdAt: '2026-11-10T14:30:00.000Z',
      },
    ],
    pushSubscriptions: [],
    chatMessages: [
      {
        id: 'chat_msg_01',
        userId: demoUserId,
        role: 'assistant',
        content: "Hello Sarah! I'm your MediTrack AI Assistant. I can see your current prescriptions (Metformin, Atorvastatin, Amoxicillin, Lisinopril, Pantoprazole). Notice that your **Atorvastatin** is running low (4 pills left), and your **Amoxicillin** expires in December. How can I assist you with your medications today?",
        timestamp: '2026-11-30T10:00:00.000Z',
      },
    ],
  };
}

let memoryDb: DatabaseSchema | null = null;

export function getDb(): DatabaseSchema {
  if (memoryDb) return memoryDb;
  ensureDbDirectory();

  if (!fs.existsSync(DB_PATH)) {
    const seed = getSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    memoryDb = seed;
    return memoryDb;
  }

  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    memoryDb = JSON.parse(raw);
    return memoryDb!;
  } catch (err) {
    console.error('Error reading database file, reinitializing with seed data:', err);
    const seed = getSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    memoryDb = seed;
    return memoryDb;
  }
}

export function saveDb(data: DatabaseSchema): void {
  ensureDbDirectory();
  memoryDb = data;
  const tempPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, DB_PATH);
}

// User Helpers
export function findUserByEmail(email: string): User | undefined {
  const db = getDb();
  return db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
}

export function findUserById(id: string): User | undefined {
  const db = getDb();
  return db.users.find(u => u.id === id);
}

export function createUser(userData: Omit<User, 'id' | 'createdAt'>): User {
  const db = getDb();
  const newUser: User = {
    ...userData,
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  saveDb(db);
  return newUser;
}

export function updateUser(id: string, updates: Partial<User>): User | undefined {
  const db = getDb();
  const idx = db.users.findIndex(u => u.id === id);
  if (idx === -1) return undefined;
  db.users[idx] = { ...db.users[idx], ...updates };
  saveDb(db);
  return db.users[idx];
}

// Medicines Helpers
export function getMedicines(userId: string): Medicine[] {
  const db = getDb();
  return db.medicines.filter(m => m.userId === userId);
}

export function getMedicineById(id: string, userId: string): Medicine | undefined {
  const db = getDb();
  return db.medicines.find(m => m.id === id && m.userId === userId);
}

export function createMedicine(data: Omit<Medicine, 'id' | 'createdAt' | 'updatedAt'>): Medicine {
  const db = getDb();
  const now = new Date().toISOString();
  const newMed: Medicine = {
    ...data,
    id: `med_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    createdAt: now,
    updatedAt: now,
  };
  db.medicines.push(newMed);

  // Automatically create default reminders for scheduleTimes if any
  if (data.scheduleTimes && data.scheduleTimes.length > 0) {
    data.scheduleTimes.forEach(time => {
      db.reminders.push({
        id: `rem_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        userId: data.userId,
        medicineId: newMed.id,
        medicineName: `${newMed.name} (${newMed.strength || newMed.dosage})`,
        dosage: newMed.dosage,
        reminderTime: time,
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        enabled: true,
        sound: true,
        createdAt: now,
      });
    });
  }

  saveDb(db);
  return newMed;
}

export function updateMedicine(id: string, userId: string, updates: Partial<Medicine>): Medicine | undefined {
  const db = getDb();
  const idx = db.medicines.findIndex(m => m.id === id && m.userId === userId);
  if (idx === -1) return undefined;
  
  db.medicines[idx] = {
    ...db.medicines[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveDb(db);
  return db.medicines[idx];
}

export function deleteMedicine(id: string, userId: string): boolean {
  const db = getDb();
  const initialLength = db.medicines.length;
  db.medicines = db.medicines.filter(m => !(m.id === id && m.userId === userId));
  if (db.medicines.length !== initialLength) {
    // Also remove associated reminders
    db.reminders = db.reminders.filter(r => !(r.medicineId === id && r.userId === userId));
    saveDb(db);
    return true;
  }
  return false;
}

export function recordDoseTaken(
  medicineId: string,
  userId: string,
  scheduledTime: string,
  status: 'taken' | 'skipped' | 'missed' = 'taken',
  notes?: string
): { success: boolean; updatedMedicine?: Medicine; log?: DoseLog } {
  const db = getDb();
  const med = db.medicines.find(m => m.id === medicineId && m.userId === userId);
  if (!med) return { success: false };

  // Decrement quantity if taken
  if (status === 'taken' && med.quantity > 0) {
    med.quantity -= 1;
    med.updatedAt = new Date().toISOString();
  }

  const log: DoseLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    userId,
    medicineId,
    medicineName: med.name,
    dosage: med.dosage,
    scheduledTime,
    takenAt: new Date().toISOString(),
    status,
    notes,
  };

  db.doseLogs.unshift(log);
  saveDb(db);
  return { success: true, updatedMedicine: med, log };
}

export function getDoseLogs(userId: string, limit: number = 30): DoseLog[] {
  const db = getDb();
  return db.doseLogs
    .filter(l => l.userId === userId)
    .sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime())
    .slice(0, limit);
}

// Reminders Helpers
export function getReminders(userId: string): Reminder[] {
  const db = getDb();
  return db.reminders.filter(r => r.userId === userId);
}

export function createReminder(data: Omit<Reminder, 'id' | 'createdAt'>): Reminder {
  const db = getDb();
  const newReminder: Reminder = {
    ...data,
    id: `rem_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  db.reminders.push(newReminder);
  saveDb(db);
  return newReminder;
}

export function updateReminder(id: string, userId: string, updates: Partial<Reminder>): Reminder | undefined {
  const db = getDb();
  const idx = db.reminders.findIndex(r => r.id === id && r.userId === userId);
  if (idx === -1) return undefined;
  db.reminders[idx] = { ...db.reminders[idx], ...updates };
  saveDb(db);
  return db.reminders[idx];
}

export function deleteReminder(id: string, userId: string): boolean {
  const db = getDb();
  const initialLength = db.reminders.length;
  db.reminders = db.reminders.filter(r => !(r.id === id && r.userId === userId));
  if (db.reminders.length !== initialLength) {
    saveDb(db);
    return true;
  }
  return false;
}

// Prescriptions Helpers
export function getPrescriptions(userId: string): Prescription[] {
  const db = getDb();
  return db.prescriptions
    .filter(p => p.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function createPrescription(data: Omit<Prescription, 'id' | 'createdAt'>): Prescription {
  const db = getDb();
  const newRx: Prescription = {
    ...data,
    id: `rx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  db.prescriptions.unshift(newRx);
  saveDb(db);
  return newRx;
}

export function updatePrescription(id: string, userId: string, updates: Partial<Prescription>): Prescription | undefined {
  const db = getDb();
  const idx = db.prescriptions.findIndex(p => p.id === id && p.userId === userId);
  if (idx === -1) return undefined;
  db.prescriptions[idx] = { ...db.prescriptions[idx], ...updates };
  saveDb(db);
  return db.prescriptions[idx];
}

// Push Subscriptions
export function savePushSubscription(userId: string, subscription: { endpoint: string; keys: { p256dh: string; auth: string } }, userAgent?: string): PushSubscriptionRecord {
  const db = getDb();
  // Remove any existing subscription with the same endpoint
  db.pushSubscriptions = db.pushSubscriptions.filter(s => s.endpoint !== subscription.endpoint);
  
  const record: PushSubscriptionRecord = {
    id: `sub_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    userId,
    endpoint: subscription.endpoint,
    keys: subscription.keys,
    userAgent,
    createdAt: new Date().toISOString(),
  };
  
  db.pushSubscriptions.push(record);
  saveDb(db);
  return record;
}

export function getPushSubscriptions(userId: string): PushSubscriptionRecord[] {
  const db = getDb();
  return db.pushSubscriptions.filter(s => s.userId === userId);
}

export function removePushSubscription(endpoint: string): void {
  const db = getDb();
  db.pushSubscriptions = db.pushSubscriptions.filter(s => s.endpoint !== endpoint);
  saveDb(db);
}

// Chat Messages
export function getChatMessages(userId: string, limit: number = 50): ChatMessage[] {
  const db = getDb();
  return db.chatMessages
    .filter(m => m.userId === userId)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    .slice(-limit);
}

export function addChatMessage(userId: string, role: 'user' | 'assistant' | 'system', content: string): ChatMessage {
  const db = getDb();
  const msg: ChatMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    userId,
    role,
    content,
    timestamp: new Date().toISOString(),
  };
  db.chatMessages.push(msg);
  saveDb(db);
  return msg;
}

export function clearChatHistory(userId: string): void {
  const db = getDb();
  db.chatMessages = db.chatMessages.filter(m => m.userId !== userId);
  saveDb(db);
}
