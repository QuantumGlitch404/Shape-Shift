# Codebase structure

## Main folders

| Path | What is there |
|---|---|
| `apps/web/` | Next.js site, dashboard, API, and Prisma setup |
| `apps/extension/` | Browser popup, service worker, content script, and Vite config |
| `packages/shared-types/` | Data types used by the site and extension |
| `docs/` | Setup, design, and codebase notes |

## Where to start

- `apps/web/src/app/layout.tsx` wraps the web pages with shared providers and motion settings.
- Pages are in `apps/web/src/app/`; API route handlers are under `apps/web/src/app/api/`.
- `apps/web/src/lib/db.ts` creates the Prisma client.
- `apps/extension/index.html` mounts the popup from `apps/extension/src/popup.tsx`.
- `apps/extension/src/background.ts` is the extension service worker.
- `apps/extension/src/content.ts` runs on pages the extension can access.
- `packages/shared-types/src/index.ts` exports shared contracts.

## Main boundaries

| Folder | Responsibility |
|---|---|
| `apps/web/src/app/(marketing)/` | Public pages and documentation |
| `apps/web/src/app/(dashboard)/` | Signed-in pages |
| `apps/web/src/app/api/` | HTTP endpoints |
| `apps/web/prisma/` | PostgreSQL schema and migration history |
| `apps/extension/public/` | Extension manifest and static files |

## Evidence

- `pnpm-workspace.yaml`
- `turbo.json`
- `apps/web/src/app/layout.tsx`
- `apps/web/src/app/(marketing)/`
- `apps/web/src/app/(dashboard)/`
- `apps/web/src/app/api/`
- `apps/web/prisma/`
- `apps/extension/vite.config.ts`
- `apps/extension/src/`
- `packages/shared-types/src/index.ts`
