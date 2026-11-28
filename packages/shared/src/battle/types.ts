/** Игрок в матче: слот A (рыцарь) или B (варвар) в v1 */
export type PlayerSlot = 'A' | 'B';

export type AnswerOutcome = 'correct' | 'wrong' | 'pending' | 'timed_out' | 'locked';

export type RoundEndReason =
  | 'mutual_correct'
  | 'attacker_hit'
  | 'defended'
  | 'both_wrong'
  | 'both_timed_out'
  | 'one_wrong_one_timeout'
  | 'duel_time_expired';

export interface PlayerRoundState {
  slot: PlayerSlot;
  /** Может ответить в этом раунде (ложь после неверного ответа) */
  canAnswer: boolean;
  answer: AnswerOutcome;
  /** Серверное время ответа относительно старта раунда, сек */
  answeredAtSeconds: number | null;
}

export interface RoundResolutionInput {
  playerA: PlayerRoundState;
  playerB: PlayerRoundState;
  /** Кто первым дал правильный ответ (если был) */
  firstCorrectSlot: PlayerSlot | null;
  /** Сила атаки атакующего на момент первого правильного ответа */
  attackerPower: number | null;
  /** Защитник успел ответить правильно в окне defenseExtraSeconds */
  defenderBlocked: boolean;
}

export interface RoundResolutionResult {
  reason: RoundEndReason;
  damageToA: number;
  damageToB: number;
  attackerSlot: PlayerSlot | null;
  attackPower: number | null;
  attackDamage: number | null;
  visualLevel: 1 | 2 | 3 | null;
  showBothAttackedAnimation: boolean;
  messageKey: string;
}