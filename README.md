# ATHAR (أثر)

ATHAR is an Arabic RTL missing-person report management platform for Yemen. It supports public browsing of approved reports, private reporter workflows, authority review and matching, and administrator account management.

**Live demo:** https://mad-prime-genre--semi22gmil.replit.app

## Applications

- `frontend/` — React + TypeScript + Vite.
- `backend/` — NestJS + TypeScript + Prisma + PostgreSQL.
- `lib/api-spec/openapi.yaml` — REST API contract used to generate typed client hooks.

## Requirements

- Node.js 24 and pnpm 10.
- PostgreSQL connection from Replit, exposed as `DATABASE_URL` (or a PostgreSQL connection string for local development).
- `JWT_SECRET` with at least 24 characters, or Replit's `SESSION_SECRET` fallback.
- Replit App Storage for persistent report photos; it is provisioned for this workspace.

Use Replit Secrets for secrets and the managed database for `DATABASE_URL`. `.env.example` contains placeholders and demo-only seed defaults, not production secrets. Never commit a real database URL or secret.

## Run on Replit

Start the **API Server** and **ATHAR أثر** workflows for development. The API runs with NestJS on its assigned port; Vite proxies `/api` requests to it. In production, the single ATHAR web service runs NestJS, serves the built React app, and handles `/api` on the same origin.

For local development, set `DATABASE_URL` and `SESSION_SECRET` in your environment, then run each command in a separate terminal:

```sh
pnpm install
pnpm --filter @workspace/athar-backend run dev
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/athar-frontend run dev
```

The backend development command generates Prisma Client, applies committed migrations, builds the frontend for the combined production server, then starts NestJS. The Vite development server proxies `/api` to the backend.

## Production build and start

The Replit production service builds both applications and starts only the NestJS server. Nest serves the static React build and all `/api` endpoints from the same origin. The service listens on the `PORT` provided by Replit and binds to `0.0.0.0`.

```sh
pnpm --filter @workspace/athar-backend run build
pnpm --dir backend run start
```

`start` runs `prisma migrate deploy` before serving requests. Migrations are idempotent. Demo data is seeded at startup only when `SEED_DEMO_DATA=true` (enabled in the Replit production service for the course demonstration; the seed is idempotent). Remove that variable, and change the demo passwords, before any real deployment.

## Database and demo seed

The repository includes `backend/prisma/schema.prisma` and migrations under `backend/prisma/migrations/`.

```sh
pnpm --filter @workspace/athar-backend exec prisma generate
pnpm --filter @workspace/athar-backend exec prisma migrate deploy
pnpm --filter @workspace/athar-backend run db:seed
```

The seed creates fictional accounts and reports only. It includes a missing/found pair with an explainable match score, a pending case, a rejected case, a closed case, one sighting, a message, and notifications. Default local demo login details:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin.demo@athar.local` | `AtharDemo2026!` |
| Authority | `authority.demo@athar.local` | `AtharDemo2026!` |
| Reporter | `reporter.one@athar.local` | `AtharDemo2026!` |
| Reporter | `reporter.two@athar.local` | `AtharDemo2026!` |

Set `DEMO_PASSWORD` or the role-specific variables in `.env.example` before seeding to use different passwords. All seed records and accounts are explicitly fictional. The seed is idempotent. Change demo passwords and configure production secrets before any real deployment. Do not use the demo accounts for real reports.

## Tests and checks

```sh
pnpm --filter @workspace/athar-frontend run typecheck
pnpm --filter @workspace/athar-backend run typecheck
pnpm --filter @workspace/athar-backend run build
```

The GitHub Actions workflow runs frontend and backend checks/builds on pushes and pull requests to `dev` and `production`.

## API reference

The contract is `lib/api-spec/openapi.yaml`. Regenerate the React query client and Zod types after contract changes:

```sh
pnpm --filter @workspace/api-spec run codegen
```

API groups are `/api/auth`, `/api/users`, `/api/public/reports`, `/api/reports`, `/api/matches`, `/api/notifications`, `/api/dashboard`, `/api/storage`, and `/api/healthz`.

## Scope and data protection

Public report endpoints exclude reporter PII. Reports and users are soft-archived rather than deleted. Admins manage accounts but cannot approve or change report statuses. Smart matches are suggestions only and never close reports automatically. Maps use OpenStreetMap; people can still enter an address if map tiles do not load.

SMS OTP, face recognition, AI image matching, voice search, live GPS, WebSockets, third-party messaging, email notifications, PDF/Excel export, and audit-log export are not part of this MVP.
