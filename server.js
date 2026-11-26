// server.ts
import "dotenv/config";
import express from "express";
import fs2 from "node:fs";
import path2 from "node:path";
import crypto2 from "node:crypto";
import multer from "multer";
import { createServer as createViteServer } from "vite";

// server/auth.ts
import crypto from "node:crypto";
var SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
var TOKEN_TTL_MS = 1e3 * 60 * 60 * 12;
function hashPassword(password, existingSalt) {
  const salt = existingSalt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash: derived, salt };
}
function verifyPassword(password, storedHash, storedSalt) {
  if (!storedHash || !storedSalt) return false;
  const candidate = crypto.scryptSync(password, storedSalt, 64);
  const expected = Buffer.from(storedHash, "hex");
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}
function verifyPlaintextAgainstEnv(candidate, envPasscode) {
  const a = Buffer.from(candidate, "utf8");
  const b = Buffer.from(envPasscode, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
function createAuthToken(subject) {
  const payload = {
    sub: subject,
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(encodedPayload).digest("base64url");
  return `${encodedPayload}.${sig}`;
}
function verifyAuthToken(token) {
  if (!token || !token.includes(".")) {
    return { valid: false };
  }
  const [encodedPayload, providedSig] = token.split(".");
  if (!encodedPayload || !providedSig) {
    return { valid: false };
  }
  const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(encodedPayload).digest("base64url");
  const sigBuf = Buffer.from(providedSig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false };
  }
  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
    if (typeof parsed.exp !== "number" || parsed.exp < Date.now()) {
      return { valid: false };
    }
    return { valid: true, subject: String(parsed.sub || "owner") };
  } catch {
    return { valid: false };
  }
}
function extractBearerToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.slice(7).trim();
}
function requireOwnerAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  const verified = verifyAuthToken(token);
  if (!verified.valid) {
    res.status(401).json({ error: "Invalid or expired owner session." });
    return;
  }
  next();
}

// server/store.ts
import fs from "node:fs";
import path from "node:path";

// src/data/seedData.ts
var INITIAL_SETTINGS = {
  businessName: "RAJ Social Media Marketing",
  tagline: "Your Growth. Our Strategy.",
  founderName: "Kshitij Handge",
  founderRole: "Founder & Creative Strategist",
  founderBio: "Leading RAJ Social Media Marketing from Nashik with a focus on blending striking visual craft, disciplined brand storytelling, and measurable digital customer acquisition.",
  founderPhotoUrl: "",
  logoUrl: "/assets/aistudio/IMG-20260624-WA0009_3__75ffed68.jpg",
  heroHeadline: "WE CREATE. WE CONNECT. WE GROW.",
  heroSubheadline: "Transforming Businesses Into Powerful Digital Brands.",
  aboutHeadline: "We Make Brands Impossible to Ignore.",
  aboutDescription: "RAJ Social Media Marketing is a creative digital marketing agency based in Nashik, Maharashtra. We help businesses build powerful online identities, create engaging content and grow their digital presence through strategic marketing.",
  officeHeadline: "WHERE CREATIVITY MEETS STRATEGY.",
  officeDescription: "A professional workspace built for creative ideas, strategic thinking and powerful digital growth.",
  creativeHeadline: "CREATIVITY THAT MAKES BRANDS STAND OUT.",
  creativeSubheadline: "Explore our creative designs, marketing campaigns and digital content crafted to make businesses unforgettable.",
  contactHeadline: "READY TO GROW YOUR BUSINESS?",
  address: "Shop No. 1, 1st Floor, KK Tower, Pujya Sri Sri Ravishankar Marg, Kalpataru Nagar, Nashik, Maharashtra, India.",
  whatsappNumber: "+91 8793326031",
  whatsappUrl: "https://wa.me/918793326031",
  instagramUrl: "https://www.instagram.com/raj_socialmediamarketingnashik",
  facebookUrl: "https://www.facebook.com/share/1CopHfan8h/",
  linkedinUrl: "https://www.linkedin.com/in/kshitijhandge",
  googleMapsUrl: "https://maps.app.goo.gl/ajJaxhmLwkxGT4Ur9?g_st=aw",
  googleBusinessUrl: "https://share.google/PCsjX8pCDjYd8Ra1m",
  accentPrimary: "#8b5cf6",
  accentSecondary: "#38bdf8"
};
var INITIAL_SERVICES = [
  {
    id: "srv-1",
    title: "Social Media Management",
    description: "End-to-end profile management, content calendars, publishing, and audience engagement across platforms.",
    iconName: "Share2"
  },
  {
    id: "srv-2",
    title: "Instagram Marketing",
    description: "Aesthetic grid curation, Reels growth systems, story funnels, and targeted follower acquisition.",
    iconName: "Instagram"
  },
  {
    id: "srv-3",
    title: "Facebook Marketing",
    description: "Community-first posts, local brand awareness, and Meta Lead Ads built for regional conversion.",
    iconName: "Megaphone"
  },
  {
    id: "srv-4",
    title: "Google Business Profile Management",
    description: "Profile optimization, weekly updates, photo uploads, and local map pack visibility in Nashik.",
    iconName: "MapPin"
  },
  {
    id: "srv-5",
    title: "Graphic Designing",
    description: "High-impact brand creatives, festival posters, product campaigns, and promotional visuals.",
    iconName: "PenTool"
  },
  {
    id: "srv-6",
    title: "Reels Creation",
    description: "Concept scripting, vertical shoot direction, hook-driven pacing, and trend-aligned Reels.",
    iconName: "Clapperboard"
  },
  {
    id: "srv-7",
    title: "Video Editing",
    description: "Crisp cuts, motion titles, color grading, and dynamic audio sync for promotional videos.",
    iconName: "Film"
  },
  {
    id: "srv-8",
    title: "Content Creation",
    description: "Cohesive storytelling, copywriting, visual direction, and brand-aligned monthly campaigns.",
    iconName: "Sparkles"
  },
  {
    id: "srv-9",
    title: "Digital Branding",
    description: "Visual identity systems, typography guidelines, brand tone, and cohesive social templates.",
    iconName: "Award"
  },
  {
    id: "srv-10",
    title: "Social Media Advertising",
    description: "Precision Meta Ads targeting for WhatsApp enquiries, store footfall, and qualified leads.",
    iconName: "Target"
  },
  {
    id: "srv-11",
    title: "Local SEO",
    description: "Location-focused search signals, citations, and map rankings to capture nearby customers.",
    iconName: "Search"
  },
  {
    id: "srv-12",
    title: "Website Development",
    description: "Custom responsive business, e-commerce, clinic, jewellery, and hospitality websites built for speed.",
    iconName: "Globe",
    featured: true
  }
];
var INITIAL_GROWTH_PLANS = [
  {
    id: "plan-basic",
    name: "Basic Growth Plan",
    audience: "For emerging local businesses building consistent digital visibility",
    summary: "A tailored foundation for social presence, cohesive brand creatives, and steady local reach.",
    quoteLabel: "Customized Solutions \u2013 Get a Personalised Quote.",
    highlights: [
      "Custom scope tailored to your active platforms",
      "Consistent monthly creative & content planning",
      "Direct WhatsApp coordination with our Nashik studio"
    ],
    internalPricingNote: "Owner internal reference: Entry scope configured privately."
  },
  {
    id: "plan-professional",
    name: "Professional Growth Plan",
    audience: "For established brands accelerating enquiries, Reels reach, and local dominance",
    summary: "Strategic multi-platform growth uniting creative design, Reels production, and targeted ad funnels.",
    quoteLabel: "Customized Solutions \u2013 Get a Personalised Quote.",
    highlights: [
      "Full-funnel social strategy & creative campaign calendar",
      "Reels, graphic design, and paid ad coordination",
      "Google Business Profile optimization & monthly reporting"
    ],
    recommended: true,
    internalPricingNote: "Owner internal reference: Mid-tier custom retainer."
  },
  {
    id: "plan-premium",
    name: "Premium Growth Plan",
    audience: "For multi-location leaders and luxury brands scaling omnichannel authority",
    summary: "Comprehensive creative studio partnership covering social, performance ads, SEO, and web experiences.",
    quoteLabel: "Customized Solutions \u2013 Get a Personalised Quote.",
    highlights: [
      "Dedicated creative direction & priority campaign turnaround",
      "Omnichannel social media, performance ads, and Local SEO",
      "Custom website upgrades & continuous conversion optimization"
    ],
    internalPricingNote: "Owner internal reference: Flagship bespoke retainer."
  }
];
var INITIAL_OFFICE_PHOTOS = [
  {
    id: "office-1",
    title: "Official RAJ Exterior & Brand Signboard",
    subtitle: "KK Tower, Kalpataru Nagar, Nashik \u2014 Illuminated Agency Facade",
    imageUrl: "/assets/aistudio/IMG-20260713-WA0004_01c66f45.jpg"
  },
  {
    id: "office-2",
    title: "RAJ Architectural Signage",
    subtitle: "1st Floor Studio Frontage \u2014 Pujya Sri Sri Ravishankar Marg",
    imageUrl: "/assets/aistudio/IMG-20260711-WA0013_2__973804ac.jpg"
  },
  {
    id: "office-3",
    title: "Executive Strategy & Meeting Room",
    subtitle: "Campaign Planning, Client Onboarding & Analytics Reviews",
    imageUrl: "/assets/aistudio/IMG-20260720-WA0003_1__6ad2f322.jpg"
  },
  {
    id: "office-4",
    title: "Reception & Production Floor",
    subtitle: "Modern Glass-Partitioned Creative & Design Studio",
    imageUrl: "/assets/aistudio/IMG-20260716-WA0010_adee2f51.jpg"
  },
  {
    id: "office-5",
    title: "Client Lounge & Workspace",
    subtitle: "Ideas \xB7 Strategy \xB7 Execution \xB7 Success",
    imageUrl: "/assets/aistudio/IMG-20260720-WA0002_1__687cd9fa.jpg"
  }
];
var INITIAL_CREATIVES = [
  {
    id: "crt-1",
    title: "I Can Grow Your Business",
    category: "Social Media Marketing Creatives",
    imageUrl: "/assets/aistudio/IMG-20261126-WA0003_a91abc42.jpg",
    caption: "3D keychain creative highlighting full-stack Meta, SEO, and paid ad growth."
  },
  {
    id: "crt-2",
    title: "Ad Designs for Facebook & Instagram",
    category: "Facebook Advertising Creatives",
    imageUrl: "/assets/aistudio/IMG-20260821-WA0002_1__36694922.jpg",
    caption: "Target \xB7 Design \xB7 Convert \u2014 conversion-led mobile advertising visual."
  },
  {
    id: "crt-3",
    title: "Visibility Without Strategy Wastes Budget",
    category: "Marketing Campaign Designs",
    imageUrl: "/assets/aistudio/IMG-20261126-WA0002_d1bef976.jpg",
    caption: "Performance balance concept contrasting scattered visibility vs. ROI strategy."
  },
  {
    id: "crt-4",
    title: "Great Content + Strategy",
    category: "Typography & Quote Designs",
    imageUrl: "/assets/aistudio/IMG-20260821-WA0000_1__b2f4c9d8.jpg",
    caption: "High-velocity 3D platform sprint emphasizing strategic brand execution."
  },
  {
    id: "crt-5",
    title: "Break the Freeze \u2014 Revive Instagram",
    category: "Instagram Post Designs",
    imageUrl: "/assets/aistudio/IMG-20260821-WA0001_1__a78e72c7.jpg",
    caption: "Minimalist studio creative designed to spark Instagram engagement."
  },
  {
    id: "crt-6",
    title: "Brand Without Digital Marketing",
    category: "Brand Awareness Creatives",
    imageUrl: "/assets/aistudio/IMG-20260821-WA0007_1__6423d535.jpg",
    caption: "Bold market-share metaphor highlighting competitive differentiation."
  },
  {
    id: "crt-7",
    title: "Social Media Growth Tree",
    category: "Instagram Post Designs",
    imageUrl: "/assets/aistudio/IMG-20260821-WA0003_1__0a0917c9.jpg",
    caption: "Deep violet 3D concept illustrating organic multi-channel brand roots."
  },
  {
    id: "crt-8",
    title: "We Know How to Cook Social Media",
    category: "Business Promotional Posters",
    imageUrl: "/assets/aistudio/IMG-20261126-WA0004_97fc674d.jpg",
    caption: "Bold culinary-inspired social campaign creative for high recall."
  },
  {
    id: "crt-9",
    title: "Get High Traffic on Social Media",
    category: "Marketing Campaign Designs",
    imageUrl: "/assets/aistudio/IMG-20261126-WA0006_847b97dc.jpg",
    caption: "Traffic signal metaphor connecting Instagram, Facebook, and LinkedIn."
  },
  {
    id: "crt-10",
    title: "Get Seen, Get Heard, Get Growing",
    category: "Instagram Story Designs",
    imageUrl: "/assets/aistudio/IMG-20261126-WA0005_39a08996.jpg",
    caption: "Expressive character-driven campaign graphic for video & boosting."
  },
  {
    id: "crt-11",
    title: "We Don\u2019t Talk, We Create",
    category: "Brand Awareness Creatives",
    imageUrl: "/assets/aistudio/IMG-20260821-WA0004_1__aa62c306.jpg",
    caption: "Surreal minimalist editorial design spotlighting agency craft."
  },
  {
    id: "crt-12",
    title: "A Sip of Creativity in Every Design",
    category: "Product Advertisement Designs",
    imageUrl: "/assets/aistudio/IMG-20260821-WA0006_1__0e22110f.jpg",
    caption: "Playful 3D glass composition showcasing vibrant platform fluency."
  },
  {
    id: "crt-13",
    title: "Attract More Customers",
    category: "Business Promotional Posters",
    imageUrl: "/assets/aistudio/IMG-20260821-WA0005_1__fa5d836d.jpg",
    caption: "Lead-magnet visual connecting WhatsApp, Instagram, YouTube, and Facebook."
  },
  {
    id: "crt-14",
    title: "Refreshing Digital Mix",
    category: "Carousel Post Designs",
    imageUrl: "/assets/aistudio/IMG-20260913-WA0000_2__da35c5a4.jpg",
    caption: "Clean 3D icon studio still built for carousel opener slides."
  },
  {
    id: "crt-15",
    title: "Araya Royal Heirloom Jewellery",
    category: "Jewellery & Luxury Brand Creatives",
    imageUrl: "/src/assets/images/creative_jewellery_luxury_1795670807266.jpg",
    caption: "Luxury diamond & gold jewellery Instagram campaign poster."
  },
  {
    id: "crt-16",
    title: "The Arti\u2019s Artisan Cafe & Gourmet",
    category: "Restaurant & Food Creatives",
    imageUrl: "/src/assets/images/creative_restaurant_food_1795670807322.jpg",
    caption: "Editorial food & specialty espresso promotional poster."
  },
  {
    id: "crt-17",
    title: "Zenith Dental & Healthcare Awareness",
    category: "Healthcare & Clinic Creatives",
    imageUrl: "/src/assets/images/creative_healthcare_clinic_1795670807662.jpg",
    caption: "Patient trust and appointment booking creative for clinics."
  },
  {
    id: "crt-18",
    title: "Aurora Oceanview Luxury Estates",
    category: "Real Estate & Property Creatives",
    imageUrl: "/src/assets/images/creative_realestate_luxury_1795670808619.jpg",
    caption: "Architectural villa launch poster for high-value real estate leads."
  },
  {
    id: "crt-19",
    title: "Celebrate the Festive Glow",
    category: "Festival & Occasion Creatives",
    imageUrl: "/src/assets/images/creative_festival_diwali_1795670808929.jpg",
    caption: "Festive collection launch creative with warm golden geometry."
  },
  {
    id: "crt-20",
    title: "Grow Your Brand \u2014 Vertical Reels Cover",
    category: "Reels Covers & Thumbnails",
    imageUrl: "/src/assets/images/creative_reels_cover_1795670809238.jpg",
    caption: "9:16 Reels cover & Story template with purple-blue glass frame."
  }
];
var INITIAL_PORTFOLIO = [
  {
    id: "prt-1",
    title: "Multi-Platform Growth Campaign Suite",
    clientLabel: "Showcase Template \xB7 Ready for Client Upload",
    category: "Instagram Creatives",
    mediaType: "image",
    mediaUrl: "/assets/aistudio/IMG-20261126-WA0003_a91abc42.jpg",
    summary: "Strategic creative system pairing high-contrast hooks with Meta lead generation.",
    isTemplate: true
  },
  {
    id: "prt-2",
    title: "Meta Ad Creative Conversion Funnel",
    clientLabel: "Showcase Template \xB7 Ready for Client Upload",
    category: "Facebook Posts",
    mediaType: "image",
    mediaUrl: "/assets/aistudio/IMG-20260821-WA0002_1__36694922.jpg",
    summary: "Mobile-first ad layouts crafted for direct WhatsApp and click-through enquiries.",
    isTemplate: true
  },
  {
    id: "prt-3",
    title: "Vertical Reels Hook & Cover System",
    clientLabel: "Showcase Template \xB7 Ready for Client Upload",
    category: "Reels & Videos",
    mediaType: "image",
    mediaUrl: "/src/assets/images/creative_reels_cover_1795670809238.jpg",
    summary: "Consistent 9:16 Reels covers and visual pacing built for organic reach.",
    isTemplate: true
  },
  {
    id: "prt-4",
    title: "Luxury Jewellery Editorial Identity",
    clientLabel: "Showcase Template \xB7 Ready for Client Upload",
    category: "Branding",
    mediaType: "image",
    mediaUrl: "/src/assets/images/creative_jewellery_luxury_1795670807266.jpg",
    summary: "Refined serif typography and black-gold product presentation for fine jewellers.",
    isTemplate: true
  },
  {
    id: "prt-5",
    title: "Festive Season Retail Launch",
    clientLabel: "Showcase Template \xB7 Ready for Client Upload",
    category: "Festival Creatives",
    mediaType: "image",
    mediaUrl: "/src/assets/images/creative_festival_diwali_1795670808929.jpg",
    summary: "Seasonal celebration creatives engineered for festive showroom footfall.",
    isTemplate: true
  },
  {
    id: "prt-6",
    title: "High-Impact Local Business Promotion",
    clientLabel: "Showcase Template \xB7 Ready for Client Upload",
    category: "Business Promotions",
    mediaType: "image",
    mediaUrl: "/assets/aistudio/IMG-20261126-WA0004_97fc674d.jpg",
    summary: "Memorable campaign visuals that turn local scrolling audiences into customers.",
    isTemplate: true
  },
  {
    id: "prt-7",
    title: "Nashik Local Visibility & Maps Architecture",
    clientLabel: "Showcase Template \xB7 Ready for Client Upload",
    category: "Google Business Profile Work",
    mediaType: "image",
    mediaUrl: "/assets/aistudio/IMG-20261126-WA0002_d1bef976.jpg",
    summary: "Structured GBP updates, category optimization, and search-aligned creative posts.",
    isTemplate: true
  },
  {
    id: "prt-8",
    title: "Visual Storytelling & Brand Metaphors",
    clientLabel: "Showcase Template \xB7 Ready for Client Upload",
    category: "Graphic Designing",
    mediaType: "image",
    mediaUrl: "/assets/aistudio/IMG-20260821-WA0007_1__6423d535.jpg",
    summary: "Concept-driven graphic design translating complex brand positioning into one glance.",
    isTemplate: true
  }
];
var INITIAL_TESTIMONIALS = [
  {
    id: "tst-1",
    clientName: "Sample Client Review Slot 01",
    businessName: "Hospitality & Dining Partner (Sample Placeholder)",
    role: "Placeholder Template \u2014 Replace via Owner Portal",
    quote: "Sample placeholder for an authentic client review highlighting Reels consistency, festive creative quality, and local customer enquiries in Nashik.",
    isSamplePlaceholder: true
  },
  {
    id: "tst-2",
    clientName: "Sample Client Review Slot 02",
    businessName: "Healthcare & Clinic Partner (Sample Placeholder)",
    role: "Placeholder Template \u2014 Replace via Owner Portal",
    quote: "Sample placeholder reserved for verified client feedback covering Google Business Profile optimization, trust-building design, and WhatsApp lead flow.",
    isSamplePlaceholder: true
  },
  {
    id: "tst-3",
    clientName: "Sample Client Review Slot 03",
    businessName: "Retail & Jewellery Partner (Sample Placeholder)",
    role: "Placeholder Template \u2014 Replace via Owner Portal",
    quote: "Sample placeholder awaiting published client testimonial on digital branding, seasonal ad creatives, and responsive website launch.",
    isSamplePlaceholder: true
  }
];

// server/store.ts
var DATA_DIR = path.resolve(process.cwd(), "data");
var UPLOADS_DIR = path.resolve(DATA_DIR, "uploads");
var DB_FILE = path.resolve(DATA_DIR, "agency-db.json");
function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}
function createInitialDb() {
  return {
    ownerAuth: {
      passwordHash: "",
      passwordSalt: "",
      claimedAt: null
    },
    settings: { ...INITIAL_SETTINGS },
    services: [...INITIAL_SERVICES],
    growthPlans: INITIAL_GROWTH_PLANS.map((p) => ({ ...p, highlights: [...p.highlights] })),
    creatives: INITIAL_CREATIVES.map((c) => ({ ...c })),
    portfolio: INITIAL_PORTFOLIO.map((p) => ({ ...p })),
    officePhotos: INITIAL_OFFICE_PHOTOS.map((o) => ({ ...o })),
    testimonials: INITIAL_TESTIMONIALS.map((t) => ({ ...t })),
    enquiries: []
  };
}
var cachedDb = null;
function readDb() {
  ensureDirectories();
  if (cachedDb) {
    return cachedDb;
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDb();
    writeDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    const parsed = JSON.parse(raw);
    const defaults = createInitialDb();
    cachedDb = {
      ownerAuth: parsed.ownerAuth ?? defaults.ownerAuth,
      settings: { ...defaults.settings, ...parsed.settings ?? {} },
      services: Array.isArray(parsed.services) ? parsed.services : defaults.services,
      growthPlans: Array.isArray(parsed.growthPlans) ? parsed.growthPlans : defaults.growthPlans,
      creatives: Array.isArray(parsed.creatives) ? parsed.creatives : defaults.creatives,
      portfolio: Array.isArray(parsed.portfolio) ? parsed.portfolio : defaults.portfolio,
      officePhotos: Array.isArray(parsed.officePhotos) ? parsed.officePhotos : defaults.officePhotos,
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : defaults.testimonials,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : defaults.enquiries
    };
    return cachedDb;
  } catch {
    const fallback = createInitialDb();
    writeDb(fallback);
    return fallback;
  }
}
function writeDb(nextDb) {
  ensureDirectories();
  const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(nextDb, null, 2), "utf8");
  fs.renameSync(tmpFile, DB_FILE);
  cachedDb = nextDb;
}

// src/utils/agency.ts
function normalizeDigits(value) {
  return value.replace(/\D/g, "");
}
function validateEnquiryInput(input) {
  const customerName = String(input.customerName ?? "").trim();
  const businessName = String(input.businessName ?? "").trim();
  const mobileNumber = String(input.mobileNumber ?? "").trim();
  const requiredService = String(input.requiredService ?? "").trim();
  const message = String(input.message ?? "").trim();
  const errors = {};
  if (customerName.length < 2) {
    errors.customerName = "Please enter your full name (at least 2 characters).";
  }
  if (businessName.length < 2) {
    errors.businessName = "Please enter your business or brand name.";
  }
  const digits = normalizeDigits(mobileNumber);
  if (digits.length < 10 || digits.length > 15) {
    errors.mobileNumber = "Enter a valid 10-digit mobile or WhatsApp number.";
  }
  if (!requiredService) {
    errors.requiredService = "Please select the service you need.";
  }
  if (message.length < 5) {
    errors.message = "Please share a brief note about your business goals.";
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      customerName,
      businessName,
      mobileNumber,
      requiredService,
      message
    }
  };
}
function stripPrivatePlanFields(plans) {
  return plans.map((plan) => ({
    id: plan.id,
    name: plan.name,
    audience: plan.audience,
    summary: plan.summary,
    quoteLabel: "Customized Solutions \u2013 Get a Personalised Quote.",
    highlights: Array.isArray(plan.highlights) ? plan.highlights : [],
    recommended: Boolean(plan.recommended)
  }));
}

// server.ts
var PORT = Number(process.env.PORT) || 3e3;
var IS_PROD = process.env.NODE_ENV === "production";
var ALLOWED_MIME_TYPES = /* @__PURE__ */ new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime"
]);
var storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs2.existsSync(UPLOADS_DIR)) {
      fs2.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path2.extname(file.originalname || "").toLowerCase().replace(/[^a-z0-9.]/g, "") || ".bin";
    const unique = `${Date.now()}-${crypto2.randomBytes(6).toString("hex")}${ext}`;
    cb(null, unique);
  }
});
var upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file format. Upload JPG, PNG, WebP, GIF, MP4, or WebM."));
    }
  }
});
function getEnvPassword() {
  return String(process.env.OWNER_ADMIN_PASSWORD || "").trim();
}
async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));
  app.use("/uploads", express.static(UPLOADS_DIR));
  app.get("/api/public/content", (_req, res) => {
    const db = readDb();
    res.json({
      settings: db.settings,
      services: db.services,
      growthPlans: stripPrivatePlanFields(db.growthPlans),
      creatives: db.creatives,
      portfolio: db.portfolio,
      officePhotos: db.officePhotos,
      testimonials: db.testimonials
    });
  });
  app.post("/api/enquiries", (req, res) => {
    const validation = validateEnquiryInput(req.body ?? {});
    if (!validation.valid) {
      res.status(400).json({ error: "Validation failed", errors: validation.errors });
      return;
    }
    const db = readDb();
    const newEnquiry = {
      id: `enq-${Date.now()}-${crypto2.randomBytes(3).toString("hex")}`,
      ...validation.sanitized,
      status: "new",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.enquiries = [newEnquiry, ...db.enquiries];
    writeDb(db);
    res.status(201).json({ ok: true, id: newEnquiry.id });
  });
  app.get("/api/auth/status", (req, res) => {
    const db = readDb();
    const envPass = getEnvPassword();
    const hasClaimed = Boolean(db.ownerAuth.passwordHash && db.ownerAuth.passwordSalt);
    const token = extractBearerToken(req);
    const authenticated = token ? verifyAuthToken(token).valid : false;
    res.json({
      authenticated,
      needsSetup: !envPass && !hasClaimed,
      hasEnvPassword: Boolean(envPass)
    });
  });
  app.post("/api/auth/setup", (req, res) => {
    const envPass = getEnvPassword();
    const db = readDb();
    const hasClaimed = Boolean(db.ownerAuth.passwordHash && db.ownerAuth.passwordSalt);
    if (envPass || hasClaimed) {
      res.status(403).json({ error: "Owner credentials are already configured." });
      return;
    }
    const password = String(req.body?.password ?? "");
    if (password.length < 8) {
      res.status(400).json({ error: "Password must be at least 8 characters long." });
      return;
    }
    const { hash, salt } = hashPassword(password);
    db.ownerAuth = {
      passwordHash: hash,
      passwordSalt: salt,
      claimedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    writeDb(db);
    const token = createAuthToken("owner");
    res.status(201).json({ ok: true, token });
  });
  app.post("/api/auth/login", (req, res) => {
    const password = String(req.body?.password ?? "");
    if (!password) {
      res.status(400).json({ error: "Password is required." });
      return;
    }
    const envPass = getEnvPassword();
    const db = readDb();
    let authorized = false;
    if (envPass) {
      authorized = verifyPlaintextAgainstEnv(password, envPass);
    } else if (db.ownerAuth.passwordHash && db.ownerAuth.passwordSalt) {
      authorized = verifyPassword(password, db.ownerAuth.passwordHash, db.ownerAuth.passwordSalt);
    } else {
      res.status(409).json({ error: "Owner account has not been initialized yet." });
      return;
    }
    if (!authorized) {
      res.status(401).json({ error: "Invalid owner credentials." });
      return;
    }
    const token = createAuthToken("owner");
    res.json({ ok: true, token });
  });
  app.get("/api/admin/state", requireOwnerAuth, (_req, res) => {
    const db = readDb();
    res.json({
      settings: db.settings,
      services: db.services,
      growthPlans: db.growthPlans,
      creatives: db.creatives,
      portfolio: db.portfolio,
      officePhotos: db.officePhotos,
      testimonials: db.testimonials,
      enquiries: db.enquiries
    });
  });
  app.post("/api/admin/upload", requireOwnerAuth, (req, res) => {
    upload.single("file")(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err.message || "Upload failed." });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: "No file received." });
        return;
      }
      const mediaType = req.file.mimetype.startsWith("video/") ? "video" : "image";
      res.status(201).json({
        url: `/uploads/${req.file.filename}`,
        mediaType,
        originalName: req.file.originalname
      });
    });
  });
  app.put("/api/admin/settings", requireOwnerAuth, (req, res) => {
    const db = readDb();
    const incoming = req.body ?? {};
    db.settings = {
      ...db.settings,
      ...incoming
    };
    writeDb(db);
    res.json(db.settings);
  });
  app.put("/api/admin/services", requireOwnerAuth, (req, res) => {
    const list = req.body?.services;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: "Invalid services payload." });
      return;
    }
    const db = readDb();
    db.services = list;
    writeDb(db);
    res.json(db.services);
  });
  app.put("/api/admin/growth-plans", requireOwnerAuth, (req, res) => {
    const list = req.body?.growthPlans;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: "Invalid growth plans payload." });
      return;
    }
    const db = readDb();
    db.growthPlans = list;
    writeDb(db);
    res.json(db.growthPlans);
  });
  app.put("/api/admin/creatives", requireOwnerAuth, (req, res) => {
    const list = req.body?.creatives;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: "Invalid creatives payload." });
      return;
    }
    const db = readDb();
    db.creatives = list;
    writeDb(db);
    res.json(db.creatives);
  });
  app.put("/api/admin/portfolio", requireOwnerAuth, (req, res) => {
    const list = req.body?.portfolio;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: "Invalid portfolio payload." });
      return;
    }
    const db = readDb();
    db.portfolio = list;
    writeDb(db);
    res.json(db.portfolio);
  });
  app.put("/api/admin/office-photos", requireOwnerAuth, (req, res) => {
    const list = req.body?.officePhotos;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: "Invalid office photos payload." });
      return;
    }
    const db = readDb();
    db.officePhotos = list;
    writeDb(db);
    res.json(db.officePhotos);
  });
  app.put("/api/admin/testimonials", requireOwnerAuth, (req, res) => {
    const list = req.body?.testimonials;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: "Invalid testimonials payload." });
      return;
    }
    const db = readDb();
    db.testimonials = list;
    writeDb(db);
    res.json(db.testimonials);
  });
  app.patch("/api/admin/enquiries/:id", requireOwnerAuth, (req, res) => {
    const { id } = req.params;
    const status = req.body?.status;
    if (!["new", "contacted", "closed"].includes(status)) {
      res.status(400).json({ error: "Invalid status." });
      return;
    }
    const db = readDb();
    const target = db.enquiries.find((e) => e.id === id);
    if (!target) {
      res.status(404).json({ error: "Enquiry not found." });
      return;
    }
    target.status = status;
    writeDb(db);
    res.json(target);
  });
  app.delete("/api/admin/enquiries/:id", requireOwnerAuth, (req, res) => {
    const { id } = req.params;
    const db = readDb();
    db.enquiries = db.enquiries.filter((e) => e.id !== id);
    writeDb(db);
    res.json({ ok: true });
  });
  app.post("/api/admin/change-password", requireOwnerAuth, (req, res) => {
    if (getEnvPassword()) {
      res.status(400).json({
        error: "Password is managed via environment secret OWNER_ADMIN_PASSWORD."
      });
      return;
    }
    const newPassword = String(req.body?.newPassword ?? "");
    if (newPassword.length < 8) {
      res.status(400).json({ error: "New password must be at least 8 characters." });
      return;
    }
    const db = readDb();
    const { hash, salt } = hashPassword(newPassword);
    db.ownerAuth = {
      passwordHash: hash,
      passwordSalt: salt,
      claimedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    writeDb(db);
    res.json({ ok: true });
  });
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path2.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path2.resolve(distDir, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RAJ Social Media Marketing server listening on http://0.0.0.0:${PORT}`);
  });
}
startServer();
