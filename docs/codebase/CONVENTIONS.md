# Coding conventions

## Names and files

- Source filenames are mostly kebab-case, such as `site-rules-manager.tsx`.
- React components and exported types use PascalCase.
- Functions and variables use camelCase.
- Environment variables use uppercase names with underscores.

## Imports and formatting

- The web app and extension each configure an `@/` alias for their local source.
- Prettier is available from the repository root with `pnpm format`.
- The web workspace uses Next.js ESLint with `pnpm --filter web lint`.
- The extension has no separate lint command in its package manifest.

## Errors

- API routes return a status code and JSON error for failed requests.
- Server errors are logged with `console.error`.
- Extension failures are logged in the browser; user-facing actions should also explain how to recover.
- Do not return stack traces or credentials in API responses.

## Validation

There is no automated test framework in the repository. Run TypeScript, lint, and build checks when changing code. See [testing notes](./TESTING.md).

## Evidence

- `package.json`
- `apps/web/package.json`
- `apps/web/tsconfig.json`
- `apps/web/.eslintrc.json`
- `apps/web/src/app/api/`
- `apps/extension/tsconfig.json`
- `apps/extension/vite.config.ts`
- `packages/shared-types/src/index.ts`
