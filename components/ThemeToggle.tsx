"use client";

import { useState } from "react";

const set = (dark: boolean) => {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#06130c" : "#dcf6e6");
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
};

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  // read the theme chosen by the inline boot script only after mount (avoids a hydration mismatch)
  const sync = (el: HTMLButtonElement | null) => {
    if (el) setDark(document.documentElement.dataset.theme === "dark");
  };
  return (
    <button
      ref={sync}
      className="theme-btn"
      aria-label={dark ? "Switch to light mode" : "Switch to night mode"}
      aria-pressed={dark}
      onClick={() => {
        set(!dark);
        setDark(!dark);
      }}
    >
      <svg className="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      <svg className="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
