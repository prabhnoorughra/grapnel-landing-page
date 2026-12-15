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
    this.ctx = canvas.getContext("2d");
    if (this.ctx) this.initSculpture();
  }

  destroy() {
    if (!this.ctx) return;
    window.removeEventListener("scroll", this.onScroll);
    this.motion.removeEventListener("change", this.onMotion);
    this.hero.removeEventListener("pointermove", this.onPointer);
    this.hero.removeEventListener("pointerleave", this.onOut);
    this.hero.removeEventListener("pointerdown", this.onPress);
    window.removeEventListener("blur", this.onOut);
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0; this.ctx = null;
    this.ro && this.ro.disconnect();
    this.io && this.io.disconnect();
  }

  // Hero: a folded network sheet — triangulated lattice creased like the Grapnel mark, with signals routed between hub nodes.
  initSculpture() {
    const cv = this.canvas, hero = cv.parentElement;
    this.hero = hero;
    this.motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.reduced = this.motion.matches;
    this.mouse = { x: 0, y: 0, in: false };
    this.t = 20;
    this.perfDrop = 0;
    this.frames = 0;
    this.acc = 0;
    this.onMotion = () => {
      this.reduced = this.motion.matches;
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.mouse.in = false;
      this.build();
      this.draw(this.t, 0);
      if (this.visible && !this.reduced) this.start();
    };
    this.motion.addEventListener("change", this.onMotion);
    this.onScroll = () => {
      if (!this.visible || this.reduced) return;
      this.scrollP = Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / (hero.clientHeight * .85)));
      this.mouse.in = false;
    };
    this.onOut = () => { this.mouse.in = false; };
    this.onPointer = e => {
      if (this.reduced || e.pointerType === "touch") return;
      const { left, top } = cv.getBoundingClientRect();
      this.mouse.x = e.clientX - left;
      this.mouse.y = e.clientY - top;
      this.mouse.in = this.mouse.y < this.h * .76 && !e.target.closest("a,button");
    };
    this.onPress = e => {
      if (this.reduced || e.target.closest("a,button") || e.button !== 0) return;
      const { left, top } = cv.getBoundingClientRect();
      const x = e.clientX - left, y = e.clientY - top;
      if (y < 70 || y > this.h * .68) return;
      this.impulse(x, y, -3.6);
      const distance = i => (this.sx[i]-x)**2 + (this.sy[i]-y)**2;
      if (!this.hubs.length) return;
      const nearest = this.hubs.reduce((a,b) => distance(a)<distance(b) ? a : b);
      this.launch(nearest, this.t);
    };
    hero.addEventListener("pointermove", this.onPointer, { passive:true });
    hero.addEventListener("pointerleave", this.onOut);
    hero.addEventListener("pointerdown", this.onPress, { passive:true });
    window.addEventListener("blur", this.onOut);
    window.addEventListener("scroll", this.onScroll, { passive:true });
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(cv);
    this.resize();
    this.io = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (this.visible) {
        this.onScroll();
        this.start();
      }
    });
    this.io.observe(hero);
  }

  rnd() { this.seed = (this.seed * 16807) % 2147483647; return (this.seed - 1) / 2147483646; }

  resize() {
    if (!this.ctx) return;
    const cv = this.canvas;
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h || (w === this.w && h === this.h)) return;
    const dpr = Math.min(window.devicePixelRatio || 1, w * h > 1.6e6 ? 1.5 : 2);
    this.w = w; this.h = h;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.build();
    this.draw(this.t, 0);
  }

  build() {
    const w = this.w, h = this.h;
    const dx = (w < 760 ? .215 : .235) * (1 + .18 * this.perfDrop), dz = dx * 0.866;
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
    this.force = new Float32Array(n);
    this.hubs = [];
    this.signals = [];
    this.seed = 97;
    this.nextSig = this.t + .75;
    this.settling = 0;
  }

  // Distribute hubs in screen space so a portrait crop still has connected routes.
  placeHubs() {
    const { w, h, sx, sy, hubs } = this;
    const columns = w < 760 ? 3 : 6;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < columns; col++) {
        const x = w * (col + .28 + .44 * this.rnd()) / columns;
        const y = h * (.19 + row * .16 + .09 * this.rnd());
        let best = -1, min = Infinity;
        for (let i = 0; i < sx.length; i++) {
          if (sx[i] < 15 || sx[i] > w-15 || hubs.includes(i)) continue;
          const dist = (sx[i]-x)**2 + (sy[i]-y)**2;
          if (dist < min) { min = dist; best = i; }
        }
        if (best >= 0) hubs.push(best);
      }
    }
    if (hubs.length > 1) this.launch(hubs[Math.floor(hubs.length / 2)], this.t - .45);
  }

  launch(from, time) {
    if (this.hubs.length < 2 || this.signals.length >= 7) return;
    const to = this.nearHub(from, 2 + Math.floor(this.rnd() * 3));
    const path = this.route(from, to);
    const speed = Math.max(3, (path.length-1) / (1.35 + this.rnd() * .7));
    this.signals.push({ path, start:time, speed });
  }

  impulse(x, y, strength) {
    const radius = Math.min(this.w,this.h) * .17;
    for (let i = 0; i < this.lv.length; i++) {
      const r2 = ((this.sx[i]-x)**2 + (this.sy[i]-y)**2) / (radius*radius);
      if (r2 < 1) this.lv[i] += strength * (1-r2)**2;
    }
    this.settling = 2;
  }

  // Springs restore the folded surface. Neighbor tension carries a disturbance
  // across it. Bound the integration step on slow and high-refresh displays.
  advance(dt) {
    const { mouse, sx, sy, ly, lv, force, adj } = this;
    if (mouse.in) this.settling = 2;
    if (!dt || !this.settling) return;
    this.settling = Math.max(0, this.settling - dt);
    if (!this.settling) {
      ly.fill(0);
      lv.fill(0);
      return;
    }
    const radius = Math.min(this.w,this.h) * .285;
    for (let i = 0; i < force.length; i++) {
      const falloff = mouse.in ? Math.max(0, 1 - ((sx[i]-mouse.x)**2 + (sy[i]-mouse.y)**2)/(radius*radius)) : 0;
      force[i] = 35 * falloff * falloff;
    }
    const steps = Math.ceil(dt*100), step = dt/steps;
    for (let pass = 0; pass < steps; pass++) {
      for (let i = 0; i < ly.length; i++) {
        const neighbors = adj[i];
        let tension = 0;
        for (const j of neighbors) tension += ly[j] - ly[i];
        lv[i] += step * (force[i] + 340 * tension/neighbors.length - 84*ly[i] - 12*lv[i]);
      }
      for (let i = 0; i < ly.length; i++) ly[i] += step * lv[i];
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
    if (this.reduced) return;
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
    const { w, h, F, X, Z, Y, ly, sx, sy, dd, E, T, cp, sp, camY, back } = this;
    const n = X.length;
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.48;
    const order = this.scrollP || 0, amp = 1 - order * 0.6;
    this.advance(dt);
    for (let i = 0; i < n; i++) {
      const x = X[i], z = Z[i];
      const y = amp * (
        .29 * Math.sin(1.12*x + .68*z + .145*t) +
        .19 * Math.sin(-.76*x + 1.56*z - .19*t) +
        .075 * Math.sin(2.26*x - .55*z + .22*t)
      );
      const yy = y + ly[i]; Y[i] = yy;
      const yp = yy - camY, zp = z + back;
      const d = -yp * sp + zp * cp, s = F / d;
      sx[i] = cx + x * s; sy[i] = cy - (yp * cp + zp * sp) * s; dd[i] = d;
    }
    if (!this.hubs.length) this.placeHubs();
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
    if (!this.reduced && t > this.nextSig && this.hubs.length > 1) {
      this.launch(this.hubs[Math.floor(this.rnd() * this.hubs.length)], t);
      this.nextSig = t + (w < 760 ? 1.55 : .95) + this.rnd()*.4;
    }
    this.signals = this.signals.filter(s => (t - s.start) < (s.path.length - 1)/s.speed + 1.25);
    for (const s of this.signals) {
      const path = s.path, L = path.length - 1;
      const prog = Math.min(L, (t - s.start) * s.speed);
      const after = Math.max(0, t - s.start - L / s.speed);
      const fade = Math.max(0, 1 - after / 1.25);
      const k0 = Math.floor(prog), fr = prog - k0;
      const hx = k0 < L ? sx[path[k0]] + (sx[path[k0 + 1]] - sx[path[k0]]) * fr : sx[path[L]];
      const hy = k0 < L ? sy[path[k0]] + (sy[path[k0 + 1]] - sy[path[k0]]) * fr : sy[path[L]];
      ctx.beginPath(); ctx.moveTo(sx[path[0]], sy[path[0]]);
      for (let k = 1; k <= k0; k++) ctx.lineTo(sx[path[k]], sy[path[k]]);
      ctx.lineTo(hx, hy);
      ctx.strokeStyle = 'rgba(25,78,224,' + (0.35 * fade).toFixed(3) + ')'; ctx.lineWidth = 1.1; ctx.stroke();
      if (after === 0) {
        // Taper the tail continuously, even as it crosses a vertex.
        let px = hx, py = hy, remaining = 110;
        for (let k = k0; k >= 0 && remaining > 0; k--) {
          const x = sx[path[k]], y = sy[path[k]];
          const length = Math.hypot(x-px, y-py);
          if (length < .1) continue;
          const next = Math.max(0, remaining - length);
          const tail = ctx.createLinearGradient(px,py,x,y);
          tail.addColorStop(0, `rgba(25,78,224,${remaining/110})`);
          tail.addColorStop(Math.min(1,remaining/length), `rgba(25,78,224,${next/110})`);
          ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(x,y);
          ctx.strokeStyle = tail; ctx.lineWidth = 1.7; ctx.stroke();
          remaining = next; px = x; py = y;
        }
        ctx.beginPath(); ctx.arc(hx, hy, 7, 0, TAU); ctx.fillStyle = 'rgba(25,78,224,0.16)'; ctx.fill();
        ctx.beginPath(); ctx.arc(hx, hy, 2.6, 0, TAU); ctx.fillStyle = '#194ee0'; ctx.fill();
        active.add(path[0]);
      } else {
        const B = path[L], rr = 5 + 22 * (1-fade*fade);
        if (!s.arrived) {
          this.impulse(sx[B], sy[B], .68);
          s.arrived = true;
        }
        ctx.beginPath(); ctx.arc(sx[B], sy[B], rr, 0, TAU);
        ctx.strokeStyle = 'rgba(25,78,224,' + (0.45 * fade*fade).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.stroke();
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
  }
}
