# Technology stack

## Runtime summary

| Area | Value | Evidence |
|---|---|---|
| Primary language | TypeScript and TSX, with a small amount of JavaScript | `apps/web/src/`, `apps/extension/src/` |
| Web runtime and framework | Next.js 14.2.35 on Node.js | `apps/web/package.json` |
| Extension build | Vite 5 with React and TypeScript | `apps/extension/package.json`, `apps/extension/vite.config.ts` |
| Package manager | pnpm 9.1.1 | Root `package.json` |
| Workspace/build system | pnpm workspaces and Turborepo | `pnpm-workspace.yaml`, `turbo.json` |
| Node.js pin | None checked in | No `.nvmrc` or `engines.node` entry is present |

## Main tools

| Part | Technology |
|---|---|
| Website | Next.js 14.2.35, React 18, and TypeScript |
| Browser extension | Chrome Manifest V3, Vite 5, React 18, and TypeScript |
| Shared code | TypeScript package in `packages/shared-types` |
| Styling | Tailwind CSS 3 and CSS |
| Authentication | Clerk |
| Database access | Prisma 6 |
| Database | PostgreSQL; Neon is the deployment example |
| Web motion | Framer Motion and CSS transitions |
| Optional suggestions | Anthropic API, with 35 built-in options as a fallback |

The repository uses pnpm 9.1.1 and Turborepo. It does not pin a Node.js version; choose a release supported by the installed Next.js and Prisma versions and use the same release in local checks and Vercel.

## Important dependencies

| Dependency | Manifest version | Role |
|---|---|---|
| `next` | `14.2.35` | App Router, server rendering, API routes, and web build |
| `react`, `react-dom` | `^18` | Web and extension user interfaces |
| `@clerk/nextjs` | `^7.5.7` | Authentication components and server auth |
| `@prisma/client`, `prisma` | `^6.0.0` | PostgreSQL data access and migrations |
| `framer-motion` | `^12.40.0` | Web transitions and motion |
| `vite` | `^5.2.0` | Extension development and production bundle |
| `tailwindcss` | `^3.4.1` | Utility styling |
| `lucide-react` | `^1.21.0` | Interface icons |

Version ranges are taken from the package manifests. `pnpm-lock.yaml` records the resolved dependency tree.

## Development toolchain

| Tool | Purpose | Evidence |
|---|---|---|
| TypeScript | Type checking for the web app, extension, and shared package | Workspace `tsconfig.json` files |
| Next.js ESLint configuration | Web linting | `apps/web/.eslintrc.json` |
| Prettier | Manual formatting through the root script | Root `package.json` |
| Turborepo | Runs workspace tasks from the monorepo root | `turbo.json` |
| Vite | Bundles the extension | `apps/extension/vite.config.ts` |

## Useful commands

Run these from the repository root:

```powershell
pnpm install
pnpm --filter web dev
pnpm --filter web exec tsc --noEmit
pnpm --filter web lint
pnpm --filter web exec next build
pnpm --filter extension build
```

The deploy build is `pnpm --filter web build`; it generates Prisma Client, applies database migrations, then builds Next.js. It needs `DATABASE_URL` and a reachable database. `DIRECT_URL` is optional and preferred for migrations; the migration config falls back to `DATABASE_URL`. Use `pnpm --filter web exec next build` for a compiler-only build that does not apply migrations.

## Environment variables

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` are required for sign-in.
- `DATABASE_URL` is the application's PostgreSQL connection. Use a pooled Neon URL for Vercel.
- `DIRECT_URL`, when configured, is preferred by Prisma migrations. Use Neon’s direct URL.
- `ANTHROPIC_API_KEY` is optional.

Use `apps/web/.env.example` as a starting point. Do not commit real credentials.

## Configuration and runtime constraints

- The Prisma provider is PostgreSQL; SQLite is not a supported runtime database.
- `DATABASE_URL` is used for application queries and as the migration fallback; `DIRECT_URL` is the optional migration connection.
- The Vercel build applies migrations, so its environment must point to a reachable database before deployment.
- The extension reads the website origin from the sender and uses it as the backend origin. That website must be in the extension's external-message allowlist.

## Deployment shape

The repository-root `vercel.json` defines a Vercel service named `web`, with `apps/web` as its service root and a catch-all public rewrite. Keep the Vercel project root at the repository root. The service build runs Prisma migrations before `next build`. Configure Preview variables to use a separate database branch from Production. The site domain also needs to be allowed in Clerk. For extension scans, the same origin must be listed in `externally_connectable.matches` and the extension must be rebuilt. No service binding is needed: the extension calls the website from the user's browser, not from a Vercel service runtime.

## Evidence

- `package.json`
- `pnpm-workspace.yaml`
- `turbo.json`
- `apps/web/package.json`
- `apps/extension/package.json`
- `apps/web/prisma/schema.prisma`
- `apps/web/prisma.config.ts`
- `apps/web/.env.example`
- `apps/web/next.config.mjs`
