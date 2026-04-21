import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import type { ExperienceProps } from '@/types';

export default function PunchBag({ analysis, onReset, onFeelBetter }: ExperienceProps) {
  const [anger, setAnger] = useState(100);
  const [angle, setAngle] = useState(0);
  const [calm, setCalm] = useState(false);
  const messages = useRef(['Let it out.', "It's okay.", 'Release it.']);
  const angleRef = useRef(0);
  const velocityRef = useRef(0);

  useEffect(() => {
    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      velocityRef.current *= 0.92;
      angleRef.current = (angleRef.current + velocityRef.current) * 0.94;
      setAngle(angleRef.current);
    };
    animate();
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (anger <= 0) {
      setCalm(true);
    }
  }, [anger]);

  const hit = () => {
    if (calm) {
      return;
    }

    velocityRef.current += 8 + Math.random() * 6;
    setAnger((current) => Math.max(0, current - 12));
  };

  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter} className="bg-[#120508]">
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: calm
            ? 'linear-gradient(180deg, #0b1836, #123f67)'
            : 'radial-gradient(circle at top, rgba(239,68,68,0.2), transparent 35%), linear-gradient(180deg, #170607, #090205)',
        }}
      />
      <div className="relative z-20 flex min-h-screen flex-col items-center justify-center gap-8 px-4 text-white">
        <div className="glass w-full max-w-xl overflow-hidden">
          <div
            className="h-3 bg-[var(--color-accent)] transition-[width] duration-300"
            style={{ width: `${anger}%` }}
          />
        </div>
        <div className="text-sm uppercase tracking-[0.35em] text-white/55">Anger meter</div>

        <div className="relative flex h-[480px] w-full max-w-md items-start justify-center">
          <div className="absolute top-0 h-28 w-1 rounded-full bg-white/30" />
          <motion.button
            type="button"
            onClick={hit}
            onTouchStart={hit}
            aria-label="Punch the bag"
            className="absolute top-24 h-56 w-36 rounded-[40px] border border-white/10 bg-gradient-to-b from-zinc-700 to-zinc-950 shadow-[0_20px_80px_rgba(0,0,0,0.45)]"
            animate={{
              rotate: calm ? 0 : angle,
              opacity: calm ? 0 : 1,
              scale: calm ? 0.8 : 1,
            }}
            transition={{ type: 'spring', stiffness: 90, damping: 12 }}
          >
            <span className="absolute inset-x-8 top-9 h-16 rounded-full bg-black/30" />
          </motion.button>

          {calm ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass absolute inset-x-0 top-32 mx-auto max-w-lg px-6 py-8 text-center"
            >
              <div className="font-display text-4xl italic text-white">The storm broke open.</div>
              <p className="mt-4 text-white/75">{analysis.affirmation}</p>
            </motion.div>
          ) : (
            <div className="absolute bottom-14 text-center font-display text-3xl italic text-white/80">
              {messages.current[(100 - anger) % messages.current.length]}
            </div>
          )}
        </div>
      </div>
    </ExperienceFrame>
  );
}
