import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getMedicines, getReminders, getChatMessages, addChatMessage, clearChatHistory } from '@/lib/db';
import { generateChatbotResponse } from '@/lib/gemini';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const messages = getChatMessages(user.id, 50);
    return NextResponse.json({ messages });
  } catch (error) {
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
    const { message } = body;

    if (!message || message.trim() === '') {
      return NextResponse.json({ error: 'Message cannot be empty' }, { status: 400 });
    }

    // Save user message
    const userMsg = addChatMessage(user.id, 'user', message.trim());

    // Fetch user context
    const medicines = getMedicines(user.id);
    const reminders = getReminders(user.id);
    const history = getChatMessages(user.id, 10);

    // Generate AI response
    const aiResponseText = await generateChatbotResponse(
      message.trim(),
      medicines,
      reminders,
      history.map(h => ({ role: h.role, content: h.content })),
      user.geminiApiKey
    );

    // Save assistant message
    const assistantMsg = addChatMessage(user.id, 'assistant', aiResponseText);

    return NextResponse.json({
      success: true,
      userMessage: userMsg,
      assistantMessage: assistantMsg,
    });
  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json({ error: 'Chat assistant temporarily unavailable' }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    clearChatHistory(user.id);
    return NextResponse.json({ success: true, message: 'Chat history cleared' });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
