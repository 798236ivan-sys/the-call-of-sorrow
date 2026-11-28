/**
 * Единый конфиг игрового баланса (ТЗ §7, §12, §20).
 * Изменения здесь не требуют правок игрового движка.
 */
export const GAME_BALANCE = {
  /** Начальное здоровье каждого игрока */
  initialHp: 100,
  /** Максимальный урон при 100% силе атаки */
  maxDamage: 25,
  /** Минимальная сила удара (доля от 1) */
  minAttackPower: 0.3,
  /** Секунд до падения силы до минимума */
  attackPowerDecaySeconds: 30,
  /** Дополнительное время на защиту после первого правильного ответа */
  defenseExtraSeconds: 30,
  /** Максимум секунд ожидания первого правильного ответа в раунде */
  roundFirstAnswerMaxSeconds: 60,
  /** Длительность дуэли в минутах */
  duelMaxMinutes: 15,
  /** Пауза между раундами (анимации + итог) */
  roundPauseSeconds: 5,
  /** Время на переподключение при обрыве связи */
  reconnectGraceSeconds: 60,
  /** Доля урона при фиксированной силе: damage = round(maxDamage * power) */
  damageUsesRoundedInteger: true,
} as const;

export type GameBalance = typeof GAME_BALANCE;