import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getMedicines, createMedicine } from '@/lib/db';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const medicines = getMedicines(user.id);

    // Compute helpful stats
    const now = new Date();
    const lowStockCount = medicines.filter(m => m.quantity <= m.minStockAlert).length;
    const expiringSoonCount = medicines.filter(m => {
      const exp = new Date(m.expiryDate);
      const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= 30;
    }).length;

    return NextResponse.json({
      medicines,
      stats: {
        total: medicines.length,
        lowStock: lowStockCount,
        expiringSoon: expiringSoonCount,
      },
    });
  } catch (error) {
    console.error('Error fetching medicines:', error);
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
    const {
      name,
      genericName,
      dosage,
      strength,
      form,
      quantity,
      minStockAlert,
      expiryDate,
      instructions,
      scheduleTimes,
      category,
      prescribedBy,
      notes,
    } = body;

    if (!name || !dosage || quantity === undefined || !expiryDate) {
      return NextResponse.json(
        { error: 'Name, dosage, quantity, and expiry date are required' },
        { status: 400 }
      );
    }

    const newMed = createMedicine({
      userId: user.id,
      name,
      genericName: genericName || '',
      dosage,
      strength: strength || dosage,
      form: form || 'tablet',
      quantity: Number(quantity),
      initialQuantity: Number(quantity),
      minStockAlert: minStockAlert !== undefined ? Number(minStockAlert) : 5,
      expiryDate,
      instructions: instructions || '',
      scheduleTimes: Array.isArray(scheduleTimes) ? scheduleTimes : [],
      category: category || 'General Medicine',
      prescribedBy: prescribedBy || '',
      notes: notes || '',
    });

    return NextResponse.json({ success: true, medicine: newMed }, { status: 201 });
  } catch (error) {
    console.error('Error creating medicine:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
