import Heading from '@theme/Heading';
import styles from './styles.module.css';

/* Defines the category ChanGPT is staking out: 宗教科技 / Religious-tech. */
export default function Manifesto() {
  return (
    <section className={styles.manifesto}>
      <div className="container">
        <p className={styles.kicker}>宗教科技 · Religious-tech</p>
        <Heading as="h2" className={styles.heading}>
          什麼是宗教科技？
        </Heading>
        <p className={styles.lead}>
          宗教科技，是以現代 AI 技術承載並傳遞宗教智慧的實踐。ChanGPT 以 Agentic RAG
          與 MCP，把《法鼓全集》等經典轉化為可語意檢索、可對話、且每則回答都附上經典出處
          的服務——讓千年智慧在數位時代依然<strong>可親、可信、可溯源</strong>。
        </p>
        <p className={styles.sub}>
          這是我們正在開創的領域；聖嚴法師的法教，是第一個應用。
          <br />
          <span className={styles.en}>
            Religious-tech: using a modern AI stack to make sacred wisdom
            searchable, conversational, and citable. ChanGPT is building the
            category — Master Sheng Yen's teachings are where it starts.
          </span>
        </p>
      </div>
    </section>
  );
}
