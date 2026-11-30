import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { FighterApi } from './Fighter.js';
import { ARENA_LAYOUT } from './arenaConstants.js';

export interface ArenaLayoutMetrics {
  canvasWidth: number;
  canvasHeight: number;
  canvasWidthRatio: number;
  canvasHeightRatio: number;
  viewportOverflow: boolean;
}

export interface FighterVisibility {
  knightInView: boolean;
  barbarianInView: boolean;
  bothInView: boolean;
  knightNdc: { x: number; y: number };
  barbarianNdc: { x: number; y: number };
}

declare global {
  interface Window {
    __COS_ARENA?: {
      ready: boolean;
      fightersReady: boolean;
      getLayoutMetrics: () => ArenaLayoutMetrics;
      getFighterVisibility: () => FighterVisibility;
    };
  }
}

const vKnight = new THREE.Vector3(...ARENA_LAYOUT.knightHome);
const vBarb = new THREE.Vector3(...ARENA_LAYOUT.barbarianHome);
vKnight.y = 1.05;
vBarb.y = 1.05;

function projectInView(camera: THREE.Camera, v: THREE.Vector3): { inView: boolean; ndc: { x: number; y: number } } {
  const p = v.clone().project(camera);
  const inView =
    p.x >= -0.95 &&
    p.x <= 0.95 &&
    p.y >= -0.85 &&
    p.y <= 0.92 &&
    p.z >= -1 &&
    p.z <= 1;
  return { inView, ndc: { x: p.x, y: p.y } };
}

interface SceneTelemetryProps {
  knightRef: React.RefObject<FighterApi | null>;
  barbarianRef: React.RefObject<FighterApi | null>;
  fightersReady: boolean;
  sceneReady: boolean;
}

export function SceneTelemetry({ knightRef, barbarianRef, fightersReady, sceneReady }: SceneTelemetryProps) {
  const { camera, gl } = useThree();
  const knightWorld = useRef(new THREE.Vector3());
  const barbWorld = useRef(new THREE.Vector3());

  useFrame(() => {
    const k = knightRef.current;
    const b = barbarianRef.current;
    if (k) knightWorld.current.copy(k.getWorldPos());
    if (b) barbWorld.current.copy(b.getWorldPos());
    knightWorld.current.y = 1.05;
    barbWorld.current.y = 1.05;
  });

  useEffect(() => {
    const getLayoutMetrics = (): ArenaLayoutMetrics => {
      const canvas = gl.domElement;
      const rect = canvas.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const root = document.querySelector('.arena-viewport');
      const rootRect = root?.getBoundingClientRect();
      const overflow =
        !!rootRect &&
        (rect.width < rootRect.width * 0.96 || rect.height < rootRect.height * 0.96);
      return {
        canvasWidth: rect.width,
        canvasHeight: rect.height,
        canvasWidthRatio: rect.width / Math.max(1, vw),
        canvasHeightRatio: rect.height / Math.max(1, vh),
        viewportOverflow: overflow,
      };
    };

    const getFighterVisibility = (): FighterVisibility => {
      const kk = projectInView(camera, knightWorld.current);
      const bb = projectInView(camera, barbWorld.current);
      return {
        knightInView: kk.inView,
        barbarianInView: bb.inView,
        bothInView: kk.inView && bb.inView,
        knightNdc: kk.ndc,
        barbarianNdc: bb.ndc,
      };
    };

    window.__COS_ARENA = {
      ready: sceneReady && fightersReady,
      fightersReady,
      getLayoutMetrics,
      getFighterVisibility,
    };

    return () => {
      delete window.__COS_ARENA;
    };
  }, [camera, fightersReady, gl.domElement, sceneReady]);

  return null;
}