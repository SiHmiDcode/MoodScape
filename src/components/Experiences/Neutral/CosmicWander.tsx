import { Float, Text } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { BufferAttribute, Points } from 'three';
import { ExperienceFrame } from '@/components/Shared/ExperienceFrame';
import type { ExperienceProps } from '@/types';

function Tunnel({ analysis }: Pick<ExperienceProps, 'analysis'>) {
  const pointsRef = useRef<Points>(null);
  const positions = useMemo(() => {
    const buffer = new Float32Array(5000 * 3);
    for (let index = 0; index < 5000; index += 1) {
      const radius = 8 + Math.random() * 16;
      const angle = Math.random() * Math.PI * 2;
      buffer[index * 3] = Math.cos(angle) * radius;
      buffer[index * 3 + 1] = Math.sin(angle) * radius;
      buffer[index * 3 + 2] = -Math.random() * 200;
    }
    return buffer;
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) {
      return;
    }

    const attribute = pointsRef.current.geometry.attributes.position as BufferAttribute;
    for (let index = 0; index < attribute.count; index += 1) {
      let z = attribute.getZ(index) + 45 * delta;
      if (z > 6) {
        z = -200;
      }
      attribute.setZ(index, z);
    }
    attribute.needsUpdate = true;

    state.camera.position.x = state.pointer.x * 1.2;
    state.camera.position.y = state.pointer.y * 0.7;
  });

  return (
    <>
      <color attach="background" args={['#02030b']} />
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 0, 4]} intensity={1.1} color={analysis.colorPalette.secondary} />
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.1} color="#f8fafc" transparent opacity={0.8} />
      </points>
      <Float floatIntensity={0.8} speed={1.4}>
        <Text position={[0, 0, -16]} color={analysis.colorPalette.accent} fontSize={1.1} anchorX="center">
          {analysis.affirmation}
        </Text>
      </Float>
    </>
  );
}

export default function CosmicWander({ analysis, onReset, onFeelBetter }: ExperienceProps) {
  return (
    <ExperienceFrame analysis={analysis} onReset={onReset} onFeelBetter={onFeelBetter} className="bg-[#02030b]">
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 0, 5], fov: 65 }}>
          <Tunnel analysis={analysis} />
        </Canvas>
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent,rgba(0,0,0,0.38))]" />
    </ExperienceFrame>
  );
}
