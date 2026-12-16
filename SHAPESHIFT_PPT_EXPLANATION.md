# Shape Shift: project overview

## What it does

Shape Shift is a website and browser extension. It lets people choose parts of a website and save visual changes for their own browser.

The original site is not changed. The extension applies the saved CSS when the user visits that site.

## The three main parts

| Part | Role |
|---|---|
| Website | Sign-in, scans, saved rules, and account settings |
| Browser extension | Selects page elements and applies saved styles |
| PostgreSQL database | Stores accounts' tokens, scans, and rules |

The website uses Next.js and Clerk. Prisma connects it to PostgreSQL. Neon is the setup described for hosting.

## How a change is saved

1. The user signs in and connects the extension with a one-time token.
2. The user starts a scan and selects page elements in a new browser tab.
3. The dashboard offers changes for those elements.
4. The user chooses what to save.
5. The extension fetches the rules for that account and website, then applies them in the browser.

The database keeps a hash of the connection token. The extension stores that hash and a local copy of rules in Chrome storage.

## Main features

- Hide or restyle selected page elements.
- Add custom CSS for a specific site.
- Pause and resume saved rules.
- View saved rules and basic account activity.
- Use built-in suggestions, or optionally configure Anthropic for generated suggestions.

## Hosting

Import the repository root into Vercel. The root `vercel.json` routes public traffic to the `web` Next.js service in `apps/web`; the Chrome extension is built and distributed separately. The default browser-local demo needs no database or Clerk keys. Account-backed mode is optional and uses Clerk with Neon PostgreSQL.

During a scan, the dashboard checks PostgreSQL for progress and selected elements. The state is stored in the database, so separate Vercel function instances can read it.

The default web deployment runs in browser-local demo mode and does not apply migrations. Account-backed deployments opt in with `SHAPESHIFT_DATABASE_MODE=enabled` and need PostgreSQL and Clerk configuration. The legacy SQLite file is not imported.

For the exact environment-variable list, Clerk domain setup, extension origin, deployment checks, and recovery steps, see [the Vercel deployment guide](./docs/DEPLOYMENT_VERCEL.md). The route payloads are listed in [the API reference](./docs/API_REFERENCE.md).

## Current limits

- Hosting accounts and production credentials still need to be supplied by the project owner.
- The repository has no automated test suite or CI workflow.
- The deployment guide's live Neon and Clerk steps must be checked in the owner's Vercel and provider accounts.

## Evidence

- `apps/web/src/app/(dashboard)/`
- `apps/web/src/app/api/`
- `apps/web/prisma/schema.prisma`
- `apps/extension/src/background.ts`
- `apps/extension/src/content.ts`
- `apps/extension/src/popup.tsx`
- `packages/shared-types/src/index.ts`
- `apps/web/package.json`
- `apps/web/prisma.config.ts`
- `docs/DEPLOYMENT_VERCEL.md`
