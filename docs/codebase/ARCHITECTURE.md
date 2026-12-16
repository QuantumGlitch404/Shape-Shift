# Architecture

Shape Shift is a pnpm monorepo. The website, browser extension, and shared types are kept in separate workspaces.

## How a saved rule reaches a page

```text
Dashboard -> Clerk session -> API route -> Prisma -> PostgreSQL
Extension popup -> Chrome storage -> service worker -> API
Content script -> cached rules -> CSS on the open page
```

1. Clerk identifies the signed-in dashboard user.
2. API routes save scans and rules with the account that owns them.
3. The extension stores a hash of its connection token and sends it with sync requests.
4. The API resolves that token to an account and returns only that account's rules for the requested domain.
5. The content script applies those rules in the browser.

## Code responsibilities

| Area | Responsibility |
|---|---|
| `apps/web/src/app/` | Public pages, dashboard pages, and API routes |
| `apps/web/src/lib/` | Database client, token lookup, and suggestions |
| `apps/web/prisma/` | PostgreSQL schema and migrations |
| `apps/extension/src/popup.tsx` | Extension popup |
| `apps/extension/src/background.ts` | Browser messages, tabs, storage, and API requests |
| `apps/extension/src/content.ts` | Page scanning, selection overlay, and CSS application |
| `packages/shared-types/` | Types shared by the website and extension |

## Hosting note

The dashboard polls the scan API while a scan is active. The API reads progress and selected IDs from PostgreSQL, so separate Vercel function instances can see the same state.

## Evidence

- `apps/web/src/app/api/scans/`
- `apps/web/src/app/api/transformations/`
- `apps/web/src/lib/auth-helper.ts`
- `apps/web/src/lib/db.ts`
- `apps/web/prisma/schema.prisma`
- `apps/extension/src/background.ts`
- `apps/extension/src/content.ts`
- `packages/shared-types/src/index.ts`
