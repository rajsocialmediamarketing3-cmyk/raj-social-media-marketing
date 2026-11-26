import { useMemo, useState } from 'react';
import { Expand, Play } from 'lucide-react';
import { PORTFOLIO_CATEGORIES } from '../data/seedData';
import type { PortfolioItem } from '../types/agency';
import { filterByCategory } from '../utils/agency';
import type { LightboxItem } from './LightboxModal';

interface PortfolioSectionProps {
  portfolio: PortfolioItem[];
  onOpenLightbox: (items: LightboxItem[], index: number) => void;
}

export function PortfolioSection({ portfolio, onOpenLightbox }: PortfolioSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filtered = useMemo(
    () => filterByCategory(portfolio, selectedCategory),
    [portfolio, selectedCategory]
  );

  const lightboxItems: LightboxItem[] = filtered.map((item) => ({
    title: item.title,
    category: item.category,
    description: item.clientLabel,
    mediaUrl: item.mediaUrl,
    mediaType: item.mediaType,
  }));

  return (
    <section
      id="portfolio"
      className="relative border-t border-white/10 bg-[#09090d] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-sky-400 uppercase">
              Client Portfolio Showcase
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Selected Campaigns &amp; Brand Work
            </h2>
          </div>
          <p className="max-w-md text-sm text-zinc-400">
            Filter across campaign formats. Client project slots support uploaded images and videos managed directly by the agency owner.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {PORTFOLIO_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-sky-400 bg-sky-500 text-black font-semibold'
                    : 'border-white/10 bg-[#101116] text-zinc-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Portfolio Grid */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-[#101116] p-10 text-center">
            <p className="text-sm text-zinc-400">No portfolio entries in this category yet.</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((item, idx) => (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#101116] transition-colors hover:border-sky-400/50"
              >
                <button
                  type="button"
                  onClick={() => onOpenLightbox(lightboxItems, idx)}
                  aria-label={`Open portfolio project ${item.title}`}
                  className="relative aspect-[4/5] w-full overflow-hidden bg-black text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  {item.mediaType === 'video' ? (
                    <video
                      src={item.mediaUrl}
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={item.mediaUrl}
                      alt={`${item.title} — ${item.category}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/75 text-white">
                    {item.mediaType === 'video' ? (
                      <Play className="h-3.5 w-3.5" />
                    ) : (
                      <Expand className="h-3.5 w-3.5" />
                    )}
                  </div>
                </button>
                <div className="flex flex-1 flex-col p-4">
                  <div className="text-[11px] text-zinc-400">
                    <span>{item.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="text-sky-400">{item.mediaType === 'video' ? 'Video' : 'Design'}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {item.summary}
                  </p>
                  <p className="mt-auto pt-3 text-[11px] text-zinc-500">
                    {item.clientLabel}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
