import { NextResponse } from 'next/server';
import { searchMedicineDatabase, getMedicineByIdOrName, VERIFIED_MEDICINE_DATABASE } from '@/lib/medicineData';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || '';
    const id = searchParams.get('id');

    if (id) {
      const med = getMedicineByIdOrName(id);
      if (!med) {
        return NextResponse.json({ error: 'Medicine not found' }, { status: 404 });
      }
      return NextResponse.json({ medicine: med });
    }

    const results = searchMedicineDatabase(query);
    return NextResponse.json({
      total: results.length,
      medicines: results,
      allCategories: Array.from(new Set(VERIFIED_MEDICINE_DATABASE.map(m => m.category))),
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
