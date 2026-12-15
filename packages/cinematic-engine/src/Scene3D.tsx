'use client';

import React, { Component, useRef } from 'react';
import { Canvas, useFrame, type ThreeElements } from '@react-three/fiber';
import { Environment, Float, MeshDistortMaterial, OrbitControls, Sparkles } from '@react-three/drei';
import type * as THREE from 'three';

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

export type ThreeDPreset =
  | 'torus-luxury'
  | 'cyber-sphere'
  | 'crystal-prism'
  | 'automotive-sculpture'
  | 'architectural-monolith'
  | 'neural-core';

interface SculptureProps {
  preset: ThreeDPreset;
  accentColor: string;
  secondaryColor: string;
}

function SculptureMesh({ preset, accentColor, secondaryColor }: SculptureProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.28;
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.4) * 0.14;
  });

  return (
    <Float speed={1.8} rotationIntensity={0.45} floatIntensity={0.7}>
      <group ref={groupRef}>
        {preset === 'torus-luxury' && (
          <>
            <mesh castShadow receiveShadow>
              <torusKnotGeometry args={[1.15, 0.34, 220, 36]} />
              <meshStandardMaterial color={accentColor} metalness={0.92} roughness={0.14} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[2.1, 0.025, 16, 100]} />
              <meshStandardMaterial color={secondaryColor} metalness={0.85} roughness={0.2} />
            </mesh>
          </>
        )}

        {preset === 'cyber-sphere' && (
          <>
            <mesh>
              <icosahedronGeometry args={[1.4, 3]} />
              <MeshDistortMaterial
                color={accentColor}
                distort={0.35}
                speed={2.2}
                roughness={0.18}
                metalness={0.8}
              />
            </mesh>
            <mesh>
              <icosahedronGeometry args={[1.85, 1]} />
              <meshBasicMaterial color={secondaryColor} wireframe transparent opacity={0.32} />
            </mesh>
          </>
        )}

        {preset === 'crystal-prism' && (
          <mesh>
            <octahedronGeometry args={[1.55, 0]} />
            <meshPhysicalMaterial
              color={accentColor}
              metalness={0.15}
              roughness={0.05}
              transmission={0.65}
              thickness={1.2}
              ior={1.5}
            />
          </mesh>
        )}

        {preset === 'automotive-sculpture' && (
          <>
            <mesh scale={[1.8, 0.55, 0.9]}>
              <capsuleGeometry args={[0.75, 1.4, 16, 32]} />
              <meshStandardMaterial color={accentColor} metalness={0.95} roughness={0.12} />
            </mesh>
            <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[2.0, 0.03, 16, 100]} />
              <meshStandardMaterial color={secondaryColor} emissive={secondaryColor} emissiveIntensity={0.6} />
            </mesh>
          </>
        )}

        {preset === 'architectural-monolith' && (
          <group>
            <mesh position={[-0.6, 0.1, 0]}>
              <boxGeometry args={[0.7, 2.5, 0.7]} />
              <meshStandardMaterial color={accentColor} metalness={0.65} roughness={0.28} />
            </mesh>
            <mesh position={[0.45, -0.25, 0.35]}>
              <boxGeometry args={[0.9, 1.7, 0.9]} />
              <meshStandardMaterial color={secondaryColor} metalness={0.4} roughness={0.45} />
            </mesh>
          </group>
        )}

        {preset === 'neural-core' && (
          <>
            <mesh>
              <sphereGeometry args={[1.05, 48, 48]} />
              <MeshDistortMaterial
                color={accentColor}
                distort={0.45}
                speed={3}
                metalness={0.75}
                roughness={0.15}
              />
            </mesh>
            <mesh rotation={[0.6, 0.3, 0]}>
              <torusGeometry args={[1.75, 0.025, 16, 96]} />
              <meshStandardMaterial color={secondaryColor} emissive={secondaryColor} emissiveIntensity={0.9} />
            </mesh>
            <mesh rotation={[-0.6, 0.8, 0]}>
              <torusGeometry args={[2.05, 0.02, 16, 96]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.7} />
            </mesh>
          </>
        )}
      </group>
    </Float>
  );
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export interface Scene3DProps {
  preset?: ThreeDPreset;
  accentColor?: string;
  secondaryColor?: string;
  interactive?: boolean;
  className?: string;
}

export function Hero3DScene({
  preset = 'torus-luxury',
  accentColor = '#D4AF37',
  secondaryColor = '#F5E1A4',
  interactive = false,
  className = 'h-full w-full',
}: Scene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = React.useState(true);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const fallback = (
    <div
      className={`flex items-center justify-center ${className}`}
      style={{
        background: `radial-gradient(circle at center, ${accentColor}33 0%, transparent 65%)`,
      }}
    >
      <div
        className="h-44 w-44 rounded-full blur-2xl"
        style={{ backgroundColor: `${accentColor}44` }}
      />
    </div>
  );

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div ref={containerRef} className={className}>
        <Canvas
          camera={{ position: [0, 0, 5.2], fov: 42 }}
          dpr={[1, 2]}
          frameloop={!inView || reducedMotion ? 'demand' : 'always'}
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[5, 5, 5]} intensity={1.8} color={secondaryColor} />
          <pointLight position={[-4, -3, 3]} intensity={1.2} color={accentColor} />
          <SculptureMesh preset={preset} accentColor={accentColor} secondaryColor={secondaryColor} />
          <Sparkles count={48} scale={6} size={1.8} speed={0.35} color={accentColor} />
          <Environment preset="city" />
          {interactive && (
            <OrbitControls enableZoom={false} enablePan={false} autoRotate={!reducedMotion} autoRotateSpeed={0.8} />
          )}
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}

export function Product3DShowcase(props: Scene3DProps) {
  return <Hero3DScene {...props} interactive />;
}
