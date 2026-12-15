import s from "./diagrams.module.css";

const series = n => Array.from({ length: n }, (_, i) => i);

function Bank() {
  return <g>
    {series(33).map(i=><path key={i} d={`M${i*4-64} -20v60`} strokeWidth=".6" opacity=".36"/>)}
    <path fill="var(--paper)" d="M-80 56H80V65H-80ZM-73 48H73V56H-73ZM-66 41H66V48H-66Z"/>
    {[-54,-27,0,27,54].map(x=><g key={x} transform={`translate(${x} 0)`}>
      <path d="M-7-21H7L8 35H-8Z" fill="var(--paper)"/>
      <path d="M-5-21V35M-2-21V35M1-21V35M4-21V35M6-21V35" strokeWidth=".75"/>
      <path d="M-10-27H10V-23L7-20H-7L-10-23ZM-9 35H9L11 41H-11Z" fill="var(--paper)"/>
    </g>)}
    <path d="M-74-36H74V-27H-74Z M-82-36L0-73 82-36Z M-62-40L0-67 62-40Z" fill="var(--paper)"/>
    <path d="M-73-32H73M-71 52H71M-78 61H78" strokeDasharray="1 3" strokeWidth="3"/>
    <path transform="translate(0 -52) scale(.27)" d="M-18 0L-3-24 18-16 8 0 18 16-3 24Z M-18 0L18-16 M-18 0L18 16" strokeWidth="5"/>
  </g>;
}

function Market() {
  const bars = [[27,54],[15,34],[3,18],[11,37],[-12,19],[-30,-4],[-18,6],[-52,-24]];
  return <g>
    {series(5).map(i=><path key={i} d={`M-82 ${i*30-60}h164`} opacity=".38" strokeDasharray="1 4"/>)}
    {series(8).map(i=><path key={i} d={`M${i*20-70} -65v130`} opacity=".24" strokeDasharray="1 4"/>)}
    {bars.map(([top,bottom],i)=><g key={i} transform={`translate(${i*20-70} 0)`}>
      <path d={`M0 ${top-12}V${bottom+10}`}/>
      <rect x="-5" y={top} width="10" height={bottom-top} fill="var(--paper)"/>
      {i!==3 && i!==6 && <path d={`M0 ${top}V${bottom}`} strokeWidth="9" strokeDasharray="1.25 1.6"/>}
    </g>)}
  </g>;
}

function Wallet() {
  return <g>
    <g transform="rotate(-20)">
      <rect x="-60" y="-56" width="128" height="70" fill="var(--paper)"/>
      <rect x="-55" y="-51" width="118" height="60"/>
      {series(16).map(i=><ellipse key={i} cx="7" cy="-21" rx="24" ry="15" transform={`rotate(${i*11.25} 7 -21)`} strokeWidth=".7"/>)}
      <path d="M-48-44h16m72 0h16"/>
    </g>
    <path d="M-74-28Q-74-20-64-20H64Q72-20 72-12V54Q72 63 63 63H-62Q-74 63-74 51Z" fill="var(--paper)"/>
    <path d="M-74-28Q-74-37-64-37H-35M-66-13H65V56H-60Q-66 56-66 50Z" strokeDasharray="3 3" strokeWidth="1"/>
    {series(17).map(i=><path key={i} d={`M-65 ${12+i*2.6} Q-35 ${-22+i*5} -9 ${20+i*2} T47 ${9+i*2.8}`} strokeWidth=".65"/>)}
    <path d="M79 3H37A17 17 0 0 0 37 37H79Z" fill="var(--paper)"/>
    <circle cx="38" cy="20" r="6"/>
    <circle cx="38" cy="20" r="2" fill="currentColor"/>
  </g>;
}

const phases = [
  [Bank, "Deposit", [
    ["Fiat funding", "Customers deposit their local currency."],
    ["Stablecoin conversion", "Grapnel converts the deposit to USDC in the customer’s wallet."],
  ]],
  [Market, "Trade", [
    ["Venue funding", "Grapnel sends funds to the selected trading venue."],
    ["Order execution", "Grapnel routes the order and reports each fill to your app."],
  ]],
  [Wallet, "Withdraw", [
    ["Positions & exit", "Customers track their holdings and close positions in your app."],
    ["Fiat withdrawal", "Grapnel converts proceeds back to the customer’s preferred currency."],
  ]],
];

function MoneyRoute({vertical=false}) {
  const branches = vertical ? [54,80,106] : [25,80,135];
  return <svg className={vertical ? s.vertical : s.moneyRoute}
    viewBox={vertical ? "40 0 80 1200" : "0 0 1200 160"}
    preserveAspectRatio="none" fill="none" aria-hidden="true">
    <g transform={vertical ? "translate(160 0) rotate(90)" : undefined}>
    {!vertical && series(6).map(i=><path key={i} d={`M${100+200*i} 0v160`} stroke="currentColor" opacity=".12"/>)}
    {branches.map((y,i)=>{
      const path = `M30 80H300L500 ${y} 700 80H1160`;
      return <g key={y}>
        <path d={path} stroke="currentColor" strokeWidth="1.35"/>
        <path d={path} className={s.track} pathLength="100" style={{animationDelay:`-${i*2.4}s`}}/>
      </g>;
    })}
    <g stroke="currentColor" strokeWidth="1.5" fill="var(--paper)">
      <rect x="93" y="73" width="14" height="14" fill="currentColor"/>
      <rect x="291" y="71" width="18" height="18" transform="rotate(45 300 80)"/>
      {branches.map(y=><circle key={y} cx="500" cy={y} r="6"/>)}
      <rect x="689" y="69" width="22" height="22" transform="rotate(45 700 80)"
        fill="var(--blue)" stroke="var(--blue)"/>
      <circle cx="900" cy="80" r="13" fill="none"/>
      {[860,880,900].map(x=><circle key={x} cx={x} cy="80" r="2.5" fill="currentColor"/>)}
      <rect x="1092" y="72" width="16" height="16"/>
      <path d="M1150 73l12 7-12 7" fill="none"/>
    </g>
    {!vertical && <g textAnchor="middle" fill="var(--slate)" fontFamily="var(--mono)" fontSize="13">
      <text x="100" y="48">Fiat</text>
      <text x="300" y="48">USDC</text>
      <text x="1100" y="48">Fiat</text>
    </g>}
    </g>
  </svg>;
}

export function FundingFlow() {
  return <section className={s.section} id="how-it-works" aria-labelledby="flow-title">
    <div className={s.intro}>
      <h2 id="flow-title">How money moves.</h2>
      <p>Grapnel connects local currency deposits, onchain trades and fiat withdrawals.</p>
    </div>
    <div className={s.flow}>
      <MoneyRoute/>
      <MoneyRoute vertical/>
      {phases.map(([Drawing,title,steps],i)=><div className={s.phase} style={{"--column":i+1}} key={title}>
        <div className={s.art}>
          <svg className={s.drawing} viewBox="-100 -85 200 170" aria-hidden="true"><Drawing/></svg>
          <h3>{title}</h3>
        </div>
        <ol className={s.steps} start={i*2+1} aria-label={title}>
          {steps.map(([name,description],j)=><li key={name}>
            <span aria-hidden="true">0{i*2+j+1}</span>
            <h4>{name}</h4>
            <p>{description}</p>
          </li>)}
        </ol>
      </div>)}
    </div>
  </section>;
}

const services = [
  {
    title: "Funding",
    grapnel: [<>Accept local deposits and withdrawals. <span className={s.keepTogether}>Grapnel manages wallets and conversion.</span></>, "Local currency in and out."],
    separate: ["Connect payment providers and manage wallets and conversion separately.", "Separate payment and wallet APIs."],
  },
  {
    title: "Trading",
    grapnel: ["Use one order flow for stocks, ETFs, crypto and derivatives.", "One order flow across markets."],
    separate: ["Build and maintain an order flow for each trading venue.", "An order flow for each venue."],
  },
  {
    title: "Portfolio",
    grapnel: ["Read balances and positions across markets through one API.", "Balances and positions in one view."],
    separate: ["Combine balances and positions from each provider in your own system.", "Combine holdings across providers."],
  },
  {
    title: "Operations",
    grapnel: ["Trace orders and fills in one dashboard.", "One dashboard for orders and fills."],
    separate: ["Follow each order across provider logs and dashboards.", "Check separate logs and dashboards."],
  },
];

function AppScreen() {
  const chart = "M25 167l9-6 6 3 9-10 6 2 10-12 7 4 12-5 8 7 7-3 9 9 11-12 5 3 11-12 7 2 9-13 8 3 10-8 9 2 9-10 8 1";
  return <svg className={s.phone} viewBox="0 0 220 386" fill="none" aria-hidden="true">
    <defs>
      <pattern id="chart-hatch" width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M2 0v4" stroke="var(--blue)" strokeOpacity=".35"/>
      </pattern>
    </defs>
    <rect x="3" y="2" width="214" height="382" rx="32" fill="var(--paper)" stroke="currentColor" strokeWidth="2"/>
    <rect x="9" y="8" width="202" height="370" rx="26" fill="#fffefa" stroke="#adb1ba"/>
    <rect x="87" y="17" width="46" height="6" rx="3" fill="currentColor"/>
    <g fill="currentColor">
      <text x="25" y="58" fontSize="13" fontWeight="500">Your app</text>
      <text x="25" y="101" fontSize="26" fontWeight="500" letterSpacing="-1">$8,420.00</text>
      <circle cx="184" cy="52" r="11" fill="#e7edff"/>
      <circle cx="184" cy="49" r="3.5" fill="var(--blue)"/>
      <path d="M178 58a6 5 0 0 1 12 0Z" fill="var(--blue)"/>
    </g>
    <path d={`${chart}V185H25Z`} fill="url(#chart-hatch)"/>
    <path d={chart} stroke="var(--blue)" strokeWidth="1.8" strokeLinejoin="round"/>
    <text x="25" y="221" fill="currentColor" fontWeight="500" fontSize="14">Portfolio</text>
    {["Stocks","ETFs","Cash"].map((name,i)=><g key={name} transform={`translate(25 ${251+i*38})`}>
      <circle cx="10" r="10" cy="0" fill="#e7edff"/>
      <path d={["M4 4l4-6 3 3 5-6","M4 4v-6m4 6V-5m4 9V0m4 4V-3","M4-4h12v8H4Zm4 4h4"][i]} stroke="var(--blue)" strokeWidth="1.35"/>
      <text x="28" y="4" fontSize="12" fill="currentColor">{name}</text>
      <text x="169" y="4" textAnchor="end" fontSize="12" fill="currentColor">{["€4,120","€3,500","€800"][i]}</text>
      <path d="M0 19H170" stroke="#d9dbe0"/>
    </g>)}
    <rect x="78" y="364" width="64" height="3" rx="1.5" fill="currentColor"/>
  </svg>;
}

// Each junction connects the app to one or more service rows.
const providers = [
  [98, 70, [0, 1]],
  [150, 226, [0, 2, 3]],
  [213, 142, [1, 3]],
  [191, 343, [1, 2]],
  [286, 252, [0, 2]],
  [264, 48, [0, 1]],
];

function Routes() {
  return <div className={s.routes} aria-hidden="true">
    <svg viewBox="0 0 400 400" preserveAspectRatio="none" fill="none">
      <g className={s.separate} stroke="#a5a9ac">
        {providers.map(([x,y,rows])=><g key={x}>
          <path d={`M-4 200L${x} ${y}`}/>
          {rows.map(row=><path key={row} d={`M${x} ${y}L394 ${50+row*100}`}/>)}
          <path className={s.junction} d={`M${x} ${y}h.01`}/>
        </g>)}
      </g>
      <g className={s.grapnel}>
        <path d="M-4 200H160" stroke="currentColor"/>
        {services.map(({title},i)=>{
          const y=50+i*100;
          const curve=`C280 200 254 ${y} 394 ${y}`;
          return <g key={title}>
            <path d={`M160 200${curve}`} stroke="#859fdc"/>
            <path className={s.pulse} d={`M-4 200H160${curve}`} pathLength="100"
              style={{animationDelay:`-${[0,4,2,6][i]}s`}}/>
          </g>;
        })}
      </g>
    </svg>
    <svg className={`${s.hub} ${s.grapnel}`} viewBox="-40 -40 80 80" fill="none">
      <rect x="-39" y="-39" width="78" height="78" rx="9" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.6"/>
      <path d="M-18 0L-3-24 18-16 8 0 18 16-3 24Z M-18 0L18-16 M-18 0L18 16" stroke="var(--blue)" strokeWidth="3"/>
    </svg>
  </div>;
}

export function Benefits() {
  return <section className={s.section} id="benefits" aria-labelledby="benefits-title">
    <div className={s.intro}>
      <h2 id="benefits-title">What Grapnel handles.</h2>
      <div className={s.compare} role="radiogroup" aria-label="Compare integrations">
        <label>
          <input type="radio" name="integration" value="grapnel" defaultChecked/>
          With Grapnel
        </label>
        <label>
          <input type="radio" name="integration" value="separate"/>
          Separate providers
        </label>
      </div>
    </div>
    <div className={s.system}>
      <AppScreen/>
      <Routes/>
      <div className={s.services}>
        {services.map(({title,grapnel,separate})=><div key={title}>
          <h3>{title}</h3>
          <div className={s.copy}>
            <p className={s.grapnel}><span className={s.full}>{grapnel[0]}</span><span className={s.short}>{grapnel[1]}</span></p>
            <p className={s.separate}><span className={s.full}>{separate[0]}</span><span className={s.short}>{separate[1]}</span></p>
          </div>
        </div>)}
      </div>
    </div>
  </section>;
}
