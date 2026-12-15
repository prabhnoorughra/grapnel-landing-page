import { ArrowUp, Plus } from "lucide-react";
import Markets from "./_startup/markets";
import Operations from "./_startup/operations";
import Guide from "./_startup/guide";
import s from "./_startup/site.module.css";

export const metadata = {
  title: "Grapnel — One investing API for fintech teams",
  description: "Build stock, ETF and spot crypto experiences inside your fintech app with one investing API. Explore the simulated developer preview and Grapnel’s market vision.",
};

const questions = [
  ["Who is Grapnel for?", "Fintech teams building investing into a banking app, wallet or other financial product. Customers stay in your interface. Your server talks to Grapnel."],
  ["Where can customers trade with real money?", "Live trading isn’t available in any country. The developer preview simulates US stocks, an ETF and spot crypto pairs at fixed prices. No order reaches a broker, exchange or blockchain."],
  ["Are perpetuals and options available?", "No. We’re exploring both as extensions of the investing API. Neither is part of the preview, and there’s no announced launch date."],
  ["How would stablecoins fit in?", "We’re exploring stablecoins as a way to fund or settle investments, not as a trading market. The preview uses virtual USD. It doesn’t accept deposits or withdrawals."],
  ["How do I try the API?", "The interactive guide uses local examples and needs no key. Calling the API from your server requires a test key with the right permissions. There’s no public self-service signup."],
  ["How can we try a partial fill?", "Use TEST.PARTIAL as the symbol in a simulated order for two units. One fills immediately and the other 15 seconds later. Cancel between fills to check that your app preserves the first unit."],
];

export default function Home() {
  return <main id="main" className={s.site}>
    <Markets/>
    <Operations/>
    <div id="developers"/>
    <div id="access"/>
    <Guide/>
    <div id="scenarios"/>
    <section className={s.faq} id="faqs">
      <h2>Questions<br/>and answers.</h2>
      <div>{questions.map(([title,answer])=><details key={title}>
        <summary>{title}<Plus size={19} aria-hidden="true"/></summary>
        <p>{answer}</p>
      </details>)}</div>
    </section>
    <div className={s.end}>
      <div className={s.links}>
        <div>
          <a href="#top"><img src="/grapnel.png" width="146" height="37" alt="Grapnel"/></a>
          <p>Investing infrastructure for fintech teams.</p>
        </div>
        <div><h3>Platform</h3><a href="#markets">Markets and funding</a><a href="#how-it-works">How it works</a><a href="#dashboard">Dashboard</a></div>
        <div><h3>Developers</h3><a href="#developers">Integration guide</a><a href="#order">Order example</a><a href="#faqs">FAQ</a></div>
        <a href="#top">Back to top <ArrowUp size={16}/></a>
      </div>
      <div className={s.legal}><span>© 2026 Grapnel</span><span>Developer preview only. No live trading.</span></div>
    </div>
  </main>;
}
