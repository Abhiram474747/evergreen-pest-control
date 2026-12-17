import Image from "next/image";
import { BRAND, BUSINESS, CLIENTS, DUBAI_AREAS, FAQ, SERVICES, SHARJAH_AREAS, STATS, WHY, waLink } from "@/lib/content";
import { GlobeIcon, LeafIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./Icons";
import Marquee from "./Marquee";
import QuoteForm from "./QuoteForm";
import PestCarousel from "./PestCarousel";
import CleaningBooks from "./CleaningBooks";

export function Services() {
  return (
    <section id="services" className="sec services">
      <div className="wrap">
        <div className="sec-head">
          <p className="eyebrow dark" data-reveal>Services</p>
          <h2 className="h2" data-reveal>
            Every pest. <em>One call.</em>
          </h2>
          <p className="lead" data-reveal>
            From a single cockroach to a full commercial infestation — tell us what you&apos;re dealing with and we&apos;ll handle it.
          </p>
        </div>
      </div>
      <PestCarousel />
      <div className="wrap">
        <ul className="chips" aria-label="All services">
          {SERVICES.map((s) => (
            <li key={s.n}>
              <a href={waLink(`Hello Evergreen, I need help with: ${s.n}.`)} target="_blank" rel="noopener">
                {s.n}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Cleaning() {
  return (
    <section id="cleaning" className="sec cleaning">
      <div className="wrap">
        <div className="sec-head">
          <p className="eyebrow dark" data-reveal>Cleaning services</p>
          <h2 className="h2" data-reveal>
            Spotless homes. <em>Crystal-clear glass.</em>
          </h2>
          <p className="lead" data-reveal>
            Beyond pest control, our trained team keeps your home, office and building facade sparkling.
          </p>
        </div>
        <CleaningBooks />
      </div>
    </section>
  );
}

export function Why() {
  return (
    <section id="why" className="sec why">
      <div className="wrap">
        <div className="sec-head">
          <p className="eyebrow dark" data-reveal>Why Evergreen</p>
          <h2 className="h2" data-reveal>
            Clean results. <em>Calm homes.</em>
          </h2>
        </div>
        <div className="stats">
          {STATS.map((s) => (
            <div className="stat" key={s.l} data-reveal>
              <b>{s.v}</b>
              <span>{s.l}</span>
            </div>
          ))}
        </div>
        <div className="bento">
          {WHY.map((w, i) => (
            <article className={`card c${i}`} key={w.t} data-reveal>
              <span className="card-ic">
                <LeafIcon />
              </span>
              <h3>{w.t}</h3>
              <p>{w.d}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Business() {
  const B = BUSINESS;
  return (
    <section id="business" className="sec biz">
      <div className="wrap">
        <div className="sec-head">
          <p className="eyebrow dark" data-reveal>{B.eyebrow}</p>
          <h2 className="h2" data-reveal>
            A pest-free business is <em>a profitable one.</em>
          </h2>
          <p className="lead" data-reveal>{B.lead}</p>
        </div>
        <div className="biz-grid">
          <article className="biz-card risk" data-reveal>
            <h3>Why risk it?</h3>
            <ul>{B.risks.map((r) => <li key={r}>{r}</li>)}</ul>
          </article>
          <article className="biz-card good" data-reveal>
            <h3>{B.benefitsLead}</h3>
            <ul>{B.benefits.map((r) => <li key={r}>{r}</li>)}</ul>
          </article>
          <article className="biz-card promise" data-reveal>
            <h3>What you get</h3>
            <ul>{B.promise.map((r) => <li key={r}>{r}</li>)}</ul>
            <a className="btn btn-green" href={waLink("Hello Evergreen, I'd like a free survey and quotation.")} target="_blank" rel="noopener">
              Get a free survey &amp; quote
            </a>
          </article>
        </div>
        <ul className="chips sectors" aria-label="Sectors we serve">
          {B.sectors.map((s) => <li key={s}><span>{s}</span></li>)}
        </ul>
      </div>
      <p className="eyebrow dark trusted" data-reveal>Trusted by clinics, restaurants &amp; property firms</p>
      <Marquee items={CLIENTS} className="clients-m" />
    </section>
  );
}

export function Areas() {
  return (
    <section id="areas" className="areas">
      <div className="wrap">
        <p className="eyebrow" data-reveal>Where we work</p>
        <h2 className="h2 light" data-reveal>
          Dubai &amp; Sharjah, <em>door to door.</em>
        </h2>
      </div>
      <Marquee items={DUBAI_AREAS} className="areas-m" />
      <Marquee items={SHARJAH_AREAS} className="areas-m alt" reverse />
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="sec faq">
      <div className="wrap faq-grid">
        <div className="sec-head">
          <p className="eyebrow dark" data-reveal>FAQ</p>
          <h2 className="h2" data-reveal>
            Quick <em>answers.</em>
          </h2>
          <p className="lead" data-reveal>
            Can&apos;t find yours? WhatsApp us and a real person will reply.
          </p>
        </div>
        <div className="faq-list">
          {FAQ.map((f) => (
            <details key={f.q} data-reveal>
              <summary>
                {f.q}
                <i />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="contact-bg" aria-hidden="true">
        <div className="beam b1" />
        <div className="beam b2" />
        <div className="grain" />
      </div>
      <div className="wrap contact-grid">
        <div>
          <p className="eyebrow" data-reveal>Get in touch</p>
          <h2 className="h2 light big" data-reveal>
            Pests gone.
            <br />
            <em>Peace back.</em>
          </h2>
          <ul className="contact-list" data-reveal>
            <li>
              <a href={`tel:${BRAND.landline}`}>
                <PhoneIcon />
                <span>
                  <small>Call</small>
                  {BRAND.landlineDisplay}
                </span>
              </a>
            </li>
            <li>
              <a href={waLink()} target="_blank" rel="noopener">
                <WhatsAppIcon />
                <span>
                  <small>WhatsApp</small>
                  {BRAND.whatsappDisplay}
                </span>
              </a>
            </li>
            <li>
              <a href={`mailto:${BRAND.email}`}>
                <MailIcon />
                <span>
                  <small>Email</small>
                  {BRAND.email}
                </span>
              </a>
            </li>
            <li>
              <a href={BRAND.url} target="_blank" rel="noopener">
                <GlobeIcon />
                <span>
                  <small>Website</small>
                  {BRAND.website}
                </span>
              </a>
            </li>
            <li>
              <div className="static">
                <PinIcon />
                <span>
                  <small>Location</small>
                  {BRAND.address}
                </span>
              </div>
            </li>
          </ul>
        </div>
        <div data-reveal>
          <QuoteForm />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap foot-top">
        <div className="foot-brand">
          <Image src="/img/logo.png" alt="Evergreen" width={72} height={72} />
          <div>
            <b>{BRAND.full}</b>
            <p lang="ar" dir="rtl">{BRAND.arabic}</p>
            <p className="foot-addr">{BRAND.address}</p>
          </div>
        </div>
        <div className="foot-links">
          <a href="#process">Process</a>
          <a href="#services">Services</a>
          <a href="#why">Why us</a>
          <a href="#areas">Areas</a>
          <a href="#faq">FAQ</a>
          <a href="#contact">Contact</a>
        </div>
      </div>
      <div className="giant" aria-hidden="true">EVERGREEN</div>
      <div className="wrap foot-bottom">
        <span>© 2026 {BRAND.full}. All rights reserved.</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}

export function FloatingActions() {
  return (
    <div className="float-actions">
      <a className="fab wa" href={waLink()} target="_blank" rel="noopener" aria-label="WhatsApp Evergreen">
        <WhatsAppIcon />
      </a>
      <a className="fab ph" href={`tel:${BRAND.landline}`} aria-label="Call Evergreen">
        <PhoneIcon />
      </a>
    </div>
  );
}
