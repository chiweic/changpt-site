import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import HomepageFeatures from '@site/src/components/HomepageFeatures';
import Manifesto from '@site/src/components/Manifesto';
import ArchiveStats from '@site/src/components/ArchiveStats';
import PartnerBand from '@site/src/components/PartnerBand';

import styles from './index.module.css';

function HomepageHero() {
  return (
    <header className={styles.hero}>
      <img
        className={styles.enso}
        src={useBaseUrl('/img/logo.png')}
        alt=""
        width="170"
      />
      <p className={styles.eyebrow}>宗教科技 · Religious-tech</p>
      <img
        className={styles.wordmark}
        src={useBaseUrl('/img/wordmark.png')}
        alt="ChanGPT — 問中見道"
        width="320"
      />
      <p className={styles.subtitle}>
        以 AI 推進宗教科技——讓經典智慧可檢索、可對話、可溯源。
      </p>
      <div className={styles.buttons}>
        <Link
          className="button button--primary button--lg"
          href="https://app.changpt.org">
          線上體驗
        </Link>
        <Link
          className={`button button--outline button--lg ${styles.buttonInk}`}
          to="/docs/overview">
          夥伴文件
        </Link>
      </div>
    </header>
  );
}

// The corpora ChanGPT retrieves over. 法鼓全集 is live today; others are being
// rolled out — the trailing 持續擴充 signals growing coverage without hard-claiming
// every source is available now.
const CORPORA = [
  '法鼓全集',
  'CBETA 大藏經',
  '星雲大師',
  'YouTube 開示',
  '七葉佛教書舍',
  '持續擴充',
];

function CorpusStrip() {
  // Duplicate the list so the marquee can loop seamlessly (-50% = one full set).
  const loop = [...CORPORA, ...CORPORA];
  return (
    <div className={styles.marquee} aria-label="典藏來源 Corpora">
      <div className={styles.marqueeTrack}>
        {loop.map((item, i) => (
          <span
            key={i}
            className={styles.corpusItem}
            aria-hidden={i >= CORPORA.length ? true : undefined}>
            {item}
            <span className={styles.corpusSep} aria-hidden="true">
              ·
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function BlogBand() {
  return (
    <section className={styles.blogBand}>
      <div className="container">
        <Heading as="h2" className={styles.blogHeading}>
          網誌與更新
        </Heading>
        <p className={styles.blogText}>
          產品消息、開發隨筆與 roadmap——我們在網誌上分享思考與進展。
        </p>
        <Link className="button button--outline button--lg" to="/blog">
          前往網誌
        </Link>
      </div>
    </section>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={siteConfig.title}
      description="ChanGPT — 以 AI 推進宗教科技（Religious-tech）。佛法問答、經典語意搜尋，以及開放的 MCP / Partner API。">
      <HomepageHero />
      <CorpusStrip />
      <main>
        <Manifesto />
        <ArchiveStats />
        <HomepageFeatures />
        <PartnerBand />
        <BlogBand />
      </main>
    </Layout>
  );
}
