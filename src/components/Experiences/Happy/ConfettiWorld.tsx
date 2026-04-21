import Particles, { initParticlesEngine } from '@tsparticles/react';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { loadSlim } from '@tsparticles/slim';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import type { ExperienceProps } from '@/types';

interface Firework {
  id: number;
  x: number;
  y: number;
}

export default function ConfettiWorld({ analysis, onReset, onFeelBetter }: ExperienceProps) {
  const [ready, setReady] = useState(false);
  const [rainMultiplier, setRainMultiplier] = useState(1);
  const [fireworks, setFireworks] = useState<Firework[]>([]);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => setReady(true));
  }, []);

  const options = useMemo(
    () => ({
      fullScreen: { enable: false },
      background: { color: 'transparent' },
      particles: {
        number: { value: 0 },
        color: { value: [analysis.colorPalette.primary, analysis.colorPalette.secondary, analysis.colorPalette.accent] },
        opacity: { value: { min: 0.45, max: 0.9 } },
        size: { value: { min: 3, max: 8 } },
        shape: { type: ['circle', 'square'] },
        tilt: {
          enable: true,
          value: { min: 0, max: 360 },
          animation: { enable: true, speed: 22 },
        },
        roll: {
          enable: true,
          speed: { min: 10, max: 35 },
          darken: { enable: true, value: 12 },
        },
        wobble: {
          enable: true,
          distance: 12,
          speed: 18,
        },
        move: {
          enable: true,
          gravity: { enable: true, acceleration: 0.72 },
          speed: { min: 1.4, max: 3.2 },
          outModes: { default: 'destroy' as const, top: 'none' as const },
        },
      },
      emitters: [
        {
          position: { x: 50, y: -5 },
          rate: { quantity: 4 * rainMultiplier, delay: 0.08 },
          size: { width: 100, height: 0 },
        },
      ],
    }),
    [analysis.colorPalette, rainMultiplier],
  );

  const handleFirework = (event: React.MouseEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const next = {
      id: Date.now(),
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    };
    setFireworks((current) => [...current, next]);
    window.setTimeout(() => {
      setFireworks((current) => current.filter((item) => item.id !== next.id));
    }, 1200);
  };

  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter} className="bg-[#170b06]">
      <div
        className="absolute inset-0 overflow-hidden"
        onClick={handleFirework}
        role="presentation"
      >
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at top, ${analysis.colorPalette.secondary}22, transparent 35%), linear-gradient(180deg, #140907, #1f0d10)`,
          }}
        />
        {ready ? <Particles id="confetti" options={options} className="absolute inset-0" /> : null}
        {Array.from({ length: 7 }).map((_, index) => (
          <motion.div
            key={index}
            className="absolute bottom-[-80px] h-32 w-24 rounded-full bg-white/12 blur-sm"
            style={{
              left: `${10 + index * 13}%`,
              background: `linear-gradient(180deg, ${analysis.colorPalette.secondary}, ${analysis.colorPalette.primary})`,
            }}
            animate={{ y: ['0%', '-120vh'], rotate: [-4, 6, -4] }}
            transition={{ repeat: Infinity, duration: 12 + index * 1.5, ease: 'easeInOut' }}
          />
        ))}
        {fireworks.map((firework) => (
          <div key={firework.id} className="pointer-events-none absolute" style={{ left: firework.x, top: firework.y }}>
            {Array.from({ length: 14 }).map((_, index) => (
              <motion.span
                key={index}
                className="absolute h-2 w-2 rounded-full"
                style={{
                  background: index % 2 === 0 ? analysis.colorPalette.accent : '#ffffff',
                }}
                animate={{
                  x: Math.cos((index / 14) * Math.PI * 2) * 90,
                  y: Math.sin((index / 14) * Math.PI * 2) * 90,
                  opacity: [1, 0],
                  scale: [1, 0.4],
                }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="relative z-20 flex min-h-screen flex-col items-center justify-center gap-8 px-4 text-center text-white">
        <div className="max-w-4xl font-playful text-5xl leading-tight text-white sm:text-6xl md:text-7xl">
          {analysis.affirmation}
        </div>
        <button
          type="button"
          onClick={() => setRainMultiplier((current) => current + 2)}
          className="rounded-full border border-white/15 bg-white/10 px-6 py-3 text-sm uppercase tracking-[0.35em] text-white transition hover:bg-white/20"
        >
          Make it rain
        </button>
      </div>
    </ExperienceFrame>
  );
}
