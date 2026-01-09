import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Configuração da EvolutionAPI
const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL || 'https://api.evolution-api.com';
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY || '';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, phoneNumber, message, instanceId } = body;

    if (!EVOLUTION_API_KEY) {
      return NextResponse.json(
        { error: 'EVOLUTION_API_KEY não configurada' },
        { status: 500 }
      );
    }

    switch (action) {
      case 'createInstance': {
        // Criar nova instância do WhatsApp
        const response = await fetch(`${EVOLUTION_API_URL}/instance/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': EVOLUTION_API_KEY,
          },
          body: JSON.stringify({
            instanceName: `juriai-${Date.now()}`,
            qrcode: true,
            integration: 'WHATSAPP-BAILEYS',
          }),
        });

        const data = await response.json();
        return NextResponse.json(data);
      }

      case 'sendMessage': {
        // Enviar mensagem pelo WhatsApp
        const response = await fetch(`${EVOLUTION_API_URL}/message/sendText/${instanceId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': EVOLUTION_API_KEY,
          },
          body: JSON.stringify({
            number: phoneNumber,
            text: message,
            delay: 1200,
            presence: 'composing',
            linkPreview: false,
          }),
        });

        const data = await response.json();
        return NextResponse.json(data);
      }

      case 'sendFile': {
        // Enviar arquivo pelo WhatsApp
        const { fileUrl, caption } = body;
        const response = await fetch(`${EVOLUTION_API_URL}/message/sendMedia/${instanceId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': EVOLUTION_API_KEY,
          },
          body: JSON.stringify({
            number: phoneNumber,
            mediatype: 'document',
            media: fileUrl,
            caption: caption || '',
            fileName: 'documento.pdf',
          }),
        });

        const data = await response.json();
        return NextResponse.json(data);
      }

      case 'getInstances': {
        // Listar todas as instâncias
        const response = await fetch(`${EVOLUTION_API_URL}/instance/fetchInstances`, {
          method: 'GET',
          headers: {
            'apikey': EVOLUTION_API_KEY,
          },
        });

        const data = await response.json();
        return NextResponse.json(data);
      }

      case 'disconnect': {
        // Desconectar instância
        const response = await fetch(`${EVOLUTION_API_URL}/instance/disconnect/${instanceId}`, {
          method: 'DELETE',
          headers: {
            'apikey': EVOLUTION_API_KEY,
          },
        });

        const data = await response.json();
        return NextResponse.json(data);
      }

      default:
        return NextResponse.json(
          { error: 'Ação inválida' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('WhatsApp API error:', error);
    return NextResponse.json(
      { error: 'Erro ao processar requisição do WhatsApp' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // Buscar instâncias salvas no banco
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'ID do usuário não fornecido' },
        { status: 400 }
      );
    }

    // Aqui você pode buscar instâncias salvas no banco de dados
    // Por enquanto, vamos apenas listar da API
    const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY || '';
    
    if (!EVOLUTION_API_KEY) {
      return NextResponse.json(
        { error: 'EVOLUTION_API_KEY não configurada' },
        { status: 500 }
      );
    }

    const response = await fetch(`${EVOLUTION_API_URL}/instance/fetchInstances`, {
      method: 'GET',
      headers: {
        'apikey': EVOLUTION_API_KEY,
      },
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Get WhatsApp instances error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar instâncias do WhatsApp' },
      { status: 500 }
    );
  }
}
