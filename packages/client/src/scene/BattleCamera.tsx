import { PerspectiveCamera } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';

export interface BattleCameraApi {
  shake: (intensity: number, ms: number) => void;
}

const BASE = new THREE.Vector3(0, 3.2, 9.5);
const LOOK = new THREE.Vector3(0, 1.2, 0);

export const BattleCamera = forwardRef<BattleCameraApi>(function BattleCamera(_, ref) {
  const cam = useRef<THREE.PerspectiveCamera>(null);
  const shakeRef = useRef({ until: 0, power: 0 });

  useImperativeHandle(ref, () => ({
    shake: (intensity, ms) => {
      shakeRef.current = { until: performance.now() + ms, power: intensity };
    },
  }));

  useFrame(() => {
    const c = cam.current;
    if (!c) return;
    const now = performance.now();
    let offset = new THREE.Vector3();
    if (now < shakeRef.current.until) {
      const k = shakeRef.current.power;
      offset.set(
        (Math.random() - 0.5) * k,
        (Math.random() - 0.5) * k * 0.5,
        (Math.random() - 0.5) * k * 0.2,
      );
    }
    c.position.copy(BASE).add(offset);
    c.lookAt(LOOK);
  });

  return (
    <PerspectiveCamera
      ref={cam}
      makeDefault
      position={BASE.toArray()}
      fov={42}
      near={0.1}
      far={120}
    />
  );
});