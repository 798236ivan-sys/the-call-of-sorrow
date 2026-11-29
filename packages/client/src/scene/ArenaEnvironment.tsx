import { Sparkles } from '@react-three/drei';
import { useMemo } from 'react';
import { ArenaProp, ARENA_ASSETS } from './ArenaProp.js';
import { TorchLight } from './TorchLight.js';

const HEX_R = 1.0;
const HEX_W = Math.sqrt(3) * HEX_R;

export function ArenaEnvironment() {
  const floorTiles = useMemo(() => {
    const tiles: { key: string; x: number; z: number }[] = [];
    for (let row = -3; row <= 3; row++) {
      for (let col = -4; col <= 4; col++) {
        const x = col * HEX_W + (row % 2) * (HEX_W / 2);
        const z = row * (HEX_R * 1.5);
        tiles.push({ key: `${row}_${col}`, x, z });
      }
    }
    return tiles;
  }, []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <circleGeometry args={[9, 64]} />
        <shadowMaterial transparent opacity={0.38} color="#000000" />
      </mesh>
      {floorTiles.map((t) => (
        <ArenaProp
          key={t.key}
          url={ARENA_ASSETS.hexGrass}
          position={[t.x, -0.05, t.z]}
          scale={0.42}
        />
      ))}

      <ArenaProp url={ARENA_ASSETS.hexGrassBottom} position={[0, -0.2, 0]} scale={0.5} />

      {/* Колизейные стены */}
      <ArenaProp url={ARENA_ASSETS.wallStraight} position={[0, 0, -5.2]} scale={0.42} />
      <ArenaProp url={ARENA_ASSETS.wallStraight} position={[0, 0, 5.2]} rotation={[0, Math.PI, 0]} scale={0.42} />
      <ArenaProp url={ARENA_ASSETS.wallStraight} position={[-7.2, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.42} />
      <ArenaProp url={ARENA_ASSETS.wallStraight} position={[7.2, 0, 0]} rotation={[0, -Math.PI / 2, 0]} scale={0.42} />
      <ArenaProp url={ARENA_ASSETS.wallCornerA} position={[-7.2, 0, -5.2]} rotation={[0, 0, 0]} scale={0.42} />
      <ArenaProp url={ARENA_ASSETS.wallCornerB} position={[7.2, 0, -5.2]} rotation={[0, Math.PI / 2, 0]} scale={0.42} />
      <ArenaProp url={ARENA_ASSETS.wallCornerA} position={[7.2, 0, 5.2]} rotation={[0, Math.PI, 0]} scale={0.42} />
      <ArenaProp url={ARENA_ASSETS.wallCornerB} position={[-7.2, 0, 5.2]} rotation={[0, -Math.PI / 2, 0]} scale={0.42} />
      <ArenaProp url={ARENA_ASSETS.wallGate} position={[-7.2, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.42} />

      <ArenaProp url={ARENA_ASSETS.stageA} position={[-5.5, 0, -4]} scale={0.38} />
      <ArenaProp url={ARENA_ASSETS.stageB} position={[5.5, 0, -4]} scale={0.38} />
      <ArenaProp url={ARENA_ASSETS.weaponrack} position={[-5.8, 0, 3.8]} rotation={[0, 0.6, 0]} scale={0.45} />
      <ArenaProp url={ARENA_ASSETS.target} position={[5.8, 0, 3.8]} rotation={[0, -0.5, 0]} scale={0.45} />
      <ArenaProp url={ARENA_ASSETS.barrel} position={[-2.2, 0, 4.5]} scale={0.5} />
      <ArenaProp url={ARENA_ASSETS.crate} position={[2.3, 0, 4.4]} scale={0.48} />
      <ArenaProp url={ARENA_ASSETS.rock} position={[0, 0, -4.8]} scale={0.55} />
      <ArenaProp url={ARENA_ASSETS.flagRed} position={[-6.5, 0, 4.8]} scale={0.5} />
      <ArenaProp url={ARENA_ASSETS.flagBlue} position={[6.5, 0, 4.8]} scale={0.5} />

      <TorchLight position={[-6.8, 2.4, -4.8]} />
      <TorchLight position={[6.8, 2.4, -4.8]} />
      <TorchLight position={[-6.8, 2.4, 4.8]} />
      <TorchLight position={[6.8, 2.4, 4.8]} />

      <Sparkles count={80} size={2.2} scale={[14, 3, 10]} position={[0, 2, 0]} speed={0.22} opacity={0.35} color="#c9a66a" />
    </group>
  );
}