import { useEffect, useRef, useState } from 'react';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import type { ExperienceProps } from '@/types';

export default function StormClear({ analysis, onReset, onFeelBetter }: ExperienceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);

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

    let previous = performance.now();
    let frame = 0;
    const render = (time: number) => {
      frame = requestAnimationFrame(render);
      const delta = (time - previous) / 1000;
      previous = time;

      if (holding) {
        setProgress((current) => Math.min(1, current + delta / 10));
      }

      const warmness = progress;
      const sky = context.createLinearGradient(0, 0, 0, canvas.height);
      sky.addColorStop(0, `rgba(${40 + warmness * 180}, ${48 + warmness * 120}, ${72 + warmness * 80}, 1)`);
      sky.addColorStop(1, `rgba(${10 + warmness * 120}, ${18 + warmness * 100}, ${28 + warmness * 60}, 1)`);
      context.fillStyle = sky;
      context.fillRect(0, 0, canvas.width, canvas.height);

      for (let index = 0; index < 12; index += 1) {
        const cloudX = ((index * 130 + time * 0.02 * (index + 1)) % (canvas.width + 220)) - 110;
        const cloudY = 80 + (index % 4) * 70;
        const opacity = 0.38 - warmness * 0.26;
        context.fillStyle = `rgba(20, 26, 34, ${Math.max(opacity, 0.08)})`;
        context.beginPath();
        context.arc(cloudX, cloudY, 68, 0, Math.PI * 2);
        context.arc(cloudX + 58, cloudY + 12, 54, 0, Math.PI * 2);
        context.arc(cloudX - 54, cloudY + 14, 46, 0, Math.PI * 2);
        context.fill();
      }

      if (holding) {
        context.strokeStyle = 'rgba(255,255,255,0.9)';
        context.lineWidth = 3;
        context.beginPath();
        context.moveTo(canvas.width * 0.54, 80);
        context.lineTo(canvas.width * 0.49, 220);
        context.lineTo(canvas.width * 0.6, 220);
        context.lineTo(canvas.width * 0.46, 380);
        context.stroke();
      }

      if (progress >= 1) {
        context.beginPath();
        context.arc(canvas.width * 0.82, canvas.height * 0.24, 80, 0, Math.PI * 2);
        context.fillStyle = 'rgba(255, 226, 120, 0.82)';
        context.shadowBlur = 50;
        context.shadowColor = '#ffd166';
        context.fill();
        context.shadowBlur = 0;
      }
    };

    resize();
    render(previous);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [holding, progress]);

  const complete = progress >= 1;

  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        onMouseDown={() => setHolding(true)}
        onMouseUp={() => setHolding(false)}
        onMouseLeave={() => setHolding(false)}
        onTouchStart={() => setHolding(true)}
        onTouchEnd={() => setHolding(false)}
      />
      <div className="relative z-20 flex min-h-screen flex-col items-center justify-end px-4 pb-20 text-center text-white">
        <div className="glass mb-6 px-5 py-4 text-sm text-white/75">
          Hold down to vent the storm. Keep holding until the sky opens.
        </div>
        {complete ? (
          <div className="max-w-3xl font-display text-4xl italic text-white">{analysis.affirmation}</div>
        ) : (
          <div className="font-mono text-sm uppercase tracking-[0.35em] text-white/60">
            clearing {Math.round(progress * 100)}%
          </div>
        )}
      </div>
    </ExperienceFrame>
  );
}
