# Shape Shift

Shape Shift is a website and Chromium extension for changing how a website looks in your own browser. Pick an element, choose a visual change, and save it for that site. The extension applies your rules when you visit the site again; it does not change the page for other people.

The project is still a prototype. Hosting, account settings, database access, and extension permissions need to be reviewed before a public launch.

## What is in the repository

| Path | Purpose |
| --- | --- |
| `apps/web` | Next.js website, sign-in pages, dashboard, API, and Prisma schema |
| `apps/extension` | Chromium popup, service worker, scanner, and style application |
| `packages/shared-types` | Types shared by the website and extension |
| `docs` | Deployment, API, system design, and codebase notes |

The repository is a pnpm workspace managed with Turborepo. The website uses Next.js, Clerk, Prisma, and PostgreSQL. Neon is the documented hosted PostgreSQL option. The extension uses Chrome Manifest V3.

## Requirements

- Node.js supported by the installed Next.js and Prisma versions. This repository does not pin a Node.js release.
- pnpm 9.1.1 (the version recorded in the root `package.json`).
- A Clerk application for sign-in.
- A PostgreSQL database for scans and saved rules. Use a disposable database for local development.
- A Chromium browser for loading and testing the extension.
- An Anthropic API key only if you want to use external suggestions. Built-in suggestions work without it.

## Run the project locally

Run these commands from the repository root.

1. Install the workspace dependencies:

   ```powershell
   pnpm install
   ```

2. Create the web app environment file:

   ```powershell
   Copy-Item apps/web/.env.example apps/web/.env
   ```

   Fill in real Clerk and PostgreSQL values in `apps/web/.env`. Use a pooled PostgreSQL URL for `DATABASE_URL`; `DIRECT_URL` is optional but recommended for migrations. Never commit this file or paste real keys into an issue.

3. Check the Prisma schema and apply migrations to your development database:

   ```powershell
   pnpm --filter web exec prisma validate
   pnpm --filter web exec prisma migrate deploy
   ```

   The migrations target PostgreSQL. They do not import data from the legacy SQLite file.

4. Start the website:

   ```powershell
   pnpm --filter web dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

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

The web app's `build` script runs `prisma generate`, `prisma migrate deploy`, and `next build` in that order. It needs `DATABASE_URL` and a reachable PostgreSQL database. `DIRECT_URL` is optional and preferred for migrations; when omitted, migrations use `DATABASE_URL`. The extension build does not need database credentials.

## Connect and use the extension

1. Sign in to the website and open **Settings**.
2. Create a connection token. The full token is shown once; copy it before closing the message.
3. Open the extension popup, paste the token, and select **Connect extension**.
4. In the dashboard, open **Scan a website**. Enter the target URL and the extension ID from `chrome://extensions`.
5. The extension opens the target page in a new tab. Hover over the parts you want to change, select them, and confirm.
6. Return to the dashboard, choose the suggested changes, and save the rules.
7. Open the target site again. The extension syncs your rules and applies them in your browser.

The dashboard checks scan state about every 1.5 seconds while a scan is active. The scan record, detected components, and selected component IDs are stored in PostgreSQL so separate Vercel functions can read the same state.

If you lose the connection token, create a new one in Settings and reconnect. Creating a replacement token rotates the server-side token hash; disconnecting from the popup only clears the extension's local copy.

## Deploy the website to Vercel

The `vercel.json` at the repository root configures one Vercel service, `web`. The browser extension is not a web server; build and distribute it separately.

1. Import `QuantumGlitch404/Shape-Shift` from GitHub.
2. Keep the Vercel project root at the repository root. The config sets the service root to `apps/web`, selects Next.js, and routes all public paths to it. Do not set Vercel's project root to `apps/web`, or it will not read the root `vercel.json`.
3. Create a PostgreSQL database in Neon. Use its pooled connection string for `DATABASE_URL`; a direct connection string for `DIRECT_URL` is recommended for migrations.
4. Add the required Clerk and database variables in Vercel before the first build:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `ANTHROPIC_API_KEY` is optional.
5. Use separate Neon branches and separate Vercel environment values for previews and production. Do not point preview builds at production data.
6. Deploy, then confirm the build log shows Prisma migrations completing before the Next.js build.
7. Add your production domain to Clerk's allowed domains/origins. If you also use the extension with the deployed site, add the exact HTTPS origin to `externally_connectable.matches` in `apps/extension/public/manifest.json`, rebuild the extension, and reload or republish it.

The full checklist, smoke tests, and common deployment fixes are in [the Vercel deployment guide](./docs/DEPLOYMENT_VERCEL.md). The API routes, required environment variables, and system flow are documented in [the API reference](./docs/API_REFERENCE.md) and [system design](./docs/SYSTEM_DESIGN.md).

The app now uses PostgreSQL. A legacy SQLite file, `apps/web/dev.db`, is still present in the repository but is not used by the app and is not imported by the PostgreSQL migrations. Do not use it as a production database or as a backup of current user data.

## Configuration

| Variable | Required | Used for |
| --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Yes | Clerk browser components |
| `CLERK_SECRET_KEY` | Yes | Clerk server-side authentication |
| `DATABASE_URL` | Yes | Pooled PostgreSQL connection used by the app |
| `DIRECT_URL` | No | Optional direct PostgreSQL connection used for migrations; falls back to `DATABASE_URL` |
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

`pnpm --filter web build` is the deployment build: it also applies pending database migrations, so it will fail if the PostgreSQL variables are missing or the database cannot be reached. The repository does not currently have an automated test suite or CI workflow.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Build stops during Prisma setup | Confirm `DATABASE_URL` is set in the active Vercel environment and reaches PostgreSQL. If set, confirm `DIRECT_URL` points to the same database branch. |
| Sign-in returns an error after deployment | Check the Clerk keys and add the deployed domain to Clerk's allowed domains/origins. |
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
