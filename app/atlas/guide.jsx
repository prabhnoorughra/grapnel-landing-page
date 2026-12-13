"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { accountId, samples, request, outcome } from "../_concepts/orders";
import s from "./atlas.module.css";

const calls = [
  ["Open an account","POST /v1/provider-accounts","Create a customer first, then use their ID to open an account with the simulator.",{customer_id:"cus_01m9m571nfekc96b5pgpgda1x1",provider:"simulator"}],
  ["Submit a buy","POST /v1/orders","Specify a quantity or a cash amount. The API returns a pending order while the simulator processes it.",request(samples[0])],
  ["Read the result","GET /v1/orders/{id}","Retrieve the order by ID, or listen for its signed webhook. Here’s what a completed market buy looks like.",outcome(samples[0])],
  ["Check holdings","GET /v1/positions","Pass the provider account ID as a query parameter. AAPL now appears in the list of positions.",{provider_account_id:accountId,symbol:"AAPL",quantity:"2.5"}],
];

export default function Guide() {
  const [i,select]=useState(1);
  const [,method,copy,body]=calls[i];
  return <section className={s.guide} id="guide">
    <div>
      <h2>API guide</h2>
      <div role="group" aria-label="Select an API example">
        {calls.map(([name],j)=><button key={name} aria-pressed={i===j} onClick={()=>select(j)}>
          <span>0{j+1}</span> {name} <ArrowRight size={20}/>
        </button>)}
      </div>
    </div>
    <div className={s.snippet} key={i} aria-live="polite">
      <code>{method}</code>
      <p>{copy}</p>
      <div>{i<2?"Sample request body":i===2?"Selected response fields":"Sample list item"}</div>
      <pre>{JSON.stringify(body,null,2)}</pre>
      <small>Use a test key as a bearer token on your server. For POSTs, send JSON with a unique Idempotency-Key. Replace sample IDs with your own.</small>
    </div>
  </section>;
}
