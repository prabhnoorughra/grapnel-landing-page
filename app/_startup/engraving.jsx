import s from "./site.module.css";

const range=n=>Array.from({length:n},(_,i)=>i);
const logo="M-18 0L-3 -24 18 -16 8 0 18 16 -3 24Z M-18 0L18 -16 M-18 0L18 16";

function Certificate({ticker,transform}) {
  return <g transform={transform}>
    <rect x="-144" y="-82" width="288" height="164" fill="#fafaf6" stroke="#4f5666"/>
    <rect x="-138" y="-76" width="276" height="152" stroke="#8590a1"/>
    <g clipPath="url(#cut)">
      {range(22).map(i=><path key={i} d={`M-146 ${27+i*4}Q-67 ${107-i*3} 8 ${48+i*3}T144 ${34+i*4}`} stroke="#9aabc9" strokeWidth=".7"/>)}
      {range(26).map(i=><ellipse key={i} rx="46" ry="26" cx="80" cy="-10" transform={`rotate(${i*7} 80 -10)`} stroke="#5574ad" strokeWidth=".65"/>)}
    </g>
    <path d={logo} transform="translate(80 -10) scale(.78)" stroke="#164dcf" strokeWidth="2.6"/>
    <text x="-117" y="4" fontSize="47" fontWeight="490" letterSpacing="-2.3" fill="#202630">{ticker}</text>
    <path d="M-117 19h76m-76 6h49M-118 -56h29m5 0h7" stroke="#435270"/>
  </g>;
}

function Coin({x,y,text}) {
  return <g transform={`translate(${x} ${y})`}>
    <circle r="98" fill="#c0cada" stroke="#53637e" cy="6"/>
    <circle r="98" fill="url(#metal)" stroke="#526484"/>
    <circle r="92" stroke="#485d84" strokeWidth="5" strokeDasharray="1 3"/>
    {range(32).map(i=><ellipse key={i} rx="84" ry="66" transform={`rotate(${i*5.625})`} stroke="#7990bc" strokeWidth=".65"/>)}
    <circle r="60" stroke="#4963aa"/>
    <text fill="#1849ca" dy=".35em" fontSize={text.length===1?78:38} textAnchor="middle" fontWeight="500" letterSpacing="-1.5">{text}</text>
  </g>;
}

function Contracts() {
  return <g>
    {range(24).map(i=><path key={i} d={`M260 ${140+i}C43 ${-132+i*6} 31 ${418-i*2} 260 ${140-i}S462 ${421-i*5} 260 ${140+i}Z`}
      stroke={i===0?"#194ee0":"#6379ac"} strokeWidth={i===0?2:.75} opacity={1-i*.025}/>)}
  </g>;
}

function Branch() {
  return <g>
    {[-1,1].map(side=><g key={side}>
      {range(14).map(i=><path key={i} d={`M66 ${140+i*side}H${216-i*4}L${290+i*3} ${140+side*76}H388`}
        stroke={side<0?"#194ee0":"#6d7b95"} opacity={1-i*.055}/>)}
      <text x="395" y={148+side*76} fontSize="24" fill="#161719">{side<0?"Call":"Put"}</text>
    </g>)}
    <circle cx="215" cy="140" r="6" fill="#194ee0"/>
  </g>;
}

export default function Engraving({current}) {
  return <svg className={s.art} viewBox="0 0 520 280" fill="none" aria-hidden="true">
    <defs>
      <clipPath id="cut"><rect x="-138" y="-76" width="276" height="152"/></clipPath>
      <linearGradient id="metal" x2=".8" y2="1"><stop stopColor="white"/><stop offset="1" stopColor="#dee7f8"/></linearGradient>
    </defs>
    {[
      <g key="shares"><Certificate ticker="SPY" transform="translate(226 113) rotate(-10)"/><Certificate ticker="AAPL" transform="translate(298 164) rotate(6)"/></g>,
      <g key="spot"><Coin x={192} y={110} text="ETH"/><Coin x={325} y={168} text="BTC"/></g>,
      <Contracts key="perps"/>,
      <Branch key="options"/>,
      <g key="funds">
        {range(16).map(i=><path key={i} d={`M15 ${115+i*4}L220 ${140+1.5*i}L506 ${85+i*6}`} stroke="#6379ac" opacity=".62"/>)}
        <path d="M22 142L225 150L482 122M462 109L482 122L465 139" stroke="#194ee0" strokeWidth="2"/>
        {["£","¥","$","€","₹"].map((symbol,i)=>
          <g key={symbol} transform={`translate(${72+i*94} ${i%2 ? 97 : 177}) scale(.61)`}>
            <Coin x={0} y={0} text={symbol}/>
          </g>
        )}
      </g>,
    ].map((graphic,i)=><g key={i} data-visible={current===i}>{graphic}</g>)}
  </svg>;
}
