# Integrations

## Integration inventory

| System | Type | Purpose | Authentication | Criticality | Evidence |
|---|---|---|---|---|---|
| Clerk | Identity service | Sign-in and account identity | Publishable and secret environment keys | Required in full mode; optional in explicit demo mode | `apps/web/src/proxy.ts`, `apps/web/src/app/(dashboard)/layout.tsx` |
| PostgreSQL | Relational database | Stores tokens, scans, transformations, and rules | `DATABASE_URL`; `DIRECT_URL` optional | Required in full mode; optional in explicit demo mode | `apps/web/prisma/schema.prisma`, `apps/web/prisma.config.ts`, `apps/web/scripts/build.mjs` |
| Browser local storage | Browser storage | Saves demo CSS rules in the current browser | Same-origin browser storage | Used only when demo mode is explicitly selected | `apps/web/src/components/demo/demo-dashboard.tsx` |
| Chrome extension APIs | Browser platform | Tabs, storage, messages, scripts, and page access | Browser extension permissions | Available in full mode | `apps/extension/public/manifest.json` |
| Anthropic | External HTTP API | Optional design suggestions | `ANTHROPIC_API_KEY` | Low; built-in fallback exists | `apps/web/src/lib/ai-generator.ts` |
| Vercel | Hosting platform | Routes public traffic to the `web` Next.js service | Project environment settings | High for production hosting | `vercel.json`, `apps/web/package.json`, deployment guide |

## Data stores

| Store | Role | Access layer | Key risk |
|---|---|---|---|
| PostgreSQL | Account-owned tokens, scans, transformations, and rules | Prisma Client in `apps/web/src/lib/db.ts` | Production/Preview environments must use separate databases |
| Chrome local storage | Token hash, backend origin, and cached rules | Extension popup and service worker | A local token hash remains until the user disconnects or replaces it |
| Legacy SQLite file | Tracked historical artifact; not active app storage | No active application access | It is not migrated and is not a production backup |

## Secrets and configuration

- Clerk and database credentials come from environment variables, not source constants.
- Demo rules stay in the current browser and are not uploaded.
- `apps/web/.env.example` contains placeholders only.
- The extension receives a token hash; the database stores the hash rather than the raw token.
- No automatic secret rotation service is configured. Creating a replacement token rotates the account's stored token hash.

## Reliability and observability

- Anthropic requests have a built-in options fallback when the external service is missing or fails.
- The app has no explicit timeout or general network retry policy for Anthropic requests.
- Prisma/route failures are logged with `console.error`; there is no metrics or distributed tracing configuration in this repository.
- Vercel build execution applies migrations before compiling Next.js. Preview should use a separate database branch from Production.

## Evidence

- `apps/web/src/proxy.ts`
- `apps/web/src/app/layout.tsx`
- `apps/web/next.config.mjs`
- `apps/web/src/app/api/demo-disabled/[[...path]]/route.ts`
- `apps/web/prisma/schema.prisma`
- `apps/web/prisma.config.ts`
- `apps/web/src/lib/auth-helper.ts`
- `apps/web/src/lib/ai-generator.ts`
- `apps/web/src/app/api/scans/[scanId]/route.ts`
- `apps/web/src/app/api/transformations/client-sync/route.ts`
- `apps/extension/public/manifest.json`
- `apps/extension/src/background.ts`
- `apps/web/.env.example`
- `apps/web/package.json`
