# Booking Platform

An intelligent booking operations platform for artists, managers, agencies, promoters, and venues.

## Quick Start

### Prerequisites

- **Node.js 20+** (see `.nvmrc`)
- **pnpm 9+** (`npm install -g pnpm`)
- **Docker** (for PostgreSQL and Redis)

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/booking-platform.git
cd booking-platform
pnpm install
```

### 2. Set up environment

```bash
cp .env.example .env.local
# Edit .env.local with your values (see comments in the file)
```

### 3. Start infrastructure

```bash
docker-compose up -d
```

### 4. Run database migrations

```bash
pnpm db:migrate
```

### 5. Seed test data (optional)

```bash
pnpm db:seed
```

### 6. Start the dev server

```bash
pnpm dev
```

The app will be running at [http://localhost:3000](http://localhost:3000).

## Setting Up Clerk

1. Create an account at [clerk.com](https://clerk.com)
2. Create a new application
3. Copy your **Publishable Key** and **Secret Key** to `.env.local`
4. Set up a webhook endpoint in the Clerk dashboard:
   - URL: `https://YOUR_DOMAIN/api/webhooks/clerk` (use ngrok for local dev)
   - Events: `user.created`
   - Copy the **Webhook Secret** to `.env.local`

## Project Structure

```
booking-platform/
├── apps/
│   └── web/              # Next.js frontend + API routes
│       ├── app/          # App Router pages and API
│       ├── components/   # React components
│       └── lib/          # Services, utilities, DB client
├── packages/
│   ├── types/            # Shared Zod schemas and TypeScript types
│   ├── ui/               # Shared UI component library
│   ├── config/           # Shared ESLint/TS configs
│   └── ai/               # AI service abstractions (Phase 2+)
├── prisma/               # Database schema, migrations, seed
├── docs/                 # ADRs and internal documentation
└── .github/workflows/    # CI pipeline
```

## Available Commands

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all apps in development mode |
| `pnpm build` | Build all apps for production |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | Type-check all packages |
| `pnpm test` | Run all tests |
| `pnpm db:migrate` | Run Prisma migrations |
| `pnpm db:seed` | Seed the database |
| `pnpm db:studio` | Open Prisma Studio |
| `pnpm format` | Format all files with Prettier |

## Architecture Decisions

See `docs/adr/` for architecture decision records.

## Sprint Progress

- [x] **Sprint 1** — Foundation: auth, orgs, roles, tenant isolation, app shell
- [ ] **Sprint 2** — CRM: artists, venues, contacts, search, activity logging
- [ ] **Sprint 3** — Pipeline: opportunities, outreach, messaging
- [ ] **Sprint 4** — Deals: offers, negotiation, AI drafting
- [ ] **Sprint 5** — Execution: contracts, e-signature, calendar holds
- [ ] **Sprint 6** — Operations: payments, dashboards, hardening

---

## First-Time Git Setup

If you downloaded this as a zip and need to push to GitHub:

```bash
cd booking-platform

# Initialize git
git init
git branch -M main

# Create your repo on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/booking-platform.git

# Initial commit
git add .
git commit -m "feat: initial scaffold — Sprint 1 foundation"

# Push
git push -u origin main
```

Then enable branch protection on `main`:
1. Go to Settings → Branches → Add rule
2. Branch name pattern: `main`
3. Check: **Require a pull request before merging**
4. Check: **Require status checks to pass before merging**
5. Select the CI checks once they've run at least once
