'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Gavel, MessageSquare, Calendar, FileText, BarChart3, ShieldCheck, Bot, Phone, Users, Home, LayoutDashboard, Scale, FolderOpen, Sparkles, Smartphone } from 'lucide-react';
import dynamic from 'next/dynamic';

const ClientsPage = dynamic(() => import('@/components/ClientsPage'), { ssr: false });
const CasesPage = dynamic(() => import('@/components/CasesPage'), { ssr: false });
const MeetingsPage = dynamic(() => import('@/components/MeetingsPage'), { ssr: false });
const DocumentsPage = dynamic(() => import('@/components/DocumentsPage'), { ssr: false });
const ChatPage = dynamic(() => import('@/components/ChatPage'), { ssr: false });
const WhatsAppPage = dynamic(() => import('@/components/WhatsAppPage'), { ssr: false });
const DashboardPage = dynamic(() => import('@/components/WorkingDashboard'), { ssr: false });

export default function Home() {
  const { isAuthenticated, login, register, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentView, setCurrentView] = useState<'dashboard' | 'clients' | 'cases' | 'meetings' | 'documents' | 'chat' | 'whatsapp'>('dashboard');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerPhone, setRegisterPhone] = useState('');
  const [registerOab, setRegisterOab] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(loginEmail, loginPassword);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await register({
        email: registerEmail,
        password: registerPassword,
        name: registerName,
        phone: registerPhone,
        oabNumber: registerOab,
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex flex-col">
        <header className="border-b bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gavel className="h-8 w-8 text-emerald-600" />
              <span className="text-2xl font-bold text-slate-900 dark:text-white">JuriAI</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-600 dark:text-slate-400 hidden sm:block">
                Olá, {user?.name}
              </span>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Sair
              </Button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 flex-1">
          {/* Navigation Tabs */}
          <div className="mb-8">
            <Tabs value={currentView} onValueChange={(v) => setCurrentView(v as 'dashboard' | 'clients' | 'cases' | 'meetings' | 'documents' | 'chat' | 'whatsapp')}>
              <TabsList className="grid w-full sm:w-auto grid-cols-7">
                <TabsTrigger value="dashboard" className="gap-2">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </TabsTrigger>
                <TabsTrigger value="clients" className="gap-2">
                  <Users className="h-4 w-4" />
                  Clientes
                </TabsTrigger>
                <TabsTrigger value="cases" className="gap-2">
                  <Scale className="h-4 w-4" />
                  Processos
                </TabsTrigger>
                <TabsTrigger value="meetings" className="gap-2">
                  <Calendar className="h-4 w-4" />
                  Reuniões
                </TabsTrigger>
                <TabsTrigger value="documents" className="gap-2">
                  <FolderOpen className="h-4 w-4" />
                  Documentos
                </TabsTrigger>
                <TabsTrigger value="chat" className="gap-2">
                  <Sparkles className="h-4 w-4" />
                  Chat IA
                </TabsTrigger>
                <TabsTrigger value="whatsapp" className="gap-2">
                  <Smartphone className="h-4 w-4" />
                  WhatsApp
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Dashboard View */}
          {currentView === 'dashboard' && <DashboardPage />}

          {/* Clients View */}
          {currentView === 'clients' && <ClientsPage />}

          {/* Cases View */}
          {currentView === 'cases' && <CasesPage />}

          {/* Meetings View */}
          {currentView === 'meetings' && <MeetingsPage />}

          {/* Chat View */}
          {currentView === 'chat' && <ChatPage />}

          {/* WhatsApp View */}
          {currentView === 'whatsapp' && <WhatsAppPage />}

          {/* Documents View */}
          {currentView === 'documents' && <DocumentsPage />}
        </main>

        <footer className="border-t bg-white/50 dark:bg-slate-900/50 mt-auto">
          <div className="container mx-auto px-4 py-6 text-center text-slate-600 dark:text-slate-400">
            © 2025 JuriAI. Plataforma desenvolvida para auxiliar advogados.
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="border-b bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center gap-2">
          <Gavel className="h-8 w-8 text-emerald-600" />
          <span className="text-2xl font-bold text-slate-900 dark:text-white">JuriAI</span>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Assistente Jurídico com IA
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Revolucione seu escritório com inteligência artificial. Atendimento automatizado,
              gestão inteligente e análise jurídica em um só lugar.
            </p>
          </div>

          {/* Auth Card */}
          <div className="max-w-md mx-auto mb-16">
            <Card>
              <CardHeader>
                <CardTitle>Bem-vindo</CardTitle>
                <CardDescription>Acesse sua conta ou crie uma nova</CardDescription>
              </CardHeader>
              <CardContent>
                {error && (
                  <Alert className="mb-4 border-red-500 bg-red-50 dark:bg-red-900/20">
                    <AlertDescription className="text-red-600 dark:text-red-400">
                      {error}
                    </AlertDescription>
                  </Alert>
                )}

                <Tabs defaultValue="login">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="login">Entrar</TabsTrigger>
                    <TabsTrigger value="register">Cadastrar</TabsTrigger>
                  </TabsList>

                  <TabsContent value="login">
                    <form onSubmit={handleLogin} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="login-email">Email</Label>
                        <Input
                          id="login-email"
                          type="email"
                          placeholder="seu@email.com"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="login-password">Senha</Label>
                        <Input
                          id="login-password"
                          type="password"
                          placeholder="••••••••"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          required
                        />
                      </div>
                      <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? 'Entrando...' : 'Entrar'}
                      </Button>
                    </form>
                  </TabsContent>

                  <TabsContent value="register">
                    <form onSubmit={handleRegister} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="register-name">Nome Completo</Label>
                        <Input
                          id="register-name"
                          placeholder="Dr. João Silva"
                          value={registerName}
                          onChange={(e) => setRegisterName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="register-email">Email</Label>
                        <Input
                          id="register-email"
                          type="email"
                          placeholder="seu@email.com"
                          value={registerEmail}
                          onChange={(e) => setRegisterEmail(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="register-password">Senha</Label>
                        <Input
                          id="register-password"
                          type="password"
                          placeholder="••••••••"
                          value={registerPassword}
                          onChange={(e) => setRegisterPassword(e.target.value)}
                          required
                          minLength={6}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="register-phone">Telefone (opcional)</Label>
                        <Input
                          id="register-phone"
                          placeholder="(11) 99999-9999"
                          value={registerPhone}
                          onChange={(e) => setRegisterPhone(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="register-oab">Número OAB (opcional)</Label>
                        <Input
                          id="register-oab"
                          placeholder="SP/123456"
                          value={registerOab}
                          onChange={(e) => setRegisterOab(e.target.value)}
                        />
                      </div>
                      <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? 'Criando conta...' : 'Criar Conta'}
                      </Button>
                    </form>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MiniFeatureCard
              icon={<Bot className="h-6 w-6" />}
              title="Secretária IA"
              description="Responde clientes e agenda reuniões"
            />
            <MiniFeatureCard
              icon={<MessageSquare className="h-6 w-6" />}
              title="Chat RAG"
              description="Contextualizado com seus documentos"
            />
            <MiniFeatureCard
              icon={<Phone className="h-6 w-6" />}
              title="WhatsApp"
              description="Integração EvolutionAPI"
            />
            <MiniFeatureCard
              icon={<FileText className="h-6 w-6" />}
              title="Análise Jurídica"
              description="Detecção de riscos e erros"
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/50 dark:bg-slate-900/50 mt-auto">
        <div className="container mx-auto px-4 py-6 text-center text-slate-600 dark:text-slate-400">
          © 2025 JuriAI. Plataforma desenvolvida para auxiliar advogados.
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, color }: { icon: React.ReactNode, title: string, description: string, color: string }) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className={`${color} w-16 h-16 rounded-xl flex items-center justify-center text-white mb-4`}>
          {icon}
        </div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-slate-600 dark:text-slate-400">{description}</p>
      </CardContent>
    </Card>
  );
}

function MiniFeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-center gap-3 mb-2">
          <div className="text-emerald-600">{icon}</div>
          <CardTitle className="text-lg">{title}</CardTitle>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
    </Card>
  );
}
