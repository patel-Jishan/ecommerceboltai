import { Suspense, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Html } from '@react-three/drei';
import type { Mesh, Group } from 'three';

function Torus({ position, color, speed }: { position: [number, number, number]; color: string; speed: number }) {
  const ref = useRef<Mesh>(null);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.x += delta * speed;
    ref.current.rotation.y += delta * speed * 0.6;
  });
  return (
    <mesh ref={ref} position={position} castShadow>
      <torusGeometry args={[0.95, 0.32, 48, 128]} />
      <meshStandardMaterial color={color} metalness={0.95} roughness={0.12} />
    </mesh>
  );
}

function Icosahedron({ position, color }: { position: [number, number, number]; color: string }) {
  const ref = useRef<Mesh>(null);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.z += delta * 0.3;
    ref.current.rotation.x += delta * 0.15;
  });
  return (
    <mesh ref={ref} position={position}>
      <icosahedronGeometry args={[0.7, 0]} />
      <meshStandardMaterial color={color} metalness={0.9} roughness={0.15} flatShading />
    </mesh>
  );
}

function Scene() {
  const group = useRef<Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    const { x, y } = state.pointer;
    group.current.rotation.y += (x * 0.35 - group.current.rotation.y) * 0.05;
    group.current.rotation.x += (y * 0.18 - group.current.rotation.x) * 0.05;
  });
  return (
    <group ref={group}>
      <Float speed={1.6} rotationIntensity={0.7} floatIntensity={1.4}>
        <Torus position={[0, 0.2, 0]} color="#ff5a1f" speed={0.5} />
      </Float>
      <Float speed={1.2} rotationIntensity={0.5} floatIntensity={1.2}>
        <Torus position={[-2.4, -0.7, -1.6]} color="#2a2a30" speed={-0.4} />
      </Float>
      <Float speed={2} rotationIntensity={0.8} floatIntensity={1.6}>
        <Icosahedron position={[2.5, 1.1, -1.2]} color="#c9c4bc" />
      </Float>
      <Float speed={1.4} rotationIntensity={0.4} floatIntensity={1}>
        <Icosahedron position={[1.8, -1.4, -2]} color="#8a8a93" />
      </Float>
      <Environment preset="studio" />
      <directionalLight position={[4, 6, 4]} intensity={1.4} castShadow />
      <spotLight position={[-6, 4, 2]} intensity={40} angle={0.5} penumbra={1} color="#ff5a1f" />
      <Html position={[-3.2, 2.1, -3]} center>
        <div className="h-px w-24 bg-ink/20" />
      </Html>
    </group>
  );
}

export default function HeroCanvas() {
  const [ready, setReady] = useState(false);
  return (
    <div className="absolute inset-0" aria-hidden>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.6, 6.2], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={() => setReady(true)}
        style={{ opacity: ready ? 1 : 0, transition: 'opacity 1.2s ease' }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}
