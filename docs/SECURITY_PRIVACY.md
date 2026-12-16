# Security and privacy notes

This document describes behavior visible in the current code. It is not a security audit or legal advice. Review the live deployment settings and privacy policy before inviting public users.

## What the app stores

When `SHAPESHIFT_DATABASE_MODE=demo` is explicitly selected, rules stay in the current browser's local storage. There is no account, cloud database, or extension API connection. Clearing that browser's site data removes the demo rules.

PostgreSQL holds:

- The account ID and SHA-256 hash for the extension connection token.
- Scan URL, hostname, status, detected component data, and selected component IDs.
- Each account's transformations and CSS rules.

The extension stores its token hash, site-rule cache, and backend origin in Chrome local storage. The extension applies CSS in the current browser; it does not change the original website's server or other visitors' pages.

The project has no automatic scan or account-data retention job. Do not treat the current prototype as providing a user data export or deletion workflow.

## Connection token

The website generates a random token and stores its SHA-256 hash. It returns the raw token once. The extension hashes the pasted token before saving it and sends the hash as a Bearer value.

Creating a replacement token updates the account's stored hash, which invalidates the previous token. Disconnecting from the extension popup removes the local hash only; it does not rotate the server-side token. If a token may have been exposed, create a replacement in Settings.

## Account boundaries

- Clerk supplies the account identity for dashboard requests.
- Extension requests resolve the account from the token hash.
- Scan and transformation queries include the account ID.
- A scan or rule ID by itself is not intended to grant access.

For account-backed mode, keep Clerk credentials and PostgreSQL URLs in environment-variable settings. Never commit `.env` files or place secret values in client-side code.

## Extension permissions

The manifest requests access to all websites so the extension can inspect selected pages and apply saved rules. The content script runs on pages matching `<all_urls>`. Users should install the extension only if they understand this access.

The external messaging allowlist is separate: `externally_connectable.matches` determines which website origins can initiate messages to the extension. Keep that list limited to local development and the production site that you control. Do not add a wildcard for all Vercel preview URLs.

## Page data and optional suggestions

The scanner reads DOM elements in the page where the user starts a scan. Scan results can include the page URL, domain, CSS selector, bounding box, and short text or HTML excerpts used to identify an element.

When `ANTHROPIC_API_KEY` is configured and a user requests suggestions, the server may send the selected component type, selector, and supplied HTML excerpt to Anthropic. Without the key, the app uses built-in suggestion presets. Avoid scanning pages that contain secrets or information you would not want saved or sent to an external service.

## Database and deployment

The active Prisma schema uses PostgreSQL. The legacy `apps/web/dev.db` SQLite file is not read by the application, and PostgreSQL migrations do not import it. Do not use that file as a production backup.

Use separate PostgreSQL databases or provider branches and separate environment variables for Preview and Production. Vercel runs migrations as part of the web build, so a Preview deployment must not use the production database URL.

## Known gaps

- The extension has broad host permissions.
- There is no automated test suite, CI workflow, or third-party security review in the repository.
- Scan records have no scheduled deletion.
- The extension keeps its active scan-to-tab mapping in service-worker memory.
- The API is an internal application API, not a versioned public contract.

See [the deployment guide](./DEPLOYMENT_VERCEL.md) before publishing. The current user-facing notice is served at `/privacy`.
