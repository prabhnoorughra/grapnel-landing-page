"use client";

import { useRef, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import Network from "./network";
import { links, contact } from "./links";
import Engraving from "./engraving";
import s from "./site.module.css";

const assets=[
  ["Stocks & ETFs","Invest by share or amount.","Let customers buy whole or fractional shares of stocks and ETFs and track them in one portfolio."],
  ["Crypto","One portfolio for stocks and crypto.","Customers can buy Bitcoin, Ethereum and Solana in their own currency and see their holdings alongside stocks and ETFs."],
  ["Perpetual futures","Contracts without an expiry date.","Give customers a way to go long or short and track margin and funding payments alongside each position."],
  ["Options","Equity options, from strike to expiry.","Let customers compare calls and puts by strike price and expiration date, then place an order in your app."],
  ["Funding","Deposits and withdrawals in local currency.","Customers fund their accounts and cash out in their preferred currency. Grapnel handles wallets and stablecoin conversion behind the scenes."],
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
      {links.map(([name,url]) => <a key={name} href={url}>{name}</a>)}
    </div>
    <a href={contact}>Contact us <ArrowRight size={16}/></a>
  </div>;
}

export default function Markets() {
  const [current,choose]=useState(0);
  function move(e) {
    const index={ArrowDown:current+1,ArrowUp:current-1,Home:0,End:assets.length-1}[e.key];
    if(index===undefined)return;
    e.preventDefault();
    const next=(index+assets.length)%assets.length;
    e.currentTarget.children[next].focus();
    choose(next);
  }
  return <>
    <section className={s.hero} id="headline" aria-labelledby="hero-title">
      <Navigation/>
      <Network/>
      <div className={s.pitch}>
        <div>
          <h1 id="hero-title">Open infrastructure for global trading</h1>
          <p>Bring stocks, ETFs, perpetual futures, and equity options into your fintech platform through simple integration.</p>
        </div>
        <div className={s.actions} id="access">
          <a className={s.primary} href={contact}>Get in touch</a>
          <a href="#markets">Explore the infrastructure</a>
        </div>
      </div>
    </section>
    <div id="products"/>
    <section id="markets" className={s.explorer}>
      <div>
        <h2>Markets and funding.</h2>
        <div className={s.choices} role="group" aria-label="Markets and funding" onKeyDown={move}>
          {assets.map(([name],i)=><button key={name} aria-pressed={current===i} aria-controls="market-detail" onClick={()=>choose(i)}>
            {name}<ArrowRight aria-hidden="true" size={19}/>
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
