"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FINAL, STEPS } from "@/lib/content";
import type { Roach3D } from "./roach3d";

const START = 0.07; // scroll progress where the first press begins
const LEN = 0.2; // progress per press
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

type Particle = {
  on: boolean; drop: boolean;
  x: number; y: number; vx: number; vy: number;
  age: number; life: number; s0: number; s1: number; a: number;
};

function sprite(rgb: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, `rgba(${rgb},0.95)`);
  grd.addColorStop(0.35, `rgba(${rgb},0.4)`);
  grd.addColorStop(1, `rgba(${rgb},0)`);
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
  const roachCanvas = useRef<HTMLCanvasElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const wipe = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const dots = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const sec = section.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const stg = stage.current!;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sec.classList.add("reduced");
      return;
    }

    const state = { p: 0, sp: 0, t: 0, visible: false, beat: -1 };
    const mist = sprite("90,240,150");
    const lime = sprite("210,255,170");
    const pool: Particle[] = Array.from({ length: 560 }, () => ({
      on: false, drop: false, x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 1, s0: 1, s1: 1, a: 1,
    }));
    let W = 0, H = 0, dpr = 1, cursor = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = stg.clientWidth;
      H = stg.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = W + "px";
      cv.style.height = H + "px";
      r3?.resize(W, H, dpr);
    };
    let r3: Roach3D | null = null;
    let gone = false;
    resize();
    import("./roach3d")
      .then((m) => {
        if (gone) return;
        try {
          r3 = new m.Roach3D(roachCanvas.current!);
          r3.resize(W, H, dpr);
        } catch {
          sec.classList.add("no-webgl");
        }
      })
      .catch(() => sec.classList.add("no-webgl"));
    const ro = new ResizeObserver(resize);
    ro.observe(stg);

    const spawn = (): Particle => {
      for (let i = 0; i < pool.length; i++) {
        cursor = (cursor + 1) % pool.length;
        if (!pool[cursor].on) return pool[cursor];
      }
      return pool[cursor];
    };

    const pin = ScrollTrigger.create({
      trigger: sec,
      start: "top top",
      end: "+=520%",
      pin: true,
      anticipatePin: 1,
      onUpdate: (self) => (state.p = self.progress),
      onToggle: (self) => document.documentElement.classList.toggle("in-scene", self.isActive),
    });
    const vis = ScrollTrigger.create({
      trigger: sec,
      start: "top bottom",
      end: "+=640%",
      onToggle: (self) => (state.visible = self.isActive),
    });

    const tick = (_t: number, dtMs: number) => {
      if (!state.visible) return;
      const dt = Math.min(dtMs, 50) / 1000;
      state.t += dt;
      const t = state.t;
      state.sp += (state.p - state.sp) * (1 - Math.exp(-dt * 9));
      const p = state.sp;

      // --- spray envelope: one "press" per beat -------------------------------
      let env = 0;
      let beat = -1;
      for (let i = 0; i < STEPS.length; i++) {
        const lt = (p - (START + i * LEN)) / LEN;
        if (lt >= 0 && lt <= 1) {
          beat = i;
          env = Math.max(env, smooth(0, 0.1, lt) * (1 - smooth(0.72, 0.95, lt)));
        }
      }
      const intensity = env * (0.82 + 0.18 * Math.sin(t * 38));

      // --- panels & beat dots --------------------------------------------------
      STEPS.forEach((_, i) => {
        const el = panels.current[i];
        if (!el) return;
        const lt = (p - (START + i * LEN)) / LEN;
        const a = smooth(0.02, 0.14, lt) * (1 - smooth(0.86, 0.98, lt));
        el.style.opacity = String(a);
        el.style.transform = `translate3d(0,${(1 - smooth(0.02, 0.14, lt)) * 36 - smooth(0.86, 0.98, lt) * 24}px,0)`;
        el.style.pointerEvents = a > 0.5 ? "auto" : "none";
      });
      const fp = panels.current[STEPS.length];
      if (fp) {
        const a = smooth(0.86, 0.9, p) * (1 - smooth(0.93, 0.95, p));
        fp.style.opacity = String(a);
        fp.style.transform = `translate3d(0,${(1 - smooth(0.86, 0.9, p)) * 36}px,0)`;
      }
      if (beat !== state.beat) {
        state.beat = beat;
        dots.current.forEach((d, i) => d?.classList.toggle("on", i === beat));
      }

      // --- entrance ------------------------------------------------------------
      const e = smooth(0, START, p);
      const sh = stg.clientHeight;

      // bottle: rises in, kicks on each press
      const kick = env;
      const float = Math.sin(t * 1.4) * 4;
      if (bottle.current) {
        bottle.current.style.transform = `translate3d(${(1 - e) * 60}px,${(1 - e) * sh * 0.45 + float - kick * 6}px,0) rotate(${-kick * 3.2}deg) scale(${1 - kick * 0.018})`;
        bottle.current.style.opacity = String(clamp(e * 1.6));
      }

      // --- roach (3D) ----------------------------------------------------------
      const vitality = 1 - clamp((p - START) / 0.78); // 1 = lively → 0 = out cold
      const u = smooth(0.84, 0.93, p); // flips onto its back
      const wr = roach.current!.getBoundingClientRect();
      const sr0 = stg.getBoundingClientRect();
      if (r3) {
        r3.setHome(wr.left - sr0.left + wr.width * (W < 700 ? 0.6 : 0.5), wr.top - sr0.top + wr.height / 2, wr.width * (W < 700 ? 0.78 : 0.95));
        r3.update({ t, dt, vitality, intensity, engaged: p >= START, entrance: e, ko: u, dead: smooth(0.92, 0.97, p) });
        r3.render();
      }
      if (status.current) {
        const a = smooth(0.87, 0.91, p) * (1 - smooth(0.94, 0.96, p));
        status.current.style.opacity = String(a);
        status.current.style.transform = `translate3d(0,${(1 - a) * 16}px,0)`;
      }

      // ambient glow & muzzle flash
      if (glow.current) glow.current.style.opacity = String(intensity * 0.9);
      if (flash.current) flash.current.style.opacity = String(intensity);

      // --- geometry for the spray ---------------------------------------------
      const sr = stg.getBoundingClientRect();
      const br = bottle.current!.getBoundingClientRect();
      const rrect = roach.current!.getBoundingClientRect();
      const nx = br.left - sr.left + br.width * 0.04;
      const ny = br.top - sr.top + br.height * 0.034;
      const tx = r3 ? r3.screen.x : rrect.left - sr.left + rrect.width * 0.5;
      const ty = r3 ? r3.screen.y : rrect.top - sr.top + rrect.height * 0.5;

      // --- emit ----------------------------------------------------------------
      if (intensity > 0.03) {
        const dx = tx - nx, dy = ty - ny;
        const dist = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const n = Math.round(intensity * 11 * Math.min(dt * 60, 3) * (W < 700 ? 0.6 : 1));
        for (let i = 0; i < n; i++) {
          const q = spawn();
          const a = ang + (Math.random() - 0.5) * 0.3;
          const life = 0.85 + Math.random() * 0.5;
          const sp = (dist / life) * (0.85 + Math.random() * 0.35);
          const dropl = Math.random() < 0.3;
          q.on = true; q.drop = dropl;
          q.x = nx + (Math.random() - 0.5) * 6; q.y = ny + (Math.random() - 0.5) * 6;
          q.vx = Math.cos(a) * sp * (dropl ? 1.15 : 1); q.vy = Math.sin(a) * sp * (dropl ? 1.15 : 1);
          q.age = 0; q.life = dropl ? life * 0.9 : life;
          q.s0 = dropl ? 3 : 10; q.s1 = dropl ? 5 : 40 + Math.random() * 80 * (W < 700 ? 0.6 : 1);
          q.a = dropl ? 0.9 : W < 700 ? 0.17 : 0.32;
        }
        // fog hugging the roach
        const m = Math.round(intensity * 3 * Math.min(dt * 60, 3));
        for (let i = 0; i < m; i++) {
          const q = spawn();
          const a = Math.random() * Math.PI * 2;
          q.on = true; q.drop = false;
          q.x = tx + (Math.random() - 0.5) * rrect.width * 0.5; q.y = ty + (Math.random() - 0.5) * rrect.height * 0.5;
          q.vx = Math.cos(a) * 30; q.vy = Math.sin(a) * 30 - 10;
          q.age = 0; q.life = 0.9 + Math.random() * 0.6;
          q.s0 = 30; q.s1 = (110 + Math.random() * 70) * (W < 700 ? 0.55 : 1); q.a = W < 700 ? 0.06 : 0.13;
        }
      }

      // --- draw ----------------------------------------------------------------
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (const q of pool) {
        if (!q.on) continue;
        q.age += dt;
        if (q.age >= q.life) { q.on = false; continue; }
        const k = q.age / q.life;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        if (q.drop) q.vy += 160 * dt;
        else { q.vx *= 1 - 0.5 * dt; q.vy *= 1 - 0.5 * dt; }
        const size = q.s0 + (q.s1 - q.s0) * (1 - Math.pow(1 - k, 2));
        const a = q.a * Math.sin(Math.PI * Math.pow(k, 0.7));
        ctx.globalAlpha = a;
        ctx.drawImage(q.drop ? lime : mist, q.x - size / 2, q.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      // --- finale: white wipe into the next section ---------------------------
      if (wipe.current) {
        const r = smooth(0.95, 1, p) * 150;
        wipe.current.style.clipPath = `circle(${r}% at 24% 62%)`;
        wipe.current.style.visibility = r > 0 ? "visible" : "hidden";
      }
    };
    gsap.ticker.add(tick);

    return () => {
      gone = true;
      r3?.dispose();
      gsap.ticker.remove(tick);
      ro.disconnect();
      pin.kill();
      document.documentElement.classList.remove("in-scene");
      vis.kill();
    };
  }, []);

  return (
    <section id="process" ref={section} className="scene" aria-label="How we work">
      <div className="stage" ref={stage}>
        <div className="stage-bg" aria-hidden="true">
          <div className="grain" />
        </div>
        <div className="mist-glow" ref={glow} aria-hidden="true" />

        <div className="roach-wrap" ref={roach} aria-hidden="true">
          <div className="roach-img">
            <Image src="/img/roach.png" alt="" width={634} height={789} sizes="(max-width: 900px) 50vw, 28vw" />
          </div>
        </div>
        <div className="roach-status" ref={status} aria-hidden="true">
          <i /> Zzz… pest neutralised
        </div>

        <canvas ref={roachCanvas} className="roach3d" aria-hidden="true" />
        <canvas ref={canvas} className="spray-canvas" aria-hidden="true" />

        <div className="bottle-wrap" ref={bottle}>
          <Image src="/img/bottle.png" alt="Evergreen spray bottle" width={455} height={1320} sizes="(max-width: 900px) 30vw, 16vw" />
          <div className="muzzle" ref={flash} aria-hidden="true" />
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
              <p>{s.d}</p>
            </div>
          ))}
        </div>

        <div className="wipe" ref={wipe} aria-hidden="true" />
      </div>
    </section>
  );
}
