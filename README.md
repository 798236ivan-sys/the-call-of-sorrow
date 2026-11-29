# The Call of Sorrow

Браузерная PvP-дуэль: два игрока одновременно решают математические задачи; скорость и правильность определяют силу атаки, защиту и исход боя. Стек: **TypeScript**, **React**, **Vite**, **Three.js / React Three Fiber**, **Node.js**, **Socket.IO**, **SQLite**.

## Модули

| Пакет | Назначение |
| --- | --- |
| `@cos/shared` | Баланс, правила боя, общие типы (единственный источник формул урона) |
| `@cos/client` | UI, 3D-визуализация, звук |
| `@cos/server` | Комнаты, матчи, таймеры, проверка ответов, SQLite |

Подробнее: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Локальный запуск

```bash
npm ci
npm run build -w @cos/shared
npm run dev
```

- Клиент: http://localhost:5173  
- **GAME-02 демо арены:** http://localhost:5173/debug/arena  
- API / health: http://localhost:3001/health  

Скопируйте `.env.example` в `.env` при необходимости.

## Тесты

```bash
npm test
```

## Docker (черновик)

```bash
docker compose -f docker/docker-compose.yml up --build
```

## Этапы разработки

Статусы этапов: [docs/stages/](docs/stages/).

## Лицензия

Код проекта — по репозиторию. Сторонние 3D/аудио: [THIRD_PARTY_ASSETS.md](THIRD_PARTY_ASSETS.md).