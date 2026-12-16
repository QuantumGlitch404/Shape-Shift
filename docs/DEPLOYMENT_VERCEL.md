# Deploy the web app to Vercel

This guide covers the Next.js website and API. The browser extension is built and distributed separately.

## Before importing

Have these ready:

- Access to the GitHub repository `QuantumGlitch404/Shape-Shift`.
- A Clerk application with production credentials.
- A PostgreSQL database. The steps below use Neon.
- A domain for production, if you have one.

Do not use the legacy SQLite file as the Vercel database. The active Prisma schema is PostgreSQL, and no migration imports data from SQLite.

## 1. Create the production database

1. Create a Neon project and a production branch.
2. Copy the pooled connection string for the app's `DATABASE_URL`.
3. Optionally copy the direct connection string for `DIRECT_URL`; it is recommended for migrations.
4. Keep both values private. Do not put them in the repository or a screenshot.

The application uses `DATABASE_URL` for normal Prisma queries. Prisma's deployment migration step prefers `DIRECT_URL` when it is set and falls back to `DATABASE_URL` when it is not. A direct Neon URL is recommended for migrations, especially when `DATABASE_URL` uses a pooler.

## 2. Import the GitHub project

1. In Vercel, choose **Add New → Project** and import `QuantumGlitch404/Shape-Shift`.
2. Keep the Vercel project root at the repository root. The root `vercel.json` configures one service named `web`, rooted at `apps/web`, and routes all public paths (`/(.*)`) to it.
3. Keep the detected pnpm install command and default Next.js output settings. The service framework is declared in `vercel.json`.

Do not set the Vercel project root to `apps/web`: that would exclude the root `vercel.json` and the workspace configuration. The Chrome extension is not an HTTP service and is not included as a Vercel service; build and distribute it separately.

There are no Vercel service bindings. The website and its `/api/*` handlers are part of the same Next.js service. The extension sends API requests from the user's browser to the website origin, which is not a server-to-server Vercel service call. The `web` catch-all rewrite preserves paths so Next.js receives pages and `/api/*` routes as normal.

The `apps/web` package defines this build sequence:

```text
prisma generate && prisma migrate deploy && next build
```

No separate output directory or static export is used. Do not replace the build with `next export`; the app has server-rendered pages and API routes.

## 3. Add environment variables

Add these in **Project Settings → Environment Variables** before deploying:

| Name | Environments | Value |
| --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Production and Preview | Clerk publishable key for the matching environment |
| `CLERK_SECRET_KEY` | Production and Preview | Matching Clerk secret key |
| `DATABASE_URL` | Production and Preview | Pooled URL for that environment's Neon branch |
| `DIRECT_URL` | Optional | Direct URL for the same Neon branch; migrations fall back to `DATABASE_URL` if omitted |
| `ANTHROPIC_API_KEY` | Optional | Set only if external suggestions are wanted |

Use separate Clerk and Neon settings for Preview and Production. In particular, do not point Preview builds at the production database: each Preview build runs `prisma migrate deploy` against the database configured for that environment.

The local variable names are listed in `apps/web/.env.example`. The example values are placeholders and must not be used for a real deployment.

## 4. Set up Clerk for the deployed domain

In the Clerk dashboard, add the Vercel production domain (or your custom domain) to the application's allowed domains/origins. Use the same Clerk application and keys configured for that Vercel environment.

After adding a custom domain, test both sign-in and sign-up from that domain. A successful Vercel build does not verify Clerk's external domain configuration.

## 5. Deploy and check the build

Start the deployment after the environment variables are saved. In the build log, confirm that:

1. Dependencies install using the repository lockfile.
2. Prisma Client generation completes.
3. Prisma migrations connect to the intended Neon branch and complete.
4. `next build` completes without type or lint errors.

The migration step can change the database schema. Back up production data before deploying schema changes. `migrate deploy` applies pending migrations; it does not migrate the legacy SQLite file or reverse migrations during rollback.

## 6. Smoke-test the live website

After deployment:

1. Open `/`, `/docs`, `/pricing`, `/gallery`, `/about`, `/contact`, and `/privacy`.
2. Sign in and sign out. Verify the dashboard opens only after sign-in.
3. Open **Settings** and create a connection token. The raw token should be shown once.
4. Open **Site Rules** and verify the list loads; create a test rule if appropriate.
5. Open **Analytics** and confirm its counts match the account's saved transformations.
6. If testing scans, use the production extension configuration and a page that is safe to scan.
7. Check Vercel function logs for runtime or database errors.

The API page at `/api` lists the application's endpoints. Their request shapes are in [the API reference](./API_REFERENCE.md).

## 7. Connect a production extension

The extension's `externally_connectable.matches` currently includes local development origins and `https://shapeshift.dev/*`. To connect it to your actual deployed site:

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

- Check that the production Clerk keys belong to the configured Clerk application.
- Add the production domain to Clerk's allowed domains/origins.
- Check the browser console and Clerk dashboard for the callback or origin error.

### Website works, but the extension cannot connect

- Check that the production origin is in `externally_connectable.matches`.
- Rebuild and reload the extension after changing the manifest.
- Confirm the extension is connected with a current token and that the browser granted its site permissions.
- Confirm the extension's saved backend origin is the deployed website origin.

### Suggestions return built-in options

That is expected when `ANTHROPIC_API_KEY` is unset or when the external request fails. Built-in options are the fallback.

## What this guide cannot verify

A successful local production build does not prove that a live Neon database, Clerk production application, custom domain, or published extension is configured correctly. Those require the project owner's real accounts and credentials. This repository does not currently have an end-to-end deployment test or automated CI workflow.
