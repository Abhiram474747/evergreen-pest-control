"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { CLEANING, waLink } from "@/lib/content";

/** Two large "book" cards: the cover swings open from the spine when scrolled into view. */
export default function CleaningBooks() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const books = root.current?.querySelectorAll<HTMLElement>(".book");
    if (!books) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("open");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.35 },
    );
    books.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);

  return (
    <div className="books" ref={root}>
      {CLEANING.map((c, i) => (
        <article className={`book${i % 2 ? " flip" : ""}`} key={c.id} id={`${c.id}-cleaning`}>
          <div className="book-page">
            <p className="eyebrow dark">{c.tag}</p>
            <h3>{c.title}</h3>
            <p className="book-lead">{c.lead}</p>
            <ul className="book-items">
              {c.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <ul className="book-points">
              {c.points.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <a className="btn btn-green" href={waLink(c.wa)} target="_blank" rel="noopener">
              Book {c.title}
            </a>
          </div>
          <div className="book-cover">
            <Image src={c.img} alt={c.alt} fill sizes="(max-width: 900px) 92vw, 46vw" />
            <span className="book-tag">{c.title}</span>
          </div>
        </article>
      ))}
    </div>
  );
}
