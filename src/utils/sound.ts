import type { Player } from '../types/game';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType,
  volume: number,
  delay = 0,
  endFreq?: number
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const startTime = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
  }

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function playMoveSound(player: Player, enabled: boolean): void {
  if (!enabled) return;
  if (player === 'X') {
    playTone(520, 0.09, 'sine', 0.08, 0, 680);
  } else {
    playTone(390, 0.11, 'triangle', 0.08, 0, 470);
  }
}

export function playWinSound(enabled: boolean): void {
  if (!enabled) return;
  // Clean ascending triad
  playTone(523.25, 0.14, 'sine', 0.075, 0);
  playTone(659.25, 0.16, 'sine', 0.075, 0.07);
  playTone(783.99, 0.28, 'sine', 0.085, 0.14);
}

export function playDrawSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(330, 0.12, 'sine', 0.06, 0, 290);
  playTone(261.63, 0.18, 'sine', 0.06, 0.09, 240);
}

export function playUiClickSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(460, 0.045, 'sine', 0.045, 0, 500);
}
