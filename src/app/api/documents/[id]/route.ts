import { NextRequest, NextResponse } from 'next/server';
import { unlink } from 'fs/promises';
import path from 'path';
import { db } from '@/lib/db';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Buscar documento para pegar o caminho do arquivo
    const document = await db.document.findUnique({
      where: { id: params.id },
    });

    if (!document) {
      return NextResponse.json(
        { error: 'Documento não encontrado' },
        { status: 404 }
      );
    }

    // Excluir arquivo do disco
    if (document.filePath) {
      const filePath = path.join(process.cwd(), 'public', document.filePath);
      try {
        await unlink(filePath);
      } catch (err) {
        console.error('Error deleting file:', err);
        // Continuar mesmo se não conseguir excluir o arquivo
      }
    }

    // Excluir registro do banco
    await db.document.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      message: 'Documento excluído com sucesso',
    });
  } catch (error) {
    console.error('Delete document error:', error);
    return NextResponse.json(
      { error: 'Erro ao excluir documento' },
      { status: 500 }
    );
  }
}
