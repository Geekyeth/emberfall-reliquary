// Synthesised sound: no audio files, everything is WebAudio oscillators and noise.
// A low dripping ambience under soft bell tones keeps the reliquary feeling flooded.

let ctx = null;
let master = null;
let enabled = true;
let ambienceTimer = null;

export function setSoundEnabled(value) {
  enabled = value;
  if (master) master.gain.value = enabled ? 0.5 : 0;
  return enabled;
}

export function soundEnabled() {
  return enabled;
}

function ensureContext() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  ctx = new AudioCtor();
  master = ctx.createGain();
  master.gain.value = enabled ? 0.5 : 0;
  master.connect(ctx.destination);
  startAmbience();
  return ctx;
}

function tone(freq, { type = "sine", dur = 0.25, gain = 0.18, slide = 0, delay = 0 } = {}) {
  const audio = ensureContext();
  if (!audio || !enabled) return;
  const t0 = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.2, gain = 0.14, freq = 900, delay = 0 } = {}) {
  const audio = ensureContext();
  if (!audio || !enabled) return;
  const t0 = audio.currentTime + delay;
  const length = Math.max(1, Math.floor(audio.sampleRate * dur));
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const amp = audio.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(master);
  source.start(t0);
}

function startAmbience() {
  if (ambienceTimer) return;
  const drip = () => {
    if (enabled && ctx && ctx.state === "running") {
      tone(620 + Math.random() * 380, { type: "sine", dur: 0.32, gain: 0.035, slide: -260 });
      if (Math.random() < 0.4) {
        tone(196, { type: "triangle", dur: 1.6, gain: 0.022 });
        tone(294, { type: "sine", dur: 1.9, gain: 0.014, delay: 0.05 });
      }
    }
    ambienceTimer = setTimeout(drip, 2600 + Math.random() * 3400);
  };
  ambienceTimer = setTimeout(drip, 900);
}

export const sfx = {
  unlock() { ensureContext(); },
  cardPlay() { noiseBurst({ dur: 0.12, freq: 1600, gain: 0.08 }); tone(520, { type: "triangle", dur: 0.14, gain: 0.07, slide: 180 }); },
  attack() { noiseBurst({ dur: 0.18, freq: 700, gain: 0.16 }); tone(150, { type: "sawtooth", dur: 0.18, gain: 0.09, slide: -70 }); },
  fire() { noiseBurst({ dur: 0.42, freq: 480, gain: 0.15 }); tone(220, { type: "sawtooth", dur: 0.35, gain: 0.05, slide: 160 }); },
  water() { noiseBurst({ dur: 0.45, freq: 1100, gain: 0.11 }); tone(340, { dur: 0.4, gain: 0.06, slide: -150 }); },
  block() { tone(240, { type: "square", dur: 0.14, gain: 0.07 }); tone(480, { type: "triangle", dur: 0.2, gain: 0.08, delay: 0.03 }); },
  hurt() { tone(180, { type: "sawtooth", dur: 0.25, gain: 0.12, slide: -80 }); },
  heal() { [392, 494, 587].forEach((f, i) => tone(f, { type: "triangle", dur: 0.4, gain: 0.08, delay: i * 0.09 })); },
  gold() { [880, 1175, 1568].forEach((f, i) => tone(f, { dur: 0.22, gain: 0.06, delay: i * 0.06 })); },
  relic() { [262, 392, 523, 784].forEach((f, i) => tone(f, { type: "triangle", dur: 0.7, gain: 0.09, delay: i * 0.11 })); },
  turn() { tone(330, { type: "triangle", dur: 0.2, gain: 0.07 }); },
  victory() { [392, 523, 659, 784].forEach((f, i) => tone(f, { type: "triangle", dur: 0.65, gain: 0.1, delay: i * 0.14 })); },
  defeat() { [330, 262, 196, 131].forEach((f, i) => tone(f, { type: "triangle", dur: 0.8, gain: 0.1, delay: i * 0.22 })); },
  select() { tone(660, { type: "triangle", dur: 0.1, gain: 0.05 }); },
  denied() { tone(140, { type: "square", dur: 0.16, gain: 0.06 }); },
};
