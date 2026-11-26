import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Building2,
  CalendarCheck2,
  Compass,
  Gem,
  GraduationCap,
  Headphones,
  Hotel,
  Layers,
  MapPin,
  Palette,
  Scissors,
  Star,
  Stethoscope,
  Store,
  Sun,
  Target,
  UserCheck,
  UtensilsCrossed,
} from 'lucide-react';
import {
  INITIAL_CREATIVES,
  INITIAL_GROWTH_PLANS,
  INITIAL_OFFICE_PHOTOS,
  INITIAL_PORTFOLIO,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_TESTIMONIALS,
  INDUSTRIES_LIST,
  WHY_CHOOSE_RAJ,
} from './data/seedData';
import type { AgencyPublicState } from './types/agency';
import { buildWhatsAppUrl, sanitizeExternalUrl, stripPrivatePlanFields } from './utils/agency';
import { AdminPortal } from './components/AdminPortal';
import { BrandLogo } from './components/BrandLogo';
import { ContactSection } from './components/ContactSection';
import { CreativeGallerySection } from './components/CreativeGallerySection';
import { Footer } from './components/Footer';
import { GrowthPlansSection } from './components/GrowthPlansSection';
import { LightboxModal, type LightboxItem } from './components/LightboxModal';
import { LoadingReveal } from './components/LoadingReveal';
import { Navbar } from './components/Navbar';
import { OfficeGallerySection } from './components/OfficeGallerySection';
import { PortfolioSection } from './components/PortfolioSection';
import { ServicesSection } from './components/ServicesSection';
import { WhatsAppIcon } from './components/SocialIcons';
import { VerticalReelsHero } from './components/VerticalReelsHero';
import { WebsiteDevShowcase } from './components/WebsiteDevShowcase';

const FALLBACK_PUBLIC_STATE: AgencyPublicState = {
  settings: INITIAL_SETTINGS,
  services: INITIAL_SERVICES,
  growthPlans: stripPrivatePlanFields(INITIAL_GROWTH_PLANS),
  creatives: INITIAL_CREATIVES,
  portfolio: INITIAL_PORTFOLIO,
  officePhotos: INITIAL_OFFICE_PHOTOS,
  testimonials: INITIAL_TESTIMONIALS,
};

const WHY_ICONS = {
  Palette,
  Compass,
  CalendarCheck2,
  Target,
  MapPin,
  BarChart3,
  Layers,
  Headphones,
} as const;

const INDUSTRY_ICONS = {
  Stethoscope,
  UtensilsCrossed,
  Gem,
  Building2,
  Scissors,
  Hotel,
  GraduationCap,
  Sun,
  Store,
} as const;

export default function App() {
  const [content, setContent] = useState<AgencyPublicState>(FALLBACK_PUBLIC_STATE);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname === '/admin' || window.location.search.includes('admin=1');
  });

  const skipReveal =
    typeof window !== 'undefined' &&
    (window.location.search.includes('autostart=1') || isAdminRoute);

  const [lightboxItems, setLightboxItems] = useState<LightboxItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const fetchPublicContent = useCallback(async () => {
    try {
      const res = await fetch('/api/public/content');
      if (!res.ok) return;
      const data = (await res.json()) as AgencyPublicState;
      setContent(data);
    } catch {
      // Retain deterministic fallback seed data if offline
    }
  }, []);

  useEffect(() => {
    fetchPublicContent();
  }, [fetchPublicContent]);

  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(
        window.location.pathname === '/admin' || window.location.search.includes('admin=1')
      );
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync dynamic theme accent CSS variables from owner settings
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--accent-primary', content.settings.accentPrimary);
      document.documentElement.style.setProperty('--accent-secondary', content.settings.accentSecondary);
    }
  }, [content.settings.accentPrimary, content.settings.accentSecondary]);

  const navigateAdmin = (open: boolean) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', open ? '/admin' : '/');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setIsAdminRoute(open);
  };

  const openLightbox = (items: LightboxItem[], index: number) => {
    setLightboxItems(items);
    setLightboxIndex(index);
  };

  if (isAdminRoute) {
    return (
      <AdminPortal
        logoUrl={content.settings.logoUrl}
        onExit={() => navigateAdmin(false)}
        onContentUpdated={fetchPublicContent}
      />
    );
  }

  const { settings } = content;

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100">
      <LoadingReveal logoUrl={settings.logoUrl} skip={skipReveal} />

      <Navbar logoUrl={settings.logoUrl} whatsappNumber={settings.whatsappNumber} />

      <main>
        {/* 1. CINEMATIC HERO WITH 9:16 VERTICAL 3D SOCIAL ANIMATION */}
        <section
          id="home"
          className="relative overflow-hidden pb-14 pt-8 sm:pt-12 lg:py-10 xl:py-12"
        >
          {/* Ambient Background Glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/4 h-[460px] w-[460px] rounded-full blur-[130px] opacity-25"
            style={{ backgroundColor: settings.accentPrimary }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-1/4 h-[380px] w-[380px] rounded-full blur-[130px] opacity-20"
            style={{ backgroundColor: settings.accentSecondary }}
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_350px] xl:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
              {/* Left Brand Hero Copy */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center gap-4">
                  <BrandLogo logoUrl={settings.logoUrl} size="lg" />
                  <div className="flex flex-col leading-none">
                    <p className="font-display text-xl font-bold tracking-[0.22em] text-white uppercase">
                      {/^raj\s+/i.test(settings.businessName) ? 'RAJ' : settings.businessName}
                    </p>
                    <p className="mt-1 text-xs font-semibold tracking-[0.16em] text-zinc-200 uppercase">
                      {/^raj\s+/i.test(settings.businessName)
                        ? settings.businessName.replace(/^raj\s+/i, '')
                        : 'Social Media Marketing'}
                    </p>
                    <p className="mt-1.5 text-xs text-zinc-400">
                      Kalpataru Nagar · Nashik, Maharashtra
                    </p>
                  </div>
                </div>

                <h1 className="mt-8 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl [text-wrap:balance]">
                  {settings.heroHeadline}
                </h1>

                <p className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-300 sm:text-xl">
                  {settings.heroSubheadline}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#services"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/10 whitespace-nowrap shrink-0"
                  >
                    <span>Explore Our Services</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>

                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsappNumber,
                      "Hello RAJ Social Media Marketing, I'm ready to grow my business digitally."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_28px_rgba(139,92,246,0.4)] transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>Let&apos;s Grow Your Business</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>

                <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-xs text-zinc-400">
                  <span>Social Media Strategy</span>
                  <span aria-hidden="true">·</span>
                  <span>Reels &amp; Performance Ads</span>
                  <span aria-hidden="true">·</span>
                  <span>Local SEO &amp; Google Maps</span>
                  <span aria-hidden="true">·</span>
                  <span>Custom Websites</span>
                </div>
              </motion.div>

              {/* Right 9:16 Vertical 3D Social Media Animation */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              >
                <VerticalReelsHero logoUrl={settings.logoUrl} />
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. ABOUT RAJ & FOUNDER SECTION */}
        <section
          id="about"
          className="relative border-t border-white/10 bg-[#09090d] py-20 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold tracking-[0.22em] text-sky-400 uppercase">
                  About RAJ Agency
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  {settings.aboutHeadline}
                </h2>
                <p className="mt-5 text-base leading-relaxed text-zinc-300">
                  {settings.aboutDescription}
                </p>

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-[#101116] p-5">
                    <p className="font-display text-base font-semibold text-white">
                      Nashik Roots, Global Standards
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      Combining deep knowledge of Maharashtra markets with international creative and performance design craft.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#101116] p-5">
                    <p className="font-display text-base font-semibold text-white">
                      Strategy Before Execution
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      Every visual, Reel, ad creative, and website is aligned to drive qualified enquiries and customer recall.
                    </p>
                  </div>
                </div>
              </div>

              {/* Founder Introduction Card with Editable Photo Slot */}
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101116]">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#131420] via-[#0c0d14] to-[#070709] flex flex-col items-center justify-center p-6 text-center">
                    {settings.founderPhotoUrl ? (
                      <img
                        src={settings.founderPhotoUrl}
                        alt={`${settings.founderName} — ${settings.founderRole}`}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-black/70 text-violet-300 shadow-[0_0_32px_rgba(139,92,246,0.25)]">
                          <UserCheck className="h-8 w-8" />
                        </div>
                        <p className="mt-4 font-display text-sm font-semibold text-white">
                          Founder Portrait Slot
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                          Editable from the secure Owner Portal
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-medium text-violet-400">
                      {settings.founderRole}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold text-white">
                      {settings.founderName}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                      {settings.founderBio}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. OUR SERVICES (12 CARDS) */}
        <ServicesSection services={content.services} whatsappNumber={settings.whatsappNumber} />

        {/* 4. DEDICATED WEBSITE DEVELOPMENT SHOWCASE */}
        <WebsiteDevShowcase whatsappNumber={settings.whatsappNumber} />

        {/* 5. OUR GROWTH PLANS (NO FIXED PRICES) */}
        <GrowthPlansSection plans={content.growthPlans} whatsappNumber={settings.whatsappNumber} />

        {/* 6. WHY CHOOSE RAJ? */}
        <section className="relative border-t border-white/10 bg-[#09090d] py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.22em] text-sky-400 uppercase">
                The Agency Difference
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Why Choose RAJ?
              </h2>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_CHOOSE_RAJ.map((pillar, idx) => {
                const Icon = WHY_ICONS[pillar.iconName];
                return (
                  <motion.div
                    key={pillar.step}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: idx * 0.04 }}
                    className="rounded-2xl border border-white/10 bg-[#101116] p-6"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="h-5 w-5 text-violet-400" />
                      <span className="font-mono text-lg font-semibold text-zinc-500 tabular-nums">
                        {pillar.step}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-base font-semibold text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                      {pillar.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. SOCIAL MEDIA CREATIVE GALLERY (SEPARATE SECTION - 20+ ITEMS, 16 CATEGORIES) */}
        <CreativeGallerySection
          headline={settings.creativeHeadline}
          subheading={settings.creativeSubheadline}
          creatives={content.creatives}
          whatsappNumber={settings.whatsappNumber}
          onOpenLightbox={openLightbox}
        />

        {/* 8. CLIENT PORTFOLIO SECTION */}
        <PortfolioSection portfolio={content.portfolio} onOpenLightbox={openLightbox} />

        {/* 9. OUR OFFICE & WORKSPACE (5 REAL UPLOADED PHOTOS) */}
        <OfficeGallerySection
          headline={settings.officeHeadline}
          description={settings.officeDescription}
          officePhotos={content.officePhotos}
          googleMapsUrl={settings.googleMapsUrl}
          address={settings.address}
          onOpenLightbox={openLightbox}
        />

        {/* 10. INDUSTRIES WE SERVE */}
        <section className="relative border-t border-white/10 bg-[#09090d] py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.22em] text-violet-400 uppercase">
                Sector Expertise
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Industries We Serve
              </h2>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {INDUSTRIES_LIST.map((industry) => {
                const Icon = INDUSTRY_ICONS[industry.iconName];
                return (
                  <div
                    key={industry.name}
                    className="flex items-start gap-4 rounded-2xl border border-white/10 bg-[#101116] p-6 transition-colors hover:border-sky-400/40"
                  >
                    <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-sky-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold text-white">
                        {industry.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                        {industry.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 11. CLIENT TESTIMONIALS & GOOGLE REVIEWS */}
        <section className="relative border-t border-white/10 bg-[#070709] py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.22em] text-sky-400 uppercase">
                  Client Feedback
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Client Testimonials
                </h2>
              </div>

              <a
                href={sanitizeExternalUrl(settings.googleBusinessUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 px-5 py-3 text-xs font-bold tracking-wider text-amber-200 uppercase transition-colors hover:bg-amber-500/20 whitespace-nowrap shrink-0 self-start sm:self-end"
              >
                <Star className="h-4 w-4 text-amber-400" />
                <span>VIEW OUR GOOGLE REVIEWS</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {content.testimonials.map((t) => (
                <article
                  key={t.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#101116] p-6"
                >
                  <div>
                    <p className="text-[11px] font-medium text-zinc-400">
                      {t.isSamplePlaceholder
                        ? 'Sample Review Placeholder · Editable in Owner Portal'
                        : 'Verified Client Review'}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-zinc-200">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 border-t border-white/10 pt-4">
                    <p className="font-display text-sm font-semibold text-white">
                      {t.clientName}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {t.businessName} · {t.role}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 12. CONTACT & ENQUIRY SECTION */}
        <ContactSection settings={settings} services={content.services} />
      </main>

      <Footer settings={settings} onOpenOwnerPortal={() => navigateAdmin(true)} />

      {/* Floating WhatsApp Quick Enquiry Button */}
      <a
        href={buildWhatsAppUrl(
          settings.whatsappNumber,
          'Hello RAJ Social Media Marketing, I would like to enquire about your digital marketing services.'
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with RAJ Social Media Marketing"
        className="fixed bottom-5 right-5 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_8px_28px_rgba(16,185,129,0.45)] transition-transform duration-150 hover:scale-105"
      >
        <WhatsAppIcon className="h-6 w-6" />
      </a>

      {/* Shared Image & Video Lightbox */}
      <LightboxModal
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(nextIdx) => setLightboxIndex(nextIdx)}
      />
    </div>
  );
}
