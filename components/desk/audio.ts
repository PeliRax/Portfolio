// Tiny synth for the MIDI keyboard and the duck squeaks, so the site needs
// no audio files. Sound starts off; playing the MIDI keyboard turns it on.

let context: AudioContext | null = null;
let soundOn = false;
const listeners = new Set<() => void>();

export function isSoundOn() {
  return soundOn;
}

export function setSoundOn(on: boolean) {
  if (on === soundOn) return;
  soundOn = on;
  listeners.forEach((listener) => listener());
}

/** For useSyncExternalStore. */
export function subscribeToSound(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function audio() {
  if (!soundOn || typeof window === "undefined") return null;
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
  return context;
}

/** Plays a note, counted in semitones from middle C. */
export function playNote(semitone: number) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const freq = 261.63 * 2 ** (semitone / 12);

  const envelope = ac.createGain();
  envelope.gain.setValueAtTime(0.0001, t);
  envelope.gain.exponentialRampToValueAtTime(0.22, t + 0.01);
  envelope.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
  envelope.connect(ac.destination);

  const voices = [
    ["triangle", 1, 1],
    ["sine", 2, 0.3],
  ] as const;
  for (const [type, multiple, level] of voices) {
    const osc = ac.createOscillator();
    osc.type = type;
    osc.frequency.value = freq * multiple;
    const gain = ac.createGain();
    gain.gain.value = level;
    osc.connect(gain).connect(envelope);
    osc.start(t);
    osc.stop(t + 1.5);
  }
}

export function squeak(pitch = 1) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;

  const osc = ac.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(900 * pitch, t);
  osc.frequency.exponentialRampToValueAtTime(1700 * pitch, t + 0.05);
  osc.frequency.exponentialRampToValueAtTime(1100 * pitch, t + 0.22);

  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1800 * pitch;
  filter.Q.value = 3;

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);

  osc.connect(filter).connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.26);
}
