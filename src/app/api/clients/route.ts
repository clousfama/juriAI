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

    const clients = await db.client.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ clients });
  } catch (error) {
    console.error('Get clients error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar clientes' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, name, email, phone, cpfCnpj, address, notes } = body;

    // Validate required fields
    if (!userId || !name || !phone) {
      return NextResponse.json(
        { error: 'ID do usuário, nome e telefone são obrigatórios' },
        { status: 400 }
      );
    }

    // Create client
    const client = await db.client.create({
      data: {
        userId,
        name,
        email: email || null,
        phone,
        cpfCnpj: cpfCnpj || null,
        address: address || null,
        notes: notes || null,
      },
    });

    return NextResponse.json({
      message: 'Cliente criado com sucesso',
      client,
    });
  } catch (error) {
    console.error('Create client error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar cliente' },
      { status: 500 }
    );
  }
}
