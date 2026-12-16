# Testing and checks

The repository does not currently have a test runner, automated browser tests, or a CI workflow.

## Checks you can run

From the repository root:

```powershell
pnpm --filter web exec tsc --noEmit
pnpm --filter web lint
pnpm --filter web build
pnpm --filter extension build
```

The web build runs Prisma Client generation and database migrations before `next build`, so both database URLs must be set and the database must be reachable.

For database changes, check migrations against a disposable PostgreSQL database before using them on production data. For extension changes, load the built `apps/extension/dist` folder in a Chromium browser and test the popup and a page where the extension is enabled.

## Evidence

- `apps/web/package.json`
- `apps/extension/package.json`
- `apps/web/tsconfig.json`
- `apps/extension/tsconfig.json`
- `apps/web/prisma.config.ts`
- `turbo.json`
