# Shape Shift

Shape Shift is a dashboard and browser extension for changing how websites look in your own browser. Pick an element, choose a change, and save it for that site. The extension applies your saved rules when you visit the site again.

## What is in this repository?

| Folder | What it contains |
|---|---|
| `apps/web` | The website, account pages, dashboard, and API |
| `apps/extension` | The browser popup, page scanner, and style application |
| `packages/shared-types` | Types used by both workspaces |
| `docs` | Project notes and technical details |

The website uses Next.js, Clerk, and Prisma. The current database is PostgreSQL; Neon is a convenient hosted option. The extension is a Chromium Manifest V3 extension.

## Run it locally

You need Node.js, pnpm 9, a Clerk application, and a PostgreSQL database.

1. Install packages:

   ```powershell
   pnpm install
   ```

2. Copy `apps/web/.env.example` to `apps/web/.env`. Add your Clerk keys and the connection strings for your PostgreSQL database. For Neon, use its pooled URL for `DATABASE_URL` and its direct URL for `DIRECT_URL`. Keep real keys private.

3. Create or update the database tables:

   ```powershell
   pnpm --filter web exec prisma migrate deploy
   ```

4. Start the website:

   ```powershell
   pnpm --filter web dev
   ```

5. Build the extension:

   ```powershell
   pnpm --filter extension build
   ```

Open [http://localhost:3000](http://localhost:3000). To load the extension, visit `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked**, and select `apps/extension/dist`.

## Connect the extension

1. Sign in to the dashboard and open **Settings**.
2. Create a connection token and copy it while it is shown.
3. Open the extension popup, paste the token, and select **Connect extension**.
4. In the dashboard, start a scan. Enter the extension ID shown on `chrome://extensions`.
5. Choose page elements in the new tab, confirm, then pick and save the changes you want.

The token is shown once. If you lose it, create a new one and reconnect the extension.

## Deploy the website to Vercel

1. Import this GitHub repository into Vercel.
2. Set **Root Directory** to `apps/web`. Leave the framework as Next.js and use the default install command.
3. Add these environment variables for the Vercel environments you plan to use:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `DATABASE_URL` — Neon pooled connection string
   - `DIRECT_URL` — Neon direct connection string
   - `ANTHROPIC_API_KEY` — optional; built-in suggestions work without it
4. Deploy. The web build generates Prisma Client, applies the checked-in migrations, and builds Next.js. Use a separate Neon branch for preview deployments so they do not share production data.
5. If you use the extension with the deployed site, add that exact site origin to `externally_connectable.matches` in `apps/extension/public/manifest.json`, rebuild the extension, and reload it in Chrome.

During a scan, the dashboard checks PostgreSQL for progress and selected elements. This keeps scan state available across separate Vercel function instances.

The SQLite database file from earlier local development is not migrated by this change. It remains on your computer and is not included in the repository. If it contains data you need, export and migrate it before removing your local copy.

## Checks

```powershell
pnpm --filter web exec tsc --noEmit
pnpm --filter web lint
pnpm --filter web build
pnpm --filter extension build
```

The repository does not yet have an automated test suite. For more detail, start at [the documentation index](./docs/README.md).
