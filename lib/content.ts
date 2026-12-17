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
  { n: "Cockroaches", img: "/pests/cockroaches.webp", d: "Gel baiting plus surface spraying for long-term control. The gel baits stay effective for up to three months and restrict re-infestation." },
  { n: "Termites", img: "/pests/termites.webp", d: "Termite control for homes and buildings, matched to the species and the extent of the infestation." },
  { n: "Ants", img: "/pests/ants.webp", d: "Colonies tracked back to the nest so they stop coming back, not just stop showing up." },
  { n: "Rodents", img: "/pests/rodents.webp", d: "A three-fold method: tamper-proof bait stations with anti-coagulant rodenticide, rodenticidal dust in burrows, and glue pads for sensitive areas." },
  { n: "Flies", img: "/pests/flies.webp", d: "Fast knock-down and source control for kitchens, restaurants and waste areas — plus electronic fly-killer machines supplied and fitted." },
  { n: "Wasps & Hornets", img: "/pests/wasps.webp", d: "Safe removal of nests and stinging insects from roofs, balconies and gardens." },
  { n: "Bees", img: "/pests/bees.webp", d: "Careful removal of hives and swarms from your property." },
  { n: "Spiders & Beetles", img: "/pests/spiders.webp", d: "Cobweb-clearing and crawling-insect control for stores, homes and offices." },
  { n: "Ticks", img: "/pests/ticks.webp", d: "Targeted treatment for pet areas, gardens and upholstery." },
  { n: "Bed Bugs", img: "/pests/bedbugs.webp", d: "Treatments that eradicate bed bugs, using the most appropriate method for each situation — an affordable route to a clean, healthy, pest-free space." },
  { n: "Cleaning & Disinfection", img: "/pests/cleaning.webp", d: "Deep cleaning and sanitisation to leave every space fresh, hygienic and ready to use." },
  { n: "Electronic Fly Killers", d: "Electronic fly-killer machines supplied and installed for kitchens, food outlets and shops." },
  { n: "Rodent Bait Stations", d: "Rodent bait station supply and servicing for premises that need ongoing monitoring." },
  { n: "Mosquitoes", d: "Breeding-site control and barrier treatments for homes, villas and outdoor areas." },
];

export const WHY = [
  { t: "Dubai Municipality approved", d: "An approved pest control company working to the standards of the Dubai Municipality Public Health Pest Control Section." },
  { t: "Approved products only", d: "Every pesticide we use is approved by Dubai Municipality and the Ministry of Environment and Water, applied precisely and safely." },
  { t: "Flexible service plans", d: "Monthly, bi-monthly or quarterly visits, with annual and short-term contracts to suit your needs." },
  { t: "Free survey & call-backs", d: "A free survey and quotation up front, and free call-back visits throughout the year." },
  { t: "Residential & commercial", d: "Healthcare, hospitality, food businesses, homes and corporate premises — one team for all of them." },
  { t: "Open 24/7, Fridays too", d: "24/7 assistance, and we take bookings and carry out service on Fridays as well." },
];

export const STATS = [
  { v: "24/7", l: "Assistance & emergency response" },
  { v: "Free", l: "Survey & quotation" },
  { v: "7 days", l: "A week — Fridays included" },
  { v: "12+", l: "Pest types treated" },
];

export const BUSINESS = {
  eyebrow: "For businesses",
  title: "A pest-free business is a profitable one.",
  lead: "Pests hit customer satisfaction directly. Left alone, the consequences stack up quickly:",
  risks: ["Customers complain and tell their friends", "Environmental Health checks can find you out", "Profits can suffer", "The business could even close down"],
  benefitsLead: "Our safe, effective treatments help your business to:",
  benefits: ["Retain the goodwill of your customers", "Avoid pest infestation", "Avoid contamination", "Arrest the spread of diseases"],
  promise: [
    "Regular visits and treatments for all your pest control requirements",
    "Back-up services so the problem does not recur",
    "Simple precautions your staff can follow to keep the workplace pest-free",
    "A 24-hour response for commercial and domestic infestations",
  ],
  sectors: ["Healthcare", "Hospitality", "Food & restaurants", "Residential", "Corporate & offices", "Real estate"],
};

export const CLIENTS = [
  "Aster Clinics", "Access Clinics", "Jupiter Poly Clinics", "Mantra Ayurveda Center", "Dr. Shyam's Ayurveda Centers", "Pathemari Restaurant",
  "Shezan Al Madeena Catering", "Paramount Restaurants", "Pak Darbar Restaurants", "Shahi Mugal Restaurants", "Malabar Paradise Restaurant",
  "Jabal Arafa Cafeteria & Restaurant", "Noor Al Mamzar Restaurant", "Al Mur Real Estate Properties",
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
  { q: "Is the survey and quotation really free?", a: "Yes. Call, WhatsApp or email us for a free survey and quotation — there is no obligation." },
  { q: "Are the products you use approved?", a: "Yes. All pesticides we use are approved by Dubai Municipality and the Ministry of Environment and Water, and our work follows the Dubai Municipality Public Health Pest Control Section requirements." },
  { q: "Do you offer service contracts?", a: "We offer monthly, bi-monthly and quarterly service intervals, with annual and short-term contracts based on your needs, plus free call-back services throughout the year." },
  { q: "Do you work on Fridays?", a: "Yes — we are open for bookings and service on Fridays, and our 24/7 assistance is available throughout the week." },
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
