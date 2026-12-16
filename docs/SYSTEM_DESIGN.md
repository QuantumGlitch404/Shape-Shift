# System design

Shape Shift has three parts: a Next.js website, a Chromium extension, and a shared TypeScript package. The default browser-local demo stores rules in local storage and does not use account or database services. Account-backed deployments use Clerk and PostgreSQL; the extension scanner uses that server API.

The original site is not modified on its server. These changes affect only the browser with the extension installed.

## Browser-local demo mode

The build defaults to browser-local demo mode unless `SHAPESHIFT_DATABASE_MODE=enabled` is set. The demo dashboard stores CSS rules in the current browser's local storage. It has no login, cloud sync, extension scans, or database writes. Server API routes return HTTP 503 instead of trying to access PostgreSQL. Account-backed mode opts into the existing Clerk and PostgreSQL flows.

## System map

```mermaid
flowchart LR
  person[Person] --> web[Next.js website]
  web -->|account-backed mode| clerk[Clerk authentication]
  web --> routes[Next.js API routes]
  routes --> prisma[Prisma Client]
  prisma --> postgres[(PostgreSQL / Neon)]
  web <-->|account-backed mode| worker[Chrome service worker]
  worker -->|HTTP requests with token hash| routes
  web -->|demo mode| storage[Browser local storage]
  worker --> content[Content script]
  content --> page[Open website tab]
  shared[Shared TypeScript contracts] -.-> web
  shared -.-> content
  ai[Anthropic, optional] -.->|requested suggestions| routes
```

## Responsibilities

### Website

- Clerk provides the signed-in user identity.
- Public pages explain the product and account pages handle sign-in.
- Dashboard pages create scans, show scan progress, edit transformations, and manage custom CSS rules.
- API routes check either the Clerk session or the extension token, depending on the operation.
- Prisma reads and writes PostgreSQL records.

### Browser extension

- The popup stores the token hash and cached site rules in Chrome local storage.
- The service worker opens scan tabs, relays extension messages, and makes same-origin API requests.
- The content script detects page elements, displays the selection overlay, and inserts a style element for saved rules.
- The manifest grants host access to pages so the extension can scan them and apply rules. This is a broad permission and should be clearly explained to users.

### Shared package

`packages/shared-types` contains the component and transformation types used by the web app and extension. It is not a runtime service.

## Scan lifecycle

```mermaid
sequenceDiagram
  actor User
  participant Dashboard
  participant API
  participant DB as PostgreSQL
  participant Worker as Extension service worker
  participant Page as Content script

  User->>Dashboard: Enter URL and extension ID
  Dashboard->>API: POST /api/scans
  API->>DB: Create PENDING scan owned by user
  API-->>Dashboard: Return scan ID
  Dashboard->>Worker: START_SCAN with scan ID and URL
  Worker->>Page: Open target in a new tab
  Page->>API: Upload discovered components
  API->>DB: Save components and mark scan COMPLETED
  User->>Page: Select or deselect elements
  Page->>API: POST selection changes
  API->>DB: Upsert or delete ScanSelection rows
  Dashboard->>API: GET scan about every 1.5 seconds
  API->>DB: Read status, components, and selections
  User->>Dashboard: Confirm selected elements
  Dashboard->>API: POST /confirm
  API->>DB: Mark scan CONFIRMED
```

The browser dashboard and Vercel functions do not share process memory. Scan status, component data, and selected component IDs are stored in PostgreSQL so each request can read the same state. The dashboard polls while a scan is active; it does not use Server-Sent Events.

The extension service worker does keep the mapping between a scan ID and its tabs in memory. If Chrome stops the worker during an active scan, that mapping can be lost; the user may need to start the scan again.

## Saved-rule lifecycle

1. A signed-in user chooses a domain and saves one or more transformation rules.
2. The API stores a `Transformation` for the user and domain, with its `Rule` records.
3. When a matching page opens, the content script applies the local cached rules immediately.
4. The content script asks the service worker to call `/api/transformations/client-sync` for a fresh version.
5. The API checks the extension token hash and returns only the current account's rules for that domain.
6. The extension refreshes its local cache and applies the server version.

The `Transformation` uniqueness rule is `(userId, domain)`. Each rule belongs to one transformation; deleting a transformation cascades to its rules.

## Data model

| Model | Purpose |
| --- | --- |
| `Token` | One connection-token hash per account |
| `Scan` | Target URL, domain, account owner, status, and serialized component results |
| `ScanSelection` | Selected component IDs for a scan |
| `Transformation` | Enabled state for one account and domain |
| `Rule` | CSS or visual operation attached to a transformation |

`Scan.userId` is optional in the schema to allow older records, but API access is filtered by the authenticated account. A scan's components are stored as JSON text and decoded by the scan read route.

## Authentication boundaries

- Dashboard routes use Clerk session authentication.
- Extension routes receive a SHA-256 token hash in the `Authorization: Bearer ...` header.
- The server stores the token hash, not the original token.
- Routes that accept both forms compare the resolved account IDs when both credentials are present.
- Data lookups include the owning user ID; an ID alone is not sufficient authorization.

The API is an internal application API, not a versioned public service. See [the API reference](./API_REFERENCE.md) for each route.

## Database and Vercel

The Prisma datasource is PostgreSQL. Neon is the hosted example:

- `DATABASE_URL` is the pooled connection used by the app.
- `DIRECT_URL` is the optional direct connection preferred by Prisma migrations. When it is unset, migrations use `DATABASE_URL`.

The web build runs `prisma generate` and `next build` in demo mode and skips migrations. Set `SHAPESHIFT_DATABASE_MODE=enabled` to opt into database mode, which also runs `prisma migrate deploy` and requires a valid, reachable PostgreSQL `DATABASE_URL`; migrations prefer `DIRECT_URL` but fall back to `DATABASE_URL`. Preview deployments should use a separate Neon branch so preview migrations and test data cannot affect production.

The legacy SQLite file at `apps/web/dev.db` is not read by the application and is not imported by the PostgreSQL migrations.

## Failure handling

- Invalid or missing input is returned as a JSON error with a client status such as 400.
- Missing credentials return 401; cross-account access is rejected.
- Server-side errors are logged and returned as generic messages rather than stack traces.
- If optional Anthropic suggestions fail, the app falls back to built-in options.
- If the database cannot be reached, database-backed pages and APIs cannot load; check Vercel function logs and the database URL settings.

## Evidence

- `apps/web/src/app/api/scans/`
- `apps/web/src/app/api/transformations/`
- `apps/web/src/app/api/site-rules/route.ts`
- `apps/web/src/lib/auth-helper.ts`
- `apps/web/src/lib/db.ts`
- `apps/web/prisma/schema.prisma`
- `apps/web/prisma.config.ts`
- `apps/extension/public/manifest.json`
- `apps/extension/src/background.ts`
- `apps/extension/src/content.ts`
- `packages/shared-types/src/index.ts`
