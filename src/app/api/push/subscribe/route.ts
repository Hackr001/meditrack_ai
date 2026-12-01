import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { savePushSubscription } from '@/lib/db';
import { VAPID_PUBLIC_KEY } from '@/lib/push';

export async function GET() {
  return NextResponse.json({
    publicKey: VAPID_PUBLIC_KEY,
  });
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { subscription, userAgent } = body;

    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return NextResponse.json(
        { error: 'Valid subscription object with endpoint and keys is required' },
        { status: 400 }
      );
    }

    const saved = savePushSubscription(user.id, subscription, userAgent);

    return NextResponse.json({
      success: true,
      message: 'Push subscription registered successfully',
      subscriptionId: saved.id,
    });
  } catch (error: any) {
    console.error('Subscription save error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
