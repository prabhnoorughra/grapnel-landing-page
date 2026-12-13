import s from "./folio.module.css";

const sequence = n => Array.from({length:n},(_,i)=>i);
const plate = "M-126 -137 H120 L137 -120 V126 L126 137 H-126 L-137 126 V-126 Z";
const edge = "M-137 126 L-126 137 H126 L137 126";
const mark = "M-36 0L-6 -48 36 -32 14 0 36 32 -6 48Z M-36 0L36 -32 M-36 0L36 32 M-36 0H14";

function Corners({children}) {
  return sequence(4).map(i=><g key={i} transform={`rotate(${90*i})`}>{children}</g>);
}

function Plate({y,depth,body,surface,stroke,children,index}) {
  const transform = `translate(380 ${y}) matrix(1 .49 -1 .49 0 0)`;
  return <g className={s.plate} data-layer={index}>
    <path transform={`translate(0 ${depth+31}) ${transform}`} d={plate} fill="#292c32" opacity=".2" filter="url(#soft)" />
    {sequence(depth).map(i=><path key={i} d={plate} transform={`translate(0 ${depth-i}) ${transform}`}
      fill={body} stroke={i===0||i===depth-2?stroke:body} strokeWidth="1.3"/>)}
    <g transform={transform} stroke={stroke} fill="none" strokeWidth=".95">
      <path d={plate} fill={surface} strokeWidth="1.3"/>
      <path d={plate} transform="scale(.945)" opacity=".55"/>
      <path d={edge} strokeWidth="2.8" opacity=".5"/>
      <Corners>
        <circle cx="115" cy="115" r="5"/><circle cx="115" cy="115" r="1.6" fill={stroke}/>
        <path d="M-96 126h23m4 0h3m4 0h3m4 0h3M-125 97v-20" opacity=".7"/>
      </Corners>
      {children}
    </g>
    <g transform={`translate(380 ${y+134})`} stroke={stroke} opacity=".9" strokeWidth=".8">
      {[-1,1].map(side=><g key={side} transform={`scale(${side} 1)`}>
        {sequence(32).map(i=><path key={i} d={`M${42+i*4.5} ${-(42+i*4.5)*.49+3}v${depth-5}`}/>)}
        <path d="M206 -94l25 -12M206 -90l25 -12"/>
      </g>)}
    </g>
  </g>;
}

function Seams({y}) {
  return <g stroke="#546580" fill="none" opacity=".72" strokeDasharray="3 5" transform={`translate(380 ${y})`}>
    {[-1,1].map(d=><g key={d}>
      <path d={`M${d*230} 0v135M0 ${d*113}v135`}/>
      <path d={`M${d*160} 20v126`} stroke="#244cdd" strokeDasharray="1 3"/>
    </g>)}
  </g>;
}

export default function Assembly({layer}) {
  return (
    <svg className={s.assembly} viewBox="0 0 760 593" fill="none" aria-hidden="true" data-layer={layer}>
      <defs>
        <linearGradient id="shell" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#e1e1da"/><stop offset=".58" stopColor="#f9f9f5"/><stop offset="1" stopColor="#eaeae4"/>
        </linearGradient>
        <linearGradient id="glass"><stop stopColor="#1138d4"/><stop offset=".48" stopColor="#436dfa"/><stop offset="1" stopColor="#0c3bd6"/></linearGradient>
        <linearGradient id="ceramic"><stop stopColor="#dddeda"/><stop offset=".5" stopColor="#b2b4b0"/><stop offset="1" stopColor="#f0f0eb"/></linearGradient>
        <pattern id="holes" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".92" fill="#3a3e45" /></pattern>
        <filter id="soft" x="-75%" y="-75%" width="250%" height="250%"><feGaussianBlur stdDeviation="19"/></filter>
      </defs>
      <g stroke="#787c81" opacity=".45" transform="translate(380 415)" strokeWidth=".76">
        {[-1,1].map(d=><g key={d} transform={`scale(${d} 1)`}>
          <path d="M-370 -48L70 168M348 -37L-72 169" strokeDasharray="4 5"/>
          <path d="M-339 -18h17m-8.5 -8v16M-199 72h15m-7.5 -8v16M-40 148h18m-9 -9v18"/>
        </g>)}
      </g>
      <Plate index={2} y={401} depth={25} body="url(#ceramic)" surface="#dfdfd8" stroke="#656760">
        <path d={plate} fill="url(#holes)" transform="scale(.81)" stroke="none"/>
        <Corners>
          {sequence(12).map(i=><rect key={i} x={-91+16*i} y="90" width="9" height="26" fill="#fdfdfb" strokeWidth=".9"/>)}
          <path d="M95 95h17v17H95Z" fill="#242627"/>
        </Corners>
      </Plate>
      <Seams y={268}/>
      <Plate index={1} y={266} depth={17} body="#0e32b3" surface="url(#glass)" stroke="#b8d9ff">
        <Corners>
          {sequence(10).map(i=><path key={i} strokeWidth=".83" d={`M${i*8+1} 116v-${12+i*1.7}l-35 -35v-35`}/>)}
          {sequence(10).map(i=><circle key={i} cx={i*8+1} cy="116" r="1.55" fill="#c4eaff" stroke="none"/>)}
          <rect x="92" y="91" width="13" height="13" fill="#0c2aa8"/>
          <path d="M102 77v-56l-23 -23v-62M107 78v-62l-23 -23v-57"/>
        </Corners>
        <rect x="-52" y="-52" width="104" height="104" fill="#1648ec"/>
        <circle cx="0" cy="0" r="36"/>
      </Plate>
      <Seams y={132}/>
      <Plate index={0} y={144} depth={21} body="url(#ceramic)" surface="url(#shell)" stroke="#676963">
        <Corners>
          <path d="M-75 105H75M-86 94h40l8 -8h64M76 95h16v-8" opacity=".58"/>
          {sequence(25).map(i=><path key={i} d={`M${-60+i*5} 112v${i%5?4:8}`} strokeWidth=".9"/>)}
          <path d="M81 81h9M85.5 76.5v9"/>
        </Corners>
        <path d={mark} stroke="#191c25" strokeWidth="3.4" strokeLinejoin="round" transform="rotate(-45) scale(1.55)"/>
      </Plate>
      <g transform="translate(380 144)">
        {[-1,1].map(d=><g key={d} transform={`translate(${d*230} 0)`}>
          <circle r="4" fill="#f5f5ef" stroke="#43474f"/>
          <path d="M0 5V126M0 144V251" stroke="#2857ed" strokeDasharray="2 4" />
          <circle className={s.packet} r="4.4" fill="#2857ed" stroke="#fff"/>
        </g>)}
      </g>
    </svg>
  );
}
