'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquare, Plus, QrCode, Send, Trash2, RefreshCw, Loader2, Wifi, WifiOff, AlertCircle, CheckCircle, X, Copy } from 'lucide-react';
import { toast } from 'sonner';

interface WhatsAppInstance {
  id: string;
  name: string;
  status: 'connected' | 'disconnected' | 'connecting';
  qrcode: string;
  phone: string;
}

interface WhatsAppMessage {
  id: string;
  phoneNumber: string;
  message: string;
  response?: string;
  direction: 'incoming' | 'outgoing';
  status: 'sent' | 'pending' | 'failed';
  timestamp: Date;
}

export default function WhatsAppPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [instance, setInstance] = useState<WhatsAppInstance | null>(null);
  const [messages, setMessages] = useState<WhatsAppMessage[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (user) {
      fetchInstance();
      fetchMessages();
    }
  }, [user]);

  const fetchInstance = async () => {
    try {
      const response = await fetch('/api/whatsapp', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      
      // Buscar instância salva no banco do usuário (simulado por enquanto)
      // Em produção, você buscaria do banco de dados
      if (data.instances && data.instances.length > 0) {
        setInstance(data.instances[0]);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching WhatsApp instance:', error);
      toast.error('Erro ao carregar instância do WhatsApp');
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      // Buscar mensagens do banco
      const response = await fetch(`/api/whatsapp?userId=${user?.id}`);
      const data = await response.json();
      
      if (data.messages) {
        setMessages(data.messages);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleCreateInstance = async () => {
    try {
      setCreating(true);
      const response = await fetch('/api/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'createInstance',
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao criar instância');
      }

      toast.success('Instância criada com sucesso! Aguardando conexão...');
      setIsCreateModalOpen(false);
      
      // Poll para checar status
      const pollInterval = setInterval(async () => {
        try {
          const pollResponse = await fetch('/api/whatsapp');
          const pollData = await pollResponse.json();
          
          if (pollData.instances && pollData.instances[0]?.status === 'connected') {
            clearInterval(pollInterval);
            setInstance(pollData.instances[0]);
            setCreating(false);
            toast.success('WhatsApp conectado com sucesso!');
          }
        } catch (err) {
          console.error('Poll error:', err);
        }
      }, 3000);

    } catch (error: any) {
      console.error('Create instance error:', error);
      toast.error(error.message || 'Erro ao criar instância');
      setCreating(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !instance || !instance.id) return;

    try {
      setSending(true);
      const response = await fetch('/api/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sendMessage',
          instanceId: instance.id,
          phoneNumber: instance.phone,
          message: newMessage,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao enviar mensagem');
      }

      toast.success('Mensagem enviada com sucesso!');
      setNewMessage('');
      
      // Adicionar mensagem à lista
      const newMsg: WhatsAppMessage = {
        id: Date.now().toString(),
        phoneNumber: instance.phone,
        message: newMessage,
        direction: 'outgoing',
        status: 'sent',
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, newMsg]);
    } catch (error: any) {
      console.error('Send message error:', error);
      toast.error(error.message || 'Erro ao enviar mensagem');
    } finally {
      setSending(false);
    }
  };

  const handleDisconnect = async () => {
    if (!instance) return;

    try {
      const response = await fetch('/api/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'disconnect',
          instanceId: instance.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao desconectar');
      }

      toast.success('WhatsApp desconectado');
      setInstance(null);
    } catch (error: any) {
      console.error('Disconnect error:', error);
      toast.error(error.message || 'Erro ao desconectar');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Integração WhatsApp</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Conecte seu número do WhatsApp para atendimento automatizado
          </p>
        </div>
        <div className="flex gap-2">
          {instance && (
            <Button
              variant="outline"
              onClick={fetchInstance}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Atualizar
            </Button>
          )}
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2">
                <Plus className="h-5 w-5" />
                Conectar Novo
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </div>

      {/* Instance Status */}
      {!instance ? (
        <Card>
          <CardContent className="py-16 text-center">
            <MessageSquare className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhuma instância conectada</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              Conecte um número do WhatsApp para começar o atendimento
            </p>
            <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Criar Instância
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {/* Instance Card */}
          <Card className={`border-2 ${
            instance.status === 'connected' ? 'border-emerald-500' : 
            instance.status === 'connecting' ? 'border-yellow-500' : 
            'border-red-500'
          }`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {instance.status === 'connected' ? (
                    <CheckCircle className="h-5 w-5 text-emerald-600" />
                  ) : instance.status === 'connecting' ? (
                    <Loader2 className="h-5 w-5 text-yellow-600 animate-spin" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-600" />
                  )}
                  Instância: {instance.name}
                </CardTitle>
                {instance.status === 'connected' && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleDisconnect}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <CardDescription>
                Status: <span className={`font-medium ${
                  instance.status === 'connected' ? 'text-emerald-600' : 
                  instance.status === 'connecting' ? 'text-yellow-600' : 
                  'text-red-600'
                }`}>
                  {instance.status === 'connected' ? 'Conectado' : 
                   instance.status === 'connecting' ? 'Conectando...' : 
                   'Desconectado'}
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {instance.phone && (
                  <div>
                    <Label>Número:</Label>
                    <p className="text-lg font-semibold">{instance.phone}</p>
                  </div>
                )}

                {instance.qrcode && instance.status !== 'connected' && (
                  <div>
                    <Label>QR Code para conectar:</Label>
                    <div className="mt-2 p-4 bg-white rounded-lg border-2 inline-block">
                      <img
                        src={`data:image/png;base64,${instance.qrcode}`}
                        alt="QR Code"
                        className="w-48 h-48"
                      />
                    </div>
                    <p className="text-sm text-slate-500 mt-2">
                      1. Abra o WhatsApp no seu celular<br />
                      2. Vá em Configurações > Aparelhos conectados<br />
                      3. Escaneie este QR code
                    </p>
                  </div>
                )}

                {instance.status === 'connected' && (
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-emerald-600" />
                      <span className="font-medium text-emerald-700 dark:text-emerald-400">
                        WhatsApp conectado e pronto para uso!
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Send Message Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="h-5 w-5 text-blue-600" />
                Enviar Mensagem
              </CardTitle>
              <CardDescription>
                Envie mensagens para seus clientes pelo WhatsApp
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="recipient">Número de Destino</Label>
                  <Input
                    id="recipient"
                    type="tel"
                    placeholder="+55 11 99999-9999"
                    disabled={!instance || instance.status !== 'connected'}
                  />
                  {instance && instance.phone && (
                    <p className="text-xs text-slate-500 mt-1">
                      Instância conectada: {instance.phone}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="message">Mensagem</Label>
                  <Textarea
                    id="message"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Digite sua mensagem..."
                    rows={4}
                    disabled={!instance || instance.status !== 'connected'}
                  />
                </div>

                <Button
                  onClick={handleSendMessage}
                  disabled={!instance || instance.status !== 'connected' || !newMessage.trim() || sending}
                  className="w-full gap-2"
                >
                  {sending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Enviar Mensagem
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Messages History */}
      {messages.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-purple-600" />
              Histórico de Mensagens
            </CardTitle>
            <CardDescription>
              {messages.length} mensagens recentes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              <div className="space-y-4">
                {messages.slice().reverse().map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-4 rounded-lg border-2 ${
                      msg.direction === 'incoming'
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200'
                        : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${
                        msg.direction === 'incoming'
                          ? 'bg-emerald-600'
                          : 'bg-blue-600'
                      }`}>
                        <MessageSquare className="h-4 w-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium mb-1">
                          {msg.phoneNumber}
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          {msg.message}
                        </p>
                        {msg.response && (
                          <div className="mt-3 p-3 bg-white dark:bg-slate-800 rounded-lg border">
                            <div className="flex items-center gap-2 mb-1">
                              <AlertCircle className="h-4 w-4 text-purple-600" />
                              <span className="text-xs font-medium text-slate-500">
                                Resposta da IA
                              </span>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {msg.response}
                            </p>
                          </div>
                        )}
                        <div className="text-xs text-slate-500 mt-1">
                          {new Date(msg.timestamp).toLocaleString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Create Instance Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5 text-emerald-600" />
              Criar Nova Instância do WhatsApp
            </DialogTitle>
            <DialogDescription>
              Conecte um novo número do WhatsApp ao sistema
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                <strong>Instruções:</strong>
              </p>
              <ol className="text-sm text-slate-600 dark:text-slate-400 list-decimal list-inside space-y-1 mt-2">
                <li>Clique em "Criar Instância"</li>
                <li>Um QR code será gerado</li>
                <li>Abra o WhatsApp no seu celular</li>
                <li>Vá em Configurações > Aparelhos conectados</li>
                <li>Escaneie o QR code</li>
              </ol>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setIsCreateModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleCreateInstance}
                disabled={creating}
                className="gap-2"
              >
                {creating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Criando...
                  </>
                ) : (
                  <>
                    <QrCode className="h-4 w-4" />
                    Criar Instância
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
