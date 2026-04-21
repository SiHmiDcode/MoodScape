import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ArrowRight, Sparkles, Stars } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { detectLiveMood } from '@/lib/moodHeuristics';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { FloatingOrb } from './FloatingOrb';

interface MoodInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  dreamUnlocked: boolean;
}

const placeholders = [
  'I feel like the world is too loud...',
  "I'm on top of everything today!",
  "I don't know if I'm good enough...",
];

const chips = [
  { label: 'Sad', emoji: '😔', value: 'I feel really sad and heavy today.' },
  { label: 'Frustrated', emoji: '😤', value: "I'm frustrated and I need to let it out." },
  { label: 'Excited', emoji: '🌟', value: "I'm excited and I want this feeling to grow." },
];

export function MoodInput({ value, onChange, onSubmit, dreamUnlocked }: MoodInputProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const prefersReducedMotion = usePrefersReducedMotion();

  const liveMood = useMemo(() => detectLiveMood(value), [value]);
  const showLoveEffect = value.toLowerCase().includes('i love you');
  const showTiredMoon =
    value.toLowerCase().includes("i'm tired") || value.toLowerCase().includes('im tired');

  useEffect(() => {
    const interval = window.setInterval(() => {
      setPlaceholderIndex((current) => (current + 1) % placeholders.length);
    }, 3000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!headingRef.current || prefersReducedMotion) {
      return;
    }

    const spans = headingRef.current.querySelectorAll('span');

    const ctx = gsap.context(() => {
      gsap.fromTo(
        spans,
        { opacity: 0, y: 24, filter: 'blur(10px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          stagger: 0.03,
          duration: 0.9,
          ease: 'power3.out',
        },
      );
    }, headingRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleMagnet = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current || prefersReducedMotion) {
      return;
    }
    const bounds = buttonRef.current.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    gsap.to(buttonRef.current, {
      x: x * 0.14,
      y: y * 0.14,
      duration: 0.25,
      ease: 'power2.out',
    });
  };

  const handleMagnetLeave = () => {
    if (!buttonRef.current) {
      return;
    }
    gsap.to(buttonRef.current, {
      x: 0,
      y: 0,
      duration: 0.35,
      ease: 'elastic.out(1, 0.45)',
    });
  };

  return (
    <section className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10 text-white">
      <div className="glass relative grid w-full max-w-6xl gap-10 overflow-hidden p-6 shadow-glow md:grid-cols-[1.1fr_0.9fr] md:p-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(125,211,252,0.18),transparent_40%),radial-gradient(circle_at_bottom_right,rgba(236,72,153,0.12),transparent_45%)]" />

        <div className="relative z-10 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs uppercase tracking-[0.35em] text-white/60">
              <Stars className="h-4 w-4" />
              Moodscape
            </div>
            <h1
              ref={headingRef}
              className="max-w-3xl font-display text-4xl leading-tight text-white sm:text-5xl lg:text-6xl"
            >
              {'How are you feeling right now?'.split('').map((character, index) => (
                <span key={`${character}-${index}`} className="inline-block whitespace-pre">
                  {character}
                </span>
              ))}
            </h1>
            <p className="max-w-2xl text-base text-white/70 sm:text-lg">
              Describe it in your own words. We&apos;ll take it from there.
            </p>
            {dreamUnlocked ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-2 text-sm text-fuchsia-100">
                <Sparkles className="h-4 w-4" />
                Dream mode is unlocked for this session.
              </div>
            ) : null}
          </div>

          <div className="space-y-4">
            <div className="relative">
              <textarea
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    onSubmit();
                  }
                }}
                rows={6}
                aria-label="Describe your mood"
                className="min-h-[220px] w-full rounded-[28px] border border-white/10 bg-black/20 px-5 py-5 pr-16 text-base text-white outline-none transition placeholder:text-transparent focus:border-white/30 focus:bg-black/25"
              />
              <AnimatePresence mode="wait">
                {!value ? (
                  <motion.div
                    key={placeholderIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 0.75, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="pointer-events-none absolute left-5 top-5 max-w-[80%] text-base text-white/35"
                  >
                    {placeholders[placeholderIndex]}
                  </motion.div>
                ) : null}
              </AnimatePresence>
              <div className="absolute bottom-4 right-5 text-sm text-white/35">{value.length}</div>
            </div>

            <div className="flex flex-wrap gap-3">
              {chips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => onChange(chip.value)}
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/75 transition hover:scale-[1.02] hover:bg-white/10"
                >
                  {chip.emoji} {chip.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                ref={buttonRef}
                type="button"
                onMouseMove={handleMagnet}
                onMouseLeave={handleMagnetLeave}
                onClick={onSubmit}
                aria-label="Create a mood-matched experience"
                className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-white/15 bg-black/30 px-6 py-3 text-sm font-medium text-white shadow-[0_0_35px_rgba(255,255,255,0.08)] transition hover:border-white/25"
              >
                <span className="absolute inset-0 bg-[linear-gradient(120deg,transparent,rgba(255,255,255,0.18),transparent)] opacity-0 transition group-hover:opacity-100" />
                <span className="relative">Take me there</span>
                <ArrowRight className="relative h-4 w-4" />
              </button>
              <p className="max-w-sm text-sm text-white/45">
                Press <span className="font-mono text-white/70">Enter</span> to submit, or{' '}
                <span className="font-mono text-white/70">Shift + Enter</span> for a new line.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-center">
          <FloatingOrb
            mood={liveMood}
            active={Boolean(value.trim())}
            showLoveEffect={showLoveEffect}
            showTiredMoon={showTiredMoon}
          />
        </div>
      </div>
    </section>
  );
}
