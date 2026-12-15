window.AUD = (() => {
  let ac = null, musBus, sfxBus, verbIn, master, dist, toneF, leadBus, backBus, noiseBuf, OUT = null;
  const pans = {};
  const vol = {mus: 0.7, sfx: 0.8};
  const mtof = m => 440 * 2 ** ((m - 69) / 12);

  function init() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return true; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createDynamicsCompressor();
      master.threshold.value = -14; master.ratio.value = 3;
      const lim = ac.createDynamicsCompressor();
      lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.12;
      const trim = ac.createGain(); trim.gain.value = 0.85;
      master.connect(trim); trim.connect(lim); lim.connect(ac.destination);
      musBus = ac.createGain(); sfxBus = ac.createGain();
      toneF = ac.createBiquadFilter(); toneF.type = "lowpass"; toneF.frequency.value = 16000;
      musBus.connect(toneF); toneF.connect(master); sfxBus.connect(master);
      const lc = ac.createDynamicsCompressor();
      lc.threshold.value = -22; lc.knee.value = 8; lc.ratio.value = 4; lc.attack.value = 0.008; lc.release.value = 0.3;
      leadBus = ac.createGain(); leadBus.gain.value = 0.6; leadBus.connect(lc); lc.connect(musBus);
      backBus = ac.createGain(); backBus.connect(musBus);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const conv = ac.createConvolver(), len = ac.sampleRate * 2;
      const buf = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = buf.getChannelData(c);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2;
      }
      conv.buffer = buf;
      verbIn = ac.createGain(); verbIn.gain.value = 0.5;
      verbIn.connect(conv); conv.connect(musBus);
      dist = ac.createWaveShaper();
      const curve = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(x * 6); }
      dist.curve = curve;
      const dg = ac.createGain(); dg.gain.value = 0.35; dist.connect(dg); dg.connect(musBus);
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
  function panBus(p) {
    const k = Math.round(p * 20);
    if (pans[k]) return pans[k];
    const g = ac.createGain();
    if (ac.createStereoPanner) { const sp = ac.createStereoPanner(); sp.pan.value = k / 20; g.connect(sp); sp.connect(musBus); } else g.connect(musBus);
    return (pans[k] = g);
  }
  function onPan(p, fn) { OUT = p ? panBus(p) : null; try { fn(); } finally { OUT = null; } }

  function voice(t, o) {
    const g = ac.createGain(), f = ac.createBiquadFilter();
    f.type = "lowpass"; f.Q.value = o.q || 0.7;
    f.frequency.setValueAtTime(o.cut || 8000, t);
    if (o.cutEnd) f.frequency.exponentialRampToValueAtTime(o.cutEnd, t + (o.cutT || o.dur));
    const peak = o.gain || 0.3, a = o.a || 0.005, s = o.s ?? 0, end = t + o.dur;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    if (s > 0) {
      g.gain.setTargetAtTime(peak * s, t + a, (o.d || 0.3) / 3);
      g.gain.setValueAtTime(peak * s, end);
      g.gain.exponentialRampToValueAtTime(0.0001, end + (o.r || 0.3));
    } else g.gain.exponentialRampToValueAtTime(0.0001, t + a + (o.d || o.dur));
    const stopAt = (s > 0 ? end + (o.r || 0.3) : t + a + (o.d || o.dur)) + 0.05;
    const oscs = (o.parts || [[1, 1, o.type || "sine"]]).map(([mul, amp, type, det]) => {
      const osc = ac.createOscillator(), og = ac.createGain();
      osc.type = type; osc.frequency.value = o.freq * mul; osc.detune.value = (det || 0) + (o.detune || 0);
      if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib[0];
        lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vib[1], t + 0.35); l.connect(lg); lg.connect(osc.detune); l.start(t); l.stop(stopAt); }
      og.gain.value = amp; osc.connect(og); og.connect(f); osc.start(t); osc.stop(stopAt);
      return osc;
    });
    f.connect(g); g.connect(o.out || OUT || musBus);
    if (o.send) { const sg = ac.createGain(); sg.gain.value = o.send; g.connect(sg); sg.connect(verbIn); }
    return {release(at) {
      at = Math.max(at, ac.currentTime);
      if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(at);
      else { const v = g.gain.value; g.gain.cancelScheduledValues(at); g.gain.setValueAtTime(v, at); }
      g.gain.setTargetAtTime(0.0001, at, 0.08);
      oscs.forEach(x => { try { x.stop(at + 0.5); } catch (e) {} });
    }};
  }
  function noise(t, dur, gain, type, freq, out) {
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(out || OUT || musBus); src.start(t, Math.random() * Math.max(0, 1.95 - dur)); src.stop(t + dur + 0.02);
  }

  const INST = {
    piano: (m, t, dur, v = 1, out) => voice(t, {freq: mtof(m), dur: Math.max(dur, 0.25), a: 0.004, d: 0.9, s: 0.35, r: 0.6,
      gain: 0.32 * v, cut: 5200, cutEnd: 1400, cutT: 1.2, send: 0.35, out,
      parts: [[1, 1, "triangle"], [2, 0.35, "sine"], [3, 0.12, "sine"], [1, 0.25, "sine", 6]]}),
    cello: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur, a: 0.18, d: 0.4, s: 0.8, r: 0.5, gain: 0.13 * v,
      cut: 900, q: 1.2, send: 0.25, parts: [[1, 1, "sawtooth"], [1, 0.6, "sawtooth", 9]]}),
    violao: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: 1.1, a: 0.002, d: 1.1, gain: 0.15 * v,
      cut: 3200, cutEnd: 500, cutT: 0.5, send: 0.18, parts: [[1, 1, "sawtooth"], [2, 0.3, "triangle"]]}),
    cordas: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur, a: 0.5, d: 0.5, s: 0.85, r: 0.9, gain: 0.07 * v,
      cut: 2200, send: 0.5, parts: [[1, 1, "sawtooth", -7], [1, 1, "sawtooth", 7], [2, 0.25, "sawtooth"]]}),
    caixinha: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: 1.4, a: 0.002, d: 1.4, gain: 0.11 * v,
      send: 0.45, parts: [[1, 1, "sine"], [4, 0.22, "sine"], [6.8, 0.06, "sine"]]}),
    synth: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: 0.18, a: 0.003, d: 0.18, gain: 0.08 * v,
      cut: 2600, cutEnd: 600, q: 4, send: 0.1, parts: [[1, 1, "square"], [1, 0.5, "square", 12]]}),
    xilo: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: 0.45, a: 0.002, d: 0.45, gain: 0.13 * v,
      send: 0.25, parts: [[1, 1, "sine"], [3.93, 0.25, "sine"], [9.4, 0.05, "sine"]]}),
    pad: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur, a: 0.8, d: 0.6, s: 0.8, r: 1.2, gain: 0.05 * v,
      cut: 1100, send: 0.6, parts: [[1, 1, "triangle"], [2, 0.3, "sine", 5]]}),
    padSaw: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur, a: 0.3, d: 0.5, s: 0.7, r: 0.6, gain: 0.035 * v,
      cut: 1600, send: 0.4, parts: [[1, 1, "sawtooth", -9], [1, 1, "sawtooth", 9]]}),
    epiano: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur, a: 0.01, d: 1.2, s: 0.3, r: 0.6, gain: 0.07 * v,
      cut: 2400, send: 0.3, parts: [[1, 1, "sine"], [2, 0.2, "sine"], [14, 0.015, "sine"]]}),
    bass: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur, a: 0.01, d: 0.5, s: 0.6, r: 0.15, gain: 0.16 * v,
      cut: 500, parts: [[1, 1, "triangle"], [2, 0.2, "sine"]]}),
    bassSaw: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur, a: 0.005, d: 0.2, s: 0.5, r: 0.08, gain: 0.12 * v,
      cut: 1400, cutEnd: 300, cutT: 0.2, q: 3, parts: [[1, 1, "sawtooth"], [0.5, 0.6, "square"]]}),
    guita: (m, t, dur, v = 1) => [0, 7, 12].forEach(k => voice(t, {freq: mtof(m + k), dur, a: 0.003, d: dur, gain: 0.05 * v,
      cut: 2800, out: dist, parts: [[1, 1, "sawtooth"], [1, 0.7, "square", 8]]})),
    toy: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: Math.max(dur, 0.2), a: 0.002, d: 0.5, s: 0.2, r: 0.3, gain: 0.16 * v,
      cut: 3000, cutEnd: 1200, send: 0.3, parts: [[1, 1, "triangle"], [2, 0.25, "sine"], [4, 0.08, "sine"]]}),
    guitLead: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: Math.max(dur, 0.2), a: 0.004, d: 0.5, s: 0.55, r: 0.25, gain: 0.1 * v,
      cut: 2600, cutEnd: 1500, cutT: 0.4, q: 1.5, send: 0.25, vib: [5.5, 12], parts: [[1, 1, "sawtooth"], [1, 0.5, "triangle", 7], [2, 0.12, "sine"]]}),
    gtr: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur, a: 0.003, d: 0.6, s: 0.25, r: 0.12, gain: 0.045 * v,
      cut: 3000, cutEnd: 1100, cutT: 0.35, send: 0.15, parts: [[1, 1, "sawtooth"], [2, 0.3, "triangle"], [1, 0.5, "triangle", 6]]}),
    bell: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: Math.max(dur, 0.4), a: 0.003, d: 1.6, s: 0.25, r: 1.2, gain: 0.16 * v,
      send: 0.7, parts: [[1, 1, "sine"], [2.76, 0.3, "sine"], [5.4, 0.12, "sine"], [1, 0.3, "triangle", 7]]}),
    pluck: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: Math.max(dur, 0.2), a: 0.002, d: 0.35, s: 0.3, r: 0.2, gain: 0.2 * v,
      cut: 4200, cutEnd: 900, cutT: 0.3, send: 0.25, parts: [[1, 1, "sawtooth"], [1, 0.5, "triangle", 10]]}),
    leadSq: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: Math.max(dur, 0.15), a: 0.003, d: 0.2, s: 0.6, r: 0.15, gain: 0.08 * v,
      cut: 3000, q: 5, send: 0.2, parts: [[1, 1, "square"], [1, 0.6, "sawtooth", 14], [0.5, 0.3, "square"]]}),
    sax: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: Math.max(dur, 0.25), a: 0.05, d: 0.3, s: 0.8, r: 0.25, gain: 0.11 * v,
      cut: 2000, q: 3, send: 0.3, vib: [5, 14], parts: [[1, 1, "sawtooth"], [2, 0.25, "square"]]}),
    flauta: (m, t, dur, v = 1) => { noise(t, 0.08, 0.03 * v, "bandpass", mtof(m) * 2); return voice(t, {freq: mtof(m), dur: Math.max(dur, 0.25), a: 0.06, d: 0.3, s: 0.85, r: 0.3, gain: 0.16 * v,
      send: 0.4, vib: [5.2, 10], parts: [[1, 1, "sine"], [2, 0.12, "sine"], [3, 0.05, "triangle"]]}); },
    nylon: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: 0.9, a: 0.003, d: 0.9, gain: 0.12 * v,
      cut: 2200, cutEnd: 600, cutT: 0.4, send: 0.2, parts: [[1, 1, "triangle"], [2, 0.25, "sawtooth"]]}),
    xiloLead: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: Math.max(dur, 0.3), a: 0.002, d: 0.5, s: 0.15, r: 0.3, gain: 0.2 * v,
      send: 0.3, parts: [[1, 1, "sine"], [3.93, 0.3, "sine"], [9.4, 0.06, "sine"], [2, 0.15, "triangle"]]}),
    violino: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: Math.max(dur, 0.3), a: 0.09, d: 0.3, s: 0.8, r: 0.35, gain: 0.05 * v,
      cut: 3200, q: 1.5, send: 0.45, vib: [5.6, 16], parts: [[1, 1, "sawtooth"], [1, 0.5, "sawtooth", 6], [2, 0.15, "triangle"]]}),
    tuba: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur, a: 0.02, d: 0.25, s: 0.5, r: 0.1, gain: 0.17 * v,
      cut: 700, cutEnd: 380, cutT: 0.25, parts: [[1, 1, "triangle"], [1, 0.4, "sawtooth"]]}),
    ride: (t, v = 1) => { noise(t, 0.28, 0.035 * v, "highpass", 6500); voice(t, {freq: 4300, dur: 0.25, d: 0.25, gain: 0.012 * v, type: "square", cut: 9000}); },
    brush: (t, v = 1) => noise(t, 0.2, 0.025 * v, "bandpass", 3200),
    lamento: (m, t, dur, v = 1) => { INST.piano(m, t, dur + 0.6, v * 0.42); return INST.violino(m, t + 0.03, dur * 1.02, v * 2.3); },
    pizz: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: 0.3, a: 0.002, d: 0.3, gain: 0.12 * v,
      cut: 2600, cutEnd: 700, cutT: 0.2, send: 0.3, parts: [[1, 1, "triangle"], [2, 0.2, "sine"]]}),
    block: (t, v = 1, f = 900) => voice(t, {freq: f, dur: 0.05, d: 0.05, gain: 0.05 * v, type: "sine", cut: 4000}),
    tom: (t, m, v = 1) => { const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(mtof(m), t); o.frequency.exponentialRampToValueAtTime(mtof(m) * 0.6, t + 0.25);
      g.gain.setValueAtTime(0.22 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g); g.connect(OUT || musBus); o.start(t); o.stop(t + 0.32); },
    sopro: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: Math.max(dur, 0.6), a: 0.45, d: 0.6, s: 0.9, r: 1.4, gain: 0.07 * v,
      cut: 1600, send: 0.6, vib: [4.5, 6], parts: [[1, 1, "triangle"], [1, 0.6, "sine", 4], [2, 0.08, "sine"]]}),
    rim: t => voice(t, {freq: 1700, dur: 0.03, d: 0.03, gain: 0.08, type: "square", cut: 3000}),
    crackle: t => { for (let k = 0; k < 3; k++) noise(t + Math.random() * 0.2, 0.004, 0.05 * Math.random(), "highpass", 3000); },
    kick: (t, v = 1) => { const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      g.gain.setValueAtTime(0.5 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g); g.connect(OUT || musBus); o.start(t); o.stop(t + 0.32); },
    snare: (t, v = 1) => { noise(t, 0.16, 0.16 * v, "bandpass", 1900); voice(t, {freq: 190, dur: 0.08, d: 0.08, gain: 0.08 * v, type: "triangle"}); },
    clap: t => { [0, 0.012, 0.024].forEach(k => noise(t + k, 0.09, 0.09, "bandpass", 1400)); },
    hat: (t, v = 1) => noise(t, 0.04, 0.05 * v, "highpass", 7000),
    shaker: (t, v = 1) => noise(t, 0.06, 0.03 * v, "highpass", 5000)
  };

  const LOUD = {piano: 0.48, bell: 0.82, caixinha: 3, epiano: 1.95, flauta: 0.7, guitLead: 1.5, leadSq: 1.45, pluck: 1.15, sax: 1.65, toy: 1.05, xiloLead: 1.1};
  const BACKVOL = {menu: 0.55, colegio: 1, indie: 1, indieL: 1, brinca: 4, urbano: 0.85, beatles: 0.85, jazz: 0.95, classico: 2, caixa: 2.6, marcha: 1.25, rock: 1, dream: 1.2, pop: 0.85, punk: 1, eletro: 1.25, warm: 0.9, folk: 0.62, swing: 0.68, balada: 0.9, lofi: 0.92, velho: 0.85, saudade: 1.5, requiem: 1.1};
  function lead(kind, m, t, dur, v = 1) {
    if (!ac) return null;
    const prev = OUT; OUT = leadBus;
    try { return (INST[kind] || INST.piano)(m, t, dur, v * (LOUD[kind] || 1)) || null; } finally { OUT = prev; }
  }
  function guide(m, t, dur, v = 1) {
    return voice(t, {freq: mtof(m), dur: Math.max(dur, 0.2), a: 0.03, d: 0.35, s: 0.7, r: 0.5, gain: 0.11 * v, cut: 2600, send: 0.45, out: leadBus,
      parts: [[1, 1, "triangle"], [2, 0.18, "sine"], [1, 0.4, "sine", 5]]});
  }
  function metro(t, acc) {
    if (!ac) return;
    voice(t, {freq: acc ? 1760 : 1320, dur: 0.05, d: 0.06, gain: acc ? 0.5 : 0.35, type: "square", cut: 6000, out: master});
    voice(t, {freq: acc ? 880 : 660, dur: 0.04, d: 0.05, gain: 0.25, type: "sine", out: master});
  }
  const lastSfx = {};
  function sfx(kind) {
    if (!ac) return;
    const t = ac.currentTime;
    if (lastSfx[kind] != null && t - lastSfx[kind] < 0.06) return;
    lastSfx[kind] = t;
    if (kind === "hover") voice(t, {freq: mtof(91), dur: 0.05, d: 0.05, gain: 0.12, type: "square", out: sfxBus});
    if (kind === "click") { voice(t, {freq: mtof(84), dur: 0.06, d: 0.06, gain: 0.18, type: "square", out: sfxBus});
      voice(t + 0.05, {freq: mtof(91), dur: 0.08, d: 0.08, gain: 0.14, type: "square", out: sfxBus}); }
    if (kind === "miss") voice(t, {freq: 150, dur: 0.18, d: 0.18, gain: 0.12, type: "triangle", cut: 600, out: sfxBus});
    if (kind === "thunder") { noise(t, 1.8, 0.5, "lowpass", 180, sfxBus); noise(t + 0.05, 0.4, 0.25, "lowpass", 600, sfxBus); }
    if (kind === "milestone") [79, 84, 88, 91].forEach((m, i) => voice(t + i * 0.06, {freq: mtof(m), dur: 0.4, d: 0.4, gain: 0.1, type: "triangle", out: sfxBus, send: 0.4}));
    if (kind === "choose") [72, 76, 79].forEach((m, i) => voice(t + i * 0.07, {freq: mtof(m + 12), dur: 0.3, d: 0.3, gain: 0.12, type: "triangle", out: sfxBus, send: 0.3}));
  }

  function strum([r, th, fi], t, dur, v, up) {
    const vs = [r, fi, r + 12, th + 12, fi + 12];
    (up ? vs.slice(2).reverse() : vs).forEach((m, k) => INST.gtr(m, t + k * 0.009, dur, v * (up ? 0.6 : 1)));
  }
  const STYLES = {
    menu(t, i, [r, th, fi], e8, v) {
      if (i === 0) { [r + 12, th + 12, fi + 12].forEach(m => INST.pad(m, t, e8 * 8.6, v * 0.8)); INST.pad(r, t, e8 * 8.6, v * 0.6); }
    },
    colegio(t, i, ch, e8, v, last) {
      const [r] = ch;
      if (last) { if (i === 0) { strum(ch, t, e8 * 8, v); INST.kick(t); INST.bass(r - 12, t, e8 * 8, v); } return; }
      if (i === 0 || i === 4 || i === 5) INST.kick(t, 0.8);
      if (i === 2 || i === 6) INST.snare(t, 0.6);
      INST.hat(t, i % 2 ? 0.5 : 0.9);
      INST.bass(r - 12, t, e8 * 0.85, v * (i % 2 ? 0.75 : 1));
      if ([0, 3, 4, 6].includes(i)) strum(ch, t, e8 * (i === 0 || i === 4 ? 2.6 : 1.4), v * (i === 0 ? 1 : 0.75), i === 3);
    },
    indie(t, i, ch, e8, v, last) {
      const [r, th, fi] = ch;
      if (last) { if (i === 0) { strum(ch, t, e8 * 8, v); INST.bass(r - 12, t, e8 * 8, v); [r, th, fi].forEach((m, k) => INST.xilo(m + 24, t + k * 0.1, e8, v * 0.4)); } return; }
      if (i === 0 || i === 3) INST.kick(t, 0.7);
      if (i === 4) INST.snare(t, 0.5);
      if (i === 2 || i === 6) INST.clap(t);
      INST.shaker(t, i % 2 ? 0.5 : 0.8);
      if (i === 0 || i === 3 || i === 4 || i === 6) INST.bass((i === 6 ? fi : r) - 12, t, e8 * 1.6, v);
      if ([0, 2, 3, 5, 6, 7].includes(i)) strum(ch, t, e8 * 1.6, v * (i === 0 ? 0.9 : 0.6), i % 2 === 1);
      if (i === 7) INST.xilo([r, th, fi][Math.random() * 3 | 0] + 24, t, e8, v * 0.3);
    },
    indieL(t, i, ch, e8, v, last) {
      const [r, th, fi] = ch;
      if (i === 0) [r + 12, th + 12, fi + 12].forEach(m => INST.pad(m, t, e8 * 8 * 0.95, v * 0.6));
      if (last) { if (i === 0) { strum(ch, t, e8 * 8, v * 0.8); INST.bass(r - 12, t, e8 * 8, v); } return; }
      if (i === 0) INST.kick(t, 0.6);
      if (i === 4) INST.snare(t, 0.4);
      INST.shaker(t, i % 2 ? 0.35 : 0.55);
      if (i === 0 || i === 4) INST.bass((i ? fi : r) - 12, t, e8 * 3.5, v);
      if (i === 0 || i === 3 || i === 6) strum(ch, t, e8 * 2.5, v * (i ? 0.5 : 0.75), i === 3);
      INST.xilo([r, fi, r + 12, th + 12, fi + 12, th + 12, r + 12, fi][i] + 12, t, e8 * 2, v * 0.18);
    },
    caixa(t, i, [r, th, fi], e8, v, last) {
      if (last) { if (i === 0) { INST.bass(r - 12, t, e8 * 8, v); [r, th, fi].forEach(m => INST.nylon(m + 12, t, e8, v * 0.7)); } return; }
      if ([0, 4].includes(i)) INST.bass(r - 12, t, e8 * 0.8, v); if ([2, 6].includes(i)) INST.bass(fi - 12, t, e8 * 0.8, v);
      if (i === 2 || i === 6) INST.clap(t);
      if (i === 0 || i === 4) INST.kick(t, 0.5);
      if (i % 2 === 1) [r, th, fi].forEach((m, k) => INST.nylon(m + 12, t + k * 0.008, e8, v * 0.45));
      INST.xilo([r, th, fi, th + 12, fi, th, r + 12, fi][i] + 24, t, e8, v * 0.25);
    },
    rock(t, i, [r], e8, v, last) {
      if (last) { if (i === 0) { INST.guita(r, t, e8 * 8, v); INST.kick(t); INST.bassSaw(r - 12, t, e8 * 6, v); } return; }
      if (i === 0 || i === 3 || i === 4) INST.kick(t);
      if (i === 2 || i === 6) INST.snare(t);
      INST.hat(t, i % 2 ? 0.7 : 1.2);
      INST.guita(r, t, e8 * 0.85, v * (i === 0 ? 1.2 : 0.9));
      INST.bassSaw(r - 12, t, e8 * 0.8, v);
    },
    dream(t, i, [r, th, fi], e8, v, last) {
      if (i === 0) { [r + 12, th + 12, fi + 12].forEach(m => INST.pad(m, t, e8 * 8 * 0.95, v)); INST.bass(r - 12, t, e8 * 7.5, v * 0.8); }
      if (!last) INST.epiano([r, fi, r + 12, th + 12, fi + 12, th + 12, r + 12, fi][i] + 12, t, e8 * 2, v * 0.6);
      if (!last && i === 4) INST.snare(t, 0.35);
    },
    pop(t, i, [r, th, fi], e8, v, last) {
      if (i === 0) [r + 12, th + 12, fi + 12].forEach(m => INST.pad(m, t, e8 * 8 * 0.95, v));
      if (last) { if (i === 0) { INST.bass(r - 12, t, e8 * 8, v); INST.kick(t); } return; }
      if (i === 0 || i === 4 || i === 5) INST.kick(t);
      if (i === 2 || i === 6) INST.snare(t);
      INST.hat(t, i % 2 ? 0.6 : 1);
      INST.bass((i % 2 ? r + 12 : r) - 12, t, e8 * 0.9, v);
    },
    eletro(t, i, [r, th, fi], e8, v, last) {
      if (i === 0) [r + 12, th + 12, fi + 12].forEach(m => INST.padSaw(m, t, e8 * 8 * 0.95, v * 0.8));
      if (last) { if (i === 0) INST.kick(t); return; }
      if (i % 2 === 0) INST.kick(t);
      if (i === 2 || i === 6) INST.clap(t);
      if (i % 2 === 1) { INST.hat(t, 1.2); INST.bassSaw(r - 12, t, e8 * 0.7, v); }
      const arp = [r, th, fi, r + 12];
      INST.synth(arp[(i * 2) % 4] + 12, t, e8 / 2, v * 0.6); INST.synth(arp[(i * 2 + 1) % 4] + 12, t + e8 / 2, e8 / 2, v * 0.5);
    },
    warm(t, i, [r, th, fi], e8, v, last) {
      if (last) { if (i === 0) { INST.bass(r - 12, t, e8 * 8, v); [r, th, fi, r + 12].forEach((m, k) => INST.nylon(m, t + k * 0.03, e8, v)); } return; }
      if (i === 0 || i === 3 || i === 5) [th, fi, r + 12, th + 12].forEach((m, k) => INST.nylon(m, t + k * 0.01, e8, v * 0.55));
      if (i === 0) INST.bass(r - 12, t, e8 * 2.5, v); if (i === 3) INST.bass(fi - 12, t, e8 * 1.5, v); if (i === 4) INST.bass(fi - 24, t, e8 * 2, v);
      if ([0, 3, 6].includes(i)) INST.rim(t);
      INST.shaker(t, i % 2 ? 0.6 : 1);
    },
    lofi(t, i, [r, th, fi], e8, v, last) {
      INST.crackle(t);
      if (i === 0) [th, fi, r + 12, th + 12].forEach(m => INST.epiano(m, t, e8 * 7, v * 0.9));
      if (last) { if (i === 0) INST.bass(r - 12, t, e8 * 8, v); return; }
      const sw = i % 2 ? e8 * 0.18 : 0;
      if (i === 0 || i === 5) INST.kick(t + sw, 0.7);
      if (i === 4) INST.snare(t, 0.45);
      INST.hat(t + sw, i % 2 ? 0.5 : 0.8);
      if (i === 0 || i === 3) INST.bass((i ? fi : r) - 12, t + sw, e8 * 2.5, v);
    },
    folk(t, i, [r, th, fi], e8, v, last) {
      if (last) { if (i === 0) [r, fi, r + 12, th + 12].forEach((m, k) => INST.violao(m, t + k * 0.02, e8, v * 0.8)); return; }
      if ([0, 2, 3, 5, 6].includes(i)) [r, fi, r + 12, th + 12].forEach((m, k) => INST.violao(m, t + k * 0.012, e8, v * (i === 0 ? 0.7 : 0.45)));
      if (i === 0 || i === 4) { INST.kick(t, 0.6); INST.bass(r - 12, t, e8 * 3.5, v); }
      if (i === 2 || i === 6) INST.shaker(t, v * 1.5);
    },
    balada(t, i, [r, th, fi], e8, v, last) {
      if (i === 0) { [r + 12, th + 12, fi + 12].forEach(m => INST.pad(m, t, e8 * 8 * 0.95, v)); INST.bass(r - 12, t, e8 * (last ? 8 : 5.5), v); }
      if (last) return;
      if (i === 0 || i === 5) INST.kick(t, 0.7);
      if (i === 4) INST.snare(t, 0.6);
      if (i % 2 === 0) INST.hat(t, 0.5);
      if (i === 6) INST.bass(fi - 12, t, e8 * 1.8, v * 0.8);
    },
    marcha(t, i, [r, th, fi], e8, v, last) {
      if (last) { if (i === 0) { INST.tuba(r - 12, t, e8 * 6, v * 0.8); [r, th, fi].forEach((m, k) => INST.pizz(m + 12, t + k * 0.05, e8 * 2, v * 0.7)); } return; }
      if (i === 0) INST.tuba(r - 12, t, e8 * 1.2, v * 0.8); if (i === 4) INST.tuba(fi - 24, t, e8 * 1.2, v * 0.8);
      if (i === 2 || i === 6) [th, fi, r + 12].forEach(m => INST.pizz(m + 12, t, e8, v * 0.45));
      if (i % 2 === 1) INST.block(t, i === 7 ? 1 : 0.6, i === 7 ? 1200 : 900);
      if (i === 7) INST.xilo([r, th, fi][Math.random() * 3 | 0] + 24, t + e8 / 2, e8, v * 0.35);
      INST.shaker(t, i % 2 ? 0.35 : 0.6);
    },
    brinca(t, i, [r, th, fi], e8, v, last) {
      if (last) { if (i === 0) { INST.bass(r - 12, t, e8 * 8, v * 0.8); [r, th, fi, r + 12].forEach((m, k) => INST.xilo(m + 24, t + k * 0.09, e8, v * 0.45)); } return; }
      if (i === 0 || i === 4) INST.bass((i ? fi : r) - 12, t, e8 * 1.4, v * 0.8);
      if (i === 2 || i === 6) [th, fi, r + 12].forEach(m => INST.pizz(m + 12, t, e8, v * 0.4));
      if (i === 3 || i === 7) INST.block(t, 0.7, i === 3 ? 800 : 1100);
      INST.caixinha([r, th, fi, th + 12, r + 12, fi, th, fi][i] + 24, t, e8, v * 0.32);
    },
    urbano(t, i, [r, th, fi], e8, v, last) {
      const sv = th - r === 3 ? r + 10 : r + 11;
      if (last) { if (i === 0) { INST.bass(r - 12, t, e8 * 8, v); [th, fi, sv, r + 14].forEach((m, k) => INST.epiano(m + 12, t + k * 0.02, e8 * 7, v * 0.8)); } return; }
      if (i === 0 || i === 3 || i === 5) INST.kick(t, 0.6);
      if (i === 2 || i === 6) INST.snare(t, 0.35);
      INST.hat(t, i % 2 ? 0.45 : 0.75); INST.hat(t + e8 / 2, 0.3);
      if (i === 0 || i === 3) INST.bass(r - 12, t, e8 * 1.5, v); if (i === 6) INST.bass(fi - 12, t, e8, v); if (i === 7) INST.bass(sv - 12, t, e8, v * 0.8);
      if (i === 1 || i === 4) [th, fi, sv].forEach(m => INST.epiano(m + 12, t, e8 * 1.4, v * 0.55));
      if (i % 2 === 0) INST.block(t + e8 / 2, 0.35, 2400);
    },
    beatles(t, i, [r, th, fi], e8, v, last) {
      if (i === 0) INST.cordas(th + 12, t, e8 * 7.8, v * 0.35);
      if (last) { if (i === 0) { INST.bass(r - 12, t, e8 * 8, v); [r, th, fi, r + 12].forEach((m, k) => INST.piano(m + 12, t + k * 0.02, e8 * 8, v * 0.3)); INST.kick(t, 0.6); } return; }
      if (i % 2 === 0) [r + 12, th + 12, fi + 12].forEach(m => INST.piano(m, t, e8 * 1.8, v * (i === 0 ? 0.26 : 0.18)));
      if (i === 0) INST.bass(r - 12, t, e8 * 2.5, v); if (i === 3) INST.bass(fi - 12, t, e8, v * 0.9); if (i === 4) INST.bass(r - 12, t, e8 * 1.5, v); if (i === 6) INST.bass(th - 12, t, e8 * 1.5, v * 0.9);
      if (i === 0 || i === 5) INST.kick(t, 0.6);
      if (i === 2 || i === 6) { INST.snare(t, 0.45); INST.shaker(t, 1); }
      INST.hat(t, i % 2 ? 0.35 : 0.55);
      if (i === 7 && Math.random() < 0.25) { INST.tom(t, 57, 0.8); INST.tom(t + e8 / 2, 50, 0.8); }
    },
    jazz(t, i, [r, th, fi], e8, v, last) {
      const sv = th - r === 3 ? r + 10 : r + 11, sw = i % 2 ? e8 * 0.34 : 0, voic = [th, sv, r + 14].map(m => m + 12);
      if (last) { if (i === 0) { INST.bass(r - 12, t, e8 * 8, v); voic.forEach((m, k) => INST.epiano(m, t + k * 0.04, e8 * 7, v * 0.8)); INST.brush(t, 0.8); } return; }
      if (i % 2 === 0) INST.bass([r, th, fi, sv][i / 2] - 12, t, e8 * 1.7, v * 1.05);
      if (i === 0) voic.forEach((m, k) => INST.epiano(m, t + k * 0.015, e8 * 3, v * 0.6));
      if (i === 5) voic.forEach(m => INST.epiano(m, t + sw, e8 * 2, v * 0.45));
      INST.brush(t + sw, i % 2 ? 0.45 : 0.8);
      if (i === 2 || i === 6) INST.ride(t, 0.5);
    },
    classico(t, i, [r, th, fi], e8, v, last) {
      if (i === 0) { INST.cordas(th + 12, t, e8 * 7.8, v * 0.45); INST.cordas(fi + 12, t, e8 * 7.8, v * 0.4); INST.cello(r - 12, t, e8 * (last ? 10 : 7.8), v * 0.8); }
      if (last) { if (i === 0) [r, th, fi, r + 12].forEach((m, k) => INST.piano(m, t + k * 0.1, e8 * 8, v * 0.22)); return; }
      INST.piano([r, fi, th, fi][i % 4], t, e8 * 1.6, v * (i % 4 ? 0.14 : 0.2));
    },
    punk(t, i, [r, th, fi], e8, v, last) {
      if (last) { if (i === 0) { INST.guita(r, t, e8 * 8, v * 1.1); INST.kick(t); INST.bassSaw(r - 12, t, e8 * 6, v); } return; }
      if (i % 2 === 0) INST.kick(t, i === 0 ? 1 : 0.8);
      if (i % 2 === 1) INST.snare(t, i === 3 || i === 7 ? 0.9 : 0.5);
      INST.hat(t, 1.3);
      INST.guita(i < 4 ? r : (i < 6 ? fi - 12 : r), t, e8 * 0.7, v * 0.95);
      INST.bassSaw(r - 12, t, e8 * 0.6, v);
    },
    swing(t, i, [r, th, fi], e8, v, last) {
      const sw = i % 2 ? e8 * 0.34 : 0;
      if (last) { if (i === 0) { INST.bass(r - 12, t, e8 * 8, v); [th, fi, r + 12, th + 12].forEach((m, k) => INST.epiano(m, t + k * 0.03, e8 * 7, v)); INST.ride(t, 1.2); } return; }
      const sv = th - r === 3 ? r + 10 : r + 11;
      if (i % 2 === 0) { const walk = [r, th, fi, fi + 1][i / 2]; INST.bass(walk - 12, t, e8 * 1.7, v * 1.1); }
      if ([0, 2, 3, 4, 6, 7].includes(i)) INST.ride(t + sw, i % 2 ? 0.7 : 1);
      if (i === 2 || i === 6) INST.hat(t, 0.6);
      if (i === 3 || i === 7) [th, sv, r + 14].forEach(m => INST.epiano(m + 12, t + sw, e8 * 1.2, v * 0.6));
      if (i === 5) INST.snare(t + sw, 0.15);
    },
    saudade(t, i, [r, th, fi], e8, v, last) {
      if (i === 0) { [r + 12, th + 12, fi + 12].forEach(m => INST.pad(m, t, e8 * 8 * 0.95, v * 0.8)); INST.cello(r - 12, t, e8 * 7.6, v * 0.9); INST.brush(t, 0.8); }
      if (!last && i % 2 === 0) INST.piano([r + 12, fi + 12, th + 24, fi + 12][i / 2], t, e8 * 2.5, v * 0.28);
      if (!last && (i === 2 || i === 6)) INST.brush(t, 0.5);
    },
    requiem(t, i, [r, th, fi], e8, v, last) {
      if (i === 0) {
        [r + 12, th + 12, fi + 12].forEach(m => INST.pad(m, t, e8 * 8 * 0.98, v * 0.9));
        INST.cordas(th + 12, t, e8 * 7.8, v * 0.55); INST.cordas(fi + 12, t, e8 * 7.8, v * 0.45);
        INST.cello(r - 12, t, e8 * (last ? 12 : 7.8), v * 1.1);
      }
      if (last) { if (i === 0) [r, th, fi, r + 12].forEach((m, k) => INST.piano(m, t + k * 0.12, e8 * 10, v * 0.22)); return; }
      if (i % 2 === 0) INST.piano([r, fi, th + 12, fi][i / 2], t, e8 * 3, v * 0.17);
    },
    velho(t, i, [r, th, fi], e8, v, last) {
      if (i === 0) { [r + 12, th + 12, fi + 12].forEach(m => INST.pad(m, t, e8 * 8 * 0.95, v * 0.7)); INST.bass(r - 12, t, e8 * 7.5, v * 0.7); }
      if (!last && i % 2 === 0) INST.piano([r, fi, th + 12, fi][i / 2], t, e8 * 2, v * 0.35);
      if (!last && i === 7) INST.caixinha(fi + 24, t, e8, v * 0.5);
    }
  };

  let seqTimer = null;
  const LP = {cello: -0.45, violao: 0.4, cordas: 0.22, caixinha: 0.55, synth: -0.55, xilo: -0.25};
  function harmBelow(mel, ch) {
    let best = null;
    for (let o = -2; o <= 4; o++) for (const c of ch) { const m = c + o * 12, d = mel - m; if (d >= 3 && d <= 9 && (best == null || Math.abs(d - 4) < Math.abs(mel - best - 4))) best = m; }
    return best == null ? mel - 5 : best;
  }
  function playBacking(song, startT, layers, onEnd, onSched) {
    stopBacking();
    const e8 = 60 / song.bpm / 2, total = song.chords.length * 8, mel = song.melody || [], harm = song.harm || [];
    let step = 0, mi = 0, hi = 0;
    if (backBus) backBus.gain.setValueAtTime(BACKVOL[song.style] || 1, Math.max(ac.currentTime, startT - 0.02));
    seqTimer = setInterval(() => {
      if (!ac) return;
      const horizon = ac.currentTime + 0.25;
      while (mi < mel.length && startT + mel[mi].beat * e8 * 2 < horizon) {
        const n = mel[mi++], nt = startT + n.beat * e8 * 2, nd = n.dur * e8 * 2;
        if (song.lead === "guide") guide(n.midi, nt, nd * 1.02, song.leadVel || 1);
        else INST[song.lead || "caixinha"](n.midi, nt, nd * 0.95, song.leadVel || 0.9);
      }
      while (hi < harm.length && startT + harm[hi].beat * e8 * 2 < horizon) {
        const n = harm[hi++], t = startT + n.beat * e8 * 2, ch = song.chords[Math.min(song.chords.length - 1, Math.floor(n.beat / 4))];
        if (layers.has("cordas") && n.dur >= 0.75) onPan(LP.cordas, () => INST.violino(harmBelow(n.midi, ch), t + 0.01, n.dur * e8 * 2 * 0.92, 1));
        if (layers.has("xilo") && n.dur >= 1 && Math.random() < 0.55) onPan(LP.xilo, () => { INST.xilo(n.midi + 12, t + e8, e8, 0.7); INST.xilo(n.midi + 7, t + e8 * 1.5, e8, 0.5); });
      }
      while (step < total && startT + step * e8 < horizon) {
        const t = startT + step * e8, bar = step >> 3, i = step & 7, ch = song.chords[bar], [r, th, fi] = ch;
        const last = !song.loop && bar === song.chords.length - 1, v = song.vel || 1;
        OUT = backBus; try { (STYLES[song.style] || STYLES.menu)(t, i, ch, e8, v, last); } finally { OUT = null; }
        if (layers.has("cello")) onPan(LP.cello, () => { if (i === 0) INST.cello(r - 12, t, e8 * (last ? 8 : 3.8), v * 1.1); if (i === 4 && !last) INST.cello(fi - 12, t, e8 * 3.8, v); });
        if (layers.has("violao") && !last && song.style !== "folk") onPan(LP.violao, () => INST.violao([r, fi, r + 12, th + 12, fi + 12, th + 12, r + 12, fi][i], t, e8, v * 0.9));
        if (layers.has("cordas") && i === 0) onPan(-LP.cordas, () => { INST.cordas(th + 12, t, e8 * 7.6, v * 0.6); INST.cordas(fi + 12, t, e8 * 7.6, v * 0.6); });
        if (layers.has("caixinha") && (i === 0 || i === 3 || i === 6)) onPan(LP.caixinha, () => INST.caixinha([fi + 24, th + 24, r + 36][i / 3], t, e8, v));
        if (layers.has("synth") && !last) onPan(LP.synth, () => { INST.synth(i % 2 ? fi + 12 : r + 12, t, e8 / 2, v); INST.synth(th + 12, t + e8 / 2, e8 / 2, v * 0.6); });
        if (layers.has("xilo") && (i === 3 || i === 7)) onPan(LP.xilo, () => INST.xilo((i === 3 ? th : fi) + 24, t, e8, v));
        step++;
      }
      if (step >= total && mi >= mel.length && hi >= harm.length) {
        stopBacking();
        onSched && onSched(startT + total * e8);
        onEnd && setTimeout(onEnd, Math.max(0, (startT + total * e8 - ac.currentTime) * 1000));
      }
    }, 40);
  }
  function stopBacking() { if (seqTimer) clearInterval(seqTimer); seqTimer = null; }
  function setTone(v) { if (toneF) toneF.frequency.setTargetAtTime(700 + 15300 * v * v, ac.currentTime, 0.4); }
  function suspend() { if (ac && ac.state === "running") return ac.suspend(); }
  function resume() { if (ac && ac.state === "suspended") return ac.resume(); }

  return {init, setVol, now, INST, lead, sfx, metro, get lat() { return ac ? ((ac.outputLatency || 0) + (ac.baseLatency || 0)) : 0; }, playBacking, stopBacking, suspend, resume, setTone, get ready() { return !!ac; }};
})();
