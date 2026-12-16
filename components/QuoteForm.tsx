"use client";
import { useState } from "react";
import { SERVICES, waLink } from "@/lib/content";
import { WhatsAppIcon } from "./Icons";

export default function QuoteForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState(SERVICES[0].n);
  const [msg, setMsg] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = `Hello Evergreen, I'd like a quote.\nName: ${name}\nPhone: ${phone}\nService: ${service}\n${msg}`;
    window.open(waLink(text), "_blank", "noopener");
  };

  return (
    <form className="form" onSubmit={submit}>
      <h3>Get a free quote</h3>
      <label>
        <span>Your name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" placeholder="Full name" />
      </label>
      <label>
        <span>Phone</span>
        <input value={phone} onChange={(e) => setPhone(e.target.value)} required inputMode="tel" autoComplete="tel" placeholder="+971 …" />
      </label>
      <label>
        <span>Service</span>
        <select value={service} onChange={(e) => setService(e.target.value)}>
          {SERVICES.map((s) => (
            <option key={s.n}>{s.n}</option>
          ))}
        </select>
      </label>
      <label>
        <span>Details (optional)</span>
        <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={3} placeholder="Property type, area, what you've seen…" />
      </label>
      <button className="btn btn-green btn-lg" type="submit" data-magnetic>
        <WhatsAppIcon /> Send on WhatsApp
      </button>
      <p className="form-note">Opens WhatsApp with your details filled in — nothing is stored on this site.</p>
    </form>
  );
}
