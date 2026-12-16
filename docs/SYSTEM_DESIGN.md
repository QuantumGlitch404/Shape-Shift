# System design

Shape Shift has a website, a Chromium extension, and a shared TypeScript package. The website stores account rules in PostgreSQL. The extension selects page elements and applies the saved styles in the user's browser.

## Main parts

```mermaid
flowchart LR
  person[User] --> web[Next.js website]
  web --> clerk[Clerk sign-in]
  web --> api[API routes]
  api --> prisma[Prisma]
  prisma --> db[(PostgreSQL / Neon)]
  popup[Extension popup] --> worker[Service worker]
  web <-->|Chrome messages| worker
  worker --> api
  worker --> content[Content script]
  content --> page[Open website tab]
  types[Shared TypeScript types] -.-> web
  types -.-> content
```

The website handles sign-in and saved rules. The extension handles page selection, local caching, and applying CSS. It does not change the original website for other visitors.

## Saving and applying a rule

1. A signed-in user chooses a website element in the extension.
2. The dashboard sends the selected component and saved changes to the API.
3. The API checks the user's session and stores the rule with that account and domain.
4. The extension uses its connection token to request rules for the current domain.
5. The content script applies the enabled CSS rules to that browser tab.

The database stores a hash of the connection token, not the original token. The extension keeps its hash and cached rules in Chrome local storage.

## Scan updates

The scan API checks that a session or extension token belongs to the account that created the scan. Selected component IDs are stored in PostgreSQL. While a scan is open, the dashboard checks the scan record for status and selection changes; it does not depend on process-local state.

## Hosting and database

The Prisma schema uses PostgreSQL. Neon is the documented hosted option: use its pooled connection string for `DATABASE_URL` and its direct connection string for `DIRECT_URL`. The web build generates Prisma Client, applies migrations, and builds Next.js.

For Vercel, use `apps/web` as the project root and configure Clerk and database variables before deployment. See the [root README](../README.md) for the full list.

## Evidence

- `apps/web/prisma/schema.prisma`
- `apps/web/prisma.config.ts`
- `apps/web/src/app/api/scans/`
- `apps/web/src/app/api/transformations/`
- `apps/web/src/lib/auth-helper.ts`
- `apps/web/src/lib/sse.ts`
- `apps/extension/public/manifest.json`
- `apps/extension/src/background.ts`
- `apps/extension/src/content.ts`
- `packages/shared-types/src/index.ts`
