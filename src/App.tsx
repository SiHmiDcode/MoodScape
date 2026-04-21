import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import ExperienceRouter from '@/components/Experiences/ExperienceRouter';
import { MoodInput } from '@/components/MoodInput/MoodInput';
import { AudioToggle } from '@/components/Shared/AudioToggle';
import { CustomCursor } from '@/components/Shared/CustomCursor';
import { PersistentConstellation } from '@/components/Shared/PersistentConstellation';
import { Background } from '@/components/Shell/Background';
import { TransitionOverlay } from '@/components/Shell/TransitionOverlay';
import { useDynamicPalette } from '@/hooks/useDynamicPalette';
import { useKonamiCode } from '@/hooks/useKonamiCode';
import { crossfadeTo, setMuted, stopAllAudio } from '@/lib/audioManager';
import { analyzeMood } from '@/lib/geminiAPI';
import { useMoodStore } from '@/store/moodStore';

const MIN_LOADING_MS = 1800;

export default function App() {
  const {
    phase,
    userInput,
    analysis,
    sessionSubmissions,
    dreamUnlocked,
    persistentStars,
    audioMuted,
    setPhase,
    setUserInput,
    setAnalysis,
    incrementSession,
    addConstellationStar,
    toggleMute,
    reset,
  } = useMoodStore();

  const [konamiBurst, setKonamiBurst] = useState(false);

  useDynamicPalette(analysis);

  useEffect(() => {
    setMuted(audioMuted);
  }, [audioMuted]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && phase === 'experience') {
        stopAllAudio();
        reset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, reset]);

  useKonamiCode(() => {
    setKonamiBurst(true);
    const audio = new Audio('/sounds/triumph.wav');
    audio.play().catch(() => undefined);
    window.setTimeout(() => setKonamiBurst(false), 2400);
  });

  const liveAnnouncement = useMemo(() => {
    if (!analysis) {
      return '';
    }
    return `${analysis.moodCategory}. ${analysis.tone}. ${analysis.personalizedMessage}`;
  }, [analysis]);

  const handleSubmit = async () => {
    const trimmed = userInput.trim();
    if (!trimmed || phase === 'loading') {
      return;
    }

    const nextSubmissionCount = sessionSubmissions + 1;
    incrementSession();
    setPhase('loading');

    const startedAt = performance.now();
    const nextAnalysis = await analyzeMood(trimmed, nextSubmissionCount);
    const elapsed = performance.now() - startedAt;
    if (elapsed < MIN_LOADING_MS) {
      await new Promise((resolve) => window.setTimeout(resolve, MIN_LOADING_MS - elapsed));
    }

    setAnalysis(nextAnalysis);
    setPhase('experience');
    crossfadeTo(nextAnalysis.ambientSound);
  };

  const handleReset = () => {
    stopAllAudio();
    reset();
  };

  const handleFeelBetter = () => {
    addConstellationStar();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--color-bg)] text-[var(--color-text)]">
      <Background analysis={analysis} />
      <CustomCursor />
      <PersistentConstellation count={persistentStars} />
      <AudioToggle muted={audioMuted} onToggle={toggleMute} />
      <TransitionOverlay active={phase === 'loading'} analysis={analysis} />

      <AnimatePresence mode="wait">
        {phase !== 'experience' ? (
          <motion.div
            key="input"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <MoodInput
              value={userInput}
              onChange={setUserInput}
              onSubmit={handleSubmit}
              dreamUnlocked={dreamUnlocked}
            />
          </motion.div>
        ) : analysis ? (
          <motion.div
            key={analysis.experienceType}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <ExperienceRouter
              analysis={analysis}
              onReset={handleReset}
              onFeelBetter={handleFeelBetter}
              userInput={userInput}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {konamiBurst ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle,var(--color-accent),transparent_35%)] opacity-40" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-white">
              <div className="font-playful text-6xl">Konami joy</div>
              <div className="mt-3 text-sm uppercase tracking-[0.35em] text-white/60">
                Secret celebration unlocked
              </div>
            </div>
            {Array.from({ length: 32 }).map((_, index) => (
              <motion.span
                key={index}
                className="absolute h-3 w-3 rounded-sm"
                style={{
                  left: `${(index * 7) % 100}%`,
                  background: index % 2 === 0 ? 'var(--color-primary)' : 'var(--color-accent)',
                }}
                animate={{ y: ['-10vh', '120vh'], rotate: [0, 320] }}
                transition={{ duration: 2 + (index % 5) * 0.2, ease: 'easeIn' }}
              />
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>
    </div>
  );
}
