import { useState } from 'react';
import { Monitor, Smartphone, ArrowUpRight, Globe, ShoppingBag, Layout, Briefcase, Utensils, Gem, Stethoscope, RefreshCw, ShieldCheck } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/agency';
import { WhatsAppIcon } from './SocialIcons';

interface WebsiteDevShowcaseProps {
  whatsappNumber: string;
}

const WEB_CAPABILITIES = [
  { label: 'Business Website Development', icon: Briefcase },
  { label: 'E-commerce Website Development', icon: ShoppingBag },
  { label: 'Landing Page Development', icon: Layout },
  { label: 'Portfolio Website Development', icon: Globe },
  { label: 'Restaurant & Hotel Websites', icon: Utensils },
  { label: 'Jewellery Shopping Websites', icon: Gem },
  { label: 'Clinic & Hospital Websites', icon: Stethoscope },
  { label: 'Responsive Mobile Website Design', icon: Smartphone },
  { label: 'Website Redesign', icon: RefreshCw },
  { label: 'Website Maintenance', icon: ShieldCheck },
];

export function WebsiteDevShowcase({ whatsappNumber }: WebsiteDevShowcaseProps) {
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [activeShowcase, setActiveShowcase] = useState<'jewellery' | 'clinic' | 'hospitality'>('jewellery');

  const previewData = {
    jewellery: {
      brand: 'Araya Fine Jewels',
      sector: 'Jewellery Shopping Experience',
      headline: 'Heirloom Gold & Certified Solitaires',
      cta: 'Explore Collection',
      accent: 'from-amber-400/20 via-amber-500/5 to-transparent',
      pill: 'Bridal · Solitaires · Book Showroom Visit',
    },
    clinic: {
      brand: 'Zenith Dental Studio',
      sector: 'Clinic & Hospital Portal',
      headline: 'Precision Care. Instant Online Appointments.',
      cta: 'Book Consultation',
      accent: 'from-sky-400/20 via-blue-500/5 to-transparent',
      pill: 'Specialists · Diagnostics · WhatsApp Triage',
    },
    hospitality: {
      brand: 'The Arti’s Kitchen & Stay',
      sector: 'Restaurant & Hotel Website',
      headline: 'Artisan Dining & Direct Table Reservations',
      cta: 'Reserve a Table',
      accent: 'from-violet-400/20 via-fuchsia-500/5 to-transparent',
      pill: 'Curated Menu · Private Events · Direct Booking',
    },
  }[activeShowcase];

  return (
    <section
      id="web-development"
      className="relative border-t border-white/10 bg-[#09090d] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Narrative & 10 Capabilities */}
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.22em] text-sky-400 uppercase">
              Dedicated Digital Engineering
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              Custom Website Development Built to Convert Traffic Into Revenue.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              Social media brings attention. Your website turns that attention into trust, bookings, and sales. We design fast, mobile-first, SEO-structured websites customized for Nashik and national brands.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {WEB_CAPABILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#101116] px-4 py-3 text-sm text-zinc-200 transition-colors hover:border-violet-500/40"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-violet-400" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={buildWhatsAppUrl(
                  whatsappNumber,
                  'Hello RAJ Social Media Marketing, I would like to discuss a custom Website Development project.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_28px_rgba(56,189,248,0.3)] transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Discuss Your Website Project</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <span className="text-xs text-zinc-400">
                Custom quotes tailored to project scope
              </span>
            </div>
          </div>

          {/* Right Interactive Responsive Device Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-white/10 bg-[#101116] p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-1 rounded-lg bg-black/50 p-1">
                  <button
                    type="button"
                    onClick={() => setActiveShowcase('jewellery')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activeShowcase === 'jewellery'
                        ? 'bg-violet-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Jewellery
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveShowcase('clinic')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activeShowcase === 'clinic'
                        ? 'bg-violet-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Clinic
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveShowcase('hospitality')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activeShowcase === 'hospitality'
                        ? 'bg-violet-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Restaurant
                  </button>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-black/50 p-1">
                  <button
                    type="button"
                    onClick={() => setViewportMode('desktop')}
                    aria-label="Preview desktop layout"
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      viewportMode === 'desktop'
                        ? 'bg-white text-black'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewportMode('mobile')}
                    aria-label="Preview mobile layout"
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      viewportMode === 'mobile'
                        ? 'bg-white text-black'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>Mobile</span>
                  </button>
                </div>
              </div>

              <div className="mt-6 flex min-h-[340px] items-center justify-center">
                <div
                  className={`relative overflow-hidden rounded-xl border border-white/15 bg-[#070709] transition-all duration-300 ${
                    viewportMode === 'desktop' ? 'w-full' : 'w-[250px] mx-auto rounded-[1.75rem]'
                  }`}
                >
                  {/* Simulated Browser Top Bar */}
                  <div className="flex items-center justify-between border-b border-white/10 bg-[#0d0e14] px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-zinc-600" />
                      <span className="h-2 w-2 rounded-full bg-zinc-600" />
                      <span className="h-2 w-2 rounded-full bg-zinc-600" />
                    </div>
                    <span className="font-mono text-[10px] text-zinc-400 truncate max-w-[160px]">
                      {previewData.brand.toLowerCase().replace(/[^a-z]/g, '')}.in
                    </span>
                    <span className="text-[10px] text-sky-400">HTTPS</span>
                  </div>

                  {/* Mockup Canvas */}
                  <div className={`relative bg-gradient-to-br ${previewData.accent} p-6 sm:p-8`}>
                    <p className="text-[11px] font-medium tracking-[0.18em] text-zinc-400 uppercase">
                      {previewData.sector}
                    </p>
                    <h3 className="mt-2 font-display text-xl sm:text-2xl font-bold text-white [text-wrap:balance]">
                      {previewData.headline}
                    </h3>
                    <p className="mt-2 text-xs text-zinc-400">
                      {previewData.pill}
                    </p>

                    <div className="mt-5 flex items-center gap-3">
                      <span className="inline-flex items-center rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black">
                        {previewData.cta}
                      </span>
                      <span className="text-xs text-zinc-400">Fast Mobile UX</span>
                    </div>

                    <div
                      className={`mt-6 grid gap-3 ${
                        viewportMode === 'desktop' ? 'grid-cols-3' : 'grid-cols-1'
                      }`}
                    >
                      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-[11px] font-semibold text-white">SEO Architecture</p>
                        <p className="mt-1 text-[11px] text-zinc-400">Local Nashik search schema</p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-[11px] font-semibold text-white">WhatsApp Funnel</p>
                        <p className="mt-1 text-[11px] text-zinc-400">Direct 1-tap lead routing</p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-[11px] font-semibold text-white">Responsive Grid</p>
                        <p className="mt-1 text-[11px] text-zinc-400">Android, iOS & Desktop</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
