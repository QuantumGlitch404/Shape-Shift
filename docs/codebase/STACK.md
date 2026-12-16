# Technology stack

## Main tools

| Part | Technology |
|---|---|
| Website | Next.js 14, React 18, and TypeScript |
| Browser extension | Chrome Manifest V3, Vite, React, and TypeScript |
| Shared code | TypeScript package in `packages/shared-types` |
| Styling | Tailwind CSS and CSS |
| Authentication | Clerk |
| Database access | Prisma 6 |
| Database | PostgreSQL; Neon is the deployment example |
| Web motion | Framer Motion and CSS transitions |
| Optional suggestions | Anthropic API, with built-in options as a fallback |

The repository uses pnpm 9.1.1 and Turborepo. It does not pin a Node.js version.

## Useful commands

Run these from the repository root:

```powershell
pnpm install
pnpm --filter web dev
pnpm --filter web exec tsc --noEmit
pnpm --filter web lint
pnpm --filter web build
pnpm --filter extension build
```

The web build generates Prisma Client, applies database migrations, then builds Next.js. It needs `DATABASE_URL` and `DIRECT_URL` set and the database reachable.

## Environment variables

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` are required for sign-in.
- `DATABASE_URL` is the application's PostgreSQL connection. Use a pooled Neon URL for Vercel.
- `DIRECT_URL` is used by Prisma migrations. Use Neon’s direct URL.
- `ANTHROPIC_API_KEY` is optional.

Use `apps/web/.env.example` as a starting point. Do not commit real credentials.

## Evidence

- `package.json`
- `pnpm-workspace.yaml`
- `turbo.json`
- `apps/web/package.json`
- `apps/extension/package.json`
- `apps/web/prisma/schema.prisma`
- `apps/web/prisma.config.ts`
- `apps/web/.env.example`
