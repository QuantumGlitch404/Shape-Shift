# Deploy the web app to Vercel

This guide covers the Next.js website. The current Vercel Services setup deploys browser-local demo mode and needs no database, Clerk account, or Vercel environment variables. Account-backed features are not supported by this Services configuration because Vercel Services rejects the Edge middleware used by the Clerk flow. The browser extension is built and distributed separately.

## Before importing

For the default demo, you only need:

- Access to the GitHub repository `QuantumGlitch404/Shape-Shift`.

The demo stores rules in each user's browser. It has no sign-in, cloud sync, extension scans, or server API writes. To deploy those account-backed features, you need a Clerk application and PostgreSQL database.

## 1. Import and deploy the default demo

1. In Vercel, choose **Add New → Project** and import `QuantumGlitch404/Shape-Shift`.
2. Keep the Vercel project root at the repository root. The root `vercel.json` configures one service named `web`, rooted at `apps/web`, and routes all public paths (`/(.*)`) to it.
3. Keep the detected pnpm install command and default Next.js output settings. The service framework is declared in `vercel.json`.
4. Leave `SHAPESHIFT_DATABASE_MODE` unset and deploy. The build script generates Prisma Client but skips migrations and builds in browser-local demo mode.

Do not set the Vercel project root to `apps/web`: that would exclude the root `vercel.json` and the workspace configuration. The Chrome extension is not an HTTP service and is not included as a Vercel service; build and distribute it separately.

There are no Vercel service bindings. The website and its `/api/*` handlers are part of the same Next.js service. The extension sends API requests from the user's browser to the website origin, which is not a server-to-server Vercel service call. The `web` catch-all rewrite preserves paths so Next.js receives pages and `/api/*` routes as normal. Demo page routing uses Next.js rewrites, and API requests receive a Node.js HTTP 503 response; this avoids emitting an unsupported Edge middleware function.

The `apps/web` package runs `node scripts/build.mjs`. In demo mode it runs:

```text
prisma generate && next build
```

No separate output directory or static export is used. Do not replace the build with `next export`.

## 2. Account-backed mode (not supported by this Vercel Services setup)

The existing Clerk and PostgreSQL code is not deployable through this Vercel Services configuration. Do not set `SHAPESHIFT_DATABASE_MODE=enabled` for this project. A separate hosting configuration that supports Clerk middleware is required before using the environment-variable setup below.

| Name | Environments | Value |
| --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Account-backed mode | Clerk publishable key for the matching environment |
| `CLERK_SECRET_KEY` | Account-backed mode | Matching Clerk secret key |
| `DATABASE_URL` | Account-backed mode | PostgreSQL URL for that environment |
| `DIRECT_URL` | Optional | Direct URL preferred for migrations |
| `ANTHROPIC_API_KEY` | Optional | Set only if external suggestions are wanted |

`DATABASE_URL` must be a valid PostgreSQL connection. Use a pooled URL for application queries and set `DIRECT_URL` to a direct URL when available. Preview builds run database migrations; use a separate database branch from Production.

The local variable names are listed in `apps/web/.env.example`. Example values are placeholders and must not be used for a real deployment.

### Set up Clerk

In Clerk, add the Vercel production domain (or custom domain) to the application's allowed domains/origins. Use the same Clerk application and keys configured for that Vercel environment.

## 3. Verify deployment

For demo mode, confirm the build log says it is building browser-local demo mode. Open the public pages and `/dashboard`, then add a rule and confirm it persists after refreshing in that browser.

For account-backed mode, confirm the build log shows:

1. Dependencies install using the repository lockfile.
2. Prisma Client generation completes.
3. Prisma migrations connect to the intended database branch and complete.
4. `next build` completes without type or lint errors.

The migration step can change the database schema. Back up production data before deploying schema changes. `migrate deploy` applies pending migrations; it does not import the legacy SQLite file or reverse migrations during rollback.

### Smoke-test account-backed mode

After an account-backed deployment:

1. Open `/`, `/docs`, `/pricing`, `/gallery`, `/about`, `/contact`, and `/privacy`.
2. Sign in and sign out. Verify the dashboard opens only after sign-in.
3. Open **Settings** and create a connection token. The raw token should be shown once.
4. Open **Site Rules** and verify the list loads; create a test rule if appropriate.
5. Open **Analytics** and confirm its counts match the account's saved transformations.
6. If testing scans, use the production extension configuration and a page that is safe to scan.
7. Check Vercel function logs for runtime or database errors.

The API page at `/api` lists the application's endpoints. Their request shapes are in [the API reference](./API_REFERENCE.md). In demo mode, API write endpoints return HTTP 503 rather than attempting a database connection.

## 4. Connect a production extension

Extension scans require account-backed mode. The extension's `externally_connectable.matches` currently includes local development origins and `https://shapeshift.dev/*`. To connect it to your deployed site:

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

- For the browser-local demo, make sure `SHAPESHIFT_DATABASE_MODE` is not set to `enabled`.
- Account-backed mode requires `SHAPESHIFT_DATABASE_MODE=enabled` and a valid PostgreSQL `DATABASE_URL`.
- Check that `DATABASE_URL` is set for the selected Vercel environment and points to a reachable database.
- If `DIRECT_URL` is set, confirm it points to the same Neon branch.
- Use the pooled URL for `DATABASE_URL` and the direct URL for `DIRECT_URL` when available.
- Confirm the database is online and the URL includes the required SSL settings supplied by Neon.
- Make sure the database role used by the migration connection (`DIRECT_URL`, or `DATABASE_URL` when it is omitted) can create and alter tables.
- Read the first Prisma error in the build log; do not hide it by removing the migration step.

### Build succeeds, but pages return errors

- Check Vercel function logs for Prisma or Clerk errors.
- Confirm the deployment has the correct environment variables, not only Preview values.
- Redeploy after changing environment variables.

### Sign-in fails on the production URL

- Sign-in is unavailable in browser-local demo mode.
- Check that the production Clerk keys belong to the configured Clerk application.
- Add the production domain to Clerk's allowed domains/origins.
- Check the browser console and Clerk dashboard for the callback or origin error.

### Website works, but the extension cannot connect

- Extension API features are disabled in browser-local demo mode.
- Check that the production origin is in `externally_connectable.matches`.
- Rebuild and reload the extension after changing the manifest.
- Confirm the extension is connected with a current token and that the browser granted its site permissions.
- Confirm the extension's saved backend origin is the deployed website origin.

### Suggestions return built-in options

That is expected when `ANTHROPIC_API_KEY` is unset or when the external request fails. Built-in options are the fallback.

## What this guide cannot verify

A successful demo build does not enable cloud accounts or extension scans. Those require the optional database-backed mode and real provider configuration. This repository does not currently have an end-to-end deployment test or automated CI workflow.
