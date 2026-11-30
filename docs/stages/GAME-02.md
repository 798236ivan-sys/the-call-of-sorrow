# GAME-02 — 3D-арена и анимации

## Статус

**PARTIAL** — первая приёмка не пройдена; исправления в **GAME-02R1** (см. `GAME-02R1.md`).

## Модели

| Игрок | Файл | KayKit |
| --- | --- | --- |
| A (рыцарь, меч/щит) | `Knight.glb` | Adventurers Pack, Rig_Medium |
| B (варвар, топор/щит) | `Barbarian.glb` | Adventurers Pack, Rig_Medium |

## Анимации (логика → клип KayKit)

| Логика | Клип(ы) |
| --- | --- |
| Боевая стойка | `2H_Melee_Idle` |
| Дыхание / ожидание | чередование `Idle` ↔ `2H_Melee_Idle` |
| Подготовка атаки | `Spellcast_Raise` |
| Приближение | `Running_A` + смещение к цели (gap 1.35 m) |
| Обычный удар | Knight: `1H_Melee_Attack_Slice_Horizontal`, Barbarian: `2H_Melee_Attack_Chop` |
| Мощный удар | `1H`/`2H_Melee_Attack_Chop` / `Slice` |
| Суперудар | `1H_Melee_Attack_Stab` / `2H_Melee_Attack_Spin` + тряска камеры |
| Блок | `Block`, `Block_Hit` |
| Получение урона | `Hit_A` / `Hit_B`, отшатывание `Dodge_Backward` |
| Возврат | `Walking_Backwards` + home position |
| Победа / поражение | `Cheer` / `Death_B` + `Death_B_Pose` |

## Демонстрация

- Локально: `npm run dev -w @cos/client` → **http://localhost:5173/debug/arena**
- В LAN (при `host: true` в Vite): **http://192.168.2.115:5173/debug/arena** (IP может отличаться)
- Скриншоты: `docs/screenshots/game02-arena-idle.png`, `game02-super-attack.png`
- Кнопки DEBUG согласно ТЗ §7 пункта 7.

## Тесты

| Набор | Результат |
| --- | --- |
| `@cos/shared` Vitest | 28/28 |
| `@cos/client` Vitest (`animationMap`) | 2/2 |
| Playwright `e2e/arena-debug.spec.ts` | **PASS** (1/1, ~15 с) |

## Производительность (оценка)

| Среда | Наблюдение |
| --- | --- |
| ПК (Chrome), dpr≤1.75 | Стабильная сцена, `PerformanceMonitor` снижает dpr при просадке |
| Мобильный layout | Адаптивная сетка HUD + крупные touch-кнопки |
| Бандл клиента | ~1.25 MB JS (Three+R3F); lazy-preload GLB на сцене |

Точные FPS на целевом телефоне — уточнить при приёмке.

## npm (GAME-02)

- Предупреждение `Unknown env config "devdir"` — среда npm, не код проекта.
- **Критические**: transitive `tinypool` (через Vitest) — **не эксплуатируется в рантайме игры**; полный `npm audit fix` отложен на **GAME-07** (major vitest).

## Известные ограничения

- Звук — синтез Web Audio (не финальные CC0-сэмплы).
- KayKit medieval props в `.gltf` + внешние `.bin`/текстуры (скопированы в `public/models/arena/`).
- Сетевая синхронизация боёв — GAME-04+.

## Коммит

`ced05584e8cf40ac98fda4c3f6441f68b583e6dd`

## Критические npm-уязвимости (GAME-02)

| Пакет | Severity | Контекст |
| --- | --- | --- |
| `tinypool` (Vitest) | critical | только dev-тесты, не продакшен |
| `@vitest/mocker` | moderate | только dev-тесты |

Полный `npm audit` / обновление Vitest — **GAME-07**.