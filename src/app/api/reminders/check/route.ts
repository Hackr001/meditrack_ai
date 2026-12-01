import { NextResponse } from 'next/server';
import { getDb, saveDb } from '@/lib/db';
import { sendNotificationToUser } from '@/lib/push';

export async function GET() {
  return handleScheduleCheck();
}

export async function POST() {
  return handleScheduleCheck();
}

async function handleScheduleCheck() {
  try {
    const db = getDb();
    const now = new Date();
    const currentHour = String(now.getHours()).padStart(2, '0');
    const currentMin = String(now.getMinutes()).padStart(2, '0');
    const currentTimeStr = `${currentHour}:${currentMin}`;
    const currentDay = now.getDay(); // 0 = Sunday

    const notificationsDispatched: any[] = [];

    for (const rem of db.reminders) {
      if (!rem.enabled) continue;
      if (!rem.daysOfWeek.includes(currentDay)) continue;

      // Check if matches currentTimeStr or within 2 minutes window
      if (rem.reminderTime === currentTimeStr) {
        // Prevent duplicate trigger in the same minute
        const todayMinuteTag = `${now.toISOString().split('T')[0]}_${currentTimeStr}`;
        if (rem.lastTriggered === todayMinuteTag) continue;

        rem.lastTriggered = todayMinuteTag;

        const res = await sendNotificationToUser(rem.userId, {
          title: `💊 Time for ${rem.medicineName}`,
          body: `Scheduled Dose: ${rem.dosage}. Tap here to record your dose.`,
          data: {
            url: '/reminders',
            medicineId: rem.medicineId,
            scheduledTime: rem.reminderTime,
          },
          actions: [
            { action: 'take_dose', title: '✓ Mark Taken' },
            { action: 'open_app', title: 'View MediTrack' },
          ],
        });

        notificationsDispatched.push({
          reminderId: rem.id,
          medicineName: rem.medicineName,
          sent: res.sent,
        });
      }
    }

    if (notificationsDispatched.length > 0) {
      saveDb(db);
    }

    return NextResponse.json({
      success: true,
      currentTime: currentTimeStr,
      dispatched: notificationsDispatched,
    });
  } catch (error: any) {
    console.error('Scheduler check error:', error);
    return NextResponse.json({ error: error.message || 'Scheduler failed' }, { status: 500 });
  }
}
