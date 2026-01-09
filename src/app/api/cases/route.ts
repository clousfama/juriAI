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

    const cases = await db.case.findMany({
      where: { userId },
      include: {
        client: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ cases });
  } catch (error) {
    console.error('Get cases error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar processos' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, clientId, caseNumber, title, description, type, status, court, value } = body;

    // Validate required fields
    if (!userId || !clientId || !caseNumber || !title) {
      return NextResponse.json(
        { error: 'Campos obrigatórios não preenchidos' },
        { status: 400 }
      );
    }

    const newCase = await db.case.create({
      data: {
        userId,
        clientId,
        caseNumber,
        title,
        description: description || null,
        type: type || null,
        status: status || 'Em andamento',
        court: court || null,
        value: value || null,
      },
    });

    return NextResponse.json({
      message: 'Processo criado com sucesso',
      case: newCase,
    });
  } catch (error) {
    console.error('Create case error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar processo' },
      { status: 500 }
    );
  }
}
