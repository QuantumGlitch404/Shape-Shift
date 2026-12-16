# Codebase structure

## Main folders

| Path | What is there |
|---|---|
| `apps/web/` | Next.js site, dashboard, API, and Prisma setup |
| `apps/extension/` | Browser popup, service worker, content script, and Vite config |
| `packages/shared-types/` | Data types used by the site and extension |
| `docs/` | Setup, API, deployment, design, and codebase notes |

## Entry points

| Entry | How it is selected |
|---|---|
| Web app | `apps/web/package.json` scripts call Next.js |
| Extension popup | `apps/extension/index.html` mounts `src/popup.tsx` through Vite |
| Extension background worker | Declared as `background.service_worker` in `apps/extension/public/manifest.json` |
| Extension content script | Declared in `content_scripts` in the same manifest |
| Shared types | Imported by the web and extension workspaces through the pnpm workspace package |

The root `build`, `dev`, and `lint` scripts call Turborepo. The repository-root `vercel.json` defines one Vercel service, `web`, rooted at `apps/web`; the Vercel project itself must retain the repository root so it can read the config and workspace files.

## Where to start

- `apps/web/src/app/layout.tsx` wraps the web pages with shared providers and motion settings.
- Pages are in `apps/web/src/app/`; API route handlers are under `apps/web/src/app/api/`.
- `apps/web/src/lib/db.ts` creates the Prisma client.
- `apps/web/src/lib/auth-helper.ts` looks up extension-token hashes.
- `apps/web/src/lib/ai-generator.ts` supplies built-in and optional Anthropic suggestions.
- `apps/extension/index.html` mounts the popup from `apps/extension/src/popup.tsx`.
- `apps/extension/src/background.ts` is the extension service worker.
- `apps/extension/src/content.ts` runs on pages the extension can access.
- `packages/shared-types/src/index.ts` exports shared contracts.
- `apps/web/.env.example` lists the web environment variable names.

## Main boundaries

| Folder | Responsibility |
|---|---|
| `apps/web/src/app/(marketing)/` | Public pages and documentation |
| `apps/web/src/app/(dashboard)/` | Signed-in pages |
| `apps/web/src/app/api/` | HTTP endpoints |
| `apps/web/prisma/` | PostgreSQL schema and migration history |
| `apps/extension/public/` | Extension manifest and static files |
| `docs/codebase/` | Stack, structure, architecture, integration, and testing notes |

The Vercel service root is the `apps/web` workspace, while the Vercel project root is the repository root. Build commands should be run from the repository root with `pnpm --filter web ...` unless Vercel has already changed the working directory to the service root.

## Naming and organization

- Routes and components are organized under the Next.js App Router.
- Route groups use parentheses, such as `(marketing)`, `(auth)`, and `(dashboard)`.
- Most component and library filenames use kebab-case; React component exports use PascalCase.
- The web and extension workspaces use the `@/` alias for their local `src` directory.
- Generated `.next`, `dist`, and dependency directories are build output, not source.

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
