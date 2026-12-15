import { ArrowRight } from "lucide-react";
import { docs } from "./links";
import s from "./site.module.css";

const snippet = `const grapnel = new Grapnel({ apiKey: process.env.GRAPNEL_API_KEY });

const markets = await grapnel.markets.list({ type: 'stocks_etfs' });
const quote = await grapnel.trades.quote({
  instrumentId: markets[0].id,
  side: 'buy',
  notional: '100.00',
});`;

export default function Guide() {
  return <section className={s.guide} id="developers">
    <div className={s.story}>
      <h2>Simple to integrate. Built to scale with your product.</h2>
      <div className={s.features}>
        <span>REST API</span><span>Webhooks</span><span>Embeddable flows</span>
      </div>
      <a href={docs}>Developer docs <ArrowRight size={16}/></a>
    </div>
    <div className={s.editor}>
      <div><i/><i/><i/>quote.ts</div>
      <pre tabIndex={0} aria-label="Code example"><code>{snippet.split(/(\b(?:const|await|new)\b|'[^']*')/g).map((part,i) =>
        i%2 ? <span key={i} className={part.startsWith("'")?s.string:s.keyword}>{part}</span> : part
      )}</code></pre>
    </div>
  </section>;
}
