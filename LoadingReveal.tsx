import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BrandLogo } from './BrandLogo';

interface LoadingRevealProps {
  logoUrl: string;
  skip?: boolean;
}

export function LoadingReveal({ logoUrl, skip = false }: LoadingRevealProps) {
  const [visible, setVisible] = useState(!skip);

  useEffect(() => {
    if (skip) {
      setVisible(false);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const timer = window.setTimeout(() => setVisible(false), reduced ? 150 : 1150);
    return () => window.clearTimeout(timer);
  }, [skip]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="raj-loading-reveal"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#070709]"
          aria-hidden="true"
        >
          <div className="relative flex flex-col items-center gap-6">
            <div className="pointer-events-none absolute -inset-16 rounded-full bg-gradient-to-tr from-violet-600/25 via-sky-500/15 to-transparent blur-3xl" />
            <motion.div
              initial={{ scale: 0.82, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            >
              <BrandLogo logoUrl={logoUrl} size="xl" className="shadow-[0_0_48px_rgba(139,92,246,0.35)]" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.45 }}
              className="text-center"
            >
              <p className="font-display text-2xl sm:text-3xl font-bold tracking-[0.28em] text-white uppercase leading-none">
                RAJ
              </p>
              <p className="mt-2 text-xs sm:text-sm font-medium tracking-[0.22em] text-zinc-200 uppercase">
                Social Media Marketing
              </p>
              <p className="mt-2 text-[11px] tracking-[0.22em] text-zinc-400 uppercase">
                Nashik
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
