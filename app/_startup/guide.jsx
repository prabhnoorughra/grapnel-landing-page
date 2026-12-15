"use client";

import { useState } from "react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { accountId, samples, request, outcome } from "../_concepts/orders";
import s from "./site.module.css";

const steps=["Request","Fill","Balance"];

export default function Guide() {
  const [market,choose]=useState(0);
  const [stage,advance]=useState(0);
  const [copied,feedback]=useState(null);
  const order=samples[market];
  const {symbol,price,quantity,total,cash}=order;
  const records=[
    ["POST /v1/orders","Request body",request(order),`Submit a market buy for ${quantity} ${symbol==="AAPL"?"shares of AAPL":"BTC"}. The initial response is a pending order.`],
    ["GET /v1/orders/{id}","Selected response fields",outcome(order),`The simulator fills at a fixed price of ${price}, for a total of $${total}. Retrieve the order or listen for the signed order.filled webhook.`],
    ["GET /v1/balances","Balance list item",{provider_account_id:accountId,currency:"USD",amount:cash.replace(",","")},`Pass the provider account ID to read the remaining $${cash} in virtual cash. GET /v1/positions shows the new holding.`],
  ];
  const [method,label,data,description]=records[stage];
  const text=JSON.stringify(data,null,2);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      feedback({text,message:"Copied"});
    } catch {
      feedback({text,message:"Select text to copy"});
    }
  }
  const message=copied?.text===text?copied.message:"Copy JSON";
  return <section className={s.guide} id="order">
    <div className={s.guideText}>
      <h2>Same API.<br/>Different market.</h2>
      <p>Switch between Apple and Bitcoin. The symbol and quantity change, but the request goes to the same endpoint.</p>
      <div className={s.toggle} role="group" aria-label="Example instrument">
        {samples.slice(0,2).map(({symbol},i)=><button key={symbol} aria-pressed={market===i}
          onClick={()=>{choose(i);feedback(null)}}>{symbol}</button>)}
      </div>
      <p>{description}</p>
      <button className={s.next} onClick={()=>{advance((stage+1)%3);feedback(null)}}>
        {stage===2?<>Start over <RotateCcw size={15}/></>:`See the ${steps[stage+1].toLowerCase()}`}
      </button>
    </div>
    <div className={s.payload}>
      <div className={s.tabs} role="group" aria-label="Order stage">
        {steps.map((name,i)=><button key={name} aria-pressed={i===stage} data-current={i===stage} onClick={()=>{advance(i);feedback(null)}}>{name}</button>)}
      </div>
      <div className={s.route}><code>{method}</code>
        <button onClick={copy} aria-label={message}>
          {message==="Copied"?<Check size={16}/>:<Copy size={16}/>}<span aria-live="polite">{message}</span>
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <span>{label}</span>
        <pre>{text.split(/("[^"]*")/g).map((part,i)=>i%4===3?
          <span key={i} className={s.value}><span key={part}>{part}</span></span>:part)}</pre>
      </div>
      <p>Each example starts with $100,000 in virtual USD. This page sends no orders.</p>
    </div>
    <details className={s.setup}>
      <summary>How to make a request from your server</summary>
      <p>Use a scoped test key in the Authorization header as a bearer token. Create a customer with <code>POST /v1/customers</code>, then open a provider account with <code>POST /v1/provider-accounts</code> using the customer ID and <code>simulator</code> as the provider.</p>
      <p>Replace the sample account ID with the returned ID. For each POST, send <code>Content-Type: application/json</code> and a unique <code>Idempotency-Key</code>. Reuse that key only when retrying the same request.</p>
    </details>
  </section>;
}
