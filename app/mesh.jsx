const rows = Array.from({ length: 65 }, (_, i) => i / 64);
const columns = Array.from({ length: 51 }, (_, i) => i * 32 - 80);

function point(x, t) {
  const wave = (center, width) => Math.exp(-(((x - center) / width) ** 2));
  const y = 177 + 220 * t - (157 - 95 * t) * wave(1060 + t * 277, 247)
    + 109 * wave(620 + t * 150, 263) + (138 * t - 103) * wave(130 + t * 420, 236)
    + 28 * Math.sin(x / 140 + t * 5);
  return [x + Math.round(68 * Math.sin(x / 350 + t * 2)), Math.round(y * 10) / 10];
}

const line = t => "M" + columns.map(x => point(x, t)).join(" ");
const crossings = columns.map(x => "M" + rows.filter((_, i) => i % 4 === 0).map(t => point(x, t)).join(" ")).join("");
const nodes = [144, 464, 816, 1168, 1392].map(x => point(x, .42));

export default function Mesh() {
  return (
    <div className="art" aria-hidden="true">
      <svg className="mesh" viewBox="0 0 1440 540" fill="none" preserveAspectRatio="none">
        <g id="weave" stroke="currentColor" strokeWidth="1">
          {rows.map(t => <path key={t} d={line(t)} opacity={0.62 - t * .47} />)}
          <path d={crossings} opacity=".22" />
        </g>
        <path id="route" d={line(.42)} pathLength="1" />
        <use href="#route" className="trace"/>
      </svg>
      {nodes.map(([x,y], i) => (
        <div key={x} className="node" style={{left:`${x / 14.4}%`, bottom:`${100 - y / 5.4}%`, "--delay":`${x * 1.8}ms`}}>
          {(i === 0 || i === 3) && <span className="flag">{i === 0 ? "order.pending" : "order.filled"}</span>}
        </div>
      ))}
    </div>
  );
}
