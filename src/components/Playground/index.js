import {useState} from 'react';
import styles from './styles.module.css';

// In-browser client for the DDC MCP streamable-HTTP endpoint. The partner's key
// is held only in component state and sent straight to ddc.changpt.org — never to
// changpt.org or anywhere else. CORS on the endpoint is `allow-origin: *`.
const BASE_URL = 'https://ddc.changpt.org';

// Pull the JSON-RPC object out of a response that may be JSON or an SSE stream.
function parseResponse(contentType, text) {
  const isSse =
    contentType.includes('text/event-stream') ||
    text.startsWith('event:') ||
    text.startsWith('data:') ||
    text.includes('\ndata:');
  if (!isSse) {
    return JSON.parse(text);
  }
  const datas = text
    .split(/\r?\n/)
    .filter((l) => l.startsWith('data:'))
    .map((l) => l.slice(5).trim())
    .filter((d) => d && d !== '[DONE]');
  let last = null;
  for (const d of datas) {
    try {
      const o = JSON.parse(d);
      if (o.jsonrpc || o.result || o.error) last = o;
    } catch {
      /* ignore keep-alives / partial frames */
    }
  }
  return last ?? {};
}

async function mcp(apiKey, method, params, sessionId) {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    Authorization: `Bearer ${apiKey}`,
  };
  if (sessionId) headers['Mcp-Session-Id'] = sessionId;
  const res = await fetch(`${BASE_URL}/mcp`, {
    method: 'POST',
    headers,
    body: JSON.stringify({jsonrpc: '2.0', id: 1, method, params}),
  });
  const sid = res.headers.get('mcp-session-id') || sessionId;
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} — ${text.slice(0, 300)}`);
  }
  const json = parseResponse(res.headers.get('content-type') || '', text);
  if (json.error) {
    throw new Error(json.error.message || JSON.stringify(json.error));
  }
  return {result: json.result, sessionId: sid};
}

// The retrieve tool returns Passage objects; they may arrive as structuredContent
// or as JSON inside a text content part. Try both.
function extractPassages(result) {
  if (!result) return null;
  const fromArrayish = (o) => {
    if (Array.isArray(o)) return o;
    if (Array.isArray(o?.passages)) return o.passages;
    if (Array.isArray(o?.results)) return o.results;
    return null;
  };
  const sc = fromArrayish(result.structuredContent);
  if (sc) return sc;
  if (Array.isArray(result.content)) {
    for (const part of result.content) {
      if (part.type === 'text' && part.text) {
        try {
          const hit = fromArrayish(JSON.parse(part.text));
          if (hit) return hit;
        } catch {
          /* not JSON — fall through to raw render */
        }
      }
    }
  }
  return null;
}

export default function Playground() {
  const [apiKey, setApiKey] = useState('');
  const [query, setQuery] = useState('默照禪的方法');
  const [k, setK] = useState(5);
  const [state, setState] = useState('idle'); // idle | loading | done | error
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function run(e) {
    e.preventDefault();
    if (!apiKey.trim() || !query.trim()) return;
    setState('loading');
    setError('');
    setResult(null);
    try {
      // 1. initialize (handshake); capture a session id if the server issues one.
      const init = await mcp(apiKey.trim(), 'initialize', {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: {name: 'changpt-playground', version: '1'},
      });
      const sid = init.sessionId;
      // 2. initialized notification (best-effort; some servers require it).
      try {
        await fetch(`${BASE_URL}/mcp`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json, text/event-stream',
            Authorization: `Bearer ${apiKey.trim()}`,
            ...(sid ? {'Mcp-Session-Id': sid} : {}),
          },
          body: JSON.stringify({jsonrpc: '2.0', method: 'notifications/initialized'}),
        });
      } catch {
        /* non-fatal */
      }
      // 3. tools/call retrieve
      const call = await mcp(
        apiKey.trim(),
        'tools/call',
        {name: 'retrieve', arguments: {query: query.trim(), k: Number(k) || 5}},
        sid,
      );
      setResult(call.result);
      setState('done');
    } catch (err) {
      setError(err.message || String(err));
      setState('error');
    }
  }

  const passages = extractPassages(result);

  return (
    <div className={styles.playground}>
      <form className={styles.form} onSubmit={run}>
        <label className={styles.field}>
          <span className={styles.label}>API Key</span>
          <input
            className={styles.input}
            type="password"
            placeholder="貼上你的 DDC API Key（Bearer）"
            value={apiKey}
            autoComplete="off"
            onChange={(e) => setApiKey(e.target.value)}
          />
        </label>
        <div className={styles.row}>
          <label className={`${styles.field} ${styles.grow}`}>
            <span className={styles.label}>查詢 Query</span>
            <input
              className={styles.input}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label className={`${styles.field} ${styles.kField}`}>
            <span className={styles.label}>k</span>
            <input
              className={styles.input}
              type="number"
              min="1"
              max="20"
              value={k}
              onChange={(e) => setK(e.target.value)}
            />
          </label>
        </div>
        <button
          className={`button button--primary ${styles.run}`}
          type="submit"
          disabled={state === 'loading' || !apiKey.trim() || !query.trim()}>
          {state === 'loading' ? '檢索中…' : '執行 retrieve'}
        </button>
        <p className={styles.privacy}>
          🔒 金鑰只留在此瀏覽器分頁，請求直接送往 <code>ddc.changpt.org</code>，
          不經過 changpt.org。
        </p>
      </form>

      {state === 'error' && (
        <div className={styles.error}>
          <strong>錯誤：</strong> {error}
        </div>
      )}

      {state === 'done' && (
        <div className={styles.results}>
          {passages && passages.length > 0 ? (
            <>
              <p className={styles.count}>{passages.length} 筆結果</p>
              {passages.map((p, i) => (
                <div className={styles.hit} key={p.section_id || i}>
                  <div className={styles.hitHead}>
                    <span className={styles.hitTitle}>
                      {p.title || p.citation || p.section_id || `#${i + 1}`}
                    </span>
                    {p.score != null && (
                      <span className={styles.score}>
                        {Number(p.score).toFixed(3)}
                      </span>
                    )}
                  </div>
                  {p.snippet && <p className={styles.snippet}>{p.snippet}</p>}
                  {p.citation && <p className={styles.cite}>{p.citation}</p>}
                </div>
              ))}
            </>
          ) : (
            <>
              <p className={styles.count}>原始結果 Raw result</p>
              <pre className={styles.raw}>
                {JSON.stringify(result, null, 2)}
              </pre>
            </>
          )}
        </div>
      )}
    </div>
  );
}
