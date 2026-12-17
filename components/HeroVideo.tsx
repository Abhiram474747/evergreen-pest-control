"use client";

import { useEffect, useRef } from "react";

/**
 * Background video for the hero. Loaded only after the page has finished loading (so it never
 * competes with the first paint), played only while the hero is on screen, skipped entirely for
 * reduced-motion and data-saver visitors.
 */
export default function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || nav.connection?.saveData) return;

    let io: IntersectionObserver | undefined;
    const start = () => {
      v.src = "/video/hero.mp4";
      v.load();
      v.addEventListener("playing", () => v.classList.add("on"), { once: true });
      io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) v.play().catch(() => {});
          else v.pause();
        },
        { threshold: 0.05 },
      );
      io.observe(v);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      window.removeEventListener("load", start);
      io?.disconnect();
      v.pause();
    };
  }, []);

  return <video ref={ref} className="hero-video" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />;
}
