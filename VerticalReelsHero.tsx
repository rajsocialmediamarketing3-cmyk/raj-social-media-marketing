import { useEffect, useRef } from 'react';
import { BrandLogo } from './BrandLogo';

interface VerticalReelsHeroProps {
  logoUrl: string;
}

interface PlatformNode {
  id: string;
  label: string;
  accent: string;
  phase: number;
  orbitRadiusX: number;
  orbitRadiusY: number;
  speed: number;
  zSpeed: number;
  rotSpeedX: number;
  rotSpeedY: number;
  renderSvg: () => React.ReactNode;
}

const PLATFORMS: PlatformNode[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    accent: 'from-pink-500/80 via-fuchsia-500/70 to-amber-400/70',
    phase: 0,
    orbitRadiusX: 98,
    orbitRadiusY: 165,
    speed: 0.72,
    zSpeed: 0.9,
    rotSpeedX: 0.5,
    rotSpeedY: 0.85,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.9" className="h-7 w-7">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1.1" fill="white" stroke="none" />
      </svg>
    ),
  },
  {
    id: 'facebook',
    label: 'Facebook',
    accent: 'from-blue-600/85 to-sky-400/70',
    phase: 0.63,
    orbitRadiusX: 110,
    orbitRadiusY: 145,
    speed: 0.64,
    zSpeed: 0.78,
    rotSpeedX: -0.45,
    rotSpeedY: 0.7,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="white" className="h-7 w-7">
        <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.7v3h2.5V21h3.3z" />
      </svg>
    ),
  },
  {
    id: 'youtube',
    label: 'YouTube',
    accent: 'from-red-600/85 to-rose-400/70',
    phase: 1.26,
    orbitRadiusX: 92,
    orbitRadiusY: 175,
    speed: 0.8,
    zSpeed: 1.05,
    rotSpeedX: 0.4,
    rotSpeedY: -0.75,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="white" className="h-7 w-7">
        <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
      </svg>
    ),
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    accent: 'from-emerald-500/85 to-teal-400/70',
    phase: 1.89,
    orbitRadiusX: 105,
    orbitRadiusY: 155,
    speed: 0.68,
    zSpeed: 0.84,
    rotSpeedX: 0.55,
    rotSpeedY: 0.6,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="white" className="h-7 w-7">
        <path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.3 21.8l5-1.3A9.8 9.8 0 1 0 12 2.2zm5.6 13.8c-.2.7-1.3 1.3-1.9 1.4-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.8-.7-3.1-1.3-5.1-4.5-5.3-4.7-.1-.2-1.3-1.7-1.3-3.2s.8-2.3 1.1-2.6c.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.5.2.6.8 2.1.9 2.2.1.2.1.3 0 .5-.1.2-.2.3-.3.5-.2.2-.3.4-.5.5-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.7.3.1.5.1.7-.1.2-.2.8-1 1.1-1.3.2-.3.5-.3.8-.2.3.1 2 .9 2.3 1.1.3.2.6.2.7.4.1.2.1.9-.1 1.6z" />
      </svg>
    ),
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    accent: 'from-sky-600/85 to-blue-400/70',
    phase: 2.52,
    orbitRadiusX: 88,
    orbitRadiusY: 185,
    speed: 0.75,
    zSpeed: 0.96,
    rotSpeedX: -0.5,
    rotSpeedY: -0.7,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="white" className="h-7 w-7">
        <path d="M6.5 8.5a2 2 0 1 1 0-4 2 2 0 0 1 0 4zM4.8 10.2h3.4V20H4.8v-9.8zm5.5 0h3.2v1.3h.1c.5-.9 1.6-1.6 3.2-1.6 3.4 0 4 2.2 4 5.1V20h-3.4v-4.4c0-1.1 0-2.4-1.5-2.4s-1.7 1.2-1.7 2.3V20h-3.4v-9.8z" />
      </svg>
    ),
  },
  {
    id: 'pinterest',
    label: 'Pinterest',
    accent: 'from-rose-600/85 to-red-400/70',
    phase: 3.15,
    orbitRadiusX: 112,
    orbitRadiusY: 140,
    speed: 0.62,
    zSpeed: 0.88,
    rotSpeedX: 0.48,
    rotSpeedY: 0.9,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="white" className="h-7 w-7">
        <path d="M12.2 2.5C6.8 2.5 4 6.1 4 9.9c0 1.8 1 4 2.6 4.7.3.1.4 0 .5-.3l.4-1.5c.1-.3 0-.4-.2-.6-.6-.7-.9-1.7-.9-2.8 0-2.7 2-5.2 5.4-5.2 2.9 0 5 1.8 5 4.8 0 3.3-1.7 5.6-3.9 5.6-1.2 0-2.1-1-1.8-2.2.3-1.4 1-2.9 1-4 0-.9-.5-1.7-1.5-1.7-1.2 0-2.2 1.2-2.2 2.9 0 1 .4 1.8.4 1.8l-1.4 5.9c-.4 1.6-.1 3.6 0 3.8 0 .1.2.2.3.1.1-.1 1.6-2 2.1-3.8l.8-3.1c.4.8 1.6 1.5 2.9 1.5 3.8 0 6.5-3.4 6.5-7.9 0-4.1-3.5-7.2-7.8-7.2z" />
      </svg>
    ),
  },
  {
    id: 'google',
    label: 'Google',
    accent: 'from-blue-500/80 via-emerald-400/70 to-amber-400/70',
    phase: 3.78,
    orbitRadiusX: 96,
    orbitRadiusY: 160,
    speed: 0.77,
    zSpeed: 0.92,
    rotSpeedX: -0.4,
    rotSpeedY: 0.8,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="white" className="h-7 w-7">
        <path d="M21.35 11.1h-9.17v2.73h5.27c-.23 1.24-1.41 3.63-5.27 3.63a5.46 5.46 0 1 1 0-10.92c1.56 0 2.61.66 3.21 1.24l2.19-2.1A8.48 8.48 0 0 0 12.18 3.5a8.5 8.5 0 1 0 0 17c4.91 0 8.17-3.45 8.17-8.31 0-.56-.06-.99-.15-1.42z" />
      </svg>
    ),
  },
  {
    id: 'x',
    label: 'X',
    accent: 'from-zinc-700/90 to-zinc-500/80',
    phase: 4.41,
    orbitRadiusX: 102,
    orbitRadiusY: 170,
    speed: 0.7,
    zSpeed: 1.0,
    rotSpeedX: 0.6,
    rotSpeedY: -0.65,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="white" className="h-6 w-6">
        <path d="M18.24 3H21l-6.02 6.88L22 21h-5.5l-4.3-5.63L7.28 21H4.5l6.44-7.36L4 3h5.64l3.89 5.14L18.24 3zm-.97 16.3h1.53L8.82 4.61H7.18L17.27 19.3z" />
      </svg>
    ),
  },
  {
    id: 'meta',
    label: 'Meta',
    accent: 'from-violet-600/85 to-blue-500/80',
    phase: 5.04,
    orbitRadiusX: 90,
    orbitRadiusY: 150,
    speed: 0.66,
    zSpeed: 0.86,
    rotSpeedX: -0.52,
    rotSpeedY: 0.74,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="h-7 w-7">
        <path d="M4.2 15.8c-1.4-2.2-.8-6.4 1.6-8.4 2.1-1.8 4.4.1 6.2 3.4 1.8-3.3 4.1-5.2 6.2-3.4 2.4 2 3 6.2 1.6 8.4-1.3 2-3.9 2.4-5.7-.3L12 12.2l-2.1 3.3c-1.8 2.7-4.4 2.3-5.7.3z" />
      </svg>
    ),
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    accent: 'from-cyan-400/80 via-slate-900/90 to-pink-500/80',
    phase: 5.67,
    orbitRadiusX: 108,
    orbitRadiusY: 180,
    speed: 0.74,
    zSpeed: 0.94,
    rotSpeedX: 0.44,
    rotSpeedY: -0.82,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="white" className="h-7 w-7">
        <path d="M16.6 5.8A4.8 4.8 0 0 0 19.8 7v3a7.7 7.7 0 0 1-3.2-.9v5.3a5.6 5.6 0 1 1-4.8-5.5v3.1a2.5 2.5 0 1 0 1.8 2.4V3h3a4.8 4.8 0 0 0 0 2.8z" />
      </svg>
    ),
  },
];

interface Particle {
  x: number;
  y: number;
  z: number;
  speedZ: number;
  hue: string;
  size: number;
}

export function VerticalReelsHero({ logoUrl }: VerticalReelsHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodeRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 360;
    let height = 640;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(240, rect.width);
      height = Math.max(420, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const particles: Particle[] = Array.from({ length: 56 }, (_, i) => ({
      x: (Math.random() - 0.5) * 560,
      y: (Math.random() - 0.5) * 920,
      z: Math.random() * 600 + 80,
      speedZ: 1.4 + (i % 5) * 0.45,
      hue: i % 2 === 0 ? 'rgba(139, 92, 246, 0.78)' : 'rgba(56, 189, 248, 0.78)',
      size: 1.4 + (i % 3) * 0.8,
    }));

    const updatePositions = (timeSec: number) => {
      const cx = width / 2;
      const cy = height / 2;
      const focal = 420;

      // Clear & draw deep radial nebula + flying light streaks
      ctx.clearRect(0, 0, width, height);

      const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, width * 0.9);
      glow.addColorStop(0, 'rgba(139, 92, 246, 0.28)');
      glow.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
      glow.addColorStop(1, 'rgba(7, 7, 9, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Update star/light trail particles flying toward camera
      for (const p of particles) {
        if (!reducedMotion) {
          p.z -= p.speedZ;
          if (p.z <= 20) {
            p.z = 680;
            p.x = (Math.random() - 0.5) * Math.max(520, width * 1.45);
            p.y = (Math.random() - 0.5) * Math.max(880, height * 1.45);
          }
        }
        const scale = focal / (focal + p.z);
        const sx = cx + p.x * scale;
        const sy = cy + p.y * scale;
        const prevScale = focal / (focal + p.z + 24);
        const px = cx + p.x * prevScale;
        const py = cy + p.y * prevScale;

        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = p.hue;
        ctx.lineWidth = p.size * scale * 1.4;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Draw tall vertical glowing orbital ribbon rings
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(timeSec * 0.22) * 0.14);
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.24)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(0, 0, width * 0.36, height * 0.44, 0.16, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 0, width * 0.41, height * 0.40, -0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Update 10 3D floating social media logos sweeping vertically across the tall frame
      const scaleX = width / 310;
      const scaleY = height / 455;
      PLATFORMS.forEach((node, index) => {
        const el = nodeRefs.current[index];
        if (!el) return;

        const t = timeSec * node.speed + node.phase;
        const zWave = Math.sin(timeSec * node.zSpeed + node.phase * 1.7);
        const z = zWave * 190 + 180; // moves toward and away from camera
        const perspectiveScale = focal / (focal + z);

        // Tall vertical 3D elliptical orbit around the center RAJ logo
        const x = Math.cos(t) * node.orbitRadiusX * scaleX;
        const y = (Math.sin(t) * node.orbitRadiusY + Math.sin(t * 2) * 20) * scaleY;

        const rotX = Math.sin(timeSec * node.rotSpeedX + node.phase) * 20;
        const rotY = Math.cos(timeSec * node.rotSpeedY + node.phase) * 24;
        const rotZ = Math.sin(timeSec * 0.4 + node.phase) * 12;

        const finalScale = Math.max(0.58, Math.min(1.3, perspectiveScale * 1.18));
        const opacity = Math.max(0.55, Math.min(1, 1.14 - z / 520));
        const zIdx = Math.round(500 - z);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(600px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${finalScale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(2);
        el.style.zIndex = String(zIdx);
      });
    };

    let rafId = 0;
    const startTime = performance.now();

    if (reducedMotion) {
      updatePositions(1.2);
    } else {
      const loop = (now: number) => {
        const elapsed = (now - startTime) / 1000;
        updatePositions(elapsed);
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="hero-reels-stage"
      aria-label="Animated 3D showcase of social media platforms orbiting RAJ Social Media Marketing"
      className="relative isolate -mx-4 w-[calc(100%+2rem)] sm:-mx-6 sm:w-[calc(100%+3rem)] lg:mx-0 lg:ml-auto lg:w-full lg:max-w-[380px] aspect-[9/18] overflow-hidden rounded-none lg:rounded-[2rem] border-y border-x-0 lg:border border-white/15 bg-[#09090f] shadow-[0_0_80px_rgba(139,92,246,0.25)]"
    >
      {/* 60fps Light Trails & Particle Depth Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Subtle Ambient Edge Vignettes */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#070709]/55 to-transparent z-20" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#070709]/55 to-transparent z-20" />

      {/* Center Core Brand Anchor */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
        <div className="relative flex items-center justify-center">
          <div className="absolute -inset-8 rounded-full bg-gradient-to-tr from-violet-600/35 to-sky-400/25 blur-2xl" />
          <BrandLogo logoUrl={logoUrl} size="lg" className="border-white/90" />
        </div>
      </div>

      {/* 10 Flying 3D Social Media Logos */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        {PLATFORMS.map((platform, idx) => (
          <div
            key={platform.id}
            ref={(el) => {
              nodeRefs.current[idx] = el;
            }}
            title={platform.label}
            className="absolute will-change-transform"
          >
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${platform.accent} border border-white/25 shadow-[0_12px_32px_rgba(0,0,0,0.65),0_0_22px_rgba(139,92,246,0.3)] backdrop-blur-md`}
            >
              {platform.renderSvg()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
