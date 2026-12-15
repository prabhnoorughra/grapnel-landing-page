"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { docs } from "./links";
import s from "./site.module.css";

const records=[
  ["Accounts","POST /v1/provider-accounts","Use your own customer ID to look up their investing account.",[
    ["Customer reference","user_1042"],["Account type","Individual"],["Status","Active"],["Starting cash","$100,000.00"],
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
  return <section className={s.ops} id="operations">
    <div className={s.story}>
      <h2>Keep customers<br/>in your app.</h2>
      <p>Keep your sign-in and screens.<br/>Link customer IDs to Grapnel accounts to manage orders and holdings.</p>
      <h3>One dashboard for your team</h3>
      <p>Look up customers, check fills and trace failed webhooks. Manage API keys and permissions in one place.</p>
      <a href={docs}>Read the docs <ArrowRight size={16}/></a>
    </div>
    <div className={s.console} id="dashboard">
      <div className={s.consoleHead}>
        <img src="/grapnel.png" width="105" height="27" alt="Grapnel"/>
      </div>
      <div className={s.tabs} style={{"--tab":active}} role="group" aria-label="Explore the API layers" onPointerLeave={()=>preview(null)}>
        {records.map(([name],i)=><button key={name} aria-pressed={choice===i} data-current={active===i}
          onPointerEnter={e=>{if(e.pointerType==="mouse")preview(i)}} onFocus={()=>preview(null)}
          onClick={()=>{preview(null);select(i)}}>{name}</button>)}
      </div>
      <div className={s.record} id="layer-description" role="status" aria-atomic="true">
        <p key={description}>{description}</p>
        <dl>{rows.map(([name,value])=><div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        <div className={s.source}><span>Server <code>{endpoint}</code></span></div>
      </div>
    </div>
  </section>;
}
