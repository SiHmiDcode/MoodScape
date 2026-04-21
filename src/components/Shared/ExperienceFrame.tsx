import html2canvas from 'html2canvas';
import { AnimatePresence, motion } from 'framer-motion';
import { Share2, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { MoodAnalysis } from '@/types';

interface ExperienceFrameProps {
  analysis: MoodAnalysis;
  onReset: () => void;
  onFeelBetter: () => void;
  children: ReactNode;
  className?: string;
}

export function ExperienceFrame({
  analysis,
  onReset,
  onFeelBetter,
  children,
  className = '',
}: ExperienceFrameProps) {
  const captureRef = useRef<HTMLDivElement>(null);
  const [showCaption, setShowCaption] = useState(true);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    setShowCaption(true);
    const timeout = window.setTimeout(() => setShowCaption(false), 6000);
    return () => window.clearTimeout(timeout);
  }, [analysis.personalizedMessage]);

  const handleShare = async () => {
    if (!captureRef.current || sharing) {
      return;
    }

    setSharing(true);
    try {
      const canvas = await html2canvas(captureRef.current, {
        backgroundColor: null,
        useCORS: true,
      });

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) {
        return;
      }

      const file = new File([blob], 'moodscape-moment.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Moodscape',
          text: analysis.affirmation,
        });
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'moodscape-moment.png';
        link.click();
        URL.revokeObjectURL(url);
      }
    } finally {
      setSharing(false);
    }
  };

  return (
    <div ref={captureRef} className={`relative min-h-screen overflow-hidden ${className}`}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_40%),linear-gradient(180deg,transparent,rgba(0,0,0,0.4))]" />

      <div className="pointer-events-none absolute inset-x-0 top-4 z-30 flex justify-center px-4">
        <div className="glass flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3 text-white">
          <div className="flex items-center gap-3">
            <span
              className="h-2.5 w-2.5 rounded-full shadow-[0_0_16px_var(--color-accent)]"
              style={{ background: 'var(--color-accent)' }}
            />
            <span className="font-mono text-xs uppercase tracking-[0.35em] text-white/80">
              {analysis.tone}
            </span>
          </div>
          <button
            type="button"
            onClick={onReset}
            aria-label="Close experience and return to mood input"
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition hover:scale-105 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showCaption ? (
          <motion.button
            type="button"
            key={analysis.personalizedMessage}
            onClick={() => setShowCaption(false)}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass absolute left-1/2 top-24 z-30 max-w-xl -translate-x-1/2 px-5 py-4 text-left text-sm text-white/85"
          >
            {analysis.personalizedMessage}
          </motion.button>
        ) : null}
      </AnimatePresence>

      {children}

      <div className="fixed bottom-5 right-5 z-30 flex items-center gap-3">
        <button
          type="button"
          onClick={onFeelBetter}
          className="glass flex items-center gap-2 px-4 py-3 text-sm text-white transition hover:scale-[1.02] hover:bg-white/10"
        >
          <Sparkles className="h-4 w-4" />
          I feel better
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="glass flex items-center gap-2 px-4 py-3 text-sm text-white transition hover:scale-[1.02] hover:bg-white/10"
        >
          <Share2 className="h-4 w-4" />
          {sharing ? 'Capturing...' : 'Share this moment'}
        </button>
      </div>
    </div>
  );
}
