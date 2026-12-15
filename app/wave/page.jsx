import { ArrowDownRight, ArrowRight, ArrowUp, Plus } from "lucide-react";
import Header from "../header";
import Mesh from "../mesh";
import Example from "../example";

const steps = [
  ["Open a test account", "Create a customer, then open an account with the simulator. It starts with $100,000 in virtual USD.", "POST /v1/provider-accounts"],
  ["Place an order", "Send a market or limit order. The API returns a pending order. Retry with the same idempotency key to avoid placing it twice.", "POST /v1/orders"],
  ["Track each change", "Read the order’s history or subscribe to signed webhooks. Check the fills, cash balance and positions after execution.", "GET /v1/orders/{id}/history"],
];

const questions = [
  ["Does Grapnel support live trading?", "No. Orders stay in the simulator. No money moves, and no order reaches a broker, exchange or blockchain."],
  ["Where do the prices come from?", "The simulator uses fixed, fictional prices. Buys fill at the ask and sells at the bid. A limit order that can’t fill at that price stays open until you cancel it."],
  ["Can I test a cancellation or a partial fill?", "Yes. TEST.SLOW stays open for 15 seconds before it fills. TEST.PARTIAL fills half first and the rest 15 seconds later. Cancel during that window to keep just the first fill."],
  ["What can my team see in the dashboard?", "With the right permissions, team members can manage keys and webhook endpoints, review delivery attempts and inspect customers, accounts, balances, positions, orders and fills."],
  ["Do I need a key for the example?", "No. The example runs in your browser using sample data. Calling the API from your server requires a test key and a simulator account."],
];

function Logo() {
  return <a className="logo" href="#top" aria-label="Grapnel home">
    <img src="/grapnel.png" width="127" height="32" alt="Grapnel" />
  </a>;
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header><Logo /></Header>
      <main id="main">
        <section className="hero" aria-labelledby="headline">
          <Mesh />
          <div className="wrap intro">
            <div>
              <span className="label"><i/> Test mode</span>
              <h1 id="headline">Build trading<br/>into your app.</h1>
            </div>
            <div className="copy">
              <p>One API to simulate US stock and spot crypto orders. Test fills, rejections and balances with virtual dollars at fixed prices.</p>
              <div className="actions">
                <a className="cta" href="#developers">Try an example <ArrowRight size={18}/></a>
                <a href="#how-it-works">How it works <ArrowDownRight size={16}/></a>
              </div>
            </div>
          </div>
        </section>
        <section className="wrap block" id="developers">
          <div className="section-head" id="access">
            <h2>Follow a test order.</h2>
            <p>Each replay starts with $100,000 in virtual cash. Try a market buy in your browser without calling the API.</p>
          </div>
          <Example />
        </section>
        <section className="wrap block split" id="how-it-works">
          <h2>How it works.</h2>
          <ol>
            {steps.map(([title, text, endpoint]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
                <code>{endpoint}</code>
              </li>
            ))}
          </ol>
        </section>
        <section className="wrap block split" id="products">
          <div>
            <h2>Instruments.</h2>
            <p>List symbols and quantity precision with <code>GET /v1/instruments?provider=simulator</code>.</p>
          </div>
          <dl>
            <dt>US stocks</dt><dd>AAPL MSFT NVDA AMZN GOOGL META TSLA</dd>
            <dt>ETF</dt><dd>SPY</dd>
            <dt>Spot crypto</dt><dd>BTC-USD ETH-USD SOL-USD</dd>
            <dt>Test scenarios</dt><dd>TEST.REJECT TEST.PARTIAL TEST.SLOW</dd>
          </dl>
        </section>
        <section className="wrap block split" id="faqs">
          <h2>FAQ.</h2>
          <div>
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}<Plus size={21}/></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className="wrap">
        <Logo /><small>© 2026 Grapnel</small>
        <a href="#top">Back to top <ArrowUp size={16}/></a>
      </footer>
    </>
  );
}
