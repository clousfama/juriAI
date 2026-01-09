import { NextRequest, NextResponse } from 'next/server';
import { createZaiClient, ZaiMessage } from '@/lib/zai-client';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, userId, clientIds, caseIds, documentIds } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Mensagem é obrigatória' },
        { status: 400 }
      );
    }

    const zai = createZaiClient();
    
    // Buscar informações do usuário para contexto
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    // Buscar documentos selecionados
    let documentsInfo = '';
    if (documentIds && documentIds.length > 0) {
      const documents = await db.document.findMany({
        where: { id: { in: documentIds } },
      });
      documentsInfo = `\n\nDocumentos disponíveis para contexto:\n${documents.map((d, i) => `${i + 1}. ${d.title} - ${d.type}`).join('\n')}`;
    }

    // Construir prompt do sistema
    const systemPrompt = `Você é JuriAI, um assistente jurídico especializado em direito brasileiro.

Regras importantes:
1. Responda SEMPRE em português brasileiro
2. Seja profissional, preciso e técnico
3. Use terminologia jurídica adequada
4. Responda de forma direta e objetiva
5. Se a pergunta for simples, responda de forma simples
6. Se precisar de mais informações, peça claramente
7. Adapte seu tom conforme o contexto da conversa
8. NÃO alucine - diga apenas o que você tem certeza
9. Se a informação não estiver disponível no contexto, diga isso honestamente

${user ? `Informações do advogado:
- Nome: ${user.name}
- Email: ${user.email}
${user.oabNumber ? `- OAB: ${user.oabNumber}` : ''}` : ''}

${documentsInfo}

Contexto da conversa atual (últimas mensagens):
${messages.slice(-5).map(m => `${m.role}: ${m.content}`).join('\n\n')}

Sua resposta deve ser útil, prática e juridicamente correta. Forneça conselhos específicos quando apropriado.`;

    // Enviar apenas a última mensagem do usuário + o prompt do sistema
    const lastUserMessage = messages[messages.length - 1];

    const response = await zai.chat([
      {
        role: 'system',
        content: systemPrompt,
      },
      {
        role: 'user',
        content: lastUserMessage.content,
      },
    ], {
      temperature: 0.7,
      maxTokens: 2000,
    });

    return NextResponse.json({
      message: response.content,
    });
  } catch (error) {
    console.error('Z.ai chat error:', error);
    
    // Tentar dar uma mensagem mais específica
    let errorMessage = 'Erro ao processar mensagem com IA';
    let statusCode = 500;

    if (error instanceof Error) {
      errorMessage = error.message;
      
      // Se for erro de conexão, dar dica específica
      if (error.message.includes('Unable to connect') || error.message.includes('Connection refused')) {
        errorMessage = 'Erro de conexão com a API Z.ai. Verifique se a chave está correta e se a URL está acessível.';
        statusCode = 503; // Service Unavailable
      }
    }

    return NextResponse.json(
      { 
        error: errorMessage,
        suggestion: 'Se o erro persistir, verifique: 1) Sua chave API está correta no arquivo .env.local, 2) A URL da API está acessível, 3) Reinicie o servidor'
      },
      { status: statusCode }
    );
  }
}
