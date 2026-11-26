import { Lock } from 'lucide-react';
import type { SiteSettings } from '../types/agency';
import { buildWhatsAppUrl, sanitizeExternalUrl } from '../utils/agency';
import { BrandLogo } from './BrandLogo';
import { FacebookIcon, GoogleIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon } from './SocialIcons';

interface FooterProps {
  settings: SiteSettings;
  onOpenOwnerPortal: () => void;
}

export function Footer({ settings, onOpenOwnerPortal }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-black py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3.5">
              <BrandLogo logoUrl={settings.logoUrl} size="md" />
              <div className="flex flex-col leading-none">
                <p className="font-display text-lg font-bold tracking-[0.2em] text-white uppercase">
                  {/^raj\s+/i.test(settings.businessName) ? 'RAJ' : settings.businessName}
                </p>
                <p className="mt-1 text-[11px] font-semibold tracking-[0.16em] text-zinc-200 uppercase">
                  {/^raj\s+/i.test(settings.businessName)
                    ? settings.businessName.replace(/^raj\s+/i, '')
                    : 'Social Media Marketing'}
                </p>
                <p className="mt-1.5 text-xs text-violet-300">
                  {settings.tagline}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
              {settings.address}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a
                href={sanitizeExternalUrl(settings.instagramUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-zinc-300 transition-colors hover:border-pink-400 hover:text-pink-400"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href={sanitizeExternalUrl(settings.facebookUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-zinc-300 transition-colors hover:border-blue-400 hover:text-blue-400"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a
                href={sanitizeExternalUrl(settings.linkedinUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-zinc-300 transition-colors hover:border-sky-400 hover:text-sky-400"
              >
                <LinkedInIcon className="h-4 w-4" />
              </a>
              <a
                href={sanitizeExternalUrl(settings.googleBusinessUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Google Business Profile"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-zinc-300 transition-colors hover:border-amber-400 hover:text-amber-400"
              >
                <GoogleIcon className="h-4 w-4" />
              </a>
              <a
                href={buildWhatsAppUrl(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-zinc-300 transition-colors hover:border-emerald-400 hover:text-emerald-400"
              >
                <WhatsAppIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              Quick Navigation
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm text-zinc-300">
              <li><a href="#home" className="hover:text-white">Home</a></li>
              <li><a href="#about" className="hover:text-white">About Us</a></li>
              <li><a href="#services" className="hover:text-white">Services</a></li>
              <li><a href="#web-development" className="hover:text-white">Web Development</a></li>
              <li><a href="#packages" className="hover:text-white">Growth Plans</a></li>
              <li><a href="#creatives" className="hover:text-white">Creative Gallery</a></li>
              <li><a href="#portfolio" className="hover:text-white">Portfolio</a></li>
              <li><a href="#office" className="hover:text-white">Our Office</a></li>
              <li><a href="#contact" className="hover:text-white">Contact</a></li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              Direct Contact
            </p>
            <p className="mt-4 text-sm text-zinc-300">
              Founder: {settings.founderName}
            </p>
            <a
              href={buildWhatsAppUrl(settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 font-mono text-sm text-emerald-400 hover:text-emerald-300"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>{settings.whatsappNumber}</span>
            </a>
            <div className="mt-6">
              <button
                type="button"
                onClick={onOpenOwnerPortal}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-400 transition-colors hover:border-white/25 hover:text-white"
              >
                <Lock className="h-3 w-3" />
                <span>Owner Portal</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© 2026 RAJ Social Media Marketing. All Rights Reserved.</p>
          <p>Kalpataru Nagar, Nashik, Maharashtra, India</p>
        </div>
      </div>
    </footer>
  );
}
