"use client";

import { useState } from "react";
import { ArrowDown, CircleCheck } from "lucide-react";
import s from "./site.module.css";

const records=[
  ["Accounts","POST /v1/provider-accounts","Use your own customer ID to look up their investing account.",[
    ["Customer reference","user_1042"],["Provider","simulator"],["Status","Active"],["Starting cash","$100,000.00"],
  ]],
  ["Orders","POST /v1/orders","Check whether an order filled and what the customer paid.",[
    ["Market buy","AAPL"],["Quantity","2.5 shares"],["Fill price","$230.02"],["Total","$575.05"],
  ]],
  ["Holdings","GET /v1/positions","See the position and the cash left after the order fills.",[
    ["Symbol","AAPL"],["Quantity","2.5 shares"],["Currency","USD"],["Cash balance","$99,424.95"],
  ]],
];

export default function Operations() {
  const [choice,select]=useState(1);
  const [hover,preview]=useState(null);
  const active=hover??choice;
  const [,endpoint,description,rows]=records[active];
  return <section className={s.ops} id="how-it-works">
    <div className={s.story}>
      <h2>Keep customers<br/>in your app.</h2>
      <p>Whether you run a wallet or a banking app, you control the sign-in and the screens. Link your existing customer IDs to Grapnel accounts, then use the same API for orders and holdings.</p>
      <h3>One dashboard for your team</h3>
      <p>Find a customer, check a fill or trace a failed webhook. Team members with the right permissions can also rotate API keys and manage webhook endpoints.</p>
      <a href="#order">Follow a test order <ArrowDown size={16}/></a>
    </div>
    <div className={s.console} id="dashboard">
      <div className={s.consoleHead}>
        <img src="/grapnel.png" width="105" height="27" alt="Grapnel"/>
        <span>Dashboard example</span>
      </div>
      <div className={s.tabs} role="group" aria-label="Explore the API layers" onPointerLeave={()=>preview(null)}>
        {records.map(([name],i)=><button key={name} aria-pressed={choice===i} data-current={active===i}
          onPointerEnter={e=>{if(e.pointerType==="mouse")preview(i)}} onFocus={()=>preview(null)}
          onClick={()=>{preview(null);select(i)}}>{name}</button>)}
      </div>
      <div className={s.record} id="layer-description" role="status" aria-atomic="true">
        <p>{description}</p>
        <dl>{rows.map(([name,value])=><div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        <div className={s.source}><span>Server <code>{endpoint}</code></span><span><CircleCheck size={15}/> Simulated</span></div>
      </div>
    </div>
  </section>;
}
