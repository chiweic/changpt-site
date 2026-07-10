import Heading from '@theme/Heading';
import styles from './styles.module.css';

// 典藏規模 — per-archive stat tiles. Figures counted from the source repos:
//   法鼓全集   ~/repo/crawler/data/faguquanji.valid.jsonl (+ wisbook.jsonl:
//              104 冊 / 790 章 — the shengyen.org free-books edition, same master)
//   CBETA      ~/repo/cbeta_mcp/data/cbeta_juans.jsonl (印順/太虛/演培/呂澂)
//   星雲大師   ~/repo/crawler/data/hsingyun.jsonl (佛教叢書 subset, not the 365-冊 全集)
//   YouTube    ~/repo/crawler/data/videos_ddmtv01|ddmtv02|ddmmedia1321.jsonl
//   七葉書舍   ~/repo/crawler/data/book853.valid.jsonl (book853_mcp)
// `status: 'soon'` would add a 即將推出 pill; all are live today.
const ARCHIVES = [
  {
    name: '法鼓全集',
    sub: '聖嚴法師 · 法鼓全集＋wisbook',
    status: 'live',
    stats: [
      {value: '110', unit: '冊'},
      {value: '4,071', unit: '章'},
      {value: '28,953', unit: '頁'},
      {value: '+104', unit: 'wisbook 冊'},
    ],
  },
  {
    name: 'CBETA 大藏經',
    sub: '印順・太虛・演培・呂澂',
    status: 'live',
    stats: [
      {value: '4', unit: '家'},
      {value: '94', unit: '部'},
      {value: '2,172', unit: '卷'},
    ],
  },
  {
    name: '星雲大師',
    sub: '佛教叢書',
    status: 'live',
    stats: [
      {value: '28', unit: '冊'},
      {value: '1,133', unit: '篇'},
    ],
  },
  {
    name: 'YouTube 開示',
    sub: '法鼓山頻道',
    status: 'live',
    stats: [
      {value: '1,515', unit: '部'},
      {value: '25,596', unit: '分鐘'},
    ],
  },
  {
    name: '七葉佛教書舍',
    sub: '社群佛教書庫',
    status: 'live',
    stats: [
      {value: '84', unit: '家'},
      {value: '707', unit: '部'},
      {value: '9,659', unit: '章'},
    ],
  },
];

function Stat({value, unit}) {
  return (
    <div className={styles.stat}>
      <span className={styles.statValue}>{value ?? '—'}</span>
      <span className={styles.statUnit}>{unit}</span>
    </div>
  );
}

export default function ArchiveStats() {
  return (
    <section className={styles.section}>
      <div className="container">
        <p className={styles.kicker}>典藏規模 · Archives at a glance</p>
        <Heading as="h2" className={styles.heading}>
          可檢索的典藏
        </Heading>
        <div className={styles.grid}>
          {ARCHIVES.map((a) => (
            <div className={styles.tile} key={a.name}>
              <div className={styles.tileHead}>
                <span className={styles.tileName}>{a.name}</span>
                {a.status === 'soon' && (
                  <span className={styles.pill}>即將推出</span>
                )}
              </div>
              <span className={styles.tileSub}>{a.sub}</span>
              <div className={styles.stats}>
                {a.stats.map((s) => (
                  <Stat key={s.unit} {...s} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
