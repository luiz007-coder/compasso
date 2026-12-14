// ===== ÁUDIO: sintetizador, instrumentos e sequenciador =====
// Todos os sons são gerados em tempo real. Quando a trilha original ficar
// pronta, as camadas daqui serão trocadas pelos arquivos de áudio.
window.AUD = (() => {
  let ac = null, musBus, sfxBus, verbIn, master;
  const vol = {mus: 0.7, sfx: 0.8};
  const mtof = m => 440 * 2 ** ((m - 69) / 12);

  function init() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return true; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createDynamicsCompressor();
      master.threshold.value = -14; master.ratio.value = 3;
      master.connect(ac.destination);
      musBus = ac.createGain(); sfxBus = ac.createGain();
      musBus.connect(master); sfxBus.connect(master);
      // reverb feito com ruído que decai
      const conv = ac.createConvolver(), len = ac.sampleRate * 2.8;
      const buf = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = buf.getChannelData(c);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2;
      }
      conv.buffer = buf;
      verbIn = ac.createGain(); verbIn.gain.value = 0.5;
      verbIn.connect(conv); conv.connect(musBus);
      setVol(vol.mus, vol.sfx);
      return true;
    } catch (e) { ac = null; return false; }
  }
  function setVol(m, s) {
    vol.mus = m; vol.sfx = s;
    if (!ac) return;
    musBus.gain.value = m * 0.55;
    sfxBus.gain.value = s * 0.4;
  }
  const now = () => ac ? ac.currentTime : 0;

  // ---- blocos básicos ----
  function voice(t, opt) {
    // opt: freq, type, a (ataque), d (decaimento até sustain), s (sustain 0-1), r, dur, gain, cut, cutEnd, q, detune, send, out
    const g = ac.createGain(), f = ac.createBiquadFilter();
    f.type = "lowpass"; f.Q.value = opt.q || 0.7;
    f.frequency.setValueAtTime(opt.cut || 8000, t);
    if (opt.cutEnd) f.frequency.exponentialRampToValueAtTime(opt.cutEnd, t + (opt.cutT || opt.dur));
    const peak = opt.gain || 0.3, a = opt.a || 0.005, s = opt.s ?? 0, end = t + opt.dur;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    if (s > 0) {
      g.gain.setTargetAtTime(peak * s, t + a, (opt.d || 0.3) / 3);
      g.gain.setValueAtTime(peak * s, end);
      g.gain.exponentialRampToValueAtTime(0.0001, end + (opt.r || 0.3));
    } else {
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + (opt.d || opt.dur));
    }
    const stopAt = (s > 0 ? end + (opt.r || 0.3) : t + a + (opt.d || opt.dur)) + 0.05;
    const oscs = (opt.parts || [[1, 1, opt.type || "sine"]]).map(([mul, amp, type, det]) => {
      const o = ac.createOscillator(), og = ac.createGain();
      o.type = type; o.frequency.value = opt.freq * mul; o.detune.value = (det || 0) + (opt.detune || 0);
      og.gain.value = amp; o.connect(og); og.connect(f); o.start(t); o.stop(stopAt);
      return o;
    });
    f.connect(g); g.connect(opt.out || musBus);
    if (opt.send) { const sg = ac.createGain(); sg.gain.value = opt.send; g.connect(sg); sg.connect(verbIn); }
    return {g, oscs, release(at) {
      at = Math.max(at, ac.currentTime);
      g.gain.cancelScheduledValues(at); g.gain.setTargetAtTime(0.0001, at, 0.08);
      oscs.forEach(o => { try { o.stop(at + 0.5); } catch (e) {} });
    }};
  }
  function noise(t, dur, gain, type, freq, out) {
    const len = Math.max(1, ac.sampleRate * dur | 0), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = b; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(out || musBus); src.start(t); src.stop(t + dur + 0.02);
  }

  // ---- instrumentos ----
  const INST = {
    // você: piano (tocado pelo jogador)
    piano: (m, t, dur, v = 1, out) => voice(t, {freq: mtof(m), dur: Math.max(dur, 0.25), a: 0.004, d: 0.9, s: 0.35, r: 0.6,
      gain: 0.32 * v, cut: 5200, cutEnd: 1400, cutT: 1.2, send: 0.35, out,
      parts: [[1, 1, "triangle"], [2, 0.35, "sine"], [3, 0.12, "sine"], [1, 0.25, "sine", 6]]}),
    // pais: violoncelo
    cello: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur, a: 0.18, d: 0.4, s: 0.8, r: 0.5, gain: 0.13 * v,
      cut: 900, q: 1.2, send: 0.25, parts: [[1, 1, "sawtooth"], [1, 0.6, "sawtooth", 9]]}),
    // amigo: violão
    violao: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: 1.1, a: 0.002, d: 1.1, gain: 0.16 * v,
      cut: 3200, cutEnd: 500, cutT: 0.5, send: 0.18, parts: [[1, 1, "sawtooth"], [2, 0.3, "triangle"]]}),
    // amor: cordas
    cordas: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur, a: 0.5, d: 0.5, s: 0.85, r: 0.9, gain: 0.07 * v,
      cut: 2200, send: 0.5, parts: [[1, 1, "sawtooth", -7], [1, 1, "sawtooth", 7], [2, 0.25, "sawtooth"]]}),
    // filho: caixinha de música
    caixinha: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: 1.4, a: 0.002, d: 1.4, gain: 0.11 * v,
      send: 0.45, parts: [[1, 1, "sine"], [4, 0.22, "sine"], [6.8, 0.06, "sine"]]}),
    // carreira: sintetizador pulsante
    synth: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: 0.18, a: 0.003, d: 0.18, gain: 0.08 * v,
      cut: 2600, cutEnd: 600, q: 4, send: 0.1, parts: [[1, 1, "square"], [1, 0.5, "square", 12]]}),
    // pet: xilofone
    xilo: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: 0.45, a: 0.002, d: 0.45, gain: 0.13 * v,
      send: 0.25, parts: [[1, 1, "sine"], [3.93, 0.25, "sine"], [9.4, 0.05, "sine"]]}),
    // base
    pad: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur, a: 0.8, d: 0.6, s: 0.8, r: 1.2, gain: 0.05 * v,
      cut: 1100, send: 0.6, parts: [[1, 1, "triangle"], [2, 0.3, "sine", 5]]}),
    bass: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur, a: 0.01, d: 0.5, s: 0.6, r: 0.15, gain: 0.16 * v,
      cut: 500, parts: [[1, 1, "triangle"], [2, 0.2, "sine"]]}),
    kick: t => { const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g); g.connect(musBus); o.start(t); o.stop(t + 0.32); },
    snare: t => { noise(t, 0.16, 0.16, "bandpass", 1900); voice(t, {freq: 190, dur: 0.08, d: 0.08, gain: 0.08, type: "triangle"}); },
    hat: (t, v = 1) => noise(t, 0.04, 0.05 * v, "highpass", 7000)
  };

  // ---- efeitos ----
  function sfx(kind) {
    if (!ac) return;
    const t = ac.currentTime;
    if (kind === "hover") voice(t, {freq: mtof(91), dur: 0.05, d: 0.05, gain: 0.12, type: "square", out: sfxBus});
    if (kind === "click") { voice(t, {freq: mtof(84), dur: 0.06, d: 0.06, gain: 0.18, type: "square", out: sfxBus});
      voice(t + 0.05, {freq: mtof(91), dur: 0.08, d: 0.08, gain: 0.14, type: "square", out: sfxBus}); }
    if (kind === "miss") voice(t, {freq: 150, dur: 0.18, d: 0.18, gain: 0.12, type: "triangle", cut: 600, out: sfxBus});
    if (kind === "choose") [72, 76, 79].forEach((m, i) => voice(t + i * 0.07, {freq: mtof(m + 12), dur: 0.3, d: 0.3, gain: 0.12, type: "triangle", out: sfxBus, send: 0.3}));
  }

  // ---- sequenciador de acompanhamento ----
  // song: {bpm, chords: [[root, third, fifth]...] (um por compasso), drums}
  // layers: Set com os instrumentos ativos
  let seqTimer = null;
  function playBacking(song, startT, layers, opts = {}) {
    stopBacking();
    const spb = 60 / song.bpm, e8 = spb / 2;
    let step = opts.fromStep || 0;
    const total = song.chords.length * 8;
    seqTimer = setInterval(() => {
      if (!ac) return;
      while (step < total && startT + step * e8 < ac.currentTime + 0.25) {
        const t = startT + step * e8, bar = step >> 3, i = step & 7, ch = song.chords[bar], [r, th, fi] = ch;
        const lastBar = bar === song.chords.length - 1;
        const L = typeof layers === "function" ? layers() : layers;
        const v = song.vel || 1;
        // base
        if (i === 0) { [r + 12, th + 12, fi + 12].forEach(m => INST.pad(m, t, e8 * 8 * 0.95, v)); INST.bass(r - 12, t, e8 * (lastBar ? 8 : 3.6), v); }
        if (i === 4 && !lastBar && song.bpm > 80) INST.bass(r - 12, t, e8 * 3.6, v * 0.8);
        if (song.drums && !lastBar) {
          if (i === 0 || i === 4 || (song.drums > 1 && i === 5)) INST.kick(t);
          if (i === 2 || i === 6) INST.snare(t);
          INST.hat(t, i % 2 ? 0.6 : 1);
        }
        if (L.has("cello") && (i === 0 || i === 4)) INST.cello(r - 12, t, e8 * (lastBar ? 8 : 3.8), v);
        if (L.has("violao") && !lastBar) INST.violao([r, fi, r + 12, th + 12, fi + 12, th + 12, r + 12, fi][i], t, e8, v);
        if (L.has("cordas") && i === 0) { INST.cordas(th + 12, t, e8 * 7.6, v); INST.cordas(fi + 12, t, e8 * 7.6, v); }
        if (L.has("caixinha") && (i === 0 || i === 3 || i === 6)) INST.caixinha([fi + 24, th + 24, r + 36][i / 3], t, e8, v);
        if (L.has("synth") && !lastBar) INST.synth(i % 2 ? fi + 12 : r + 12, t, e8, v);
        if (L.has("xilo") && (i === 3 || i === 7)) INST.xilo((i === 3 ? th : fi) + 24, t, e8, v);
        step++;
      }
      if (step >= total) stopBacking();
    }, 40);
  }
  function stopBacking() { if (seqTimer) clearInterval(seqTimer); seqTimer = null; }

  function suspend() { if (ac && ac.state === "running") return ac.suspend(); }
  function resume() { if (ac && ac.state === "suspended") return ac.resume(); }

  return {init, setVol, now, INST, sfx, playBacking, stopBacking, suspend, resume, get ready() { return !!ac; }};
})();
