import { Float, Stars } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import type { MoodAnalysis } from '@/types';

interface BackgroundProps {
  analysis: MoodAnalysis | null;
}

function AuroraField({ analysis }: BackgroundProps) {
  const groupRef = useRef<Group>(null);
  const spheres = useMemo(
    () =>
      Array.from({ length: 14 }, (_, index) => ({
        key: index,
        position: [
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 9,
          (Math.random() - 0.5) * 10,
        ] as const,
        scale: 0.3 + Math.random() * 1.6,
      })),
    [],
  );

  useFrame((state) => {
    if (!groupRef.current) {
      return;
    }

    groupRef.current.rotation.x = state.pointer.y * 0.12;
    groupRef.current.rotation.y = state.pointer.x * 0.2;
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.7} />
      <pointLight
        color={analysis?.colorPalette.accent ?? '#f59e0b'}
        position={[0, 2, 5]}
        intensity={1.7}
      />
      <Stars radius={120} depth={80} count={5000} factor={5} saturation={0} fade speed={0.4} />
      {spheres.map((sphere) => (
        <Float key={sphere.key} speed={1.2 + sphere.key * 0.08} rotationIntensity={0.15}>
          <mesh position={sphere.position} scale={sphere.scale}>
            <sphereGeometry args={[1, 28, 28]} />
            <meshBasicMaterial
              color={sphere.key % 2 === 0 ? analysis?.colorPalette.primary ?? '#7c3aed' : analysis?.colorPalette.secondary ?? '#4a90d9'}
              transparent
              opacity={0.08}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export function Background({ analysis }: BackgroundProps) {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10">
      <Canvas camera={{ position: [0, 0, 6], fov: 60 }}>
        <color attach="background" args={[analysis?.colorPalette.background ?? '#05050f']} />
        <AuroraField analysis={analysis} />
      </Canvas>
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 20% 20%, ${analysis?.colorPalette.primary ?? '#7c3aed'}22, transparent 30%), radial-gradient(circle at 80% 10%, ${analysis?.colorPalette.secondary ?? '#4a90d9'}22, transparent 32%), radial-gradient(circle at 50% 100%, ${analysis?.colorPalette.accent ?? '#f59e0b'}18, transparent 40%)`,
        }}
      />
    </div>
  );
}
