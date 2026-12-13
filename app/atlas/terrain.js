const ink = "#222830";
const blue = "#2458ed";
const bell = x => Math.exp(-x * x);

function lattice() {
  let seed = 41;
  const jitter = () => (seed = seed * 16807 % 2147483647) / 2147483647 - .5;
  return Array.from({ length: 32 }, (_, r) => Array.from({ length: 63 }, (_, c) => {
    const z = (r + jitter() * .54) / 30;
    const x = 1020 + (c - 31 + jitter() * .57 + (r % 2) / 2) * (24 + 88 * z ** 2);
    const ridge = (cx, cz, w, d) => bell((x - cx) / w) * bell((z - cz) / d);
    const h = 336 * ridge(1200 - 310 * z, .39, 244, .24)
      + 218 * ridge(1480, .62, 232, .29)
      + 123 * ridge(642, .66, 258, .19)
      + 173 * ridge(130, .81, 298, .25)
      + 94 * ridge(1080, .88, 213, .15)
      + 15 * Math.cos(.019 * x + z * 21) + 28 * Math.cos(.008 * x - z * 15) + jitter() * 21;
    const y = 408 + 620 * z ** 2 + 126 * bell((x - 396) / 390) - h;
    return { x, y, z, h, px:x, py:y, shade:jitter(), pin:jitter() > .46 };
  }));
}

export function landscape(canvas) {
  const ctx = canvas.getContext("2d");
  const grid = lattice();
  const routes = [
    [[26,20],[25,20],[24,21],[24,22],[23,22],[22,23],[22,24],[21,24],[20,25],[19,25],[19,26],[18,27],[17,27],[16,28],[16,29],[15,29],[14,30],[13,30],[12,31],[12,32],[11,32],[10,33],[10,34],[9,34],[9,35]],
    [[18,27],[18,28],[19,28],[19,29],[20,30],[20,31],[21,31],[21,32],[20,33],[20,34],[19,34],[18,35],[18,36],[17,36],[16,37],[15,37],[14,38],[14,39],[13,39],[12,40],[11,40]],
    [[20,30],[21,29],[22,30],[23,30],[24,31],[24,32],[25,32],[26,33],[27,33],[28,34],[29,34]],
  ].map(route => route.map(([r,c]) => grid[r][c]));
  let width, height, ratio, mobile;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    ratio = Math.min(devicePixelRatio, 2);
    mobile = width < 760;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
  }
  function face(a,b,c) {
    if (Math.max(a.px,b.px,c.px)<0 || Math.min(a.px,b.px,c.px)>width || Math.min(a.py,b.py,c.py)>height) return;
    const depth = Math.min(1,a.z * 1.75);
    const shade = Math.min(40, Math.max(0, 7 + .31 * (c.h - a.h) + .15 * (b.h - a.h) + 5 * a.shade)) * depth;
    ctx.beginPath();
    ctx.moveTo(a.px,a.py); ctx.lineTo(b.px,b.py); ctx.lineTo(c.px,c.py); ctx.closePath();
    ctx.fillStyle = `rgb(${247-shade} ${246-shade} ${242-shade * .81})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(56,63,72,${.05 + depth * .25})`;
    ctx.stroke();
  }
  function diamond(p, radius, color) {
    ctx.save();
    ctx.translate(p.px,p.py); ctx.rotate(Math.PI / 4);
    ctx.fillStyle="#faf9f5"; ctx.fillRect(-radius,-radius,2*radius,2*radius);
    ctx.strokeStyle=color;ctx.strokeRect(-radius,-radius,2*radius,2*radius);
    ctx.restore();
  }
  function draw(t, pointer) {
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    const scale = mobile ? width / 805 : width / 1440;
    for (const row of grid) for (const p of row) {
      const x = (p.x - (mobile ? 582 : 0)) * scale;
      const y = p.y * height / (mobile ? 935 : 820);
      const pull = bell((x - pointer.x) / 140) * bell((y - pointer.y) / 140) * pointer.power;
      p.px = x + Math.sin(t*.48 + p.z*5) * 6 * scale;
      p.py = y + Math.cos(t*.57 + p.x*.009 + p.z*8) * (4+5*p.z) - 27*pull;
    }
    ctx.save();
    ctx.translate(width * (mobile ? 1.41 : 1.18),height * .09);
    ctx.scale(-.68,.65);
    ctx.lineWidth=.76;
    ctx.globalAlpha=.42;
    for (let r=1;r<grid.length;r++) {
      const row=grid[r], prev=grid[r-1];
      for (let c=1;c<row.length;c++) {
        face(prev[c-1],prev[c],row[c-1]);
        face(prev[c],row[c],row[c-1]);
      }
    }
    ctx.restore();
    ctx.lineWidth = mobile ? .54 : .67;
    for (let r=1;r<grid.length;r++) {
      const row=grid[r], prev=grid[r-1];
      for(let c=1;c<row.length;c++) {
        if (r%2) {
          face(prev[c-1],prev[c],row[c-1]);
          face(prev[c],row[c],row[c-1]);
        } else {
          face(prev[c-1],prev[c],row[c]);
          face(prev[c-1],row[c],row[c-1]);
        }
      }
      for (const p of row) {
        if (p.px<0 || p.px>width || p.py>height || p.z<.17) continue;
        ctx.fillStyle = `rgba(31,37,49,${p.z*.7})`;
        ctx.beginPath(); ctx.arc(p.px,p.py,.45+p.z,0,Math.PI*2); ctx.fill();
        if (p.pin) diamond(p, mobile ? 2.5 : 3.2,ink);
      }
    }
    ctx.lineJoin="round";
    for (const [i,route] of routes.entries()) {
      ctx.beginPath();
      for (const p of route) ctx.lineTo(p.px,p.py);
      ctx.lineWidth = mobile ? 1.35 : 1.85;
      ctx.strokeStyle = i ? "#235cfbc4" : "#1452fb"; ctx.stroke();
      const phase = ((t*4.8 + (i===0?10:i===1?0:-4)) % 32 + 32) % 32;
      if (phase<route.length-1) {
        const j = Math.floor(phase), k = phase-j;
        const x = route[j].px*(1-k) + route[j+1].px*k;
        const y = route[j].py*(1-k) + route[j+1].py*k;
        const glow=ctx.createRadialGradient(x,y,0,x,y,23);
        glow.addColorStop(0,"#3465ff80"); glow.addColorStop(1,"#3465ff00");
        ctx.fillStyle=glow; ctx.fillRect(x-23,y-23,46,46);
        ctx.fillStyle=blue;ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();
      }
      for (const j of [0, route.length-1]) {
        const p = route[j];
        ctx.fillStyle="#2151f116";ctx.beginPath();ctx.arc(p.px,p.py,mobile?10:15,0,Math.PI*2);ctx.fill();
        diamond(p,mobile?3.5:5,blue);
        ctx.fillStyle=blue;ctx.beginPath();ctx.arc(p.px,p.py,2.2,0,Math.PI*2);ctx.fill();
      }
    }
  }
  return { resize, draw };
}
