# GAME-02R1 — визуальное исправление арены

## Статус

**PARTIAL** — готово к повторной визуальной приёмке владельцем (автотесты PASS).

## Исправления

| # | Изменение |
| --- | --- |
| 1–2 | Вертикальный макет: арена **на всю ширину**, canvas `width/height: 100%`, убран side-panel grid |
| 3–4 | Камера `fov 46`, оба бойца на ±2.55 м, лицом друг к другу |
| 5 | Экран «Загрузка арены», модель скрыта до `2H_Melee_Idle`; клон `SkeletonUtils` |
| 6 | Цельная гекс-площадка (радиус 2), кольцо стен, меньше разрозненного декора |
| 7 | Усиленный свет, ContactShadows, tone mapping, rim-lights |
| 8 | Увеличенные HP-бары и кнопки |
| 10 | DEBUG-панель **под** viewport |
| 13 | `window.__COS_ARENA` — метрики canvas + видимость бойцов |
| 14 | Скриншоты после `__COS_ARENA.ready` |

## Автотесты (Playwright)

| Файл | Результат |
| --- | --- |
| `e2e/arena-layout.spec.ts` | 5/5 разрешений |
| `e2e/arena-scenarios.spec.ts` | 8 сценариев + сброс |
| `e2e/arena-debug.spec.ts` | скриншоты 1080p |

## Демо

- http://localhost:5173/debug/arena
- LAN: http://192.168.2.115:5173/debug/arena

## Скриншоты

- `docs/screenshots/game02r1-arena-idle-1080p.png`
- `docs/screenshots/game02r1-super-1080p.png`

## Автотесты (факт)

| Набор | Результат |
| --- | --- |
| Vitest | 30/30 |
| `arena-layout.spec.ts` | 5/5 |
| `arena-scenarios.spec.ts` | PASS |
| `arena-debug.spec.ts` | PASS (viewport screenshots) |

## Коммит

`300d6a8d0a8a915fe6aca35de81799c54b2fb7aa`