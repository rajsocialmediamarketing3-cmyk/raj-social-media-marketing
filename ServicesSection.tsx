import {
  Award,
  Clapperboard,
  Film,
  Globe,
  Instagram,
  MapPin,
  Megaphone,
  PenTool,
  Search,
  Share2,
  Sparkles,
  Target,
  ArrowUpRight,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ServiceItem } from '../types/agency';
import { buildWhatsAppUrl } from '../utils/agency';

interface ServicesSectionProps {
  services: ServiceItem[];
  whatsappNumber: string;
}

const ICON_MAP: Record<string, LucideIcon> = {
  Share2,
  Instagram,
  Megaphone,
  MapPin,
  PenTool,
  Clapperboard,
  Film,
  Sparkles,
  Award,
  Target,
  Search,
  Globe,
};

export function ServicesSection({ services, whatsappNumber }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="relative border-t border-white/10 bg-[#070709] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-violet-400 uppercase">
              Full-Spectrum Capabilities
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Our Services
            </h2>
          </div>
          <p className="max-w-md text-sm text-zinc-400">
            Twelve specialized creative, advertising, local search, and web engineering disciplines operating under one roof in Nashik.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {services.map((service, index) => {
            const Icon = ICON_MAP[service.iconName] || Sparkles;
            return (
              <article
                key={service.id}
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#101116] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-violet-500/50 hover:shadow-[0_12px_36px_rgba(139,92,246,0.14)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-violet-600/25 to-sky-500/15 text-violet-300 transition-colors group-hover:border-violet-400/50 group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs text-zinc-500 tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-semibold text-white">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10">
                  <a
                    href={buildWhatsAppUrl(
                      whatsappNumber,
                      `Hello RAJ Social Media Marketing, I would like to enquire about ${service.title}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 transition-colors group-hover:text-white"
                  >
                    <span>Enquire Now</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
