// audio.js — semua bunyi dibuat dengan WebAudio, tanpa file suara.
// Peluit, tendangan, dan sorakan penonton; konteks dibuat saat interaksi pertama.

export function createSfx() {
  let ctx = null;
  let unlocked = false;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, gain, when) {
    const c = ac();
    if (!c) return;
    const t0 = c.currentTime + (when || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  function noiseBurst(dur, gain, lowpass) {
    const c = ac();
    if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = lowpass || 1200;
    const g = c.createGain();
    g.gain.value = gain || 0.25;
    src.connect(f).connect(g).connect(c.destination);
    src.start();
  }

  return {
    unlock() { if (!unlocked) { unlocked = true; ac(); } },
    kick() { tone(140, 0.09, 'triangle', 0.2); noiseBurst(0.06, 0.12, 900); },
    pass() { tone(220, 0.07, 'triangle', 0.14); },
    shoot() { tone(110, 0.14, 'sawtooth', 0.16); noiseBurst(0.12, 0.18, 700); },
    // Sorakan penonton: derau panjang + nada-nada acak seperti kerumunan,
    // dibuka bunyi klakson stadion singkat.
    cheer() {
      tone(392, 0.45, 'square', 0.05, 0);
      noiseBurst(1.8, 0.32, 1600);
      for (let i = 0; i < 7; i++) tone(520 + Math.random() * 420, 0.25, 'sine', 0.05, 0.1 + i * 0.16);
    },
    // Peluit: dua nada tinggi bergantian, seperti peluit wasit.
    whistle(times) {
      const n = times || 1;
      for (let i = 0; i < n; i++) {
        tone(2350, 0.22, 'square', 0.06, i * 0.32);
        tone(2550, 0.22, 'square', 0.06, i * 0.32 + 0.11);
      }
    },
  };
}
