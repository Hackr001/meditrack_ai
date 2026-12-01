import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { updateUser } from '@/lib/db';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        hasGeminiKey: !!user.geminiApiKey,
        notificationSettings: user.notificationSettings,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, phone, geminiApiKey, notificationSettings } = body;

    const updates: any = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (geminiApiKey !== undefined) updates.geminiApiKey = geminiApiKey.trim();
    if (notificationSettings !== undefined) updates.notificationSettings = notificationSettings;

    const updatedUser = updateUser(user.id, updates);

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser?.id,
        email: updatedUser?.email,
        name: updatedUser?.name,
        phone: updatedUser?.phone,
        hasGeminiKey: !!updatedUser?.geminiApiKey,
        notificationSettings: updatedUser?.notificationSettings,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
