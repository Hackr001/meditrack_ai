import webpush from 'web-push';
import { getPushSubscriptions, removePushSubscription, PushSubscriptionRecord } from './db';

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || 'BK_21og0d11fmjgjWuFgj_kdYcG8ODIRS64WPVrFZX4nkrHI8M9btlZrKY_iJ8PtuBmWtsYFaolFebJYOHUs7uA';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || 'YTxIKkfe-W9UM3fdrZfCpp4gXfSjSUErQS3cGzVHik8';
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:support@meditrack.ai';

try {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
} catch (err) {
  console.warn('WebPush VAPID initialization warning:', err);
}

export interface PushPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: {
    url?: string;
    medicineId?: string;
    scheduledTime?: string;
    action?: string;
  };
  actions?: {
    action: string;
    title: string;
  }[];
}

export async function sendNotificationToUser(
  userId: string,
  payload: PushPayload
): Promise<{ sent: number; failed: number; errors: string[] }> {
  const subscriptions = getPushSubscriptions(userId);
  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  const defaultPayload: PushPayload = {
    ...payload,
    icon: payload.icon || '/icons/icon-192.png',
    badge: payload.badge || '/icons/badge-72.png',
    data: {
      url: payload.data?.url || '/reminders',
      ...payload.data,
    },
    actions: payload.actions || [
      { action: 'take_dose', title: '✓ Mark Taken' },
      { action: 'open_app', title: 'View Reminders' },
    ],
  };

  const payloadString = JSON.stringify(defaultPayload);

  for (const sub of subscriptions) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.keys.p256dh,
            auth: sub.keys.auth,
          },
        },
        payloadString
      );
      sent++;
    } catch (err: any) {
      failed++;
      errors.push(err.message || 'Push failed');
      // If endpoint is 404 or 410, it's expired or unregistered
      if (err.statusCode === 404 || err.statusCode === 410) {
        removePushSubscription(sub.endpoint);
      }
    }
  }

  return { sent, failed, errors };
}

export { VAPID_PUBLIC_KEY };
