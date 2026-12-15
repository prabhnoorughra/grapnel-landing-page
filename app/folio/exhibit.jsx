"use client";

import { useState } from "react";
import { ArrowDownRight, ArrowDown } from "lucide-react";
import Assembly from "./assembly";
import s from "./folio.module.css";

const layers=[
  ["Accounts","Create a customer and open a simulator account with $100,000 in virtual USD."],
  ["Orders","Send a market or limit order for a US stock or spot crypto pair at fixed test prices."],
  ["Holdings","Read the cash and positions a fill leaves behind, down to fractional shares."],
];

export default function Exhibit() {
  const [layer,select]=useState(null);
  return <section className={s.exhibit}>
    <div className={s.folioNav} role="navigation" aria-label="Main">
      <a href="#top"><img src="/grapnel.png" alt="Grapnel" width="127" height="32"/></a>
      <a href="#anatomy">Inside the API <ArrowDownRight size={16}/></a>
    </div>
    <h1>The <em>investing</em> API.</h1>
    <div className={s.display}>
      <div className={s.explain}>
        <p aria-live="polite">{layer===null ? "Build investing into your app with one API for accounts, stock orders and spot crypto." : layers[layer][1]}</p>
        <a href="#anatomy">See an order <ArrowDown size={17}/></a>
      </div>
      <Assembly layer={layer}/>
      <div className={s.key}>
        <span>Explore layers</span>
        {layers.map(([name],i)=><button key={name} aria-pressed={layer===i} onClick={()=>select(layer===i?null:i)}>
          <span>0{i+1}</span>{name}
        </button>)}
      </div>
    </div>
    <div className={s.footline}><span>Fig. 01 &nbsp; / &nbsp; System overview</span><span>Test mode only · Virtual USD</span></div>
  </section>;
}
