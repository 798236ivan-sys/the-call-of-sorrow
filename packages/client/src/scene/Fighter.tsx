import { useAnimations, useGLTF } from '@react-three/drei';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { PlayerSlot } from '@cos/shared';
import { ARENA_LAYOUT } from './arenaConstants.js';

export interface PlayOpts {
  loop?: boolean;
  timeScale?: number;
  fade?: number;
  clamp?: boolean;
}

export interface FighterApi {
  slot: PlayerSlot;
  role: 'knight' | 'barbarian';
  play: (clip: string, opts?: PlayOpts) => Promise<void>;
  moveTo: (x: number, z: number, duration: number) => Promise<void>;
  moveToward: (other: FighterApi, gap: number, duration: number) => Promise<void>;
  returnHome: (duration: number) => Promise<void>;
  getWorldPos: () => THREE.Vector3;
  resetPose: () => void;
  isAnimationReady: () => boolean;
}

interface FighterProps {
  slot: PlayerSlot;
  role: 'knight' | 'barbarian';
  modelUrl: string;
  home: [number, number, number];
  facingY: number;
  onReady?: (slot: PlayerSlot) => void;
}

export const Fighter = forwardRef<FighterApi, FighterProps>(function Fighter(
  { slot, role, modelUrl, home, facingY, onReady },
  ref,
) {
  const rig = useRef<THREE.Object3D>(null);
  const animReady = useRef(false);
  const { scene, animations } = useGLTF(modelUrl);
  const model = useMemo(() => {
    const root = cloneSkinned(scene) as THREE.Object3D;
    root.visible = false;
    root.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        if (o.material instanceof THREE.MeshStandardMaterial) {
          o.material.roughness = Math.min(1, o.material.roughness + 0.05);
          o.material.metalness = Math.max(0, o.material.metalness - 0.05);
        }
      }
    });
    return root;
  }, [scene]);

  const { actions, mixer } = useAnimations(animations, model);
  const moveRef = useRef<{
    from: THREE.Vector3;
    to: THREE.Vector3;
    t: number;
    dur: number;
    resolve?: () => void;
  } | null>(null);

  useEffect(() => {
    const idle = actions['2H_Melee_Idle'];
    if (!idle) return;
    idle.reset().setEffectiveWeight(1).fadeIn(0.08).play();
    idle.setLoop(THREE.LoopRepeat, Infinity);
    mixer.update(1 / 30);
    model.visible = true;
    animReady.current = true;
    onReady?.(slot);

    const breathTimer = window.setInterval(() => {
      if (moveRef.current) return;
      const breathe = actions.Idle;
      const combat = actions['2H_Melee_Idle'];
      if (!breathe || !combat) return;
      if (combat.isRunning() && combat.getEffectiveWeight() > 0.5) {
        combat.fadeOut(0.45);
        breathe.reset().fadeIn(0.45).play();
        breathe.setLoop(THREE.LoopRepeat, Infinity);
      } else {
        breathe.fadeOut(0.45);
        combat.reset().fadeIn(0.45).play();
        combat.setLoop(THREE.LoopRepeat, Infinity);
      }
    }, 9000);

    return () => {
      idle?.stop();
      window.clearInterval(breathTimer);
    };
  }, [actions, mixer, model, onReady, slot]);

  useFrame((_, dt) => {
    mixer.update(dt);
    const m = moveRef.current;
    const g = rig.current;
    if (!m || !g) return;
    m.t += dt;
    const p = Math.min(1, m.t / m.dur);
    const eased = 1 - (1 - p) ** 2;
    g.position.lerpVectors(m.from, m.to, eased);
    if (p >= 1) {
      moveRef.current = null;
      m.resolve?.();
    }
  });

  const playClip = (clip: string, opts: PlayOpts = {}): Promise<void> => {
    const action = actions[clip];
    if (!action) {
      console.warn(`[Fighter] missing clip: ${clip}`);
      return Promise.resolve();
    }
    const { loop = false, timeScale = 1, fade = 0.15, clamp = false } = opts;
    return new Promise((resolve) => {
      Object.values(actions).forEach((a) => {
        if (a && a !== action) a.fadeOut(fade);
      });
      action.reset();
      action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
      action.clampWhenFinished = clamp || !loop;
      action.setEffectiveTimeScale(timeScale);
      action.fadeIn(fade).play();
      if (loop) {
        resolve();
        return;
      }
      const onDone = (e: { action: THREE.AnimationAction }) => {
        if (e.action !== action) return;
        mixer.removeEventListener('finished', onDone);
        resolve();
      };
      mixer.addEventListener('finished', onDone);
    });
  };

  const moveTo = (x: number, z: number, duration: number): Promise<void> => {
    const g = rig.current;
    if (!g) return Promise.resolve();
    return new Promise((resolve) => {
      moveRef.current = {
        from: g.position.clone(),
        to: new THREE.Vector3(x, home[1], z),
        t: 0,
        dur: duration,
        resolve,
      };
    });
  };

  useImperativeHandle(
    ref,
    (): FighterApi => ({
      slot,
      role,
      play: playClip,
      moveTo,
      moveToward: async (other, gap, duration) => {
        const g = rig.current;
        const otherPos = other.getWorldPos();
        if (!g) return;
        const dir = new THREE.Vector3().subVectors(otherPos, g.position);
        dir.y = 0;
        if (dir.lengthSq() > 0.001) {
          dir.normalize();
          g.rotation.y = Math.atan2(dir.x, dir.z);
        }
        const target = otherPos.clone().addScaledVector(dir, -gap);
        await moveTo(target.x, target.z, duration);
      },
      returnHome: async (duration) => {
        const g = rig.current;
        if (g) g.rotation.y = facingY;
        await moveTo(home[0], home[2], duration);
      },
      getWorldPos: () => {
        const p = new THREE.Vector3();
        rig.current?.getWorldPosition(p);
        return p;
      },
      isAnimationReady: () => animReady.current,
      resetPose: () => {
        const g = rig.current;
        if (!g) return;
        g.position.set(home[0], home[1], home[2]);
        g.rotation.y = facingY;
        moveRef.current = null;
        Object.values(actions).forEach((a) => a?.stop());
        actions['2H_Melee_Idle']?.reset().fadeIn(0.1).play();
      },
    }),
    [actions, facingY, home, mixer, moveTo, role, slot],
  );

  return (
    <group ref={rig} position={home} rotation={[0, facingY, 0]}>
      <primitive object={model} scale={ARENA_LAYOUT.fighterScale} />
    </group>
  );
});

useGLTF.preload('/models/characters/Knight.glb');
useGLTF.preload('/models/characters/Barbarian.glb');