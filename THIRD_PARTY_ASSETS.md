# Сторонние ресурсы (GAME-02)

Проверено: **2025-11-29**. Все перечисленные наборы — **CC0 1.0** (свободное коммерческое использование, атрибуция не обязательна; рекомендуется благодарность Kay Lousberg / KayKit).

## 3D-персонажи

| Файл в проекте | Источник | Лицензия |
| --- | --- | --- |
| `packages/client/public/models/characters/Knight.glb` | [KayKit Character Pack: Adventurers](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0) · [itch.io](https://kaylousberg.itch.io/kaykit-adventurers) | CC0 |
| `packages/client/public/models/characters/Barbarian.glb` | то же | CC0 |

Встроенные клипы (76 на персонажа): Idle, Running_A, 1H/2H melee attacks, Block/Block_Hit, Hit_A/B, Dodge_Backward, Cheer, Death_B и др.

## Арена и декор

| Каталог | Источник | Лицензия |
| --- | --- | --- |
| `packages/client/public/models/arena/**` (подмножество GLTF) | [KayKit Medieval Hexagon Pack](https://github.com/KayKit-Game-Assets/KayKit-Medieval-Hexagon-Pack-1.0) · [itch.io](https://kaylousberg.itch.io/kaykit-medieval-hexagon) | CC0 |

Используемые props: `hex_grass`, стены `wall_*`, `building_stage_*`, `weaponrack`, `target`, `barrel`, флаги, камень.

Полные клоны репозиториев для разработки: `cos-kaykit-char/`, `cos-kaykit-med/` (в `.gitignore`, не в Git).

## Аудио (временно)

Процедурные короткие звуки через Web Audio API (`packages/client/src/scene/combat/sfx.ts`). Замена на CC0-сэмплы — **GAME-06**.

## Обновление списка

1. Добавить файл в `public/models/`.
2. Строка в этой таблице + дата проверки лицензии на странице itch.io / LICENSE в репозитории KayKit.