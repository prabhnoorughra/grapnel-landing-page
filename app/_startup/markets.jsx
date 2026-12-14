"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowDownRight, ArrowRight, Menu, X } from "lucide-react";
import Relay from "../_hybrid/relay";
import Engraving from "./engraving";
import s from "./site.module.css";

const assets=[
  ["Stocks & ETFs","Invest by share or dollar amount.","Support fractional orders and whole shares in the same flow. The simulated preview includes seven US stocks and SPY, an S&P 500 ETF."],
  ["Spot crypto","One portfolio for shares and coins.","Use the same order flow for Bitcoin, Ether and Solana against USD. In the simulated preview, crypto and stocks appear together in the same positions list."],
  ["Perpetual futures","Contracts without an expiry date.","We’re exploring how perpetuals could fit alongside spot markets. A leveraged position would need its own margin and risk controls. Perpetuals aren’t available today."],
  ["Options","A position with a strike and an expiry.","We’re exploring how an app could show calls and puts alongside the underlying asset. Options are not part of the current API."],
  ["Stablecoin funding","A way to fund an investment.","We’re exploring stablecoins for funding and settlement behind the scenes. The preview uses virtual USD only, with no deposits or withdrawals."],
];

function Navigation() {
  const [open,toggle]=useState(false);
  const menu=useRef(null);
  return <div className={s.bar} role="navigation" aria-label="Main"
    onClick={e=>{if(e.target.closest("a"))toggle(false)}}
    onKeyDown={e=>{if(e.key==="Escape"&&open){toggle(false);menu.current.focus()}}}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))toggle(false)}}>
    <a href="#top"><img src="/grapnel.png" alt="Grapnel" width="135" height="34"/></a>
    <button aria-controls="sections" aria-label="Navigation menu" ref={menu} aria-expanded={open} onClick={()=>toggle(!open)}>
      {open?<X/>:<Menu/>}
    </button>
    <div id="sections" data-open={open}>
      <a href="#markets">Markets</a>
      <a href="#how-it-works">How it works</a>
      <a href="#faqs">FAQ</a>
    </div>
    <a href="#developers">Developer guide <ArrowDownRight size={16}/></a>
  </div>;
}

export default function Markets() {
  const [current,choose]=useState(0);
  const [hover,preview]=useState(null);
  const focus=hover??Math.min(2,current);
  function go(i) {
    choose(i);
    location.hash="markets";
  }
  function move(e) {
    const index={ArrowDown:current+1,ArrowUp:current-1,Home:0,End:assets.length-1}[e.key];
    if(index===undefined)return;
    e.preventDefault();
    const next=(index+assets.length)%assets.length;
    e.currentTarget.children[next].focus();
    choose(next);
    preview(null);
  }
  return <>
    <section className={s.hero} id="headline" aria-label="Explore the API layers">
      <Navigation/>
      <div className={s.pitch}>
        <h1>More markets. One investing API.</h1>
        <p>Add stocks, ETFs and crypto to your fintech app without building a separate order flow for each market.</p>
        <a className={s.primary} href="#markets">Explore markets <ArrowDown size={17}/></a>
      </div>
      <div className={s.terrain} onPointerLeave={()=>preview(null)}>
        <Relay active={focus} run={0} preview={preview} select={go}/>
        {["Stocks & ETFs","Spot crypto","Derivatives"].map((name,i)=><a key={name} href="#markets"
          className={focus===i?s.selected:""} onClick={()=>choose(i)}
          onPointerEnter={e=>{if(e.pointerType==="mouse")preview(i)}}
          onFocus={()=>preview(i)} onBlur={()=>preview(null)}>{name}</a>)}
      </div>
      <div className={s.preview}>
        <span>Developer preview</span>
        <p>Simulated US equities and spot crypto only. No live trading.</p>
        <a href="#developers">View the API <ArrowDownRight size={16}/></a>
      </div>
    </section>
    <div id="products"/>
    <section id="markets" className={s.explorer}>
      <div>
        <h2>Markets and funding.</h2>
        <div className={s.choices} role="group" aria-label="Markets and funding" onKeyDown={move}>
          {assets.map(([name],i)=><button key={name} aria-pressed={current===i} aria-controls="market-detail" onClick={()=>{choose(i);preview(null)}}>
            {name} <span>{i<2?"Preview":"Exploring"}</span><ArrowRight aria-hidden="true" size={19}/>
          </button>)}
        </div>
      </div>
      <div className={s.detail} id="market-detail" aria-live="polite">
        <Engraving current={current}/>
        <div className={s.marketCopy} key={current}>
          <h3>{assets[current][1]}</h3><p>{assets[current][2]}</p>
        </div>
      </div>
    </section>
  </>;
}
