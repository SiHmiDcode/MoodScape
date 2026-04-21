import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import type { ExperienceProps } from '@/types';

const cycle = [
  { label: 'Breathe in...', duration: 4000, scale: 1.8 },
  { label: 'Hold...', duration: 7000, scale: 1.86 },
  { label: 'Release...', duration: 8000, scale: 1 },
] as const;

export default function BreathingOrb({ analysis, onReset, onFeelBetter }: ExperienceProps) {
  const [step, setStep] = useState(0);
  const [round, setRound] = useState(1);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    if (complete) {
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      const nextStep = step + 1;
      if (nextStep >= cycle.length) {
        if (round >= 4) {
          setComplete(true);
          return;
        }
        setRound((current) => current + 1);
        setStep(0);
        return;
      }
      setStep(nextStep);
    }, cycle[step].duration);

    return () => window.clearTimeout(timeout);
  }, [complete, round, step]);

  const dots = useMemo(() => Array.from({ length: 24 }, (_, index) => index), []);

  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter} className="bg-[#03030b]">
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 30%, ${analysis.colorPalette.primary}22, transparent 35%), radial-gradient(circle at 70% 80%, ${analysis.colorPalette.secondary}22, transparent 35%), linear-gradient(180deg, #04040c, #090b19)`,
        }}
      />
      <div className="relative z-20 flex min-h-screen flex-col items-center justify-center gap-8 px-4 text-white">
        <div className="text-xs uppercase tracking-[0.45em] text-white/50">
          Round {Math.min(round, 4)} of 4
        </div>
        <div className="relative flex h-[min(72vw,360px)] w-[min(72vw,360px)] items-center justify-center">
          <motion.div
            animate={{
              scale: complete ? 0.5 : cycle[step].scale,
              opacity: complete ? 0.25 : 1,
            }}
            transition={{
              duration: complete ? 1.2 : cycle[step].duration / 1000,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 rounded-full border border-white/15 bg-white/5 shadow-[0_0_100px_var(--color-primary)] backdrop-blur-2xl"
            style={{
              background: `radial-gradient(circle at 40% 35%, rgba(255,255,255,0.85), ${analysis.colorPalette.primary} 42%, rgba(10,10,20,0.2) 100%)`,
            }}
          />
          <motion.div
            animate={{ opacity: complete ? 0 : 1 }}
            className="relative text-center"
          >
            <div className="font-display text-4xl italic text-white sm:text-5xl">
              {cycle[step].label}
            </div>
            <div className="mt-3 text-sm uppercase tracking-[0.35em] text-white/55">
              Let the room slow down with you
            </div>
          </motion.div>

          {complete ? (
            <div className="absolute inset-0">
              {dots.map((dot) => (
                <motion.span
                  key={dot}
                  className="absolute left-1/2 top-1/2 h-2 w-2 rounded-full bg-white/80"
                  animate={{
                    x: Math.cos((dot / dots.length) * Math.PI * 2) * (100 + dot * 2),
                    y: Math.sin((dot / dots.length) * Math.PI * 2) * (100 + dot * 2),
                    opacity: [1, 0],
                  }}
                  transition={{ duration: 1.8, ease: 'easeOut' }}
                />
              ))}
            </div>
          ) : null}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: complete ? 1 : 0 }}
          className="max-w-2xl text-center font-display text-3xl italic text-white/90"
        >
          {analysis.affirmation}
        </motion.p>
      </div>
    </ExperienceFrame>
  );
}
