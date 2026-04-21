import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import type { ExperienceProps } from '@/types';

export default function MirrorWords({
  analysis,
  onReset,
  onFeelBetter,
  userInput,
}: ExperienceProps) {
  const words = useMemo(() => userInput.split(/\s+/).filter(Boolean), [userInput]);
  const [stage, setStage] = useState<'source' | 'burst' | 'rewrite' | 'orbit'>('source');
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setStage('burst'), 1200),
      window.setTimeout(() => setStage('rewrite'), 2100),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (stage !== 'rewrite') {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setPhraseIndex((current) => {
        if (current >= analysis.powerPhrases.length - 1) {
          setStage('orbit');
          window.clearInterval(interval);
          return current;
        }
        return current + 1;
      });
    }, 1500);

    return () => window.clearInterval(interval);
  }, [analysis.powerPhrases.length, stage]);

  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter} className="bg-black">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08),transparent_36%),linear-gradient(180deg,#030303,#09090f)]" />
      <div className="relative z-20 flex min-h-screen items-center justify-center overflow-hidden px-4 text-white">
        <AnimatePresence mode="wait">
          {stage === 'source' || stage === 'burst' ? (
            <motion.div
              key={stage}
              className="relative flex flex-wrap justify-center gap-3 text-center text-lg text-white/35 md:text-2xl"
            >
              {words.map((word, index) => (
                <motion.span
                  key={`${stage}-${word}-${index}`}
                  animate={
                    stage === 'burst'
                      ? {
                          x: (Math.random() - 0.5) * 420,
                          y: (Math.random() - 0.5) * 260,
                          rotate: (Math.random() - 0.5) * 60,
                          opacity: 0,
                          scale: 0.6,
                        }
                      : { x: 0, y: 0, opacity: 1, scale: 1 }
                  }
                  transition={{ duration: 1.1, delay: index * 0.04 }}
                >
                  {word}
                </motion.span>
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>

        {(stage === 'rewrite' || stage === 'orbit') && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative flex h-[70vh] w-full max-w-5xl items-center justify-center"
          >
            {stage === 'rewrite' ? (
              <motion.div
                key={analysis.powerPhrases[phraseIndex]}
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="text-center font-playful text-5xl uppercase leading-tight tracking-[0.12em] text-white sm:text-6xl md:text-7xl"
              >
                {analysis.powerPhrases[phraseIndex]}
              </motion.div>
            ) : (
              <>
                <div className="glass z-10 max-w-lg px-8 py-6 text-center">
                  <div className="font-display text-3xl italic text-white">{analysis.affirmation}</div>
                </div>
                {analysis.powerPhrases.map((phrase, index) => {
                  const angle = (index / analysis.powerPhrases.length) * Math.PI * 2;
                  const radius = 220;
                  return (
                    <motion.button
                      key={phrase}
                      type="button"
                      className="absolute rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition hover:bg-white/10"
                      style={{
                        left: `calc(50% + ${Math.cos(angle) * radius}px)`,
                        top: `calc(50% + ${Math.sin(angle) * radius}px)`,
                      }}
                      whileHover={{ scale: 1.06 }}
                    >
                      {phrase}
                    </motion.button>
                  );
                })}
              </>
            )}
          </motion.div>
        )}
      </div>
    </ExperienceFrame>
  );
}
