"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { samples } from "../_concepts/orders";
import s from "./atlas.module.css";

function Lines() {
  return <svg viewBox="0 0 1200 218" fill="none" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({length:21},(_,i)=>{
      const y=9+i*10;
      return <path key={i} d={`M0 ${y}H68L168 109H222L322 ${y}H460L560 109H640L740 ${y}H878L978 109H1032L1132 ${y}H1200`}
        stroke="currentColor" strokeWidth=".8" opacity={.16 + (10-Math.abs(i-10))*.015}/>;
    })}
    <path d="M0 109H230L300 39H476L546 109H651L701 159H925L975 109H1200" stroke="currentColor" strokeWidth="1.65" pathLength="1"/>
  </svg>;
}

export default function Flow() {
  const [index,setIndex]=useState(0);
  const [run,replay]=useState(0);
  const stage=useRef(null);
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting) return;
      replay(value=>value+1);
      observer.disconnect();
    },{threshold:.6});
    observer.observe(stage.current);
    return ()=>observer.disconnect();
  },[]);
  const {symbol,quantity,price,total,cash}=samples[index];
  return <section id="flow" className={s.flow}>
    <div className={s.lead}>
      <h2>One order.<br/>Every step.</h2>
      <p>Follow a market buy from your server to a simulated account. Each example starts with $100,000 in virtual cash.</p>
    </div>
    <div ref={stage} className={s.switches} role="group" aria-label="Order example">
      {samples.map((sample,i)=><button key={sample.symbol} aria-pressed={i===index} onClick={()=>{setIndex(i);replay(run+1)}}>{sample.symbol}</button>)}
      <button aria-label="Replay order" onClick={()=>replay(run+1)}><RotateCcw size={16}/><span>Replay</span></button>
    </div>
    <div className={s.circuit} key={run}>
      <Lines/>
      <div className={s.stops} role="status">
        <div><b>Buy {quantity}</b><span>POST /v1/orders</span></div>
        <div><b>Pending</b><span>order.pending</span></div>
        <div><b>{price?"Filled":"Rejected"}</b><span>order.{price?"filled":"rejected"}</span></div>
      </div>
    </div>
    <div className={s.settled} key={`cash-${run}`}>
      <span>{price ? `${quantity} × ${price} = $${total}` : "provider_refused · No fill"}</span>
      <span>Cash remaining &nbsp; <strong>${cash}</strong></span>
    </div>
    <small>Illustrative replay · No API call or real trade</small>
  </section>;
}
