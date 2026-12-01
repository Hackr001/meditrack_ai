import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { createMedicine, updatePrescription, getDb, saveDb } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { prescriptionId, medicines, createReminders = true } = body;

    if (!Array.isArray(medicines) || medicines.length === 0) {
      return NextResponse.json(
        { error: 'At least one confirmed medicine is required' },
        { status: 400 }
      );
    }

    const addedMedicines = [];

    for (const med of medicines) {
      // Calculate schedule times based on frequency if provided
      let scheduleTimes: string[] = [];
      const freq = (med.frequency || '').toLowerCase();
      if (freq.includes('twice') || freq.includes('bid')) {
        scheduleTimes = ['08:00', '20:00'];
      } else if (freq.includes('thrice') || freq.includes('tid')) {
        scheduleTimes = ['08:00', '14:00', '20:00'];
      } else if (freq.includes('night') || freq.includes('bedtime') || freq.includes('qhs')) {
        scheduleTimes = ['21:30'];
      } else {
        scheduleTimes = ['09:00'];
      }

      // Default expiry date 1 year from now if not specified
      const expDate = new Date();
      expDate.setFullYear(expDate.getFullYear() + 1);
      const defaultExpStr = expDate.toISOString().split('T')[0];

      const newMed = createMedicine({
        userId: user.id,
        name: med.name,
        genericName: med.genericName || '',
        dosage: med.dosage || med.strength || '1 tablet',
        strength: med.strength || 'Standard dose',
        form: 'tablet',
        quantity: Number(med.quantity) || 30,
        initialQuantity: Number(med.quantity) || 30,
        minStockAlert: 7,
        expiryDate: med.expiryDate || defaultExpStr,
        instructions: med.instructions || 'Take as directed on prescription',
        scheduleTimes: createReminders ? scheduleTimes : [],
        category: med.category || 'Prescription Medicine',
        notes: `Imported from verified prescription scan on ${new Date().toLocaleDateString()}`,
      });

      addedMedicines.push(newMed);
    }

    if (prescriptionId) {
      updatePrescription(prescriptionId, user.id, {
        status: 'confirmed',
        extractedMedicines: medicines.map((m: any) => ({ ...m, isConfirmed: true })),
      });
    }

    return NextResponse.json({
      success: true,
      addedCount: addedMedicines.length,
      medicines: addedMedicines,
      message: `Successfully added ${addedMedicines.length} confirmed medicine(s) to inventory!`,
    });
  } catch (error: any) {
    console.error('Prescription confirmation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
