import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

/* Puts partner access on the front page: pitch + a real curl call + CTA. */
const SNIPPET = `curl -s -X POST https://ddc.changpt.org/mcp \\
  -H "Authorization: Bearer <YOUR_API_KEY>" \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call",
       "params":{"name":"retrieve",
                 "arguments":{"query":"默照禪的方法","k":5}}}'`;

export default function PartnerBand() {
  return (
    <section className={styles.band}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <p className={styles.kicker}>給夥伴 · For partners</p>
          <Heading as="h2" className={styles.heading}>
            用一行指令，接上《法鼓全集》
          </Heading>
          <p className={styles.text}>
            夥伴已透過 MCP 存取我們的檢索服務。開放的 MCP 與 OpenAI 相容 API，讓你把
            grounded 佛法問答與經典語意搜尋直接接進自己的應用。
          </p>
          <div className={styles.actions}>
            <Link className="button button--primary button--lg" to="/docs/overview">
              閱讀夥伴文件
            </Link>
            <Link className={styles.secondary} to="/docs/partner-access">
              DDC MCP 快速上手 →
            </Link>
          </div>
        </div>
        <pre className={styles.code}>
          <code>{SNIPPET}</code>
        </pre>
      </div>
    </section>
  );
}
