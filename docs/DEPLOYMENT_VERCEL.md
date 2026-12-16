# Deploy the web app to Vercel

This guide covers the Next.js website. The default deployment is the full account-backed app and requires PostgreSQL and Clerk environment variables. The browser-local demo is available only when `SHAPESHIFT_DATABASE_MODE=demo` is set. The browser extension is built and distributed separately.

## Before importing

Before importing, have:

- Access to the GitHub repository `QuantumGlitch404/Shape-Shift`.
- A PostgreSQL database and its connection URL.
- A Clerk application with its publishable and secret keys.

Keep database and Clerk secrets in Vercel Environment Variables. Do not put live credentials in Git.

## 1. Import and deploy the full app

1. In Vercel, choose **Add New → Project** and import `QuantumGlitch404/Shape-Shift`.
2. Keep the Vercel project root at the repository root. The root `vercel.json` configures one service named `web`, rooted at `apps/web`, and routes all public paths (`/(.*)`) to it.
3. Keep the detected pnpm install command and default Next.js output settings. The service framework is declared in `vercel.json`.
4. Add the environment variables listed below to the Vercel project. Set `SHAPESHIFT_DATABASE_MODE=enabled`.
5. Deploy. The build generates Prisma Client, applies pending migrations, and builds the full Next.js app.

Do not set the Vercel project root to `apps/web`: that would exclude the root `vercel.json` and the workspace configuration. The Chrome extension is not an HTTP service and is not included as a Vercel service; build and distribute it separately.

There are no Vercel service bindings. The website and its `/api/*` handlers are part of the same Next.js service. The extension sends API requests from the user's browser to the website origin, which is not a server-to-server Vercel service call. The `web` catch-all rewrite preserves paths so Next.js receives pages and `/api/*` routes as normal. Next.js 16's `proxy.ts` uses the Node.js runtime, avoiding the Edge Function output that Vercel Services rejects.

The `apps/web` package runs `node scripts/build.mjs`. Full mode runs:

```text
prisma generate && prisma migrate deploy && next build
```

No separate output directory or static export is used. Do not replace the build with `next export`. To deliberately build the browser-local demo instead, set `SHAPESHIFT_DATABASE_MODE=demo`; it has no sign-in, database persistence, or extension API features.

## 2. Environment variables

Set these variables for Production and Preview. Use a separate database or database branch for Preview so its migrations do not affect production.

| Name | Environments | Value |
| --- | --- | --- |
| `SHAPESHIFT_DATABASE_MODE` | Production and Preview | `enabled` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Production and Preview | Clerk publishable key for the matching environment |
| `CLERK_SECRET_KEY` | Production and Preview | Matching Clerk secret key |
| `DATABASE_URL` | Production and Preview | Valid PostgreSQL URL for that environment |
| `DIRECT_URL` | Optional | Direct PostgreSQL URL preferred for migrations |
| `ANTHROPIC_API_KEY` | Optional | Set only if external suggestions are wanted |

`DATABASE_URL` must start with `postgres://` or `postgresql://`. The Prisma Postgres URL can be used as `DATABASE_URL`; `DIRECT_URL` may be left unset when you have only one connection string. Never commit the connection string to the repository.

The local variable names are listed in `apps/web/.env.example`. Example values are placeholders and must not be used for a real deployment.

### Set up Clerk

In Clerk, add the Vercel production domain (or custom domain) to the application's allowed domains/origins. Use the same Clerk application and keys configured for that Vercel environment.

## 3. Verify deployment

Confirm the build log shows:

1. Dependencies install using the repository lockfile.
2. Prisma Client generation completes.
3. Prisma migrations connect to the intended database branch and complete.
4. `next build` completes without type errors.
5. Vercel creates the service without an Edge Runtime error.

The migration step can change the database schema. Back up production data before deploying schema changes. `migrate deploy` applies pending migrations; it does not import the legacy SQLite file or reverse migrations during rollback.

### Smoke-test account-backed mode

After deployment:

1. Open `/`, `/docs`, `/pricing`, `/gallery`, `/about`, `/contact`, and `/privacy`.
2. Sign in and sign out. Verify the dashboard opens only after sign-in.
3. Open **Settings** and create a connection token. The raw token should be shown once.
4. Open **Site Rules** and verify the list loads; create a test rule if appropriate.
5. Open **Analytics** and confirm its counts match the account's saved transformations.
6. If testing scans, use the production extension configuration and a page that is safe to scan.
7. Check Vercel function logs for runtime or database errors.

The API page at `/api` lists the application's endpoints. Their request shapes are in [the API reference](./API_REFERENCE.md). In explicit demo mode, API requests return HTTP 503 rather than attempting a database connection.

## 4. Connect a production extension

The extension's `externally_connectable.matches` currently includes local development origins and `https://shapeshift.dev/*`. To connect it to your deployed site:

1. Add the exact production origin, for example `https://your-domain.example/*`, to `apps/extension/public/manifest.json`.
2. Build the extension from the repository root:

   ```powershell
   pnpm --filter extension build
   ```

3. Load the new `apps/extension/dist` folder locally or publish the extension update.
4. Reconnect from the deployed website and test a scan.

Use a stable custom domain for production. Vercel preview URLs change and should not be added as broad extension origins. The manifest's `<all_urls>` page access is separate from `externally_connectable`; the latter controls which websites can message the extension.

## Troubleshooting

### Prisma fails before Next.js starts

- Full mode is the default and requires `SHAPESHIFT_DATABASE_MODE=enabled`, a valid PostgreSQL `DATABASE_URL`, and both Clerk keys.
- The browser-local demo is selected only by setting `SHAPESHIFT_DATABASE_MODE=demo`; do not use it for the full extension workflow.
- Check that `DATABASE_URL` is set for the selected Vercel environment and points to a reachable database.
- If `DIRECT_URL` is set, confirm it points to the same database as `DATABASE_URL`.
- Use a pooled URL for `DATABASE_URL` and a direct URL for `DIRECT_URL` when your provider supplies both.
- Confirm the database is online and the URL includes the SSL settings required by your provider.
- Make sure the database role used by the migration connection (`DIRECT_URL`, or `DATABASE_URL` when it is omitted) can create and alter tables.
- Read the first Prisma error in the build log; do not hide it by removing the migration step.

### Build succeeds, but pages return errors

- Check Vercel function logs for Prisma or Clerk errors.
- Confirm the deployment has the correct environment variables, not only Preview values.
- Redeploy after changing environment variables.

### Sign-in fails on the production URL

- Sign-in is unavailable only when `SHAPESHIFT_DATABASE_MODE=demo`.
- Check that the production Clerk keys belong to the configured Clerk application.
- Add the production domain to Clerk's allowed domains/origins.
- Check the browser console and Clerk dashboard for the callback or origin error.

### Website works, but the extension cannot connect

- Extension API features are disabled only when `SHAPESHIFT_DATABASE_MODE=demo`.
- Check that the production origin is in `externally_connectable.matches`.
- Rebuild and reload the extension after changing the manifest.
- Confirm the extension is connected with a current token and that the browser granted its site permissions.
- Confirm the extension's saved backend origin is the deployed website origin.

### Suggestions return built-in options

That is expected when `ANTHROPIC_API_KEY` is unset or when the external request fails. Built-in options are the fallback.

## What this guide cannot verify

A successful build cannot confirm that Vercel has the correct live database and Clerk values or that the extension allowlist includes the deployed domain. Confirm those in the Vercel and Clerk dashboards. This repository does not currently have an end-to-end deployment test or automated CI workflow.
