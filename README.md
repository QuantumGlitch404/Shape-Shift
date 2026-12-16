# Shape Shift

Shape Shift is a website and Chromium extension for changing how a website looks in your own browser. Pick an element, choose a visual change, and save it for that site. The extension applies your rules when you visit the site again; it does not change the page for other people.

The project is still a prototype. By default, the website runs in a browser-local demo mode and does not need a database or account provider. Database-backed accounts and extension scans require the optional production setup described below.

## What is in the repository

| Path | Purpose |
| --- | --- |
| `apps/web` | Next.js website, sign-in pages, dashboard, API, and Prisma schema |
| `apps/extension` | Chromium popup, service worker, scanner, and style application |
| `packages/shared-types` | Types shared by the website and extension |
| `docs` | Deployment, API, system design, and codebase notes |

The repository is a pnpm workspace managed with Turborepo. The website uses Next.js; its optional account-backed mode uses Clerk, Prisma, and PostgreSQL. Neon is the documented hosted PostgreSQL option. The extension uses Chrome Manifest V3.

## Requirements

- Node.js supported by the installed Next.js and Prisma versions. This repository does not pin a Node.js release.
- pnpm 9.1.1 (the version recorded in the root `package.json`).
- No external account or database service is needed for the browser-local demo.
- A Clerk application and PostgreSQL database are needed only for account-backed mode.
- A Chromium browser for loading and testing the extension.
- An Anthropic API key only if you want to use external suggestions. Built-in suggestions work without it.

## Run the project locally

Run these commands from the repository root.

1. Install the workspace dependencies:

   ```powershell
   pnpm install
   ```

2. Start the website without setting up external services:

   ```powershell
   pnpm --filter web dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Without `SHAPESHIFT_DATABASE_MODE=enabled`, the site uses browser-local demo mode. Rules you add are saved only in that browser.

3. To enable account-backed mode, copy `apps/web/.env.example` to `apps/web/.env`, set `SHAPESHIFT_DATABASE_MODE=enabled`, and provide real Clerk keys and a PostgreSQL `DATABASE_URL`. `DIRECT_URL` is optional but recommended for migrations. Never commit `.env` or paste real keys into an issue.

4. In account-backed mode, check the Prisma schema and apply migrations:

   ```powershell
   pnpm --filter web exec prisma validate
   pnpm --filter web exec prisma migrate deploy
   ```

   The migrations target PostgreSQL. They do not import data from the legacy SQLite file.

5. Build the extension:

   ```powershell
   pnpm --filter extension build
   ```

6. Load the extension in Chrome or another Chromium browser:

   - Open `chrome://extensions`.
   - Turn on **Developer mode**.
   - Select **Load unpacked**.
   - Choose `apps/extension/dist`.
   - Copy the extension ID shown by the browser.

The web build runs `prisma generate` and `next build` in demo mode, skipping database migrations. Set `SHAPESHIFT_DATABASE_MODE=enabled` to opt into database-backed mode; then the build also applies migrations and requires a reachable PostgreSQL database. The extension build does not need database credentials.

## Connect and use the extension

1. In account-backed mode, sign in to the website and open **Settings**.
2. Create a connection token. The full token is shown once; copy it before closing the message.
3. Open the extension popup, paste the token, and select **Connect extension**.
4. In the dashboard, open **Scan a website**. Enter the target URL and the extension ID from `chrome://extensions`.
5. The extension opens the target page in a new tab. Hover over the parts you want to change, select them, and confirm.
6. Return to the dashboard, choose the suggested changes, and save the rules.
7. Open the target site again. The extension syncs your rules and applies them in your browser.

The database-backed dashboard checks scan state about every 1.5 seconds while a scan is active. The scan record, detected components, and selected component IDs are stored in PostgreSQL so separate Vercel functions can read the same state. Extension scans are unavailable in browser-local demo mode.

If you lose the connection token in account-backed mode, create a new one in Settings and reconnect. Creating a replacement token rotates the server-side token hash; disconnecting from the popup only clears the extension's local copy.

## Deploy the website to Vercel

The `vercel.json` at the repository root configures one Vercel service, `web`. The browser extension is not a web server; build and distribute it separately.

1. Import `QuantumGlitch404/Shape-Shift` from GitHub. No database or Clerk environment variables are needed for the default browser-local demo deployment.
2. Keep the Vercel project root at the repository root. The config sets the service root to `apps/web`, selects Next.js, and routes all public paths to it. Do not set Vercel's project root to `apps/web`, or it will not read the root `vercel.json`.
3. To enable account-backed features instead of the demo, set `SHAPESHIFT_DATABASE_MODE=enabled` and add a PostgreSQL database plus the Clerk variables in Vercel:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `DATABASE_URL`
   - `DIRECT_URL` is optional; a direct connection is recommended for migrations.
   - `ANTHROPIC_API_KEY` is optional.
4. If using account-backed mode, use separate Neon branches and Vercel environment values for previews and production.
5. Deploy. The default demo build skips database migrations. Account-backed builds run migrations before `next build`.
6. For account-backed mode, add your production domain to Clerk's allowed domains/origins. Extension scans also require the deployed origin in `externally_connectable.matches` and a rebuilt extension.

The full checklist, smoke tests, and common deployment fixes are in [the Vercel deployment guide](./docs/DEPLOYMENT_VERCEL.md). The API routes, required environment variables, and system flow are documented in [the API reference](./docs/API_REFERENCE.md) and [system design](./docs/SYSTEM_DESIGN.md).

Account-backed mode uses PostgreSQL. A legacy SQLite file, `apps/web/dev.db`, is still present in the repository but is not used by the app and is not imported by PostgreSQL migrations. Do not use it as a production database or as a backup of current user data.

## Configuration

| Variable | Required | Used for |
| --- | --- | --- |
| `SHAPESHIFT_DATABASE_MODE` | No | Set to `enabled` to opt into account-backed mode; otherwise the browser-local demo is used |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Account-backed mode | Clerk browser components |
| `CLERK_SECRET_KEY` | Account-backed mode | Clerk server-side authentication |
| `DATABASE_URL` | Account-backed mode | PostgreSQL connection used by the app |
| `DIRECT_URL` | No | Optional direct PostgreSQL connection used for migrations |
| `ANTHROPIC_API_KEY` | No | Optional suggestion generation; built-in options remain available without it |

Use `apps/web/.env.example` as the variable-name reference. For Vercel, add values in **Project Settings → Environment Variables** rather than committing a local `.env` file.

## Checks

Run the web checks from the repository root:

```powershell
pnpm --filter web exec tsc --noEmit
pnpm --filter web lint
pnpm --filter web exec next build
pnpm --filter extension build
```

`pnpm --filter web build` selects browser-local demo mode unless `SHAPESHIFT_DATABASE_MODE=enabled`. In demo mode it skips database migrations. Account-backed mode requires a reachable PostgreSQL database. The repository does not currently have an automated test suite or CI workflow.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Build stops during Prisma setup | For the no-database demo, ensure `SHAPESHIFT_DATABASE_MODE` is not set to `enabled`. Account-backed mode needs a valid `DATABASE_URL`. |
| Sign-in is unavailable | The default demo has no accounts. Account-backed mode needs Clerk keys and an allowed deployed domain. |
| The extension says it cannot reach the website | Check the exact site origin in `externally_connectable.matches`, then rebuild and reload the extension. |
| Rules do not appear on a page | Confirm the extension is connected, enabled for that domain, and has permission to run on the site. |
| External suggestions fail | Check `ANTHROPIC_API_KEY`; without it, the app uses built-in options. |
| A local database appears out of date | The active schema is PostgreSQL. The legacy SQLite file is not synchronized or migrated automatically. |

## Documentation

- [Documentation index](./docs/README.md)
- [Vercel deployment guide](./docs/DEPLOYMENT_VERCEL.md)
- [API reference](./docs/API_REFERENCE.md)
- [System design](./docs/SYSTEM_DESIGN.md)
- [Security and privacy notes](./docs/SECURITY_PRIVACY.md)
- [Motion and interaction notes](./docs/INTERACTION_MOTION.md)
- [Codebase architecture](./docs/codebase/ARCHITECTURE.md)
- [Project overview for presentations](./SHAPESHIFT_PPT_EXPLANATION.md)
