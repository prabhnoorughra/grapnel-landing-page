"use client";

import { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { accountId, samples, request, outcome } from "../_concepts/orders";
import s from "./folio.module.css";

const steps=[
  {
    name:"Request",route:"POST /v1/orders",data:request(samples[0]),label:"Request body",
    text:"A customer buys 2.5 shares of AAPL. Your server sends a market order using the simulator account ID. The API returns a pending order.",
    fact:"Order size",value:"2.5 shares",
  },
  {
    name:"Fill",route:"GET /v1/orders/{id}",data:outcome(samples[0]),label:"Selected response fields",
    text:"The simulator fills the order at its fixed ask of $230.02. Retrieve the order by ID or listen for the signed order.filled webhook.",
    fact:"Order value",value:"$575.05",
  },
  {
    name:"Balance",route:"GET /v1/balances",data:{provider_account_id:accountId,currency:"USD",amount:"99424.95"},label:"Balance list item",
    text:"The account started with $100,000 in virtual cash. Pass provider_account_id to check the balance and use GET /v1/positions to see the shares.",
    fact:"Virtual USD left",value:"$99,424.95",
  },
];

export default function Order() {
  const [current,select]=useState(0);
  const step=steps[current];
  return <section className={s.order} id="anatomy">
    <div className={s.chapter}>
      <div className={s.kicker}>Fig. 02 &nbsp; / &nbsp; Interactive example</div>
      <h2>Inside <br/>an <em>order.</em></h2>
      <div className={s.steps} role="group" aria-label="Order stage">
        {steps.map(({name},i)=><button key={name} aria-pressed={i===current} onClick={()=>select(i)}>
          <span>0{i+1}</span>{name}
        </button>)}
      </div>
      <p key={current}>{step.text}</p>
      <button className={s.advance} onClick={()=>select((current+1)%steps.length)}>
        {current===2 ? <>Start over <RotateCcw size={16}/></> : <>See the {steps[current+1].name.toLowerCase()} <ArrowRight size={17}/></>}
      </button>
    </div>
    <div className={s.paper} aria-live="polite">
      <div className={s.seal}><img src="/grapnel.png" alt="Grapnel" width="107" height="27"/><span>TEST MODE</span></div>
      <div key={current} className={s.print}>
        <div className={s.route}>{step.route}</div>
        <div className={s.kicker}>{step.label}</div>
        <pre>{JSON.stringify(step.data,null,2)}</pre>
        <div className={s.tally}><span>{step.fact}</span><strong>{step.value}</strong></div>
      </div>
      <div className={s.memo}>Illustration only · No API call or real trade</div>
    </div>
  </section>;
}
