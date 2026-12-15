"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CircleCheck, CircleX, Clock, Copy, RotateCcw } from "lucide-react";

const orders = [
  { symbol: "AAPL", quantity: "2.5", units: "shares", price: "$230.02", total: "575.05", remaining: "$99,424.95" },
  { symbol: "BTC-USD", quantity: "0.005", units: "BTC", price: "$100,010.00", total: "500.05", remaining: "$99,499.95" },
  { symbol: "TEST.REJECT", quantity: "1", units: "unit", price: "—", total: "0", remaining: "$100,000.00" },
];

function Code({ result, data }) {
  const [feedback, setFeedback] = useState("");
  const text = JSON.stringify(data, null, 2);
  useEffect(() => {
    setFeedback("");
  }, [text]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback("Copied");
    } catch {
      setFeedback("Select the text to copy");
    }
  }

  return (
    <>
      <div className="row endpoint">
        <code>{result ? "GET /v1/orders/{id}" : "POST /v1/orders"}</code>
        <button aria-label="Copy JSON" onClick={copy}>
          <span role="status">{feedback}</span>
          {feedback === "Copied" ? <Check size={17}/> : <Copy size={17}/>}
        </button>
      </div>
      <pre><code>{text.split(/(: "[^"]+")/g).map((part, i) =>
        i % 2 ? <span key={i}>{part}</span> : part
      )}</code></pre>
      {result ? (
        <p>Selected response fields. The initial POST returns a pending order. Retrieve it by ID to check the outcome.</p>
      ) : (
        <>
          <p>Replace the sample account ID and include these headers:</p>
          <code>Content-Type: application/json<br/>Authorization: Bearer &lt;test key&gt;<br/>Idempotency-Key: &lt;unique request ID&gt;</code>
        </>
      )}
    </>
  );
}

export default function Example() {
  const [index, setIndex] = useState(0);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState(false);
  const timer = useRef(null);
  const { symbol, quantity, units, price, total, remaining } = orders[index];
  const rejected = symbol === "TEST.REJECT";
  const status = pending ? "Pending" : rejected ? "Rejected" : "Filled";
  const Icon = pending ? Clock : rejected ? CircleX : CircleCheck;
  useEffect(() => () => clearTimeout(timer.current), []);

  function replay(next) {
    clearTimeout(timer.current);
    setIndex(next);
    setPending(true);
    timer.current = setTimeout(() => setPending(false), 1500);
  }

  const request = {
    provider_account_id: "pac_01m9m571nvfp8vwa7xrrpaeepf",
    symbol, side: "buy", type: "market", time_in_force: "day", quantity,
  };
  const response = {
    symbol, status: status.toLowerCase(), quantity,
    filled_size: pending || rejected ? "0" : quantity,
    filled_notional: pending ? "0" : total,
    rejection_reason: !pending && rejected ? "provider_refused" : null,
  };

  return (
    <div className="demo">
      <div className="ticket" data-status={status}>
        <div className="row"><span className="label"><i/>Order simulator</span><span className="mono">0{index + 1} / 03</span></div>
        <div className="row symbol" role="status" aria-atomic="true">{symbol} <span><Icon size={16}/> {status}</span></div>
        <div className="description">Market buy · {quantity} {units}</div>
        <svg className="mesh" viewBox="0 0 1440 540" fill="none" aria-hidden="true" preserveAspectRatio="none">
          <use href="#weave"/>
          <use href="#route" className="trace"/>
        </svg>
        <div className="row data" key={status}>
          <span>Fill price<b>{pending ? "—" : price}</b></span>
          <span>Total<b>{pending ? "—" : rejected ? "$0.00" : `$${total}`}</b></span>
          <span>Cash left<b>{pending ? "$100,000.00" : remaining}</b></span>
        </div>
        <div className="row controls">
          <div className="tabs" role="group" aria-label="Sample order">
            {orders.map(({ symbol }, i) =>
              <button key={symbol} aria-pressed={i === index} onClick={() => replay(i)}>{symbol}</button>
            )}
          </div>
          <button onClick={() => !pending && replay(index)} aria-disabled={pending} aria-label="Replay order">
            <RotateCcw size={15}/><span>Replay</span>
          </button>
        </div>
      </div>
      <div className="code">
        <div className="tabs" role="group" aria-label="View example">
          <button aria-pressed={!result} onClick={() => setResult(false)}>Request</button>
          <button aria-pressed={result} onClick={() => setResult(true)}>Result</button>
        </div>
        <Code result={result} data={result ? response : request}/>
      </div>
    </div>
  );
}
