import { useMemo, useState } from 'react';
import { Expand, ArrowUpRight } from 'lucide-react';
import { CREATIVE_CATEGORIES } from '../data/seedData';
import type { CreativeItem } from '../types/agency';
import { buildWhatsAppUrl, filterByCategory } from '../utils/agency';
import { WhatsAppIcon } from './SocialIcons';
import type { LightboxItem } from './LightboxModal';

interface CreativeGallerySectionProps {
  headline: string;
  subheading: string;
  creatives: CreativeItem[];
  whatsappNumber: string;
  onOpenLightbox: (items: LightboxItem[], index: number) => void;
}

export function CreativeGallerySection({
  headline,
  subheading,
  creatives,
  whatsappNumber,
  onOpenLightbox,
}: CreativeGallerySectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showAllCategories, setShowAllCategories] = useState(false);

  const filtered = useMemo(
    () => filterByCategory(creatives, selectedCategory),
    [creatives, selectedCategory]
  );

  const visibleCategories = showAllCategories
    ? CREATIVE_CATEGORIES
    : CREATIVE_CATEGORIES.slice(0, 9);

  const lightboxItems: LightboxItem[] = filtered.map((c) => ({
    title: c.title,
    category: c.category,
    description: c.caption,
    mediaUrl: c.imageUrl,
    mediaType: 'image',
  }));

  return (
    <section
      id="creatives"
      className="relative border-t border-white/10 bg-[#070709] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.22em] text-violet-400 uppercase">
            Social Media Creative Gallery
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
            {headline}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-400">
            {subheading}
          </p>
        </div>

        {/* 16 Category Filter Controls */}
        <div className="mt-8 flex flex-wrap items-center gap-2">
          {visibleCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-violet-500 bg-violet-600 text-white shadow-[0_0_16px_rgba(139,92,246,0.35)]'
                    : 'border-white/10 bg-[#101116] text-zinc-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setShowAllCategories((prev) => !prev)}
            className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300 transition-colors hover:bg-sky-500/20 whitespace-nowrap shrink-0"
          >
            {showAllCategories ? 'Show Fewer Categories' : `All ${CREATIVE_CATEGORIES.length - 1} Categories`}
          </button>
        </div>

        {/* Masonry Creative Grid */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-[#101116] p-10 text-center">
            <p className="text-sm text-zinc-300">
              No creatives are currently assigned to "{selectedCategory}".
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="mt-4 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black"
            >
              View All Designs
            </button>
          </div>
        ) : (
          <div className="mt-10 columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
            {filtered.map((item, idx) => (
              <div
                key={item.id}
                className="mb-5 break-inside-avoid overflow-hidden rounded-2xl border border-white/10 bg-[#101116] transition-all duration-300 hover:border-violet-500/50 hover:shadow-[0_0_28px_rgba(139,92,246,0.2)]"
              >
                <button
                  type="button"
                  onClick={() => onOpenLightbox(lightboxItems, idx)}
                  aria-label={`Inspect creative ${item.title}`}
                  className="group relative block w-full overflow-hidden bg-black text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                >
                  <img
                    src={item.imageUrl}
                    alt={`${item.title} — ${item.category}`}
                    referrerPolicy="no-referrer"
                    className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/70 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <Expand className="h-3.5 w-3.5" />
                  </div>
                </button>
                <div className="p-4">
                  <p className="text-[11px] font-medium text-sky-400">
                    {item.category}
                  </p>
                  <h3 className="mt-1 font-display text-sm font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {item.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Gallery Conversion CTA */}
        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl border border-violet-500/30 bg-gradient-to-r from-violet-950/40 via-[#101116] to-sky-950/30 p-8 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
              WANT DESIGNS LIKE THESE FOR YOUR BRAND?
            </h3>
            <p className="mt-1.5 text-sm text-zinc-300">
              Share your business goals on WhatsApp and get a tailored creative roadmap from our Nashik design team.
            </p>
          </div>
          <a
            href={buildWhatsAppUrl(
              whatsappNumber,
              'Hello RAJ Social Media Marketing, I saw your Creative Gallery and want a free consultation for my brand designs.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-6 py-3.5 text-xs font-bold tracking-wider text-white uppercase shadow-[0_0_24px_rgba(139,92,246,0.4)] transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>GET A FREE CONSULTATION</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
