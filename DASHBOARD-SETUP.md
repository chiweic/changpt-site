# Dashboard setup (Goal 3) — what you must provision

The `/dashboard` page and the `dashboard-worker/` skeleton are built, but the
dashboard stays in "login / demo" mode until the pieces below exist. The static
page is public; **the Worker is the real gate** — it returns metrics only for a
valid Logto token, so no data leaks without login.

## Architecture

```
browser (/dashboard)  ──Logto login (PKCE)──►  auth.changpt.org  (Logto)
        │  access_token (aud = dashboard-api)
        ▼
  dashboard-api.changpt.org  (Cloudflare Worker)  ──►  langfuse + app.changpt.org
        holds secrets, verifies the token, returns KPIs
```

## 1. Logto — register a SPA app + an API resource

In the Logto admin (auth.changpt.org):

1. **Applications → Create → Single Page App.**
   - Redirect URI: `https://changpt.org/dashboard`
   - Post sign-out URI: `https://changpt.org/dashboard`
   - CORS allowed origins: `https://changpt.org`
   - Copy the **App ID**.
2. **API Resources → Create.**
   - API identifier: `https://dashboard-api.changpt.org` (this is the `resource`
     the browser requests and the `aud` the Worker checks — it's an identifier,
     not a URL that must resolve).
3. Put the App ID into `src/lib/dashboardAuth.js` → `DASH_CONFIG.appId`. Confirm
   `resource` and `apiBase` there match step 2 / the Worker hostname.

## 2. Cloudflare — deploy the Worker

```bash
cd dashboard-worker
npm install
npx wrangler login                       # if not already
npx wrangler secret put LANGFUSE_PUBLIC_KEY
npx wrangler secret put LANGFUSE_SECRET_KEY
npx wrangler deploy
```

- Add a DNS record so `dashboard-api.changpt.org` routes to the Worker (the
  `custom_domain` route in `wrangler.toml` handles this on deploy; otherwise add
  it in the Cloudflare dashboard).
- Edit `[vars]` in `wrangler.toml`: set `LANGFUSE_HOST` to your langfuse URL and
  confirm `APP_API_BASE`.

## 3. Wire real metrics

In `dashboard-worker/src/index.js`, `gatherKpis()` currently returns the empty
shape. Fill it from:

- **langfuse** — `GET {LANGFUSE_HOST}/api/public/metrics/daily` with basic auth
  `pk:sk` for traces / cost / latency. (langfuse/OTEL isn't wired into the app
  yet — start with what exists.)
- **app.changpt.org** — `/health`, thread/message counts.

Return `{ tiles: [{label,value,unit}], daily: [{date,value}] }` — the page renders
that verbatim. To add real charts later, use the **dataviz skill** rather than the
placeholder bar list in `dashboard.js`.

## Decisions still open

- **Which KPIs matter first?** The four tiles are placeholders (threads, messages,
  latency, cost) — tell me the real set and I'll shape the page + Worker to them.
- **langfuse hostname / auth** — needed for the `[vars]` + secrets above.
- **Who may log in?** Access is whoever Logto lets authenticate; if you want to
  restrict to specific users/roles, add a role check in `verify()` (claims.roles).
