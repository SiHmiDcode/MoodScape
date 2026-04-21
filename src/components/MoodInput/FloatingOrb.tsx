import { motion } from 'framer-motion';
import { MoonStar, Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import type { MoodCategory } from '@/types';

interface FloatingOrbProps {
  mood: MoodCategory;
  active: boolean;
  showLoveEffect: boolean;
  showTiredMoon: boolean;
}

const colorMap: Record<MoodCategory, string> = {
  sad: '#4a90d9',
  anxious: '#7c3aed',
  angry: '#ef4444',
  happy: '#f59e0b',
  doubtful: '#0d9488',
  bored: '#60a5fa',
  neutral: '#e2e8f0',
};

export function FloatingOrb({
  mood,
  active,
  showLoveEffect,
  showTiredMoon,
}: FloatingOrbProps) {
  const petals = useMemo(
    () =>
      Array.from({ length: 16 }, (_, index) => ({
        id: index,
        x: 15 + index * 5.2,
        delay: index * 0.18,
      })),
    [],
  );

  return (
    <div className="relative mx-auto flex aspect-square w-[min(42vw,280px)] items-center justify-center md:w-[280px]">
      <motion.div
        animate={{
          scale: active ? [1, 1.08, 1] : [0.98, 1.02, 0.98],
          rotate: [0, 2.5, -2.5, 0],
        }}
        transition={{
          repeat: Infinity,
          duration: 5.8,
          ease: 'easeInOut',
        }}
        className="relative h-full w-full"
      >
        <svg viewBox="0 0 240 240" className="h-full w-full drop-shadow-[0_0_60px_rgba(255,255,255,0.16)]">
          <defs>
            <filter id="orb-noise">
              <feTurbulence baseFrequency="0.012 0.02" numOctaves={3} seed={4} result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale={12} />
              <feGaussianBlur stdDeviation={1.4} />
            </filter>
            <radialGradient id="orb-gradient" cx="50%" cy="40%" r="70%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="35%" stopColor={colorMap[mood]} stopOpacity="0.85" />
              <stop offset="100%" stopColor={colorMap[mood]} stopOpacity="0.12" />
            </radialGradient>
          </defs>
          <g filter="url(#orb-noise)">
            <circle cx="120" cy="120" r="74" fill="url(#orb-gradient)" />
            <circle cx="120" cy="120" r="96" fill={colorMap[mood]} opacity="0.12" />
          </g>
        </svg>
      </motion.div>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-white">
        <Sparkles className="h-5 w-5 text-white/75" />
        <div className="font-display text-xl italic tracking-wide text-white/90 capitalize">{mood}</div>
        <div className="text-xs uppercase tracking-[0.3em] text-white/50">live pulse</div>
      </div>

      {showLoveEffect ? (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {petals.map((petal) => (
            <motion.span
              key={petal.id}
              className="absolute top-0 h-4 w-3 rounded-[100%_100%_90%_90%] bg-gradient-to-b from-rose-200 to-rose-500 opacity-75"
              style={{ left: `${petal.x}%` }}
              animate={{
                y: ['-6%', '106%'],
                x: [0, petal.id % 2 === 0 ? 18 : -12, 0],
                rotate: [0, 180, 330],
              }}
              transition={{
                repeat: Infinity,
                duration: 4.6 + petal.id * 0.15,
                delay: petal.delay,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      ) : null}

      {showTiredMoon ? (
        <motion.div
          aria-hidden="true"
          className="absolute -right-2 top-8 flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/85 shadow-[0_0_30px_rgba(148,163,184,0.28)]"
          animate={{ rotate: [0, 5, 0, -5, 0] }}
          transition={{ repeat: Infinity, duration: 3.2 }}
        >
          <MoonStar className="h-7 w-7" />
        </motion.div>
      ) : null}
    </div>
  );
}
