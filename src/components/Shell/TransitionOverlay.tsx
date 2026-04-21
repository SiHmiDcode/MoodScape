import { AnimatePresence, motion } from 'framer-motion';
import type { MoodAnalysis } from '@/types';

interface TransitionOverlayProps {
  active: boolean;
  analysis: MoodAnalysis | null;
}

export function TransitionOverlay({ active, analysis }: TransitionOverlayProps) {
  const palette = analysis?.colorPalette ?? {
    primary: '#7c3aed',
    secondary: '#4a90d9',
    accent: '#f59e0b',
    background: '#05050f',
  };

  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          key="transition"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-2xl" />
          <motion.div
            initial={{ scale: 0.2, opacity: 0.6 }}
            animate={{ scale: 16, opacity: 1 }}
            transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background: `radial-gradient(circle, ${palette.accent} 0%, ${palette.primary} 42%, ${palette.secondary} 100%)`,
              boxShadow: `0 0 140px ${palette.primary}`,
            }}
          />
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28 }}
            className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 translate-y-20 text-center text-white"
          >
            <div className="font-display text-3xl italic">Shaping your world...</div>
            <div className="mt-2 text-sm uppercase tracking-[0.32em] text-white/60">
              Moodscape is listening
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
