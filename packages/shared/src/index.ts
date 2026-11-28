export { GAME_BALANCE, type GameBalance } from './config/gameBalance.js';
export {
  computeAttackPower,
  computeDamage,
  computeDamageFromPower,
  getAttackVisualLevel,
  type AttackVisualLevel,
} from './battle/attackPower.js';
export {
  applyHpDamage,
  canCloseRound,
  determineFirstCorrect,
  lockPlayerAfterWrong,
  markCorrect,
  resolveRound,
} from './battle/roundResolver.js';
export type {
  AnswerOutcome,
  PlayerRoundState,
  PlayerSlot,
  RoundEndReason,
  RoundResolutionInput,
  RoundResolutionResult,
} from './battle/types.js';