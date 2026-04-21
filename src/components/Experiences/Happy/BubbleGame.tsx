import { useEffect, useRef, useState } from 'react';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import type { ExperienceProps } from '@/types';

interface Bubble {
  x: number;
  y: number;
  radius: number;
  speed: number;
  label: string;
}

const labels = ['✨', '🌈', 'YES', 'JOY', '⭐', 'BRIGHT'];

export default function BubbleGame({ analysis, onReset, onFeelBetter }: ExperienceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bubblesRef = useRef<Bubble[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [finished, setFinished] = useState(false);
  const [comboText, setComboText] = useState('');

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

    const spawn = () => {
      bubblesRef.current.push({
        x: Math.random() * canvas.width,
        y: canvas.height + 60,
        radius: 20 + Math.random() * 26,
        speed: 1.4 + Math.random() * 2.8 + score * 0.01,
        label: labels[Math.floor(Math.random() * labels.length)],
      });
    };

    resize();
    const spawnInterval = window.setInterval(spawn, 480);
    spawn();

    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const elapsed = (performance.now() - start) / 1000;
      if (elapsed >= 60 && !finished) {
        setFinished(true);
      }

      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#140916';
      context.fillRect(0, 0, canvas.width, canvas.height);

      bubblesRef.current.forEach((bubble) => {
        bubble.y -= bubble.speed;
        context.beginPath();
        context.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
        const gradient = context.createRadialGradient(
          bubble.x - bubble.radius * 0.3,
          bubble.y - bubble.radius * 0.3,
          bubble.radius * 0.2,
          bubble.x,
          bubble.y,
          bubble.radius,
        );
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.35, analysis.colorPalette.secondary);
        gradient.addColorStop(1, analysis.colorPalette.primary);
        context.fillStyle = gradient;
        context.globalAlpha = 0.78;
        context.fill();
        context.globalAlpha = 1;
        context.fillStyle = 'rgba(255,255,255,0.85)';
        context.font = 'bold 16px "DM Sans"';
        context.textAlign = 'center';
        context.fillText(bubble.label, bubble.x, bubble.y + 5);
      });

      bubblesRef.current = bubblesRef.current.filter((bubble) => bubble.y + bubble.radius > -20);
    };

    window.addEventListener('resize', resize);
    loop();
    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(spawnInterval);
      window.removeEventListener('resize', resize);
    };
  }, [analysis.colorPalette.primary, analysis.colorPalette.secondary, finished, score]);

  const popBubble = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || finished) {
      return;
    }

    const bounds = canvas.getBoundingClientRect();
    const x = clientX - bounds.left;
    const y = clientY - bounds.top;
    const index = bubblesRef.current.findIndex((bubble) => Math.hypot(bubble.x - x, bubble.y - y) <= bubble.radius);

    if (index >= 0) {
      bubblesRef.current.splice(index, 1);
      setScore((current) => current + 10);
      setCombo((current) => {
        const next = current + 1;
        if (next >= 5) {
          setComboText('AMAZING!');
          window.setTimeout(() => setComboText(''), 700);
        }
        return next;
      });
    } else {
      setCombo(0);
    }
  };

  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter} className="bg-[#140916]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        onClick={(event) => popBubble(event.clientX, event.clientY)}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          if (touch) {
            popBubble(touch.clientX, touch.clientY);
          }
        }}
      />
      <div className="absolute right-6 top-24 z-20 rounded-full border border-white/10 bg-white/5 px-4 py-2 font-mono text-sm text-white">
        Score {score}
      </div>
      <div className="absolute right-6 top-36 z-20 rounded-full border border-white/10 bg-white/5 px-4 py-2 font-mono text-sm text-white/70">
        Combo {combo}
      </div>
      {comboText ? (
        <div className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 font-playful text-6xl text-yellow-200">
          {comboText}
        </div>
      ) : null}
      {finished ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/45 px-4 text-center">
          <div className="glass max-w-xl px-6 py-8 text-white">
            <div className="font-playful text-5xl text-yellow-100">You&apos;re on fire</div>
            <div className="mt-4 font-mono text-2xl">Final score: {score}</div>
          </div>
        </div>
      ) : null}
    </ExperienceFrame>
  );
}
