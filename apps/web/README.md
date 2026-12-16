# Shape Shift web app

This workspace contains the Next.js website, sign-in pages, dashboard, and server API. Full mode uses Clerk and PostgreSQL; set `SHAPESHIFT_DATABASE_MODE=demo` only to explicitly use the browser-local demo. The browser extension is built separately from `apps/extension`.

## Local setup

From the repository root:

```powershell
pnpm install
```

Create a local environment file and replace its placeholder Clerk keys and PostgreSQL URL with real values:

```powershell
Copy-Item apps/web/.env.example apps/web/.env.local
```

Then start the full app:

```powershell
pnpm --filter web dev
```

For the local-only demo, set `SHAPESHIFT_DATABASE_MODE=demo` in `.env.local`. Rules are stored in that browser; sign-in, cloud sync, extension scans, and server API actions are disabled.

To validate the Prisma schema and apply pending migrations:

```powershell
pnpm --filter web exec prisma validate
pnpm --filter web exec prisma migrate deploy
```

The local address is `http://localhost:3000`. Never commit `.env` or paste a real secret into a support request.

## Build behavior

The workspace build script is:

```text
node scripts/build.mjs
```

By default this generates Prisma Client, applies pending migrations, and builds the full app. It requires a valid PostgreSQL `DATABASE_URL` and Clerk keys. Set `SHAPESHIFT_DATABASE_MODE=demo` only to skip migrations and build the local-only demo. The Vercel service root is `apps/web` in the repository-root `vercel.json`; keep the Vercel project root at the repository root.

To run only the Next.js compiler without applying migrations:

```powershell
pnpm --filter web exec next build
```

For a Vercel release, follow [the deployment guide](../../docs/DEPLOYMENT_VERCEL.md). Use a separate PostgreSQL database or provider branch for Preview deployments.

## Main routes

- Public pages: `/`, `/pricing`, `/gallery`, `/docs`, `/api`, `/about`, `/contact`, and `/privacy`.
- Account pages: `/sign-in` and `/sign-up`.
- Dashboard pages: `/dashboard`, `/transformations`, `/transformations/new`, `/transformations/configure`, `/site-rules`, `/analytics`, and `/settings`.
- API handlers live in `src/app/api/`. Their request contracts and authentication requirements are in [the API reference](../../docs/API_REFERENCE.md).

## Extension connection

The extension sends requests through its service worker to the same web origin that sent the `START_SCAN` message. The deployed origin must be listed under `externally_connectable.matches` in `apps/extension/public/manifest.json`; rebuild and reload the extension after changing that list.

See the [system design](../../docs/SYSTEM_DESIGN.md) for the scan and rule flows, and [the root README](../../README.md) for the full local setup.
