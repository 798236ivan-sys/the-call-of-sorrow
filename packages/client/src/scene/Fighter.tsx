import { useAnimations, useGLTF } from '@react-three/drei';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { PlayerSlot } from '@cos/shared';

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
}

interface FighterProps {
  slot: PlayerSlot;
  role: 'knight' | 'barbarian';
  modelUrl: string;
  home: [number, number, number];
  facingY: number;
}

export const Fighter = forwardRef<FighterApi, FighterProps>(function Fighter(
  { slot, role, modelUrl, home, facingY },
  ref,
) {
  const group = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(modelUrl);
  const model = useMemo(() => {
    const root = scene.clone(true);
    root.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return root;
  }, [scene]);

  const { actions, mixer } = useAnimations(animations, group);
  const moveRef = useRef<{
    from: THREE.Vector3;
    to: THREE.Vector3;
    t: number;
    dur: number;
    resolve?: () => void;
  } | null>(null);

  useEffect(() => {
    const idle = actions['2H_Melee_Idle'];
    idle?.reset().fadeIn(0.2).play();
    idle!.setLoop(THREE.LoopRepeat, Infinity);
    const breathTimer = window.setInterval(() => {
      if (moveRef.current) return;
      const breathe = actions.Idle;
      const combat = actions['2H_Melee_Idle'];
      if (!breathe || !combat) return;
      const active = combat.isRunning() ? combat : breathe;
      if (active === combat) {
        combat.fadeOut(0.4);
        breathe.reset().fadeIn(0.4).play();
        breathe.setLoop(THREE.LoopRepeat, Infinity);
      } else {
        breathe.fadeOut(0.4);
        combat.reset().fadeIn(0.4).play();
        combat.setLoop(THREE.LoopRepeat, Infinity);
      }
    }, 9000);
    return () => {
      idle?.stop();
      window.clearInterval(breathTimer);
    };
  }, [actions]);

  useFrame((_, dt) => {
    const m = moveRef.current;
    const g = group.current;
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
    const g = group.current;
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
        const g = group.current;
        const otherPos = other.getWorldPos();
        if (!g) return;
        const dir = new THREE.Vector3().subVectors(otherPos, g.position);
        dir.y = 0;
        const dist = dir.length();
        if (dist > 0.001) {
          dir.normalize();
          const yaw = Math.atan2(dir.x, dir.z);
          g.rotation.y = yaw;
        }
        const target = otherPos.clone().addScaledVector(dir, -gap);
        await moveTo(target.x, target.z, duration);
      },
      returnHome: async (duration) => {
        const g = group.current;
        if (g) g.rotation.y = facingY;
        await moveTo(home[0], home[2], duration);
      },
      getWorldPos: () => {
        const p = new THREE.Vector3();
        group.current?.getWorldPosition(p);
        return p;
      },
      resetPose: () => {
        const g = group.current;
        if (!g) return;
        g.position.set(home[0], home[1], home[2]);
        g.rotation.y = facingY;
        moveRef.current = null;
        Object.values(actions).forEach((a) => a?.stop());
        actions['2H_Melee_Idle']?.reset().play();
      },
    }),
    [actions, facingY, home, mixer, moveTo, role, slot],
  );

  return (
    <group ref={group} position={home} rotation={[0, facingY, 0]}>
      <primitive object={model} scale={1} />
    </group>
  );
});

useGLTF.preload('/models/characters/Knight.glb');
useGLTF.preload('/models/characters/Barbarian.glb');