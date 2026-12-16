# Shape Shift

Shape Shift is a website and Chromium extension for changing how a website looks in your own browser. Pick an element, choose a visual change, and save it for that site. The extension applies your rules when you visit the site again; it does not change the page for other people.

The project is still a prototype. The website uses Clerk accounts and PostgreSQL for saved rules, scans, and extension connections. A browser-local demo is available only when explicitly selected with `SHAPESHIFT_DATABASE_MODE=demo`.

## What is in the repository

| Path | Purpose |
| --- | --- |
| `apps/web` | Next.js website, sign-in pages, dashboard, API, and Prisma schema |
| `apps/extension` | Chromium popup, service worker, scanner, and style application |
| `packages/shared-types` | Types shared by the website and extension |
| `docs` | Deployment, API, system design, and codebase notes |

The repository is a pnpm workspace managed with Turborepo. The website uses Next.js, Clerk, Prisma, and PostgreSQL. The extension uses Chrome Manifest V3.

## Requirements

- Node.js 22.x (the web package pins this version for deployment consistency).
- pnpm 9.1.1 (the version recorded in the root `package.json`).
- A PostgreSQL database and Clerk application are required for the full website.
- The browser-local demo is only for development without those services.
- A Chromium browser for loading and testing the extension.
- An Anthropic API key only if you want to use external suggestions. Built-in suggestions work without it.

## Run the project locally

Run these commands from the repository root.

1. Install the workspace dependencies:

   ```powershell
   pnpm install
   ```

2. Create a local environment file and add your Clerk keys and PostgreSQL URL:

   ```powershell
   Copy-Item apps/web/.env.example apps/web/.env.local
   ```

3. Start the website:

   ```powershell
   pnpm --filter web dev
   ```

   Open [http://localhost:3000](http://localhost:3000). The full app uses your configured Clerk account and PostgreSQL database. Replace every placeholder in `.env.local` with a real value.

4. To run the local-only demo instead, set `SHAPESHIFT_DATABASE_MODE=demo` in `.env.local`. Demo rules stay in that browser; sign-in, scans, and server APIs are disabled.

5. To check the Prisma schema and apply migrations:

   ```powershell
   pnpm --filter web exec prisma validate
   pnpm --filter web exec prisma migrate deploy
   ```

   The migrations target PostgreSQL. They do not import data from the legacy SQLite file.

6. Build the extension:

   ```powershell
   pnpm --filter extension build
   ```

7. Load the extension in Chrome or another Chromium browser:

   - Open `chrome://extensions`.
   - Turn on **Developer mode**.
   - Select **Load unpacked**.
   - Choose `apps/extension/dist`.
   - Copy the extension ID shown by the browser.

The web build runs `prisma generate`, applies pending migrations, and builds the full app. It requires a reachable PostgreSQL database and Clerk environment variables. Set `SHAPESHIFT_DATABASE_MODE=demo` only when intentionally building the local-only demo. The extension build does not need database credentials.

## Connect and use the extension

1. Sign in to the website and open **Settings**.
2. Create a connection token. The full token is shown once; copy it before closing the message.
3. Open the extension popup, paste the token, and select **Connect extension**.
4. In the dashboard, open **Scan a website**. Enter the target URL and the extension ID from `chrome://extensions`.
5. The extension opens the target page in a new tab. Hover over the parts you want to change, select them, and confirm.
6. Return to the dashboard, choose the suggested changes, and save the rules.
7. Open the target site again. The extension syncs your rules and applies them in your browser.

The database-backed dashboard checks scan state about every 1.5 seconds while a scan is active. The scan record, detected components, and selected component IDs are stored in PostgreSQL so separate Vercel functions can read the same state. Extension scans are unavailable in browser-local demo mode.

If you lose the connection token, create a new one in Settings and reconnect. Creating a replacement token rotates the server-side token hash; disconnecting from the popup only clears the extension's local copy.

## Deploy the website to Vercel

The `vercel.json` at the repository root configures one Vercel service, `web`. The browser extension is not a web server; build and distribute it separately.

1. Import `QuantumGlitch404/Shape-Shift` from GitHub.
2. Keep the Vercel project root at the repository root. The config sets the service root to `apps/web`, selects Next.js, and routes all public paths to it. Do not set Vercel's project root to `apps/web`, or it will not read the root `vercel.json`.
3. Add `SHAPESHIFT_DATABASE_MODE=enabled`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and `DATABASE_URL` under **Project Settings → Environment Variables**. `DIRECT_URL` is optional; use it only if Prisma provides a separate direct connection string.
4. Deploy. The build applies pending Prisma migrations before building the Next.js app. The project uses Next.js 16's Node.js Proxy runtime so Clerk authentication does not create an Edge Function unsupported by Vercel Services.
5. Add the deployed domain to Clerk's allowed domains/origins. Extension scans also require the deployed origin in `externally_connectable.matches` and a rebuilt extension.

The full checklist, smoke tests, and common deployment fixes are in [the Vercel deployment guide](./docs/DEPLOYMENT_VERCEL.md). The API routes, required environment variables, and system flow are documented in [the API reference](./docs/API_REFERENCE.md) and [system design](./docs/SYSTEM_DESIGN.md).

Account-backed mode uses PostgreSQL. A legacy SQLite file, `apps/web/dev.db`, is still present in the repository but is not used by the app and is not imported by PostgreSQL migrations. Do not use it as a production database or as a backup of current user data.

## Configuration

| Variable | Required | Used for |
| --- | --- | --- |
| `SHAPESHIFT_DATABASE_MODE` | No | Set to `demo` only to explicitly select the browser-local demo; full mode is the default |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Yes for full mode | Clerk browser components |
| `CLERK_SECRET_KEY` | Yes for full mode | Clerk server-side authentication |
| `DATABASE_URL` | Yes for full mode | PostgreSQL connection used by the app |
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

`pnpm --filter web build` builds the full app and applies migrations by default. It requires valid database and Clerk environment variables. To test the reduced demo intentionally, set `SHAPESHIFT_DATABASE_MODE=demo`. The repository does not currently have an automated test suite or CI workflow.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Build stops during Prisma setup | Check that `DATABASE_URL` is a valid PostgreSQL URL, the database is reachable, and the migration user can change the schema. |
| Sign-in is unavailable | Check that both Clerk keys are set and the deployed domain is allowed in Clerk. |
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
