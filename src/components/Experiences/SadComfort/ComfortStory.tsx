import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import { streamComfortStory } from '@/lib/geminiAPI';
import type { ExperienceProps } from '@/types';

export default function ComfortStory({
  analysis,
  onReset,
  onFeelBetter,
  userInput,
}: ExperienceProps) {
  const [story, setStory] = useState('');
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let mounted = true;
    setStory('');
    setLoading(true);

    streamComfortStory(userInput, analysis, (value) => {
      if (mounted) {
        setStory(value);
      }
    }).finally(() => {
      if (mounted) {
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, [analysis, userInput, version]);

  const paragraphCount = story
    .split('\n\n')
    .map((entry) => entry.trim())
    .filter(Boolean).length;

  const background = useMemo(() => {
    const intensity = 0.12 + paragraphCount * 0.05;
    return {
      background: `
        radial-gradient(circle at 20% 20%, ${analysis.colorPalette.primary}${Math.floor(intensity * 255)
          .toString(16)
          .padStart(2, '0')}, transparent 32%),
        radial-gradient(circle at 78% 24%, ${analysis.colorPalette.secondary}${Math.floor((intensity + 0.08) * 255)
          .toString(16)
          .padStart(2, '0')}, transparent 30%),
        radial-gradient(circle at 52% 92%, ${analysis.colorPalette.accent}${Math.floor((intensity + 0.04) * 255)
          .toString(16)
          .padStart(2, '0')}, transparent 35%),
        linear-gradient(180deg, #06060f 0%, #0b1020 100%)
      `,
    };
  }, [analysis.colorPalette, paragraphCount]);

  const paragraphs = story.split('\n\n').filter(Boolean);

  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter} className="bg-[#06060f]">
      <div className="absolute inset-0 transition-[background] duration-700" style={background} />
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 12 }).map((_, index) => (
          <motion.div
            key={index}
            className="absolute rounded-full bg-white/10 blur-2xl"
            style={{
              width: `${80 + index * 10}px`,
              height: `${80 + index * 10}px`,
              left: `${(index * 11) % 100}%`,
              top: `${(index * 8) % 100}%`,
            }}
            animate={{ y: [0, -28, 18, 0], x: [0, 12, -16, 0] }}
            transition={{ repeat: Infinity, duration: 10 + index, ease: 'easeInOut' }}
          />
        ))}
      </div>

      <div className="relative z-20 mx-auto flex min-h-screen w-full max-w-5xl items-center px-4 py-24">
        <div className="glass w-full px-6 py-8 text-white md:px-10 md:py-10">
          <div className="mb-5 text-xs uppercase tracking-[0.45em] text-white/45">
            comfort story {loading ? 'unfolding' : 'arrived'}
          </div>
          <div className="space-y-5 text-pretty font-body text-lg leading-8 text-white/82">
            {paragraphs.map((paragraph, index) => (
              <motion.p
                key={`${index}-${paragraph.slice(0, 12)}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                {paragraph}
              </motion.p>
            ))}
            {loading ? <p className="animate-pulse text-white/40">Listening for the next line...</p> : null}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setVersion((current) => current + 1)}
              className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white transition hover:bg-white/10"
            >
              Read again
            </button>
            {!loading ? (
              <button
                type="button"
                onClick={onFeelBetter}
                className="rounded-full border border-white/10 bg-[var(--color-accent)]/15 px-5 py-3 text-sm text-white transition hover:bg-[var(--color-accent)]/25"
              >
                I feel better
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </ExperienceFrame>
  );
}
