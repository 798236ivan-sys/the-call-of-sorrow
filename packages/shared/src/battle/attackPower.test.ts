import { describe, expect, it } from 'vitest';
import {
  computeAttackPower,
  computeDamage,
  getAttackVisualLevel,
} from './attackPower.js';

describe('computeAttackPower', () => {
  it.each([
    [0, 1],
    [5, 0.8833333333333333],
    [10, 0.7666666666666666],
    [15, 0.65],
    [20, 0.5333333333333333],
    [25, 0.4166666666666667],
    [30, 0.3],
    [45, 0.3],
  ])('elapsed %is → power ~expected', (elapsed, expected) => {
    expect(computeAttackPower(elapsed)).toBeCloseTo(expected, 5);
  });
});

describe('computeDamage (ТЗ §10)', () => {
  it.each([
    [0, 25],
    [5, 22],
    [10, 19],
    [15, 16],
    [20, 13],
    [25, 10],
    [30, 8],
    [60, 8],
  ])('%is → %i HP', (elapsed, hp) => {
    expect(computeDamage(elapsed)).toBe(hp);
  });
});

describe('getAttackVisualLevel', () => {
  it('level 1 below 50%', () => {
    expect(getAttackVisualLevel(0.3)).toBe(1);
    expect(getAttackVisualLevel(0.49)).toBe(1);
  });
  it('level 2 from 50% below 80%', () => {
    expect(getAttackVisualLevel(0.5)).toBe(2);
    expect(getAttackVisualLevel(0.79)).toBe(2);
  });
  it('level 3 from 80%', () => {
    expect(getAttackVisualLevel(0.8)).toBe(3);
    expect(getAttackVisualLevel(1)).toBe(3);
  });
});