# GAME-01 — Архитектура

## Цели этапа

- [x] Отдельный репозиторий `the-call-of-sorrow` (вне рабочего проекта «Проработка АСС»)
- [x] Структура monorepo: `client`, `server`, `shared`
- [x] Документация: README, ARCHITECTURE, BATTLE_RULES
- [x] Локальное окружение: Node 20+, `npm ci`, `npm run dev`
- [x] Конфиг баланса `GAME_BALANCE`
- [x] Правила боя: сила атаки, урон, исходы раундов + Vitest

## Не входит в GAME-01

- KayKit-модели, арена (GAME-02)
- Банк 500 вопросов (GAME-03)
- Полный матч и Socket.IO комнаты (GAME-04–05)

## Проверки

| Проверка | Команда | Ожидание |
| --- | --- | --- |
| Модульные тесты боя | `npm test` | Все тесты зелёные |
| Сборка shared | `npm run build -w @cos/shared` | `dist/` без ошибок |
| Health API | `curl localhost:3001/health` | JSON с `balance` |

## Статус

**PASS** (2025-11-28)

| Проверка | Результат |
| --- | --- |
| `npm test` | 28/28 |
| `npm run build -w @cos/shared` | OK |
| `npm run build -w @cos/client` | OK |
| `npm run build -w @cos/server` | OK |
| `GET /health` | OK, `balance` в ответе |

**Коммит:** `8dbb93d2b614d6ebb79b7327e30a520d36f73705`

**Репозиторий:** https://github.com/798236ivan-sys/the-call-of-sorrow

## Известные ограничения

- Docker-образ собирает всё дерево; статика клиента в проде будет доработана на GAME-07.
- Playwright: только конфиг, тесты — GAME-07.