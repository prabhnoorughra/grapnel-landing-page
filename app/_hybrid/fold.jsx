import s from "./hybrid.module.css";

function between(a,b,t) {
  return a.map((v,i)=>Math.round(v+(b[i]-v)*t));
}

function Plane({a,b,c,fill,count=7,opacity=.36}) {
  const threads=[];
  for(let i=1;i<count;i++){
    const t=i/count;
    for(const [start,end,side] of [[a,b,c],[b,c,a],[c,a,b]]){
      threads.push(`M${between(start,end,t)}L${between(start,side,t)}`);
    }
  }
  return <g stroke="#454d5c" strokeLinejoin="round">
    <polygon points={[a,b,c].join(" ")} fill={fill} strokeOpacity=".68" strokeWidth=".95"/>
    <path fill="none" strokeWidth=".62" d={threads.join("")} opacity={opacity}/>
  </g>;
}

function Gradient({id,from,to,reverse}) {
  return <linearGradient id={id} x1={reverse?1:0} x2={reverse?0:1} y1="0" y2="1">
    <stop stopColor={from}/><stop offset="1" stopColor={to}/>
  </linearGradient>;
}

const top=[85,278],peak=[293,32],wing=[521,113],fold=[338,126];
const origin=[81,302],upper=[514,141],valley=[404,298],lower=[521,445];
const foot=[84,326],tip=[310,557],edge=[535,474],base=[359,467];
const routes=["M450 89L338 126L85 278","M85 278L81 302L404 298","M404 298L84 326L359 467L461 501"];

export default function Fold({active,run,preview,select}) {
  const events=i=>({
    onPointerEnter:e=>{if(e.pointerType==="mouse")preview(i)},
    onClick:()=>select(i),
  });
  return <svg viewBox="0 0 720 600" fill="none" className={s.model} aria-hidden="true">
    <defs>
      <Gradient id="porcelain" from="#fffffd" to="#d1d4d4"/>
      <Gradient id="chalk" from="#fdfdfc" to="#e6e8e5" reverse/>
      <Gradient id="ash" from="#9099a9" to="#fdfcf7"/>
      <Gradient id="slate" from="#717a8c" to="#d2d6de" reverse/>
      <Gradient id="ultra" from="#0b32b9" to="#557ff9"/>
      <filter id="ground" x="-50%" y="-300%" width="200%" height="700%"><feGaussianBlur stdDeviation="11"/></filter>
      <filter id="shade" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
    </defs>
    <ellipse cx="306" cy="576" rx="154" ry="7" filter="url(#ground)" fill="#394053" opacity=".22"/>
    <path d="M81 318L412 324L526 468L393 452Z" fill="#35415e" opacity=".1" filter="url(#shade)"/>
    <g className={s.leaf} data-i="2" {...events(2)}>
      <Plane a={foot} b={tip} c={base} fill="url(#porcelain)"/>
      <Plane a={tip} b={base} c={edge} fill="url(#ash)"/>
      <Plane a={foot} b={base} c={edge} fill="url(#slate)" count={9}/>
      <path d="M85 326L310 557L535 474" stroke="#354152" strokeWidth="1.3"/>
    </g>
    <g className={s.leaf} data-i="1" {...events(1)}>
      <Plane a={origin} b={valley} c={lower} fill="url(#porcelain)" count={8}/>
      <Plane a={origin} b={upper} c={valley} fill="url(#chalk)" count={8}/>
      <Plane a={origin} b={valley} c={[443,350]} fill="url(#ultra)" opacity={.6} count={11}/>
      <path d="M81 302L404 298L443 350Z" stroke="#183cb9" strokeWidth="1.2"/>
    </g>
    <path d="M83 291L516 122L460 178Z" fill="#34435e" opacity=".13" filter="url(#shade)"/>
    <g className={s.leaf} data-i="0" {...events(0)}>
      <Plane a={top} b={peak} c={fold} fill="url(#chalk)"/>
      <Plane a={peak} b={wing} c={fold} fill="url(#porcelain)"/>
      <Plane a={top} b={wing} c={fold} fill="url(#ash)" count={10}/>
      <path d="M85 278L293 32L521 113" stroke="#354152" strokeWidth="1.3"/>
    </g>
    <g stroke="#5e6570" strokeWidth=".9" strokeDasharray="3 5">
      <path d="M85 278L84 326M521 113L514 141M535 474L521 445"/>
    </g>
    <g stroke="#2356ee" strokeWidth="1.15" pointerEvents="none">
      {routes.map((d,i)=><path key={i} d={d} opacity={i<=active?1:.25}/>)}
      <path key={`${active}-${run}`} className={s.thread} d={routes[active]} pathLength="1" stroke={active===1?"#99caff":"#1248ec"} strokeWidth="4"/>
    </g>
    {[[450,89,552,88],[404,298,552,298],[461,501,552,502]].map(([x,y,x2,y2],i)=>
      <g key={x} transform={`translate(${x} ${y})`} stroke={i===active?"#2055ea":"#595d66"} {...events(i)}>
        <path d={`M0 0H${x2-x}`} strokeWidth=".9" strokeDasharray="2 3"/>
        <circle r={i===active?9:5} fill="#f8f7f3" strokeWidth="1.5"/>
        {i===active&&<><circle r="4" fill="#2458ed"/><circle key={run} r="12" className={s.radiate}/></>}
      </g>
    )}
  </svg>;
}
