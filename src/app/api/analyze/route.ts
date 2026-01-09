import { NextRequest, NextResponse } from 'next/server';
import { createZaiClient } from '@/lib/zai-client';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { documentId, content, documentType } = body;

    if (!documentId && !content) {
      return NextResponse.json(
        { error: 'ID do documento ou conteúdo é obrigatório' },
        { status: 400 }
      );
    }

    let documentContent = content;
    let docType = documentType;

    // Se for ID, buscar o documento no banco
    if (documentId) {
      const document = await db.document.findUnique({
        where: { id: documentId },
      });

      if (!document) {
        return NextResponse.json(
          { error: 'Documento não encontrado' },
          { status: 404 }
        );
      }

      // Buscar conteúdo do arquivo (em produção, ler do sistema de arquivos)
      // Por enquanto, vamos usar apenas o que estiver disponível
      docType = document.type || 'Documento';
    }

    const zai = createZaiClient();

    // Analisar documento
    const analysis = await zai.analyzeDocument(documentContent || '', docType);

    return NextResponse.json({
      summary: analysis.summary,
      risks: analysis.risks,
      suggestions: analysis.suggestions,
      keyPoints: analysis.keyPoints,
    });
  } catch (error) {
    console.error('Document analysis error:', error);
    
    const errorMessage = error instanceof Error 
      ? error.message 
      : 'Erro ao analisar documento';
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
