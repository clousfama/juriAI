'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Users, FileText, Scale, TrendingUp, DollarSign, Calendar, Loader2 } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DashboardStats {
  totalClients: number;
  totalCases: number;
  totalRevenue: number;
  upcomingMeetings: number;
  casesByStatus: Array<{ name: string; value: number; color: string }>;
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  recentClients: Array<{ id: string; name: string; createdAt: string }>;
  recentCases: Array<{ id: string; title: string; status: string; client: string }>;
}

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    if (user) {
      fetchDashboardStats();
    }
  }, [user]);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      // Fetch clients and cases data
      const clientsResponse = await fetch(`/api/clients?userId=${user?.id}`);
      const casesResponse = await fetch(`/api/cases?userId=${user?.id}`);
      const meetingsResponse = await fetch(`/api/meetings?userId=${user?.id}`);

      const clientsData = await clientsResponse.json();
      const casesData = await casesResponse.json();
      const meetingsData = await meetingsResponse.json();

      // Process data for stats
      const clients = clientsData.clients || [];
      const cases = casesData.cases || [];
      const meetings = meetingsData.meetings || [];

      // Calculate total revenue from cases
      const totalRevenue = cases.reduce((sum: number, c: any) => sum + (c.value || 0), 0);

      // Cases by status
      const statusCount = cases.reduce((acc: any, c: any) => {
        acc[c.status] = (acc[c.status] || 0) + 1;
        return acc;
      }, {});

      const casesByStatus = Object.entries(statusCount).map(([name, value]) => ({
        name,
        value: value as number,
        color: name === 'Concluído' ? '#10b981' : 
              name === 'Em andamento' ? '#3b82f6' : 
              name === 'Suspenso' ? '#f59e0b' : '#ef4444'
      }));

      // Monthly revenue (mock data - in real app, calculate from actual case values)
      const monthlyRevenue = [
        { month: 'Jan', revenue: 12000 },
        { month: 'Fev', revenue: 19000 },
        { month: 'Mar', revenue: 15000 },
        { month: 'Abr', revenue: 22000 },
        { month: 'Mai', revenue: 18000 },
        { month: 'Jun', revenue: 25000 },
      ];

      // Upcoming meetings
      const upcomingMeetings = meetings.filter((m: any) => 
        new Date(m.dateTime) > new Date() && m.status !== 'Cancelada'
      ).length;

      // Recent clients
      const recentClients = clients.slice(0, 5).map((c: any) => ({
        id: c.id,
        name: c.name,
        createdAt: new Date(c.createdAt).toLocaleDateString('pt-BR')
      }));

      // Recent cases
      const recentCases = cases.slice(0, 5).map((c: any) => ({
        id: c.id,
        title: c.title,
        status: c.status,
        client: c.client?.name || 'N/A'
      }));

      setStats({
        totalClients: clients.length,
        totalCases: cases.length,
        totalRevenue,
        upcomingMeetings,
        casesByStatus,
        monthlyRevenue,
        recentClients,
        recentCases,
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12 text-slate-500">
        <p>Não foi possível carregar os dados do dashboard.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total de Clientes"
          value={stats.totalClients}
          icon={<Users className="h-6 w-6" />}
          color="text-emerald-600"
          bgColor="bg-emerald-50 dark:bg-emerald-900/20"
        />
        <StatCard
          title="Processos Ativos"
          value={stats.totalCases}
          icon={<Scale className="h-6 w-6" />}
          color="text-blue-600"
          bgColor="bg-blue-50 dark:bg-blue-900/20"
        />
        <StatCard
          title="Faturamento Total"
          value={`R$ ${stats.totalRevenue.toLocaleString('pt-BR')}`}
          icon={<DollarSign className="h-6 w-6" />}
          color="text-purple-600"
          bgColor="bg-purple-50 dark:bg-purple-900/20"
        />
        <StatCard
          title="Reuniões Agendadas"
          value={stats.upcomingMeetings}
          icon={<Calendar className="h-6 w-6" />}
          color="text-orange-600"
          bgColor="bg-orange-50 dark:bg-orange-900/20"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
              Faturamento Mensal
            </CardTitle>
            <CardDescription>Evolução do faturamento nos últimos 6 meses</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `R$ ${(value / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(value) => `R$ ${Number(value).toLocaleString('pt-BR')}`} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: '#10b981' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Cases by Status Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              Processos por Status
            </CardTitle>
            <CardDescription>Distribuição dos processos por situação</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.casesByStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {stats.casesByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Clients */}
        <Card>
          <CardHeader>
            <CardTitle>Clientes Recentes</CardTitle>
            <CardDescription>Últimos clientes cadastrados</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[250px]">
              {stats.recentClients.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">Nenhum cliente cadastrado</p>
              ) : (
                <div className="space-y-3">
                  {stats.recentClients.map((client) => (
                    <div
                      key={client.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                          <Users className="h-4 w-4 text-emerald-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{client.name}</p>
                          <p className="text-xs text-slate-500">{client.createdAt}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Recent Cases */}
        <Card>
          <CardHeader>
            <CardTitle>Processos Recentes</CardTitle>
            <CardDescription>Últimos processos cadastrados</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[250px]">
              {stats.recentCases.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">Nenhum processo cadastrado</p>
              ) : (
                <div className="space-y-3">
                  {stats.recentCases.map((caseItem) => (
                    <div
                      key={caseItem.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                          <Scale className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{caseItem.title}</p>
                          <p className="text-xs text-slate-500">{caseItem.client}</p>
                        </div>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          caseItem.status === 'Concluído'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : caseItem.status === 'Em andamento'
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                            : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                        }`}
                      >
                        {caseItem.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
  bgColor,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
          <div className={`${bgColor} ${color} p-3 rounded-xl`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
// Cache bust Thu Jan  8 19:06:28 UTC 2026
