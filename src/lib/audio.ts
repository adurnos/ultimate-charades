let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!context) {
    try {
      context = new Ctor();
    } catch {
      return null;
    }
  }
  if (context.state === 'suspended') {
    void context.resume().catch(() => {});
  }
  return context;
}

export function unlockAudio(): void {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    return;
  }
}

type ToneOptions = {
  frequency: number;
  delay?: number;
  duration?: number;
  peak?: number;
  type?: OscillatorType;
  attack?: number;
  glideTo?: number;
  filterHz?: number;
  filterQ?: number;
};

function tone({
  frequency,
  delay = 0,
  duration = 0.2,
  peak = 0.12,
  type = 'sine',
  attack = 0.008,
  glideTo,
  filterHz,
  filterQ = 0.7,
}: ToneOptions): void {
  const ctx = getContext();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (glideTo != null) {
    oscillator.frequency.exponentialRampToValueAtTime(glideTo, start + duration * 0.8);
  }

  const held = Math.min(attack, duration * 0.5);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + held);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscillator.connect(gain);

  if (filterHz != null) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterHz, start);
    filter.Q.setValueAtTime(filterQ, start);
    gain.connect(filter);
    filter.connect(ctx.destination);
  } else {
    gain.connect(ctx.destination);
  }

  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

function marimbaTick(frequency: number, peak: number): void {
  tone({ frequency, duration: 0.16, peak, attack: 0.003 });
  tone({ frequency: frequency * 2, duration: 0.06, peak: peak * 0.28, attack: 0.002 });
}

export function playCountdownStep(step: 3 | 2 | 1): void {
  if (step === 1) {
    tone({ frequency: 1046.5, duration: 0.3, peak: 0.13, type: 'triangle', attack: 0.004 });
    tone({ frequency: 1567.98, delay: 0.012, duration: 0.2, peak: 0.035, attack: 0.003 });
    return;
  }
  marimbaTick(659.25, 0.085);
}

export function playCorrect(): void {
  tone({ frequency: 523.25, duration: 0.5, peak: 0.12, attack: 0.01 });
  tone({ frequency: 659.25, delay: 0.075, duration: 0.58, peak: 0.1, attack: 0.01 });
  tone({ frequency: 1318.5, delay: 0.075, duration: 0.36, peak: 0.02, attack: 0.008 });
}

export function playPass(): void {
  tone({
    frequency: 329.63,
    duration: 0.26,
    peak: 0.075,
    type: 'triangle',
    glideTo: 261.63,
    filterHz: 760,
  });
  tone({
    frequency: 196,
    delay: 0.035,
    duration: 0.22,
    peak: 0.045,
    type: 'sine',
    glideTo: 164.81,
    filterHz: 520,
  });
}

export function playTimeWarning(): void {
  tone({ frequency: 880, duration: 0.07, peak: 0.032, attack: 0.003 });
}

export function playRoundEnd(): void {
  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    tone({
      frequency,
      delay: index * 0.085,
      duration: 1.15,
      peak: 0.075,
      attack: 0.018,
    });
  });
  tone({ frequency: 261.63, duration: 1.25, peak: 0.028, attack: 0.03 });
}
