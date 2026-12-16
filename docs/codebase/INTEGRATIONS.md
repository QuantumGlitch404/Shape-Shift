# Integrations

| Service | Why the project uses it | Configuration |
|---|---|---|
| Clerk | Sign-in and account identity for the website | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` |
| PostgreSQL / Neon | Stores tokens, scans, transformations, and rules | `DATABASE_URL`, `DIRECT_URL` |
| Chrome extension APIs | Tabs, storage, script injection, and messages | Declared in `apps/extension/public/manifest.json` |
| Anthropic | Optional transformation suggestions | `ANTHROPIC_API_KEY` |
| Vercel | Suggested host for the Next.js workspace | Project root `apps/web`; environment variables set in project settings |

## Data locations

- PostgreSQL stores account records and saved rules.
- Chrome local storage holds the extension's token hash and cached rules.
- The dashboard checks PostgreSQL for scan updates while a scan is active.

The extension sends the hash of its connection token as a Bearer value. The API looks up the owning account before returning that account's rules.

## Evidence

- `apps/web/src/app/layout.tsx`
- `apps/web/src/middleware.ts`
- `apps/web/prisma/schema.prisma`
- `apps/web/prisma.config.ts`
- `apps/web/src/lib/auth-helper.ts`
- `apps/web/src/lib/ai-generator.ts`
- `apps/web/src/lib/sse.ts`
- `apps/extension/public/manifest.json`
- `apps/extension/src/background.ts`
