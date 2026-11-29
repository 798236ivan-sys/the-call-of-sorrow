import type { AttackVisualLevel } from '@cos/shared';

/** Логические действия → клипы KayKit (Adventurers, Rig_Medium) */
export const KAYKIT_CLIPS = {
  combat_idle: '2H_Melee_Idle',
  idle_breathe: 'Idle',
  windup: 'Spellcast_Raise',
  approach: 'Running_A',
  step_back: 'Walking_Backwards',
  attack_normal_1h: '1H_Melee_Attack_Slice_Horizontal',
  attack_normal_2h: '2H_Melee_Attack_Chop',
  attack_strong_1h: '1H_Melee_Attack_Chop',
  attack_strong_2h: '2H_Melee_Attack_Slice',
  attack_super_1h: '1H_Melee_Attack_Stab',
  attack_super_2h: '2H_Melee_Attack_Spin',
  block: 'Block',
  block_hit: 'Block_Hit',
  hit_light: 'Hit_A',
  hit_heavy: 'Hit_B',
  stagger: 'Dodge_Backward',
  victory: 'Cheer',
  defeat: 'Death_B',
  defeat_pose: 'Death_B_Pose',
} as const;

export type LogicalClip = keyof typeof KAYKIT_CLIPS;

export function pickAttackClip(
  role: 'knight' | 'barbarian',
  level: AttackVisualLevel,
): string {
  const isKnight = role === 'knight';
  if (level === 1) {
    return isKnight ? KAYKIT_CLIPS.attack_normal_1h : KAYKIT_CLIPS.attack_normal_2h;
  }
  if (level === 2) {
    return isKnight ? KAYKIT_CLIPS.attack_strong_1h : KAYKIT_CLIPS.attack_strong_2h;
  }
  return isKnight ? KAYKIT_CLIPS.attack_super_1h : KAYKIT_CLIPS.attack_super_2h;
}