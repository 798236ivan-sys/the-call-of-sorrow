import { GAME_BALANCE } from '../config/gameBalance.js';

export type AttackVisualLevel = 1 | 2 | 3;

/**
 * Сила атаки по времени от серверного старта раунда до первого правильного ответа (ТЗ §10).
 * power = max(0.30, 1 - 0.70 × elapsed / 30)
 */
export function computeAttackPower(elapsedSeconds: number): number {
  const { minAttackPower, attackPowerDecaySeconds } = GAME_BALANCE;
  const decayFactor = 0.7 * (elapsedSeconds / attackPowerDecaySeconds);
  const power = 1 - decayFactor;
  return Math.max(minAttackPower, power);
}

export function computeDamageFromPower(power: number): number {
  const raw = GAME_BALANCE.maxDamage * power;
  return Math.round(raw);
}

export function computeDamage(elapsedSeconds: number): number {
  return computeDamageFromPower(computeAttackPower(elapsedSeconds));
}

/** Визуальный уровень удара (ТЗ §11); на формулу урона не влияет */
export function getAttackVisualLevel(power: number): AttackVisualLevel {
  if (power >= 0.8) return 3;
  if (power >= 0.5) return 2;
  return 1;
}