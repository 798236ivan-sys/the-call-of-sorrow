import { useEffect, useRef, useState } from 'react';

interface HealthBarProps {
  name: string;
  side: 'left' | 'right';
  hp: number;
  maxHp: number;
}

export function HealthBar({ name, side, hp, maxHp }: HealthBarProps) {
  const [displayHp, setDisplayHp] = useState(hp);
  const prevHp = useRef(hp);
  const pct = Math.max(0, Math.min(100, (displayHp / maxHp) * 100));

  useEffect(() => {
    const start = prevHp.current;
    prevHp.current = hp;
    const end = hp;
    const startTs = performance.now();
    const dur = 650;
    let frame = 0;
    const tick = (ts: number) => {
      const t = Math.min(1, (ts - startTs) / dur);
      const eased = 1 - (1 - t) ** 3;
      setDisplayHp(Math.round(start + (end - start) * eased));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [hp, maxHp]);

  return (
    <div className={`hp-bar hp-${side === 'left' ? 'left' : 'right'}`}>
      <div className="hp-name">{name}</div>
      <div className="hp-track" role="progressbar" aria-valuenow={displayHp} aria-valuemin={0} aria-valuemax={maxHp}>
        <div className="hp-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="hp-value">{displayHp} HP</div>
    </div>
  );
}