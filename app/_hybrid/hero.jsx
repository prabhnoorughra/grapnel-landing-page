"use client";

import { useState } from "react";
import { ArrowDown, ArrowDownRight } from "lucide-react";
import Fold from "./fold";
import Relay from "./relay";
import s from "./hybrid.module.css";

const layers=[
  ["Accounts","Open a test account with $100,000 in virtual cash.","POST /v1/provider-accounts"],
  ["Orders","Buy 2.5 AAPL shares at the fixed test price of $230.02.","POST /v1/orders"],
  ["Holdings","Read the new position: 2.5 shares of AAPL.","GET /v1/positions"],
];

export default function Hero({variant}) {
  const [current,choose]=useState(1);
  const [hover,preview]=useState(null);
  const [run,pulse]=useState(0);
  const active=hover??current;
  const folded=variant==="fold";
  const Drawing=folded?Fold:Relay;
  function select(i) {
    choose(i);
    preview(null);
    pulse(n=>n+1);
  }
  return <section className={`${s.hero} ${s[variant]}`} aria-label="Investing API">
    <div className={s.bar} role="navigation" aria-label="Main">
      <a href="#top"><img src="/grapnel.png" width="135" height="34" alt="Grapnel"/></a>
      <a href="#scenarios">Order scenarios <ArrowDownRight size={16}/></a>
      <span>Test mode only</span>
    </div>
    <div className={s.stage}>
      <div className={s.prose}>
        <h1>An investing API <br/>for fintech teams<span>.</span></h1>
        <p>Open simulated accounts, place stock and spot crypto orders, and track what each customer holds.</p>
        <a href="#order" className={s.action}>Follow a test order <ArrowDown size={17}/></a>
      </div>
      <div className={s.object} data-focus={active} role="group" aria-label="Explore the API layers"
        onPointerLeave={()=>preview(null)}>
        <Drawing active={active} run={run} preview={preview} select={select}/>
        {layers.map(([name],i)=><button key={name} aria-pressed={current===i} aria-controls="layer-description"
          onPointerEnter={e=>{if(e.pointerType==="mouse")preview(i)}}
          onFocus={()=>{preview(null);choose(i)}}
          onClick={()=>select(i)} className={`${s.pin} ${i===active?s.active:""}`}>
          <span>0{i+1}</span> {name}
        </button>)}
      </div>
    </div>
    <div className={s.legend} id="layer-description" role="status" aria-atomic="true">
      <div key={active}>
        <span className={s.stepName}>0{active+1} &nbsp; {layers[active][0]}</span>
        <span>{layers[active][1]}</span>
        <code>{layers[active][2]}</code>
      </div>
    </div>
  </section>;
}
