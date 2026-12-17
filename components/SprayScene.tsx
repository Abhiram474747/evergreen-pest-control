"use client";
import { Fragment, useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FINAL, STEPS } from "@/lib/content";

/* Scroll layout (0 → 1): a short intro where the bottle slides in, then one
   "cycle" per step. In each cycle a roach walks in, is sprayed, flips onto its
   back and fades; the next scroll brings a new roach from the opposite edge. */
const N = STEPS.length;
const INTRO = 0.05;
const CYC = 0.2;
const FIN = INTRO + N * CYC;

const BW = 341, BH = 760; // bottle image
const NOZ_X = 0.03, NOZ_Y = 0.05; // nozzle tip inside the bottle image
const RW = 326, RH = 460; // roach image
const DEG = 180 / Math.PI;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

type Particle = {
  on: boolean; kind: 0 | 1 | 2; // 0 droplet · 1 mist · 2 lingering fog
  x: number; y: number; px: number; py: number; vx: number; vy: number;
  age: number; life: number; s0: number; s1: number; a: number; seed: number;
};

function softSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(120,224,170,0.95)");
  grd.addColorStop(0.45, "rgba(120,224,170,0.4)");
  grd.addColorStop(1, "rgba(120,224,170,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return c;
}

export default function SprayScene() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bottle = useRef<HTMLDivElement>(null);
  const roach = useRef<HTMLDivElement>(null);
  const flip = useRef<HTMLDivElement>(null);
  const imgTop = useRef<HTMLDivElement>(null);
  const imgDead = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const wipe = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const dots = useRef<(HTMLLIElement | null)[]>([]);
  const words = useRef<(HTMLSpanElement | null)[][]>([]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const sec = section.current!;
    const stg = stage.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sec.classList.add("reduced");
      return;
    }

    const S = { p: 0, sp: 0, t: 0, sf: 0, visible: false, beat: -1, phi: 38, lastX: 0, lastY: 0, alive: 0, act: -1, rs: 0, wi: -2, pPrev: 0, lastMove: performance.now(), done: false, doneAt: 0, auto: false, pinned: false, tw: null as gsap.core.Tween | null };
    const mist = softSprite();
    const pool: Particle[] = Array.from({ length: 380 }, () => ({
      on: false, kind: 1, x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, age: 0, life: 1, s0: 1, s1: 1, a: 1, seed: 0,
    }));
    let cursor = 0;

    // ---- geometry (measured once per resize, never per frame) -----------------
    const G = { W: 0, H: 0, dpr: 1, bw: 0, bh: 0, ax: 0, ay: 0, rw: 0, rh: 0, tx: 0, ty: 0, mobile: false };
    const layout = () => {
      const W = stg.clientWidth, H = stg.clientHeight;
      const mobile = W < 900;
      G.W = W; G.H = H; G.mobile = mobile;
      G.dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      cv.width = Math.round(W * G.dpr);
      cv.height = Math.round(H * G.dpr);
      cv.style.width = W + "px";
      cv.style.height = H + "px";

      G.bh = H * (mobile ? 0.25 : 0.46);
      G.bw = (G.bh * BW) / BH;
      G.ax = W * (mobile ? 0.5 : 0.7);
      G.ay = H * (mobile ? 0.135 : 0.25);
      G.rh = clamp(H * (mobile ? 0.15 : 0.2), 100, 210);
      G.rw = (G.rh * RW) / RH;
      G.tx = W * (mobile ? 0.3 : 0.44);
      G.ty = H * (mobile ? 0.45 : 0.6);

      const b = bottle.current!;
      b.style.width = G.bw + "px";
      b.style.height = G.bh + "px";
      b.style.left = G.ax - NOZ_X * G.bw + "px";
      b.style.top = G.ay - NOZ_Y * G.bh + "px";
      b.style.transformOrigin = `${NOZ_X * 100}% ${NOZ_Y * 100}%`;

      const r = roach.current!;
      r.style.width = G.rw + "px";
      r.style.height = G.rh + "px";
      const sh = shadow.current!;
      sh.style.width = G.rw * 0.72 + "px";
      sh.style.height = G.rh * 0.9 + "px";
      sp.style.cssText = `width:${G.rh * 2.4}px;height:${G.rh * 2.4}px;left:${G.tx - G.rh * 1.2}px;top:${G.ty - G.rh * 1.2}px`;
    };
    const sp = spot.current!;
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(stg);

    const spawn = (): Particle => {
      for (let i = 0; i < pool.length; i++) {
        cursor = (cursor + 1) % pool.length;
        if (!pool[cursor].on) return pool[cursor];
      }
      return pool[cursor];
    };

    // ---- per-cycle roach path ---------------------------------------------------
    const OFF = [[0, 0], [0.05, 0.04], [-0.05, -0.025], [0.03, 0.05]];
    const roachAt = (ci: number, t: number) => {
      const { W, H, rh } = G;
      const tx = G.tx + OFF[ci % OFF.length][0] * W * (G.mobile ? 0.7 : 1);
      const ty = G.ty + OFF[ci % OFF.length][1] * H;
      const top = ci % 2 === 0;
      const side = ci % 2 === 0 ? -1 : 1;
      const sx = tx + side * W * (G.mobile ? 0.18 : 0.12);
      const sy = top ? -rh * 0.8 : H + rh * 0.8;
      const cx = lerp(sx, tx, 0.2) - side * W * (G.mobile ? 0.12 : 0.1);
      const cy = lerp(sy, ty, 0.55);

      const u = clamp(t / 0.3);
      const s = u * (1.6 - 0.6 * u); // walk in, easing slightly as it nears the spot
      const q = 1 - s;
      let x = q * q * sx + 2 * q * s * cx + s * s * tx;
      let y = q * q * sy + 2 * q * s * cy + s * s * ty;
      const dx = 2 * q * (cx - sx) + 2 * s * (tx - cx);
      const dy = 2 * q * (cy - sy) + 2 * s * (ty - cy);
      const dl = Math.hypot(dx, dy) || 1;
      let hx = dx / dl, hy = dy / dl;
      // heading of the *final* approach (used while standing / staggering)
      const fx = tx - cx, fy = ty - cy, fl = Math.hypot(fx, fy) || 1;
      if (u >= 1) { hx = fx / fl; hy = fy / fl; }
      let r = Math.atan2(hx, -hy) * DEG;

      // scuttle: body sways side to side while walking
      const walk = u < 1 ? Math.sin(u * Math.PI) : 0;
      x += hy * Math.sin(u * 44) * rh * 0.035 * walk;
      y += -hx * Math.sin(u * 44) * rh * 0.035 * walk;
      r += Math.sin(u * 70) * 3 * walk;

      // sensed the spray: antennae twitch, then a drunken stagger
      r += Math.sin(t * 150) * 1.4 * smooth(0.3, 0.36, t) * (1 - smooth(0.4, 0.46, t));
      const stagger = smooth(0.4, 0.47, t) * (1 - smooth(0.6, 0.66, t));
      r += Math.sin(t * 92) * 15 * stagger;
      const crawl = smooth(0.4, 0.64, t) * rh * 0.3;
      x += hx * crawl + hy * Math.sin(t * 61) * rh * 0.05 * stagger;
      y += hy * crawl - hx * Math.sin(t * 61) * rh * 0.05 * stagger;

      // collapse onto its back
      const k = smooth(0.62, 0.72, t);
      const sx2 = k < 0.5 ? 1 - 2 * k : 2 * k - 1;
      r += 26 * k;
      const hop = 1 + 0.14 * Math.sin(Math.PI * k);
      // last twitches
      const tw = k >= 1 ? 1 - smooth(0.72, 0.86, t) : 0;
      r += Math.sin(t * 170) * 5 * tw;
      const fade = 1 - smooth(0.9, 0.99, t);
      return { x, y, r, sx: Math.max(0.02, sx2), hop: hop * lerp(1, 0.94, smooth(0.9, 1, t)), dead: k >= 0.5, alpha: fade };
    };

    // ---- scroll wiring ------------------------------------------------------------
    const pin = ScrollTrigger.create({
      trigger: sec,
      start: "top top",
      end: "+=500%",
      pin: true,
      anticipatePin: 1,
      onUpdate: (self) => (S.p = self.progress),
      onToggle: (self) => {
        S.pinned = self.isActive;
        document.documentElement.classList.toggle("in-scene", self.isActive);
      },
    });
    const vis = ScrollTrigger.create({
      trigger: sec,
      start: "top bottom",
      end: "+=640%",
      onToggle: (self) => (S.visible = self.isActive),
    });

    // ---- hands-free mode: after reading, glide to the next step unless the user scrolls ----
    const REST = 0.3; // point inside a cycle where the roach stands and the card is fully shown
    const nextTarget = (p: number) => {
      for (let j = 0; j < N; j++) {
        const r = INTRO + CYC * (j + REST);
        if (r > p + 0.02) return r;
      }
      const f = FIN + 0.06;
      return f > p + 0.01 ? f : null;
    };
    const startAuto = () => {
      const target = nextTarget(S.p);
      if (target == null) return;
      const y0 = window.scrollY;
      const y1 = pin.start + (pin.end - pin.start) * target;
      const proxy = { y: y0 };
      S.auto = true;
      S.tw = gsap.to(proxy, {
        y: y1,
        duration: clamp((Math.abs(y1 - y0) / G.H) * 2.4, 1.2, 3.4),
        ease: "power2.inOut",
        onUpdate: () => window.scrollTo(0, proxy.y),
        onComplete: () => { S.auto = false; S.lastMove = performance.now(); },
      });
    };
    const userTouch = () => {
      S.lastMove = performance.now();
      if (S.auto) { S.tw?.kill(); S.auto = false; }
    };
    const evs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    evs.forEach((e) => window.addEventListener(e, userTouch, { passive: true }));

    const tick = (_t: number, dtMs: number) => {
      if (!S.visible) return;
      const dt = Math.min(dtMs, 50) / 1000;
      S.t += dt;
      const prev = S.sp;
      S.sp += (S.p - S.sp) * (1 - Math.exp(-dt * 10.5));
      const p = S.sp;
      const vel = (p - prev) / dt; // forward scroll speed (progress / s)

      // the spray only appears while the page is actually being scrolled forward
      const want = vel > 0.006 ? 0.3 + 0.7 * clamp(vel / 0.12) : 0;
      S.sf += (want - S.sf) * (1 - Math.exp(-dt * (want > S.sf ? 21 : 10.5)));

      // ---- which cycle ----
      const inCycle = p >= INTRO && p < FIN;
      const raw = (p - INTRO) / CYC;
      const ci = clamp(Math.floor(raw), 0, N - 1);
      const t = clamp(raw - ci);
      const beat = inCycle ? ci : -1;
      if (beat !== S.beat) {
        S.beat = beat;
        dots.current.forEach((d, i) => d?.classList.toggle("on", i === beat));
      }

      // ---- roach ----
      let rx = G.tx, ry = G.ty, rVisible = false;
      const rEl = roach.current!;
      if (inCycle) {
        const r = roachAt(ci, t);
        rx = r.x; ry = r.y; rVisible = r.alpha > 0.02;
        rEl.style.opacity = String(r.alpha);
        rEl.style.transform = `translate3d(${r.x - G.rw / 2}px,${r.y - G.rh / 2}px,0) rotate(${r.r}deg)`;
        flip.current!.style.transform = `scale(${r.hop * 1},${r.hop}) scaleX(${r.sx})`;
        imgTop.current!.style.opacity = r.dead ? "0" : "1";
        imgDead.current!.style.opacity = r.dead ? "1" : "0";
        shadow.current!.style.transform = `translate3d(${r.x - G.rw * 0.36 + 7}px,${r.y - G.rh * 0.45 + 12}px,0) rotate(${r.r}deg)`;
        shadow.current!.style.opacity = String(r.alpha * 0.85);
        S.lastX = r.x; S.lastY = r.y;
      } else {
        rEl.style.opacity = "0";
        shadow.current!.style.opacity = "0";
      }
      spot.current!.style.opacity = String(smooth(0, INTRO, p) * (1 - smooth(FIN, FIN + 0.04, p)));

      // ---- spray envelope (only while the roach is being treated) ----
      const win = inCycle ? smooth(0.33, 0.39, t) * (1 - smooth(0.58, 0.64, t)) : 0;
      const e = win * S.sf;

      // ---- bottle: slides in, aims at the roach, squeezes during the spray ----
      const ent = smooth(0, INTRO, p);
      const dxn = rx - G.ax, dyn = ry - G.ay;
      const aim = clamp(Math.atan2(dyn, -dxn) * DEG, 16, G.mobile ? 64 : 58);
      S.phi += (aim - S.phi) * (1 - Math.exp(-dt * 6));
      const shake = Math.sin(S.t * 57) * e;
      bottle.current!.style.opacity = String(clamp(ent * 1.5));
      bottle.current!.style.transform =
        `translate3d(${(1 - ent) * G.W * 0.14 + shake * 0.8}px,${(1 - ent) * 30 + shake * 0.6}px,0) rotate(${-S.phi + 1.6 * e}deg) scale(${1 - 0.02 * e})`;

      // ---- panels ----
      let act = -1;
      STEPS.forEach((_, i) => {
        const el = panels.current[i];
        if (!el) return;
        const lt = (p - (INTRO + i * CYC)) / CYC;
        const a = smooth(0.04, 0.16, lt) * (1 - smooth(0.86, 0.98, lt));
        el.style.opacity = String(a);
        el.style.transform = `translate3d(0,${(1 - smooth(0.04, 0.16, lt)) * 34 - smooth(0.86, 0.98, lt) * 22}px,0)`;
        el.style.pointerEvents = a > 0.5 ? "auto" : "none";
        if (a > 0.5) act = i;
      });
      const fp = panels.current[N];
      if (fp) {
        const a = smooth(FIN + 0.005, FIN + 0.05, p) * (1 - smooth(0.935, 0.95, p));
        fp.style.opacity = String(a);
        fp.style.transform = `translate3d(0,${(1 - smooth(FIN + 0.005, FIN + 0.05, p)) * 34}px,0)`;
        fp.style.pointerEvents = a > 0.5 ? "auto" : "none";
        if (a > 0.5) act = N;
      }

      // read-along: the text stays hidden until its word is spoken, one word at a time
      const now = performance.now();
      if (Math.abs(S.p - S.pPrev) > 1e-6) { S.lastMove = now; S.pPrev = S.p; }
      if (act !== S.act) {
        words.current[S.act]?.forEach((w) => w && (w.className = "w"));
        S.act = act; S.rs = 0; S.wi = -2; S.done = false;
        // scrolling fast: don't make the reader wait — show the whole sentence at once
        if (act >= 0 && !S.auto && Math.abs(S.p - S.sp) > 0.008) {
          const fw = words.current[act] ?? [];
          fw.forEach((w) => w && (w.className = "w read"));
          S.rs = now; S.wi = fw.length; S.done = true; S.doneAt = now;
        }
      }
      let reading = false;
      if (act >= 0) {
        const ws = words.current[act] ?? [];
        if (!S.rs && !S.auto && now - S.lastMove > 200) S.rs = now; // begin once the scene has settled
        if (S.rs) {
          const idx = Math.min(ws.length, Math.floor((now - S.rs - 150) / 160));
          if (idx !== S.wi) {
            S.wi = idx;
            ws.forEach((w, j) => w && (w.className = j < idx ? "w read" : j === idx ? "w now" : "w"));
          }
          if (idx >= ws.length && !S.done) { S.done = true; S.doneAt = now; }
          reading = !S.done;
        } else reading = true; // about to start
      }
      const idleFrom = Math.max(S.lastMove, S.done ? S.doneAt : 0);
      if (S.pinned && !S.auto && !reading && !(act === N && S.done) && now - idleFrom > 700) startAuto();

      // ---- spray particles ----------------------------------------------------------
      const ang = Math.atan2(Math.sin(S.phi / DEG), -Math.cos(S.phi / DEG));
      const dxs = Math.cos(ang), dys = Math.sin(ang);
      const nx = G.ax + dxs * 3, ny = G.ay + dys * 3;
      const dist = Math.max(120, Math.hypot(rx - G.ax, ry - G.ay));
      const f60 = Math.min(dt * 60, 3);
      if (e > 0.04) {
        const nd = Math.round(e * 9 * f60 * (G.mobile ? 0.7 : 1));
        for (let i = 0; i < nd; i++) {
          const q = spawn();
          const a = ang + (Math.random() + Math.random() - 1) * 0.2;
          const life = 0.3 + Math.random() * 0.45;
          const v = (dist / life) * (0.8 + Math.random() * 0.75);
          q.on = true; q.kind = 0; q.age = 0; q.life = life; q.seed = Math.random() * 6.28;
          q.x = q.px = nx; q.y = q.py = ny;
          q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v;
          q.s0 = q.s1 = 0.7 + Math.random() * 1.3; q.a = 0.85;
        }
        const nm = Math.round(e * 3.4 * f60 * (G.mobile ? 0.7 : 1));
        for (let i = 0; i < nm; i++) {
          const q = spawn();
          const a = ang + (Math.random() + Math.random() - 1) * 0.28;
          const life = 0.8 + Math.random() * 0.6;
          const v = (dist / life) * (0.55 + Math.random() * 0.5);
          q.on = true; q.kind = 1; q.age = 0; q.life = life; q.seed = Math.random() * 6.28;
          q.x = nx; q.y = ny;
          q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v;
          q.s0 = 8; q.s1 = (G.mobile ? 80 : 120) + Math.random() * 70; q.a = 0.34 + Math.random() * 0.2;
        }
        if (rVisible && Math.random() < e * 0.5 * f60) {
          const q = spawn();
          q.on = true; q.kind = 2; q.age = 0; q.life = 1.3 + Math.random() * 0.8; q.seed = Math.random() * 6.28;
          q.x = rx + (Math.random() - 0.5) * G.rh * 0.8; q.y = ry + (Math.random() - 0.5) * G.rh * 0.8;
          q.vx = (Math.random() - 0.5) * 14; q.vy = -8 - Math.random() * 10;
          q.s0 = G.rh * 0.6; q.s1 = G.rh * (1.4 + Math.random() * 0.8); q.a = 0.16;
        }
      }

      // ---- draw (skipped entirely when there is nothing alive) ---------------------
      let alive = 0;
      for (const q of pool) if (q.on) alive++;
      if (alive || S.alive) {
        ctx.setTransform(G.dpr, 0, 0, G.dpr, 0, 0);
        ctx.clearRect(0, 0, G.W, G.H);
        ctx.lineCap = "round";
        ctx.strokeStyle = "#6fdca2";
        for (const q of pool) {
          if (!q.on) continue;
          q.age += dt;
          if (q.age >= q.life) { q.on = false; continue; }
          const k = q.age / q.life;
          q.px = q.x; q.py = q.y;
          if (q.kind === 0) {
            q.vy += 150 * dt;
            q.x += q.vx * dt; q.y += q.vy * dt;
            ctx.globalAlpha = q.a * (1 - k * k);
            ctx.lineWidth = q.s0 * 1.4;
            ctx.beginPath();
            ctx.moveTo(q.px - q.vx * 0.004, q.py - q.vy * 0.004);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          } else {
            const drag = q.kind === 1 ? 2.4 : 1.2;
            q.vx *= Math.exp(-drag * dt); q.vy *= Math.exp(-drag * dt);
            q.vx += Math.sin(q.age * 6 + q.seed) * 26 * dt;
            q.vy += Math.cos(q.age * 5 + q.seed) * 20 * dt - 6 * dt;
            q.x += q.vx * dt; q.y += q.vy * dt;
            const size = q.s0 + (q.s1 - q.s0) * Math.pow(k, 1.15);
            ctx.globalAlpha = q.a * smooth(0, 0.4, k) * (1 - smooth(0.45, 1, k));
            ctx.drawImage(mist, q.x - size / 2, q.y - size / 2, size, size);
          }
        }
        ctx.globalAlpha = 1;
      }
      S.alive = alive;

      // ---- finale: soft wipe into the next section ----------------------------------
      const w = wipe.current!;
      const r = smooth(0.95, 1, p) * 150;
      w.style.clipPath = `circle(${r}% at 30% 60%)`;
      w.style.visibility = r > 0 ? "visible" : "hidden";
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      evs.forEach((e) => window.removeEventListener(e, userTouch));
      S.tw?.kill();
      ro.disconnect();
      pin.kill();
      vis.kill();
      document.documentElement.classList.remove("in-scene");
    };
  }, []);

  return (
    <section id="process" ref={section} className="scene" aria-label="How we work">
      <div className="stage" ref={stage}>
        <div className="stage-bg" aria-hidden="true" />
        <div className="spot" ref={spot} aria-hidden="true" />

        <div className="roach-shadow" ref={shadow} aria-hidden="true" />
        <div className="roach" ref={roach} aria-hidden="true">
          <div className="r-flip" ref={flip}>
            <div className="r-img r-top" ref={imgTop}>
              <Image src="/img/roach-top.webp" alt="" width={RW} height={RH} sizes="200px" />
            </div>
            <div className="r-img r-dead" ref={imgDead}>
              <Image src="/img/roach-dead.webp" alt="" width={RW} height={RH} sizes="200px" />
            </div>
          </div>
        </div>

        <canvas ref={canvas} className="spray-canvas" aria-hidden="true" />

        <div className="bottle" ref={bottle}>
          <Image src="/img/bottle.webp" alt="Evergreen spray bottle" width={BW} height={BH} sizes="(max-width: 900px) 30vw, 16vw" />
        </div>

        <div className="scene-head">
          <p className="eyebrow">How we work</p>
          <ol className="beats" aria-hidden="true">
            {STEPS.map((s, i) => (
              <li key={s.k} ref={(el) => { dots.current[i] = el; }}>
                <b>{String(i + 1).padStart(2, "0")}</b>
                <span>{s.k}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="panels">
          {[...STEPS, FINAL].map((s, i) => (
            <div className="panel" key={s.k} ref={(el) => { panels.current[i] = el; }}>
              <span className="panel-n">{i === STEPS.length ? "✓" : String(i + 1).padStart(2, "0")}</span>
              <h3>{s.k}</h3>
              <h4>{s.t}</h4>
              <p>
                {s.d.split(" ").map((w, j) => (
                  <Fragment key={j}>
                    <span className="w" ref={(el) => { (words.current[i] ||= [])[j] = el; }}>{w}</span>{" "}
                  </Fragment>
                ))}
              </p>
            </div>
          ))}
        </div>

        <div className="wipe" ref={wipe} aria-hidden="true" />
      </div>
    </section>
  );
}
