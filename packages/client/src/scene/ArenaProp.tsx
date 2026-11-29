import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';

const ARENA_BASE = '/models/arena';

export const ARENA_ASSETS = {
  hexGrass: `${ARENA_BASE}/tiles/base/hex_grass.gltf`,
  hexGrassBottom: `${ARENA_BASE}/tiles/base/hex_grass_bottom.gltf`,
  wallStraight: `${ARENA_BASE}/buildings/neutral/wall_straight.gltf`,
  wallCornerA: `${ARENA_BASE}/buildings/neutral/wall_corner_A_outside.gltf`,
  wallCornerB: `${ARENA_BASE}/buildings/neutral/wall_corner_B_outside.gltf`,
  wallGate: `${ARENA_BASE}/buildings/neutral/wall_straight_gate.gltf`,
  stageA: `${ARENA_BASE}/buildings/neutral/building_stage_A.gltf`,
  stageB: `${ARENA_BASE}/buildings/neutral/building_stage_B.gltf`,
  weaponrack: `${ARENA_BASE}/decoration/props/weaponrack.gltf`,
  target: `${ARENA_BASE}/decoration/props/target.gltf`,
  barrel: `${ARENA_BASE}/decoration/props/barrel.gltf`,
  flagRed: `${ARENA_BASE}/decoration/props/flag_red.gltf`,
  flagBlue: `${ARENA_BASE}/decoration/props/flag_blue.gltf`,
  crate: `${ARENA_BASE}/decoration/props/crate_A_big.gltf`,
  rock: `${ARENA_BASE}/decoration/nature/rock_single_D.gltf`,
} as const;

interface ArenaPropProps {
  url: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

export function ArenaProp({ url, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }: ArenaPropProps) {
  const { scene } = useGLTF(url);
  const clone = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <primitive object={clone} />
    </group>
  );
}

Object.values(ARENA_ASSETS).forEach((u) => useGLTF.preload(u));