# Known concerns

These notes describe limits visible in the current code. They are not a full security review.

## Top risks

| Priority | Concern | What it means |
|---|---|---|
| High | The extension requests access to all websites | This is needed for scanning and applying rules, but gives the content script broad page access. Keep the permissions clear and review changes carefully. |
| Medium | The dashboard polls scan status about every 1.5 seconds | This works across serverless instances but adds database reads. Review the polling interval and database limits if usage grows. |
| Medium | There is no automated test suite or CI workflow | API, database, and extension changes need manual verification today. |
| Medium | Standalone extension TypeScript checking fails | The Vite production build passes, but a direct strict `tsc --noEmit` run reports missing Chrome globals and additional type errors. |
| Medium | A legacy SQLite file remains in the repository | `apps/web/dev.db` is not read by the app. The active Prisma provider is PostgreSQL, and no migration imports this file. Do not treat it as a production backup. |
| Medium | Scan-to-tab state is held in extension service-worker memory | If Chrome stops the worker during a scan, the mapping can be lost and the scan may need to be restarted. |
| Medium | Scan records have no automatic retention job | The database can continue to accumulate scans. Add a reviewed retention policy before operating at scale. |
| Medium | Suggestion requests may include a page excerpt | When the optional Anthropic key is configured, selected element information can be sent to Anthropic. Keep the user notice aligned with the deployment. |
| Low | Shared types still export realtime event payload names | The current scan flow uses database polling, not an SSE/realtime route. Remove or repurpose the unused type if the shared contract is next changed. |

## Security concerns

| Risk | Evidence | Current mitigation | Remaining gap |
|---|---|---|---|
| Broad page access | Extension manifest and content script | The user installs and enables the extension; external message origins are allowlisted | Explain the permission scope clearly and review before distribution |
| Cross-account data access | Scan, transformation, and site-rule handlers | Clerk identity or token lookup plus account-scoped queries | No automated authorization tests exist |
| Page excerpt sent to an external provider | Suggestion route and generator | Only sent when the optional key is set and a suggestion is requested | Keep the user-facing privacy notice aligned with the deployment |
| Legacy database artifact | `apps/web/dev.db` | The active Prisma schema uses PostgreSQL | File is unused, is not migrated, and is not a backup |

## Performance and scaling concerns

| Concern | Current behavior | Scaling risk | Suggested follow-up |
|---|---|---|---|
| Scan polling | One request about every 1.5 seconds while the scan is active | More simultaneous scans increase database reads | Measure before changing the interval or adding a push channel |
| Large scanned pages | The content script inspects DOM elements and reports component data | DOM work and scan payloads can grow on large pages | Test on large pages and add limits if usage requires them |
| Retained scan records | No cleanup job is present | Database storage grows over time | Define a reviewed retention policy before public use |

## Technical debt

| Item | Location | Risk | Suggested next step |
|---|---|---|---|
| No automated tests or CI | Repository root | Regressions can reach deployment without an automated check | Add focused API, migration, and extension tests |
| Legacy realtime event type names | `packages/shared-types/src/index.ts` | A future contributor may expect a realtime route that no longer exists | Remove the unused interface or document an intended replacement |
| Active scan-to-tab map is in memory | `apps/extension/src/background.ts` | A service-worker restart can interrupt an active scan | Persist the minimum required mapping if this failure is observed |

## Change-sensitive areas

The recorded Git history has only two commits, so the scan's high-churn list is not a useful long-term signal. The scan flow spans the dashboard, several API routes, the service worker, and the content script; validate those pieces together when changing it.

## Before a public launch

- Set production Clerk keys and PostgreSQL connection strings in Vercel.
- Use a separate PostgreSQL database or provider branch for previews.
- Add the deployed site origin to the extension manifest and rebuild the extension.
- Review data retention and privacy details for the actual hosting setup.
- Back up production data before applying a schema migration.

## [ASK USER] Questions

1. None blocking the documented deployment. Production domains, provider accounts, and credentials must be supplied by the project owner in their dashboards.

## Evidence

- `apps/web/src/app/api/token/route.ts`
- `apps/web/src/app/api/scans/[scanId]/route.ts`
- `apps/web/src/app/api/scans/[scanId]/select/route.ts`
- `apps/web/src/app/(dashboard)/transformations/new/page.tsx`
- `apps/web/src/app/api/transformations/generate/route.ts`
- `apps/web/prisma/schema.prisma`
- `apps/web/prisma.config.ts`
- `apps/extension/public/manifest.json`
- `apps/extension/src/background.ts`
- `apps/extension/src/content.ts`
- `apps/extension/tsconfig.json`
- `packages/shared-types/src/index.ts`
- Root and workspace package manifests
