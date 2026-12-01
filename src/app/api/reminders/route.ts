import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getReminders, createReminder, getMedicineById } from '@/lib/db';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const reminders = getReminders(user.id);
    return NextResponse.json({ reminders });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { medicineId, reminderTime, dosage, daysOfWeek, sound } = body;

    if (!medicineId || !reminderTime) {
      return NextResponse.json(
        { error: 'medicineId and reminderTime are required' },
        { status: 400 }
      );
    }

    const medicine = getMedicineById(medicineId, user.id);
    const medicineName = medicine ? `${medicine.name} (${medicine.strength || medicine.dosage})` : 'Medicine Dose';

    const newReminder = createReminder({
      userId: user.id,
      medicineId,
      medicineName,
      dosage: dosage || medicine?.dosage || '1 dose',
      reminderTime,
      daysOfWeek: Array.isArray(daysOfWeek) ? daysOfWeek : [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      sound: sound !== undefined ? sound : true,
    });

    return NextResponse.json({ success: true, reminder: newReminder }, { status: 201 });
  } catch (error) {
    console.error('Error creating reminder:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
