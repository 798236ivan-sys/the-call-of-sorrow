import { GAME_BALANCE } from '@cos/shared';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor, Preload, useProgress } from '@react-three/drei';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ARENA_LAYOUT } from '../scene/arenaConstants.js';
import { ArenaEnvironment } from '../scene/ArenaEnvironment.js';
import { BattleCamera, type BattleCameraApi } from '../scene/BattleCamera.js';
import { CombatFx, type CombatFxApi } from '../scene/CombatFx.js';
import { Fighter, type FighterApi } from '../scene/Fighter.js';
import { SceneTelemetry } from '../scene/SceneTelemetry.js';
import {
  resetScene,
  scenarioDefense,
  scenarioDefeat,
  scenarioMutualClash,
  scenarioNormalAttack,
  scenarioStrongAttack,
  scenarioSuperAttack,
  scenarioTakeDamage,
  scenarioVictory,
  type DirectorFx,
} from '../scene/combat/battleDirector.js';
import { unlockAudio } from '../scene/combat/sfx.js';
import { HealthBar } from '../ui/HealthBar.js';
import '../styles/arena-debug.css';

type ScenarioKey =
  | 'normal'
  | 'strong'
  | 'super'
  | 'defend'
  | 'hit'
  | 'mutual'
  | 'victory'
  | 'defeat'
  | 'reset';

const BUTTONS: { key: ScenarioKey; label: string }[] = [
  { key: 'normal', label: 'Обычный удар' },
  { key: 'strong', label: 'Мощный удар' },
  { key: 'super', label: 'Суперудар' },
  { key: 'defend', label: 'Успешная защита' },
  { key: 'hit', label: 'Получение урона' },
  { key: 'mutual', label: 'Взаимная атака / защита' },
  { key: 'victory', label: 'Победа' },
  { key: 'defeat', label: 'Поражение' },
  { key: 'reset', label: 'Сброс сцены' },
];

function LoadReporter({ onProgress }: { onProgress: (progress: number, active: boolean) => void }) {
  const { progress, active } = useProgress();
  useEffect(() => {
    onProgress(progress, active);
  }, [progress, active, onProgress]);
  return null;
}

function SceneContent({
  knightRef,
  barbarianRef,
  fxRef,
  camRef,
  onDprChange,
  onFighterReady,
  onProgress,
  fightersReady,
  sceneReady,
}: {
  knightRef: React.RefObject<FighterApi | null>;
  barbarianRef: React.RefObject<FighterApi | null>;
  fxRef: React.RefObject<CombatFxApi | null>;
  camRef: React.RefObject<BattleCameraApi | null>;
  onDprChange: (dpr: number) => void;
  onFighterReady: (slot: 'A' | 'B') => void;
  onProgress: (progress: number, active: boolean) => void;
  fightersReady: boolean;
  sceneReady: boolean;
}) {
  return (
    <>
      <PerformanceMonitor
        onDecline={() => onDprChange(1)}
        onIncline={() => onDprChange(Math.min(1.75, window.devicePixelRatio))}
      />
      <LoadReporter onProgress={onProgress} />
      <color attach="background" args={['#0a0710']} />
      <fog attach="fog" args={['#1b1424', 14, 36]} />
      <hemisphereLight color="#9a8870" groundColor="#1f1422" intensity={0.65} />
      <ambientLight intensity={0.22} />
      <directionalLight
        position={[6, 12, 8]}
        intensity={1.55}
        color="#ffe8c8"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={36}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.00015}
      />
      <pointLight position={[-4, 4, 6]} intensity={24} color="#8ec8ff" distance={18} />
      <pointLight position={[4, 4, 6]} intensity={24} color="#ffb080" distance={18} />

      <BattleCamera ref={camRef} />
      <Suspense fallback={null}>
        <ArenaEnvironment />
        <Fighter
          ref={knightRef}
          slot="A"
          role="knight"
          modelUrl="/models/characters/Knight.glb"
          home={ARENA_LAYOUT.knightHome}
          facingY={ARENA_LAYOUT.knightFacingY}
          onReady={onFighterReady}
        />
        <Fighter
          ref={barbarianRef}
          slot="B"
          role="barbarian"
          modelUrl="/models/characters/Barbarian.glb"
          home={ARENA_LAYOUT.barbarianHome}
          facingY={ARENA_LAYOUT.barbarianFacingY}
          onReady={onFighterReady}
        />
        <CombatFx ref={fxRef} />
        <SceneTelemetry
          knightRef={knightRef}
          barbarianRef={barbarianRef}
          fightersReady={fightersReady}
          sceneReady={sceneReady}
        />
      </Suspense>
    </>
  );
}

export function ArenaDebugPage() {
  const knightRef = useRef<FighterApi | null>(null);
  const barbarianRef = useRef<FighterApi | null>(null);
  const fxRef = useRef<CombatFxApi | null>(null);
  const camRef = useRef<BattleCameraApi | null>(null);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [hpA, setHpA] = useState(GAME_BALANCE.initialHp);
  const [hpB, setHpB] = useState(GAME_BALANCE.initialHp);
  const [dpr, setCanvasDpr] = useState(Math.min(1.75, window.devicePixelRatio));
  const [loadProgress, setLoadProgress] = useState(0);
  const [assetsLoading, setAssetsLoading] = useState(true);
  const [readyFighters, setReadyFighters] = useState<{ A: boolean; B: boolean }>({ A: false, B: false });
  const fightersReady = readyFighters.A && readyFighters.B;
  const sceneReady = fightersReady;

  const onProgress = useCallback((progress: number, active: boolean) => {
    setLoadProgress(progress);
    setAssetsLoading(active);
  }, []);

  const onFighterReady = useCallback((slot: 'A' | 'B') => {
    setReadyFighters((prev) => ({ ...prev, [slot]: true }));
  }, []);

  const directorFx = useMemo<DirectorFx>(
    () => ({
      slash: (level, x, y, z) => fxRef.current?.slash(level, x, y, z),
      shieldBurst: (x, y, z) => fxRef.current?.shieldBurst(x, y, z),
      clashSparks: (x, y, z) => fxRef.current?.clashSparks(x, y, z),
      cameraShake: (intensity, ms) => camRef.current?.shake(intensity, ms),
      banner: (text) => setBanner(text),
    }),
    [],
  );

  const hooks = useMemo(
    () => ({
      onDamage: (target: 'A' | 'B', amount: number) => {
        if (target === 'A') setHpA((v) => Math.max(0, v - amount));
        else setHpB((v) => Math.max(0, v - amount));
      },
    }),
    [],
  );

  const runScenario = useCallback(
    async (key: ScenarioKey) => {
      const knight = knightRef.current;
      const barbarian = barbarianRef.current;
      if (!knight || !barbarian || busy || !sceneReady) return;
      unlockAudio();
      setBusy(true);
      try {
        if (key === 'reset') {
          setHpA(GAME_BALANCE.initialHp);
          setHpB(GAME_BALANCE.initialHp);
          await resetScene(knight, barbarian, directorFx);
          return;
        }
        const k = knight;
        const b = barbarian;
        switch (key) {
          case 'normal':
            await scenarioNormalAttack(k, b, directorFx, hooks);
            break;
          case 'strong':
            await scenarioStrongAttack(k, b, directorFx, hooks);
            break;
          case 'super':
            await scenarioSuperAttack(k, b, directorFx, hooks);
            break;
          case 'defend':
            await scenarioDefense(k, b, directorFx, hooks);
            break;
          case 'hit':
            await scenarioTakeDamage(b, k, directorFx, hooks);
            break;
          case 'mutual':
            await scenarioMutualClash(k, b, directorFx);
            break;
          case 'victory':
            await scenarioVictory(k, b, directorFx);
            break;
          case 'defeat':
            await scenarioDefeat(k, b, directorFx);
            break;
        }
      } finally {
        setBusy(false);
      }
    },
    [busy, directorFx, hooks, sceneReady],
  );

  return (
    <div className="arena-debug" data-testid="arena-page">
      <header className="arena-hud">
        <HealthBar name="Рыцарь (A)" side="left" hp={hpA} maxHp={GAME_BALANCE.initialHp} />
        <div className="arena-hud-center">
          <span className="arena-tag">The Call of Sorrow — арена</span>
          {banner && <span className="arena-banner">{banner}</span>}
        </div>
        <HealthBar name="Варвар (B)" side="right" hp={hpB} maxHp={GAME_BALANCE.initialHp} />
      </header>

      <div className="arena-main">
        <div className="arena-viewport" data-testid="arena-viewport" aria-label="3D-арена">
          <div className="arena-loading" hidden={fightersReady} aria-live="polite">
            <p>Загрузка арены…</p>
            <div className="arena-loading-bar">
              <div className="arena-loading-fill" style={{ width: `${loadProgress}%` }} />
            </div>
            <span>{Math.round(loadProgress)}%</span>
          </div>
          <Canvas
            dpr={dpr}
            shadows
            style={{ width: '100%', height: '100%' }}
            gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
            onCreated={({ gl }) => {
              gl.shadowMap.enabled = true;
              gl.shadowMap.type = 2;
              gl.toneMapping = 3;
              gl.toneMappingExposure = 1.05;
            }}
          >
            <SceneContent
              knightRef={knightRef}
              barbarianRef={barbarianRef}
              fxRef={fxRef}
              camRef={camRef}
              onDprChange={setCanvasDpr}
              onFighterReady={onFighterReady}
              onProgress={onProgress}
              fightersReady={fightersReady}
              sceneReady={sceneReady}
            />
          </Canvas>
        </div>

        <aside className="arena-panel" data-testid="arena-debug-panel">
          <p className="arena-panel-hint">Сценарии боёв (после загрузки анимаций)</p>
          <div className="arena-buttons">
            {BUTTONS.map((b) => (
              <button
                key={b.key}
                type="button"
                className="arena-btn"
                disabled={busy || !sceneReady}
                onClick={() => void runScenario(b.key)}
              >
                {b.label}
              </button>
            ))}
          </div>
          <Link className="arena-link" to="/">
            ← В главное меню
          </Link>
        </aside>
      </div>
    </div>
  );
}