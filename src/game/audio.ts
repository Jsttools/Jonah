type Tone = "soft" | "storm" | "deep" | "mercy";

let ctx: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  return ctx;
}

export function unlockAudio(): void {
  const audio = context();
  if (audio && audio.state === "suspended") void audio.resume();
}

export function bindAudioVisibility(): () => void {
  const onVis = () => {
    if (document.visibilityState === "visible") unlockAudio();
  };
  document.addEventListener("visibilitychange", onVis);
  return () => document.removeEventListener("visibilitychange", onVis);
}

const TONES: Record<Tone, { freq: number; dur: number }> = {
  soft: { freq: 392, dur: 0.16 },
  storm: { freq: 130, dur: 0.32 },
  deep: { freq: 174, dur: 0.36 },
  mercy: { freq: 494, dur: 0.28 },
};

export function playTone(kind: Tone, muted: boolean): void {
  if (muted) return;
  const audio = context();
  if (!audio) return;
  const { freq, dur } = TONES[kind];
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.04, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

type Rumble = {
  osc: OscillatorNode;
  osc2: OscillatorNode;
  gain: GainNode;
};

let rumble: Rumble | null = null;

export function startRumble(muted: boolean): void {
  stopRumble();
  if (muted) return;
  const audio = context();
  if (!audio) return;
  const osc = audio.createOscillator();
  const osc2 = audio.createOscillator();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  osc.type = "sine";
  osc2.type = "triangle";
  osc.frequency.setValueAtTime(46, audio.currentTime);
  osc2.frequency.setValueAtTime(53, audio.currentTime);
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(160, audio.currentTime);
  gain.gain.setValueAtTime(0.0001, audio.currentTime);
  gain.gain.setTargetAtTime(0.02, audio.currentTime, 0.08);
  osc.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);
  osc.start();
  osc2.start();
  rumble = { osc, osc2, gain };
}

export function stopRumble(): void {
  const audio = ctx;
  const nodes = rumble;
  rumble = null;
  if (!audio || !nodes) return;
  const now = audio.currentTime;
  nodes.gain.gain.cancelScheduledValues(now);
  nodes.gain.gain.setTargetAtTime(0.0001, now, 0.04);
  nodes.osc.stop(now + 0.2);
  nodes.osc2.stop(now + 0.2);
}

export type PlaceCue = "wind" | "deep" | "still";

let windClip: AudioBuffer | null = null;

function windBuffer(audio: AudioContext): AudioBuffer {
  if (windClip && windClip.sampleRate === audio.sampleRate) return windClip;
  const length = Math.floor(audio.sampleRate * 1.6);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  windClip = buffer;
  return buffer;
}

function toneCue(audio: AudioContext, freq: number, dur: number, peak: number): void {
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + dur + 0.05);
}

export function cuePlace(place: PlaceCue, muted: boolean): void {
  if (muted) return;
  const audio = context();
  if (!audio) return;
  if (place === "wind") {
    const now = audio.currentTime;
    const src = audio.createBufferSource();
    src.buffer = windBuffer(audio);
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(240, now + 1.3);
    filter.Q.setValueAtTime(0.7, now);
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.02, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    src.start(now);
    src.stop(now + 1.5);
    return;
  }
  if (place === "deep") {
    toneCue(audio, 82, 1.15, 0.03);
    return;
  }
  toneCue(audio, 494, 0.9, 0.02);
}

export function hush(): void {
  stopRumble();
}
