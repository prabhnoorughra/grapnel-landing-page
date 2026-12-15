import { ArrowDown, ArrowDownRight, ArrowUp } from "lucide-react";
import Field from "./field";
import Flow from "./flow";
import Guide from "./guide";
import s from "./atlas.module.css";

export default function Atlas() {
  return <main className={s.atlas}>
    <section className={s.cover}>
      <Field/>
      <div className={s.mast} role="navigation" aria-label="Main">
        <a href="#top"><img src="/grapnel.png" width="136" height="34" alt="Grapnel"/></a>
        <a href="#markets">Instruments</a>
        <a href="#guide">API guide <ArrowDownRight size={16}/></a>
      </div>
      <div className={s.heroText}>
        <h1>Investing,<br/>embedded<span>.</span></h1>
        <p>Build stock and spot crypto investing into your app with one API. Available in test mode only, with virtual dollars and fixed prices.</p>
        <a href="#flow" className={s.start}>Trace a test order <ArrowDown size={18}/></a>
      </div>
    </section>
    <Flow/>
    <Guide/>
    <section className={s.markets} id="markets">
      <div className={s.lead}>
        <h2>Test instruments</h2>
        <p>Prices are fixed, not market quotes. List symbols and quantity precision with <code>GET /v1/instruments?provider=simulator</code>.</p>
      </div>
      <div className={s.list}>
        <p><span>US stocks & ETF</span>AAPL &nbsp; MSFT &nbsp; NVDA &nbsp; AMZN &nbsp; GOOGL &nbsp; META &nbsp; TSLA &nbsp; SPY</p>
        <p><span>Spot crypto</span>BTC-USD &nbsp; ETH-USD &nbsp; SOL-USD</p>
        <p><span>Special cases</span>TEST.REJECT &nbsp; TEST.PARTIAL &nbsp; TEST.SLOW</p>
      </div>
    </section>
    <div className={s.bottom}>
      <img src="/grapnel.png" width="136" height="34" alt="Grapnel"/>
      <span>Test mode only. No live trading.</span>
      <a href="#top">Back to top <ArrowUp size={16}/></a>
    </div>
  </main>;
}
