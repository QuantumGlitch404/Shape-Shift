# Coding conventions

## Names and files

- Source filenames are mostly kebab-case, such as `site-rules-manager.tsx`.
- React components and exported types use PascalCase.
- Functions and variables use camelCase.
- Environment variables use uppercase names with underscores.

## Naming examples

| Item | Rule | Example | Evidence |
|---|---|---|---|
| Files | Mostly kebab-case | `site-rules-manager.tsx` | `apps/web/src/components/dashboard/` |
| React exports | PascalCase | `SiteRulesManager` | `apps/web/src/components/dashboard/site-rules-manager.tsx` |
| Functions and variables | camelCase | `getTokenUserId`, `tokenHash` | `apps/web/src/lib/auth-helper.ts` |
| Environment variables | Uppercase with underscores | `DATABASE_URL` | `apps/web/.env.example` |

## Imports and formatting

- The web app and extension each configure an `@/` alias for their local source.
- Prettier is available from the repository root with `pnpm format`.
- The web workspace uses Next.js ESLint with `pnpm --filter web lint`.
- The extension has no separate lint command in its package manifest.
- Use the existing workspace import aliases and shared types rather than duplicating public contracts.

## Formatting and linting

- The root `format` script runs Prettier over TypeScript, TSX, and Markdown files.
- Web lint uses `next lint`, configured by `apps/web/.eslintrc.json`.
- No extension lint script or root formatting configuration file is declared in the manifests.
- The web and extension TypeScript configurations enable strict mode.

## Errors

- API routes return a status code and JSON error for failed requests.
- Server errors are logged with `console.error`.
- Extension failures are logged in the browser; user-facing actions should also explain how to recover.
- Do not return stack traces or credentials in API responses.
- Routes should authenticate the account before reading or changing account-owned records.
- Validate user-provided domains, selectors, and CSS before saving them.

## Validation

The extension also enables `noUnusedLocals`, `noUnusedParameters`, and `noFallthroughCasesInSwitch`, but the standalone extension type-check currently reports errors; see [testing notes](./TESTING.md). No test-file naming, mocking, or coverage convention is established because no test framework is configured. Run the web TypeScript, lint, and build checks when changing web code.

## Evidence

- `package.json`
- `apps/web/package.json`
- `apps/web/tsconfig.json`
- `apps/web/.eslintrc.json`
- `apps/web/src/app/api/`
- `apps/extension/tsconfig.json`
- `apps/extension/vite.config.ts`
- `packages/shared-types/src/index.ts`
