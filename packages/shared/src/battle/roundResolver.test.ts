import { describe, expect, it } from 'vitest';
import {
  applyHpDamage,
  resolveRound,
} from './roundResolver.js';
import type { PlayerRoundState, RoundResolutionInput } from './types.js';

const baseA = (): PlayerRoundState => ({
  slot: 'A',
  canAnswer: false,
  answer: 'pending',
  answeredAtSeconds: null,
});
const baseB = (): PlayerRoundState => ({
  slot: 'B',
  canAnswer: false,
  answer: 'pending',
  answeredAtSeconds: null,
});

function input(partial: Partial<RoundResolutionInput>): RoundResolutionInput {
  return {
    playerA: baseA(),
    playerB: baseB(),
    firstCorrectSlot: null,
    attackerPower: null,
    defenderBlocked: false,
    ...partial,
  };
}

describe('resolveRound (контрольные сценарии ТЗ §24)', () => {
  it('1 — оба правильно, урона нет', () => {
    const r = resolveRound(
      input({
        playerA: { ...baseA(), answer: 'correct', answeredAtSeconds: 5 },
        playerB: { ...baseB(), answer: 'correct', answeredAtSeconds: 8 },
      }),
    );
    expect(r.damageToA).toBe(0);
    expect(r.damageToB).toBe(0);
    expect(r.reason).toBe('mutual_correct');
  });

  it('2 — первый прав, второй ошибается', () => {
    const r = resolveRound(
      input({
        playerA: { ...baseA(), answer: 'correct', answeredAtSeconds: 2 },
        playerB: { ...baseB(), answer: 'wrong' },
        firstCorrectSlot: 'A',
        attackerPower: 1,
      }),
    );
    expect(r.damageToB).toBe(25);
    expect(r.damageToA).toBe(0);
  });

  it('3 — первый ошибается, второй прав', () => {
    const r = resolveRound(
      input({
        playerA: { ...baseA(), answer: 'wrong' },
        playerB: { ...baseB(), answer: 'correct', answeredAtSeconds: 3 },
        firstCorrectSlot: 'B',
        attackerPower: 0.93,
      }),
    );
    expect(r.damageToA).toBe(23);
    expect(r.damageToB).toBe(0);
  });

  it('4 — оба ошибаются', () => {
    const r = resolveRound(
      input({
        playerA: { ...baseA(), answer: 'wrong' },
        playerB: { ...baseB(), answer: 'wrong' },
      }),
    );
    expect(r.damageToA).toBe(0);
    expect(r.damageToB).toBe(0);
  });

  it('5 — оба не отвечают', () => {
    const r = resolveRound(
      input({
        playerA: { ...baseA(), answer: 'timed_out' },
        playerB: { ...baseB(), answer: 'timed_out' },
      }),
    );
    expect(r.reason).toBe('both_timed_out');
  });

  it('8 — защита в окне 30 с блокирует урон', () => {
    const r = resolveRound(
      input({
        playerA: { ...baseA(), answer: 'correct', answeredAtSeconds: 10 },
        playerB: { ...baseB(), answer: 'correct', answeredAtSeconds: 35 },
        firstCorrectSlot: 'A',
        attackerPower: 0.77,
        defenderBlocked: true,
      }),
    );
    expect(r.reason).toBe('mutual_correct');
  });

  it('9 — второй не отвечает, получает удар', () => {
    const r = resolveRound(
      input({
        playerA: { ...baseA(), answer: 'correct', answeredAtSeconds: 10 },
        playerB: { ...baseB(), answer: 'timed_out' },
        firstCorrectSlot: 'A',
        attackerPower: 0.77,
        defenderBlocked: false,
      }),
    );
    expect(r.damageToB).toBe(19);
  });

  it('один ошибся, второй timeout — без урона', () => {
    const r = resolveRound(
      input({
        playerA: { ...baseA(), answer: 'wrong' },
        playerB: { ...baseB(), answer: 'timed_out' },
      }),
    );
    expect(r.damageToA).toBe(0);
    expect(r.damageToB).toBe(0);
  });
});

describe('applyHpDamage', () => {
  it('12 — HP не ниже нуля', () => {
    expect(applyHpDamage(5, 25)).toBe(0);
    expect(applyHpDamage(100, 0)).toBe(100);
  });
});