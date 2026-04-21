import { Float } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { BufferAttribute, Group, Points } from 'three';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import type { ExperienceProps } from '@/types';

function RainScene({
  accent,
  primary,
  intensity,
  flashing,
}: {
  accent: string;
  primary: string;
  intensity: number;
  flashing: boolean;
}) {
  const pointsRef = useRef<Points>(null);
  const groupRef = useRef<Group>(null);

  const positions = useMemo(() => {
    const buffer = new Float32Array(4000 * 3);
    for (let index = 0; index < 4000; index += 1) {
      buffer[index * 3] = (Math.random() - 0.5) * 30;
      buffer[index * 3 + 1] = Math.random() * 24 - 10;
      buffer[index * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    return buffer;
  }, []);

  useFrame((state, delta) => {
    if (pointsRef.current) {
      const attribute = pointsRef.current.geometry.attributes.position as BufferAttribute;
      for (let index = 0; index < attribute.count; index += 1) {
        const nextY = attribute.getY(index) - (8 + intensity * 0.25) * delta;
        attribute.setY(index, nextY < -12 ? 12 : nextY);
      }
      attribute.needsUpdate = true;
    }

    if (groupRef.current) {
      groupRef.current.rotation.x = state.pointer.y * 0.12;
      groupRef.current.rotation.y = state.pointer.x * 0.16;
    }

    state.camera.position.z = 7 - Math.sin(state.clock.elapsedTime * 0.14) * 0.35;
  });

  return (
    <group ref={groupRef}>
      <color attach="background" args={['#05070f']} />
      <fog attach="fog" args={['#05070f', 8, 26]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[0, 4, 3]} intensity={0.45} color="#d7ecff" />
      <pointLight position={[0, 6, 4]} intensity={flashing ? 8 : 0.3} color="#f8fafc" />

      <Float speed={1.2} floatIntensity={0.45}>
        <mesh position={[0, -2.6, -5]}>
          <boxGeometry args={[4.6, 4.8, 1.8]} />
          <meshStandardMaterial color="#0d111a" />
        </mesh>
        <mesh position={[0, -1.7, -3.8]}>
          <planeGeometry args={[1.5, 1.9]} />
          <meshBasicMaterial color={accent} transparent opacity={0.88} />
        </mesh>
      </Float>

      <mesh position={[0, 2.9, -4]}>
        <sphereGeometry args={[2.8, 32, 32]} />
        <meshBasicMaterial color={primary} transparent opacity={0.08} />
      </mesh>
      <mesh position={[-2.6, 1.1, -4.6]} scale={[1.4, 0.7, 1]}>
        <sphereGeometry args={[2.2, 32, 32]} />
        <meshBasicMaterial color="#cad7ff" transparent opacity={0.08} />
      </mesh>

      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.05} color="#9dd6ff" transparent opacity={0.8} />
      </points>
    </group>
  );
}

export default function RainWorld({ analysis, onReset, onFeelBetter }: ExperienceProps) {
  const [typedAffirmation, setTypedAffirmation] = useState('');
  const [flashing, setFlashing] = useState(false);

  useEffect(() => {
    let index = 0;
    setTypedAffirmation('');
    const interval = window.setInterval(() => {
      index += 1;
      setTypedAffirmation(analysis.affirmation.slice(0, index));
      if (index >= analysis.affirmation.length) {
        window.clearInterval(interval);
      }
    }, 36);

    return () => window.clearInterval(interval);
  }, [analysis.affirmation]);

  useEffect(() => {
    if (analysis.intensity <= 7) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setFlashing(true);
      window.setTimeout(() => setFlashing(false), 180);
    }, 4200);

    return () => window.clearInterval(interval);
  }, [analysis.intensity]);

  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter} className="bg-[#05070f]">
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 0, 7], fov: 54 }}>
          <RainScene
            accent={analysis.colorPalette.accent}
            primary={analysis.colorPalette.primary}
            intensity={analysis.intensity}
            flashing={flashing}
          />
        </Canvas>
      </div>

      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,8,18,0.2),rgba(4,8,18,0.82))]" />
      <div className="absolute bottom-20 left-1/2 z-20 w-[min(90vw,560px)] -translate-x-1/2">
        <div className="glass px-6 py-6 text-center text-white/90">
          <div className="mb-3 text-xs uppercase tracking-[0.4em] text-white/45">glow ahead</div>
          <p className="font-display text-2xl italic leading-relaxed text-white sm:text-3xl">
            {typedAffirmation}
            <span className="inline-block h-7 w-[2px] translate-y-1 bg-white/65 align-middle" />
          </p>
        </div>
      </div>
    </ExperienceFrame>
  );
}
