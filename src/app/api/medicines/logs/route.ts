import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDoseLogs } from '@/lib/db';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const logs = getDoseLogs(user.id, 50);
    return NextResponse.json({ logs });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
