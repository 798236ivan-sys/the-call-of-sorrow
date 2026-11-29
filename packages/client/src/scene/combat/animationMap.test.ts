import { describe, expect, it } from 'vitest';
import { KAYKIT_CLIPS, pickAttackClip } from './animationMap.js';

describe('animationMap', () => {
  it('covers all logical combat clips', () => {
    const required = [
      'combat_idle',
      'windup',
      'approach',
      'block',
      'hit_light',
      'victory',
      'defeat',
    ] as const;
    for (const key of required) {
      expect(KAYKIT_CLIPS[key]).toBeTruthy();
    }
  });

  it('picks attack clips per role and level', () => {
    expect(pickAttackClip('knight', 1)).toContain('1H_');
    expect(pickAttackClip('barbarian', 3)).toContain('2H_');
  });
});