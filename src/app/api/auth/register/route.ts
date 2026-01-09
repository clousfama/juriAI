import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcrypt';

export async function POST(request: NextRequest) {
  console.log('API de registro chamada');
  try {
    const body = await request.json();
    console.log('Dados recebidos:', { email: body.email, name: body.name });
    const { email, password, name, phone, oabNumber } = body;

    // Validar campos obrigatórios
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, senha e nome são obrigatórios' },
        { status: 400 }
      );
    }

    // Verificar se usuário já existe
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email já cadastrado' },
        { status: 400 }
      );
    }

    // Criar hash da senha
    const hashedPassword = await bcrypt.hash(password, 10);

    // Criar usuário
    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone: phone || null,
        oabNumber: oabNumber || null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        oabNumber: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      message: 'Usuário criado com sucesso',
      user,
    });
  } catch (error) {
    console.error('Erro no registro:', error);
    return NextResponse.json(
      { error: 'Erro ao criar usuário' },
      { status: 500 }
    );
  }
}
