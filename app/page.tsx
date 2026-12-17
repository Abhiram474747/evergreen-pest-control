import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import SprayScene from "@/components/SprayScene";
import SmoothScroll from "@/components/SmoothScroll";
import Preloader from "@/components/Preloader";
import Cursor from "@/components/Cursor";
import Motion from "@/components/Motion";
import { Areas, Business, Cleaning, Contact, Faq, FloatingActions, Footer, Services, Why } from "@/components/Sections";
import { BRAND, MARQUEE } from "@/lib/content";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  name: BRAND.full,
  url: BRAND.url,
  telephone: BRAND.landline,
  email: BRAND.email,
  address: { "@type": "PostalAddress", streetAddress: "R341, Room 1, Wasl Building, Karama", addressLocality: "Dubai", addressCountry: "AE" },
  areaServed: ["Dubai", "Sharjah"],
  description: "Pest control and cleaning services for homes and businesses in Dubai and Sharjah, UAE.",
};

export default function Home() {
  return (
    <>
      <Preloader />
      <SmoothScroll />
      <Cursor />
      <Header />
      <main>
        <Hero />
        <Marquee items={MARQUEE} className="strip" />
        <SprayScene />
        <Services />
        <Cleaning />
        <Why />
        <Business />
        <Areas />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <FloatingActions />
      <Motion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
