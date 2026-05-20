import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const RotatingBox = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.x += 0.0015;
      meshRef.current.rotation.y += 0.0025;
    }
  });
  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color="#00e5ff" metalness={0.6} roughness={0.2} />
    </mesh>
  );
};

export default function ThreeBackground() {
  // ensure canvas covers full viewport and stays behind content
  return (
    <div className="absolute inset-0 pointer-events-none -z-10">
      <Canvas camera={{ position: [0, 0, 8] }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} />
        <RotatingBox />
      </Canvas>
    </div>
  );
}
