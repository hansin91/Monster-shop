/* ============================================================
   Soda Dash GP — audio.js
   Procedural WebAudio: one-shot effects plus a continuous
   engine hum whose pitch follows the car's speed.
   ============================================================ */

const Sfx = (() => {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type = 'square', vol = 0.15, slideTo = null) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }

  function noise(dur, vol = 0.2) {
    const ac = ensure();
    if (!ac || muted) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    const gain = ac.createGain();
    gain.gain.value = vol;
    src.buffer = buf;
    src.connect(gain).connect(ac.destination);
    src.start();
  }

  return {
    unlock: ensure,
    start:   () => { tone(523, 0.1, 'square', 0.12); setTimeout(() => tone(659, 0.1, 'square', 0.12), 100); setTimeout(() => tone(784, 0.16, 'square', 0.12), 200); },
    pickup:  () => { tone(880, 0.07, 'square', 0.10); setTimeout(() => tone(1320, 0.10, 'square', 0.10), 70); },
    checkpoint: () => { tone(660, 0.12, 'square', 0.14); setTimeout(() => tone(990, 0.2, 'square', 0.14), 130); },
    crash:   () => { noise(0.3, 0.3); tone(140, 0.35, 'sawtooth', 0.2, 55); },
    bump:    () => noise(0.09, 0.14),
    gameover:() => { tone(392, 0.18, 'square', 0.12); setTimeout(() => tone(311, 0.18, 'square', 0.12), 180); setTimeout(() => tone(233, 0.35, 'square', 0.12), 360); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
  };
})();

/* Continuous engine hum, pitch and volume follow speed. */
const Engine = (() => {
  let osc = null;
  let gain = null;

  return {
    start() {
      const ac = Sfx.unlock();
      if (!ac || osc) return;
      osc = ac.createOscillator();
      gain = ac.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 50;
      gain.gain.value = 0.0;
      osc.connect(gain).connect(ac.destination);
      osc.start();
    },
    setPitch(percent) {
      if (!osc) return;
      osc.frequency.value = 45 + percent * 150;
      gain.gain.value = Sfx.muted ? 0 : 0.015 + percent * 0.045;
    },
    stop() {
      if (osc) { try { osc.stop(); } catch (e) { /* already stopped */ } osc = null; gain = null; }
    },
  };
})();
