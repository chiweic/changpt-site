import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';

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
      <img
        className={styles.wordmark}
        src={useBaseUrl('/img/wordmark.png')}
        alt="ChanGPT — 問中見道"
        width="320"
      />
      <p className={styles.subtitle}>
        帶點禪味的 AI — 佛法問答 · 經典語意搜尋 · 智慧對話
      </p>
      <div className={styles.buttons}>
        <Link
          className="button button--primary button--lg"
          href="https://app.changpt.org">
          線上體驗
        </Link>
        <Link
          className={`button button--outline button--lg ${styles.buttonInk}`}
          to="/docs/partner-access">
          開發者文件
        </Link>
      </div>
    </header>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={siteConfig.title}
      description="ChanGPT — 帶點禪味的 AI。佛法問答、經典語意搜尋，以及 OpenAI 相容的 Partner API。">
      <HomepageHero />
      <main>
        <HomepageFeatures />
      </main>
    </Layout>
  );
}
