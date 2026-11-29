import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

export function TorchLight({ position }: { position: [number, number, number] }) {
  const light = useRef<THREE.PointLight>(null);
  const flame = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#ff9f3a'),
        transparent: true,
        opacity: 0.85,
      }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const flicker = 1.6 + Math.sin(t * 12) * 0.25 + Math.sin(t * 29) * 0.12;
    if (light.current) light.current.intensity = flicker;
    if (flame.current) {
      flame.current.scale.y = 1 + Math.sin(t * 18) * 0.15;
    }
  });

  return (
    <group position={position}>
      <mesh ref={flame} material={mat} position={[0, 0.25, 0]}>
        <sphereGeometry args={[0.12, 8, 8]} />
      </mesh>
      <pointLight ref={light} color="#ffb347" intensity={1.7} distance={8} decay={2} castShadow />
    </group>
  );
}