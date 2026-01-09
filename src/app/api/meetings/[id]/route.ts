import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { clientId, caseId, title, description, location, dateTime, duration, status, notes } = body;

    const updatedMeeting = await db.meeting.update({
      where: { id: params.id },
      data: {
        clientId: clientId || undefined,
        caseId: caseId || undefined,
        title,
        description: description || null,
        location: location || null,
        dateTime: dateTime ? new Date(dateTime) : undefined,
        duration: duration || null,
        status: status || undefined,
        notes: notes || null,
      },
    });

    return NextResponse.json({
      message: 'Reunião atualizada com sucesso',
      meeting: updatedMeeting,
    });
  } catch (error) {
    console.error('Update meeting error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar reunião' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.meeting.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      message: 'Reunião excluída com sucesso',
    });
  } catch (error) {
    console.error('Delete meeting error:', error);
    return NextResponse.json(
      { error: 'Erro ao excluir reunião' },
      { status: 500 }
    );
  }
}
