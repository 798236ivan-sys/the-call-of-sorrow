import {
  computeDamageFromPower,
  getAttackVisualLevel,
} from './attackPower.js';
import type {
  AnswerOutcome,
  PlayerRoundState,
  PlayerSlot,
  RoundResolutionInput,
  RoundResolutionResult,
} from './types.js';

function isFinal(outcome: AnswerOutcome): boolean {
  return outcome === 'correct' || outcome === 'wrong' || outcome === 'timed_out';
}

function bothFinal(a: AnswerOutcome, b: AnswerOutcome): boolean {
  return isFinal(a) && isFinal(b);
}

export function applyHpDamage(currentHp: number, damage: number): number {
  if (damage <= 0) return currentHp;
  return Math.max(0, currentHp - damage);
}

/**
 * Определяет исход раунда по финальным ответам (ТЗ §9).
 * Вызывается на сервере после завершения фазы ответов / защиты.
 */
export function resolveRound(input: RoundResolutionInput): RoundResolutionResult {
  const a = input.playerA.answer;
  const b = input.playerB.answer;

  const empty: RoundResolutionResult = {
    reason: 'both_wrong',
    damageToA: 0,
    damageToB: 0,
    attackerSlot: null,
    attackPower: null,
    attackDamage: null,
    visualLevel: null,
    showBothAttackedAnimation: false,
    messageKey: 'round.both_wrong',
  };

  // Оба правильно — взаимная атака и защита, урона нет
  if (a === 'correct' && b === 'correct') {
    return {
      ...empty,
      reason: 'mutual_correct',
      showBothAttackedAnimation: true,
      messageKey: 'round.mutual_block',
    };
  }

  // Оба неправильно
  if (a === 'wrong' && b === 'wrong') {
    return { ...empty, reason: 'both_wrong', messageKey: 'round.both_wrong' };
  }

  // Оба не успели
  if (a === 'timed_out' && b === 'timed_out') {
    return {
      ...empty,
      reason: 'both_timed_out',
      messageKey: 'round.both_timed_out',
    };
  }

  // Один ошибся, второй не успел — урона нет
  if (
    (a === 'wrong' && b === 'timed_out') ||
    (a === 'timed_out' && b === 'wrong')
  ) {
    return {
      ...empty,
      reason: 'one_wrong_one_timeout',
      messageKey: 'round.no_damage',
    };
  }

  const trySingleAttack = (
    attacker: PlayerSlot,
    defenderAnswer: AnswerOutcome,
    blocked: boolean,
    power: number | null,
  ): RoundResolutionResult => {
    if (defenderAnswer === 'correct' && blocked) {
      return {
        ...empty,
        reason: 'defended',
        attackerSlot: attacker,
        attackPower: power,
        attackDamage: power !== null ? computeDamageFromPower(power) : null,
        visualLevel: power !== null ? getAttackVisualLevel(power) : null,
        messageKey: 'round.shield_activated',
      };
    }

    const damage = power !== null ? computeDamageFromPower(power) : 0;
    const dmgA = attacker === 'A' ? 0 : damage;
    const dmgB = attacker === 'B' ? 0 : damage;

    return {
      reason: 'attacker_hit',
      damageToA: dmgA,
      damageToB: dmgB,
      attackerSlot: attacker,
      attackPower: power,
      attackDamage: damage,
      visualLevel: power !== null ? getAttackVisualLevel(power) : null,
      showBothAttackedAnimation: false,
      messageKey: 'round.hit',
    };
  };

  // Первый прав, второй нет
  if (a === 'correct' && b === 'wrong') {
    return trySingleAttack(
      'A',
      b,
      input.defenderBlocked,
      input.attackerPower,
    );
  }
  if (a === 'wrong' && b === 'correct') {
    return trySingleAttack(
      'B',
      a,
      input.defenderBlocked,
      input.attackerPower,
    );
  }

  // Один прав, второй timeout — атака проходит
  if (a === 'correct' && b === 'timed_out') {
    return trySingleAttack('A', b, false, input.attackerPower);
  }
  if (a === 'timed_out' && b === 'correct') {
    return trySingleAttack('B', a, false, input.attackerPower);
  }

  return empty;
}

/** Серверная логика: первый неверный ответ блокирует дальнейшие попытки в раунде */
export function lockPlayerAfterWrong(state: PlayerRoundState): PlayerRoundState {
  return {
    ...state,
    canAnswer: false,
    answer: 'wrong',
  };
}

export function markCorrect(
  state: PlayerRoundState,
  answeredAtSeconds: number,
): PlayerRoundState {
  return {
    ...state,
    answer: 'correct',
    answeredAtSeconds,
    canAnswer: false,
  };
}

/**
 * Можно ли завершить раунд: оба в финальном состоянии или защита/таймеры истекли.
 */
export function canCloseRound(
  playerA: PlayerRoundState,
  playerB: PlayerRoundState,
): boolean {
  return bothFinal(playerA.answer, playerB.answer);
}

export function determineFirstCorrect(
  a: PlayerRoundState,
  b: PlayerRoundState,
): PlayerSlot | null {
  if (a.answer !== 'correct' && b.answer !== 'correct') return null;
  const aTime = a.answeredAtSeconds;
  const bTime = b.answeredAtSeconds;
  if (a.answer === 'correct' && b.answer !== 'correct') return 'A';
  if (b.answer === 'correct' && a.answer !== 'correct') return 'B';
  if (aTime === null || bTime === null) return null;
  if (aTime < bTime) return 'A';
  if (bTime < aTime) return 'B';
  return null;
}