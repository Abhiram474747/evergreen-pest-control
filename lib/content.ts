// All editable site content lives here.

export const BRAND = {
  name: "Evergreen",
  full: "Evergreen Pest Control & Cleaning Services",
  arabic: "ايفرجرين لمكافحة الحشرات وخدمات التنظيف",
  landline: "+97143462102",
  landlineDisplay: "04 346 2102",
  whatsapp: "971504386344",
  whatsappDisplay: "050 438 6344",
  email: "evergreenpestdubai@gmail.com",
  website: "www.evergreenpestcontrol.ae",
  url: "https://www.evergreenpestcontrol.ae",
  address: "R341, Room 1, Wasl Building, Karama, Dubai, UAE",
};

export const waLink = (text = "Hello Evergreen, I'd like to book a pest control service.") =>
  `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`;

export const NAV = [
  { label: "Process", href: "#process" },
  { label: "Services", href: "#services" },
  { label: "Why us", href: "#why" },
  { label: "Areas", href: "#areas" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

export const STEPS = [
  {
    k: "Inspect",
    t: "We find the source, not just the symptom.",
    d: "Every job starts with a full inspection — entry points, nesting spots, moisture and food sources — so we treat the root cause instead of chasing what you can see.",
  },
  {
    k: "Identify",
    t: "The right plan for the exact pest.",
    d: "Cockroaches, bed bugs and termites all behave differently. We identify the species and infestation level, then set a treatment plan that fits your property.",
  },
  {
    k: "Treat",
    t: "Targeted, low-odour application.",
    d: "Professional equipment places treatment precisely where pests hide — cracks, voids, drains and nesting zones — keeping exposure low for people and pets.",
  },
  {
    k: "Protect",
    t: "Lasting prevention and follow-up.",
    d: "We seal the gaps, advise on prevention and follow up if needed. Re-enter after 4–6 hours, ventilate, and enjoy a pest-free space.",
  },
];

export const FINAL = {
  k: "Done",
  t: "Pest-free. Peace restored.",
  d: "Your space is clean, safe and ready to use. Call or WhatsApp Evergreen — we'll be there fast.",
};

export const SERVICES: { n: string; d: string; img?: string }[] = [
  { n: "Cockroaches", img: "/pests/cockroaches.webp", d: "Kitchens, drains and hidden voids treated to break the breeding cycle and restore hygiene." },
  { n: "Termites", img: "/pests/termites.webp", d: "Pre- and post-construction treatment, matched to the termite species in your building." },
  { n: "Ants", img: "/pests/ants.webp", d: "Colonies tracked back to the nest so they stop coming back, not just stop showing up." },
  { n: "Rodents", img: "/pests/rodents.webp", d: "Rats and mice removed and kept out with proofing, monitoring and safe baiting." },
  { n: "Flies", img: "/pests/flies.webp", d: "Fast knock-down plus source control for kitchens, restaurants and waste areas." },
  { n: "Wasps & Hornets", img: "/pests/wasps.webp", d: "Safe removal of nests and stinging insects from roofs, balconies and gardens." },
  { n: "Bees", img: "/pests/bees.webp", d: "Careful removal of hives and swarms from your property." },
  { n: "Spiders & Beetles", img: "/pests/spiders.webp", d: "Cobweb-clearing and crawling-insect control for stores, homes and offices." },
  { n: "Ticks", img: "/pests/ticks.webp", d: "Targeted treatment for pet areas, gardens and upholstery." },
  { n: "Bed Bugs", img: "/pests/bedbugs.webp", d: "Thorough inspection and targeted treatment of beds, mattresses, cracks and furniture." },
  { n: "Cleaning & Disinfection", img: "/pests/cleaning.webp", d: "Deep cleaning and sanitisation to leave every space fresh, hygienic and ready to use." },
  { n: "Mosquitoes", d: "Breeding-site control and barrier treatments for homes, villas and outdoor areas." },
];

export const WHY = [
  { t: "Eco-conscious solutions", d: "High-tech application, measured doses and low-odour products for safer homes." },
  { t: "Licensed, trained technicians", d: "Courteous experts who explain what they find and what they are doing." },
  { t: "Root-cause approach", d: "Inspection first, so treatment targets the source of the infestation." },
  { t: "Residential & commercial", d: "Apartments, villas, offices, restaurants, hotels, warehouses and more." },
  { t: "Emergency response", d: "Pests don't keep office hours — call or WhatsApp us any time." },
  { t: "Cleaning included", d: "One team for pest control and cleaning services, under one brand." },
];

export const STATS = [
  { v: "24/7", l: "Emergency response" },
  { v: "4–6h", l: "Typical re-entry time" },
  { v: "2", l: "Emirates covered" },
  { v: "12+", l: "Pest types treated" },
];

export const DUBAI_AREAS = [
  "Downtown Dubai", "Dubai Marina", "JLT", "JVC", "Business Bay", "Al Barsha", "Jumeirah", "Deira", "Bur Dubai",
  "Al Qusais", "Mirdif", "Al Quoz", "International City", "Discovery Gardens", "Silicon Oasis", "Emirates Hills",
  "Arabian Ranches", "Dubai Sports City", "DAMAC Hills", "Meydan", "MBR City", "Jebel Ali", "Karama", "Al Rigga",
];

export const SHARJAH_AREAS = [
  "Al Nahda", "Al Majaz", "Al Khan", "Al Taawun", "Al Qasba", "Rolla", "Al Mahatta", "Abu Shagara", "Al Tala City",
  "Al Yarmook", "Muwaileh", "Al Qulayya", "Al Mujarrah", "Shargan",
];

export const FAQ = [
  { q: "How much does pest control cost?", a: "Pricing depends on the size of the property, the pest, how severe the infestation is and how often treatment is needed. Send us a message for a quick, no-obligation quote." },
  { q: "How long should we stay out after treatment?", a: "Usually 4–6 hours. Cover food, keep children and pets away during treatment, then ventilate and clean the area before moving back in." },
  { q: "Do you offer emergency or 24/7 service?", a: "Yes. Call or WhatsApp us any time and we will get a technician to you as quickly as possible." },
  { q: "Will I need more than one visit?", a: "Light infestations can clear in one visit. Heavier ones — bed bugs and termites especially — often need a follow-up to make sure the problem is fully gone." },
  { q: "Is the treatment safe for family and pets?", a: "We use approved products, apply them precisely, and give you simple precautions to follow so your home is safe to re-enter." },
  { q: "Which areas do you cover?", a: "We serve homes and businesses across Dubai and Sharjah — apartments, villas, offices, restaurants, hotels, warehouses and more." },
];

export const MARQUEE = [
  "Cockroaches", "Bed Bugs", "Termites", "Rodents", "Ants", "Mosquitoes", "Flies", "Wasps", "Spiders", "Disinfection", "Deep Cleaning",
];

export const CLEANING: { id: string; tag: string; title: string; lead: string; img: string; alt: string; items: string[]; points: string[]; wa: string }[] = [
  {
    id: "house",
    tag: "Home & Office",
    title: "House Cleaning",
    lead: "Professional, reliable cleaning that leaves your home feeling brand new — deep cleaning, sanitisation and eco-friendly products, done by trained, uniformed staff.",
    img: "/img/clean-house.webp",
    alt: "Two uniformed Evergreen cleaners vacuuming and wiping a bright living space",
    items: ["Deep cleaning with customisable plans", "Disinfection & sanitisation", "Move-in / move-out cleaning", "Post-construction clean-up", "Apartments, villas & offices"],
    points: ["Experienced, uniformed team", "Eco-friendly, family-safe products", "Flexible scheduling"],
    wa: "Hello Evergreen, I'd like to book House Cleaning.",
  },
  {
    id: "window",
    tag: "Glass & Facade",
    title: "Window Cleaning",
    lead: "Streak-free glass, inside and out — from homes and balconies to high-rise facades, using pure-water technology and safe, non-toxic cleaning agents.",
    img: "/img/clean-window.webp",
    alt: "Rope-access technician cleaning a tall glass building facade",
    items: ["Residential window cleaning", "High-rise & commercial facades", "Balcony & sliding-door glass", "Post-construction window cleaning", "Window track & screen cleaning", "Skylight & solar-panel glass"],
    points: ["Interior & exterior, streak-free", "Trained, insured technicians", "Same-day service, subject to availability"],
    wa: "Hello Evergreen, I'd like to book Window Cleaning.",
  },
];
