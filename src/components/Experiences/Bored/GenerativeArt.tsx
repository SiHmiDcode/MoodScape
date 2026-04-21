import { useEffect, useRef, useState } from 'react';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import type { ExperienceProps } from '@/types';

type ArtMode = 'Flow Field' | 'Fractal Trees' | 'Voronoi' | 'Noise Waves';

const modes: ArtMode[] = ['Flow Field', 'Fractal Trees', 'Voronoi', 'Noise Waves'];

export default function GenerativeArt({ analysis, onReset, onFeelBetter }: ExperienceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<ArtMode>('Flow Field');
  const [clearing, setClearing] = useState(false);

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
      context.fillStyle = '#031018';
      context.fillRect(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const drawAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) {
      return;
    }

    const bounds = canvas.getBoundingClientRect();
    const x = clientX - bounds.left;
    const y = clientY - bounds.top;
    context.save();
    context.translate(x, y);

    if (mode === 'Flow Field') {
      context.strokeStyle = analysis.colorPalette.secondary;
      for (let line = 0; line < 60; line += 1) {
        let px = 0;
        let py = 0;
        context.beginPath();
        context.moveTo(px, py);
        for (let step = 0; step < 40; step += 1) {
          const angle = Math.sin((px + py + line * 12) * 0.02) * Math.PI;
          px += Math.cos(angle) * 6;
          py += Math.sin(angle) * 6;
          context.lineTo(px, py);
        }
        context.globalAlpha = 0.18;
        context.stroke();
      }
    }

    if (mode === 'Fractal Trees') {
      const drawBranch = (length: number, depth: number) => {
        if (depth <= 0) {
          return;
        }
        context.strokeStyle = depth % 2 === 0 ? analysis.colorPalette.primary : analysis.colorPalette.accent;
        context.lineWidth = depth;
        context.beginPath();
        context.moveTo(0, 0);
        context.lineTo(0, -length);
        context.stroke();
        context.translate(0, -length);
        context.save();
        context.rotate(0.45);
        drawBranch(length * 0.72, depth - 1);
        context.restore();
        context.save();
        context.rotate(-0.45);
        drawBranch(length * 0.72, depth - 1);
        context.restore();
      };

      drawBranch(80, 8);
    }

    if (mode === 'Voronoi') {
      for (let index = 0; index < 14; index += 1) {
        context.beginPath();
        context.moveTo(0, 0);
        context.fillStyle = index % 2 === 0 ? `${analysis.colorPalette.primary}66` : `${analysis.colorPalette.secondary}55`;
        for (let point = 0; point < 6; point += 1) {
          const angle = ((Math.PI * 2) / 6) * point + index * 0.2;
          const radius = 24 + point * 10 + index * 6;
          context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
        }
        context.closePath();
        context.fill();
      }
    }

    if (mode === 'Noise Waves') {
      for (let wave = 0; wave < 12; wave += 1) {
        context.beginPath();
        context.strokeStyle = wave % 2 === 0 ? analysis.colorPalette.accent : analysis.colorPalette.secondary;
        context.lineWidth = 2;
        for (let point = -180; point <= 180; point += 8) {
          const py = Math.sin(point * 0.05 + wave) * 30 + wave * 9;
          if (point === -180) {
            context.moveTo(point, py);
          } else {
            context.lineTo(point, py);
          }
        }
        context.globalAlpha = 0.4;
        context.stroke();
      }
    }

    context.restore();
  };

  const saveArtwork = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = 'moodscape-art.png';
    link.click();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) {
      return;
    }
    setClearing(true);
    window.setTimeout(() => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#031018';
      context.fillRect(0, 0, canvas.width, canvas.height);
      setClearing(false);
    }, 420);
  };

  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter} className="bg-[#031018]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        onClick={(event) => drawAt(event.clientX, event.clientY)}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          if (touch) drawAt(touch.clientX, touch.clientY);
        }}
      />
      <div className="absolute left-1/2 top-24 z-20 flex -translate-x-1/2 flex-wrap justify-center gap-3">
        {modes.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setMode(item)}
            className={`rounded-full border px-4 py-2 text-sm transition ${
              mode === item
                ? 'border-white/20 bg-white/15 text-white'
                : 'border-white/10 bg-white/5 text-white/70'
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="absolute bottom-24 left-1/2 z-20 flex -translate-x-1/2 gap-3">
        <button type="button" onClick={saveArtwork} className="glass px-4 py-3 text-sm text-white">
          Save artwork
        </button>
        <button type="button" onClick={clearCanvas} className="glass px-4 py-3 text-sm text-white">
          Clear
        </button>
      </div>
      {clearing ? (
        <div className="pointer-events-none absolute inset-0 z-10 bg-white/10 backdrop-blur-sm transition" />
      ) : null}
    </ExperienceFrame>
  );
}
