import { GAME_BALANCE } from '@cos/shared';
import { Link, Route, Routes } from 'react-router-dom';
import { ArenaDebugPage } from './pages/ArenaDebugPage';

function HomePage() {
  return (
    <main className="screen home">
      <h1 className="title">The Call of Sorrow</h1>
      <p className="tagline">Математическая PvP-дуэль в средневековой арене</p>
      <label className="field">
        Имя или никнейм
        <input type="text" name="nickname" autoComplete="nickname" maxLength={24} />
      </label>
      <div className="actions">
        <button type="button" className="btn primary">
          Создать дуэль
        </button>
        <Link className="btn secondary" to="/join">
          Присоединиться к дуэли
        </Link>
        <Link className="btn secondary" to="/debug/arena">
          Демо арены (GAME-02)
        </Link>
      </div>
      <section className="rules" aria-labelledby="rules-heading">
        <h2 id="rules-heading">Кратко о правилах</h2>
        <ul>
          <li>Два игрока, по одной попытке на задание.</li>
          <li>Кто первым ответил правильно — готовит атаку; сила падает со временем.</li>
          <li>
            Стартовое здоровье: {GAME_BALANCE.initialHp} HP, дуэль до{' '}
            {GAME_BALANCE.duelMaxMinutes} минут.
          </li>
        </ul>
      </section>
    </main>
  );
}

function JoinPlaceholder() {
  return (
    <main className="screen home">
      <h1>Присоединиться</h1>
      <p>Комната по ссылке — реализация на этапе GAME-05.</p>
      <Link to="/">В главное меню</Link>
    </main>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/join" element={<JoinPlaceholder />} />
      <Route path="/room/:code" element={<JoinPlaceholder />} />
      <Route path="/debug/arena" element={<ArenaDebugPage />} />
    </Routes>
  );
}