// jogo: aq junta tudo. telas, fases, os 2 modos, clima, escolhas e o final
{
const $ = id => document.getElementById(id);
const C = window.CONFIG, D = window.DATA, A = window.AUD, R = window.ART, IN = window.INPUT, V = window.VERSIONS;

// ---------- opcoes q ficam salvas no navegador ----------
const OPT = {mus: 70, sfx: 80, scale: 1, diff: 1, pad: 0};
try { Object.assign(OPT, JSON.parse(localStorage.getItem("compasso_opts") || "{}")); } catch (e) {}
if (OPT.diff == null || OPT.diff > 3) OPT.diff = 1;
const saveOpt = () => { try { localStorage.setItem("compasso_opts", JSON.stringify(OPT)); } catch (e) {} };
const loadGame = () => { try { return JSON.parse(localStorage.getItem("compasso_save") || "null"); } catch (e) { return null; } };
const saveGame = g => { try { g ? localStorage.setItem("compasso_save", JSON.stringify(g)) : localStorage.removeItem("compasso_save"); } catch (e) {} };
IN.setPref(OPT.pad);

// dificuldades. win = janela de acerto (perfeito, bom, quase) em seg. speed > 1 = nota mais lenta.
// base + qnts instrumentos = qnts cordas, mas nunca passa do cap. quer deixar mais facil/dificil? eh aq
const DIFFS = [
  {name: "CALMO", desc: "Fácil. Notas devagar, margem grande e só 2 botões.", win: [0.09, 0.17, 0.25], speed: 1.3, base: 1, cap: 2},
  {name: "RITMADO", desc: "Normal. Até 4 botões, que vão chegando junto com as pessoas da sua vida.", win: [0.06, 0.12, 0.18], speed: 1, base: 2, cap: 4},
  {name: "INTENSO", desc: "Difícil. Notas rápidas e até 6 botões.", win: [0.045, 0.09, 0.14], speed: 0.85, base: 3, cap: 6},
  {name: "FORTÍSSIMO", desc: "Hardcore. Margem mínima e até 8 botões. Boa sorte.", win: [0.035, 0.07, 0.11], speed: 0.72, base: 4, cap: 8}
];
const MODES = {cordas: "CORDAS", constelacao: "CONSTELAÇÃO"};

// ---------- telas ----------
const SCREENS = ["splash", "menu", "modeScr", "options", "controls", "about", "news", "loading", "nameScr", "card", "hud", "pause", "results", "choice", "epi"];
let current = "splash", optReturn = "menu";
const BACK = {modeScr: "menu", about: "menu", news: "menu", options: () => optReturn, controls: "options"};
function show(name) {
  SCREENS.forEach(s => $(s).classList.toggle("off", s !== name));
  current = name;
  layout();
  if (IN.device === "pad") setTimeout(focusFirst, 50);
}

// ---------- canvas: cenario em cima, cordas embaixo ----------
const cv = $("scene"), cx = cv.getContext("2d"), lcv = $("lanes"), lx = lcv.getContext("2d");
let W = 320, H = 180, sceneKey = "menu", who = null, scene = null;
let LW = 0, LH = 0, LS = 3, bandPx = 0, layoutKey = "";
const LGAP = 12, LPAD = 5;  // espaco entre cordas e a borda de cima, em pixel do canvas das cordas
function layout(force) {
  const on = !!(P && P.lanes && ["hud", "pause", "results"].includes(current));
  if (on) {
    LS = innerWidth < 700 || innerHeight < 640 || P.n >= 4 ? 2 : 3;  // escala dos pixels da faixa. se tiver grande dms mexe aq
    LH = P.n * LGAP + LPAD * 2; LW = Math.ceil(innerWidth / LS); bandPx = LH * LS;
  } else bandPx = 0;
  const key = [on, bandPx, innerWidth, innerHeight, OPT.scale].join();
  if (key === layoutKey && !force) return;
  layoutKey = key;
  lcv.hidden = !on; $("laneUI").hidden = !on;
  if (on) { lcv.width = LW; lcv.height = LH; lcv.style.height = bandPx + "px"; lx.imageSmoothingEnabled = false; }
  cv.style.height = (innerHeight - bandPx) + "px";
  rebuild();
  if (on) placeLaneUI();
}
function rebuild() {
  const base = [3, 4, 5][OPT.scale] || 4, h = innerHeight - bandPx;
  const sc = Math.max(2, Math.round(Math.min(innerWidth, h * 1.6) / (base * 80)));
  W = Math.ceil(innerWidth / sc); H = Math.ceil(h / sc);
  cv.width = W; cv.height = H; cx.imageSmoothingEnabled = false;
  scene = R.build(sceneKey, W, H, who);
}
function setScene(key, w) { sceneKey = key; who = w; R.resetParts(); rebuild(); }
addEventListener("resize", () => layout(true));

// ---------- leitor das mscs (texto do data.js vira nota) ----------
const PC = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
function noteMidi(s) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(s); if (!m) throw new Error("nota zoada: " + s);
  return (+m[3] + 1) * 12 + PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}
function chordMidi(s) {
  const m = /^([A-G])([#b]?)(m?)$/.exec(s); if (!m) throw new Error("acorde zoado: " + s);
  let pc = (PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12) % 12, r = 48 + pc;
  if (pc >= 8) r -= 12;
  return [r, r + (m[3] ? 3 : 4), r + 7];
}
function parseSong(key) {
  const S = D.SONGS[key], chords = [], notes = [];
  let beat = 4; // 1 compasso de intro
  for (const p of S.form.split(" ")) {
    const [chs, mel] = S.parts[p], cs = chs.trim().split(/\s+/).map(chordMidi);
    let bars = 0;
    for (const bar of mel.split("|")) {
      const toks = bar.trim().split(/\s+/).filter(Boolean); if (!toks.length) continue;
      const start = beat;
      for (const tk of toks) {
        const [n, d] = tk.split("/"), dur = parseFloat(d);
        if (n !== "-") notes.push({beat, midi: noteMidi(n), dur});
        beat += dur;
      }
      if (Math.abs(beat - start - 4) > 1e-6) throw new Error(key + " parte " + p + ": compasso com " + (beat - start) + " tempos");
      bars++;
    }
    if (bars !== cs.length) throw new Error(key + " parte " + p + ": " + cs.length + " acordes p/ " + bars + " compassos");
    chords.push(...cs);
  }
  chords.unshift(chords[0]); chords.push(chords[chords.length - 1]);
  return {bpm: S.bpm, style: S.style, vel: S.vel || 1, lead: S.lead, mood: S.mood, chords, notes};
}

// ---------- estado da vida ----------
let G = null;
function newGame(name, mode) {
  return {name, mode, chapter: 0, stats: {amor: 0, amizade: 0, familia: 0, ambicao: 0, sonhos: 0, coragem: 0, arrependimento: 0, saude: 0, bondade: 0, alegria: 0},
    flags: {parents: true}, cats: {}, chap: [], logs: [], life: [], melody: [], moods: [], deathAge: 0};
}
function layersNow() {
  const f = G.flags, ch = G.chapter, L = [];
  if (f.parents) L.push("cello");
  if (f.friend) L.push("violao");
  if (f.partner) L.push("cordas");
  if (f.child) L.push("caixinha");
  if (f.career && ch >= 2 && ch <= 3) L.push("synth");
  if (f.pet) L.push("xilo");
  return L;
}
function whoFor(i) {
  const ch = D.CHAPTERS[i];
  return {age: ch.person, partner: !!G.flags.partner && i >= 1, child: !!G.flags.child && i >= 2, pet: !!G.flags.pet,
    shirt: ["#ff7aa8", "#7ad8ff", "#ffcf6b", "#b49cff", "#c98a8a"][i], hair: i >= 4 ? "#d8d4e0" : "#3a2418"};
}
const laneCount = L => { const d = DIFFS[OPT.diff]; return Math.max(2, Math.min(d.cap, d.base + L.length)); };

// ---------- montando as notas da fase ----------
function pickCat(weights) {
  const ent = Object.entries(weights), tot = ent.reduce((a, [, w]) => a + w, 0);
  let r = Math.random() * tot;
  for (const [k, w] of ent) { r -= w; if (r <= 0) return k; }
  return ent[0][0];
}
function makeNotes(i, song, nLanes) {
  const ch = D.CHAPTERS[i], f = G.flags, spb = 60 / song.bpm;
  const ok = c => !((c === "pet" && !f.pet) || (c === "amizade" && !f.friend && i > 1) || (c === "amor" && !f.partner && i !== 1) || (c === "filho" && !f.child));
  const weights = {}; for (const [c, w] of Object.entries(ch.weights)) if (ok(c)) weights[c] = w;
  const rel = {}; ["familia", "amor", "amizade", "filho", "pet", "memoria"].forEach(c => { if (weights[c]) rel[c] = weights[c]; });
  const pitches = [...new Set(song.notes.map(n => n.midi))].sort((a, b) => b - a);
  const out = [];
  let x = 0.5, y = 0.36, ang = -0.6, freeAt = -1;
  for (const n of song.notes) {
    const t = n.beat * spb;
    // regra de ouro: uma coisa por vez. se tem nota longa rolando, essa aq some
    if (t < freeAt - 0.01) continue;
    const hold = n.dur >= ch.holdMin, end = t + n.dur * spb * (hold ? 0.8 : 1);
    freeAt = hold ? end + 0.05 : t + 0.01;
    // posicao na constelacao: anda pela tela e nunca cai em cima das ultimas notas
    for (let tries = 0; tries < 10; tries++) {
      const gap = out.length ? t - out[out.length - 1].t : 1;
      const dist = Math.max(0.1, Math.min(0.24, gap * 0.25));
      ang += (Math.random() - 0.5) * (tries ? 3 : 1.4);
      const nx = Math.min(0.88, Math.max(0.12, x + Math.cos(ang) * dist * 0.75));
      const ny = Math.min(0.6, Math.max(0.16, y + Math.sin(ang) * dist));
      const clash = out.slice(-5).some(o => Math.hypot((o.x - nx) * 1.6, o.y - ny) < 0.1);
      if (!clash || tries === 9) { x = nx; y = ny; break; }
    }
    const lane = Math.min(nLanes - 1, Math.floor(pitches.indexOf(n.midi) / pitches.length * nLanes));
    const cat = hold && Object.keys(rel).length ? pickCat(rel) : pickCat(weights);
    out.push({t, midi: n.midi, dur: n.dur * spb, hold, end, cat, x, y, lane, st: 0, res: null, tj: 0, v: null, by: null});
  }
  return out;
}

// ---------- clima: a vida responde ao jeito q vc joga ----------
// mood vai de -1 (tempestade) a 1 (ceu aberto). acerto sobe, erro desce mt
const WX = {mood: 0.35, flash: 0, jt: 9};
function wxState() {
  const m = WX.mood;
  return {overcast: Math.max(0, Math.min(1, (0.1 - m) * 1.6)), rain: Math.max(0, Math.min(1, (-0.2 - m) * 1.8)),
    bright: Math.max(0, Math.min(1, (m - 0.55) * 2.2)), flash: WX.flash, jump: WX.jt < 0.3 ? WX.jt / 0.3 : 0};
}
function wxTick(dt) {
  const playing = P && current === "hud";
  if (!playing) WX.mood += (0.35 - WX.mood) * Math.min(1, dt * 0.5);
  else WX.mood += (0.3 - WX.mood) * dt * 0.02;
  WX.flash = Math.max(0, WX.flash - dt * 2.5); WX.jt += dt;
  const w = wxState();
  if (playing && w.rain > 0.6 && Math.random() < dt * 0.22) { WX.flash = 1; setTimeout(() => A.sfx("thunder"), 200 + Math.random() * 500); }
  A.ready && A.setTone(playing ? Math.max(0.15, Math.min(1, 0.6 + WX.mood * 0.6)) : 1);
}
const MILESTONES = [10, 25, 50, 100];
const EVENT_TXT = {arcoiris: "o céu abriu", baloes: "balões!", passaros: "revoada", cadente: "faça um pedido", fogos: "fogos!"};

// ---------- tocando uma fase ----------
let P = null, pendingSong = null;
const JUDGE = {perfect: {pts: 1, txt: "PERFEITO", col: "#ffcf6b"}, good: {pts: 0.8, txt: "BOM", col: "#7ad8ff"},
  ok: {pts: 0.5, txt: "QUASE", col: "#b49cff"}, miss: {pts: 0, txt: "ERROU", col: "#8a85a0"}};
function startChapter(i) {
  G.chapter = i; saveGame(G);
  const ch = D.CHAPTERS[i];
  if (i === 4 && !G.deathAge) G.deathAge = computeDeath();
  const song = parseSong(D.pickSong(i, G));
  G.moods[i] = song.mood; pendingSong = song;
  P = null; WX.mood = 0.35;
  setScene(ch.scene, whoFor(i)); cv.style.filter = "";
  const endAge = i === 4 ? G.deathAge : ch.ages[1], L = layersNow();
  $("cAge").textContent = "CAPÍTULO " + ch.roman + " · " + ch.ages[0] + " A " + endAge + " ANOS";
  $("cName").textContent = ch.name;
  $("cLine").textContent = ch.line;
  $("cMood").textContent = "trilha: " + song.mood + " · " + DIFFS[OPT.diff].name.toLowerCase();
  $("cTip").textContent = (G.mode === "cordas" ? "Aperte o botão da corda quando a nota passar na linha. Hoje são " + laneCount(L) + " cordas. "
    : "Aperte ESPAÇO quando o anel fechar na nota. ") + ch.tip;
  setCardHint();
  stopMenuMusic(); A.stopBacking();
  $("hBand").innerHTML = L.length ? "tocando com você: " + L.map(k => "<b>" + D.INSTRUMENTS[k].name + "</b>").join(" · ") : "tocando com você: ninguém, por enquanto";
  show("card");
}
function setCardHint() { $("cHint").innerHTML = IN.device === "pad" ? "aperte " + IN.glyph("pad", 0) + " para começar" : "clique ou aperte ESPAÇO para começar"; }
function beginSong() {
  if (current !== "card") return;
  const i = G.chapter, ch = D.CHAPTERS[i], song = pendingSong, d = DIFFS[OPT.diff];
  A.init();
  const lanes = G.mode === "cordas", layers = layersNow(), n = laneCount(layers);
  const laneKeys = ["voce", ...layers].slice(0, n);
  while (laneKeys.length < n) laneKeys.push("batida" + laneKeys.length);
  const notes = makeNotes(i, song, n), spb = 60 / song.bpm, t0 = A.now() + 0.25;
  P = {i, ch, song, notes, t0, spb, lanes, laneKeys, n, approach: ch.approach * d.speed, travel: ch.lane * d.speed, win: d.win,
    counts: {perfect: 0, good: 0, ok: 0, miss: 0}, pts: 0, judged: 0, combo: 0, maxCombo: 0, paused: false, done: false,
    endT: song.chords.length * 4 * spb, amp: laneKeys.map(() => 0), press: laneKeys.map(() => 0), sparks: []};
  A.playBacking(song, t0, new Set(layers));
  $("hChap").textContent = ch.name; $("hAcc").textContent = "100%"; $("hCombo").textContent = ""; $("hProg").style.width = "0";
  if (lanes) buildLaneUI();
  show("hud");
}
const songTime = () => A.now() - P.t0;

// geometria das cordas, no canvas das cordas
const lgeo = () => ({hitX: Math.max(26, Math.round(LW * 0.16)), ly: k => LPAD + k * LGAP + LGAP / 2});
const LANE_EXTRA = ["#9b93b8", "#7a8ab8", "#8ab8a8", "#b8a88a", "#a88ab8", "#8aa8b8"];
function laneInfo(k) {
  const key = P.laneKeys[k];
  if (key === "voce") return {name: "você", col: "#f4ecd8"};
  if (key.startsWith("batida")) return {name: "batida", col: LANE_EXTRA[k % LANE_EXTRA.length]};
  return {name: D.INSTRUMENTS[key].name, col: D.INSTRUMENTS[key].col};
}
function buildLaneUI() {
  const box = $("laneUI"); box.innerHTML = "";
  for (let k = 0; k < P.n; k++) {
    const d = document.createElement("div"), info = laneInfo(k);
    d.className = "lane"; d.innerHTML = `<span class="g">${IN.laneGlyph(P.n, k)}</span><span class="nm" style="color:${info.col}">${info.name}</span>`;
    box.appendChild(d);
  }
}
function placeLaneUI() {
  if (!P || !P.lanes) return;
  const g = lgeo(), top = innerHeight - bandPx;
  [...$("laneUI").children].forEach((d, k) => { d.style.top = (top + g.ly(k) * LS) + "px"; d.style.width = (g.hitX * LS - 14) + "px"; });
}
IN.on("device", () => {
  if (P && P.lanes) [...$("laneUI").children].forEach((d, k) => { d.querySelector(".g").innerHTML = IN.laneGlyph(P.n, k); });
  if (current === "controls") renderControls();
  if (current === "loading") renderPadStatus();
  if (current === "card") setCardHint();
});

function judge(n, res, tnow) {
  n.res = res; n.tj = tnow;
  const J = JUDGE[res];
  P.counts[res]++; P.pts += J.pts; P.judged++;
  if (res === "miss") { P.combo = 0; A.sfx("miss"); WX.mood = Math.max(-1, WX.mood - 0.14); }
  else {
    P.combo++; P.maxCombo = Math.max(P.maxCombo, P.combo); burst(n); WX.jt = 0;
    WX.mood = Math.min(1, WX.mood + (res === "perfect" ? 0.05 : res === "good" ? 0.03 : 0.01));
    if (res === "perfect") R.grow(scene);
    if (P.lanes) P.amp[n.lane] = 2.2;
    const lvl = MILESTONES.indexOf(P.combo);
    if (lvl >= 0 || (P.combo > 100 && P.combo % 50 === 0)) {
      const kind = R.event(scene, lvl >= 0 ? lvl : 3);
      A.sfx("milestone");
      if (kind) toast("×" + P.combo + " · " + EVENT_TXT[kind], "#ffcf6b");
    }
  }
  popAt(n, J.txt, J.col, res === "miss");
  const c = G.cats[n.cat] || (G.cats[n.cat] = {hit: 0, tot: 0});
  c.tot++; if (res !== "miss") c.hit++;
  G.life.push([P.i, n.cat, res === "miss" ? 0 : 1]);
  G.melody.push(res === "miss" ? 0 : n.midi);
  const acc = P.pts / P.judged;
  $("hAcc").textContent = Math.round(acc * 100) + "%";
  $("hCombo").textContent = P.combo >= 5 ? "×" + P.combo : "";
  cv.style.filter = "saturate(" + (0.3 + 0.7 * acc).toFixed(2) + ")";
}
function hitNote(n, dt, src) {
  const res = dt <= P.win[0] ? "perfect" : dt <= P.win[1] ? "good" : "ok";
  const vel = res === "perfect" ? 1 : res === "good" ? 0.85 : 0.7;
  if (n.hold) {
    n.st = 1; n.res0 = res; n.by = src;
    n.v = A.INST.piano(n.midi, A.now(), n.end - n.t + 0.6, vel);
  } else {
    n.st = 2; A.INST.piano(n.midi, A.now(), Math.min(n.dur, 1.6), vel);
    judge(n, res, songTime());
  }
}
// constelacao: espaco (ou clique/A) acerta a proxima nota, onde ela estiver
function hitNext(src) {
  if (!P || P.paused || P.done || P.lanes) return;
  const t = songTime(), wOk = P.win[2];
  for (const n of P.notes) {
    if (n.st !== 0) continue;
    if (n.t - t > wOk) return;
    const dt = Math.abs(t - n.t);
    if (dt <= wOk) return hitNote(n, dt, src);
  }
}
// cordas: apertou a corda k
function laneDown(k, src) {
  if (!P || P.paused || P.done || !P.lanes || k < 0 || k >= P.n) return;
  P.press[k] = 1;
  const t = songTime(), wOk = P.win[2];
  for (const n of P.notes) {
    if (n.st !== 0 || n.lane !== k) continue;
    if (n.t - t > wOk) return;
    const dt = Math.abs(t - n.t);
    if (dt <= wOk) return hitNote(n, dt, src);
  }
}
function release(src) {
  if (!P) return;
  const t = songTime();
  for (const n of P.notes) if (n.st === 1 && n.by === src) {
    n.st = 2; n.v && n.v.release(A.now());
    judge(n, t >= n.end - 0.15 ? n.res0 : "ok", t);
  }
}
function updateSong() {
  if (!P || P.paused || P.done) return;
  const t = songTime(), wOk = P.win[2];
  for (const n of P.notes) {
    if (n.st === 0 && t > n.t + wOk) { n.st = 2; judge(n, "miss", t); }
    else if (n.st === 1 && t >= n.end) { n.st = 2; n.v && n.v.release(A.now() + 0.3); judge(n, n.res0, t); }
  }
  const ch = P.ch, endAge = P.i === 4 ? G.deathAge : ch.ages[1], prog = Math.min(1, Math.max(0, t / P.endT));
  $("hAge").textContent = Math.floor(ch.ages[0] + (endAge - ch.ages[0]) * prog) + " anos";
  $("hProg").style.width = (prog * 100).toFixed(1) + "%";
  if (t > P.endT + 0.5) finishSong();
}
// desenha a faixa das cordas (canvas separado, embaixo)
function drawLanes() {
  const t = songTime(), g = lgeo(), fade = P.ch.fade, speed = (LW - g.hitX) / P.travel, c = lx;
  c.fillStyle = "#0c0920"; c.fillRect(0, 0, LW, LH);
  c.fillStyle = "#3b2f6b"; c.fillRect(0, 0, LW, 1);
  c.fillStyle = "#1a1438"; c.fillRect(0, 1, LW, 1);
  for (let k = 0; k < P.n; k++) {
    const ly = g.ly(k), col = laneInfo(k).col, amp = P.amp[k];
    c.fillStyle = col; c.globalAlpha = 0.45;
    for (let x = g.hitX; x < LW; x++) c.fillRect(x, Math.round(ly + Math.sin(x * 0.55 + t * 55) * amp * Math.max(0, 1 - (x - g.hitX) / (LW * 0.8))), 1, 1);
    c.globalAlpha = 1;
    P.amp[k] *= 0.88;
    if (P.press[k] > 0) R.disc(c, g.hitX, Math.round(ly), 4, col, 0.35 * P.press[k]);
    R.ring(c, g.hitX, Math.round(ly), 5, col, 0.9);
    P.press[k] = Math.max(0, P.press[k] - 0.08);
  }
  c.fillStyle = "#f4ecd8"; c.globalAlpha = 0.2; c.fillRect(g.hitX, 2, 1, LH - 2); c.globalAlpha = 1;
  for (let k = P.notes.length - 1; k >= 0; k--) {
    const n = P.notes[k], ly = Math.round(g.ly(n.lane)), cat = D.CATS[n.cat], col = laneInfo(n.lane).col;
    let X = Math.round(g.hitX + (n.t - t) * speed);
    const tailX = Math.round(g.hitX + (n.end - t) * speed);
    if (X > LW + 12) continue;
    if (n.st === 2) {
      const a = 1 - (t - n.tj) / 0.35;
      if (a <= 0) continue;
      if (n.res === "miss") R.icon(c, cat.icon, Math.max(g.hitX - 4, X - 4), ly - 4 + Math.round((1 - a) * 3), cat.col, a * 0.8, true);
      else R.ring(c, g.hitX, ly, 5 + Math.round((1 - a) * 5), col, a);
      continue;
    }
    if (n.st === 1) X = g.hitX;
    if (n.hold && tailX > X) {
      c.globalAlpha = (n.st === 1 ? 0.9 : 0.5) * fade; c.fillStyle = col;
      c.fillRect(X, ly - 1, tailX - X, 3); c.fillRect(tailX - 1, ly - 3, 2, 7);
      c.globalAlpha = 1;
    }
    R.disc(c, X, ly, 5, "#0c0920", 0.8);
    R.icon(c, cat.icon, X - 4, ly - 4 - (n.st === 1 && Math.sin(t * 20) > 0 ? 1 : 0), cat.col, n.st === 1 ? 1 : fade);
  }
  drawSparks(c, P.sparks);
}
// constelacao: anel q fecha em volta da nota
function drawStars() {
  const t = songTime(), fade = P.ch.fade;
  let next = null;
  for (let k = P.notes.length - 1; k >= 0; k--) {
    const n = P.notes[k];
    const vis = n.st === 0 && t >= n.t - P.approach, fading = n.st === 2 && t - n.tj < 0.35;
    if (!vis && n.st !== 1 && !fading) continue;
    const X = Math.round(n.x * W), Y = Math.round(n.y * H), cat = D.CATS[n.cat];
    if (fading) {
      const a = 1 - (t - n.tj) / 0.35;
      if (n.res === "miss") R.icon(cx, cat.icon, X - 4, Y - 4 + Math.round((1 - a) * 6), cat.col, a * 0.8, true);
      else R.ring(cx, X, Y, 7 + Math.round((1 - a) * 6), cat.col, a);
      continue;
    }
    if (n.st === 0) next = n;
    const pre = Math.max(0, n.t - t), appear = Math.min(1, (t - (n.t - P.approach)) / 0.2);
    const alpha = appear * (n.st === 1 ? 1 : fade);
    R.disc(cx, X, Y, 6, "#07051a", 0.55 * alpha);
    if (n.hold) R.ring(cx, X, Y, 8, cat.col, alpha * 0.9);
    if (n.st === 1) {
      R.arc(cx, X, Y, 10, Math.min(1, (t - n.t) / (n.end - n.t)), cat.col);
      R.icon(cx, cat.icon, X - 4, Y - 4 - (Math.sin(t * 20) > 0 ? 1 : 0), cat.col, 1);
    } else {
      R.ring(cx, X, Y, 7 + Math.round(pre / P.approach * 18), cat.col, alpha * (fade < 1 ? 0.6 : 1), pre < 0.12 ? 2 : 1);
      R.icon(cx, cat.icon, X - 4, Y - 4, cat.col, alpha);
    }
  }
  // fiozinho ligando a proxima nota com a q vem dps, tipo constelacao msm
  if (next) {
    const j = P.notes.indexOf(next), nx = P.notes[j + 1];
    if (nx && nx.t - t < P.approach * 1.4) {
      const x0 = next.x * W, y0 = next.y * H, x1 = nx.x * W, y1 = nx.y * H, len = Math.hypot(x1 - x0, y1 - y0);
      cx.fillStyle = "#f4ecd8"; cx.globalAlpha = 0.25;
      for (let s = 10; s < len - 10; s += 3) cx.fillRect(Math.round(x0 + (x1 - x0) * s / len), Math.round(y0 + (y1 - y0) * s / len), 1, 1);
      cx.globalAlpha = 1;
    }
  }
  drawSparks(cx, P.sparks);
}
function notePos(n) {
  if (P.lanes) { const g = lgeo(); return {cvx: g.hitX, cvy: g.ly(n.lane), px: g.hitX * LS, py: innerHeight - bandPx + g.ly(n.lane) * LS}; }
  return {cvx: n.x * W, cvy: n.y * H, px: n.x * innerWidth, py: n.y * (innerHeight - bandPx)};
}
function burst(n) {
  const col = D.CATS[n.cat].col, p = notePos(n);
  for (let i = 0; i < 10; i++) { const a = Math.random() * 6.28, v = 0.4 + Math.random() * 0.8;
    P.sparks.push({x: p.cvx, y: p.cvy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.3, l: 18 + Math.random() * 10, c: Math.random() < 0.3 ? "#ffffff" : col}); }
}
function drawSparks(c, list) {
  for (let k = list.length - 1; k >= 0; k--) {
    const s = list[k]; s.x += s.vx; s.y += s.vy; s.vy += 0.03; s.l -= 1;
    c.fillStyle = s.c; c.globalAlpha = Math.max(0, s.l / 24); c.fillRect(s.x | 0, s.y | 0, 1, 1);
    if (s.l <= 0) list.splice(k, 1);
  }
  c.globalAlpha = 1;
}
function popAt(n, txt, col, small) {
  const d = document.createElement("div"), p = notePos(n);
  d.className = "pop" + (small ? " small" : ""); d.textContent = txt; d.style.color = col;
  d.style.left = (p.px + (P.lanes ? 44 : 0)) + "px"; d.style.top = (p.py - (P.lanes ? 4 : 30)) + "px";
  $("fx").appendChild(d); setTimeout(() => d.remove(), 750);
}
function toast(txt, col) {
  const d = document.createElement("div");
  d.className = "pop toast"; d.textContent = txt; d.style.color = col || "#ffcf6b";
  d.style.left = "50%"; d.style.top = Math.round((innerHeight - bandPx) * 0.3) + "px";
  $("fx").appendChild(d); setTimeout(() => d.remove(), 2700);
}
function finishSong() {
  P.done = true; A.stopBacking();
  const c = P.counts, tot = P.notes.length, acc = P.judged ? P.pts / P.judged : 0;
  G.chap[P.i] = {acc, hit: tot - c.miss, tot, maxCombo: P.maxCombo, ...c};
  $("rTitle").textContent = P.ch.name;
  $("rScore").textContent = Math.round(acc * 100) + "%";
  $("rGrid").innerHTML = [["PERFEITO", c.perfect, "#ffcf6b"], ["BOM", c.good, "#7ad8ff"], ["QUASE", c.ok, "#b49cff"], ["ERROU", c.miss, "#8a85a0"]]
    .map(([l, v, col]) => `<div style="color:${col}"><b>${v}</b>${l}</div>`).join("");
  const per = {};
  P.notes.forEach(n => { const o = per[n.cat] || (per[n.cat] = [0, 0]); o[1]++; if (n.res !== "miss") o[0]++; });
  $("rCats").innerHTML = Object.entries(per).map(([k, [h, t]]) => `<span style="color:${D.CATS[k].col}">${D.CATS[k].label} ${h}/${t}</span>`).join("") +
    `<span>maior sequência ×${P.maxCombo}</span>`;
  setTimeout(() => show("results"), 400);
}

// ---------- escolhas ----------
let choiceQueue = [], typing = null;
function runChoices(i) { P = null; choiceQueue = D.CHOICES.filter(c => c.after === i); nextChoice(); }
function nextChoice() {
  let c;
  while ((c = choiceQueue.shift()) && c.when && !c.when(G)) {}
  if (!c) { saveGame(G); G.chapter < 4 ? startChapter(G.chapter + 1) : epilogue(); return; }
  show("choice");
  $("chAge").textContent = "AOS " + c.age + " ANOS";
  const box = $("chOpts"); box.innerHTML = "";
  typeText($("chText"), c.text, () => {
    const opts = c.event ? [{t: "Seguir em frente"}] : c.options;
    opts.forEach((o, k) => {
      const b = document.createElement("button");
      b.className = "px"; b.textContent = (c.event ? "" : (k + 1) + ". ") + o.t;
      b.addEventListener("mouseenter", () => A.sfx("hover"));
      b.addEventListener("click", () => pick(c, o));
      box.appendChild(b);
    });
    if (IN.device === "pad") focusFirst();
  });
}
function pick(c, o) {
  A.sfx("choose");
  $("chOpts").innerHTML = "";
  const src = c.event ? c : o;
  if (c.event && c.apply) c.apply(G);
  for (const [k, v] of Object.entries(o.fx || {})) G.stats[k] = (G.stats[k] || 0) + v;
  Object.assign(G.flags, o.flags || {});
  if (src.log) G.logs.push({after: c.after, text: src.log});
  if (src.inst) toast("♪ " + D.INSTRUMENTS[src.inst].name.toUpperCase() + " ENTROU NA SUA MÚSICA", "#ffcf6b");
  if (src.lost) toast(D.INSTRUMENTS[src.lost].name.toUpperCase() + " SILENCIOU", "#9b93b8");
  setTimeout(nextChoice, src.inst || src.lost ? 900 : 250);
}
function typeText(el, text, done) {
  clearInterval(typing); el.textContent = ""; let k = 0;
  const finish = () => { clearInterval(typing); typing = null; el.textContent = text; el.onclick = null; done(); };
  el.onclick = finish; el._finish = finish;
  typing = setInterval(() => { k += 2; el.textContent = text.slice(0, k); if (k >= text.length) finish(); }, 28);
}

// ---------- morte e final ----------
function ratio(cat, def) { const c = G.cats[cat]; return c && c.tot ? c.hit / c.tot : def; }
// idade da morte: saude pesa mt. se tiver morrendo cedo/tarde dms mexe no 74
function computeDeath() {
  const h = ratio("saude", 0.6);
  const a = 74 + (h - 0.6) * 30 + G.stats.saude * 2 + (G.flags.partner ? 2 : 0) - (G.stats.ambicao >= 4 ? 3 : 0) + Math.round(Math.random() * 4 - 2);
  return Math.max(64, Math.min(97, Math.round(a)));
}
function narrative() {
  const N = G.name, out = [], acc = k => (G.chap[k] || {acc: 0.7}).acc, mood = k => D.MOOD_LINES[G.moods[k]] || "";
  out.push(acc(0) > 0.8 ? `${N} nasceu numa manhã comum e foi uma criança que não deixava nada passar: cada bola, cada estrela, cada abraço.`
    : acc(0) > 0.55 ? `${N} nasceu numa manhã comum e teve uma infância de joelho ralado e janela acesa.`
    : `${N} nasceu numa manhã comum. Foi uma infância distraída; muita coisa passou sem que você visse.`);
  const logs = a => G.logs.filter(l => l.after === a).map(l => l.text).join(" ");
  if (logs(0)) out.push(logs(0));
  out.push([mood(1), acc(1) > 0.75 ? "Você dançou junto." : "Às vezes, você ficou para trás.", logs(1)].filter(Boolean).join(" "));
  out.push([mood(2), acc(2) > 0.7 ? "Deu conta de quase tudo." : "Nem tudo deu para segurar.", logs(2)].filter(Boolean).join(" "));
  out.push([mood(3), acc(3) > 0.7 ? "Aprendeu a escolher o que segurar." : "Passou mais rápido do que você esperava.", logs(3)].filter(Boolean).join(" "));
  out.push(acc(4) > 0.7 ? "Na velhice, prestou atenção nas notas mais fracas. Eram as mais bonitas."
    : "Na velhice, as notas ficaram fracas, e algumas memórias foram embora antes de você.");
  const cs = Object.entries(G.cats).filter(([, c]) => c.tot >= 4).map(([k, c]) => [k, c.hit / c.tot]).sort((a, b) => b[1] - a[1]);
  if (cs.length) {
    let s = `O que você mais segurou na vida foram as notas de ${D.CATS[cs[0][0]].label}.`;
    const worst = cs[cs.length - 1];
    if (worst[1] < 0.75 && worst[0] !== cs[0][0]) s += ` E o que mais deixou passar foram as de ${D.CATS[worst[0]].label}.`;
    if (ratio("saude", 1) < 0.5 && worst[0] !== "saude") s += " Deixou passar quase todas as notas de saúde.";
    out.push(s);
  }
  out.push(`${N} faleceu aos ${G.deathAge} anos, ${G.flags.partner ? "de mãos dadas com quem amava" : G.flags.child ? "com o filho dormindo na poltrona ao lado" : "numa tarde calma, com a janela aberta"}.`);
  const L = layersNow().map(k => D.INSTRUMENTS[k].name);
  out.push(L.length ? `No seu funeral, tocaram ${L.length > 1 ? L.slice(0, -1).join(", ") + " e " + L[L.length - 1] : L[0]}. E um piano, que era você.`
    : "No seu funeral, tocou só um piano. Mas tocou bonito.");
  return out;
}
function epitaph() {
  const s = {...G.stats};
  s.saude += ratio("saude", 0.5) > 0.85 ? 2 : 0;
  s.amor += ratio("amor", 0) > 0.85 ? 1 : 0;
  s.familia += ratio("familia", 0) > 0.85 ? 1 : 0;
  const top = Object.entries(s).sort((a, b) => b[1] - a[1])[0];
  return D.EPITAPHS[top[1] > 0 ? top[0] : "alegria"];
}
let epiTimers = [], epiFloat = false;
function epilogue() {
  saveGame(null);
  G.chapter = 4; P = null;
  setScene("epilogo", null); cv.style.filter = "";
  show("epi"); epiFloat = true;
  $("eEnd").hidden = true; $("bSkip").hidden = false;
  $("eTop").textContent = G.name.toUpperCase();
  const box = $("eText"); box.innerHTML = "";
  const paras = narrative();
  paras.forEach(t => { const p = document.createElement("p"); p.textContent = t; box.appendChild(p); });
  // a msc da sua vida: as notas q vc acertou, uma atras da outra. as q errou viram silencio
  A.init();
  const mel = G.melody, n = Math.min(72, mel.length), step = mel.length / Math.max(1, n), t0 = A.now() + 1.2, gap = 0.42;
  const prog = ["C", "G", "Am", "F"].map(chordMidi), chords = [];
  for (let k = 0; k < Math.ceil(n * gap / 3.2) + 2; k++) chords.push(prog[k % 4]);
  A.playBacking({bpm: 75, style: "velho", chords, vel: 0.8}, t0, new Set(layersNow()));
  for (let k = 0; k < n; k++) { const m = mel[Math.floor(k * step)]; if (m) A.INST.piano(m, t0 + k * gap, 0.8, 0.8); }
  epiTimers.forEach(clearTimeout); epiTimers = [];
  [...box.children].forEach((p, k) => epiTimers.push(setTimeout(() => p.classList.add("show"), 1500 + k * 3600)));
  epiTimers.push(setTimeout(epiEnd, 1500 + paras.length * 3600 + 800));
}
function epiEnd() {
  if (!$("eEnd").hidden) return;
  epiTimers.forEach(clearTimeout); epiTimers = [];
  [...$("eText").children].forEach(p => p.classList.add("show"));
  $("bSkip").hidden = true; $("eEnd").hidden = false;
  $("eName").textContent = G.name;
  $("eDates").textContent = G.deathAge + " anos de música";
  $("eEpitaph").textContent = "“" + epitaph() + "”";
  // partitura: cada quadradinho eh uma nota da vida. cinza = o q passou
  const sh = $("sheet"), cols = 48, cell = 4, cells = [];
  let r = 0, col = 0, lastCh = 0;
  G.life.forEach(([ch, cat, hit]) => {
    if (ch !== lastCh) { r++; col = 0; lastCh = ch; }
    if (col >= cols) { col = 0; r++; }
    cells.push([col++, r, cat, hit]);
  });
  sh.width = cols * cell; sh.height = (r + 1) * cell;
  const c = sh.getContext("2d"), used = new Set();
  cells.forEach(([x, y, cat, hit]) => { c.fillStyle = hit ? D.CATS[cat].col : "#2b2742"; if (hit) used.add(cat); c.fillRect(x * cell, y * cell, cell - 1, cell - 1); });
  $("eLegend").innerHTML = [...used].map(k => `<span><i style="background:${D.CATS[k].col}"></i>${D.CATS[k].label}</span>`).join("") +
    `<span><i style="background:#2b2742"></i>o que passou</span>`;
  if (IN.device === "pad") focusFirst();
}
const floaters = [];
function drawFloaters(dt) {
  if (!epiFloat) return;
  if (Math.random() < dt * 2.2 && G && G.life.length) {
    const [, cat, hit] = G.life[Math.random() * G.life.length | 0];
    if (hit) floaters.push({x: Math.random() * W, y: H + 6, cat, l: 0, ph: Math.random() * 6});
  }
  for (let k = floaters.length - 1; k >= 0; k--) {
    const f = floaters[k]; f.l += dt; f.y -= 9 * dt; f.x += Math.sin(f.l + f.ph) * 0.1;
    const a = Math.min(1, f.l) * Math.max(0, Math.min(1, (f.y - H * 0.1) / (H * 0.3)));
    if (f.y < H * 0.45) { cx.globalAlpha = a; cx.fillStyle = D.CATS[f.cat].col; cx.fillRect(f.x | 0, f.y | 0, 1, 1); cx.globalAlpha = 1; }
    else R.icon(cx, D.CATS[f.cat].icon, f.x | 0, f.y | 0, D.CATS[f.cat].col, a * 0.85);
    if (f.y < -4) floaters.splice(k, 1);
  }
}

// ---------- msc do menu: loop enqnt ta nas telas do menu ----------
const MENU_SCREENS = new Set(["menu", "options", "controls", "about", "news", "modeScr"]);
let menuOn = false;
function playMenuMusic() {
  if (menuOn || !A.ready) return;
  menuOn = true;
  const s = parseSong("menu");
  const loop = () => {
    if (!menuOn) return;
    A.playBacking({...s, melody: s.notes}, A.now() + 0.2, new Set(), () => { if (menuOn && MENU_SCREENS.has(current)) loop(); else menuOn = false; });
  };
  loop();
}
function stopMenuMusic() { menuOn = false; A.stopBacking(); }

// ---------- loop principal ----------
let last = 0;
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  IN.poll(); wxTick(dt);
  if (scene) { cx.drawImage(scene.cv, 0, 0); R.animate(cx, scene, t, dt, wxState()); }
  if (P && (current === "hud" || current === "pause")) { updateSong(); P.lanes ? drawLanes() : drawStars(); }
  drawFloaters(dt);
  if (current === "loading") drawBounce(t);
  requestAnimationFrame(frame);
}
const bc = $("bounce").getContext("2d");
function drawBounce(t) {
  bc.clearRect(0, 0, 12, 12);
  const b = Math.abs(Math.sin(t / 260));
  R.icon(bc, "nota", 1, Math.round(2 - b * 2), "#ffcf6b");
  bc.fillStyle = "#3b2f6b"; bc.fillRect(2, 11, 8 - Math.round(b * 2), 1);
}

// ---------- navegar nos menus c controle (direcional) ou setas ----------
function focusables() {
  return [...$(current).querySelectorAll("button:not([disabled]), a.px, input")].filter(el => el.offsetParent !== null && !el.closest("[hidden]"));
}
function setFocus(el) {
  document.querySelectorAll(".gpf").forEach(e => e.classList.remove("gpf"));
  if (!el) return;
  el.classList.add("gpf"); el.focus({preventScroll: false});
  A.sfx("hover");
}
function focusFirst() { const f = focusables(); if (f.length && !f.includes(document.activeElement)) setFocus(f[0]); }
function moveFocus(d) {
  const f = focusables(); if (!f.length) return;
  const i = f.indexOf(document.activeElement);
  setFocus(f[i < 0 ? 0 : (i + d + f.length) % f.length]);
}
function goBack() {
  if (current === "pause") return resumeGame();
  const b = BACK[current]; if (!b) return;
  A.sfx("click"); show(typeof b === "function" ? b() : b);
}
function nudge(el, d) {
  if (el && el.type === "range") { el.value = +el.value + d * 5; el.dispatchEvent(new Event("input")); return true; }
  return false;
}

IN.on("down", b => {
  if (current === "splash") return leaveSplash();
  if (current === "hud" && P) {
    if (b === 9) return pauseGame();
    if (P.lanes) { const k = IN.PAD[P.n].indexOf(b); if (k >= 0) laneDown(k, "g" + b); }
    else if (b === 0) hitNext("g0");
    return;
  }
  if (current === "card" && (b === 0 || b === 9)) return beginSong();
  if (current === "pause" && b === 9) return resumeGame();
  if (current === "choice" && b === 0 && typing) return $("chText")._finish();
  if (current === "controls") $("ctTest").innerHTML = "você apertou: " + IN.glyph("pad", b);
  if (b === 12) moveFocus(-1);
  else if (b === 13) moveFocus(1);
  else if (b === 14) { if (!nudge(document.activeElement, -1)) moveFocus(-1); }
  else if (b === 15) { if (!nudge(document.activeElement, 1)) moveFocus(1); }
  else if (b === 0) { const el = document.activeElement; if (el && el !== document.body && el.click) el.click(); else focusFirst(); }
  else if (b === 1) goBack();
});
IN.on("up", b => release("g" + b));

// ---------- mouse / toque / teclado ----------
addEventListener("pointerdown", e => {
  if (current !== "hud" || !P || e.target.closest("button")) return;
  e.preventDefault();
  if (P.lanes) {
    // no celular da pra tocar direto na corda
    const top = innerHeight - bandPx;
    if (e.clientY >= top) laneDown(Math.max(0, Math.min(P.n - 1, Math.floor((e.clientY - top) / LS / LGAP - LPAD / LGAP))), "p" + e.pointerId);
  } else hitNext("p" + e.pointerId);
}, {passive: false});
addEventListener("pointerup", e => release("p" + e.pointerId));
addEventListener("pointercancel", e => release("p" + e.pointerId));
addEventListener("keydown", e => {
  if (current === "splash") { leaveSplash(); return; }
  if (current === "hud" && P) {
    if (e.code === "Escape" || e.code === "KeyP") { pauseGame(); return; }
    if (e.repeat) { if (e.code === "Space") e.preventDefault(); return; }
    if (P.lanes) { const k = IN.KEYS[P.n].indexOf(e.code); if (k >= 0) { e.preventDefault(); laneDown(k, "k" + e.code); } }
    else if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); hitNext("k" + e.code); }
    return;
  }
  if (current === "pause" && e.code === "Escape") { resumeGame(); return; }
  if (current === "card" && (e.code === "Space" || e.code === "Enter")) { e.preventDefault(); beginSong(); return; }
  if (current === "choice" && /^Digit[1-3]$/.test(e.code)) { const b = $("chOpts").children[+e.code.slice(5) - 1]; b && b.click(); return; }
  if (current === "controls") $("ctTest").innerHTML = "você apertou: " + IN.glyph("kb", e.code);
  if (e.target.tagName === "INPUT" && e.target.type === "text") return;
  if (e.code === "ArrowDown") { e.preventDefault(); moveFocus(1); }
  if (e.code === "ArrowUp") { e.preventDefault(); moveFocus(-1); }
  if (e.code === "Escape") goBack();
});
addEventListener("keyup", e => release("k" + e.code));
document.addEventListener("visibilitychange", () => { if (document.hidden && current === "hud") pauseGame(); });

function pauseGame() { if (!P || P.done) return; P.paused = true; A.suspend(); show("pause"); }
function resumeGame() { show("hud"); A.resume(); if (P) P.paused = false; }
$("bPause").addEventListener("click", pauseGame);
$("bResume").addEventListener("click", () => { A.sfx("click"); resumeGame(); });
$("bPauseOpt").addEventListener("click", () => { optReturn = "pause"; show("options"); });
$("bQuit").addEventListener("click", () => { P = null; A.stopBacking(); A.resume(); goMenu(); });
$("card").addEventListener("click", beginSong);
$("bNext").addEventListener("click", () => { A.sfx("click"); runChoices(G.chapter); });
$("bSkip").addEventListener("click", epiEnd);
$("bAgain").addEventListener("click", () => { A.sfx("click"); A.stopBacking(); epiFloat = false; floaters.length = 0; P = null; goMenu(); show("modeScr"); });
$("bMenu2").addEventListener("click", () => { A.stopBacking(); epiFloat = false; floaters.length = 0; P = null; goMenu(); });

// ---------- abertura e menu ----------
const VER = "v" + V[0].v + " · " + V[0].name;
$("sDev").textContent = C.devName + " apresenta";
$("ver").textContent = VER;
$("credits").textContent = "Desenvolvido por " + C.devName + ". " + VER + ".";
const splashT = [setTimeout(() => $("sDev").classList.add("show"), 400), setTimeout(() => $("sQuote").classList.add("show"), 2200), setTimeout(() => $("sHint").classList.add("show"), 4600)];
let splashDone = false;
function leaveSplash() { if (splashDone) return; splashDone = true; splashT.forEach(clearTimeout); A.init(); A.setVol(OPT.mus / 100, OPT.sfx / 100); goMenu(); }
$("splash").addEventListener("click", leaveSplash);
function goMenu() {
  P = null;
  setScene("menu", null); cv.style.filter = "";
  $("bContinue").hidden = !loadGame();
  show("menu"); playMenuMusic();
}
document.querySelectorAll("[data-go]").forEach(b => {
  b.addEventListener("mouseenter", () => A.sfx("hover"));
  b.addEventListener("click", () => {
    A.init(); A.sfx("click"); playMenuMusic();
    const g = b.dataset.go;
    if (g === "back") show(optReturn);
    else { if (g === "options") optReturn = "menu"; if (g === "modeScr") renderDiff(); show(g); }
  });
});
$("ver").addEventListener("click", () => { A.init(); A.sfx("click"); renderNews(); show("news"); });

// escolha do modo. constelacao eh coisa de pc (teclado)
const hasMouse = matchMedia("(pointer: fine)").matches;
if (!hasMouse) { $("mStars").disabled = true; $("mStarsNote").textContent = "Precisa de teclado. Só no PC."; }
$("mCordas").addEventListener("click", () => { A.sfx("choose"); saveGame(null); G = null; startLoading("cordas"); });
$("mStars").addEventListener("click", () => { A.sfx("choose"); saveGame(null); G = null; startLoading("constelacao"); });
[$("mCordas"), $("mStars")].forEach(b => b.addEventListener("mouseenter", () => A.sfx("hover")));
$("bContinue").addEventListener("click", () => {
  A.sfx("click"); const g = loadGame(); if (!g) return;
  g.mode = g.mode === "trilhas" ? "cordas" : g.mode === "toque" ? "constelacao" : g.mode;  // saves das versoes velhas
  G = g; startLoading(G.mode, true);
});
$("bContinue").addEventListener("mouseenter", () => A.sfx("hover"));
function linkBtn(id, url, label) {
  const a = $(id);
  if (url) a.href = url;
  else a.addEventListener("click", e => { e.preventDefault(); A.sfx("click"); $("menuMsg").textContent = label + ": link em breve!"; });
  a.addEventListener("mouseenter", () => A.sfx("hover"));
}
linkBtn("bStripe", C.stripeUrl, "APOIE"); linkBtn("bVakinha", C.vakinhaUrl, "VAKINHA");

// ---------- opcoes ----------
const SCALES = ["GRANDE", "MÉDIO", "PEQUENO"], PADS = ["AUTOMÁTICO", "XBOX", "PLAYSTATION"];
function renderDiff() {
  const d = DIFFS[OPT.diff];
  ["tDiff", "tDiff2"].forEach(id => { $(id).textContent = d.name; });
  ["dDesc", "dDesc2"].forEach(id => { $(id).textContent = d.desc; });
}
function cycleDiff() { OPT.diff = (OPT.diff + 1) % DIFFS.length; A.sfx("click"); saveOpt(); renderDiff(); }
$("vMus").value = OPT.mus; $("vSfx").value = OPT.sfx; $("tScale").textContent = SCALES[OPT.scale]; renderDiff();
$("vMus").oninput = e => { OPT.mus = +e.target.value; A.setVol(OPT.mus / 100, OPT.sfx / 100); saveOpt(); };
$("vSfx").oninput = e => { OPT.sfx = +e.target.value; A.setVol(OPT.mus / 100, OPT.sfx / 100); A.sfx("hover"); saveOpt(); };
$("tScale").onclick = () => { OPT.scale = (OPT.scale + 1) % 3; $("tScale").textContent = SCALES[OPT.scale]; A.sfx("click"); saveOpt(); layout(true); };
$("tDiff").onclick = cycleDiff; $("tDiff2").onclick = cycleDiff;
$("tFull").onclick = async () => { A.sfx("click"); try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen(); } catch (e) {} };
document.addEventListener("fullscreenchange", () => { const on = !!document.fullscreenElement; $("tFull").setAttribute("aria-pressed", on); $("tFull").textContent = on ? "SIM" : "NÃO"; });
$("bControls").addEventListener("click", () => { A.sfx("click"); renderControls(); show("controls"); });
$("tPad").onclick = () => { OPT.pad = (OPT.pad + 1) % 3; IN.setPref(OPT.pad); A.sfx("click"); saveOpt(); renderControls(); };

// tela de controles: botoes do jeito do controle conectado
function renderControls() {
  $("tPad").textContent = PADS[OPT.pad];
  $("ctStatus").innerHTML = IN.connected ? `Controle conectado: <b>${IN.padType() === "ps" ? "PlayStation" : "Xbox"}</b>` : "Nenhum controle conectado. Conecte e aperte qualquer botão.";
  let rows = "";
  for (const n of [2, 4, 6, 8]) rows += `<tr><td>${n} cordas</td><td>${IN.KEYS[n].map(k => IN.glyph("kb", k)).join("")}</td><td>${IN.PAD[n].map(b => IN.glyph("pad", b)).join("")}</td></tr>`;
  $("ctTable").innerHTML = `<thead><tr><th>CORDAS</th><th>teclado</th><th>controle</th></tr></thead><tbody>${rows}
    <tr><td>constelação</td><td>${IN.glyph("kb", "Space")}</td><td>${IN.glyph("pad", 0)}</td></tr>
    <tr><td>pausar</td><td>${IN.glyph("kb", "Escape")}</td><td>${IN.glyph("pad", 9)}</td></tr>
    <tr><td>menus</td><td>${IN.glyph("kb", "Enter")}</td><td>${IN.glyph("pad", 12)}${IN.glyph("pad", 13)}${IN.glyph("pad", 0)}${IN.glyph("pad", 1)}</td></tr></tbody>`;
}
function renderPadStatus() {
  $("lpad").innerHTML = IN.connected ? `controle conectado: ${IN.padType() === "ps" ? "PlayStation" : "Xbox"}` : "nenhum controle conectado";
}
// novidades: historico de versoes
function renderNews() {
  const esc = s => s.replace(/[&<>]/g, ch => ({"&": "&amp;", "<": "&lt;", ">": "&gt;"}[ch]));
  const sec = (t, l) => l && l.length ? `<h4>${t}</h4><ul>${l.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
  $("newsList").innerHTML = V.map((v, k) => `<details${k ? "" : " open"}><summary><b>v${v.v}</b> · ${esc(v.name)} <span>${v.date}</span></summary>
    ${sec("Novo", v.added)}${sec("Mudou", v.changed)}${sec("Corrigido", v.fixed)}${sec("Problemas conhecidos", v.known)}</details>`).join("");
}

// ---------- carregando ----------
const MSGS = ["Afinando as memórias...", "Ensinando o bebê a respirar...", "Escrevendo a primeira nota...", "Separando as lembranças boas das difíceis...",
  "Guardando um lugar para quem vai chegar...", "Lembrando de ligar para a mãe...", "Contando os anos que ainda não vieram...", "Pendurando estrelas no céu da infância...",
  "Esticando as cordas do violão...", "Escondendo um filhote no portão...", "Chamando a chuva, só por garantia...", "Enchendo os balões..."];
let loadingMode = "cordas";
async function startLoading(mode, cont) {
  loadingMode = mode;
  stopMenuMusic(); show("loading");
  $("lwarn").hidden = mode !== "cordas"; $("lpad").hidden = mode !== "cordas";
  renderPadStatus();
  const order = MSGS.slice().sort(() => Math.random() - 0.5);
  let m = 0; $("lmsg").textContent = order[0];
  const iv = setInterval(() => { m = (m + 1) % order.length; $("lmsg").textContent = order[m]; }, 1500);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // tarefas de vdd: confere as mscs e pre-desenha os cenarios
  const tasks = [
    () => document.fonts ? document.fonts.ready : null,
    () => { A.init(); A.setVol(OPT.mus / 100, OPT.sfx / 100); },
    ...Object.keys(D.SONGS).map(k => () => parseSong(k)),
    ...["infancia", "adolescencia", "adulto", "meia", "velhice", "epilogo"].map(k => () => R.build(k, 160, 90, null))
  ];
  const t0 = performance.now(), minT = 4200;
  for (let k = 0; k < tasks.length; k++) {
    try { await tasks[k](); } catch (e) { console.error(e); }
    await wait(Math.max(0, (k + 1) / tasks.length * minT - (performance.now() - t0)));
    const p = Math.round((k + 1) / tasks.length * 100);
    $("lbar").style.width = p + "%"; $("lpct").textContent = p + "%";
  }
  await wait(500);
  clearInterval(iv); $("lbar").style.width = "0"; $("lpct").textContent = "0%";
  if (cont && G) startChapter(G.chapter);
  else { show("nameScr"); setTimeout(() => { if (IN.device !== "pad") $("nameIn").focus(); }, 300); }
}
$("nameForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("nameIn").value.trim().replace(/\s+/g, " ") || "Alguém";
  A.sfx("choose"); G = newGame(name, loadingMode); startChapter(0);
});

// ---------- comeca ----------
layout(true); requestAnimationFrame(frame);
// atalho pra testar pelo console, n usa no jogo
window.__compasso = {get G() { return G; }, get P() { return P; }, parseSong};
}
