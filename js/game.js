// jogo: aq junta tudo. telas, fases, os 2 modos, clima, escolhas e o final
{
const $ = id => document.getElementById(id);
const C = window.CONFIG, D = window.DATA, A = window.AUD, R = window.ART, IN = window.INPUT;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------- opcoes q ficam salvas no navegador ----------
const OPT = {mus: 70, sfx: 80, scale: 1, diff: 1, pad: 0, wx: 1, txt: 1, rum: 1, cam: 1, guide: 1, nsize: 1};
try { Object.assign(OPT, JSON.parse(localStorage.getItem("compasso_opts") || "{}")); } catch (e) {}
if (OPT.diff == null || OPT.diff > 3) OPT.diff = 1;
IN.setHard(OPT.diff >= 2);
const saveOpt = () => { try { localStorage.setItem("compasso_opts", JSON.stringify(OPT)); } catch (e) {} };
const loadGame = () => { try { return JSON.parse(localStorage.getItem("compasso_save") || "null"); } catch (e) { return null; } };
const saveGame = g => { try { g ? localStorage.setItem("compasso_save", JSON.stringify(g)) : localStorage.removeItem("compasso_save"); } catch (e) {} };
IN.setPref(OPT.pad); R.setCamera(OPT.cam);

// dificuldades. win = janela de acerto (perfeito, bom, quase) em seg. speed > 1 = nota mais lenta.
// base + qnts instrumentos = qnts cordas, nunca passa do cap. gap = espaco minimo entre notas nas cordas
const DIFFS = [
  {name: "CALMO", desc: "Fácil. Notas devagar, margem grande e só 2 botões.", win: [0.09, 0.17, 0.25], speed: 1.3, base: 1, cap: 2, gap: 0.38},
  {name: "RITMADO", desc: "Normal. Até 4 botões, que vão chegando junto com as pessoas da sua vida.", win: [0.06, 0.12, 0.18], speed: 1, base: 2, cap: 4, gap: 0.27},
  {name: "INTENSO", desc: "Difícil. Notas rápidas e até 6 botões.", win: [0.045, 0.09, 0.14], speed: 0.85, base: 3, cap: 6, gap: 0.2},
  {name: "FORTÍSSIMO", desc: "Hardcore. Margem mínima e até 8 botões. Boa sorte.", win: [0.035, 0.07, 0.11], speed: 0.72, base: 4, cap: 8, gap: 0.15}
];

// ---------- telas ----------
const SCREENS = ["splash", "menu", "modeScr", "options", "controls", "about", "loading", "nameScr", "card", "hud", "pause", "results", "choice", "epi"];
let current = "splash", optReturn = "menu";
const BACK = {modeScr: "menu", about: "menu", options: () => optReturn, controls: "options"};
function show(name) {
  SCREENS.forEach(s => $(s).classList.toggle("off", s !== name));
  current = name;
  layout();
  if (IN.device === "pad") setTimeout(focusFirst, 50);
}

// ---------- canvas: cenario em cima, cordas embaixo ----------
const cv = $("scene"), cx = cv.getContext("2d"), lcv = $("lanes"), lx = lcv.getContext("2d");
// camada so pras notas da constelacao, numa escala menor q o cenario (icone n fica gigante)
const ncv = $("notes"), ox = ncv.getContext("2d");
let NW = 320, NH = 180;
let W = 320, H = 180, sceneKey = "menu", who = null, scene = null;
let LW = 0, LH = 0, LS = 3, bandPx = 0, layoutKey = "";
const LGAP = 18, LPAD = 6;  // espaco entre cordas e borda, em pixel da faixa
function layout(force) {
  const on = !!(P && P.lanes && ["hud", "pause", "results"].includes(current));
  if (on) {
    LH = P.n * LGAP + LPAD * 2;
    // escala fixa 2 (3 so em tela mt alta). antes crescia dms e as notas ficavam gigantes
    const dpr = devicePixelRatio || 1, want = innerHeight >= 1100 && LH * 3 < innerHeight * 0.4 ? 3 : 2;
    LS = Math.max(1, Math.round(want * dpr)) / dpr;   // LS em px css, mas sempre um numero inteiro de px de tela
    LW = Math.ceil(innerWidth / LS); bandPx = LH * LS;
  } else bandPx = 0;
  const key = [on, bandPx, innerWidth, innerHeight, OPT.scale].join();
  if (key === layoutKey && !force) return;
  layoutKey = key;
  lcv.hidden = !on; $("laneUI").hidden = !on;
  if (on) { lcv.width = LW; lcv.height = LH; lcv.style.width = LW * LS + "px"; lcv.style.height = bandPx + "px"; lx.imageSmoothingEnabled = false; }
  rebuild();
  if (on) placeLaneUI();
}
function rebuild() {
  const base = [3, 4, 5][OPT.scale] || 4, h = innerHeight - bandPx, dpr = devicePixelRatio || 1;
  // escala em px de tela inteiro. se n for inteiro uns pixels ficam maiores q outros e td fica torto
  const scD = Math.max(2, Math.round(Math.min(innerWidth, h * 1.6) * dpr / (base * 80))), sc = scD / dpr;
  W = Math.ceil(innerWidth / sc); H = Math.ceil(h / sc);
  cv.width = W; cv.height = H; cv.style.width = W * sc + "px"; cv.style.height = H * sc + "px"; cx.imageSmoothingEnabled = false;
  const nk = OPT.nsize ?? 1, nD = Math.max(nk + 1, Math.round(scD * [0.35, 0.5, 0.75][nk])), ns = nD / dpr;  // tamanho das notas (opcoes)
  NW = Math.ceil(innerWidth / ns); NH = Math.ceil(h / ns);
  ncv.width = NW; ncv.height = NH; ncv.style.width = NW * ns + "px"; ncv.style.height = NH * ns + "px"; ox.imageSmoothingEnabled = false;
  const old = scene;
  scene = R.build(sceneKey, W, H, who);
  if (old && old.kind === scene.kind) scene.st = old.st;  // n reseta o clima qnd so mudou o tamanho
}
function setScene(key, w) { sceneKey = key; who = w; scene = null; rebuild(); }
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
  return {bpm: S.bpm, style: S.style, vel: S.vel || 1, lead: S.lead, play: S.play || "piano", mood: S.mood, chords, notes};
}

// ---------- estado da vida ----------
let G = null;
function newGame(name, mode) {
  return {name, mode, chapter: 0, stats: {amor: 0, amizade: 0, familia: 0, ambicao: 0, sonhos: 0, coragem: 0, arrependimento: 0, saude: 0, bondade: 0, alegria: 0, dinheiro: 0},
    flags: {parents: true}, cats: {}, chap: [], logs: [], life: [], moods: [], deathAge: 0};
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
// icone de quem ta tocando com vc. o q n eh instrumento ganha o nome entre parenteses
function bandHTML(L) {
  const one = (icon, name, extra) => `<span class="ii" title="${name}"><img src="${R.iconURL(icon)}" alt="${name}">${extra ? "(" + name + ")" : ""}</span>`;
  return one("piano", "você (piano)") + L.map(k => { const I = D.INSTRUMENTS[k]; return one(I.icon, I.name, I.nonInst); }).join("");
}

// ---------- montando as notas da fase ----------
function pickCat(weights) {
  const ent = Object.entries(weights), tot = ent.reduce((a, [, w]) => a + w, 0);
  let r = Math.random() * tot;
  for (const [k, w] of ent) { r -= w; if (r <= 0) return k; }
  return ent[0][0];
}
function makeNotes(i, song, nLanes, lanes) {
  const ch = D.CHAPTERS[i], f = G.flags, spb = 60 / song.bpm, minGap = lanes ? DIFFS[OPT.diff].gap : Math.max(0.3, DIFFS[OPT.diff].gap * 1.2);
  const ok = c => !((c === "pet" && !f.pet) || (c === "amizade" && !f.friend && i > 1) || (c === "amor" && !f.partner && i !== 1) || (c === "filho" && !f.child));
  const weights = {}; for (const [c, w] of Object.entries(ch.weights)) if (ok(c)) weights[c] = w;
  const rel = {}; ["familia", "amor", "amizade", "filho", "pet", "memoria"].forEach(c => { if (weights[c]) rel[c] = weights[c]; });
  const pitches = [...new Set(song.notes.map(n => n.midi))].sort((a, b) => b - a);
  const out = [];
  let x = 0.5, y = 0.36, ang = -0.6, freeAt = -1, lastT = -9;
  for (const n of song.notes) {
    const t = n.beat * spb;
    // regra de ouro: uma coisa por vez. se tem nota longa rolando, essa aq some. e nada mt grudado
    if (t < freeAt - 0.01 || t - lastT < minGap) continue;
    const hold = n.dur >= ch.holdMin, end = t + n.dur * spb * (hold ? 0.8 : 1);
    freeAt = hold ? end + 0.05 : t + 0.01; lastT = t;
    for (let tries = 0; tries < 20; tries++) {
      const gap = out.length ? t - out[out.length - 1].t : 1;
      const dist = Math.max(0.17, Math.min(0.3, gap * 0.32));
      ang += (Math.random() - 0.5) * (tries ? 3 : 1.4);
      const nx = clamp(x + Math.cos(ang) * dist * 0.75, 0.1, 0.9), ny = clamp(y + Math.sin(ang) * dist, 0.18, 0.62);
      const clash = out.slice(-8).some(o => Math.hypot((o.x - nx) * 1.6, o.y - ny) < 0.22);
      if (!clash || tries === 19) { x = nx; y = ny; break; }
    }
    const lane = Math.min(nLanes - 1, Math.floor(pitches.indexOf(n.midi) / pitches.length * nLanes));
    const cat = hold && Object.keys(rel).length ? pickCat(rel) : pickCat(weights);
    out.push({t, midi: n.midi, dur: n.dur * spb, hold, end, cat, x, y, lane, st: 0, res: null, tj: 0, v: null, by: null});
  }
  return out;
}

// ---------- clima: a vida responde ao jeito q vc joga ----------
// mood vai de -1 (tempestade) a 1 (ceu aberto). acerto sobe, erro desce mt. cada cenario usa do seu jeito (ver art.js)
const WX = {mood: 0.35, flash: 0, jt: 9};
function wxTick(dt) {
  const playing = P && current === "hud";
  if (!playing) WX.mood += (0.35 - WX.mood) * Math.min(1, dt * 0.5);
  else WX.mood += (0.3 - WX.mood) * dt * 0.02;
  WX.flash = Math.max(0, WX.flash - dt * 2.5); WX.jt += dt;
  if (playing && scene && scene.stormy && Math.random() < dt * 0.25) { WX.flash = 1; setTimeout(() => A.sfx("thunder"), 200 + Math.random() * 500); rumble(400, 0.5, 0.3); }
  A.ready && A.setTone(playing && OPT.wx ? clamp(0.6 + WX.mood * 0.6, 0.15, 1) : 1);
}
const wxNow = () => ({mood: OPT.wx ? WX.mood : 0.35, flash: WX.flash, jump: WX.jt < 0.3 ? WX.jt / 0.3 : 0});
const MILESTONES = [10, 25, 50, 100];
const EVENT_TXT = {arcoiris: "o céu abriu", baloes: "balões!", passaros: "revoada", cadente: "faça um pedido", fogos: "fogos!"};
// vibracao do controle (se tiver e se tiver ligado nas opcoes)
function rumble(ms, strong, weak) {
  if (!OPT.rum || IN.device !== "pad") return;
  try { for (const gp of navigator.getGamepads()) if (gp && gp.vibrationActuator) gp.vibrationActuator.playEffect("dual-rumble", {duration: ms, strongMagnitude: strong, weakMagnitude: weak}); } catch (e) {}
}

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
  $("cTip").textContent = (G.mode === "cordas" ? "Aperte o botão da corda quando a nota passar na linha. Hoje são " + laneCount(L) + " cordas. "
    : "Aperte ESPAÇO quando o anel fechar na nota. ") + ch.tip;
  setCardHint();
  stopMenuMusic(); A.stopBacking();
  $("hBand").innerHTML = bandHTML(L);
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
  const notes = makeNotes(i, song, n, lanes), spb = 60 / song.bpm, t0 = A.now() + 0.25;
  P = {i, ch, song, notes, t0, spb, lanes, laneKeys, n, approach: ch.approach * d.speed, travel: ch.lane * d.speed * 0.8, win: d.win,
    counts: {perfect: 0, good: 0, ok: 0, miss: 0}, pts: 0, judged: 0, combo: 0, maxCombo: 0, paused: false, done: false,
    endT: song.chords.length * 4 * spb, amp: laneKeys.map(() => 0), press: laneKeys.map(() => 0), sparks: []};
  A.playBacking(song, t0, new Set(layers));
  $("hChap").textContent = ch.name; $("hAcc").textContent = "100%"; $("hCombo").textContent = ""; $("hProg").style.width = "0";
  if (lanes) buildLaneUI();
  show("hud");
}
const songTime = () => A.now() - P.t0;

// geometria das cordas, no canvas da faixa
const lgeo = () => ({hitX: Math.ceil(70 / LS) + 10,  // so o espaco do botao+icone, sem buraco
  ly: k => LPAD + k * LGAP + LGAP / 2});
const LANE_EXTRA = ["#9b93b8", "#7a8ab8", "#8ab8a8", "#b8a88a", "#a88ab8", "#8aa8b8"];
function laneInfo(k) {
  const key = P.laneKeys[k];
  if (key === "voce") return {name: "você (piano)", col: "#f4ecd8", icon: "piano"};
  if (key.startsWith("batida")) return {name: "bateria", col: LANE_EXTRA[k % LANE_EXTRA.length], icon: "bateria"};
  const I = D.INSTRUMENTS[key]; return {name: I.name, col: I.col, icon: I.icon};
}
function buildLaneUI() {
  const box = $("laneUI"); box.innerHTML = "";
  for (let k = 0; k < P.n; k++) {
    const d = document.createElement("div"), info = laneInfo(k);
    d.className = "lane"; d.title = info.name;
    d.innerHTML = `<span class="g">${IN.laneGlyph(P.n, k)}</span><span class="nm"><img src="${R.iconURL(info.icon)}" alt="${info.name}"></span>`;
    box.appendChild(d);
  }
}
function placeLaneUI() {
  if (!P || !P.lanes) return;
  const g = lgeo(), top = innerHeight - bandPx;
  [...$("laneUI").children].forEach((d, k) => { d.style.top = (top + g.ly(k) * LS) + "px"; d.style.width = (g.hitX * LS - 18) + "px"; });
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
  if (res === "miss") { P.combo = 0; A.sfx("miss"); WX.mood = Math.max(-1, WX.mood - 0.14); rumble(120, 0.6, 0.2); }
  else {
    P.combo++; P.maxCombo = Math.max(P.maxCombo, P.combo); burst(n); WX.jt = 0;
    WX.mood = Math.min(1, WX.mood + (res === "perfect" ? 0.05 : res === "good" ? 0.03 : 0.01));
    if (res === "perfect") R.grow(scene);
    if (P.lanes) P.amp[n.lane] = 2.2;
    rumble(40, 0, 0.25);
    const lvl = MILESTONES.indexOf(P.combo);
    if (lvl >= 0 || (P.combo > 100 && P.combo % 50 === 0)) {
      const kind = R.event(scene, lvl >= 0 ? lvl : 3);
      A.sfx("milestone");
      if (kind) toast("×" + P.combo + " · " + EVENT_TXT[kind], "#ffcf6b");
    }
  }
  if (OPT.txt) popAt(n, J.txt, J.col, res === "miss");
  const c = G.cats[n.cat] || (G.cats[n.cat] = {hit: 0, tot: 0});
  c.tot++; if (res !== "miss") c.hit++;
  G.life.push([P.i, n.cat, res === "miss" ? 0 : 1, n.midi]);
  const acc = P.pts / P.judged;
  $("hAcc").textContent = Math.round(acc * 100) + "%";
  $("hCombo").textContent = P.combo >= 5 ? "×" + P.combo : "";
  cv.style.filter = "saturate(" + (0.4 + 0.6 * acc).toFixed(2) + ")";
}
// o som da nota q vc toca muda em cada msc (campo play no data.js)
function playNote(midi, dur, vel) {
  const f = A.INST[P.song.play] || A.INST.piano;
  return f(midi, A.now(), dur, vel) || null;
}
function hitNote(n, dt, src) {
  const res = dt <= P.win[0] + 0.015 ? "perfect" : dt <= P.win[1] + 0.02 ? "good" : "ok";
  const vel = res === "perfect" ? 1 : res === "good" ? 0.85 : 0.7;
  if (n.hold) { n.st = 1; n.res0 = res; n.by = src; n.v = playNote(n.midi, n.end - n.t + 0.6, vel); }
  else { n.st = 2; playNote(n.midi, Math.min(n.dur, 1.6), vel); judge(n, res, songTime()); }
}
// constelacao: espaco (ou clique/A) acerta a proxima nota, onde ela estiver
function hitNext(src) {
  if (!P || P.paused || P.done || P.lanes) return;
  const n = closestNote(-1);
  if (n) hitNote(n, Math.abs(songTime() - n.t), src);
}
// acha a nota mais perto do agora dentro da janela. lane -1 = qlqr uma.
// antes pegava a primeira da fila, ai uma nota q ja tava passando roubava o aperto da proxima e parecia q o botao n funcionava
function closestNote(lane) {
  const t = songTime(), wOk = P.win[2] + 0.03;   // 30ms de folga pq o audio e a tela tem um atrasinho
  let best = null, bd = 9;
  for (const n of P.notes) {
    if (n.st !== 0 || (lane >= 0 && n.lane !== lane)) continue;
    if (n.t - t > wOk) break;
    const dt = Math.abs(t - n.t);
    if (dt <= wOk && dt < bd) { best = n; bd = dt; }
  }
  return best;
}
// cordas: apertou a corda k
function laneDown(k, src) {
  if (!P || P.paused || P.done || !P.lanes || k < 0 || k >= P.n) return;
  P.press[k] = 1;
  const n = closestNote(k);
  if (n) hitNote(n, Math.abs(songTime() - n.t), src);
}
function release(src) {
  if (!P) return;
  const t = songTime();
  for (const n of P.notes) if (n.st === 1 && n.by === src) {
    n.st = 2; n.v && n.v.release && n.v.release(A.now());
    judge(n, t >= n.end - 0.15 ? n.res0 : "ok", t);
  }
}
function updateSong() {
  if (!P || P.paused || P.done) return;
  const t = songTime(), wOk = P.win[2];
  for (const n of P.notes) {
    if (n.st === 0 && t > n.t + wOk + 0.03) { n.st = 2; judge(n, "miss", t); }
    else if (n.st === 1 && t >= n.end) { n.st = 2; n.v && n.v.release && n.v.release(A.now() + 0.3); judge(n, n.res0, t); }
  }
  const ch = P.ch, endAge = P.i === 4 ? G.deathAge : ch.ages[1], prog = clamp(t / P.endT);
  $("hAge").textContent = Math.floor(ch.ages[0] + (endAge - ch.ages[0]) * prog) + " anos";
  $("hProg").style.width = (prog * 100).toFixed(1) + "%";
  if (t > P.endT + 0.5) finishSong();
}
// faixa das cordas (canvas separado, embaixo)
function drawLanes() {
  const t = songTime(), g = lgeo(), fade = P.ch.fade, speed = (LW - g.hitX) / P.travel, c = lx;
  c.fillStyle = "#0c0920"; c.fillRect(0, 0, LW, LH);
  c.fillStyle = "#3b2f6b"; c.fillRect(0, 0, LW, 1);
  c.fillStyle = "#1a1438"; c.fillRect(0, 1, LW, 1);
  c.fillStyle = "#120e2a"; c.fillRect(0, 2, g.hitX - 9, LH - 2);
  for (let k = 0; k < P.n; k++) {
    const ly = g.ly(k), col = laneInfo(k).col, amp = P.amp[k];
    c.fillStyle = col; c.globalAlpha = 0.45;
    for (let x = g.hitX; x < LW; x++) c.fillRect(x, Math.round(ly + Math.sin(x * 0.55 + t * 55) * amp * Math.max(0, 1 - (x - g.hitX) / (LW * 0.8))), 1, 1);
    c.globalAlpha = 1;
    P.amp[k] *= 0.88;
    if (P.press[k] > 0) R.disc(c, g.hitX, Math.round(ly), 7, col, 0.35 * P.press[k]);
    R.ring(c, g.hitX, Math.round(ly), 8, col, 0.9);
    P.press[k] = Math.max(0, P.press[k] - 0.08);
  }
  c.fillStyle = "#f4ecd8"; c.globalAlpha = 0.2; c.fillRect(g.hitX, 2, 1, LH - 2); c.globalAlpha = 1;
  for (let k = P.notes.length - 1; k >= 0; k--) {
    const n = P.notes[k], ly = Math.round(g.ly(n.lane)), cat = D.CATS[n.cat], col = laneInfo(n.lane).col;
    let X = Math.round(g.hitX + (n.t - t) * speed);
    const tailX = Math.round(g.hitX + (n.end - t) * speed);
    if (X > LW + 14) continue;
    if (n.st === 2) {
      const a = 1 - (t - n.tj) / 0.35;
      if (a <= 0) continue;
      if (n.res === "miss") R.iconC(c, cat.icon, Math.max(g.hitX, X), ly + Math.round((1 - a) * 4), cat.col, a * 0.8, true);
      else R.ring(c, g.hitX, ly, 8 + Math.round((1 - a) * 6), col, a);
      continue;
    }
    if (n.st === 1) X = g.hitX;
    if (n.hold && tailX > X) {
      c.globalAlpha = (n.st === 1 ? 0.9 : 0.5) * fade; c.fillStyle = col;
      c.fillRect(X, ly - 1, tailX - X, 3); c.fillRect(tailX - 1, ly - 4, 2, 9);
      c.globalAlpha = 1;
    }
    R.disc(c, X, ly, 8, "#0c0920", 0.85);
    R.iconC(c, cat.icon, X, ly - (n.st === 1 && Math.sin(t * 20) > 0 ? 1 : 0), cat.col, n.st === 1 ? 1 : fade);
  }
  drawSparks(c, P.sparks);
}
// constelacao: anel q fecha em volta da nota
function drawStars() {
  const t = songTime(), fade = P.ch.fade;
  ox.clearRect(0, 0, NW, NH);
  let next = null;
  for (let k = P.notes.length - 1; k >= 0; k--) {
    const n = P.notes[k];
    const vis = n.st === 0 && t >= n.t - P.approach, fading = n.st === 2 && t - n.tj < 0.35;
    if (!vis && n.st !== 1 && !fading) continue;
    const X = Math.round(n.x * NW), Y = Math.round(n.y * NH), cat = D.CATS[n.cat];
    if (fading) {
      const a = 1 - (t - n.tj) / 0.35;
      if (n.res === "miss") R.iconC(ox, cat.icon, X, Y + Math.round((1 - a) * 6), cat.col, a * 0.8, true);
      else R.ring(ox, X, Y, 9 + Math.round((1 - a) * 7), cat.col, a);
      continue;
    }
    if (n.st === 0) next = n;
    const pre = Math.max(0, n.t - t), appear = Math.min(1, (t - (n.t - P.approach)) / 0.2);
    const alpha = appear * (n.st === 1 ? 1 : fade);
    R.disc(ox, X, Y, 9, "#07051a", 0.6 * alpha);
    if (n.hold) R.ring(ox, X, Y, 10, cat.col, alpha * 0.9);
    if (n.st === 1) {
      R.arc(ox, X, Y, 12, Math.min(1, (t - n.t) / (n.end - n.t)), cat.col);
      R.iconC(ox, cat.icon, X, Y - (Math.sin(t * 20) > 0 ? 1 : 0), cat.col, 1);
    } else {
      R.ring(ox, X, Y, 9 + Math.round(pre / P.approach * 18), cat.col, alpha * (fade < 1 ? 0.6 : 1), pre < 0.12 ? 2 : 1);
      R.iconC(ox, cat.icon, X, Y, cat.col, alpha);
    }
  }
  // guia: sai de onde vc ta (a nota segurando ou a ultima q passou) e aponta pra proxima, e da proxima pra seguinte.
  // antes so aparecia qnd a proxima ja tava na tela, ai sumia justo qnd tinha um buraco grande entre as notas
  if (OPT.guide) {
    const up = [];
    let anchor = null;
    for (const n of P.notes) {
      // ponto de partida so se ainda ta na tela: segurando, ou acabou de acertar (some junto com o anel). nota errada/sumida n conta
      if (n.st === 1) anchor = n;
      else if (n.st === 2 && n.res !== "miss" && t - n.tj < 0.35 && !(anchor && anchor.st === 1)) anchor = n;
      if (n.st === 0) { up.push(n); if (up.length === 2) break; }
    }
    const pts = (anchor ? [anchor] : []).concat(up);
    for (let k = 0; k + 1 < pts.length; k++) {
      const A0 = pts[k], A1 = pts[k + 1], lead = A1.t - t;
      if (lead > P.approach * 2.5) break;
      const x0 = Math.round(A0.x * NW), y0 = Math.round(A0.y * NH), x1 = Math.round(A1.x * NW), y1 = Math.round(A1.y * NH), len = Math.hypot(x1 - x0, y1 - y0);
      const col = D.CATS[A1.cat].col, near = clamp(1 - (lead - P.approach) / (P.approach * 1.5)), main = k === 0;
      const fadeA = A0.st === 2 ? clamp(1 - (t - A0.tj) / 0.35) : 1;   // se saiu de uma nota q acabou de ser acertada, some junto
      ox.fillStyle = col; ox.globalAlpha = ((main ? 0.45 : 0.22) + (main ? 0.45 : 0.15) * near) * fadeA;
      const off = (t * 14) % 5;
      for (let s = 11 + off; s < len - 11; s += 5) { const px = Math.round(x0 + (x1 - x0) * s / len), py = Math.round(y0 + (y1 - y0) * s / len); ox.fillRect(px, py, 2, 2); }
      // alvo onde ela vai aparecer (so enqnt ainda n apareceu)
      if (t < A1.t - P.approach) {
        const g = 7 + (Math.sin(t * 8) > 0 ? 1 : 0);
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          ox.fillRect(x1 + dx * g - (dx > 0 ? 2 : 0), y1 + dy * g, 3, 1);
          ox.fillRect(x1 + dx * g, y1 + dy * g - (dy > 0 ? 2 : 0), 1, 3);
        }
      }
    }
    ox.globalAlpha = 1;
  }
  drawSparks(ox, P.sparks);
}
function notePos(n) {
  if (P.lanes) { const g = lgeo(); return {cvx: g.hitX, cvy: g.ly(n.lane), px: g.hitX * LS, py: innerHeight - bandPx + g.ly(n.lane) * LS}; }
  return {cvx: n.x * NW, cvy: n.y * NH, px: n.x * innerWidth, py: n.y * (innerHeight - bandPx)};
}
function burst(n) {
  const col = D.CATS[n.cat].col, p = notePos(n);
  for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, v = 0.4 + Math.random() * 0.9;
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
  d.style.left = (p.px + (P.lanes ? 60 : 0)) + "px"; d.style.top = (p.py - (P.lanes ? 4 : 34)) + "px";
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
  $("rCats").innerHTML = Object.entries(per).map(([k, [h, t]]) => `<span style="color:${D.CATS[k].col}" title="${D.CATS[k].label}"><img src="${R.iconURL(D.CATS[k].icon, D.CATS[k].col, 2)}" alt="${D.CATS[k].label}">${h}/${t}</span>`).join("") +
    `<span class="seq">maior sequência ×${P.maxCombo}</span>`;
  setTimeout(() => show("results"), 400);
}

// ---------- barras da vida (tipo bitlife) ----------
const BARS = [
  ["flor", "Felicidade", "#ffcf6b", s => 50 + 7 * (s.alegria + s.sonhos + s.coragem * 0.5 - s.arrependimento * 1.5)],
  ["maca", "Saúde", "#7ee081", s => 55 + 9 * s.saude + (ratio("saude", 0.6) - 0.6) * 40],
  ["amigos", "Laços", "#ff6b9a", s => 40 + 6 * (s.amor + s.amizade + s.familia + s.bondade * 0.5)],
  ["moeda", "Grana", "#e8c34a", s => 40 + 10 * (s.dinheiro + s.ambicao * 0.6)]
];
let lastBars = null;
function renderBars() {
  const vals = BARS.map(b => Math.round(clamp(b[3](G.stats), 3, 100)));
  $("chStats").innerHTML = BARS.map(([ic, name, col], k) => {
    const dir = lastBars ? Math.sign(vals[k] - lastBars[k]) : 0;
    return `<div class="lb${dir > 0 ? " up" : dir < 0 ? " down" : ""}"><span><img src="${R.iconURL(ic)}" alt="">${name}</span><div class="bar2"><i style="width:${(lastBars || vals)[k]}%;background:${col}"></i></div></div>`;
  }).join("");
  // anima da barra velha pra nova
  requestAnimationFrame(() => [...$("chStats").querySelectorAll(".bar2 i")].forEach((el, k) => { el.style.width = vals[k] + "%"; }));
  lastBars = vals;
}

// ---------- escolhas ----------
let choiceQueue = [], typing = null;
function runChoices(i) { P = null; choiceQueue = D.pickChoices(i, G); lastBars = null; nextChoice(); }
function nextChoice() {
  let c;
  while ((c = choiceQueue.shift()) && c.when && !c.when(G)) {}
  if (!c) { saveGame(G); G.chapter < 4 ? startChapter(G.chapter + 1) : epilogue(); return; }
  show("choice"); renderBars();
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
  for (const [k, v] of Object.entries(src.fx || {})) G.stats[k] = (G.stats[k] || 0) + v;
  Object.assign(G.flags, o.flags || {});
  if (src.log) G.logs.push({after: c.after, text: src.log});
  if (src.inst) toast(D.INSTRUMENTS[src.inst].name.toUpperCase() + " ENTROU NA SUA MÚSICA", "#ffcf6b");
  if (src.lost) toast(D.INSTRUMENTS[src.lost].name.toUpperCase() + " SILENCIOU", "#9b93b8");
  renderBars();
  setTimeout(nextChoice, src.inst || src.lost ? 1100 : 600);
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
// o final le a partitura: qnt vc acertou em cada fase, sequencia, buracos, oq vc mais segurou
function narrative() {
  const N = G.name, out = [], ch = k => G.chap[k] || {acc: 0.7, hit: 0, tot: 0, maxCombo: 0}, acc = k => ch(k).acc, mood = k => D.MOOD_LINES[G.moods[k]] || "";
  const logs = a => G.logs.filter(l => l.after === a).map(l => l.text).join(" ");
  const sheet = k => { const a = acc(k);
    return a > 0.9 ? "Na partitura, esse trecho ficou inteiro, sem um buraco." : a > 0.7 ? "Na partitura, esse trecho ficou cheio, com poucos silêncios."
      : a > 0.45 ? "Na partitura, esse trecho ficou com buracos." : "Na partitura, esse trecho ficou quase em branco."; };
  out.push(acc(0) > 0.8 ? `${N} nasceu numa manhã comum e foi uma criança que não deixava nada passar: cada bola, cada estrela, cada abraço.`
    : acc(0) > 0.55 ? `${N} nasceu numa manhã comum e teve uma infância de joelho ralado e janela acesa.`
    : `${N} nasceu numa manhã comum. Foi uma infância distraída; muita coisa passou sem que você visse.`);
  if (logs(0)) out.push(logs(0) + " " + sheet(0));
  out.push([mood(1), acc(1) > 0.75 ? "Você dançou junto." : "Às vezes, você ficou para trás.", logs(1), sheet(1)].filter(Boolean).join(" "));
  out.push([mood(2), acc(2) > 0.7 ? "Deu conta de quase tudo." : "Nem tudo deu para segurar.", logs(2), sheet(2)].filter(Boolean).join(" "));
  out.push([mood(3), acc(3) > 0.7 ? "Aprendeu a escolher o que segurar." : "Passou mais rápido do que você esperava.", logs(3), sheet(3)].filter(Boolean).join(" "));
  out.push(acc(4) > 0.7 ? "Na velhice, prestou atenção nas notas mais fracas. Eram as mais bonitas."
    : "Na velhice, as notas ficaram fracas, e algumas memórias foram embora antes de você.");
  // melhor e pior trecho + maior sequencia
  const idx = [0, 1, 2, 3, 4].filter(k => G.chap[k]), names = ["infância", "adolescência", "vida adulta", "meia-idade", "velhice"];
  if (idx.length > 1) {
    const best = idx.reduce((a, b) => acc(b) > acc(a) ? b : a), worst = idx.reduce((a, b) => acc(b) < acc(a) ? b : a);
    const streak = Math.max(...idx.map(k => ch(k).maxCombo || 0));
    out.push(`O trecho mais bonito da sua partitura foi a ${names[best]}. O mais silencioso, a ${names[worst]}. A sua maior sequência sem deixar nada cair foi de ${streak} notas.`);
  }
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
  const tot = G.life.length, hits = G.life.filter(l => l[2]).length, r = tot ? hits / tot : 0;
  out.push(r > 0.8 ? `Naquela noite, o céu ficou cheio. Eram ${hits} estrelas, uma para cada nota que você não deixou passar.`
    : r > 0.5 ? `Naquela noite, o céu ganhou ${hits} estrelas. Nos buracos entre elas, ficaram as notas que passaram.`
    : `Naquela noite, o céu ficou quase apagado. Só ${hits} estrelas. Mas elas brilhavam forte.`);
  return out;
}
function epitaph() {
  const s = {...G.stats};
  s.saude += ratio("saude", 0.5) > 0.85 ? 2 : 0;
  s.amor += ratio("amor", 0) > 0.85 ? 1 : 0;
  s.familia += ratio("familia", 0) > 0.85 ? 1 : 0;
  const top = Object.entries(s).filter(([k]) => D.EPITAPHS[k]).sort((a, b) => b[1] - a[1])[0];
  return D.EPITAPHS[top && top[1] > 0 ? top[0] : "alegria"];
}
let epiTimers = [], epiFloat = false;
function epilogue() {
  saveGame(null);
  G.chapter = 4; P = null;
  setScene("epilogo", {life: G.life}); cv.style.filter = "";
  show("epi"); epiFloat = true;
  $("eEnd").hidden = true; $("bSkip").hidden = false;
  $("eTop").textContent = G.name.toUpperCase();
  const box = $("eText"); box.innerHTML = "";
  const paras = narrative();
  paras.forEach(t => { const p = document.createElement("p"); p.textContent = t; box.appendChild(p); });
  // a msc da sua vida: as notas q vc acertou, uma atras da outra. as q errou viram silencio
  A.init();
  const life = G.life, n = Math.min(72, life.length), step = life.length / Math.max(1, n), t0 = A.now() + 1.2, gap = 0.42;
  const prog = ["C", "G", "Am", "F"].map(chordMidi), chords = [];
  for (let k = 0; k < Math.ceil(n * gap / 3.2) + 2; k++) chords.push(prog[k % 4]);
  A.playBacking({bpm: 75, style: "velho", chords, vel: 0.8}, t0, new Set(layersNow()));
  for (let k = 0; k < n; k++) { const l = life[Math.floor(k * step)]; if (l && l[2]) A.INST.piano(l[3], t0 + k * gap, 0.8, 0.8); }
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
  // tumulo pixelado: musgo e flores dependem de qnt vc acertou
  const tot = G.life.length, hits = G.life.filter(l => l[2]).length;
  const top = Object.entries(G.cats).sort((a, b) => b[1].hit - a[1].hit).slice(0, 3).map(([k]) => D.CATS[k].col);
  const tc = $("tomb"), tg = R.tomb(tot ? hits / tot : 0, top); tc.width = tg.width; tc.height = tg.height; tc.getContext("2d").drawImage(tg, 0, 0);
  drawSheet();
  if (IN.device === "pad") focusFirst();
}
// partitura de vdd: uma pauta por fase, cada nota na altura dela. colorida = acertou, cinza vazada = passou
function drawSheet() {
  const sh = $("sheet"), rows = [0, 1, 2, 3, 4].map(k => G.life.filter(l => l[0] === k)).filter(r => r.length);
  const step = 3, rowH = 26, maxN = Math.max(1, ...rows.map(r => r.length));
  sh.width = Math.min(560, maxN * step + 14); sh.height = rows.length * rowH + 6;
  const sx = (sh.width - 14) / maxN;
  const c = sh.getContext("2d"), used = new Set();
  c.clearRect(0, 0, sh.width, sh.height);
  rows.forEach((r, ri) => {
    const y0 = 6 + ri * rowH;
    c.fillStyle = "#3b2f6b"; for (let l = 0; l < 5; l++) c.fillRect(4, y0 + 4 + l * 3, sh.width - 8, 1);
    c.fillStyle = "#9b93b8"; c.fillRect(4, y0 + 4, 1, 13); c.fillRect(sh.width - 5, y0 + 4, 1, 13);
    r.forEach(([, cat, hit, midi], k) => {
      const x = 8 + Math.round(k * sx), y = Math.round(y0 + 10 - clamp(((midi || 72) - 72) / 1.7, -7, 9) * 1.5);
      if (hit) { used.add(cat); c.fillStyle = D.CATS[cat].col; c.fillRect(x, y, 2, 2); c.fillRect(x + 1, y - 5, 1, 5); }
      else { c.fillStyle = "#4a4468"; c.fillRect(x, y, 2, 1); c.fillRect(x, y + 1, 1, 1); c.fillRect(x + 1, y + 1, 1, 1); c.clearRect(x, y, 0, 0); }
    });
  });
  $("eLegend").innerHTML = [...used].map(k => `<span><i style="background:${D.CATS[k].col}"></i>${D.CATS[k].label}</span>`).join("") +
    `<span><i style="background:#4a4468"></i>o que passou</span>`;
}
const floaters = [];
function drawFloaters(dt) {
  if (!epiFloat) return;
  if (Math.random() < dt * 1.2 && G && G.life.length) {
    const [, cat, hit] = G.life[Math.random() * G.life.length | 0];
    if (hit) floaters.push({x: Math.random() * W, y: H + 6, cat, l: 0, ph: Math.random() * 6});
  }
  for (let k = floaters.length - 1; k >= 0; k--) {
    const f = floaters[k]; f.l += dt; f.y -= 9 * dt; f.x += Math.sin(f.l + f.ph) * 0.1;
    const a = Math.min(1, f.l) * clamp((f.y - H * 0.1) / (H * 0.3)) * 0.45;
    if (f.y < H * 0.45) { cx.globalAlpha = a; cx.fillStyle = D.CATS[f.cat].col; cx.fillRect(f.x | 0, f.y | 0, 1, 1); cx.globalAlpha = 1; }
    else R.iconC(cx, D.CATS[f.cat].icon, f.x | 0, f.y | 0, D.CATS[f.cat].col, a, false, 6);
    if (f.y < -4) floaters.splice(k, 1);
  }
}

// ---------- msc do menu: loop enqnt ta nas telas do menu ----------
const MENU_SCREENS = new Set(["menu", "options", "controls", "about", "modeScr"]);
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
let last = 0, np = 0, npT = 0;
const rootStyle = document.documentElement.style;
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  IN.poll(); wxTick(dt);
  if (scene) R.animate(cx, scene, t, dt, wxNow());
  if (P && (current === "hud" || current === "pause")) { updateSong(); P.lanes ? drawLanes() : drawStars(); }
  if (!(P && !P.lanes && (current === "hud" || current === "pause")) && ncv.dataset.on) { ox.clearRect(0, 0, NW, NH); delete ncv.dataset.on; }
  else if (P && !P.lanes) ncv.dataset.on = 1;
  drawFloaters(dt);
  if (current === "loading") drawBounce(t);
  if (current === "menu") drawLogo(t);
  // notinhas do fundo dos botoes: uma posicao so pra td botao, sempre andando
  np = (np + dt * 14) % 48; npT += dt;
  if (npT > 0.05) { npT = 0; rootStyle.setProperty("--np", Math.floor(np / 2) * 2 + "px"); }
  requestAnimationFrame(frame);
}
const bc = $("bounce").getContext("2d");
function drawBounce(t) {
  bc.clearRect(0, 0, 12, 12);
  const b = Math.abs(Math.sin(t / 260));
  R.icon(bc, "nota", 0, Math.round(1 - b * 2), "#ffcf6b");
}
addEventListener("pointermove", e => R.setPointer(e.clientX / innerWidth * 2 - 1));

// ---------- navegar nos menus c controle (direcional) ou setas ----------
function focusables() {
  return [...$(current).querySelectorAll("button:not([disabled]), a.px, a.ibtn, input")].filter(el => el.offsetParent !== null && !el.closest("[hidden]"));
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
  if (current === "controls") { $("ctTest").innerHTML = "você apertou: " + IN.glyph("pad", b); if (ctTab !== "pad") { ctTab = "pad"; renderControls(); } }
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
    const top = innerHeight - bandPx;
    if (e.clientY >= top) laneDown(clamp(Math.floor(((e.clientY - top) / LS - LPAD) / LGAP), 0, P.n - 1), "p" + e.pointerId);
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
  if (current === "controls") { $("ctTest").innerHTML = "você apertou: " + IN.glyph("kb", e.code); }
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
$("bAgain").addEventListener("click", () => { A.sfx("click"); A.stopBacking(); epiFloat = false; floaters.length = 0; P = null; goMenu(); renderDiff(); show("modeScr"); });
$("bMenu2").addEventListener("click", () => { A.stopBacking(); epiFloat = false; floaters.length = 0; P = null; goMenu(); });

// spotlight dos botoes: passa a posicao do mouse pro css
addEventListener("pointermove", e => {
  const b = e.target.closest && e.target.closest(".px, .ibtn");
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty("--mx", (e.clientX - r.left) + "px");
  b.style.setProperty("--my", (e.clientY - r.top) + "px");
});

// ---------- barra de scroll nossa ----------
// acha oq ta rolando na tela atual (painel ou a tela inteira) e desenha a barrinha do lado. da pra arrastar e clicar no trilho
const sbar = $("sbar"), sthumb = sbar.firstElementChild;
let sTarget = null, sDrag = null;
function scroller() {
  const scr = $(current); if (!scr) return null;
  for (const el of [scr, ...scr.querySelectorAll(".panel, .epiwrap")]) if (el.scrollHeight > el.clientHeight + 2 && getComputedStyle(el).overflowY !== "visible") return el;
  return null;
}
function paintBar() {
  sTarget = scroller();
  if (!sTarget) { sbar.style.display = "none"; return; }
  const r = sTarget.getBoundingClientRect(), H = Math.min(r.height, innerHeight - r.top) - 16;
  const th = Math.max(28, H * sTarget.clientHeight / sTarget.scrollHeight), max = sTarget.scrollHeight - sTarget.clientHeight;
  sbar.style.display = "block"; sbar.style.top = (r.top + 8) + "px"; sbar.style.height = H + "px";
  sbar.style.left = Math.min(innerWidth - 14, r.right - 16) + "px";
  sthumb.style.height = th + "px"; sthumb.style.top = ((H - th) * (max ? sTarget.scrollTop / max : 0)) + "px";
}
sthumb.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); sDrag = {y: e.clientY, top: sTarget ? sTarget.scrollTop : 0}; sbar.classList.add("drag"); sthumb.setPointerCapture(e.pointerId); });
sthumb.addEventListener("pointermove", e => {
  if (!sDrag || !sTarget) return;
  const H = sbar.clientHeight, th = sthumb.clientHeight, max = sTarget.scrollHeight - sTarget.clientHeight;
  sTarget.scrollTop = sDrag.top + (e.clientY - sDrag.y) * max / Math.max(1, H - th); paintBar();
});
sthumb.addEventListener("pointerup", () => { sDrag = null; sbar.classList.remove("drag"); });
sbar.addEventListener("pointerdown", e => { if (e.target !== sbar || !sTarget) return; const r = sthumb.getBoundingClientRect(); sTarget.scrollBy({top: (e.clientY < r.top ? -1 : 1) * sTarget.clientHeight * 0.8, behavior: "smooth"}); });
addEventListener("scroll", paintBar, true);
addEventListener("resize", paintBar);
setInterval(paintBar, 300);   // pega troca de tela e conteudo q cresceu (texto do final aparecendo)

// ---------- abertura e menu ----------
const VER = "v" + C.version + " · " + C.versionName;
$("sDev").textContent = C.devName + " apresenta";
$("ver").textContent = VER;
// ---------- logo do menu ----------
// fonte de bloco grossa feita na mao (traco de 2). parado, reto, mesma cor dos botoes. so passa um brilho de vez em qnd
const LOGO_F = {
  C: [".####.", "##..##", "##....", "##....", "##....", "##..##", ".####."],
  O: [".####.", "##..##", "##..##", "##..##", "##..##", "##..##", ".####."],
  M: ["##...##", "###.###", "##.#.##", "##.#.##", "##...##", "##...##", "##...##"],
  P: ["#####.", "##..##", "##..##", "#####.", "##....", "##....", "##...."],
  A: [".####.", "##..##", "##..##", "######", "##..##", "##..##", "##..##"],
  S: [".#####", "##....", "##....", ".####.", "....##", "....##", "#####."]
};
const LB = 4, LDEP = 4, LBOB = 0;   // tamanho do bloco, profundidade do 3d, (bob 0 = sem balanco)
const LWORD = "COMPASSO", lcvs = $("logo"), lgx = lcvs.getContext("2d");
const LXS = []; { let x = 1; for (const ch of LWORD) { LXS.push(x); x += (LOGO_F[ch][0].length + 1) * LB; } lcvs.width = x - LB + LDEP + 1; }
lcvs.height = 7 * LB + LDEP + LBOB * 2 + 2;
let logoT = 0;
function drawLogo(t) {
  if (t - logoT < 66) return; logoT = t;
  const c = lgx; c.clearRect(0, 0, lcvs.width, lcvs.height);
  // brilho: uma faixa diagonal q atravessa o titulo a cada 6s
  const sw = ((t / 1000) % 6) / 1.2 * lcvs.width - 20;
  [...LWORD].forEach((ch, i) => {
    const g = LOGO_F[ch], w = g[0].length, ox = LXS[i], oy = 1;
    const on = (x, y) => y >= 0 && y < 7 && g[y][x] === "#";
    // profundidade com as cores da borda dos botoes
    for (let d = LDEP; d >= 1; d--) {
      c.fillStyle = d === 1 ? "#5a4a96" : d === 2 ? "#3b2f6b" : "#1c1540";
      for (let y = 0; y < 7; y++) for (let x = 0; x < w; x++) if (on(x, y)) c.fillRect(ox + x * LB + d, oy + y * LB + d, LB, LB);
    }
    for (let y = 0; y < 7; y++) for (let x = 0; x < w; x++) if (on(x, y)) {
      const X = ox + x * LB, Y = oy + y * LB, k = X + Y * 0.6 - sw;
      c.fillStyle = k > 0 && k < 10 ? "#fffbea" : "#f4ecd8"; c.fillRect(X, Y, LB, LB);
      if (!on(x, y - 1)) { c.fillStyle = "#fffbea"; c.fillRect(X, Y, LB, 1); }
      if (!on(x, y + 1)) { c.fillStyle = "#cbbd9c"; c.fillRect(X, Y + LB - 1, LB, 1); }
    }
  });
}

$("sn1").src = R.iconURL("nota", "#ffcf6b", 2);  // notinha pixelada do lado do subtitulo
$("iOpt").src = R.iconURL("engrenagem", null, 4); $("iAbout").src = R.iconURL("ajuda", null, 4);
$("iSupport").src = R.iconURL("cifrao", null, 4); $("iBug").src = R.iconURL("inseto", null, 4);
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

// escolha do modo. constelacao eh coisa de pc (teclado)
const hasMouse = matchMedia("(pointer: fine)").matches;
if (!hasMouse) { $("mStars").disabled = true; $("mStarsNote").textContent = "Precisa de teclado. Só no PC."; }
$("mCordas").addEventListener("click", () => { A.sfx("choose"); saveGame(null); G = null; startLoading("cordas"); });
$("mStars").addEventListener("click", () => { A.sfx("choose"); saveGame(null); G = null; startLoading("constelacao"); });
[$("mCordas"), $("mStars")].forEach(b => b.addEventListener("mouseenter", () => A.sfx("hover")));
$("bContinue").addEventListener("click", () => {
  A.sfx("click"); const g = loadGame(); if (!g) return;
  g.mode = g.mode === "trilhas" ? "cordas" : g.mode === "toque" ? "constelacao" : g.mode;
  g.stats.dinheiro = g.stats.dinheiro || 0;
  G = g; startLoading(G.mode, true);
});
$("bContinue").addEventListener("mouseenter", () => A.sfx("hover"));
function linkBtn(id, url, label) {
  const a = $(id);
  if (url) a.href = url;
  else a.addEventListener("click", e => { e.preventDefault(); A.sfx("click"); $("menuMsg").textContent = label + ": link em breve!"; });
  a.addEventListener("mouseenter", () => A.sfx("hover"));
}
linkBtn("bSupport", C.supportUrl, "Apoie o projeto"); linkBtn("bBug", C.bugUrl, "Relatar bug");

// ---------- opcoes ----------
const SCALES = ["GRANDE", "MÉDIO", "PEQUENO"], PADS = ["AUTOMÁTICO", "XBOX", "PLAYSTATION"];
function renderDiff() {
  const d = DIFFS[OPT.diff];
  ["tDiff", "tDiff2"].forEach(id => { $(id).textContent = d.name; });
  ["dDesc", "dDesc2"].forEach(id => { $(id).textContent = d.desc; });
}
function cycleDiff() { OPT.diff = (OPT.diff + 1) % DIFFS.length; IN.setHard(OPT.diff >= 2); A.sfx("click"); saveOpt(); renderDiff(); }
// liga/desliga generico (SIM/NAO)
function toggle(id, key, after) {
  const el = $(id), paint = () => { el.textContent = OPT[key] ? "SIM" : "NÃO"; el.setAttribute("aria-pressed", !!OPT[key]); };
  paint();
  el.onclick = () => { OPT[key] = OPT[key] ? 0 : 1; A.sfx("click"); saveOpt(); paint(); after && after(); };
}
toggle("tWx", "wx"); toggle("tTxt", "txt"); toggle("tGuide", "guide");
const NSIZES = ["PEQUENO", "MÉDIO", "GRANDE"];
$("tNote").textContent = NSIZES[OPT.nsize ?? 1];
$("tNote").onclick = () => { OPT.nsize = ((OPT.nsize ?? 1) + 1) % 3; $("tNote").textContent = NSIZES[OPT.nsize]; A.sfx("click"); saveOpt(); layout(true); }; toggle("tRum", "rum"); toggle("tCam", "cam", () => R.setCamera(OPT.cam));
$("vMus").value = OPT.mus; $("vSfx").value = OPT.sfx; $("tScale").textContent = SCALES[OPT.scale]; renderDiff();
$("vMus").oninput = e => { OPT.mus = +e.target.value; A.setVol(OPT.mus / 100, OPT.sfx / 100); saveOpt(); };
$("vSfx").oninput = e => { OPT.sfx = +e.target.value; A.setVol(OPT.mus / 100, OPT.sfx / 100); A.sfx("hover"); saveOpt(); };
$("tScale").onclick = () => { OPT.scale = (OPT.scale + 1) % 3; $("tScale").textContent = SCALES[OPT.scale]; A.sfx("click"); saveOpt(); layout(true); };
$("tDiff").onclick = cycleDiff; $("tDiff2").onclick = cycleDiff;
$("tFull").onclick = async () => { A.sfx("click"); try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen(); } catch (e) {} };
document.addEventListener("fullscreenchange", () => { const on = !!document.fullscreenElement; $("tFull").setAttribute("aria-pressed", on); $("tFull").textContent = on ? "SIM" : "NÃO"; });
$("bControls").addEventListener("click", () => { A.sfx("click"); ctTab = IN.connected ? "pad" : "kb"; renderControls(); show("controls"); });
$("tPad").onclick = () => { OPT.pad = (OPT.pad + 1) % 3; IN.setPref(OPT.pad); A.sfx("click"); saveOpt(); renderControls(); };

// tela de controles: aba de teclado e aba de controle
let ctTab = "kb";
$("tabKb").onclick = () => { ctTab = "kb"; A.sfx("click"); renderControls(); };
$("tabPad").onclick = () => { ctTab = "pad"; A.sfx("click"); renderControls(); };
function renderControls() {
  const pad = ctTab === "pad", gl = (k, v) => IN.glyph(k, v);
  $("tabKb").classList.toggle("on", !pad); $("tabPad").classList.toggle("on", pad);
  $("ctPadOpts").hidden = !pad;
  $("tPad").textContent = PADS[OPT.pad];
  $("ctStatus").innerHTML = IN.connected ? `Controle conectado: <b>${IN.padType() === "ps" ? "PlayStation" : "Xbox"}</b>` : "Nenhum controle conectado. Conecte e aperte qualquer botão.";
  const row = (name, keys) => `<div class="ctl"><span>${name}</span><span class="k">${keys}</span></div>`;
  let h = "";
  if (pad) {
    // no controle muda pela dificuldade: facil so gatilho, dificil gatilho + botao
    const was = DIFFS[OPT.diff] && OPT.diff >= 2;
    IN.setHard(false); h += row("Cordas · Calmo e Ritmado", IN.PAD[4].map(b => gl("pad", b)).join(""));
    IN.setHard(true); h += row("Cordas · Intenso e Fortíssimo", IN.PAD[8].map(b => gl("pad", b)).join(""));
    IN.setHard(was);
  } else for (const n of [2, 4, 6, 8]) h += row(`Cordas · ${n} cordas`, IN.KEYS[n].map(k => gl("kb", k)).join(""));
  h += row("Constelação", pad ? gl("pad", 0) : gl("kb", "Space") + " <small>(segure nas notas longas)</small>");
  h += row("Pausar", pad ? gl("pad", 9) : gl("kb", "Escape"));
  h += row("Navegar nos menus", pad ? gl("pad", 12) + gl("pad", 13) + gl("pad", 0) + gl("pad", 1) : gl("kb", "↑") + gl("kb", "↓") + gl("kb", "Enter") + gl("kb", "Escape"));
  $("ctList").innerHTML = h;
}
function renderPadStatus() {
  $("lpad").innerHTML = IN.connected ? `controle conectado: ${IN.padType() === "ps" ? "PlayStation" : "Xbox"}` : "nenhum controle conectado";
}

// ---------- carregando ----------
const MSGS = ["Afinando as memórias...", "Ensinando o bebê a respirar...", "Escrevendo a primeira nota...", "Separando as lembranças boas das difíceis...",
  "Guardando um lugar para quem vai chegar...", "Lembrando de ligar para a mãe...", "Contando os anos que ainda não vieram...", "Pendurando estrelas no céu da infância...",
  "Esticando as cordas do violão...", "Escondendo um filhote no portão...", "Chamando a chuva, só por garantia...", "Enchendo os balões...", "Acendendo a lareira da casinha..."];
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
window.__compasso = {get G() { return G; }, get P() { return P; }, parseSong, get scene() { return scene; }, WX, startChapter, runChoices, epilogue, finishSong: () => finishSong()};
}
