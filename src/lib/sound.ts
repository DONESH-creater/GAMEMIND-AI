// Pure procedural Web Audio API sound effects with user-gesture gating and mute support.
let audioCtx: AudioContext | null = null;
let soundEnabled = true;

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

function getCtx(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.08,
  delay = 0,
  endFreq?: number,
) {
  const ctx = getCtx();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export const sfx = {
  click() {
    playTone(520, 0.06, 'sine', 0.05, 0, 620);
  },
  flip() {
    playTone(360, 0.07, 'triangle', 0.05, 0, 520);
  },
  correct() {
    playTone(523.25, 0.11, 'triangle', 0.08, 0);
    playTone(659.25, 0.12, 'triangle', 0.08, 0.07);
    playTone(783.99, 0.18, 'sine', 0.09, 0.14);
  },
  streak() {
    playTone(587.33, 0.09, 'triangle', 0.08, 0);
    playTone(783.99, 0.1, 'triangle', 0.08, 0.06);
    playTone(987.77, 0.18, 'sine', 0.09, 0.12);
    playTone(1174.66, 0.22, 'sine', 0.07, 0.19);
  },
  wrong() {
    playTone(240, 0.16, 'sawtooth', 0.045, 0, 175);
  },
  match() {
    playTone(440, 0.1, 'sine', 0.07, 0);
    playTone(660, 0.16, 'triangle', 0.08, 0.08);
  },
  mismatch() {
    playTone(280, 0.1, 'sine', 0.04, 0, 210);
  },
  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      playTone(n, idx === notes.length - 1 ? 0.38 : 0.14, 'triangle', 0.085, idx * 0.095);
    });
  },
  timeout() {
    playTone(392, 0.16, 'triangle', 0.06, 0, 320);
    playTone(311, 0.26, 'triangle', 0.06, 0.16, 220);
  },
};
