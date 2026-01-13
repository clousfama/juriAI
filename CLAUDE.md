# JuriAI - Claude Code Instructions

## Project Overview
**JuriAI** is a complete legal practice management system with AI integration for Brazilian lawyers.

## Tech Stack
- **Frontend:** Next.js 15.3.5 (React 19, TypeScript)
- **UI:** Shadcn/ui (Radix UI + Tailwind CSS v4)
- **Backend:** Next.js API Routes (App Router)
- **Database:** SQLite with Prisma ORM
- **AI:** Z.ai API (https://api.zai.network)
- **WhatsApp:** EvolutionAPI (https://api.evolution-api.com)
- **Auth:** JWT with BCrypt
- **Package Manager:** Bun

## Project Structure
```
src/
├── app/
│   ├── api/           # API Routes
│   │   ├── auth/      # Authentication endpoints
│   │   ├── chat/      # AI chat endpoint
│   │   ├── webhook/   # WhatsApp webhook
│   │   ├── whatsapp/  # WhatsApp integration
│   │   ├── clients/   # CRUD clients
│   │   ├── cases/     # CRUD legal cases
│   │   ├── meetings/  # CRUD meetings
│   │   └── documents/ # CRUD documents
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/            # Shadcn/ui components
│   ├── DashboardPage.tsx
│   ├── ClientsPage.tsx
│   ├── CasesPage.tsx
│   ├── DocumentsPage.tsx
│   ├── MeetingsPage.tsx
│   ├── ChatPage.tsx
│   └── WhatsAppPage.tsx
├── contexts/          # React Context (AuthContext)
├── lib/
│   ├── db.ts          # Prisma client
│   └── zai-client.ts  # Z.ai API wrapper
└── middleware.ts      # Auth middleware (if exists)

prisma/
└── schema.prisma      # Database schema

public/
└── upload/            # File uploads (documents)
```

## Database Schema Key Points
- **Users:** Lawyers with OAB number
- **Clients:** Linked to users (lawyers)
- **Cases:** Legal cases linked to clients and users
- **Documents:** Files linked to cases, clients, and users
- **Meetings:** Appointments linked to cases, clients, and users
- **ChatSession:** AI chat sessions with messages
- **WhatsAppMessage:** Message history from WhatsApp integration

## Critical Commands
```bash
# Development
bun run dev            # Start dev server on port 3000
bun run build          # Build for production
bun run start          # Start production server

# Database
bun run db:push        # Push schema changes to DB
bun run db:generate    # Generate Prisma client
bun run db:migrate     # Run migrations
bun run db:reset       # Reset database

# Linting
bun run lint           # Run ESLint
```

## Important Patterns & Rules

### 1. API Route Pattern
All API routes follow this pattern:
- `GET /api/resource` - List all items (with optional filters)
- `POST /api/resource` - Create new item
- `GET /api/resource/[id]` - Get single item
- `PUT /api/resource/[id]` - Update item
- `DELETE /api/resource/[id]` - Delete item

### 2. Database Queries
- ALWAYS use `db` from `@/lib/db`
- Use `findFirst` for lookups with flexible conditions
- Use `findUnique` for ID-based lookups
- Use `findMany` for lists with filtering

### 3. Authentication
- JWT tokens stored in localStorage
- Middleware checks for valid token on protected routes
- User info stored in AuthContext
- Passwords hashed with BCrypt (cost: 10)

### 4. File Uploads
- Max file size: 10MB
- Stored in `public/upload/` folder
- Database stores file path and metadata
- Allowed types: PDF, DOC, DOCX, TXT, images

### 5. AI Integration (Z.ai)
- Use `createZaiClient()` from `@/lib/zai-client`
- API key: `process.env.ZAI_API_KEY`
- Base URL: `process.env.ZAI_API_URL` (default: https://api.zai.network)
- Model: `zai-large` (default)
- Temperature: 0.7
- Max tokens: 2000 (chat), 500 (WhatsApp)

### 6. WhatsApp Integration (EvolutionAPI)
- API URL: `process.env.EVOLUTION_API_URL`
- API Key: `process.env.EVOLUTION_API_KEY`
- Webhook endpoint: `/api/webhook/whatsapp`
- Send endpoint: `/api/whatsapp`
- Instance creation via EvolutionAPI dashboard

### 7. Error Handling
- Always return proper HTTP status codes
- 400: Bad request (validation errors)
- 401: Unauthorized (missing/invalid token)
- 404: Not found
- 500: Server error
- 503: Service unavailable (external API issues)
- Log errors to console for debugging

### 8. Validation
- Use Zod schemas for input validation (when possible)
- Validate required fields before processing
- Sanitize user input (especially for AI prompts)

## Known Issues & TODOs

### CRITICAL: Webhook Schema Mismatch
**File:** `src/app/api/webhook/whatsapp/route.ts` (lines 93-123)

**Problem:** Code uses field names that don't match Prisma schema.

**Current (WRONG):**
```typescript
await db.whatsAppMessage.create({
  data: {
    phoneNumber,        // ❌ Should be messageFrom
    message: text,      // ❌ Should be content
    response: responseText,  // ❌ Should be aiResponse
    clientId: client?.id || null,  // ❌ Not in schema
    instanceId,         // ❌ Not in schema
    direction: 'incoming',
    status: 'sent',
  },
});
```

**Should be (CORRECT):**
```typescript
await db.whatsAppMessage.create({
  data: {
    userId: user.id,    // REQUIRED - get from auth or default
    messageFrom: phoneNumber,
    messageTo: lawyerPhoneNumber,  // Get from instance or user
    direction: 'incoming',
    content: text,
    status: 'respondido',
    processedByAI: true,
    aiResponse: responseText,
  },
});
```

### Environment Variables
Create `.env.local` file with:
```bash
DATABASE_URL="file:./db/custom.db"
ZAI_API_KEY="your_key_here"
NEXT_PUBLIC_ZAI_API_KEY="your_key_here"
ZAI_API_URL="https://api.zai.network"
EVOLUTION_API_URL="https://api.evolution-api.com"
EVOLUTION_API_KEY="your_evolution_key_here"
```

## Development Guidelines

### When Adding New Features:
1. Update Prisma schema first (if DB changes needed)
2. Run `bun run db:push` to update database
3. Create API route in `src/app/api/`
4. Create/update UI component in `src/components/`
5. Add navigation in main layout/page
6. Test thoroughly

### When Modifying Existing Code:
1. Read the existing pattern first
2. Follow the same conventions
3. Don't overengineer - keep it simple
4. Update this file if patterns change

### When Debugging:
1. Check browser console for client errors
2. Check server terminal for server errors
3. Check `dev.log` for detailed logs
4. Verify environment variables are set
5. Test API endpoints directly with curl or Postman

## Common Tasks

### Add New API Endpoint:
1. Create file in `src/app/api/feature-name/route.ts`
2. Export `GET`, `POST`, `PUT`, `DELETE` functions
3. Import `db` from `@/lib/db`
4. Add error handling and validation
5. Return proper JSON responses

### Add New UI Page:
1. Create component in `src/components/FeaturePage.tsx`
2. Use existing UI components from `src/components/ui/`
3. Add to navigation in `src/app/page.tsx`
4. Add API route in `src/app/api/feature/`
5. Test responsive design

### Update Database Schema:
1. Edit `prisma/schema.prisma`
2. Run `bun run db:push` (dev) or `bun run db:migrate` (prod)
3. Run `bun run db:generate` to update Prisma client
4. Update TypeScript types if needed

## Why These Guidelines Matter

This project uses **Z.ai** for AI responses, which requires:
- Proper error handling (API failures)
- Context management (user data, documents)
- Structured prompts (system messages)
- Logging (debug AI responses)

The **WhatsApp integration** requires:
- Correct field mappings (Prisma schema)
- Webhook error handling (always return 200)
- Message history tracking
- AI response management

**Keep it simple, keep it working, don't overcomplicate.**
