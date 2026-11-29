import { GAME_BALANCE } from '@cos/shared';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor, Preload } from '@react-three/drei';
import { Suspense, useCallback, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArenaEnvironment } from '../scene/ArenaEnvironment.js';
import { BattleCamera, type BattleCameraApi } from '../scene/BattleCamera.js';
import { CombatFx, type CombatFxApi } from '../scene/CombatFx.js';
import { Fighter, type FighterApi } from '../scene/Fighter.js';
import { resetScene, scenarioDefense, scenarioDefeat, scenarioMutualClash, scenarioNormalAttack, scenarioStrongAttack, scenarioSuperAttack, scenarioTakeDamage, scenarioVictory, type DirectorFx } from '../scene/combat/battleDirector.js';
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

function SceneContent({
  knightRef,
  barbarianRef,
  fxRef,
  camRef,
  onDprChange,
}: {
  knightRef: React.RefObject<FighterApi | null>;
  barbarianRef: React.RefObject<FighterApi | null>;
  fxRef: React.RefObject<CombatFxApi | null>;
  camRef: React.RefObject<BattleCameraApi | null>;
  onDprChange: (dpr: number) => void;
}) {
  return (
  <>
    <PerformanceMonitor
      onDecline={() => onDprChange(1)}
      onIncline={() => onDprChange(Math.min(1.75, window.devicePixelRatio))}
    />
    <color attach="background" args={['#0b0810']} />
    <fog attach="fog" args={['#1a1422', 12, 38]} />
    <hemisphereLight color="#8a7a68" groundColor="#1a1220" intensity={0.55} />
    <directionalLight
      position={[8, 14, 6]}
      intensity={1.35}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-far={40}
      shadow-camera-left={-12}
      shadow-camera-right={12}
      shadow-camera-top={12}
      shadow-camera-bottom={-12}
    />
    <ambientLight intensity={0.12} />

    <BattleCamera ref={camRef} />
    <Suspense fallback={null}>
      <ArenaEnvironment />
      <Fighter
        ref={knightRef}
        slot="A"
        role="knight"
        modelUrl="/models/characters/Knight.glb"
        home={[-3.2, 0, 0]}
        facingY={Math.PI / 2}
      />
      <Fighter
        ref={barbarianRef}
        slot="B"
        role="barbarian"
        modelUrl="/models/characters/Barbarian.glb"
        home={[3.2, 0, 0]}
        facingY={-Math.PI / 2}
      />
      <CombatFx ref={fxRef} />
      <Preload all />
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
      if (!knight || !barbarian || busy) return;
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
    [busy, directorFx, hooks],
  );

  return (
    <div className="arena-debug">
      <header className="arena-hud">
        <HealthBar name="Рыцарь (A)" side="left" hp={hpA} maxHp={GAME_BALANCE.initialHp} />
        <div className="arena-hud-center">
          <span className="arena-tag">GAME-02 DEBUG</span>
          {banner && <span className="arena-banner">{banner}</span>}
        </div>
        <HealthBar name="Варвар (B)" side="right" hp={hpB} maxHp={GAME_BALANCE.initialHp} />
      </header>

      <div className="arena-canvas-wrap" aria-label="3D-арена">
        <Canvas
          dpr={dpr}
          shadows
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.shadowMap.enabled = true;
            gl.shadowMap.type = 2;
          }}
        >
          <SceneContent
            knightRef={knightRef}
            barbarianRef={barbarianRef}
            fxRef={fxRef}
            camRef={camRef}
            onDprChange={setCanvasDpr}
          />
        </Canvas>
      </div>

      <aside className="arena-panel">
        <p className="arena-panel-hint">
          Проверка анимаций боёв. ПК и смартфон: крупные кнопки, сцена сверху.
        </p>
        <div className="arena-buttons">
          {BUTTONS.map((b) => (
            <button
              key={b.key}
              type="button"
              className="arena-btn"
              disabled={busy}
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
  );
}