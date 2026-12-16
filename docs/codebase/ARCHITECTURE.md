# Architecture

Shape Shift is a pnpm monorepo with three workspaces: the Next.js web app, the Chromium extension, and shared TypeScript contracts. It uses API route handlers and Prisma rather than a separate backend service.

## Architectural style

The design is a small monolith for the website and API, paired with a browser extension client. Next.js route handlers own HTTP boundaries; the shared Prisma client owns database access; the extension communicates through Chrome messages and HTTP. There is no separate queue, service mesh, or backend deployment in this repository.

The main constraints are account-scoped data, Chrome's extension permissions and worker lifecycle, and Vercel's stateless function instances.

## Request and data flow

```text
Dashboard -> Clerk session -> Next.js API route -> Prisma -> PostgreSQL
Extension popup -> Chrome local storage -> service worker -> same-origin API
Content script -> cached/fresh rules -> CSS in the current page
```

The website does not directly edit the target site's server response. The extension changes the page in the user's browser.

### Saving rules

1. Clerk supplies the dashboard user's account ID.
2. The API stores a transformation under the account ID and hostname.
3. Each saved rule belongs to that transformation.
4. The extension sends its token hash to the sync route.
5. The route resolves the hash to an account and queries only that account's rule for the requested hostname.
6. The content script applies the CSS and caches the result in Chrome storage.

### Scanning

The dashboard creates a scan record. The extension opens the target page and the content script reports detected components and user selections. PostgreSQL stores the scan status, component data, and selected IDs. The dashboard reads that record about every 1.5 seconds while the scan is active.

The scan API is intentionally database-backed: Vercel can route consecutive requests to different function instances. The extension's mapping between scan IDs and browser tabs is held in its service worker memory.

## Code responsibilities

| Area | Responsibility |
|---|---|
| `apps/web/src/app/(marketing)/` | Public product pages |
| `apps/web/src/app/(auth)/` | Sign-in and sign-up pages |
| `apps/web/src/app/(dashboard)/` | Signed-in dashboard pages |
| `apps/web/src/app/api/` | JSON API route handlers |
| `apps/web/src/lib/db.ts` | Prisma Client instance |
| `apps/web/src/lib/auth-helper.ts` | Extension token-hash lookup |
| `apps/web/src/lib/ai-generator.ts` | Built-in and optional external suggestions |
| `apps/web/prisma/` | PostgreSQL schema and migrations |
| `apps/extension/src/popup.tsx` | Connection and current-site controls |
| `apps/extension/src/background.ts` | Messages, scan tabs, storage, and API requests |
| `apps/extension/src/content.ts` | Element detection, selection, and style application |
| `packages/shared-types/` | Types shared by the workspaces |

## Runtime boundaries

- Clerk session checks are used for account dashboard actions.
- Extension actions send a bearer token hash.
- Queries for scans, transformations, and rules are scoped to the resolved account.
- PostgreSQL is the shared source of scan and transformation state.
- The extension cache is local to one Chrome profile and is refreshed from the server.

## Reused patterns

| Pattern | Where | Why it is used |
|---|---|---|
| Prisma client module | `apps/web/src/lib/db.ts` | Reuses the client instance during local development reloads |
| Account-scoped query | Scan, transformation, and site-rule routes | Prevents a record ID alone from selecting another account's data |
| Adapter/message relay | Extension service worker | Keeps page scripts from making cross-origin website requests directly |
| Database-backed polling | Scan dashboard and scan routes | Lets separate Vercel function instances observe the same scan state |

## Known architectural risks

- The extension keeps active scan-to-tab mappings in service-worker memory.
- The extension has broad host access to scan pages and apply styles.
- Polling increases database reads while scan screens remain open.
- The shared-types package still exports names for realtime events even though the active flow polls the database.

## Evidence

- `apps/web/src/app/api/scans/`
- `apps/web/src/app/api/transformations/`
- `apps/web/src/app/api/site-rules/route.ts`
- `apps/web/src/lib/auth-helper.ts`
- `apps/web/src/lib/db.ts`
- `apps/web/prisma/schema.prisma`
- `apps/extension/src/background.ts`
- `apps/extension/src/content.ts`
- `packages/shared-types/src/index.ts`
