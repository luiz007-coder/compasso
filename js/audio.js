// audio: tds os sons do jogo sao gerados aq na hora, n tem arquivo nenhum.
// qnd a trilha original ficar pronta a gnt troca as camadas daq pelos .ogg
window.AUD = (() => {
  let ac = null, musBus, sfxBus, verbIn, master, dist, toneF;
  const vol = {mus: 0.7, sfx: 0.8};
  const mtof = m => 440 * 2 ** ((m - 69) / 12);

  // liga o audio. o navegador so deixa dps de um clique, por isso chama isso nos botoes
  function init() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return true; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createDynamicsCompressor();
      master.threshold.value = -14; master.ratio.value = 3;
      master.connect(ac.destination);
      musBus = ac.createGain(); sfxBus = ac.createGain();
      // tone: filtro na msc inteira. qnd vc erra mt a msc fica abafada, qnd acerta abre
      toneF = ac.createBiquadFilter(); toneF.type = "lowpass"; toneF.frequency.value = 16000;
      musBus.connect(toneF); toneF.connect(master); sfxBus.connect(master);
      // reverb fake: ruido q vai morrendo. se ficar mt "banheiro" diminui o 2.8
      const conv = ac.createConvolver(), len = ac.sampleRate * 2.8;
      const buf = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = buf.getChannelData(c);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2;
      }
      conv.buffer = buf;
      verbIn = ac.createGain(); verbIn.gain.value = 0.5;
      verbIn.connect(conv); conv.connect(musBus);
      // distorcao da guitarra da adolescencia rebelde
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

  // uma "voz": osciladores + filtro + envelope. quase td instrumento passa por aq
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
      // vibrato (sax, flauta). [velocidade, quanto] e entra devagar
      if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib[0];
        lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vib[1], t + 0.35); l.connect(lg); lg.connect(osc.detune); l.start(t); l.stop(stopAt); }
      og.gain.value = amp; osc.connect(og); og.connect(f); osc.start(t); osc.stop(stopAt);
      return osc;
    });
    f.connect(g); g.connect(o.out || musBus);
    if (o.send) { const sg = ac.createGain(); sg.gain.value = o.send; g.connect(sg); sg.connect(verbIn); }
    return {release(at) {
      at = Math.max(at, ac.currentTime);
      g.gain.cancelScheduledValues(at); g.gain.setTargetAtTime(0.0001, at, 0.08);
      oscs.forEach(x => { try { x.stop(at + 0.5); } catch (e) {} });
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

  // instrumentos. cada pessoa da vida eh um desses. se algum ficar alto dms mexe no gain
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
    // guitarra distorcida: manda pro waveshaper. power chord = tonica + quinta + oitava
    guita: (m, t, dur, v = 1) => [0, 7, 12].forEach(k => voice(t, {freq: mtof(m + k), dur, a: 0.003, d: dur, gain: 0.05 * v,
      cut: 2800, out: dist, parts: [[1, 1, "sawtooth"], [1, 0.7, "square", 8]]})),
    // instrumentos q VC toca. cada msc usa um (campo play no data.js), assim cada fase soa diferente
    toy: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: Math.max(dur, 0.2), a: 0.002, d: 0.5, s: 0.2, r: 0.3, gain: 0.16 * v,
      cut: 6000, cutEnd: 2000, send: 0.3, parts: [[1, 1, "square"], [2, 0.3, "sine"], [4, 0.15, "sine"]]}),
    guitLead: (m, t, dur, v = 1) => voice(t, {freq: mtof(m), dur: Math.max(dur, 0.2), a: 0.004, d: 0.4, s: 0.7, r: 0.25, gain: 0.09 * v,
      cut: 3400, q: 2, out: dist, vib: [5.5, 18], parts: [[1, 1, "sawtooth"], [2, 0.4, "square", 5]]}),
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
    rim: t => voice(t, {freq: 1700, dur: 0.03, d: 0.03, gain: 0.08, type: "square", cut: 3000}),
    crackle: t => { for (let k = 0; k < 3; k++) noise(t + Math.random() * 0.2, 0.004, 0.05 * Math.random(), "highpass", 3000); },
    kick: (t, v = 1) => { const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      g.gain.setValueAtTime(0.5 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g); g.connect(musBus); o.start(t); o.stop(t + 0.32); },
    snare: (t, v = 1) => { noise(t, 0.16, 0.16 * v, "bandpass", 1900); voice(t, {freq: 190, dur: 0.08, d: 0.08, gain: 0.08 * v, type: "triangle"}); },
    clap: t => { [0, 0.012, 0.024].forEach(k => noise(t + k, 0.09, 0.09, "bandpass", 1400)); },
    hat: (t, v = 1) => noise(t, 0.04, 0.05 * v, "highpass", 7000),
    shaker: (t, v = 1) => noise(t, 0.06, 0.03 * v, "highpass", 5000)
  };

  function sfx(kind) {
    if (!ac) return;
    const t = ac.currentTime;
    if (kind === "hover") voice(t, {freq: mtof(91), dur: 0.05, d: 0.05, gain: 0.12, type: "square", out: sfxBus});
    if (kind === "click") { voice(t, {freq: mtof(84), dur: 0.06, d: 0.06, gain: 0.18, type: "square", out: sfxBus});
      voice(t + 0.05, {freq: mtof(91), dur: 0.08, d: 0.08, gain: 0.14, type: "square", out: sfxBus}); }
    if (kind === "miss") voice(t, {freq: 150, dur: 0.18, d: 0.18, gain: 0.12, type: "triangle", cut: 600, out: sfxBus});
    if (kind === "thunder") { noise(t, 1.8, 0.5, "lowpass", 180, sfxBus); noise(t + 0.05, 0.4, 0.25, "lowpass", 600, sfxBus); }
    if (kind === "milestone") [79, 84, 88, 91].forEach((m, i) => voice(t + i * 0.06, {freq: mtof(m), dur: 0.4, d: 0.4, gain: 0.1, type: "triangle", out: sfxBus, send: 0.4}));
    if (kind === "choose") [72, 76, 79].forEach((m, i) => voice(t + i * 0.07, {freq: mtof(m + 12), dur: 0.3, d: 0.3, gain: 0.12, type: "triangle", out: sfxBus, send: 0.3}));
  }

  // estilos: cada um eh o "chao" da msc (bateria, baixo, base). os instrumentos das pessoas vem por cima.
  // i = colcheia do compasso (0 a 7). se quiser mudar o groove de algum estilo eh aq msm
  const STYLES = {
    menu(t, i, [r, th, fi], e8, v) {
      if (i === 0) { [r + 12, th + 12, fi + 12].forEach(m => INST.pad(m, t, e8 * 8 * 0.95, v)); INST.cello(r - 12, t, e8 * 7.6, v * 0.8); }
    },
    // infancia: bandinha de brinquedo. baixo pulando, palma, ukulele no contratempo e glock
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
    // correria: eletronico com arpejador em semicolcheia
    eletro(t, i, [r, th, fi], e8, v, last) {
      if (i === 0) [r + 12, th + 12, fi + 12].forEach(m => INST.padSaw(m, t, e8 * 8 * 0.95, v * 0.8));
      if (last) { if (i === 0) INST.kick(t); return; }
      if (i % 2 === 0) INST.kick(t);
      if (i === 2 || i === 6) INST.clap(t);
      if (i % 2 === 1) { INST.hat(t, 1.2); INST.bassSaw(r - 12, t, e8 * 0.7, v); }
      const arp = [r, th, fi, r + 12];
      INST.synth(arp[(i * 2) % 4] + 12, t, e8 / 2, v * 0.6); INST.synth(arp[(i * 2 + 1) % 4] + 12, t + e8 / 2, e8 / 2, v * 0.5);
    },
    // paixao: bossa. violao de nylon sincopado, aro, baixo na tonica e quinta
    warm(t, i, [r, th, fi], e8, v, last) {
      if (last) { if (i === 0) { INST.bass(r - 12, t, e8 * 8, v); [r, th, fi, r + 12].forEach((m, k) => INST.nylon(m, t + k * 0.03, e8, v)); } return; }
      if (i === 0 || i === 3 || i === 5) [th, fi, r + 12, th + 12].forEach((m, k) => INST.nylon(m, t + k * 0.01, e8, v * 0.55));
      if (i === 0) INST.bass(r - 12, t, e8 * 2.5, v); if (i === 3) INST.bass(fi - 12, t, e8 * 1.5, v); if (i === 4) INST.bass(fi - 24, t, e8 * 2, v);
      if ([0, 3, 6].includes(i)) INST.rim(t);
      INST.shaker(t, i % 2 ? 0.6 : 1);
    },
    // meia idade calma: lofi. epiano, bateria preguicosa, chiado de vinil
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
    // velhice: piano de sala em arpejo lento + caixinha antiga
    velho(t, i, [r, th, fi], e8, v, last) {
      if (i === 0) { [r + 12, th + 12, fi + 12].forEach(m => INST.pad(m, t, e8 * 8 * 0.95, v * 0.7)); INST.bass(r - 12, t, e8 * 7.5, v * 0.7); }
      if (!last && i % 2 === 0) INST.piano([r, fi, th + 12, fi][i / 2], t, e8 * 2, v * 0.35);
      if (!last && i === 7) INST.caixinha(fi + 24, t, e8, v * 0.5);
    }
  };

  // sequenciador: vai agendando as notas um pouco antes (0.25s) pra n travar.
  // song = {bpm, style, chords:[[r,3a,5a]...], vel, melody?:[{beat,midi,dur}], lead?}
  // layers = Set dos instrumentos das pessoas q tao tocando
  let seqTimer = null;
  function playBacking(song, startT, layers, onEnd) {
    stopBacking();
    const e8 = 60 / song.bpm / 2, total = song.chords.length * 8, mel = song.melody || [];
    let step = 0, mi = 0;
    seqTimer = setInterval(() => {
      if (!ac) return;
      const horizon = ac.currentTime + 0.25;
      while (mi < mel.length && startT + mel[mi].beat * e8 * 2 < horizon) {
        const n = mel[mi++]; INST[song.lead || "caixinha"](n.midi, startT + n.beat * e8 * 2, n.dur * e8 * 2 * 0.95, song.leadVel || 0.9);
      }
      while (step < total && startT + step * e8 < horizon) {
        const t = startT + step * e8, bar = step >> 3, i = step & 7, ch = song.chords[bar], [r, th, fi] = ch;
        const last = bar === song.chords.length - 1, v = song.vel || 1;
        (STYLES[song.style] || STYLES.menu)(t, i, ch, e8, v, last);
        if (layers.has("cello") && (i === 0 || i === 4)) INST.cello(r - 12, t, e8 * (last ? 8 : 3.8), v);
        if (layers.has("violao") && !last && song.style !== "folk") INST.violao([r, fi, r + 12, th + 12, fi + 12, th + 12, r + 12, fi][i], t, e8, v);
        if (layers.has("cordas") && i === 0) { INST.cordas(th + 12, t, e8 * 7.6, v); INST.cordas(fi + 12, t, e8 * 7.6, v); }
        if (layers.has("caixinha") && (i === 0 || i === 3 || i === 6)) INST.caixinha([fi + 24, th + 24, r + 36][i / 3], t, e8, v);
        if (layers.has("synth") && !last) INST.synth(i % 2 ? fi + 12 : r + 12, t, e8, v);
        if (layers.has("xilo") && (i === 3 || i === 7)) INST.xilo((i === 3 ? th : fi) + 24, t, e8, v);
        step++;
      }
      if (step >= total && mi >= mel.length) { stopBacking(); onEnd && setTimeout(onEnd, Math.max(0, (startT + total * e8 - ac.currentTime) * 1000)); }
    }, 40);
  }
  function stopBacking() { if (seqTimer) clearInterval(seqTimer); seqTimer = null; }
  // v de 0 (abafado) a 1 (aberto)
  function setTone(v) { if (toneF) toneF.frequency.setTargetAtTime(700 + 15300 * v * v, ac.currentTime, 0.4); }
  function suspend() { if (ac && ac.state === "running") return ac.suspend(); }
  function resume() { if (ac && ac.state === "suspended") return ac.resume(); }

  return {init, setVol, now, INST, sfx, playBacking, stopBacking, suspend, resume, setTone, get ready() { return !!ac; }};
})();
