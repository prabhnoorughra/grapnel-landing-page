import localFont from "next/font/local";
import Exhibit from "./exhibit";
import Order from "./order";
import { ArrowUp, Plus } from "lucide-react";
import s from "./folio.module.css";

const display=localFont({
  src:[
    {path:"./instrument-serif-latin-400-normal.woff2",weight:"400",style:"normal"},
    {path:"./instrument-serif-latin-400-italic.woff2",weight:"400",style:"italic"}
  ],
  variable:"--folio",
});

export default function Folio() {
  return <main className={`${s.folio} ${display.variable}`}>
    <Exhibit/>
    <Order/>
    <section className={s.cases} id="cases">
      <div className={s.kicker}>Fig. 03 &nbsp; / &nbsp; Test instruments</div>
      <h2>What if it <em>doesn’t fill?</em></h2>
      <div className={s.notes}>
        <p>Change the symbol in your test order to see how your app handles a refusal, a wait or a partial fill.</p>
        <div>
          {[
            ["TEST.REJECT","Rejected","The simulator returns provider_refused as the rejection reason. Nothing fills and the cash balance stays the same."],
            ["TEST.SLOW","Delayed","The order stays open for 15 seconds before it fills. Try cancelling the order during that window."],
            ["TEST.PARTIAL","Partially filled","Buy two units. The first fills immediately, the second 15 seconds later. Cancel in between and the first fill remains."],
          ].map(([symbol,title,copy],i)=><details key={symbol}>
            <summary><span className={s.disc} data-kind={i}/><span>{title}</span><code>{symbol}</code><Plus size={18}/></summary>
            <p>{copy}</p>
          </details>)}
        </div>
      </div>
    </section>
    <div className={s.colophon}>
      <span>Grapnel &nbsp; / &nbsp; Test mode only. No live trading.</span>
      <a href="#top">Back to top <ArrowUp size={15}/></a>
    </div>
  </main>;
}
