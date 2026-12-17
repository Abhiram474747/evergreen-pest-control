"use client";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { SERVICES, waLink } from "@/lib/content";
import { ArrowIcon } from "./Icons";

const ITEMS = SERVICES.filter((s) => s.img);
const N = ITEMS.length;
const STEP = 360 / N;
const WORD = 0.16; // seconds per word while the description is read out
const LEAD = 0.1; // pause before the first word
const HOLD = 0.7; // seconds the finished text stays before the ring turns on
const wrap180 = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mod = (a: number, n: number) => ((a % n) + n) % n;

export default function PestCarousel() {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const api = useRef<{ goTo: (i: number) => void; step: (d: number) => void } | null>(null);

  useEffect(() => {
    const el = root.current!;
    const rg = ring.current!;
    const sec = el.closest<HTMLElement>(".services");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) el.classList.add("rm");
    const rot = { v: 0 };
    const S = {
      visible: false,
      hover: false,
      down: false,
      dragging: false,
      busy: false, // a tween is turning the ring
      inView: false,
      rt: 0, // seconds spent on the current slide (reading + holding)
      wi: -2,
      focus: false,
      idx: 0,
      lastY: window.scrollY,
      snapT: 0 as unknown as ReturnType<typeof setTimeout>,
    };

    const nearest = (v: number) => Math.round(-v / STEP);
    const turnTo = (index: number, dur = 0.75, ease = "power3.inOut") => {
      gsap.killTweensOf(rot);
      S.busy = true;
      // go the short way round
      const cur = -rot.v / STEP;
      const diff = wrap180((index - cur) * STEP) / STEP;
      gsap.to(rot, {
        v: -(cur + diff) * STEP,
        duration: dur,
        ease,
        onComplete: () => {
          S.busy = false;
        },
      });
    };
    api.current = {
      goTo: (i) => turnTo(i),
      step: (d) => turnTo(Math.round(-rot.v / STEP) + d),
    };

    // ---- visibility -------------------------------------------------------
    const io = new IntersectionObserver(
      ([e]) => {
        const was = S.visible;
        S.visible = e.isIntersecting;
        if (e.isIntersecting && !was && !reduce && S.idx === 0 && rot.v === 0 && !S.dragging) {
          // little entrance spin
          rot.v = STEP * 3;
          turnTo(0, 1.9, "power3.out");
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    // the spotlight (and the reading) only runs while the carousel sits in the middle of the screen
    const io2 = new IntersectionObserver(([e]) => { S.inView = e.isIntersecting; }, { rootMargin: "-18% 0px -18% 0px", threshold: 0 });
    io2.observe(el.querySelector(".pest-stage")!);

    // ---- pointer: hover / hold / drag ----------------------------------------
    let lastX = 0;
    let vel = 0;
    let moved = 0;
    const stage = el.querySelector<HTMLElement>(".pest-stage")!;

    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest(".pest-arrow")) return;
      S.down = true;
      S.dragging = false;
      lastX = e.clientX;
      moved = 0;
      vel = 0;
      setHeld(true);
    };
    const move = (e: PointerEvent) => {
      if (!S.down) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved += Math.abs(dx);
      if (moved > 6) {
        if (!S.dragging) {
          S.dragging = true;
          gsap.killTweensOf(rot);
          S.busy = false;
          stage.setPointerCapture?.(e.pointerId);
        }
        rot.v += dx * 0.26;
        vel = vel * 0.7 + dx * 0.3;
      }
    };
    const up = () => {
      if (!S.down) return;
      S.down = false;
      setHeld(false);
      if (S.dragging) {
        S.dragging = false;
        const target = Math.round((rot.v + vel * 5) / STEP) * STEP;
        S.busy = true;
        gsap.to(rot, { v: target, duration: 1.1, ease: "power3.out", onComplete: () => { S.busy = false; } });
      }
      S.rt = 0;
    };
    const enter = () => (S.hover = true);
    const leave = () => { S.hover = false; };
    stage.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    stage.addEventListener("pointerenter", enter);
    stage.addEventListener("pointerleave", leave);

    // ---- page scroll spins the ring -----------------------------------------
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - S.lastY;
      S.lastY = y;
      if (!S.visible || S.dragging || reduce) return;
      gsap.killTweensOf(rot);
      S.busy = true;
      rot.v -= dy * 0.11;
      S.rt = 0; S.wi = -2;
      clearTimeout(S.snapT);
      S.snapT = setTimeout(() => {
        const t = Math.round(rot.v / STEP) * STEP;
        gsap.to(rot, { v: t, duration: 0.9, ease: "power3.out", onComplete: () => { S.busy = false; } });
      }, 380);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // ---- render loop ----------------------------------------------------------
    const tick = (_t: number, dtMs: number) => {
      if (!S.visible && !S.busy) return;

      rg.style.setProperty("--rot", rot.v.toFixed(3) + "deg");
      for (let i = 0; i < N; i++) {
        const c = cards.current[i];
        if (!c) continue;
        const d = wrap180(i * STEP + rot.v);
        const f = Math.cos((d * Math.PI) / 180);
        c.style.setProperty("--f", Math.max(0, f).toFixed(3));
        c.style.setProperty("--d", (d / 180).toFixed(3));
      }
      const idx = mod(nearest(rot.v), N);
      if (idx !== S.idx) {
        S.idx = idx;
        S.rt = 0; S.wi = -2; // start reading the moment the new card becomes the active one
        setActive(idx);
      }

      // ---- spotlight + read-along + auto-advance ---------------------------------
      const dts = Math.min(dtMs, 1000) / 1000;
      const still = !S.busy && !S.dragging && !reduce;
      // the spotlight stays on while the ring turns by itself, so nothing re-flows mid-rotation
      const spot = !S.dragging && !reduce && S.inView;
      if (spot !== S.focus) {
        S.focus = spot;
        (sec ?? el).classList.toggle("focus", spot);
      }
      const held = S.down; // only press-and-hold pauses; a resting mouse pointer must not stall the show
      const live = !S.dragging && !reduce && S.inView;
      if (live && !held) S.rt += dts;

      const info = el.querySelector<HTMLElement>(".pest-info-in");
      if (info && info.dataset.i === String(idx)) {
        const ws = info.querySelectorAll<HTMLElement>(".w");
        const n = ws.length;
        const wi = Math.min(n, Math.floor((S.rt - LEAD) / WORD));
        if (wi !== S.wi && live) {
          S.wi = wi;
          ws.forEach((w, j) => (w.className = j < wi ? "w read" : j === wi ? "w now" : "w"));
        }
        const total = LEAD + n * WORD + HOLD;
        const dot = dots.current[idx];
        if (dot) dot.style.setProperty("--p", String(clamp(S.rt / total)));
        if (still && S.inView && !held && S.rt >= total) turnTo(Math.round(-rot.v / STEP) + 1);
      }
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      sec?.classList.remove("focus");
      gsap.killTweensOf(rot);
      clearTimeout(S.snapT);
      io.disconnect();
      io2.disconnect();
      stage.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      stage.removeEventListener("pointerenter", enter);
      stage.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const goTo = useCallback((i: number) => api.current?.goTo(i), []);
  const cur = ITEMS[active];

  return (
    <div className="pest" ref={root}>
      <div className="pest-word" aria-hidden="true">
        <span key={cur.n}>{cur.n}</span>
      </div>

      <div className={`pest-stage ${held ? "held" : ""}`} role="region" aria-roledescription="carousel" aria-label="Pest services">
        <div className="pest-ring" ref={ring}>
          {ITEMS.map((s, i) => (
            <button
              key={s.n}
              type="button"
              ref={(el) => { cards.current[i] = el; }}
              className={`pest-card ${i === active ? "on" : ""}`}
              style={{ transform: `rotateY(${i * STEP}deg) translateZ(var(--R))` }}
              onClick={() => goTo(i)}
              aria-label={`${s.n} — show details`}
              aria-current={i === active}
              tabIndex={i === active ? 0 : -1}
            >
              <span className="pc-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="pc-glow" />
              <span className="pc-img">
                <Image src={s.img!} alt={s.n} fill sizes="(max-width: 900px) 220px, 320px" draggable={false} />
              </span>
              <span className="pc-t">{s.n}</span>
            </button>
          ))}
        </div>
        <button className="pest-arrow prev" aria-label="Previous service" onClick={() => api.current?.step(-1)}>
          <ArrowIcon />
        </button>
        <button className="pest-arrow next" aria-label="Next service" onClick={() => api.current?.step(1)}>
          <ArrowIcon />
        </button>
      </div>

      <div className="pest-info" aria-live="polite">
        <div className="pest-info-in" key={cur.n} data-i={active}>
          <h3>{cur.n}</h3>
          <p>
            {cur.d.split(" ").map((w, j) => (
              <Fragment key={j}>
                <span className="w">{w}</span>{" "}
              </Fragment>
            ))}
          </p>
          <a className="btn btn-green" href={waLink(`Hello Evergreen, I need help with: ${cur.n}.`)} target="_blank" rel="noopener" data-magnetic>
            Book {cur.n} <ArrowIcon />
          </a>
        </div>
      </div>

      <div className="pest-dots" role="tablist" aria-label="Choose service">
        {ITEMS.map((s, i) => (
          <button
            key={s.n}
            ref={(el) => { dots.current[i] = el; }}
            role="tab"
            aria-selected={i === active}
            aria-label={s.n}
            className={i === active ? "on" : ""}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
      <p className="pest-hint">Drag, scroll or tap to spin · hold to pause</p>
    </div>
  );
}
