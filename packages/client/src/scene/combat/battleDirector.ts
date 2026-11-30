import type { AttackVisualLevel } from '@cos/shared';
import { pickAttackClip } from './animationMap.js';
import { KAYKIT_CLIPS } from './animationMap.js';
import { playDefeat, playHit, playShield, playSuper, playSwing, playVictory } from './sfx.js';
import type { FighterApi } from '../Fighter.js';
import { ARENA_LAYOUT } from '../arenaConstants.js';

const delay = (s: number) => new Promise<void>((r) => setTimeout(r, s * 1000));

export interface DirectorFx {
  slash: (level: AttackVisualLevel, x: number, y: number, z: number) => void;
  shieldBurst: (x: number, y: number, z: number) => void;
  clashSparks: (x: number, y: number, z: number) => void;
  cameraShake: (intensity: number, ms: number) => void;
  banner: (text: string | null) => void;
}

export interface DirectorHooks {
  onDamage?: (target: 'A' | 'B', amount: number) => void;
}

export async function resetScene(a: FighterApi, b: FighterApi, fx: DirectorFx): Promise<void> {
  fx.banner(null);
  a.resetPose();
  b.resetPose();
  await Promise.all([
    a.play(KAYKIT_CLIPS.combat_idle, { loop: true, fade: 0.2 }),
    b.play(KAYKIT_CLIPS.combat_idle, { loop: true, fade: 0.2 }),
  ]);
}

async function singleAttack(
  attacker: FighterApi,
  defender: FighterApi,
  attackerRole: 'knight' | 'barbarian',
  level: AttackVisualLevel,
  fx: DirectorFx,
  hooks: DirectorHooks,
  blocked: boolean,
): Promise<void> {
  const attackMs = level === 3 ? 1.35 : level === 2 ? 1.15 : 1;
  await attacker.play(KAYKIT_CLIPS.windup, { loop: false, timeScale: attackMs });
  await attacker.play(KAYKIT_CLIPS.approach, { loop: true, timeScale: 1.1 + level * 0.1 });
  const meet = attacker.moveToward(defender, ARENA_LAYOUT.approachGap, 0.55);
  const strikeClip = pickAttackClip(attackerRole, level);
  attacker.play(strikeClip, { loop: false, timeScale: attackMs });
  playSwing(level);
  await meet;
  await delay(0.15);
  const defPos = defender.getWorldPos();
  fx.slash(level, defPos.x, defPos.y + 1.2, defPos.z);

  if (blocked) {
    defender.play(KAYKIT_CLIPS.block, { loop: false });
    await delay(0.1);
    defender.play(KAYKIT_CLIPS.block_hit, { loop: false });
    playShield();
    fx.shieldBurst(defPos.x, defPos.y + 1.2, defPos.z);
  } else {
    const hit = level >= 2 ? KAYKIT_CLIPS.hit_heavy : KAYKIT_CLIPS.hit_light;
    defender.play(hit, { loop: false });
    if (level >= 2) await defender.play(KAYKIT_CLIPS.stagger, { loop: false });
    playHit(level);
    const dmg = level === 3 ? 22 : level === 2 ? 16 : 10;
    hooks.onDamage?.(defender.slot, dmg);
    if (level === 3) {
      fx.cameraShake(0.35, 420);
      fx.banner('СУПЕРУДАР!');
      playSuper();
    }
  }

  await Promise.all([attacker.returnHome(0.45), defender.returnHome(0.45)]);
  fx.banner(null);
  await Promise.all([
    attacker.play(KAYKIT_CLIPS.combat_idle, { loop: true, fade: 0.25 }),
    defender.play(KAYKIT_CLIPS.combat_idle, { loop: true, fade: 0.25 }),
  ]);
}

export async function scenarioNormalAttack(
  knight: FighterApi,
  barbarian: FighterApi,
  fx: DirectorFx,
  hooks: DirectorHooks,
): Promise<void> {
  await singleAttack(knight, barbarian, 'knight', 1, fx, hooks, false);
}

export async function scenarioStrongAttack(
  knight: FighterApi,
  barbarian: FighterApi,
  fx: DirectorFx,
  hooks: DirectorHooks,
): Promise<void> {
  await singleAttack(knight, barbarian, 'knight', 2, fx, hooks, false);
}

export async function scenarioSuperAttack(
  knight: FighterApi,
  barbarian: FighterApi,
  fx: DirectorFx,
  hooks: DirectorHooks,
): Promise<void> {
  await singleAttack(knight, barbarian, 'knight', 3, fx, hooks, false);
}

export async function scenarioDefense(
  knight: FighterApi,
  barbarian: FighterApi,
  fx: DirectorFx,
  hooks: DirectorHooks,
): Promise<void> {
  await singleAttack(knight, barbarian, 'knight', 2, fx, hooks, true);
}

export async function scenarioTakeDamage(
  barbarian: FighterApi,
  knight: FighterApi,
  fx: DirectorFx,
  hooks: DirectorHooks,
): Promise<void> {
  await singleAttack(barbarian, knight, 'barbarian', 2, fx, hooks, false);
}

export async function scenarioMutualClash(
  knight: FighterApi,
  barbarian: FighterApi,
  fx: DirectorFx,
): Promise<void> {
  fx.banner('Взаимная атака / щиты');
  await Promise.all([
    knight.play(KAYKIT_CLIPS.windup, { loop: false }),
    barbarian.play(KAYKIT_CLIPS.windup, { loop: false }),
  ]);
  await Promise.all([
    knight.play(KAYKIT_CLIPS.approach, { loop: true, timeScale: 1.2 }),
    barbarian.play(KAYKIT_CLIPS.approach, { loop: true, timeScale: 1.2 }),
  ]);
  await Promise.all([
    knight.moveTo(0.75, 0, 0.55),
    barbarian.moveTo(-0.75, 0, 0.55),
  ]);
  knight.play(pickAttackClip('knight', 2), { loop: false });
  barbarian.play(pickAttackClip('barbarian', 2), { loop: false });
  knight.play(KAYKIT_CLIPS.block, { loop: false, timeScale: 1.05 });
  barbarian.play(KAYKIT_CLIPS.block, { loop: false, timeScale: 1.05 });
  playShield();
  fx.clashSparks(0, 1.3, 0);
  await delay(0.55);
  fx.banner(null);
  await Promise.all([knight.returnHome(0.4), barbarian.returnHome(0.4)]);
  await Promise.all([
    knight.play(KAYKIT_CLIPS.combat_idle, { loop: true, fade: 0.2 }),
    barbarian.play(KAYKIT_CLIPS.combat_idle, { loop: true, fade: 0.2 }),
  ]);
}

export async function scenarioVictory(
  knight: FighterApi,
  barbarian: FighterApi,
  fx: DirectorFx,
): Promise<void> {
  fx.banner('Победа рыцаря');
  playVictory();
  await knight.play(KAYKIT_CLIPS.victory, { loop: false });
  await barbarian.play(KAYKIT_CLIPS.defeat, { loop: false });
  barbarian.play(KAYKIT_CLIPS.defeat_pose, { loop: true, clamp: true });
  await delay(1.2);
  fx.banner(null);
}

export async function scenarioDefeat(
  knight: FighterApi,
  barbarian: FighterApi,
  fx: DirectorFx,
): Promise<void> {
  fx.banner('Поражение рыцаря');
  playDefeat();
  await barbarian.play(KAYKIT_CLIPS.victory, { loop: false });
  await knight.play(KAYKIT_CLIPS.defeat, { loop: false });
  knight.play(KAYKIT_CLIPS.defeat_pose, { loop: true, clamp: true });
  await delay(1.2);
  fx.banner(null);
}