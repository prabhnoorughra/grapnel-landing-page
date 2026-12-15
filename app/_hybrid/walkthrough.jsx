"use client";

import { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { accountId, samples, request, outcome } from "../_concepts/orders";
import s from "./hybrid.module.css";

const steps=[
  ["Request","POST /v1/orders","Request body",request(samples[0]),
    "Your server submits a market buy for 2.5 shares of AAPL. The API returns a pending order.","Quantity","2.5 shares"],
  ["Fill","GET /v1/orders/{id}","Selected response fields",outcome(samples[0]),
    "The simulator fills the order at a fixed price of $230.02 per share. Retrieve the order by ID or listen for the order.filled webhook.","Total","$575.05"],
  ["Balance","GET /v1/balances","Balance list item",{provider_account_id:accountId,currency:"USD",amount:"99424.95"},
    "The account started with $100,000. Pass its provider_account_id to read the remaining virtual cash. Check GET /v1/positions for the shares.","Cash remaining","$99,424.95"],
];

function Creases() {
  return <svg viewBox="0 0 900 700" preserveAspectRatio="none" className={s.creases} aria-hidden="true">
    {Array.from({length:22},(_,i)=><path key={i} d={`M${-80+i*19} 710L${890-i*31} ${180+i*21}L${500+i*34} -20`}/>)}
  </svg>;
}

export default function Walkthrough() {
  const [i,show]=useState(0);
  const [,route,kind,data,description,label,value]=steps[i];
  return <section className={s.tour} id="order">
    <Creases/>
    <div className={s.chapter}>
      <h2>Inside a<br/>test order.</h2>
      <div className={s.steps} role="group" aria-label="Order stage">
        {steps.map(([name],j)=><button key={name} aria-pressed={j===i} onClick={()=>show(j)}>
          <span>0{j+1}</span>{name}
        </button>)}
      </div>
      <p key={i}>{description}</p>
      <button className={s.advance} onClick={()=>show((i+1)%steps.length)}>
        {i===2 ? <>Start over <RotateCcw size={16}/></> : <>See the {steps[i+1][0].toLowerCase()} <ArrowRight size={17}/></>}
      </button>
    </div>
    <div className={s.paper} aria-live="polite">
      <div className={s.seal}><img src="/grapnel.png" alt="Grapnel" width="111" height="28"/><span>TEST MODE</span></div>
      <div key={i} className={s.print}>
        <div className={s.route}>{route}</div>
        <span>{kind}</span>
        <pre>{JSON.stringify(data,null,2)}</pre>
        <div className={s.tally}>{label}<strong>{value}</strong></div>
      </div>
      <div className={s.memo}>Example only · No API call or real trade</div>
    </div>
  </section>;
}
