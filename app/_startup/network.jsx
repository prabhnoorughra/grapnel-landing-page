"use client";

import { useEffect, useRef } from "react";

export default function Network() {
  const canvas = useRef(null);
  useEffect(() => {
    const sheet = new Sheet(canvas.current);
    return () => sheet.destroy();
  }, []);
  return <canvas aria-hidden="true" ref={canvas}/>;
}

class Sheet {
  constructor(canvas) {
    this.canvas = canvas;
    this.inkRGB = "22,23,25";
    this.bgHex = "#f8f7f3";
    this.initSculpture();
  }

  destroy() {
    window.removeEventListener("scroll", this.onScroll);
    window.removeEventListener('pointermove', this.onPointer);
    window.removeEventListener('pointerout', this.onOut);
    window.removeEventListener('pointercancel', this.onOut);
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0; this.ctx = null;
    this.ro && this.ro.disconnect();
    this.io && this.io.disconnect();
  }

  // Hero: a folded network sheet — triangulated lattice creased like the Grapnel mark, with signals routed between hub nodes.
  initSculpture() {
    const cv = this.canvas, hero = cv.parentElement;
    if (!cv || !hero || !cv.getContext) return;
    this.ctx = cv.getContext('2d');
    this.reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.mouse = { x: -9999, y: -9999, in: false };
    this.pStr = 0; this.t = 20; this.perfDrop = 0; this.frames = 0; this.acc = 0;
    this.seed = 41; this.nextSig = 20.4; this.onScroll = () => {
      this.scrollP = Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / (hero.clientHeight * .85)));
    };
    window.addEventListener("scroll", this.onScroll, { passive: true });
    this.onScroll();
    this.onPointer = e => {
      const r = hero.getBoundingClientRect();
      this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top;
      this.mouse.in = this.mouse.y >= 0 && this.mouse.y <= r.height;
    };
    this.onOut = e => { if (!e.relatedTarget || e.type === 'pointercancel') this.mouse.in = false; };
    window.addEventListener('pointermove', this.onPointer, { passive: true });
    window.addEventListener('pointerout', this.onOut, { passive: true });
    window.addEventListener('pointercancel', this.onOut, { passive: true });
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(hero);
    this.resize();
    this.visible = true;
    this.io = new IntersectionObserver(es => { this.visible = es[0].isIntersecting; if (this.visible) this.start(); }, { threshold: 0 });
    this.io.observe(hero);
    this.start();
  }

  rnd() { this.seed = (this.seed * 16807) % 2147483647; return (this.seed - 1) / 2147483646; }

  resize() {
    const cv = this.canvas, hero = cv.parentElement; if (!cv || !hero || !this.ctx) return;
    const w = hero.clientWidth, h = hero.clientHeight;
    if (w === this.w && h === this.h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, w * h > 1.6e6 ? 1.5 : 2);
    this.w = w; this.h = h;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.build();
    if (this.reduced || !this.raf) this.draw(this.t, 0);
  }

  build() {
    const w = this.w, h = this.h;
    const levels = [0.2, 0.25, 0.32, 0.42];
    let idx = w < 760 ? 2 : 1;
    idx = Math.min(3, idx + this.perfDrop);
    const dx = levels[idx], dz = dx * 0.866;
    const p = 0.74; this.cp = Math.cos(p); this.sp = Math.sin(p); this.camY = 1.6; this.back = 0.4;
    this.F = h * 0.95;
    const Z1 = 6.6;
    const depthAt = z => (z + this.back) * this.cp + this.camY * this.sp;
    const halfW = z => (w * 0.5 / this.F) * depthAt(z);
    const xmax = halfW(Z1) + 0.6;
    const C = Math.ceil((2 * xmax) / dx) + 2, R = Math.ceil(Z1 / dz) + 1;
    this.R = R; this.C = C; const n = R * C;
    const X = new Float32Array(n), Z = new Float32Array(n);
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const i = r * C + c; X[i] = -xmax + (c + (r % 2) * 0.5) * dx; Z[i] = r * dz; }
    this.X = X; this.Z = Z;
    const E = [], T = [], adj = Array.from({ length: n }, () => []);
    const link = (a, b) => { E.push(a, b); adj[a].push(b); adj[b].push(a); };
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const i = r * C + c;
      if (c + 1 < C) link(i, i + 1);
      if (r + 1 >= R) continue;
      const nb = (r + 1) * C;
      if (r % 2 === 0) {
        if (c >= 1) link(i, nb + c - 1);
        link(i, nb + c);
        if (c + 1 < C) T.push(i, i + 1, nb + c);
        if (c >= 1) T.push(i, nb + c - 1, nb + c);
      } else {
        link(i, nb + c);
        if (c + 1 < C) { link(i, nb + c + 1); T.push(i, i + 1, nb + c + 1); T.push(i, nb + c, nb + c + 1); }
      }
    }
    this.E = Uint32Array.from(E); this.T = Uint32Array.from(T); this.adj = adj;
    this.Y = new Float32Array(n); this.ly = new Float32Array(n); this.lv = new Float32Array(n);
    this.sx = new Float32Array(n); this.sy = new Float32Array(n); this.dd = new Float32Array(n);
    // hubs
    this.seed = 41;
    const hubs = [], minD = dx * 5;
    for (let tries = 0; tries < 4000 && hubs.length < 30; tries++) {
      const i = Math.floor(this.rnd() * n);
      if (Z[i] < 0.9 || Z[i] > 5.2 || Math.abs(X[i]) > halfW(Z[i]) * 0.92) continue;
      if (hubs.some(j => Math.hypot(X[i] - X[j], Z[i] - Z[j]) < minD * (0.6 + Z[i] * 0.15))) continue;
      hubs.push(i);
    }
    this.hubs = hubs; this.signals = []; this.seed = 97;
    if (this.reduced && hubs.length > 3) {
      const A = hubs[0], B = this.nearHub(A, 2);
      this.signals.push({ path: this.route(A, B), start: 0, speed: 1, frozen: 0.7 });
    }
  }

  nearHub(A, k) {
    const { X, Z } = this;
    const s = this.hubs.filter(j => j !== A).sort((p, q) => Math.hypot(X[p] - X[A], Z[p] - Z[A]) - Math.hypot(X[q] - X[A], Z[q] - Z[A]));
    return s[Math.min(s.length - 1, k)];
  }

  route(A, B) {
    const { X, Z, adj } = this; const path = [A]; let cur = A;
    for (let s = 0; s < 120 && cur !== B; s++) {
      let best = cur, bd = 1e9;
      for (const nb of adj[cur]) { const d = Math.hypot(X[nb] - X[B], Z[nb] - Z[B]); if (d < bd) { bd = d; best = nb; } }
      if (best === cur) break; cur = best; path.push(cur);
    }
    return path;
  }

  start() {
    if (!this.ctx) return;
    if (this.reduced) { this.draw(this.t, 0); return; }
    if (this.raf) return;
    this.last = performance.now();
    const loop = now => {
      if (!this.visible || !this.ctx) { this.raf = 0; return; }
      const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
      this.t += dt; this.acc += dt; this.frames++;
      if (this.frames >= 90) {
        if (this.acc / this.frames > 0.026 && this.perfDrop < 2) { this.perfDrop++; this.build(); }
        this.frames = 0; this.acc = 0;
      }
      this.draw(this.t, dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  draw(t, dt) {
    const ctx = this.ctx; if (!ctx || !this.R) return;
    const { w, h, F, X, Z, Y, ly, lv, sx, sy, dd, E, T, cp, sp, camY, back } = this;
    const n = X.length;
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.48;
    const order = this.scrollP || 0, amp = 1 - order * 0.6;
    const m = this.mouse;
    this.pStr += ((m.in && dt > 0 ? 1 : 0) - this.pStr) * Math.min(1, dt * 3);
    const rad = Math.min(w, h) * 0.26;
    const tri = u => Math.abs(u - Math.floor(u) - 0.5) * 2 - 0.5;
    for (let i = 0; i < n; i++) {
      const x = X[i], z = Z[i];
      const y = amp * (0.66 * tri(x * 0.16 + z * 0.085 + t * 0.017) + 0.42 * tri(-x * 0.1 + z * 0.19 - t * 0.012) + 0.16 * tri(x * 0.36 - z * 0.05 + t * 0.028));
      if (dt > 0) {
        let target = 0;
        if (this.pStr > 0.01) {
          const yp = y + ly[i] - camY, zp = z + back, d0 = -yp * sp + zp * cp, s0 = F / d0;
          const qx = cx + x * s0, qy = cy - (yp * cp + zp * sp) * s0;
          const k = Math.max(0, 1 - Math.hypot(qx - m.x, qy - m.y) / rad);
          target = 0.42 * k * this.pStr;
        }
        lv[i] = (lv[i] + (target - ly[i]) * 0.06) * 0.85; ly[i] += lv[i];
      }
      const yy = y + ly[i]; Y[i] = yy;
      const yp = yy - camY, zp = z + back;
      const d = -yp * sp + zp * cp, s = F / d;
      sx[i] = cx + x * s; sy[i] = cy - (yp * cp + zp * sp) * s; dd[i] = d;
    }
    const near = 1.3, span = 4.9;
    const cl = d => Math.max(0, Math.min(1, 1 - (d - near) / span));
    const off = (a, b, c) => (sx[a] < -40 && sx[b] < -40 && (c < 0 || sx[c] < -40)) || (sx[a] > w + 40 && sx[b] > w + 40 && (c < 0 || sx[c] > w + 40)) || (sy[a] < -40 && sy[b] < -40 && (c < 0 || sy[c] < -40)) || (sy[a] > h + 40 && sy[b] > h + 40 && (c < 0 || sy[c] > h + 40));

    // facet shading — reads as folded paper
    const LB = 7, tb = this.tb || (this.tb = Array.from({ length: LB }, () => []));
    for (let b = 0; b < LB; b++) tb[b].length = 0;
    const lx = -0.45, lyv = 0.78, lz = -0.44;
    for (let q = 0; q < T.length; q += 3) {
      const a = T[q], b = T[q + 1], c = T[q + 2];
      if (off(a, b, c)) continue;
      const e1x = X[b] - X[a], e1y = Y[b] - Y[a], e1z = Z[b] - Z[a], e2x = X[c] - X[a], e2y = Y[c] - Y[a], e2z = Z[c] - Z[a];
      let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
      if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const nl = Math.hypot(nx, ny, nz) || 1;
      const lit = (nx * lx + ny * lyv + nz * lz) / nl;
      const shade = (1 - Math.max(0, lit)) * cl((dd[a] + dd[b] + dd[c]) / 3);
      const bi = Math.min(LB - 1, Math.floor(shade * LB * 1.6));
      if (bi > 0) tb[bi].push(a, b, c);
    }
    for (let b = 1; b < LB; b++) {
      const arr = tb[b]; if (!arr.length) continue;
      ctx.beginPath();
      for (let q = 0; q < arr.length; q += 3) { ctx.moveTo(sx[arr[q]], sy[arr[q]]); ctx.lineTo(sx[arr[q + 1]], sy[arr[q + 1]]); ctx.lineTo(sx[arr[q + 2]], sy[arr[q + 2]]); ctx.closePath(); }
      ctx.fillStyle = 'rgba(' + this.inkRGB + ',' + (b * 0.016).toFixed(3) + ')';
      ctx.fill();
    }

    // edges
    const bk = this.bk || (this.bk = [[], [], [], [], []]);
    for (let b = 0; b < 5; b++) bk[b].length = 0;
    for (let q = 0; q < E.length; q += 2) {
      const a = E[q], b = E[q + 1];
      if (off(a, b, -1)) continue;
      const v = cl((dd[a] + dd[b]) * 0.5); if (v <= 0.02) continue;
      bk[Math.min(4, Math.floor(v * 5))].push(a, b);
    }
    const alph = [0.05, 0.09, 0.14, 0.2, 0.28], wid = [0.5, 0.6, 0.7, 0.85, 1];
    for (let b = 0; b < 5; b++) {
      const arr = bk[b]; if (!arr.length) continue;
      ctx.beginPath();
      for (let q = 0; q < arr.length; q += 2) { ctx.moveTo(sx[arr[q]], sy[arr[q]]); ctx.lineTo(sx[arr[q + 1]], sy[arr[q + 1]]); }
      ctx.strokeStyle = 'rgba(' + this.inkRGB + ',' + alph[b] + ')'; ctx.lineWidth = wid[b]; ctx.stroke();
    }

    // vertices
    ctx.fillStyle = 'rgba(' + this.inkRGB + ',0.5)';
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      if (sx[i] < -5 || sx[i] > w + 5 || sy[i] < -5 || sy[i] > h + 5) continue;
      const v = cl(dd[i]); if (v < 0.38) continue;
      const s = 0.7 + v * 1.5; ctx.rect(sx[i] - s / 2, sy[i] - s / 2, s, s);
    }
    ctx.fill();

    // signals routed hub to hub
    const TAU = Math.PI * 2, active = new Set();
    if (!this.reduced && dt > 0 && this.hubs.length > 3) {
      if (t > this.nextSig && this.signals.length < 16) {
        const A = this.hubs[Math.floor(this.rnd() * this.hubs.length)];
        const B = this.nearHub(A, 1 + Math.floor(this.rnd() * 4));
        const path = this.route(A, B);
        if (path.length > 2) this.signals.push({ path, start: t, speed: 6 + this.rnd() * 3 });
        this.nextSig = t + 0.3 + this.rnd() * 0.4;
      }
    }
    this.signals = this.signals.filter(s => s.frozen || (t - s.start) * s.speed < s.path.length - 1 + s.speed * 2.5);
    for (const s of this.signals) {
      const path = s.path, L = path.length - 1;
      const prog = s.frozen ? L * s.frozen : Math.min(L, (t - s.start) * s.speed);
      const after = s.frozen ? 0 : Math.max(0, (t - s.start) - L / s.speed);
      const fade = Math.max(0, 1 - after / 2.5);
      const k0 = Math.floor(prog), fr = prog - k0;
      const hx = k0 < L ? sx[path[k0]] + (sx[path[k0 + 1]] - sx[path[k0]]) * fr : sx[path[L]];
      const hy = k0 < L ? sy[path[k0]] + (sy[path[k0 + 1]] - sy[path[k0]]) * fr : sy[path[L]];
      ctx.beginPath(); ctx.moveTo(sx[path[0]], sy[path[0]]);
      for (let k = 1; k <= k0; k++) ctx.lineTo(sx[path[k]], sy[path[k]]);
      ctx.lineTo(hx, hy);
      ctx.strokeStyle = 'rgba(25,78,224,' + (0.35 * fade).toFixed(3) + ')'; ctx.lineWidth = 1.1; ctx.stroke();
      if (after === 0) {
        ctx.beginPath(); ctx.moveTo(hx, hy);
        for (let k = k0, c = 0; k >= 0 && c < 3; k--, c++) ctx.lineTo(sx[path[k]], sy[path[k]]);
        ctx.strokeStyle = 'rgba(25,78,224,0.95)'; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.beginPath(); ctx.arc(hx, hy, 7, 0, TAU); ctx.fillStyle = 'rgba(25,78,224,0.16)'; ctx.fill();
        ctx.beginPath(); ctx.arc(hx, hy, 2.6, 0, TAU); ctx.fillStyle = '#194ee0'; ctx.fill();
        active.add(path[0]);
      } else {
        const B = path[L], rr = 5 + Math.min(after, 1.1) * 34;
        ctx.beginPath(); ctx.arc(sx[B], sy[B], rr, 0, TAU);
        ctx.strokeStyle = 'rgba(25,78,224,' + (0.6 * fade).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.stroke();
        if (fade > 0.3) active.add(B);
      }
    }

    // hubs: diamond nodes
    ctx.lineWidth = 1.2;
    for (const i of this.hubs) {
      if (sx[i] < -10 || sx[i] > w + 10 || sy[i] < -10 || sy[i] > h + 10) continue;
      const v = cl(dd[i]); const sz = 2.6 + v * 3.4;
      ctx.beginPath();
      ctx.moveTo(sx[i], sy[i] - sz); ctx.lineTo(sx[i] + sz, sy[i]); ctx.lineTo(sx[i], sy[i] + sz); ctx.lineTo(sx[i] - sz, sy[i]); ctx.closePath();
      ctx.fillStyle = active.has(i) ? '#194ee0' : this.bgHex; ctx.fill();
      ctx.strokeStyle = active.has(i) ? '#194ee0' : 'rgba(' + this.inkRGB + ',' + (0.4 + 0.5 * v).toFixed(3) + ')'; ctx.stroke();
    }

    // calm band for the hero copy + soft horizon
    const y0 = w < 760 ? 0.4 : 0.58, y1 = w < 760 ? 0.62 : 0.86;
    ctx.globalCompositeOperation = 'destination-out';
    let g = ctx.createLinearGradient(0, h * y0, 0, h * y1);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.95)');
    ctx.fillStyle = g; ctx.fillRect(0, h * y0, w, h * (1 - y0));
    g = ctx.createLinearGradient(0, 0, 0, h * 0.2);
    g.addColorStop(0, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h * 0.2);
    ctx.globalCompositeOperation = 'source-over';
  }
}
