import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { sendNotificationToUser } from '@/lib/push';

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const medicineName = body.medicineName || 'Metformin HCl (500mg)';
    const reminderTime = body.reminderTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const result = await sendNotificationToUser(user.id, {
      title: `💊 MediTrack Reminder: ${medicineName}`,
      body: `Time to take your scheduled dose: 1 tablet with water (${reminderTime}). Tap to mark as taken!`,
      data: {
        url: '/reminders',
        medicineId: body.medicineId || 'med_101',
        scheduledTime: reminderTime,
      },
      actions: [
        { action: 'take_dose', title: '✓ Mark Taken' },
        { action: 'open_app', title: 'Open App' },
      ],
    });

    return NextResponse.json({
      success: true,
      message: result.sent > 0 
        ? `Test notification sent successfully to ${result.sent} subscribed device(s).` 
        : 'No active push subscription found. Please click "Enable Push Notifications" on your mobile device first.',
      details: result,
    });
  } catch (error: any) {
    console.error('Test push error:', error);
    return NextResponse.json({ error: error.message || 'Push delivery failed' }, { status: 500 });
  }
}
