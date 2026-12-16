# Testing and checks

The repository does not currently define a unit-test runner, browser automation suite, CI workflow, or coverage threshold. The available checks are type checking, linting, and production builds.

## Test stack and commands

- Test runner: none configured.
- Assertion or mocking library: none configured.
- Automated test, coverage, or CI command: none configured.

## Checks from the repository root

```powershell
pnpm --filter web exec tsc --noEmit
pnpm --filter web lint
pnpm --filter web exec next build
pnpm --filter extension build
```

The `next build` command checks the web app without applying database migrations. The package's deploy build is different:

```powershell
pnpm --filter web build
```

It runs Prisma Client generation, `prisma migrate deploy`, and then `next build`. It requires `DATABASE_URL` and a reachable PostgreSQL database. `DIRECT_URL` is optional; when omitted, migrations use `DATABASE_URL`. Run it against a disposable database before relying on it for Production.

The extension's Vite build passes, but a separate `pnpm --filter extension exec tsc --noEmit` check currently fails. The Chrome global types are not picked up by the default TypeScript invocation, and additional strict diagnostics remain even when Chrome types are explicitly included. The Vite build transpiles the extension but does not run that TypeScript check.

## Test layout and coverage

There are no test directories, test files, test naming rules, or coverage reports in the repository.

| Scope | Automated coverage | Manual target |
|---|---|---|
| Unit | None | Transformation generation and helper functions |
| Integration | None | Clerk-authenticated API routes and Prisma/PostgreSQL queries |
| End-to-end | None | Sign-in, extension connection, scan, selection, and rule sync |

No mocking or test-isolation pattern has been established.

## Mocking and isolation

- External services are not mocked in an automated suite because no test suite is configured.
- Use a disposable PostgreSQL database for migration and route checks.
- Do not use the legacy SQLite file as the test database for the current PostgreSQL schema.

## Coverage and quality signals

- Coverage tool: none.
- Coverage threshold: none.
- Current reported coverage: not available.
- CI status: no workflow is configured in the repository.

## Database changes

1. Review the Prisma schema and generated SQL together.
2. Apply pending migrations to a disposable PostgreSQL database.
3. Exercise the affected API routes with accounts that own and do not own the records.
4. Back up production data before applying a production migration.

## Extension changes

1. Build with `pnpm --filter extension build`.
2. Load `apps/extension/dist` using `chrome://extensions` and **Load unpacked**.
3. Test the popup connection flow, a scan, rule sync, pause/resume, and disconnect.
4. Test at a narrow viewport or page with dynamic content when the change affects the overlay.
5. Check browser console errors and reduced-motion behavior for UI changes.

## Manual deployment checks

After deploying, test public pages, sign-in, a protected dashboard page, one saved rule, and (if configured) the extension connection. Check Vercel function logs and the Neon branch used by the deployment. The step-by-step list is in [the Vercel guide](../DEPLOYMENT_VERCEL.md).

## Evidence

- `apps/web/package.json`
- `apps/extension/package.json`
- `apps/web/tsconfig.json`
- `apps/extension/tsconfig.json`
- `apps/web/prisma.config.ts`
- `apps/web/prisma/migrations/`
- `turbo.json`
