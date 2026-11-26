import { Expand, MapPin, ArrowUpRight } from 'lucide-react';
import type { OfficePhotoItem } from '../types/agency';
import { sanitizeExternalUrl } from '../utils/agency';
import type { LightboxItem } from './LightboxModal';

interface OfficeGallerySectionProps {
  headline: string;
  description: string;
  officePhotos: OfficePhotoItem[];
  googleMapsUrl: string;
  address: string;
  onOpenLightbox: (items: LightboxItem[], index: number) => void;
}

export function OfficeGallerySection({
  headline,
  description,
  officePhotos,
  googleMapsUrl,
  address,
  onOpenLightbox,
}: OfficeGallerySectionProps) {
  const lightboxItems: LightboxItem[] = officePhotos.map((photo) => ({
    title: photo.title,
    category: 'RAJ Nashik Studio',
    description: photo.subtitle,
    mediaUrl: photo.imageUrl,
    mediaType: 'image',
  }));

  return (
    <section
      id="office"
      className="relative border-t border-white/10 bg-[#070709] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-violet-400 uppercase">
              Our Office &amp; Workspace · Nashik
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              {headline}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              {description}
            </p>
          </div>

          <a
            href={sanitizeExternalUrl(googleMapsUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:border-violet-400 hover:bg-violet-600/20 whitespace-nowrap shrink-0 self-start lg:self-end"
          >
            <MapPin className="h-4 w-4 text-sky-400" />
            <span>VISIT OUR OFFICE – NASHIK</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        {/* Architectural Bento Grid for the 5 Real Uploaded Office Photos */}
        <div className="mt-12 grid gap-5 md:grid-cols-12">
          {officePhotos.map((photo, index) => {
            const spanClass =
              index === 0
                ? 'md:col-span-7 aspect-[16/10] md:aspect-auto md:h-[340px] lg:h-[380px]'
                : index === 1
                ? 'md:col-span-5 aspect-[16/10] md:aspect-auto md:h-[340px] lg:h-[380px]'
                : 'md:col-span-4 aspect-[4/3] md:aspect-auto md:h-[250px] lg:h-[280px]';

            return (
              <div
                key={photo.id}
                className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#101116] ${spanClass}`}
              >
                <button
                  type="button"
                  onClick={() => onOpenLightbox(lightboxItems, index)}
                  aria-label={`Expand office photo: ${photo.title}`}
                  className="relative h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                >
                  <img
                    src={photo.imageUrl}
                    alt={`${photo.title} — ${photo.subtitle}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                  <div className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-sm transition-transform duration-200 group-hover:scale-110">
                    <Expand className="h-4 w-4" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-display text-base font-semibold text-white">
                      {photo.title}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-300">
                      {photo.subtitle}
                    </p>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-xs text-zinc-400">
          Studio Address: {address}
        </p>
      </div>
    </section>
  );
}
