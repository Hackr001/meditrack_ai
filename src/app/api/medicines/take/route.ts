import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { recordDoseTaken } from '@/lib/db';
import { sendNotificationToUser } from '@/lib/push';

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { medicineId, scheduledTime, status = 'taken', notes } = body;

    if (!medicineId) {
      return NextResponse.json({ error: 'medicineId is required' }, { status: 400 });
    }

    const result = recordDoseTaken(
      medicineId,
      user.id,
      scheduledTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status,
      notes
    );

    if (!result.success || !result.updatedMedicine) {
      return NextResponse.json({ error: 'Medicine not found' }, { status: 404 });
    }

    // Check if remaining quantity reached low stock alert
    if (result.updatedMedicine.quantity <= result.updatedMedicine.minStockAlert) {
      // Send background low-stock notification if web push enabled
      if (user.notificationSettings?.webPushEnabled) {
        sendNotificationToUser(user.id, {
          title: `⚠️ Low Stock Alert: ${result.updatedMedicine.name}`,
          body: `Only ${result.updatedMedicine.quantity} pills remaining. Please refill your prescription soon.`,
          data: {
            url: '/inventory',
            medicineId: result.updatedMedicine.id,
          },
        }).catch(err => console.error('Low stock push error:', err));
      }
    }

    return NextResponse.json({
      success: true,
      medicine: result.updatedMedicine,
      log: result.log,
      isLowStock: result.updatedMedicine.quantity <= result.updatedMedicine.minStockAlert,
    });
  } catch (error) {
    console.error('Error logging dose:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
