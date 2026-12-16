"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

export default function Preloader() {
  const num = useRef<HTMLSpanElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obj = { v: 0 };
    const tl = gsap.timeline();
    tl.to(obj, {
      v: 100,
      duration: 1.5,
      ease: "power2.inOut",
      onUpdate: () => {
        if (num.current) num.current.textContent = String(Math.round(obj.v)).padStart(2, "0");
      },
    }).add(() => {
      document.documentElement.dataset.ready = "1";
      root.current?.classList.add("done");
    }, "+=0.15");
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="pre-logo">
        <Image src="/img/logo.png" alt="" width={120} height={120} priority />
      </div>
      <div className="pre-count">
        <span ref={num}>00</span>
        <i>%</i>
      </div>
      <p className="pre-text">Evergreen · Pest Control &amp; Cleaning</p>
    </div>
  );
}
