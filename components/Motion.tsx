"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    gsap.globalTimeline.timeScale(1.5); // every tween (reveals, carousel turns, preloader, cursor…) runs 1.5× faster
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // reveal-on-scroll
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 44, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } },
        );
      });

      // hero parallax out
      gsap.to(".hero-inner", {
        yPercent: 18, opacity: 0.1, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(".hero-badge", {
        yPercent: -14, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      });

      // giant footer word
      gsap.fromTo(".giant", { yPercent: 40 }, {
        yPercent: 0, ease: "none",
        scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: true },
      });
    });

    // mouse parallax on badge + magnetic buttons
    const fine = matchMedia("(pointer: fine)").matches;
    const cleanups: (() => void)[] = [];
    if (fine) {
      const badge = document.querySelector<HTMLElement>(".badge-core");
      if (badge) {
        const qx = gsap.quickTo(badge, "x", { duration: 0.8, ease: "power3" });
        const qy = gsap.quickTo(badge, "y", { duration: 0.8, ease: "power3" });
        const mm = (e: MouseEvent) => {
          qx((e.clientX / innerWidth - 0.5) * 36);
          qy((e.clientY / innerHeight - 0.5) * 36);
        };
        window.addEventListener("mousemove", mm);
        cleanups.push(() => window.removeEventListener("mousemove", mm));
      }
      document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
        const qx = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
        const qy = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
        const move = (e: MouseEvent) => {
          const r = el.getBoundingClientRect();
          qx((e.clientX - (r.left + r.width / 2)) * 0.25);
          qy((e.clientY - (r.top + r.height / 2)) * 0.35);
        };
        const leave = () => { qx(0); qy(0); };
        el.addEventListener("mousemove", move);
        el.addEventListener("mouseleave", leave);
        cleanups.push(() => { el.removeEventListener("mousemove", move); el.removeEventListener("mouseleave", leave); });
      });
    }

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const id = setTimeout(refresh, 600);

    return () => {
      clearTimeout(id);
      window.removeEventListener("load", refresh);
      cleanups.forEach((c) => c());
      ctx.revert();
    };
  }, []);
  return null;
}
