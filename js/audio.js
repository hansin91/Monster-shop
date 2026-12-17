/* ============================================================
   Soda Dash GP — audio.js
   Procedural WebAudio: one-shot effects, a continuous engine
   hum pitched to speed, and an original chiptune soundtrack —
   a driving loop plus a checkpoint fanfare, sequenced live.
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

/* Original chiptune soundtrack: a four-bar driving loop with bass,
   lead and hats, plus a rising fanfare for checkpoints. */
const Music = (() => {
  let timer = null;
  let nextTime = 0;
  let step = 0;
  let playing = false;

  const BPM = 132;
  const STEP = 60 / BPM / 2;          // eighth notes
  const LOOKAHEAD = 0.18;
  const TICK = 50;

  const m2f = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // C — G — Am — F, bouncy root/octave/fifth bass
  const bassRoots = [48, 43, 45, 41];
  const bassOffsets = [0, 12, 7, 12, 0, 12, 7, 10];

  // Original lead melody, one entry per eighth note (MIDI or null)
  const lead = [
    76, null, 79, null, 76, null, 72, 74,
    71, null, 74, null, 79, null, 76, null,
    81, null, 79, 76, 74, null, 76, null,
    77, null, 74, null, 72, null, 74, 76,
  ];

  function voice(ac, t, midi, dur, type, vol) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.value = m2f(midi);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function hat(ac, t) {
    const len = Math.floor(ac.sampleRate * 0.03);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    const g = ac.createGain();
    g.gain.value = 0.03;
    src.buffer = buf;
    src.connect(g).connect(ac.destination);
    src.start(t);
  }

  function tick() {
    const ac = Sfx.unlock();
    if (!ac) return;
    while (nextTime < ac.currentTime + LOOKAHEAD) {
      if (!Sfx.muted) {
        const bar = Math.floor(step / 8) % 4;
        const s = step % 8;
        const root = bassRoots[bar];
        voice(ac, nextTime, root + bassOffsets[s], STEP * 0.9, 'triangle', 0.09);
        const n = lead[step % lead.length];
        if (n) voice(ac, nextTime, n, STEP * 1.6, 'square', 0.045);
        if (s % 2 === 0) hat(ac, nextTime);
      }
      nextTime += STEP;
      step++;
    }
  }

  return {
    start() {
      const ac = Sfx.unlock();
      if (!ac || playing) return;
      playing = true;
      step = 0;
      nextTime = ac.currentTime + 0.1;
      timer = setInterval(tick, TICK);
    },
    stop() {
      playing = false;
      if (timer) { clearInterval(timer); timer = null; }
    },
    fanfare() {
      const ac = Sfx.unlock();
      if (!ac || Sfx.muted) return;
      const t0 = ac.currentTime + 0.02;
      const s = 0.09;
      [72, 76, 79, 84].forEach((m, i) => voice(ac, t0 + i * s, m, s * 1.2, 'square', 0.1));
      [84, 88, 91].forEach((m) => voice(ac, t0 + 4 * s, m, 0.5, 'square', 0.08));
      [60, 64, 67].forEach((m) => voice(ac, t0 + 4 * s, m, 0.5, 'triangle', 0.07));
    },
  };
})();
