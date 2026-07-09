import {useEffect, useState} from 'react';
import Layout from '@theme/Layout';
import BrowserOnly from '@docusaurus/BrowserOnly';
import Heading from '@theme/Heading';
import {
  DASH_CONFIG,
  isConfigured,
  handleCallbackIfPresent,
  startLogin,
  logout,
  fetchKpis,
} from '@site/src/lib/dashboardAuth';
import styles from './dashboard.module.css';

// Shape the Worker's /kpis endpoint should return. Shown as demo data until the
// Worker + Logto are wired (see DASHBOARD-SETUP.md).
const DEMO = {
  tiles: [
    {label: '本月對話串', value: '—', unit: 'threads'},
    {label: '本月訊息', value: '—', unit: 'messages'},
    {label: '平均延遲', value: '—', unit: 'ms'},
    {label: '本月成本', value: '—', unit: 'USD'},
  ],
  daily: [], // [{date:'2026-07-01', value: 42}, ...]
};

function Tiles({tiles}) {
  return (
    <div className={styles.tiles}>
      {tiles.map((t) => (
        <div className={styles.tile} key={t.label}>
          <span className={styles.tileLabel}>{t.label}</span>
          <span className={styles.tileValue}>
            {t.value}
            {t.unit && <span className={styles.tileUnit}> {t.unit}</span>}
          </span>
        </div>
      ))}
    </div>
  );
}

// Deliberately a plain single-hue bar list, not a chart lib: headline magnitude
// per day. Swap for a real chart (dataviz skill) once metrics are live.
function DailyBars({daily}) {
  if (!daily || daily.length === 0) {
    return <p className={styles.muted}>尚無每日資料。</p>;
  }
  const max = Math.max(...daily.map((d) => d.value), 1);
  return (
    <div className={styles.bars}>
      {daily.map((d) => (
        <div className={styles.barRow} key={d.date}>
          <span className={styles.barDate}>{d.date.slice(5)}</span>
          <div className={styles.barTrack}>
            <div
              className={styles.barFill}
              style={{width: `${(d.value / max) * 100}%`}}
            />
          </div>
          <span className={styles.barVal}>{d.value}</span>
        </div>
      ))}
    </div>
  );
}

function DashboardInner() {
  const [state, setState] = useState('loading'); // loading | login | ready | error
  const [data, setData] = useState(DEMO);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      // Logto not configured yet → show the login screen with a setup note.
      if (!isConfigured()) {
        setState('login');
        return;
      }
      try {
        const token = await handleCallbackIfPresent();
        if (!token) {
          setState('login');
          return;
        }
        try {
          setData(await fetchKpis(token));
          setDemo(false);
        } catch {
          // Authenticated but the Worker isn't answering yet: show demo data.
          setData(DEMO);
          setDemo(true);
        }
        setState('ready');
      } catch (e) {
        setError(e.message || String(e));
        setState('error');
      }
    })();
  }, []);

  if (state === 'loading') {
    return <p className={styles.muted}>載入中…</p>;
  }

  if (state === 'login') {
    return (
      <div className={styles.gate}>
        <Heading as="h1" className={styles.gateTitle}>
          營運儀表板
        </Heading>
        <p className={styles.muted}>此頁需登入。資料僅在通過 Logto 驗證後載入。</p>
        <button
          className="button button--primary button--lg"
          disabled={!isConfigured()}
          onClick={() => startLogin()}>
          使用 Logto 登入
        </button>
        {!isConfigured() && (
          <p className={styles.setupNote}>
            ⚙️ 尚未設定：請在 Logto 建立 SPA 應用並於{' '}
            <code>src/lib/dashboardAuth.js</code> 填入 <code>appId</code>，
            並部署 <code>dashboard-worker/</code>（見 <code>DASHBOARD-SETUP.md</code>）。
          </p>
        )}
      </div>
    );
  }

  if (state === 'error') {
    return (
      <div className={styles.gate}>
        <p className={styles.err}>登入或載入失敗：{error}</p>
        <button className="button button--secondary" onClick={() => logout()}>
          重試
        </button>
      </div>
    );
  }

  return (
    <div className={styles.dash}>
      <div className={styles.head}>
        <Heading as="h1" className={styles.gateTitle}>
          營運儀表板
        </Heading>
        <button className={styles.logout} onClick={() => logout()}>
          登出
        </button>
      </div>
      {demo && (
        <p className={styles.demoBanner}>
          示範資料 — 尚未接上 <code>{DASH_CONFIG.apiBase}</code>。
        </p>
      )}
      <Tiles tiles={data.tiles} />
      <Heading as="h2" className={styles.sectionH}>
        每日活動
      </Heading>
      <DailyBars daily={data.daily} />
    </div>
  );
}

export default function Dashboard() {
  return (
    <Layout title="營運儀表板" description="ChanGPT operations dashboard (protected)">
      <main className="container margin-vert--lg">
        <BrowserOnly fallback={<p>載入中…</p>}>
          {() => <DashboardInner />}
        </BrowserOnly>
      </main>
    </Layout>
  );
}
