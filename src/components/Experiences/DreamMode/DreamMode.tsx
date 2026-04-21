import { Float, MeshDistortMaterial, Sparkles, Stars } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion } from 'framer-motion';
import { useRef } from 'react';
import type { Mesh } from 'three';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import type { ExperienceProps } from '@/types';

function DreamScene({ analysis }: Pick<ExperienceProps, 'analysis'>) {
  const knotRef = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (!knotRef.current) {
      return;
    }

    knotRef.current.rotation.x += delta * 0.4;
    knotRef.current.rotation.y += delta * 0.65;
    state.camera.position.x = state.pointer.x * 0.8;
    state.camera.position.y = state.pointer.y * 0.5;
  });

  return (
    <>
      <color attach="background" args={['#090312']} />
      <ambientLight intensity={0.6} />
      <pointLight position={[0, 2, 3]} intensity={1.9} color={analysis.colorPalette.accent} />
      <Stars radius={80} depth={50} count={2600} factor={5} saturation={1} fade speed={0.9} />
      <Sparkles count={120} scale={10} size={6} speed={0.8} color={analysis.colorPalette.secondary} />
      <Float speed={1.4} rotationIntensity={0.8} floatIntensity={1.2}>
        <mesh ref={knotRef}>
          <torusKnotGeometry args={[1.5, 0.48, 220, 18]} />
          <MeshDistortMaterial
            color={analysis.colorPalette.primary}
            emissive={analysis.colorPalette.secondary}
            emissiveIntensity={0.5}
            roughness={0.1}
            metalness={0.2}
            distort={0.45}
            speed={2.6}
          />
        </mesh>
      </Float>
    </>
  );
}

export default function DreamMode({ analysis, onReset, onFeelBetter }: ExperienceProps) {
  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter} className="bg-[#090312]">
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 0, 5], fov: 58 }}>
          <DreamScene analysis={analysis} />
        </Canvas>
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_35%),linear-gradient(180deg,transparent,rgba(0,0,0,0.55))]" />
      <div className="relative z-20 flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center text-white">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass max-w-3xl px-8 py-8"
        >
          <div className="mb-3 text-xs uppercase tracking-[0.5em] text-fuchsia-200/65">Dream mode</div>
          <div className="font-display text-4xl italic sm:text-5xl">{analysis.affirmation}</div>
          <p className="mt-4 text-white/70">
            You unlocked Moodscape&apos;s secret world by staying with yourself three times in a row.
          </p>
        </motion.div>
      </div>
    </ExperienceFrame>
  );
}
