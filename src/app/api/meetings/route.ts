import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'ID do usuário não fornecido' },
        { status: 400 }
      );
    }

    const meetings = await db.meeting.findMany({
      where: { userId },
      orderBy: { dateTime: 'asc' },
    });

    return NextResponse.json({ meetings });
  } catch (error) {
    console.error('Get meetings error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar reuniões' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, clientId, caseId, title, description, location, dateTime, duration, notes } = body;

    // Validate required fields
    if (!userId || !title || !dateTime) {
      return NextResponse.json(
        { error: 'Campos obrigatórios não preenchidos' },
        { status: 400 }
      );
    }

    const meeting = await db.meeting.create({
      data: {
        userId,
        clientId: clientId || null,
        caseId: caseId || null,
        title,
        description: description || null,
        location: location || null,
        dateTime: new Date(dateTime),
        duration: duration || null,
        notes: notes || null,
      },
    });

    return NextResponse.json({
      message: 'Reunião criada com sucesso',
      meeting,
    });
  } catch (error) {
    console.error('Create meeting error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar reunião' },
      { status: 500 }
    );
  }
}
