// Minimal Logto (OIDC authorization-code + PKCE) client for the dashboard SPA.
// Public client — no secret; PKCE protects the code exchange. All browser APIs
// are touched only inside functions so this module is safe to import under SSR.
//
// TODO(setup): after registering a SPA app + API resource in Logto
// (auth.changpt.org), fill `appId` and confirm `resource` / `apiBase`. See
// DASHBOARD-SETUP.md.
export const DASH_CONFIG = {
  logtoEndpoint: 'https://auth.changpt.org',
  appId: 'REPLACE_WITH_LOGTO_SPA_APP_ID',
  // API resource indicator registered in Logto for the dashboard Worker.
  resource: 'https://dashboard-api.changpt.org',
  scope: 'openid profile',
  // The Worker that serves KPIs (deploy dashboard-worker/). Until it exists the
  // page falls back to clearly-labelled demo data.
  apiBase: 'https://dashboard-api.changpt.org',
};

const TOKEN_KEY = 'changpt_dash_token';
const VERIFIER_KEY = 'changpt_dash_pkce';

export function isConfigured() {
  return DASH_CONFIG.appId && !DASH_CONFIG.appId.startsWith('REPLACE_');
}

function redirectUri() {
  return `${window.location.origin}/dashboard`;
}

function b64url(bytes) {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sha256(str) {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
}

function randomString(len) {
  const a = new Uint8Array(len);
  crypto.getRandomValues(a);
  return b64url(a.buffer).slice(0, len);
}

export function getToken() {
  try {
    const t = JSON.parse(localStorage.getItem(TOKEN_KEY));
    if (t && t.expires_at && Date.now() > t.expires_at) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return t || null;
  } catch {
    return null;
  }
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  window.location.href = `${window.location.origin}/dashboard`;
}

export async function startLogin() {
  const verifier = randomString(64);
  const challenge = b64url(await sha256(verifier));
  sessionStorage.setItem(VERIFIER_KEY, verifier);
  const p = new URLSearchParams({
    client_id: DASH_CONFIG.appId,
    response_type: 'code',
    redirect_uri: redirectUri(),
    scope: DASH_CONFIG.scope,
    resource: DASH_CONFIG.resource,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });
  window.location.href = `${DASH_CONFIG.logtoEndpoint}/oidc/auth?${p}`;
}

// If we've just come back from Logto (?code=...), exchange it for a token.
// Otherwise return any stored token.
export async function handleCallbackIfPresent() {
  const url = new URL(window.location.href);
  const code = url.searchParams.get('code');
  if (!code) return getToken();

  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  const res = await fetch(`${DASH_CONFIG.logtoEndpoint}/oidc/token`, {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: DASH_CONFIG.appId,
      redirect_uri: redirectUri(),
      code,
      code_verifier: verifier || '',
      resource: DASH_CONFIG.resource,
    }),
  });
  window.history.replaceState({}, '', redirectUri()); // strip ?code from the URL
  sessionStorage.removeItem(VERIFIER_KEY);
  if (!res.ok) throw new Error(`Token exchange failed (${res.status})`);
  const t = await res.json();
  t.expires_at = Date.now() + ((t.expires_in || 3600) - 60) * 1000;
  localStorage.setItem(TOKEN_KEY, JSON.stringify(t));
  return t;
}

export async function fetchKpis(token) {
  const res = await fetch(`${DASH_CONFIG.apiBase}/kpis`, {
    headers: {Authorization: `Bearer ${token.access_token}`},
  });
  if (!res.ok) throw new Error(`KPI fetch failed (${res.status})`);
  return res.json();
}
