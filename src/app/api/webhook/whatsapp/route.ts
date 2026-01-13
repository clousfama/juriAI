import { NextRequest, NextResponse } from 'next/server';
import { createZaiClient } from '@/lib/zai-client';
import { db } from '@/lib/db';

interface WebhookEvent {
  event: string;
  data: {
    key?: {
      remoteJid: string;
    } | null;
    message?: {
      from?: string;
      fromMe?: boolean;
      timestamp?: number;
      text?: string;
    };
  };
  instance?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: WebhookEvent = await request.json();

    console.log('WhatsApp Webhook received:', body);

    // Processar apenas mensagens recebidas
    if (body.event === 'messages.upsert' && body.data?.message) {
      const message = body.data.message;

      // Ignorar mensagens enviadas por nós mesmos
      if (message.fromMe) {
        return NextResponse.json({ received: true });
      }

      const phoneNumber = message.from;
      const text = message.text;
      const instanceId = body.instance;

      if (!phoneNumber || !text) {
        return NextResponse.json({ received: true, skipped: true, reason: 'No phone or text' });
      }

      console.log(`Processing message from ${phoneNumber}: ${text}`);

      // Verificar se número pertence a algum cliente
      const client = await db.client.findFirst({
        where: {
          phone: {
            contains: phoneNumber.replace(/\D/g, ''), // Remove formatação
          },
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          cpfCnpj: true,
          userId: true, // Importante: incluir userId para associação
        },
      });

      // Usar a IA para gerar resposta
      const zai = createZaiClient();
      
      const systemPrompt = client 
        ? `Você é JuriAI, assistente jurídico do advogado. O cliente ${client.name} (${client.email}) está perguntando: "${text}"
        
        Responda de forma profissional, jurídica e útil. Lembre que você representa o escritório.
        
        Informações do cliente:
        - Nome: ${client.name}
        - Email: ${client.email}
        - Telefone: ${client.phone}
        - CPF/CNPJ: ${client.cpfCnpj || 'Não informado'}
        
        Seja útil e responda diretamente à dúvida.`
        : `Você é JuriAI, assistente jurídico inteligente. Alguém perguntou: "${text}"
        
        Responda de forma profissional e jurídica. Seja útil e direto em suas respostas.
        
        Se a pessoa não parecer ser cliente, ofereça seus serviços educadamente.`;

      const aiResponse = await zai.chat([
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: text,
        },
      ], {
        temperature: 0.7,
        maxTokens: 500,
      });

      const responseText = aiResponse.content;

      // Enviar resposta pelo WhatsApp (via EvolutionAPI)
      const evolutionApiKey = process.env.EVOLUTION_API_KEY;
      const evolutionApiUrl = process.env.EVOLUTION_API_URL;

      if (instanceId && evolutionApiKey) {
        const whatsappResponse = await fetch(`${evolutionApiUrl}/message/sendText/${instanceId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': evolutionApiKey,
          },
          body: JSON.stringify({
            number: phoneNumber,
            text: responseText,
            delay: 1200,
            presence: 'composing',
            linkPreview: false,
          }),
        });

        const whatsappResult = await whatsappResponse.json();
        console.log('WhatsApp response:', whatsappResult);

        // Salvar mensagem no banco
        // Nota: Webhook não tem autenticação, então usamos o primeiro usuário disponível ou associamos ao cliente
        let userId = 'default';

        if (client && client.userId) {
          userId = client.userId;
        } else {
          // Buscar primeiro usuário do sistema
          const firstUser = await db.user.findFirst({
            select: { id: true },
            orderBy: { createdAt: 'asc' },
          });
          if (firstUser) {
            userId = firstUser.id;
          }
        }

        await db.whatsAppMessage.create({
          data: {
            userId,
            messageFrom: phoneNumber,
            messageTo: instanceId || phoneNumber,
            direction: 'incoming',
            content: text,
            status: 'respondido',
            processedByAI: true,
            aiResponse: responseText,
          },
        });
      }

      return NextResponse.json({ 
        received: true, 
        processed: true,
        response: responseText.substring(0, 100) + '...',
      });
    }

    // Outros eventos (status, leitura, etc)
    console.log('WhatsApp event:', body.event);
    return NextResponse.json({ received: true, processed: false });

  } catch (error) {
    console.error('Webhook error:', error);
    
    // Sempre retornar 200 para o EvolutionAPI não reenviar
    return NextResponse.json({ 
      received: true, 
      error: 'Erro ao processar webhook',
    }, { status: 200 });
  }
}
