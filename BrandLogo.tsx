import { useState } from 'react';

interface BrandLogoProps {
  logoUrl: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-10 w-10',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
  xl: 'h-24 w-24',
};

export function BrandLogo({ logoUrl, size = 'md', className = '' }: BrandLogoProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-black border border-white/80 shadow-[0_0_24px_rgba(255,255,255,0.16)] flex items-center justify-center ${SIZE_CLASSES[size]} ${className}`}
    >
      {!imgError && logoUrl ? (
        <img
          src={logoUrl}
          alt="RAJ Social Media Marketing official logo"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover object-center select-none"
        />
      ) : (
        <span className="font-display font-semibold tracking-[0.2em] text-white text-sm select-none">
          RAJ
        </span>
      )}
    </div>
  );
}
