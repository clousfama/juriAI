// Wrapper para API do Z.ai usando fetch
// Isso permite usar o SDK sem precisar instalar pacotes externos

export interface ZaiMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ZaiChatOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  context?: {
    userId?: string;
    clientIds?: string[];
    caseIds?: string[];
  };
}

export class ZaiClient {
  private apiKey: string;
  private baseUrl: string = process.env.ZAI_API_URL || 'https://api.zai.network'; // URL base da API

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async chat(messages: ZaiMessage[], options?: ZaiChatOptions): Promise<ZaiMessage> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          messages,
          model: options?.model || 'zai-large',
          temperature: options?.temperature || 0.7,
          max_tokens: options?.maxTokens || 2000,
          context: options?.context,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Z.ai API Error: ${error}`);
      }

      const data = await response.json();
      
      return {
        role: 'assistant',
        content: data.message || data.choices?.[0]?.message?.content || '',
      };
    } catch (error) {
      console.error('Z.ai chat error:', error);
      throw error;
    }
  }

  async analyzeDocument(content: string, documentType?: string): Promise<{
    summary: string;
    risks: string[];
    suggestions: string[];
    keyPoints: string[];
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          content,
          documentType: documentType || 'legal',
          analysisType: 'comprehensive',
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Z.ai API Error: ${error}`);
      }

      const data = await response.json();
      
      return {
        summary: data.summary || '',
        risks: data.risks || [],
        suggestions: data.suggestions || [],
        keyPoints: data.keyPoints || [],
      };
    } catch (error) {
      console.error('Z.ai document analysis error:', error);
      throw error;
    }
  }

  async generateLegalDocument(template: string, params: Record<string, any>): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          template,
          params,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Z.ai API Error: ${error}`);
      }

      const data = await response.json();
      
      return data.document || '';
    } catch (error) {
      console.error('Z.ai document generation error:', error);
      throw error;
    }
  }
}

// Função auxiliar para criar o cliente
export function createZaiClient(): ZaiClient {
  const apiKey = process.env.ZAI_API_KEY || process.env.NEXT_PUBLIC_ZAI_API_KEY || '';
  
  if (!apiKey) {
    throw new Error('ZAI_API_KEY não está configurada');
  }

  return new ZaiClient(apiKey);
}
