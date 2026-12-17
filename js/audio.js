/* ============================================================
   Soda Dash — audio.js
   Procedural sound effects via WebAudio. No audio files needed.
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
    jump:    () => tone(300, 0.18, 'square', 0.12, 620),
    land:    () => noise(0.08, 0.10),
    slide:   () => noise(0.22, 0.12),
    pickup:  () => { tone(880, 0.07, 'square', 0.10); setTimeout(() => tone(1320, 0.10, 'square', 0.10), 70); },
    hit:     () => { noise(0.25, 0.28); tone(160, 0.3, 'sawtooth', 0.18, 60); },
    gameover:() => { tone(392, 0.18, 'square', 0.12); setTimeout(() => tone(311, 0.18, 'square', 0.12), 180); setTimeout(() => tone(233, 0.35, 'square', 0.12), 360); },
    start:   () => { tone(523, 0.1, 'square', 0.12); setTimeout(() => tone(659, 0.1, 'square', 0.12), 100); setTimeout(() => tone(784, 0.16, 'square', 0.12), 200); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
  };
})();
