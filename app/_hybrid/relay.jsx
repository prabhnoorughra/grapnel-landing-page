import s from "./hybrid.module.css";

const skyline=[[-60,102],[125,166],[266,86],[463,192],[598,162],[720,52],[867,152],[978,187],[1174,89],[1315,140],[1510,60]];
const fold=[[-60,286],[86,239],[218,184],[366,264],[528,227],[820,184],[875,254],[1031,236],[1226,196],[1377,245],[1510,182]];
const front=[[-60,379],[55,355],[148,301],[336,383],[569,318],[749,295],[923,341],[1058,362],[1250,300],[1368,351],[1510,372]];
const lower=[[-60,456],[58,428],[169,447],[390,453],[554,402],[740,436],[942,426],[1069,409],[1215,439],[1387,443],[1509,429]];
const planes=[skyline,fold,front,lower];
const routes=["M-50 155L125 166L266 86","M266 86L463 192L598 162L720 52","M720 52L867 152L978 187L1174 89"];

function triangulate() {
  const sides=[],mesh=[],pins=[];
  let seed=105;
  const random=()=>((seed=seed*48271%2147483647)/2147483647)-.5;
  const lerp=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
  function face(a,b,c,i,j,k) {
    const add=(p,q,r)=>mesh.push(`M${p}L${q}L${r}Z`);
    const n=k+3;
    sides.push(<polygon key={`${i}-${j}-${k}`} points={[a,b,c].join(" ")}
      fill={`url(#tone-${(i+j*2+k)%4})`} stroke="#434955" strokeOpacity=".46" strokeWidth=".83"/>);
    let above=[a];
    for(let x=1;x<=n;x++){
      const row=[];
      for(let y=0;y<=x;y++) {
        const inner=y>0&&y<x&&x<n;
        const p=lerp(lerp(a,b,x/n),lerp(a,c,x/n),y/x).map(v=>Math.round(v+(inner?random()*14:0)));
        row.push(p);
        if(y>0)add(row[y-1],p,above[y-1]);
        if(y>0&&y<x)add(above[y-1],above[y],p);
        if(inner && random()>.24)pins.push(<circle key={pins.length} cx={p[0]} cy={p[1]} r="1.35"/>);
      }
      above=row;
    }
  }
  for(let j=0;j<3;j++)for(let i=0;i<10;i++){
    const a=planes[j][i],b=planes[j][i+1],c=planes[j+1][i],d=planes[j+1][i+1];
    if(i%2){face(a,b,c,i,j,1);face(b,d,c,i,j,0);}
    else{face(a,b,d,i,j,0);face(a,d,c,i,j,1);}
  }
  return <g>{sides}<path d={mesh.join("")} stroke="#435166" strokeWidth=".55" opacity=".29"/><g fill="#555d68">{pins}</g></g>;
}

const field=triangulate();

export default function Relay({active,run,preview,select}) {
  return <svg className={s.model} viewBox="0 0 1440 425" preserveAspectRatio="none" aria-hidden="true" fill="none">
    <defs>
      {["#c7cdd3","#f5f4ef","#a5aebd","#e3e5e3"].map((tone,i)=>
        <linearGradient key={tone} id={`tone-${i}`} x1="0" y1={i===2?1:0} x2=".7" y2={i===2?0:1}>
          <stop stopColor={tone}/><stop offset="1" stopColor={i===1?"#dcdfe1":"#f8f8f4"}/>
        </linearGradient>
      )}
      <linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop offset=".45" stopColor="white"/><stop offset=".98" stopColor="#000"/></linearGradient>
      <mask id="fog"><rect width="1440" height="425" fill="url(#fade)"/></mask>
      <g id="range">{field}</g>
    </defs>
    <g mask="url(#fog)">
      <use href="#range" transform="translate(1510 -2) scale(-1.04 .77)" opacity=".23"/>
      <use href="#range" transform="translate(205 26) scale(.67 .69)" opacity=".15"/>
      <use href="#range"/>
      <polyline points={skyline.join(" ")} stroke="#384458" strokeWidth="1.25"/>
      <polyline points={fold.join(" ")} stroke="#384458" strokeWidth="1"/>
    </g>
    {routes.map((d,i)=><path key={i} d={d} stroke="#2156e9" strokeWidth="2.15" opacity={i<=active?1:.28}/>)}
    {["M266 86L218 184L125 166Z","M720 52L867 152L820 184Z","M1174 89L1315 140L1226 196Z"].map((d,i)=>
      <path key={i} className={s.crease} d={d} fill="#2b5ff4" opacity={i===active ? .21 : 0}/>
    )}
    <path key={`${active}-${run}`} className={s.thread} d={routes[active]} stroke="#174bef" strokeWidth="5" pathLength="1"/>
    {["M-60 102L125 166L266 86L463 192L336 383H-60Z","M463 192L598 162L720 52L867 152L978 187L1058 362L336 383Z","M978 187L1174 89L1315 140L1510 60V372H1058Z"].map((d,i)=>
      <path key={i} className={s.zone} d={d} fill="transparent" onPointerEnter={e=>{if(e.pointerType==="mouse")preview(i)}} onClick={()=>select(i)}/>
    )}
  </svg>;
}
