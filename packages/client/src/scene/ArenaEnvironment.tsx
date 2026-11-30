import { ContactShadows, Sparkles } from '@react-three/drei';
import { useMemo } from 'react';
import { ArenaProp, ARENA_ASSETS } from './ArenaProp.js';
import { TorchLight } from './TorchLight.js';

const TILE_SCALE = 0.5;
const HEX_R = 1;

function axialToWorld(q: number, r: number): [number, number] {
  const x = HEX_R * Math.sqrt(3) * (q + r / 2) * TILE_SCALE;
  const z = HEX_R * 1.5 * r * TILE_SCALE;
  return [x, z];
}

export function ArenaEnvironment() {
  const floorTiles = useMemo(() => {
    const out: { key: string; x: number; z: number }[] = [];
    for (let q = -2; q <= 2; q++) {
      for (let r = -2; r <= 2; r++) {
        if (Math.abs(q + r) > 2) continue;
        const [x, z] = axialToWorld(q, r);
        out.push({ key: `${q}_${r}`, x, z });
      }
    }
    return out;
  }, []);

  const wallScale = TILE_SCALE;
  const wallZ = 4.35;
  const wallX = 5.85;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} receiveShadow>
        <circleGeometry args={[5.8, 48]} />
        <meshStandardMaterial color="#2d3d28" roughness={0.95} metalness={0.05} />
      </mesh>

      <ArenaProp url={ARENA_ASSETS.hexGrassBottom} position={[0, -0.06, 0]} scale={2.15} />

      {floorTiles.map((t) => (
        <ArenaProp
          key={t.key}
          url={ARENA_ASSETS.hexGrass}
          position={[t.x, 0, t.z]}
          scale={TILE_SCALE}
        />
      ))}

      <ArenaProp url={ARENA_ASSETS.wallStraight} position={[0, 0, -wallZ]} scale={wallScale} />
      <ArenaProp url={ARENA_ASSETS.wallStraight} position={[0, 0, wallZ]} rotation={[0, Math.PI, 0]} scale={wallScale} />
      <ArenaProp url={ARENA_ASSETS.wallStraight} position={[-wallX, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={wallScale} />
      <ArenaProp url={ARENA_ASSETS.wallStraight} position={[wallX, 0, 0]} rotation={[0, -Math.PI / 2, 0]} scale={wallScale} />
      <ArenaProp url={ARENA_ASSETS.wallCornerA} position={[-wallX, 0, -wallZ]} scale={wallScale} />
      <ArenaProp url={ARENA_ASSETS.wallCornerB} position={[wallX, 0, -wallZ]} rotation={[0, Math.PI / 2, 0]} scale={wallScale} />
      <ArenaProp url={ARENA_ASSETS.wallCornerA} position={[wallX, 0, wallZ]} rotation={[0, Math.PI, 0]} scale={wallScale} />
      <ArenaProp url={ARENA_ASSETS.wallCornerB} position={[-wallX, 0, wallZ]} rotation={[0, -Math.PI / 2, 0]} scale={wallScale} />
      <ArenaProp url={ARENA_ASSETS.wallGate} position={[0, 0, wallZ]} rotation={[0, 0, 0]} scale={wallScale} />

      <ArenaProp url={ARENA_ASSETS.flagRed} position={[-wallX + 0.6, 0, -wallZ + 0.8]} scale={wallScale} />
      <ArenaProp url={ARENA_ASSETS.flagBlue} position={[wallX - 0.6, 0, -wallZ + 0.8]} scale={wallScale} />
      <ArenaProp url={ARENA_ASSETS.weaponrack} position={[-wallX + 0.5, 0, wallZ - 0.6]} rotation={[0, 0.2, 0]} scale={wallScale * 1.05} />
      <ArenaProp url={ARENA_ASSETS.target} position={[wallX - 0.5, 0, wallZ - 0.6]} rotation={[0, -0.2, 0]} scale={wallScale * 1.05} />

      <TorchLight position={[-wallX + 0.3, 2.1, -wallZ + 0.5]} />
      <TorchLight position={[wallX - 0.3, 2.1, -wallZ + 0.5]} />
      <TorchLight position={[-wallX + 0.3, 2.1, wallZ - 0.5]} />
      <TorchLight position={[wallX - 0.3, 2.1, wallZ - 0.5]} />

      <Sparkles count={45} size={2} scale={[10, 2.5, 8]} position={[0, 1.8, 0]} speed={0.18} opacity={0.28} color="#e8c07a" />

      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.45}
        scale={12}
        blur={2.2}
        far={4.5}
        resolution={512}
        color="#000000"
      />
    </group>
  );
}