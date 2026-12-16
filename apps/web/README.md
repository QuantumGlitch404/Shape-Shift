# Shape Shift web app

This workspace contains the Next.js website, sign-in pages, dashboard, and server API. The browser extension is built separately from `apps/extension`.

## Local setup

From the repository root:

```powershell
pnpm install
Copy-Item apps/web/.env.example apps/web/.env
```

Edit `apps/web/.env` and set:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from your Clerk application.
- `DATABASE_URL` to a pooled PostgreSQL connection.
- `DIRECT_URL` optionally to a direct PostgreSQL connection for migrations. If omitted, migrations use `DATABASE_URL`.
- `ANTHROPIC_API_KEY` only if you want to enable external suggestions.

Apply the current PostgreSQL migrations, then start the web app:

```powershell
pnpm --filter web exec prisma validate
pnpm --filter web exec prisma migrate deploy
pnpm --filter web dev
```

The local address is `http://localhost:3000`. Never commit `.env` or paste a real secret into a support request.

## Build behavior

The workspace build script is:

```text
prisma generate && prisma migrate deploy && next build
```

This is the build command for the `web` Vercel service, whose service root is `apps/web` in the repository-root `vercel.json`. Keep the Vercel project root at the repository root so it reads that configuration. The build requires `DATABASE_URL` and a reachable database. `DIRECT_URL` is optional; when set, it is preferred for migrations, otherwise migrations use `DATABASE_URL`. `prisma migrate deploy` applies checked-in migrations; it does not create a database or import the legacy SQLite file.

To run only the Next.js compiler without applying migrations:

```powershell
pnpm --filter web exec next build
```

For a Vercel release, follow [the deployment guide](../../docs/DEPLOYMENT_VERCEL.md). Use a separate Neon branch for Preview deployments.

## Main routes

- Public pages: `/`, `/pricing`, `/gallery`, `/docs`, `/api`, `/about`, `/contact`, and `/privacy`.
- Account pages: `/sign-in` and `/sign-up`.
- Dashboard pages: `/dashboard`, `/transformations`, `/transformations/new`, `/transformations/configure`, `/site-rules`, `/analytics`, and `/settings`.
- API handlers live in `src/app/api/`. Their request contracts and authentication requirements are in [the API reference](../../docs/API_REFERENCE.md).

## Extension connection

The extension sends requests through its service worker to the same web origin that sent the `START_SCAN` message. The deployed origin must be listed under `externally_connectable.matches` in `apps/extension/public/manifest.json`; rebuild and reload the extension after changing that list.

See the [system design](../../docs/SYSTEM_DESIGN.md) for the scan and rule flows, and [the root README](../../README.md) for the full local setup.
