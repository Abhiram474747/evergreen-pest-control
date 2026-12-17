import Image from "next/image";
import { BRAND, waLink } from "@/lib/content";
import { PhoneIcon, WhatsAppIcon } from "./Icons";
import HeroVideo from "./HeroVideo";

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-bg" aria-hidden="true">
        <HeroVideo />
        <div className="hero-shade" />
        <div className="beam b1" />
        <div className="beam b2" />
        <div className="beam b3" />
        <div className="orb o1" />
        <div className="orb o2" />
        <div className="grid" />
        <div className="grain" />
        <div className="vignette" />
      </div>

      <div className="hero-inner">
        <p className="eyebrow line">
          <span>Pest control &amp; cleaning · Dubai &amp; Sharjah</span>
        </p>
        <h1 className="hero-title">
          <span className="line">
            <span>Pests out.</span>
          </span>
          <span className="line">
            <span>
              Peace <em>in.</em>
            </span>
          </span>
        </h1>
        <p className="hero-sub fade-up">
          Fast, eco-conscious pest control for homes and businesses across the UAE — delivered by trained technicians, any hour you need us.
        </p>
        <p className="hero-ar fade-up" lang="ar" dir="rtl">
          {BRAND.arabic}
        </p>
        <div className="hero-cta fade-up">
          <a className="btn btn-white" href={`tel:${BRAND.landline}`} data-magnetic>
            <PhoneIcon /> Call {BRAND.landlineDisplay}
          </a>
          <a className="btn btn-ghost" href={waLink()} target="_blank" rel="noopener" data-magnetic>
            <WhatsAppIcon /> WhatsApp us
          </a>
        </div>
      </div>

      <div className="hero-badge" data-parallax>
        <svg className="ring-text" viewBox="0 0 400 400" aria-hidden="true">
          <defs>
            <path id="ringPath" d="M200,200 m-170,0 a170,170 0 1,1 340,0 a170,170 0 1,1 -340,0" />
          </defs>
          <text>
            <textPath href="#ringPath">EVERGREEN ✺ PEST CONTROL ✺ CLEANING SERVICES ✺ DUBAI ✺ UAE ✺ </textPath>
          </text>
        </svg>
        <div className="badge-core">
          <Image src="/img/logo.png" alt="Evergreen Pest Control & Cleaning Services logo" width={288} height={288} priority />
        </div>
        <span className="chip c1">24/7 response</span>
        <span className="chip c2">Eco-conscious</span>
        <span className="chip c3">Homes &amp; businesses</span>
      </div>

      <div className="scroll-cue">
        <span className="drop" />
        <span>Scroll to spray</span>
      </div>
    </section>
  );
}
