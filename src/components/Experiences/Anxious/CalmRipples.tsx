import { useEffect, useRef, useState } from 'react';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import type { ExperienceProps } from '@/types';

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  word: string;
}

const words = ['peace', 'safe', 'here', 'enough', 'soft'];

export default function CalmRipples({ analysis, onReset, onFeelBetter }: ExperienceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ripplesRef = useRef<Ripple[]>([]);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const start = performance.now();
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

    const spawnRipple = (x: number, y: number) => {
      ripplesRef.current.push({
        x,
        y,
        radius: 10,
        alpha: 1,
        word: words[Math.floor(Math.random() * words.length)],
      });
    };

    resize();
    spawnRipple(window.innerWidth / 2, window.innerHeight / 2);

    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const elapsed = (performance.now() - start) / 1000;
      if (elapsed >= 60 && !complete) {
        setComplete(true);
      }

      context.clearRect(0, 0, canvas.width, canvas.height);
      const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#02040d');
      gradient.addColorStop(1, complete ? '#12314a' : '#050912');
      context.fillStyle = gradient;
      context.fillRect(0, 0, canvas.width, canvas.height);

      for (const ripple of ripplesRef.current) {
        ripple.radius += 1.4;
        ripple.alpha -= 0.005;

        context.beginPath();
        context.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
        context.strokeStyle = `${analysis.colorPalette.secondary}${Math.floor(Math.max(ripple.alpha, 0) * 255)
          .toString(16)
          .padStart(2, '0')}`;
        context.lineWidth = 2;
        context.stroke();

        context.fillStyle = `rgba(255,255,255,${Math.max(ripple.alpha - 0.2, 0)})`;
        context.font = '18px "DM Sans"';
        context.fillText(ripple.word, ripple.x + ripple.radius * 0.16, ripple.y - ripple.radius * 0.08);
      }

      ripplesRef.current = ripplesRef.current.filter((ripple) => ripple.alpha > 0);
    };

    const handlePointer = (event: PointerEvent) => {
      spawnRipple(event.clientX, event.clientY);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', handlePointer);
    loop();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointer);
    };
  }, [analysis.colorPalette.secondary, complete]);

  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_30%)]" />
      <div className="relative z-20 flex min-h-screen flex-col items-center justify-center px-4 text-center text-white">
        <div className="glass max-w-2xl px-6 py-5 text-white/80">
          Click anywhere and let each ripple carry one gentle word away from the noise.
        </div>
        {complete ? (
          <div className="mt-8 max-w-3xl font-display text-3xl italic text-white/90">
            {analysis.affirmation}
          </div>
        ) : null}
      </div>
    </ExperienceFrame>
  );
}
