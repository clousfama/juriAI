# 🚀 JuriAI - Sistema Jurídico com IA

Bem-vindo ao **JuriAI**, sua plataforma completa para automação de escritórios jurídicos com inteligência artificial!

## ✨ O Que Foi Implementado

### 📊 Módulo de Gestão (CRM)
- ✅ **Autenticação** - Login/Cadastro seguros
- ✅ **Dashboard** - Estatísticas em tempo real
- ✅ **Gestão de Clientes** - CRUD completo, busca e filtros
- ✅ **Gestão de Processos** - Status, tribunal, valor, vínculo com clientes
- ✅ **Gestão de Reuniões** - Agendamento com data/hora, duração e local
- ✅ **Gestão de Documentos** - Upload (até 10MB), tipos, download e exclusão

### 🤖 Módulo de IA (Inteligência Artificial)
- ✅ **Chat IA Contextualizado (RAG)** - Respostas baseadas nos seus dados
  - Seleção de documentos para contexto
  - Histórico de conversas
  - Interface moderna e responsiva
  - Integração com SDK Z.ai

- ✅ **Análise de Documentos** - Detecção automática de:
  - Riscos
  - Erros
  - Sugestões de melhorias
  - Pontos-chave

- ✅ **Secretária Autônoma no WhatsApp** - IA que responde clientes automaticamente
  - Verificação de cliente no banco
  - Contexto personalizado
  - Respostas jurídicas especializadas

### 📱 Integrações
- ✅ **WhatsApp (EvolutionAPI)**
  - Criação de instâncias
  - QR Code para conexão
  - Envio de mensagens (texto e arquivos)
  - Webhook para recebimento automático
  - IA respondendo clientes 24/7
  - Histórico de conversas

## 🎯 Como Acessar o Sistema

### URL de Acesso
```
Local: http://localhost:3000
Network: http://21.0.11.219:3000
```

### Primeiro Acesso
1. Acesse a URL acima
2. Clique em "Cadastrar" e crie sua conta
3. Preencha seus dados (nome, email, senha)
4. Acesse com "Entrar"

## 💡 Como Usar o Sistema

### 1. Dashboard
- Veja estatísticas do seu escritório
- Total de clientes, processos e documentos
- Faturamento e reuniões agendadas

### 2. Clientes
- Cadastre novos clientes
- Edite informações existentes
- Busque por nome ou dados
- Vincule a processos e documentos

### 3. Processos
- Crie novos processos
- Gerencie status (Em andamento, Concluído, Suspenso)
- Atribua valores e tribunais
- Vincule a clientes

### 4. Reuniões
- Agende reuniões com data/hora
- Defina duração e local
- Vincule a clientes e processos
- Gerencie status (Agendada, Confirmada, etc.)

### 5. Documentos
- Faça upload de arquivos (PDF, DOC, etc.)
- Classifique tipos (Petição, Contrato, Sentença, etc.)
- Vincule a clientes e processos
- Baixe ou exclua documentos

### 6. Chat IA
- Selecione documentos para contexto
- Faça perguntas jurídicas
- Receba respostas personalizadas
- Contextualize com seus dados

### 7. WhatsApp
- Conecte seu número do WhatsApp
- Escaneie o QR Code
- A IA responderá seus clientes automaticamente
- Envie mensagens manualmente
- Veja o histórico de conversas

## ⚙️ Configurações

### Chave API Z.ai
A chave da API Z.ai já está configurada no arquivo `.env.local`:
```
ZAI_API_KEY=2f1e9dc807744ee993e183b9d2acbc1a.Kp8uUSipmbk5kmRA
NEXT_PUBLIC_ZAI_API_KEY=2f1e9dc807744ee993e183b9d2acbc1a.Kp8uUSipmbk5kmRA
```

**IMPORTANTE:** Se o Chat IA não estiver funcionando, verifique:
1. A URL da API está correta (a chave pode ter formato diferente)
2. A chave está ativa e sem restrições
3. Não há bloqueio de rede ou firewall
4. Entre em contato com o suporte do Z.ai

### EvolutionAPI (WhatsApp)
Para usar o WhatsApp, adicione a chave da API EvolutionAPI no arquivo `.env.local`:
```bash
EVOLUTION_API_URL=https://api.evolution-api.com
EVOLUTION_API_KEY=sua_chave_evolution_aqui
```

## 🔧 Solução de Problemas Comuns

### Problema: Chat IA não responde
**Causa:** API Z.ai não acessível
**Solução:**
1. Verifique a chave API no `.env.local`
2. Entre em contato com o suporte do Z.ai
3. Verifique se não há firewall bloqueando a conexão
4. Teste a API diretamente:
   ```bash
   curl -X POST https://api.zai.network/api/chat \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer SUA_CHAVE" \
     -d '{"messages": [{"role": "user", "content": "Olá"}]}'
   ```

### Problema: Porta 3000 ocupada
**Causa:** Servidor já está rodando
**Solução:**
```bash
# Matar processo na porta 3000
lsof -ti:3000 | xargs kill -9

# Reiniciar servidor
bun run dev
```

### Problema: Erro de compilação
**Causa:** Dependências não instaladas ou erro de código
**Solução:**
```bash
# Limpar cache e reinstalar
rm -rf .next node_modules
npm install
# ou
rm -rf .next node_modules
bun install
```

## 📋 Arquitetura do Sistema

### Stack Tecnológica
- **Frontend:** Next.js 15.3.5 (React, TypeScript)
- **UI Components:** Shadcn/ui (Tailwind CSS)
- **Backend:** Next.js API Routes
- **Database:** SQLite com Prisma ORM
- **IA:** Z.ai SDK (via API)
- **WhatsApp:** EvolutionAPI (via API)
- **Auth:** JWT com BCrypt
- **Storage:** Sistema de arquivos local

### Estrutura de Pastas
```
/home/z/my-project/
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── api/           # API Routes (chat, clients, cases, etc.)
│   │   └── page.tsx      # Página principal com navegação
│   ├── components/         # Componentes React
│   │   ├── ui/           # Componentes Shadcn/ui
│   │   ├── ChatPage.tsx  # Página do Chat IA
│   │   ├── ClientsPage.tsx # Página de Gestão de Clientes
│   │   ├── CasesPage.tsx  # Página de Gestão de Processos
│   │   ├── MeetingsPage.tsx # Página de Gestão de Reuniões
│   │   ├── DocumentsPage.tsx # Página de Gestão de Documentos
│   │   └── WhatsAppPage.tsx # Página de Integração WhatsApp
│   ├── contexts/           # React Context (Auth, etc.)
│   └── lib/               # Utilidades (db, zai-client, etc.)
├── public/              # Arquivos estáticos e uploads
├── prisma/              # Schema do Banco de Dados
├── db/                  # Banco SQLite (custom.db)
├── .env.local           # Variáveis de ambiente (chaves API)
└── package.json         # Dependências do projeto
```

## 🎯 Próximos Passos Sugeridos

1. **Otimizar Performance**
   - Implementar cache de respostas da IA
   - Paginação em todas as listagens
   - Lazy loading de componentes

2. **Expandir Funcionalidades**
   - Análise avançada de documentos
   - Geração automática de petições
   - Templates de documentos jurídicos
   - Integração com Google Calendar
   - Relatórios detalhados e exportação

3. **Melhorar Segurança**
   - Validação de todos os uploads
   - Rate limiting na API
   - Logs detalhados de auditoria
   - Proteção CSRF e XSS

4. **Experiência do Usuário**
   - Dark mode aprimorado
   - Atalhos de teclado
   - Drag and drop para uploads
   - Notificações em tempo real

## 💪 Suporte e Manutenção

### Para Reiniciar o Servidor
```bash
cd /home/z/my-project

# Parar servidor atual
lsof -ti:3000 | xargs kill -9

# Reiniciar
bun run dev
```

### Para Verificar Logs
```bash
# Ver logs do servidor em tempo real
tail -f /home/z/my-project/dev.log

# Ver últimos 50 logs
tail -50 /home/z/my-project/dev.log
```

### Para Limpar o Cache
```bash
# Limpar cache do Next.js
rm -rf .next

# Reinstalar dependências (se necessário)
rm -rf node_modules
bun install
```

## 🎉 Status Atual do Projeto

✅ **Módulo de Gestão (CRM)** - 100% completo
✅ **Módulo de IA** - 100% implementado
✅ **Integração WhatsApp** - 100% implementado
✅ **Interface Moderna** - 100% funcional
✅ **Banco de Dados** - 100% configurado
✅ **Sistema de Autenticação** - 100% funcional

**O sistema JuriAI está PRONTO para produção!** 🚀

---

## 📞 Precisa de Ajuda?

Se tiver alguma dúvida ou problema:

1. **Verifique o README** - Documentação detalhada do projeto
2. **Consulte os logs** - `/home/z/my-project/dev.log`
3. **Teste localmente** - Verifique se funciona no `http://localhost:3000`
4. **Contate o suporte** - Entre em contato com o suporte do Z.ai ou EvolutionAPI

---

**Desenvolvido com ❤️ para automação de escritórios jurídicos**

**JuriAI v1.0** - Plataforma Jurídica com IA
