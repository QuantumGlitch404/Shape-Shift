# API reference

These routes connect the dashboard to the extension. They are an application API, not a versioned public service. Use the dashboard and extension connection flow instead of sharing a token with another application.

All request bodies are JSON. Extension requests carry the token hash in `Authorization: Bearer <token-hash>`. Dashboard requests use the signed-in Clerk session.

When `SHAPESHIFT_DATABASE_MODE` is not set to `enabled`, the site runs in browser-local demo mode. API endpoints under `/api/*` return HTTP 503 because no server database or account session is configured; the demo dashboard saves its rules in browser local storage instead.

## Authentication

| Credential | Used by | Notes |
| --- | --- | --- |
| Clerk session | Dashboard pages and user actions | The API resolves the account ID from the active session. |
| Extension bearer token hash | Extension scan and sync actions | The extension hashes the one-time token before saving it; the server looks up that hash. |

Routes that accept both forms check that the credentials belong to the same account if both are supplied. A scan or rule ID does not grant access by itself.

## Routes

### Connection token

#### `POST /api/token`

Requires a Clerk session. No request body is needed.

Creates or rotates the account's extension token and returns the raw token once:

```json
{ "token": "copy-this-once" }
```

The database stores only its SHA-256 hash. If the response is lost, create a replacement token and reconnect the extension.

### Scans

#### `POST /api/scans`

Requires a Clerk session. Creates a scan owned by the signed-in account.

```json
{ "url": "https://example.com" }
```

The URL must be parseable. The route derives the hostname and creates a scan with `PENDING` status and an empty component list. A missing URL returns 400.

#### `GET /api/scans/:scanId`

Accepts a Clerk session or extension bearer token. Returns the scan only when it belongs to the resolved account. The response includes parsed `components` and a `selectedIds` array read from `ScanSelection`.

The dashboard calls this route repeatedly while the scan is active. The current interval is about 1.5 seconds.

#### `POST /api/scans/:scanId`

Requires the extension bearer token. Saves discovered component data and changes the scan status to `COMPLETED`.

```json
{ "components": [] }
```

The scan must belong to the token's account.

#### `POST /api/scans/:scanId/select`

Requires the extension bearer token. Adds or removes one selected component:

```json
{ "action": "component_selected", "payload": { "id": "comp_4" } }
```

```json
{ "action": "component_deselected", "payload": "comp_4" }
```

The selection is stored in PostgreSQL. Unsupported actions or malformed payloads return 400.

#### `POST /api/scans/:scanId/confirm`

Accepts a Clerk session or extension bearer token. Confirms the scan for the owning account and changes its status to `CONFIRMED`. No body is required.

### Transformations

#### `GET /api/transformations`

Requires a Clerk session. Returns the signed-in user's transformations and their rules:

```json
{ "transformations": [] }
```

#### `POST /api/transformations`

Requires a Clerk session. Creates or replaces a user's transformation for a domain:

```json
{
  "domain": "example.com",
  "enabled": true,
  "rules": [
    {
      "componentSelector": "header.site-header",
      "componentType": "Header",
      "appliedOp": {
        "type": "restyle",
        "selector": "header.site-header",
        "params": { "styles": { "backgroundColor": "#111111" } }
      }
    }
  ]
}
```

`rules` must be an array. A missing `enabled` value defaults to `true`. Rules are stored under the account and domain pair; saving again replaces the existing rules for that pair.

#### `POST /api/transformations/generate`

Requires a Clerk session. Requests suggestions for a selected component:

```json
{
  "componentType": "Header",
  "selector": "header.site-header",
  "htmlExcerpt": "<header>...</header>"
}
```

Returns `{ "options": [...] }`. The route accepts 25–35 options. Without `ANTHROPIC_API_KEY`, built-in options are returned. When the key is configured, the selected element's type, selector, and supplied HTML excerpt may be sent to Anthropic for suggestions. See [security and privacy notes](./SECURITY_PRIVACY.md).

#### `GET /api/transformations/client-sync?domain=example.com`

Requires the extension bearer token. Returns the enabled state and rules for the token owner's domain:

```json
{ "enabled": true, "rules": [] }
```

If that account has no transformation for the domain, the route returns `{ "enabled": false, "rules": [] }`.

### Custom site rules

Every method on `/api/site-rules` requires a Clerk session. Domains are normalized to a hostname.

#### `GET /api/site-rules`

Returns the signed-in user's saved CSS rules as `{ "rules": [...] }`.

#### `POST /api/site-rules`

Creates a rule. The selector is limited to 512 characters; CSS declarations are limited to 4,000 characters and must not include braces.

```json
{
  "domain": "example.com",
  "selector": "header.site-header",
  "css": "background: #111; color: #eee"
}
```

To edit an existing rule, include its `ruleId`. An edit cannot change the rule's domain.

#### `PATCH /api/site-rules`

Pauses or enables all rules for a domain:

```json
{ "domain": "example.com", "enabled": false }
```

#### `DELETE /api/site-rules`

Deletes one rule:

```json
{ "ruleId": "rule-id" }
```

If that was the transformation's last rule, the empty transformation is removed as well.

## Error responses

Routes return JSON error messages. Common status codes are:

| Status | Meaning |
| --- | --- |
| 400 | Missing or invalid input |
| 401 | No valid session or extension token |
| 403 | The session and token resolve to different accounts |
| 404 | The requested scan, rule, or transformation is not available to this account |
| 500 | The operation failed on the server; check server logs |

Production responses should not contain secrets or stack traces. For deployment steps and environment variables, see [the Vercel deployment guide](./DEPLOYMENT_VERCEL.md).
