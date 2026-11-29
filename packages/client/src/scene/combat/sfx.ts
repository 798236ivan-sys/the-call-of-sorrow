let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

export function unlockAudio(): void {
  const c = getCtx();
  if (c?.state === 'suspended') void c.resume();
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'square',
  gain = 0.08,
): void {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.value = gain;
  osc.connect(g);
  g.connect(c.destination);
  const t = c.currentTime;
  g.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.start(t);
  osc.stop(t + duration);
}

export function playSwing(level: 1 | 2 | 3): void {
  tone(120 + level * 40, 0.08 + level * 0.02, 'sawtooth', 0.04 + level * 0.02);
}

export function playHit(level: 1 | 2 | 3): void {
  tone(80 - level * 8, 0.12 + level * 0.04, 'triangle', 0.06 + level * 0.02);
}

export function playShield(): void {
  tone(300, 0.15, 'sine', 0.07);
  tone(220, 0.2, 'sine', 0.05);
}

export function playSuper(): void {
  tone(180, 0.25, 'sawtooth', 0.09);
  tone(90, 0.35, 'square', 0.06);
}

export function playVictory(): void {
  [262, 330, 392].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'sine', 0.06), i * 120));
}

export function playDefeat(): void {
  tone(110, 0.5, 'triangle', 0.08);
}