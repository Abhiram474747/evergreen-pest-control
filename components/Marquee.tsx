export default function Marquee({ items, className = "", reverse = false }: { items: string[]; className?: string; reverse?: boolean }) {
  const row = (k: string) => (
    <ul className="marquee-row" aria-hidden={k === "b"} key={k}>
      {items.map((t) => (
        <li key={t}>
          {t}
          <span className="star">✺</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`marquee ${reverse ? "rev" : ""} ${className}`}>
      <div className="marquee-track">
        {row("a")}
        {row("b")}
      </div>
    </div>
  );
}
