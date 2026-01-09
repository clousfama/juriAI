import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { clientId, caseNumber, title, description, type, status, court, value, endDate } = body;

    const updatedCase = await db.case.update({
      where: { id: params.id },
      data: {
        clientId: clientId || undefined,
        caseNumber,
        title,
        description: description || null,
        type: type || null,
        status: status || undefined,
        court: court || null,
        value: value || undefined,
        endDate: endDate ? new Date(endDate) : null,
      },
    });

    return NextResponse.json({
      message: 'Processo atualizado com sucesso',
      case: updatedCase,
    });
  } catch (error) {
    console.error('Update case error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar processo' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.case.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      message: 'Processo excluído com sucesso',
    });
  } catch (error) {
    console.error('Delete case error:', error);
    return NextResponse.json(
      { error: 'Erro ao excluir processo' },
      { status: 500 }
    );
  }
}
