import Hero from "./hero";
import Walkthrough from "./walkthrough";
import { ArrowUp, Plus } from "lucide-react";
import s from "./hybrid.module.css";

const cases = [
  ["Rejected","TEST.REJECT","The order is rejected with provider_refused. Confirm your app leaves cash and holdings unchanged."],
  ["Delayed","TEST.SLOW","The order stays open for 15 seconds before it fills. Try cancelling during the wait and check the final status."],
  ["Partial fill","TEST.PARTIAL","Order two units. One fills now, the other 15 seconds later. Cancel between fills and check that your app still shows the first unit."],
];

export default function Hybrid({variant}) {
  return <main id="main" className={s.site}>
    <div id="headline"/>
    <Hero variant={variant}/>
    <div id="developers"/>
    <div id="access"/>
    <div id="how-it-works"/>
    <Walkthrough/>
    <div id="products"/>
    <div id="faqs"/>
    <section className={s.scenarios} id="scenarios">
      <div>
        <h2>Test the <br/>exceptions.</h2>
        <p>Swap AAPL for one of these test symbols to reproduce an order that doesn’t fill right away.</p>
      </div>
      <div>
        {cases.map(([name,symbol,copy],i)=><details key={symbol}>
          <summary>
            <svg viewBox="0 0 34 32" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="M2 29L17 3 32 29Z" strokeDasharray={i===1?"3 2":undefined}/>
              <path d={["M8 19L26 19","M17 3L17 29","M2 29L17 3 17 29Z"][i]} fill={i===2?"currentColor":"none"}/>
            </svg>
            {name} <code>{symbol}</code><Plus size={19}/>
          </summary>
          <p>{copy}</p>
        </details>)}
      </div>
    </section>
    <div className={s.end}>
      <img src="/grapnel.png" alt="Grapnel" width="124" height="31"/>
      <span>Test mode only. No live trading.</span>
      <a href="#top">Back to top <ArrowUp size={16}/></a>
    </div>
  </main>;
}
