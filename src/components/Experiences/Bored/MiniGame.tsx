import { useEffect, useRef, useState } from 'react';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import type { ExperienceProps } from '@/types';

interface Ship {
  x: number;
  y: number;
  angle: number;
  vx: number;
  vy: number;
}

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface Asteroid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  stage: number;
}

const initialControls = { left: false, right: false, thrust: false, fire: false };

export default function MiniGame({ analysis, onReset, onFeelBetter }: ExperienceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlsRef = useRef({ ...initialControls });
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('moodscape-high-score')) || 0);
  const [restartKey, setRestartKey] = useState(0);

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

    const ship: Ship = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      angle: -Math.PI / 2,
      vx: 0,
      vy: 0,
    };

    const bullets: Bullet[] = [];
    let asteroids: Asteroid[] = Array.from({ length: 4 }, (_, index) => ({
      x: (index + 1) * 180,
      y: 120 + index * 100,
      vx: (Math.random() - 0.5) * 1.6,
      vy: (Math.random() - 0.5) * 1.6,
      radius: 48,
      stage: 3,
    }));

    let currentScore = 0;
    let currentLives = 3;
    let currentLevel = 1;
    let fireCooldown = 0;
    let isOver = false;

    resize();
    setScore(0);
    setLives(3);
    setLevel(1);
    setGameOver(false);

    const wrap = (value: number, max: number) => {
      if (value < -20) return max + 20;
      if (value > max + 20) return -20;
      return value;
    };

    const splitAsteroid = (asteroid: Asteroid) => {
      if (asteroid.stage <= 1) {
        return [];
      }

      return Array.from({ length: 2 }, () => ({
        x: asteroid.x,
        y: asteroid.y,
        vx: (Math.random() - 0.5) * 2.8,
        vy: (Math.random() - 0.5) * 2.8,
        radius: asteroid.radius * 0.62,
        stage: asteroid.stage - 1,
      }));
    };

    let previous = performance.now();
    let frame = 0;

    const loop = (time: number) => {
      frame = requestAnimationFrame(loop);
      const delta = Math.min(0.033, (time - previous) / 1000);
      previous = time;

      if (isOver) {
        return;
      }

      if (controlsRef.current.left) ship.angle -= 3.2 * delta;
      if (controlsRef.current.right) ship.angle += 3.2 * delta;
      if (controlsRef.current.thrust) {
        ship.vx += Math.cos(ship.angle) * 160 * delta;
        ship.vy += Math.sin(ship.angle) * 160 * delta;
      }

      ship.vx *= 0.992;
      ship.vy *= 0.992;
      ship.x = wrap(ship.x + ship.vx * delta, canvas.width);
      ship.y = wrap(ship.y + ship.vy * delta, canvas.height);

      fireCooldown -= delta;
      if (controlsRef.current.fire && fireCooldown <= 0) {
        bullets.push({
          x: ship.x + Math.cos(ship.angle) * 20,
          y: ship.y + Math.sin(ship.angle) * 20,
          vx: Math.cos(ship.angle) * 320,
          vy: Math.sin(ship.angle) * 320,
          life: 1.2,
        });
        fireCooldown = 0.18;
      }

      bullets.forEach((bullet) => {
        bullet.x += bullet.vx * delta;
        bullet.y += bullet.vy * delta;
        bullet.life -= delta;
      });

      asteroids.forEach((asteroid) => {
        asteroid.x = wrap(asteroid.x + asteroid.vx * 60 * delta, canvas.width);
        asteroid.y = wrap(asteroid.y + asteroid.vy * 60 * delta, canvas.height);
      });

      // Handle bullet/asteroid and ship/asteroid collisions inside one pass so
      // the split logic keeps asteroid lifecycles coherent from frame to frame.
      bullets.forEach((bullet, bulletIndex) => {
        asteroids.forEach((asteroid, asteroidIndex) => {
          if (Math.hypot(bullet.x - asteroid.x, bullet.y - asteroid.y) <= asteroid.radius) {
            bullets.splice(bulletIndex, 1);
            const fragments = splitAsteroid(asteroid);
            asteroids.splice(asteroidIndex, 1, ...fragments);
            currentScore += asteroid.stage * 25;
            setScore(currentScore);
          }
        });
      });

      asteroids.forEach((asteroid) => {
        if (Math.hypot(ship.x - asteroid.x, ship.y - asteroid.y) <= asteroid.radius + 12) {
          currentLives -= 1;
          setLives(currentLives);
          ship.x = canvas.width / 2;
          ship.y = canvas.height / 2;
          ship.vx = 0;
          ship.vy = 0;
          if (currentLives <= 0) {
            isOver = true;
            setGameOver(true);
            const best = Math.max(highScore, currentScore);
            localStorage.setItem('moodscape-high-score', String(best));
            setHighScore(best);
          }
        }
      });

      if (asteroids.length === 0 && !isOver) {
        currentLevel += 1;
        setLevel(currentLevel);
        asteroids = Array.from({ length: 3 + currentLevel }, () => ({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * (1 + currentLevel * 0.2),
          vy: (Math.random() - 0.5) * (1 + currentLevel * 0.2),
          radius: 44,
          stage: 3,
        }));
      }

      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#041018';
      context.fillRect(0, 0, canvas.width, canvas.height);

      context.strokeStyle = analysis.colorPalette.secondary;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(ship.x + Math.cos(ship.angle) * 20, ship.y + Math.sin(ship.angle) * 20);
      context.lineTo(ship.x + Math.cos(ship.angle + 2.4) * 14, ship.y + Math.sin(ship.angle + 2.4) * 14);
      context.lineTo(ship.x + Math.cos(ship.angle - 2.4) * 14, ship.y + Math.sin(ship.angle - 2.4) * 14);
      context.closePath();
      context.stroke();

      if (controlsRef.current.thrust) {
        context.strokeStyle = analysis.colorPalette.accent;
        context.beginPath();
        context.moveTo(ship.x + Math.cos(ship.angle + Math.PI) * 20, ship.y + Math.sin(ship.angle + Math.PI) * 20);
        context.lineTo(ship.x + Math.cos(ship.angle + Math.PI + 0.3) * 10, ship.y + Math.sin(ship.angle + Math.PI + 0.3) * 10);
        context.lineTo(ship.x + Math.cos(ship.angle + Math.PI - 0.3) * 10, ship.y + Math.sin(ship.angle + Math.PI - 0.3) * 10);
        context.closePath();
        context.stroke();
      }

      bullets
        .filter((bullet) => bullet.life > 0)
        .forEach((bullet) => {
          context.beginPath();
          context.arc(bullet.x, bullet.y, 3, 0, Math.PI * 2);
          context.fillStyle = '#f8fafc';
          context.fill();
        });

      asteroids.forEach((asteroid) => {
        context.beginPath();
        context.arc(asteroid.x, asteroid.y, asteroid.radius, 0, Math.PI * 2);
        context.strokeStyle = analysis.colorPalette.primary;
        context.stroke();
      });
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') controlsRef.current.left = true;
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') controlsRef.current.right = true;
      if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') controlsRef.current.thrust = true;
      if (event.key === ' ') controlsRef.current.fire = true;
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') controlsRef.current.left = false;
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') controlsRef.current.right = false;
      if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') controlsRef.current.thrust = false;
      if (event.key === ' ') controlsRef.current.fire = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    loop(previous);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [analysis.colorPalette, highScore, restartKey]);

  const setControl = (key: keyof typeof initialControls, value: boolean) => {
    controlsRef.current[key] = value;
  };

  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter} className="bg-[#041018]">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="absolute left-6 top-24 z-20 flex gap-4 font-mono text-sm text-white">
        <span>Score {score}</span>
        <span>Lives {lives}</span>
        <span>Level {level}</span>
      </div>
      <div className="absolute right-6 top-24 z-20 font-mono text-sm text-white/70">Best {highScore}</div>

      <div className="absolute bottom-24 left-1/2 z-20 flex -translate-x-1/2 gap-3 md:hidden">
        {([
          ['left', '◀'],
          ['thrust', '▲'],
          ['right', '▶'],
          ['fire', '●'],
        ] as const).map(([control, label]) => (
          <button
            key={control}
            type="button"
            onTouchStart={() => setControl(control, true)}
            onTouchEnd={() => setControl(control, false)}
            onMouseDown={() => setControl(control, true)}
            onMouseUp={() => setControl(control, false)}
            onMouseLeave={() => setControl(control, false)}
            className="glass h-14 w-14 text-lg text-white"
          >
            {label}
          </button>
        ))}
      </div>

      {gameOver ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55 px-4 text-center">
          <div className="glass max-w-lg px-6 py-8 text-white">
            <div className="font-playful text-5xl text-white">Game over</div>
            <div className="mt-3 font-mono text-xl">High score: {highScore}</div>
            <button
              type="button"
              onClick={() => setRestartKey((current) => current + 1)}
              className="mt-6 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm uppercase tracking-[0.3em] text-white"
            >
              Restart
            </button>
          </div>
        </div>
      ) : null}
    </ExperienceFrame>
  );
}
