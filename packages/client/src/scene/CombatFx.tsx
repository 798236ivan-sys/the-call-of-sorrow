import { useFrame } from '@react-three/fiber';
import { useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import type { AttackVisualLevel } from '@cos/shared';

export interface CombatFxApi {
  slash: (level: AttackVisualLevel, x: number, y: number, z: number) => void;
  shieldBurst: (x: number, y: number, z: number) => void;
  clashSparks: (x: number, y: number, z: number) => void;
}

interface Burst {
  mesh: THREE.Mesh;
  life: number;
  max: number;
  kind: 'slash' | 'shield' | 'clash';
  level?: AttackVisualLevel;
}

const tmpColor = new THREE.Color();

export const CombatFx = forwardRef<CombatFxApi>(function CombatFx(_, ref) {
  const root = useRef<THREE.Group>(null);
  const bursts = useRef<Burst[]>([]);

  const addBurst = (b: Omit<Burst, 'mesh' | 'life'> & { mesh: THREE.Mesh }) => {
    b.mesh.visible = true;
    root.current?.add(b.mesh);
    bursts.current.push({ ...b, life: 0 });
  };

  useImperativeHandle(ref, () => ({
    slash: (level, x, y, z) => {
      const mesh = new THREE.Mesh(
        new THREE.RingGeometry(0.35, 0.55, 24),
        new THREE.MeshBasicMaterial({
          color: level === 3 ? '#8ff6ff' : level === 2 ? '#ffd27a' : '#fff2c2',
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
        }),
      );
      mesh.position.set(x, y, z);
      addBurst({ mesh, max: level === 3 ? 0.45 : level === 2 ? 0.35 : 0.25, kind: 'slash', level });
    },
    shieldBurst: (x, y, z) => {
      const mesh = new THREE.Mesh(
        new THREE.CircleGeometry(0.9, 32),
        new THREE.MeshBasicMaterial({
          color: '#7ae3ff',
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
        }),
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, y, z);
      addBurst({ mesh, max: 0.5, kind: 'shield' });
    },
    clashSparks: (x, y, z) => {
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.25, 1),
        new THREE.MeshBasicMaterial({ color: '#ffe8a6', wireframe: true, transparent: true, opacity: 1 }),
      );
      mesh.position.set(x, y, z);
      addBurst({ mesh, max: 0.55, kind: 'clash' });
    },
  }));

  useFrame((_, dt) => {
    const alive: Burst[] = [];
    for (const b of bursts.current) {
      b.life += dt;
      const t = b.life / b.max;
      if (t >= 1) {
        root.current?.remove(b.mesh);
        b.mesh.geometry.dispose();
        (b.mesh.material as THREE.Material).dispose();
        continue;
      }
      const alpha = 1 - t;
      const mat = b.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = alpha * (b.kind === 'shield' ? 0.45 : 0.9);
      if (b.kind === 'slash') {
        const scale = (b.level ?? 1) * (1 + t * 2);
        b.mesh.scale.set(scale, scale, scale);
      } else if (b.kind === 'clash') {
        b.mesh.scale.setScalar(1 + t * 1.2);
      } else {
        b.mesh.scale.set(1 + t * 0.6, 1, 1 + t * 0.6);
      }
      if (b.kind === 'slash' && b.level === 3) {
        tmpColor.setHSL(0.52, 0.8, 0.55 + t * 0.2);
        mat.color.copy(tmpColor);
      }
      alive.push(b);
    }
    bursts.current = alive;
  });

  return <group ref={root} />;
});