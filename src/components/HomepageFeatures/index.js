import useBaseUrl from '@docusaurus/useBaseUrl';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

/* The four brand pillars from the ChanGPT brand sheet — gold icons on ink.
   Copy is capability + proof: what each pillar actually does. */
const FeatureList = [
  {
    icon: '/img/feat-zen.png',
    title: '禪意智慧',
    subtitle: '回歸本心',
    description: '以禪的態度回應——清楚、簡明、安住當下，不喧嘩、不虛構。',
  },
  {
    icon: '/img/feat-ai.png',
    title: 'AI 技術',
    subtitle: '精準溯源',
    description: 'Agentic RAG 檢索增強生成，每則回答都附上經典出處與引用。',
  },
  {
    icon: '/img/feat-sutra.png',
    title: '佛法經典',
    subtitle: '語意檢索',
    description: '語意搜尋《法鼓全集》110 冊聖嚴法師著作，段落與章節脈絡俱全。',
  },
  {
    icon: '/img/feat-heart.png',
    title: '慈悲關懷',
    subtitle: '開放共善',
    description: '開放 MCP 與 Partner API，與更多夥伴一起利益眾生。',
  },
];

function Feature({icon, title, subtitle, description}) {
  return (
    <div className="col col--3">
      <div className={styles.feature}>
        <img src={useBaseUrl(icon)} alt="" className={styles.featureIcon} />
        <Heading as="h3" className={styles.featureTitle}>
          {title}
        </Heading>
        <p className={styles.featureSubtitle}>{subtitle}</p>
        <p className={styles.featureDescription}>{description}</p>
      </div>
    </div>
  );
}

export default function HomepageFeatures() {
  return (
    <section className={styles.featureBand}>
      <div className="container">
        <Heading as="h2" className={styles.bandHeading}>
          我們做什麼
        </Heading>
        <p className={styles.bandKicker}>What ChanGPT does</p>
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
