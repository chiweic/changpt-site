// dashboard-api — Cloudflare Worker that serves high-level KPIs to the /dashboard
// page. It is the ACTUAL access gate: the static page is public, but this Worker
// returns data only for a request bearing a valid Logto access token whose `aud`
// matches this API resource. Secrets (langfuse / app) live here, never in the browser.
//
// Set via `wrangler secret put`:  LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY
// Set in wrangler.toml [vars]:     LOGTO_ENDPOINT, API_RESOURCE, LANGFUSE_HOST,
//                                  APP_API_BASE, ALLOWED_ORIGIN

const CORS = (origin) => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization,content-type',
  'Access-Control-Max-Age': '600',
});

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {'Content-Type': 'application/json', ...CORS(origin)},
  });
}

// ---- Logto JWT verification (RS256 via JWKS, no deps) ----------------------
function b64urlToBytes(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  s += '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(s);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

let JWKS_CACHE = {keys: null, at: 0};
async function getKey(kid, env) {
  if (!JWKS_CACHE.keys || Date.now() - JWKS_CACHE.at > 3600_000) {
    const res = await fetch(`${env.LOGTO_ENDPOINT}/oidc/jwks`);
    JWKS_CACHE = {keys: (await res.json()).keys, at: Date.now()};
  }
  const jwk = JWKS_CACHE.keys.find((k) => k.kid === kid);
  if (!jwk) throw new Error('unknown kid');
  return crypto.subtle.importKey(
    'jwk',
    jwk,
    {name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'},
    false,
    ['verify'],
  );
}

async function verify(token, env) {
  const [h, p, s] = token.split('.');
  if (!h || !p || !s) throw new Error('malformed token');
  const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(h)));
  const key = await getKey(header.kid, env);
  const ok = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    b64urlToBytes(s),
    new TextEncoder().encode(`${h}.${p}`),
  );
  if (!ok) throw new Error('bad signature');
  const claims = JSON.parse(new TextDecoder().decode(b64urlToBytes(p)));
  if (claims.iss !== `${env.LOGTO_ENDPOINT}/oidc`) throw new Error('bad iss');
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!aud.includes(env.API_RESOURCE)) throw new Error('bad aud');
  if (claims.exp && Date.now() / 1000 > claims.exp) throw new Error('expired');
  return claims;
}

// ---- Metric sources (wire to your real endpoints) --------------------------
// TODO: replace with real langfuse + app queries. Langfuse exposes daily metrics
// at GET {LANGFUSE_HOST}/api/public/metrics/daily (basic auth pk:sk). The app
// exposes /health and thread counts. Shape the result to what dashboard.js wants.
async function gatherKpis(env) {
  // Example scaffold — return the shape, filled from real calls:
  // const lf = await fetch(`${env.LANGFUSE_HOST}/api/public/metrics/daily`, {
  //   headers: {Authorization: 'Basic ' + btoa(`${env.LANGFUSE_PUBLIC_KEY}:${env.LANGFUSE_SECRET_KEY}`)},
  // }).then((r) => r.json());
  return {
    tiles: [
      {label: '本月對話串', value: '—', unit: 'threads'},
      {label: '本月訊息', value: '—', unit: 'messages'},
      {label: '平均延遲', value: '—', unit: 'ms'},
      {label: '本月成本', value: '—', unit: 'USD'},
    ],
    daily: [],
  };
}

export default {
  async fetch(request, env) {
    const origin = env.ALLOWED_ORIGIN || 'https://changpt.org';
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') {
      return new Response(null, {headers: CORS(origin)});
    }
    if (url.pathname === '/health') {
      return json({status: 'ok'}, 200, origin);
    }
    if (url.pathname === '/kpis') {
      const auth = request.headers.get('authorization') || '';
      const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      if (!token) return json({error: 'missing token'}, 401, origin);
      try {
        await verify(token, env);
      } catch (e) {
        return json({error: `unauthorized: ${e.message}`}, 401, origin);
      }
      return json(await gatherKpis(env), 200, origin);
    }
    return json({error: 'not found'}, 404, origin);
  },
};
