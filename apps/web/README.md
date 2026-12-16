# Shape Shift web app

This workspace contains the Next.js website, sign-in pages, dashboard, and server API. Without `SHAPESHIFT_DATABASE_MODE=enabled`, it runs a browser-local demo; the browser extension is built separately from `apps/extension`.

## Local setup

From the repository root:

```powershell
pnpm install
```

To run the default browser-local demo, start the app without an environment file:

```powershell
pnpm --filter web dev
```

Rules are stored in the browser's local storage. Sign-in, cloud sync, extension scans, and server API actions are not available in this mode.

For account-backed mode, copy the example environment file and set `SHAPESHIFT_DATABASE_MODE=enabled`, Clerk keys, and a PostgreSQL `DATABASE_URL`. `DIRECT_URL` is optional and recommended for migrations. Then apply the migrations:

```powershell
Copy-Item apps/web/.env.example apps/web/.env
pnpm --filter web exec prisma validate
pnpm --filter web exec prisma migrate deploy
pnpm --filter web dev
```

The local address is `http://localhost:3000`. Never commit `.env` or paste a real secret into a support request.

## Build behavior

The workspace build script is:

```text
node scripts/build.mjs
```

By default this generates Prisma Client and builds the browser-local demo without a database. Set `SHAPESHIFT_DATABASE_MODE=enabled` to run migrations before the Next.js build. The Vercel service root is `apps/web` in the repository-root `vercel.json`; keep the Vercel project root at the repository root.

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
