# Web app

This folder contains the Next.js website, sign-in pages, dashboard, and API routes.

## Local setup

From the repository root, install the workspace packages:

```powershell
pnpm install
```

Copy `.env.example` to `.env` in this folder. Fill in the Clerk keys and PostgreSQL connection strings. `DATABASE_URL` should use the pooled Neon URL; `DIRECT_URL` should use the direct URL. The optional `ANTHROPIC_API_KEY` enables external suggestions.

Apply database migrations and start the app:

```powershell
pnpm --filter web exec prisma migrate deploy
pnpm --filter web dev
```

The site runs at `http://localhost:3000`.

## Vercel

Import the repository, set the project root to `apps/web`, then add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `DATABASE_URL`, and `DIRECT_URL` in Vercel's project settings. The build command in this workspace runs Prisma migrations before building the Next.js app. Keep preview and production databases separate.

The extension only accepts messages from origins listed in `apps/extension/public/manifest.json`. Add the deployed site origin there before using scans with the published site.

See the [root README](../../README.md) for setup and the [system design](../../docs/SYSTEM_DESIGN.md) for current deployment limits.
