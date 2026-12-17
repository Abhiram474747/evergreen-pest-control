"use client";
import { useState } from "react";
import Image from "next/image";
import { BRAND, NAV } from "@/lib/content";
import { PhoneIcon } from "./Icons";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="header">
      <div className={`pill ${open ? "open" : ""}`}>
        <a href="#top" className="brand" onClick={() => setOpen(false)} aria-label="Evergreen home">
          <Image src="/img/logo.png" alt="" width={40} height={40} priority />
          <span>
            Ever<b>green</b>
          </span>
        </a>
        <nav className="nav" aria-label="Primary">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)}>
              {n.label}
            </a>
          ))}
        </nav>
        <a className="btn btn-sm btn-green call" href={`tel:${BRAND.landline}`} data-magnetic>
          <PhoneIcon /> <span>{BRAND.landlineDisplay}</span>
        </a>
        <ThemeToggle />
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <i />
          <i />
        </button>
      </div>
    </header>
  );
}
