# Known concerns

These notes describe limits visible in the current code. They are not a full security review.

| Priority | Concern | What it means |
|---|---|---|
| High | The extension requests access to all websites | This is needed for scanning and applying rules, but gives the content script broad page access. Keep the permissions clear and review changes carefully. |
| Medium | The dashboard polls scan status while a scan is open | This works across serverless instances but adds database reads. Review the polling interval and database limits if usage grows. |
| Medium | There is no automated test suite or CI workflow | API, database, and extension changes need manual verification today. |
| Medium | The local SQLite database is not migrated to PostgreSQL | The app now expects PostgreSQL. The old local file is kept out of the repository; export any needed data before switching your local environment. |

## Before a public launch

- Set production Clerk keys and Neon connection strings in Vercel.
- Use a separate Neon branch for previews.
- Add the deployed site origin to the extension manifest and rebuild the extension.
- Review data retention and privacy details for the actual hosting setup.

## Evidence

- `apps/web/src/app/api/token/route.ts`
- `apps/web/src/lib/sse.ts`
- `apps/web/prisma/schema.prisma`
- `apps/web/prisma.config.ts`
- `apps/extension/public/manifest.json`
- `apps/extension/src/content.ts`
- Root and workspace package manifests
