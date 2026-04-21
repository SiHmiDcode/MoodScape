import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import type { ExperienceProps } from '@/types';

interface StarPoint {
  x: number;
  y: number;
  size: number;
  mega: boolean;
}

export default function StarConstellation({
  analysis,
  onReset,
  onFeelBetter,
}: ExperienceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stars = useMemo<StarPoint[]>(
    () =>
      Array.from({ length: 200 }, (_, index) => ({
        x: Math.random(),
        y: Math.random(),
        size: index < 5 ? 3.4 : 1 + Math.random() * 1.6,
        mega: index < 5,
      })),
    [],
  );
  const [connected, setConnected] = useState<number[]>([]);
  const [popup, setPopup] = useState<string | null>(null);
  const [cosmicBurst, setCosmicBurst] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }
    const context = canvas.getContext('2d');
    if (!context) {
      return undefined;
    }

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    let frame = 0;
    const render = () => {
      frame = requestAnimationFrame(render);
      const time = performance.now() * 0.001;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#02030b';
      context.fillRect(0, 0, canvas.width, canvas.height);

      stars.forEach((star, index) => {
        const x = star.x * canvas.width;
        const y = star.y * canvas.height;
        const twinkle = 0.5 + Math.sin(time * 2 + index) * 0.3;
        context.beginPath();
        context.arc(x, y, star.size + twinkle, 0, Math.PI * 2);
        context.fillStyle = star.mega ? analysis.colorPalette.accent : 'rgba(255,255,255,0.82)';
        context.shadowBlur = star.mega ? 18 : 10;
        context.shadowColor = star.mega ? analysis.colorPalette.accent : '#ffffff';
        context.fill();
      });

      context.shadowBlur = 0;
      context.lineWidth = 2;
      context.strokeStyle = analysis.colorPalette.secondary;
      context.beginPath();
      connected.forEach((starIndex, lineIndex) => {
        const star = stars[starIndex];
        const x = star.x * canvas.width;
        const y = star.y * canvas.height;
        if (lineIndex === 0) {
          context.moveTo(x, y);
        } else {
          context.lineTo(x, y);
        }
      });
      context.stroke();
    };

    resize();
    render();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [analysis.colorPalette.accent, analysis.colorPalette.secondary, connected, stars]);

  useEffect(() => {
    if (connected.length >= 3) {
      setPopup(analysis.powerPhrases[(connected.length - 3) % analysis.powerPhrases.length]);
      const timeout = window.setTimeout(() => setPopup(null), 2200);
      return () => window.clearTimeout(timeout);
    }

    return undefined;
  }, [analysis.powerPhrases, connected.length]);

  useEffect(() => {
    const megaConnected = connected.filter((index) => stars[index]?.mega);
    if (megaConnected.length === 5) {
      setCosmicBurst(true);
    }
  }, [connected, stars]);

  const handleClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const hit = stars.findIndex((star) => {
      const starX = star.x * canvas.width;
      const starY = star.y * canvas.height;
      return Math.hypot(starX - x, starY - y) < 18;
    });

    if (hit >= 0 && !connected.includes(hit)) {
      setConnected((current) => [...current, hit]);
    }
  };

  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter} className="bg-[#02030b]">
      <canvas ref={canvasRef} onClick={handleClick} className="absolute inset-0 h-full w-full cursor-crosshair" />
      <div className="pointer-events-none absolute bottom-8 left-1/2 z-20 -translate-x-1/2 text-center text-sm text-white/70">
        Every star you connect is a strength you already have.
      </div>
      <AnimatePresence>
        {popup ? (
          <motion.div
            key={popup}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="glass absolute left-1/2 top-1/2 z-20 max-w-md -translate-x-1/2 -translate-y-1/2 px-5 py-4 text-center text-white"
          >
            {popup}
          </motion.div>
        ) : null}
      </AnimatePresence>
      <AnimatePresence>
        {cosmicBurst ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle,var(--color-accent),transparent_40%)]"
          />
        ) : null}
      </AnimatePresence>
    </ExperienceFrame>
  );
}
