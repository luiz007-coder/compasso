{
const $ = id => document.getElementById(id);
const C = window.CONFIG, D = window.DATA, A = window.AUD, R = window.ART, IN = window.INPUT, T = I18N.t, tr = I18N.tr;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

const OPT = {mus: 70, sfx: 80, scale: 1, diff: 1, pad: 0, wx: 1, txt: 1, rum: 1, cam: 1, guide: 1, nsize: 1, lat: 0, lang: null};
try { Object.assign(OPT, JSON.parse(localStorage.getItem("compasso_opts") || "{}")); } catch (e) {}
if (!OPT.lang) OPT.lang = /^pt/i.test(navigator.language || "pt") ? "pt" : "en";
I18N.lang = OPT.lang;
if (OPT.diff == null || OPT.diff > 3) OPT.diff = 1;
IN.setHard(OPT.diff >= 2);
const saveOpt = () => { try { localStorage.setItem("compasso_opts", JSON.stringify(OPT)); } catch (e) {} };
const loadGame = () => { try { return JSON.parse(localStorage.getItem("compasso_save") || "null"); } catch (e) { return null; } };
const saveGame = g => { try { g ? localStorage.setItem("compasso_save", JSON.stringify(g)) : localStorage.removeItem("compasso_save"); } catch (e) {} };
IN.setPref(OPT.pad); R.setCamera(OPT.cam);

const DIFFS = [
  {win: [0.09, 0.17, 0.25], speed: 1.3, base: 1, cap: 2, gap: 0.38, bpm: 84, drain: 0.08},
  {win: [0.06, 0.12, 0.18], speed: 1, base: 2, cap: 4, gap: 0.27, bpm: 96, drain: 0.11},
  {win: [0.045, 0.09, 0.14], speed: 0.85, base: 3, cap: 6, gap: 0.2, bpm: 108, drain: 0.13},
  {win: [0.035, 0.07, 0.11], speed: 0.72, base: 4, cap: 8, gap: 0.15, bpm: 120, drain: 0.15}
];
const dName = i => T("diffs")[i][0], dDesc = i => T("diffs")[i][1];
const SEASON_COL = ["#ff8fb1", "#ffcf6b", "#e07a3a", "#c8d4ff"];
const fmt = v => Math.round(v).toLocaleString(I18N.lang === "en" ? "en-US" : "pt-BR");

const SCREENS = ["splash", "menu", "modeScr", "freeScr", "options", "calib", "news", "controls", "about", "loading", "nameScr", "card", "hud", "pause", "results", "choice", "epi"];
let current = "splash", optReturn = "menu";
const BACK = {modeScr: "menu", freeScr: "menu", about: "menu", news: "menu", options: () => optReturn, controls: "options", calib: "options"};
function show(name) {
  if (current === "calib" && name !== "calib") calReset();
  SCREENS.forEach(s => $(s).classList.toggle("off", s !== name));
  current = name;
  layout();
  if (IN.device === "pad") setTimeout(focusFirst, 50);
}

const cv = $("scene"), cx = cv.getContext("2d"), lcv = $("lanes"), lx = lcv.getContext("2d");
const ncv = $("notes"), ox = ncv.getContext("2d");
let NW = 320, NH = 180;
let W = 320, H = 180, sceneKey = "menu", who = null, scene = null;
let LW = 0, LH = 0, LS = 3, bandPx = 0, layoutKey = "";
const LGAP = 18, LPAD = 6;
function layout(force) {
  const on = !!(P && P.lanes && ["hud", "pause", "results"].includes(current));
  if (on) {
    LH = P.n * LGAP + LPAD * 2;
    const dpr = devicePixelRatio || 1, want = innerHeight >= 1100 && LH * 3 < innerHeight * 0.4 ? 3 : 2;
    LS = Math.max(1, Math.round(want * dpr)) / dpr;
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
  const scD = Math.max(2, Math.round(Math.min(innerWidth, h * 1.6) * dpr / (base * 80))), sc = scD / dpr;
  W = Math.ceil(innerWidth / sc); H = Math.ceil(h / sc);
  cv.width = W; cv.height = H; cv.style.width = W * sc + "px"; cv.style.height = H * sc + "px"; cx.imageSmoothingEnabled = false;
  const nk = OPT.nsize ?? 1, nD = Math.max(nk + 1, Math.round(scD * [0.35, 0.5, 0.75][nk])), ns = nD / dpr;
  NW = Math.ceil(innerWidth / ns); NH = Math.ceil(h / ns);
  ncv.width = NW; ncv.height = NH; ncv.style.width = NW * ns + "px"; ncv.style.height = NH * ns + "px"; ox.imageSmoothingEnabled = false;
  const old = scene;
  scene = R.build(sceneKey, W, H, who);
  if (old && old.kind === scene.kind) scene.st = old.st;
}
function setScene(key, w) { sceneKey = key; who = w; scene = null; rebuild(); }
addEventListener("resize", () => layout(true));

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
  let beat = 4;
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
  return {bpm: S.bpm, style: S.style, vel: S.vel || 1, lead: S.lead, play: S.play || "piano", mood: S.mood, chords, notes, harm: notes};
}

let G = null;
function newGame(name, mode) {
  return {name, mode, chapter: 0, birthYear: new Date().getFullYear(), birthSeason: Math.random() * 4 | 0, songKeys: [], stats: {amor: 0, amizade: 0, familia: 0, ambicao: 0, sonhos: 0, coragem: 0, arrependimento: 0, saude: 0, bondade: 0, alegria: 0, dinheiro: 0},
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
function bandHTML(L) {
  const one = (icon, name, extra) => `<span class="ii" title="${name}"><img src="${R.iconURL(icon)}" alt="${name}">${extra ? "(" + name + ")" : ""}</span>`;
  return one("piano", T("you")) + L.map(k => { const I = D.INSTRUMENTS[k]; return one(I.icon, tr(I.name) + " · " + tr(I.who), I.nonInst && tr(I.name)); }).join("");
}

function pickCat(weights) {
  const ent = Object.entries(weights), tot = ent.reduce((a, [, w]) => a + w, 0);
  let r = Math.random() * tot;
  for (const [k, w] of ent) { r -= w; if (r <= 0) return k; }
  return ent[0][0];
}
function makeNotes(i, song, nLanes, lanes) {
  const ch = D.CHAPTERS[i], f = G.flags;
  const ok = c => !((c === "pet" && !f.pet) || (c === "amizade" && !f.friend && i > 1) || (c === "amor" && !f.partner && i !== 1) || (c === "filho" && !f.child));
  const weights = {}; for (const [c, w] of Object.entries(ch.weights)) if (ok(c)) weights[c] = w;
  return layNotes(song, {weights, holdMin: ch.holdMin, nLanes, lanes, off: 0, pos: {x: 0.5, y: 0.36, ang: -0.6, freeAt: -1, lastT: -9}});
}
function layNotes(song, o) {
  const spb = 60 / song.bpm, minGap = o.lanes ? DIFFS[OPT.diff].gap : Math.max(0.3, DIFFS[OPT.diff].gap * 1.2), weights = o.weights, nLanes = o.nLanes;
  const rel = {}; ["familia", "amor", "amizade", "filho", "pet", "memoria"].forEach(c => { if (weights[c]) rel[c] = weights[c]; });
  const pitches = [...new Set(song.notes.map(n => n.midi))].sort((a, b) => b - a);
  const out = [], ps = o.pos;
  for (const n of song.notes) {
    const t = o.off + n.beat * spb;
    if (t < ps.freeAt - 0.01 || t - ps.lastT < minGap) continue;
    const hold = n.dur >= o.holdMin, end = t + n.dur * spb * (hold ? 0.8 : 1);
    ps.freeAt = hold ? end + 0.05 : t + 0.01; ps.lastT = t;
    for (let tries = 0; tries < 20; tries++) {
      const gap = out.length ? t - out[out.length - 1].t : 1;
      const dist = Math.max(0.17, Math.min(0.3, gap * 0.32));
      ps.ang += (Math.random() - 0.5) * (tries ? 3 : 1.4);
      const nx = clamp(ps.x + Math.cos(ps.ang) * dist * 0.75, 0.1, 0.9), ny = clamp(ps.y + Math.sin(ps.ang) * dist, 0.18, 0.62);
      const recent = (o.recent || out).slice(-8);
      const clash = recent.some(q => Math.hypot((q.x - nx) * 1.6, q.y - ny) < 0.22);
      if (!clash || tries === 19) { ps.x = nx; ps.y = ny; break; }
    }
    const lane = Math.min(nLanes - 1, Math.floor(pitches.indexOf(n.midi) / pitches.length * nLanes));
    const cat = hold && Object.keys(rel).length ? pickCat(rel) : pickCat(weights);
    const nn = {t, midi: n.midi, dur: n.dur * spb, hold, end, cat, x: ps.x, y: ps.y, lane, st: 0, res: null, tj: 0, v: null, by: null, ap: o.ap, tr: o.tr};
    out.push(nn); if (o.recent) o.recent.push(nn);
  }
  return out;
}

const WX = {mood: 0.35, flash: 0, jt: 9};
function wxTick(dt) {
  const playing = P && current === "hud";
  if (!playing) WX.mood += (0.35 - WX.mood) * Math.min(1, dt * 0.5);
  else WX.mood += (0.3 - WX.mood) * dt * 0.02;
  WX.flash = Math.max(0, WX.flash - dt * 2.5); WX.jt += dt;
  if (playing && scene && scene.stormy && Math.random() < dt * 0.25) { WX.flash = 1; setTimeout(() => A.sfx("thunder"), 200 + Math.random() * 500); rumble(400, 0.5, 0.3); }
  A.ready && A.setTone(playing && OPT.wx ? clamp(0.6 + WX.mood * 0.6, 0.15, 1) : 1);
}
let SEASON = null;
function seasonAt(prog) {
  const v = (G ? G.birthSeason || 0 : 0) + clamp(prog) * 4, i = Math.floor(v) % 4, f = clamp(((v % 1) - 0.82) / 0.18), w = [0, 0, 0, 0];
  w[i] += 1 - f; w[(i + 1) % 4] += f;
  return {w, i: f > 0.5 ? (i + 1) % 4 : i};
}
const wxNow = () => {
  const jump = WX.jt < 0.3 ? WX.jt / 0.3 : 0;
  if (P && P.free) return {lvl: P.free.lvl, breath: P.free.breath, dead: P.free.dead, jump, flash: WX.flash * 0.5};
  return {mood: OPT.wx ? WX.mood : 0.35, flash: WX.flash, jump, season: SEASON && SEASON.w};
};
const MILESTONES = [10, 25, 50, 100];
function rumble(ms, strong, weak) {
  if (!OPT.rum || IN.device !== "pad") return;
  try { for (const gp of navigator.getGamepads()) if (gp && gp.vibrationActuator) gp.vibrationActuator.playEffect("dual-rumble", {duration: ms, strongMagnitude: strong, weakMagnitude: weak}); } catch (e) {}
}

let P = null, pendingSong = null;
const JUDGE = {perfect: {pts: 1, txt: "perfect", col: "#ffcf6b"}, good: {pts: 0.8, txt: "good", col: "#7ad8ff"},
  ok: {pts: 0.5, txt: "okj", col: "#b49cff"}, miss: {pts: 0, txt: "miss", col: "#8a85a0"}};
let pendingFree = null;
function startChapter(i) {
  pendingFree = null;
  G.chapter = i; G.songKeys = G.songKeys || []; saveGame(G);
  const ch = D.CHAPTERS[i];
  if (i === 4 && !G.deathAge) G.deathAge = computeDeath();
  const key = G.songKeys[i] && D.SONGS[G.songKeys[i]] ? G.songKeys[i] : D.pickSong(i, G);
  G.songKeys[i] = key; saveGame(G);
  const song = parseSong(key);
  G.moods[i] = song.mood; pendingSong = song;
  P = null; WX.mood = 0.35;
  SEASON = seasonAt(0);
  setScene(ch.scene, whoFor(i)); cv.style.filter = "";
  const endAge = i === 4 ? G.deathAge : ch.ages[1], L = layersNow();
  $("cAge").textContent = T("chapAges", ch.roman, ch.ages[0], endAge) + " · " + (G.birthYear + ch.ages[0]) + "–" + (G.birthYear + endAge);
  $("cName").textContent = tr(ch.name);
  $("cLine").textContent = tr(ch.line);
  $("cTip").textContent = (G.mode === "cordas" ? T("tipCordas", laneCount(L)) : T("tipStars")) + tr(ch.tip);
  setCardHint();
  stopMenuMusic(); A.stopBacking();
  $("hBand").innerHTML = bandHTML(L);
  show("card");
}
function setCardHint() { $("cHint").innerHTML = IN.device === "pad" ? T("startPad", IN.glyph("pad", 0)) : T("startKb"); }
function beginSong() {
  if (current !== "card") return;
  if (pendingFree) return beginFree();
  const i = G.chapter, ch = D.CHAPTERS[i], song = pendingSong, d = DIFFS[OPT.diff];
  A.init();
  const lanes = G.mode === "cordas", layers = layersNow(), n = laneCount(layers);
  const laneKeys = ["voce", ...layers].slice(0, n);
  while (laneKeys.length < n) laneKeys.push("batida" + laneKeys.length);
  const notes = makeNotes(i, song, n, lanes), spb = 60 / song.bpm, t0 = A.now() + 0.25;
  P = {i, ch, song, notes, t0, spb, lanes, laneKeys, n, approach: ch.approach * d.speed, travel: ch.lane * d.speed * 0.8, win: d.win,
    counts: {perfect: 0, good: 0, ok: 0, miss: 0}, pts: 0, judged: 0, combo: 0, maxCombo: 0, paused: false, done: false,
    endT: song.chords.length * 4 * spb, amp: laneKeys.map(() => 0), press: laneKeys.map(() => 0), sparks: [],
    snap: {life: G.life.length, cats: JSON.parse(JSON.stringify(G.cats))}};
  A.playBacking(song, t0, new Set(layers));
  $("hChap").textContent = tr(ch.name); $("hAcc").textContent = "100%"; $("hCombo").textContent = ""; $("hProg").style.width = "0";
  $("hProg").parentElement.classList.remove("breath"); $("hProg").style.background = "";
  if (lanes) buildLaneUI();
  show("hud");
}
const songTime = () => A.now() - P.t0 - (OPT.lat || 0) / 1000;

const lgeo = () => ({hitX: Math.ceil(70 / LS) + 10,
  ly: k => LPAD + k * LGAP + LGAP / 2});
const LANE_EXTRA = ["#9b93b8", "#7a8ab8", "#8ab8a8", "#b8a88a", "#a88ab8", "#8aa8b8"];
function laneInfo(k) {
  const key = P.laneKeys[k];
  if (key === "voce") return {name: T("you"), col: "#f4ecd8", icon: "piano"};
  if (key.startsWith("batida")) return {name: T("drums"), col: LANE_EXTRA[k % LANE_EXTRA.length], icon: "bateria"};
  const I = D.INSTRUMENTS[key]; return {name: tr(I.name), col: I.col, icon: I.icon};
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
    if (!P.free && (lvl >= 0 || (P.combo > 100 && P.combo % 50 === 0))) {
      const kind = R.event(scene, lvl >= 0 ? lvl : 3);
      A.sfx("milestone");
      if (kind) toast("×" + P.combo + " · " + T("ev")[kind], "#ffcf6b");
    }
  }
  if (OPT.txt) popAt(n, T(J.txt), J.col, res === "miss");
  if (P.free) return freeJudge(n, res);
  const c = G.cats[n.cat] || (G.cats[n.cat] = {hit: 0, tot: 0});
  c.tot++; if (res !== "miss") c.hit++;
  G.life.push([P.i, n.cat, res === "miss" ? 0 : 1, n.midi]);
  const acc = P.pts / P.judged;
  $("hAcc").textContent = Math.round(acc * 100) + "%";
  $("hCombo").textContent = P.combo >= 5 ? "×" + P.combo : "";
  cv.style.filter = "saturate(" + (0.4 + 0.6 * acc).toFixed(2) + ")";
}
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
function hitNext(src) {
  if (!P || P.paused || P.done || P.lanes) return;
  const n = closestNote(-1);
  if (n) hitNote(n, Math.abs(songTime() - n.t), src);
}
function closestNote(lane) {
  const t = songTime(), wOk = P.win[2] + 0.03;
  let best = null, bd = 9;
  for (const n of P.notes) {
    if (n.st !== 0 || (lane >= 0 && n.lane !== lane)) continue;
    if (n.t - t > wOk) break;
    const dt = Math.abs(t - n.t);
    if (dt <= wOk && dt < bd) { best = n; bd = dt; }
  }
  return best;
}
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
  if (P.free) return freeUpdate(t);
  const ch = P.ch, endAge = P.i === 4 ? G.deathAge : ch.ages[1], prog = clamp(t / P.endT), age = Math.floor(ch.ages[0] + (endAge - ch.ages[0]) * prog);
  SEASON = seasonAt(prog);
  if (age !== P.lastAge || SEASON.i !== P.lastSeason) {
    P.lastAge = age; P.lastSeason = SEASON.i;
    $("hAge").textContent = T("years", age) + " · " + (G.birthYear + age);
    const sn = $("hSeason"); sn.textContent = T("seasons")[SEASON.i]; sn.style.color = SEASON_COL[SEASON.i];
  }
  $("hProg").style.width = (prog * 100).toFixed(1) + "%";
  if (t > P.endT + 0.5) finishSong();
}
function drawLanes() {
  const t = songTime(), g = lgeo(), fade = P.ch.fade, c = lx, spd = n => (LW - g.hitX) / (n.tr || P.travel);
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
    if (P.notes[k].lane >= P.n) continue;
    const n = P.notes[k], ly = Math.round(g.ly(n.lane)), cat = D.CATS[n.cat], col = laneInfo(n.lane).col;
    const speed = spd(n);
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
function drawStars() {
  const t = songTime(), fade = P.ch.fade;
  ox.clearRect(0, 0, NW, NH);
  let next = null;
  for (let k = P.notes.length - 1; k >= 0; k--) {
    const n = P.notes[k];
    const ap = n.ap || P.approach, vis = n.st === 0 && t >= n.t - ap, fading = n.st === 2 && t - n.tj < 0.35;
    if (!vis && n.st !== 1 && !fading) continue;
    const X = Math.round(n.x * NW), Y = Math.round(n.y * NH), cat = D.CATS[n.cat];
    if (fading) {
      const a = 1 - (t - n.tj) / 0.35;
      if (n.res === "miss") R.iconC(ox, cat.icon, X, Y + Math.round((1 - a) * 6), cat.col, a * 0.8, true);
      else R.ring(ox, X, Y, 9 + Math.round((1 - a) * 7), cat.col, a);
      continue;
    }
    if (n.st === 0) next = n;
    const pre = Math.max(0, n.t - t), appear = Math.min(1, (t - (n.t - ap)) / 0.2);
    const alpha = appear * (n.st === 1 ? 1 : fade);
    R.disc(ox, X, Y, 9, "#07051a", 0.6 * alpha);
    if (n.hold) R.ring(ox, X, Y, 10, cat.col, alpha * 0.9);
    if (n.st === 1) {
      R.arc(ox, X, Y, 12, Math.min(1, (t - n.t) / (n.end - n.t)), cat.col);
      R.iconC(ox, cat.icon, X, Y - (Math.sin(t * 20) > 0 ? 1 : 0), cat.col, 1);
    } else {
      R.ring(ox, X, Y, 9 + Math.round(pre / ap * 18), cat.col, alpha * (fade < 1 ? 0.6 : 1), pre < 0.12 ? 2 : 1);
      R.iconC(ox, cat.icon, X, Y, cat.col, alpha);
    }
  }
  if (OPT.guide) {
    let cur = null, nxt = null;
    for (const n of P.notes) {
      if (n.st === 1) { cur = n; continue; }
      if (n.st !== 0) continue;
      if (!cur && t >= n.t - (n.ap || P.approach)) { cur = n; continue; }
      nxt = n; break;
    }
    if (nxt && nxt.t - t < P.approach * 2.5) {
      const x1 = Math.round(nxt.x * NW), y1 = Math.round(nxt.y * NH), col = D.CATS[nxt.cat].col;
      const nap = nxt.ap || P.approach, near = clamp(1 - (nxt.t - t - nap) / (nap * 1.5)), shown = t >= nxt.t - nap;
      ox.fillStyle = col;
      if (OPT.guide === 2 && cur) {
        const x0 = Math.round(cur.x * NW), y0 = Math.round(cur.y * NH), len = Math.hypot(x1 - x0, y1 - y0), off = (t * 14) % 5;
        ox.globalAlpha = 0.4 + 0.45 * near;
        for (let s = 11 + off; s < len - 11; s += 5) ox.fillRect(Math.round(x0 + (x1 - x0) * s / len), Math.round(y0 + (y1 - y0) * s / len), 2, 2);
      } else if (OPT.guide === 1 && !shown) {
        const g = 7 + Math.round((1 - near) * 4) + (Math.sin(t * 8) > 0 ? 1 : 0);
        ox.globalAlpha = 0.45 + 0.45 * near;
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          ox.fillRect(x1 + dx * g - (dx > 0 ? 2 : 0), y1 + dy * g, 3, 1);
          ox.fillRect(x1 + dx * g, y1 + dy * g - (dy > 0 ? 2 : 0), 1, 3);
        }
      }
      ox.globalAlpha = 1;
    }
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
  $("rTitle").textContent = tr(P.ch.name); $("rRec").hidden = true;
  $("bNext").textContent = T("cont"); $("bFreeMenu").hidden = true;
  $("rScore").textContent = Math.round(acc * 100) + "%";
  $("rGrid").innerHTML = gridHTML(c);
  const per = {};
  P.notes.forEach(n => { const o = per[n.cat] || (per[n.cat] = [0, 0]); o[1]++; if (n.res !== "miss") o[0]++; });
  $("rCats").innerHTML = Object.entries(per).map(([k, [h, t]]) => `<span style="color:${D.CATS[k].col}" title="${tr(D.CATS[k].label)}"><img src="${R.iconURL(D.CATS[k].icon, D.CATS[k].col, 2)}" alt="${tr(D.CATS[k].label)}">${h}/${t}</span>`).join("") +
    `<span class="seq">${T("maxSeq", P.maxCombo)}</span>`;
  setTimeout(() => show("results"), 400);
}

function gridHTML(c) {
  return [["perfect", c.perfect, "#ffcf6b"], ["good", c.good, "#7ad8ff"], ["okj", c.ok, "#b49cff"], ["miss", c.miss, "#8a85a0"]]
    .map(([l, v, col]) => `<div style="color:${col}"><b>${v}</b>${T(l)}</div>`).join("");
}

const BARS = [
  ["flor", 0, "#ffcf6b", s => 50 + 7 * (s.alegria + s.sonhos + s.coragem * 0.5 - s.arrependimento * 1.5)],
  ["maca", 1, "#7ee081", s => 55 + 9 * s.saude + (ratio("saude", 0.6) - 0.6) * 40],
  ["amigos", 2, "#ff6b9a", s => 40 + 6 * (s.amor + s.amizade + s.familia + s.bondade * 0.5)],
  ["moeda", 3, "#e8c34a", s => 40 + 10 * (s.dinheiro + s.ambicao * 0.6)]
];
let lastBars = null;
function renderBars() {
  const vals = BARS.map(b => Math.round(clamp(b[3](G.stats), 3, 100)));
  $("chStats").innerHTML = BARS.map(([ic, name, col], k) => {
    const dir = lastBars ? Math.sign(vals[k] - lastBars[k]) : 0;
    return `<div class="lb${dir > 0 ? " up" : dir < 0 ? " down" : ""}"><span><img src="${R.iconURL(ic)}" alt="">${T("bars")[name]}</span><div class="bar2"><i style="width:${(lastBars || vals)[k]}%;background:${col}"></i></div></div>`;
  }).join("");
  requestAnimationFrame(() => [...$("chStats").querySelectorAll(".bar2 i")].forEach((el, k) => { el.style.width = vals[k] + "%"; }));
  lastBars = vals;
}

let choiceQueue = [], typing = null, qTimer = null, qTick = null;
function runChoices(i) { P = null; choiceQueue = D.pickChoices(i, G); lastBars = null; nextChoice(); }
function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function stopTimer() { clearTimeout(qTimer); clearInterval(qTick); qTimer = qTick = null; $("chTimer").hidden = true; }
function nextChoice() {
  stopTimer();
  let c;
  while ((c = choiceQueue.shift()) && c.when && !c.when(G)) {}
  if (!c) { saveGame(G); G.chapter < 4 ? startChapter(G.chapter + 1) : epilogue(); return; }
  show("choice"); renderBars();
  $("chBand").innerHTML = `<span>${T("inYourLife")}</span>` + bandHTML(layersNow());
  const age = c.last ? G.deathAge : c.age;
  $("chAge").textContent = T("atAge", age, G.birthYear + age);
  $("chFx").innerHTML = ""; $("chText").classList.remove("res", "bad");
  const box = $("chOpts"); box.innerHTML = "";
  typeText($("chText"), tr(c.text), () => {
    const opts = c.event ? [{t: T("moveOn")}] : c.options;
    opts.forEach((o, k) => {
      const lock = o.need && Object.entries(o.need).some(([st, v]) => (G.stats[st] || 0) < v);
      const b = el("button", "px" + (lock ? " locked" : ""), (c.event ? "" : (k + 1) + ". ") + tr(o.t));
      if (lock) { b.setAttribute("aria-disabled", "true"); b.appendChild(el("span", "why", T("needMore", Object.keys(o.need).map(st => T("stat")[st]).join(", ")))); }
      b.addEventListener("mouseenter", () => A.sfx("hover"));
      b.addEventListener("click", () => { if (lock) { A.sfx("miss"); return; } pick(c, o); });
      box.appendChild(b);
    });
    if (c.quick) startTimer(c);
    if (IN.device === "pad") focusFirst();
  });
}
function startTimer(c) {
  const bar = $("chTimer"), fill = bar.firstElementChild, ms = c.quick * 1000;
  bar.hidden = false; fill.style.transition = "none"; fill.style.width = "100%";
  requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.transition = `width ${ms}ms linear`; fill.style.width = "0%"; }));
  qTick = setInterval(() => A.sfx("hover"), 1000);
  qTimer = setTimeout(() => { stopTimer(); if (current === "choice") resolve(c, c.late, {}, true); }, ms);
}
function pick(c, o) {
  stopTimer();
  A.sfx("choose");
  let src = c.event ? c : o;
  if (o.roll) { const r = Math.random(); let acc = 0; src = o.roll.find(x => (acc += x.p) >= r) || o.roll[o.roll.length - 1]; }
  resolve(c, src, o, !!o.roll);
}
function resolve(c, src, o, suspense) {
  $("chOpts").innerHTML = "";
  if (c.event && c.apply) c.apply(G);
  const fx = src.fx || {};
  for (const [k, v] of Object.entries(fx)) G.stats[k] = (G.stats[k] || 0) + v;
  Object.assign(G.flags, o.flags || {}, src !== o ? src.flags || {} : {});
  if (src.log) G.logs.push({after: c.after, text: src.log});
  const inst = src.inst || o.inst, lost = src.lost || o.lost;
  const chips = () => {
    const row = $("chFx"); row.innerHTML = "";
    let d = 0;
    const add = (cls, txt) => { const s2 = el("span", cls, txt); s2.style.animationDelay = (d++ * 0.08) + "s"; row.appendChild(s2); };
    Object.entries(fx).filter(([, v]) => v).forEach(([k, v]) => add(v > 0 ? (k === "arrependimento" ? "dn" : "up") : (k === "arrependimento" ? "up" : "dn"), (v > 0 ? "+" : "") + v + " " + T("stat")[k]));
    if (inst) add("in", "♪ " + tr(D.INSTRUMENTS[inst].name));
    if (lost) add("out", "♪ " + tr(D.INSTRUMENTS[lost].name) + " ✕");
    if (inst) toast(T("instIn", tr(D.INSTRUMENTS[inst].name).toUpperCase()), "#ffcf6b");
    if (lost) toast(T("instOut", tr(D.INSTRUMENTS[lost].name).toUpperCase()), "#9b93b8");
    renderBars();
  };
  if (src.res) {
    const txt = $("chText");
    const reveal = () => {
      txt.classList.add("res"); txt.classList.toggle("bad", suspense && !src.good);
      typeText(txt, tr(src.res), () => {
        chips();
        const b = el("button", "px gold", T("goOn"));
        b.addEventListener("mouseenter", () => A.sfx("hover"));
        b.addEventListener("click", () => { A.sfx("click"); nextChoice(); });
        $("chOpts").appendChild(b);
        if (IN.device === "pad") focusFirst();
      });
    };
    if (suspense) { clearInterval(typing); txt.onclick = null; txt.textContent = ""; let k = 0; typing = setInterval(() => { txt.textContent = ".".repeat(++k % 4); }, 220); setTimeout(() => { clearInterval(typing); typing = null; reveal(); }, 1100); }
    else reveal();
    return;
  }
  chips();
  setTimeout(nextChoice, inst || lost ? 1700 : 1200);
}
function typeText(el2, text, done) {
  clearInterval(typing); el2.textContent = ""; let k = 0;
  const finish = () => { clearInterval(typing); typing = null; el2.textContent = text; el2.onclick = null; done(); };
  el2.onclick = finish; el2._finish = finish;
  typing = setInterval(() => { k += 2; el2.textContent = text.slice(0, k); if (k >= text.length) finish(); }, 28);
}

function ratio(cat, def) { const c = G.cats[cat]; return c && c.tot ? c.hit / c.tot : def; }
function computeDeath() {
  const h = ratio("saude", 0.6);
  const a = 74 + (h - 0.6) * 30 + G.stats.saude * 2 + (G.flags.partner ? 2 : 0) - (G.stats.ambicao >= 4 ? 3 : 0) + Math.round(Math.random() * 4 - 2);
  return Math.max(64, Math.min(97, Math.round(a)));
}
function narrative() {
  const N = G.name, out = [], ch = k => G.chap[k] || {acc: 0.7, hit: 0, tot: 0, maxCombo: 0}, acc = k => ch(k).acc, mood = k => tr(D.MOOD_LINES[G.moods[k]] || "");
  const logs = a => G.logs.filter(l => l.after === a).map(l => tr(l.text)).join(" ");
  const sheet = k => { const a = acc(k); return T(a > 0.9 ? "sh0" : a > 0.7 ? "sh1" : a > 0.45 ? "sh2" : "sh3"); };
  const bs = T("seasons")[G.birthSeason || 0].toLowerCase(), by = G.birthYear || new Date().getFullYear();
  out.push(T(acc(0) > 0.8 ? "n_c0" : acc(0) > 0.55 ? "n_c1" : "n_c2", N, bs, by));
  if (logs(0)) out.push(logs(0) + " " + sheet(0));
  out.push([mood(1), T(acc(1) > 0.75 ? "n_a1" : "n_a0"), logs(1), sheet(1)].filter(Boolean).join(" "));
  out.push([mood(2), T(acc(2) > 0.7 ? "n_d1" : "n_d0"), logs(2), sheet(2)].filter(Boolean).join(" "));
  out.push([mood(3), T(acc(3) > 0.7 ? "n_m1" : "n_m0"), logs(3), sheet(3)].filter(Boolean).join(" "));
  out.push([T(acc(4) > 0.7 ? "n_o1" : "n_o0"), logs(4)].filter(Boolean).join(" "));
  const idx = [0, 1, 2, 3, 4].filter(k => G.chap[k]), names = T("chapNames");
  if (idx.length > 1) {
    const best = idx.reduce((a, b) => acc(b) > acc(a) ? b : a), worst = idx.reduce((a, b) => acc(b) < acc(a) ? b : a);
    const streak = Math.max(...idx.map(k => ch(k).maxCombo || 0));
    out.push(T("n_best", names[best], names[worst], streak));
  }
  const cs = Object.entries(G.cats).filter(([, c]) => c.tot >= 4).map(([k, c]) => [k, c.hit / c.tot]).sort((a, b) => b[1] - a[1]);
  if (cs.length) {
    let s2 = T("n_held", tr(D.CATS[cs[0][0]].label));
    const worst = cs[cs.length - 1];
    if (worst[1] < 0.75 && worst[0] !== cs[0][0]) s2 += T("n_let", tr(D.CATS[worst[0]].label));
    if (ratio("saude", 1) < 0.5 && worst[0] !== "saude") s2 += T("n_health");
    out.push(s2);
  }
  out.push(T("n_death", N, by + G.deathAge, G.deathAge, T(G.flags.partner ? "d_partner" : G.flags.child ? "d_child" : "d_alone")));
  const L = layersNow().map(k => tr(D.INSTRUMENTS[k].name));
  out.push(L.length ? T("n_fun", L.length > 1 ? L.slice(0, -1).join(", ") + T("and") + L[L.length - 1] : L[0]) : T("n_fun0"));
  const tot = G.life.length, hits = G.life.filter(l => l[2]).length, r = tot ? hits / tot : 0;
  out.push(T(r > 0.8 ? "n_s0" : r > 0.5 ? "n_s1" : "n_s2", hits));
  return out;
}
function epitaph() {
  const s = {...G.stats};
  s.saude += ratio("saude", 0.5) > 0.85 ? 2 : 0;
  s.amor += ratio("amor", 0) > 0.85 ? 1 : 0;
  s.familia += ratio("familia", 0) > 0.85 ? 1 : 0;
  const top = Object.entries(s).filter(([k]) => D.EPITAPHS[k]).sort((a, b) => b[1] - a[1])[0];
  return tr(D.EPITAPHS[top && top[1] > 0 ? top[0] : "alegria"]);
}
let epiTimers = [], epiFloat = false;
function epilogue() {
  saveGame(null);
  G.chapter = 4; P = null;
  SEASON = null; setScene("epilogo", {life: G.life}); cv.style.filter = "";
  show("epi"); epiFloat = true;
  $("eEnd").hidden = true; $("bSkip").hidden = false;
  $("eTop").textContent = G.name.toUpperCase();
  const box = $("eText"); box.innerHTML = "";
  const paras = narrative();
  paras.forEach(t => { const p = document.createElement("p"); p.textContent = t; box.appendChild(p); });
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
  const by = G.birthYear || new Date().getFullYear();
  $("eDates").textContent = T("musicYears", G.deathAge, by, by + G.deathAge);
  $("eEpitaph").textContent = "“" + epitaph() + "”";
  const tot = G.life.length, hits = G.life.filter(l => l[2]).length;
  const top = Object.entries(G.cats).sort((a, b) => b[1].hit - a[1].hit).slice(0, 3).map(([k]) => D.CATS[k].col);
  const tc = $("tomb"), tg = R.tomb(tot ? hits / tot : 0, top); tc.width = tg.width; tc.height = tg.height; tc.getContext("2d").drawImage(tg, 0, 0);
  drawSheet();
  if (IN.device === "pad") focusFirst();
}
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
  $("eLegend").innerHTML = [...used].map(k => `<span><i style="background:${D.CATS[k].col}"></i>${tr(D.CATS[k].label)}</span>`).join("") +
    `<span><i style="background:#4a4468"></i>${T("passed")}</span>`;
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

const MENU_SCREENS = new Set(["menu", "options", "controls", "about", "modeScr", "freeScr", "news"]);
let menuOn = false;
function playMenuMusic() {
  if (menuOn || !A.ready || !MENU_SCREENS.has(current) && current !== "splash") return;
  menuOn = true;
  const s = parseSong("menu");
  const loop = () => {
    if (!menuOn) return;
    A.playBacking({...s, melody: s.notes, harm: []}, A.now() + 0.2, new Set(), () => { if (menuOn && MENU_SCREENS.has(current)) loop(); else menuOn = false; });
  };
  loop();
}
function stopMenuMusic() { menuOn = false; A.stopBacking(); }

let last = 0, np = 0, npT = 0;
const rootStyle = document.documentElement.style;
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  IN.poll(); wxTick(dt);
  if (P && P.free && P.free.dead) P.free.dead = Math.min(1, P.free.dead + dt * 0.8);
  if (scene) R.animate(cx, scene, t, dt, wxNow());
  if (P && (current === "hud" || current === "pause")) { updateSong(); P.lanes ? drawLanes() : drawStars(); }
  if (!(P && !P.lanes && (current === "hud" || current === "pause")) && ncv.dataset.on) { ox.clearRect(0, 0, NW, NH); delete ncv.dataset.on; }
  else if (P && !P.lanes) ncv.dataset.on = 1;
  drawFloaters(dt);
  if (current === "loading") drawBounce(t);
  if (current === "menu") drawLogo(t);
  if (current === "calib") calPaint(dt);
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

function focusables() {
  return [...$(current).querySelectorAll("button:not([disabled]), a.px, a.ibtn, input")].filter(el2 => el2.offsetParent !== null && !el2.closest("[hidden]"));
}
function setFocus(el2) {
  document.querySelectorAll(".gpf").forEach(e => e.classList.remove("gpf"));
  if (!el2) return;
  el2.classList.add("gpf"); el2.focus({preventScroll: false});
  A.sfx("hover");
}
function focusFirst() { const f = focusables(); if (f.length && !f.includes(document.activeElement)) setFocus(f.find(x => !x.classList.contains("xbtn")) || f[0]); }
function moveFocus(d) {
  const f = focusables(); if (!f.length) return;
  const i = f.indexOf(document.activeElement);
  setFocus(f[i < 0 ? 0 : (i + d + f.length) % f.length]);
}
function goBack() {
  if (current === "pause") return resumeGame();
  const b = BACK[current]; if (!b) return;
  A.sfx("click"); show(typeof b === "function" ? b() : b);
  if (MENU_SCREENS.has(current)) playMenuMusic();
}
function nudge(el2, d) {
  if (el2 && el2.type === "range") { el2.value = +el2.value + d * 5; el2.dispatchEvent(new Event("input")); return true; }
  return false;
}
const counting = () => !$("count").hidden;

IN.on("down", b => {
  if (current === "splash") return leaveSplash();
  if (current === "hud" && P) {
    if (b === 9) return pauseGame();
    if (counting()) return;
    if (P.lanes) { const k = IN.PAD[P.n].indexOf(b); if (k >= 0) laneDown(k, "g" + b); }
    else if (b === 0) hitNext("g0");
    return;
  }
  if (current === "card" && (b === 0 || b === 9)) return beginSong();
  if (current === "pause" && b === 9) return resumeGame();
  if (current === "calib" && b === 0 && CAL.on) return calTap();
  if (current === "choice" && b === 0 && typing) return $("chText")._finish && $("chText")._finish();
  if (current === "controls") { $("ctTest").innerHTML = T("youPressed", IN.glyph("pad", b)); if (ctTab !== "pad") { ctTab = "pad"; renderControls(); } }
  if (b === 12) moveFocus(-1);
  else if (b === 13) moveFocus(1);
  else if (b === 14) { if (!nudge(document.activeElement, -1)) moveFocus(-1); }
  else if (b === 15) { if (!nudge(document.activeElement, 1)) moveFocus(1); }
  else if (b === 0) { const e2 = document.activeElement; if (e2 && e2 !== document.body && e2.click) e2.click(); else focusFirst(); }
  else if (b === 1) goBack();
});
IN.on("up", b => release("g" + b));

addEventListener("pointerdown", e => {
  if (current === "calib" && CAL.on && !e.target.closest("button")) { calTap(); return; }
  if (current !== "hud" || !P || e.target.closest("button") || counting()) return;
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
    if (e.repeat || counting()) { if (e.code === "Space") e.preventDefault(); return; }
    if (P.lanes) { const k = IN.KEYS[P.n].indexOf(e.code); if (k >= 0) { e.preventDefault(); laneDown(k, "k" + e.code); } }
    else if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); hitNext("k" + e.code); }
    return;
  }
  if (current === "calib" && CAL.on && (e.code === "Space" || e.code === "Enter")) { e.preventDefault(); if (!e.repeat) calTap(); return; }
  if (current === "pause" && e.code === "Escape") { resumeGame(); return; }
  if (current === "card" && (e.code === "Space" || e.code === "Enter")) { e.preventDefault(); beginSong(); return; }
  if (current === "choice" && /^Digit[1-3]$/.test(e.code)) { const b = $("chOpts").children[+e.code.slice(5) - 1]; b && b.click(); return; }
  if (current === "controls") { $("ctTest").innerHTML = T("youPressed", IN.glyph("kb", e.code)); }
  if (e.target.tagName === "INPUT" && e.target.type === "text") return;
  if (e.code === "ArrowDown") { e.preventDefault(); moveFocus(1); }
  if (e.code === "ArrowUp") { e.preventDefault(); moveFocus(-1); }
  if (e.code === "Escape") goBack();
});
addEventListener("keyup", e => release("k" + e.code));
document.addEventListener("visibilitychange", () => { if (document.hidden && current === "hud") pauseGame(); });
addEventListener("blur", () => { if (current === "hud" && P && !P.done) pauseGame(); });

let cdT = null;
function countdown(n, done) {
  const box = $("count"); box.hidden = false; let k = n;
  const step = () => {
    if (k === 0) { box.hidden = true; cdT = null; done(); return; }
    box.textContent = k; box.classList.remove("tick"); void box.offsetWidth; box.classList.add("tick");
    A.sfx("hover"); k--; cdT = setTimeout(step, 650);
  };
  step();
}
function pauseGame() {
  if (!P || P.done) return;
  clearTimeout(cdT); cdT = null; $("count").hidden = true;
  P.paused = true; A.suspend();
  const pi = $("pInfo");
  if (P.free) {
    const F = P.free;
    pi.innerHTML = `<b>${T("freeTitle")}</b> · ${F.bpm} BPM<br>${T("score")}: <b>${fmt(F.score)}</b> · ×${F.mult}<div class="pbar"><i style="width:${(F.breath * 100).toFixed(0)}%;background:${F.breath < 0.3 ? "#e8484a" : "#7ee081"}"></i></div>`;
    $("bRestart").textContent = T("restartFree"); $("pNote").textContent = T("freeNote");
  } else {
    const t = songTime(), prog = clamp(t / P.endT), ch = P.ch, endAge = P.i === 4 ? G.deathAge : ch.ages[1], age = Math.floor(ch.ages[0] + (endAge - ch.ages[0]) * prog), acc = P.judged ? P.pts / P.judged : 1;
    pi.innerHTML = `<b>${tr(ch.name)}</b> · ${T("years", age)} · ${G.birthYear + age}<br>${Math.round(acc * 100)}% · ${T("progress", Math.round(prog * 100))}<div class="pbar"><i style="width:${(prog * 100).toFixed(0)}%"></i></div>`;
    $("bRestart").textContent = T("restart"); $("pNote").textContent = T("saveNote");
  }
  show("pause");
}
function resumeGame() {
  show("hud");
  if (!P) return;
  countdown(3, () => { if (current !== "hud" || !P) return; A.resume(); P.paused = false; });
}
function restartRun() {
  clearTimeout(cdT); $("count").hidden = true;
  if (P && P.free) { const m = P.free.mode; A.stopBacking(); A.resume(); P = null; startFree(m); return; }
  if (!P || !G) return;
  G.life.length = P.snap.life; G.cats = P.snap.cats;
  const i = P.i; A.stopBacking(); A.resume(); P = null; startChapter(i);
}
$("bPause").addEventListener("click", pauseGame);
$("bResume").addEventListener("click", () => { A.sfx("click"); resumeGame(); });
$("bRestart").addEventListener("click", () => { A.sfx("click"); restartRun(); });
$("bPauseOpt").addEventListener("click", () => { optReturn = "pause"; show("options"); });
$("bQuit").addEventListener("click", () => { clearTimeout(cdT); $("count").hidden = true; P = null; A.stopBacking(); A.resume(); goMenu(); });
$("card").addEventListener("click", beginSong);
$("bNext").addEventListener("click", () => {
  A.sfx("click");
  if (lastFreeMode) { const m = lastFreeMode; lastFreeMode = null; startFree(m); return; }
  runChoices(G.chapter);
});
$("bFreeMenu").addEventListener("click", () => { A.sfx("click"); lastFreeMode = null; P = null; goMenu(); });
$("bSkip").addEventListener("click", epiEnd);
$("bAgain").addEventListener("click", () => { A.sfx("click"); A.stopBacking(); epiFloat = false; floaters.length = 0; P = null; goMenu(); renderDiff(); show("modeScr"); });
$("bMenu2").addEventListener("click", () => { A.stopBacking(); epiFloat = false; floaters.length = 0; P = null; goMenu(); });

addEventListener("pointermove", e => {
  const b = e.target.closest && e.target.closest(".px, .ibtn");
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty("--mx", (e.clientX - r.left) + "px");
  b.style.setProperty("--my", (e.clientY - r.top) + "px");
});

const sbar = $("sbar"), sthumb = sbar.firstElementChild;
let sTarget = null, sDrag = null;
function scroller() {
  const scr = $(current); if (!scr) return null;
  for (const e2 of [scr, ...scr.querySelectorAll(".panel, .epiwrap")]) if (e2.scrollHeight > e2.clientHeight + 2 && getComputedStyle(e2).overflowY !== "visible") return e2;
  return null;
}
function paintBar() {
  sTarget = scroller();
  if (!sTarget) { sbar.style.display = "none"; return; }
  const r = sTarget.getBoundingClientRect(), H2 = Math.min(r.height, innerHeight - r.top) - 16;
  const th = Math.max(28, H2 * sTarget.clientHeight / sTarget.scrollHeight), max = sTarget.scrollHeight - sTarget.clientHeight;
  sbar.style.display = "block"; sbar.style.top = (r.top + 8) + "px"; sbar.style.height = H2 + "px";
  sbar.style.left = Math.min(innerWidth - 14, r.right - 16) + "px";
  sthumb.style.height = th + "px"; sthumb.style.top = ((H2 - th) * (max ? sTarget.scrollTop / max : 0)) + "px";
}
sthumb.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); sDrag = {y: e.clientY, top: sTarget ? sTarget.scrollTop : 0}; sbar.classList.add("drag"); sthumb.setPointerCapture(e.pointerId); });
sthumb.addEventListener("pointermove", e => {
  if (!sDrag || !sTarget) return;
  const H2 = sbar.clientHeight, th = sthumb.clientHeight, max = sTarget.scrollHeight - sTarget.clientHeight;
  sTarget.scrollTop = sDrag.top + (e.clientY - sDrag.y) * max / Math.max(1, H2 - th); paintBar();
});
sthumb.addEventListener("pointerup", () => { sDrag = null; sbar.classList.remove("drag"); });
sbar.addEventListener("pointerdown", e => { if (e.target !== sbar || !sTarget) return; const r = sthumb.getBoundingClientRect(); sTarget.scrollBy({top: (e.clientY < r.top ? -1 : 1) * sTarget.clientHeight * 0.8, behavior: "smooth"}); });
addEventListener("scroll", paintBar, true);
addEventListener("resize", paintBar);
setInterval(paintBar, 300);

const LOGO_F = {
  C: [".####.", "##..##", "##....", "##....", "##....", "##..##", ".####."],
  O: [".####.", "##..##", "##..##", "##..##", "##..##", "##..##", ".####."],
  M: ["##...##", "###.###", "##.#.##", "##.#.##", "##...##", "##...##", "##...##"],
  P: ["#####.", "##..##", "##..##", "#####.", "##....", "##....", "##...."],
  A: [".####.", "##..##", "##..##", "######", "##..##", "##..##", "##..##"],
  S: [".#####", "##....", "##....", ".####.", "....##", "....##", "#####."]
};
const LB = 4, LDEP = 4;
const LWORD = "COMPASSO", lcvs = $("logo"), lgx = lcvs.getContext("2d");
const LXS = []; { let x = 1; for (const ch of LWORD) { LXS.push(x); x += (LOGO_F[ch][0].length + 1) * LB; } lcvs.width = x - LB + LDEP + 1; }
lcvs.height = 7 * LB + LDEP + 2;
let logoT = 0;
function drawLogo(t) {
  if (t - logoT < 66) return; logoT = t;
  const c = lgx; c.clearRect(0, 0, lcvs.width, lcvs.height);
  const sw = ((t / 1000) % 6) / 1.2 * lcvs.width - 20;
  [...LWORD].forEach((ch, i) => {
    const g = LOGO_F[ch], w = g[0].length, ox2 = LXS[i], oy = 1;
    const on = (x, y) => y >= 0 && y < 7 && g[y][x] === "#";
    for (let d = LDEP; d >= 1; d--) {
      c.fillStyle = d === 1 ? "#5a4a96" : d === 2 ? "#3b2f6b" : "#1c1540";
      for (let y = 0; y < 7; y++) for (let x = 0; x < w; x++) if (on(x, y)) c.fillRect(ox2 + x * LB + d, oy + y * LB + d, LB, LB);
    }
    for (let y = 0; y < 7; y++) for (let x = 0; x < w; x++) if (on(x, y)) {
      const X = ox2 + x * LB, Y = oy + y * LB, k = X + Y * 0.6 - sw;
      c.fillStyle = k > 0 && k < 10 ? "#fffbea" : "#f4ecd8"; c.fillRect(X, Y, LB, LB);
      if (!on(x, y - 1)) { c.fillStyle = "#fffbea"; c.fillRect(X, Y, LB, 1); }
      if (!on(x, y + 1)) { c.fillStyle = "#cbbd9c"; c.fillRect(X, Y + LB - 1, LB, 1); }
    }
  });
}

$("sn1").src = R.iconURL("nota", "#ffcf6b", 2);
$("iOpt").src = R.iconURL("engrenagem", null, 4); $("iAbout").src = R.iconURL("ajuda", null, 4);
$("iSupport").src = R.iconURL("cifrao", null, 4); $("iBug").src = R.iconURL("inseto", null, 4);
const splashT = [setTimeout(() => $("sDev").classList.add("show"), 400), setTimeout(() => $("sQuote").classList.add("show"), 2200), setTimeout(() => $("sHint").classList.add("show"), 4600)];
let splashDone = false;
function leaveSplash() { if (splashDone) return; splashDone = true; splashT.forEach(clearTimeout); A.init(); A.setVol(OPT.mus / 100, OPT.sfx / 100); goMenu(); }
$("splash").addEventListener("click", leaveSplash);
function goMenu() {
  P = null; pendingFree = null; SEASON = null;
  setScene("menu", null); cv.style.filter = "";
  $("bContinue").hidden = !loadGame();
  $("newDot").hidden = seenNews();
  show("menu"); playMenuMusic();
}
document.querySelectorAll("[data-go]").forEach(b => {
  b.addEventListener("mouseenter", () => A.sfx("hover"));
  b.addEventListener("click", () => {
    A.init(); A.sfx("click");
    const g = b.dataset.go;
    if (g === "back") show(optReturn);
    else {
      if (g === "options") optReturn = "menu";
      if (g === "modeScr" || g === "freeScr") renderDiff();
      if (g === "freeScr") renderRecs();
      if (g === "news") renderNews();
      show(g);
    }
    playMenuMusic();
  });
});

const hasMouse = matchMedia("(pointer: fine)").matches;
if (!hasMouse) { $("mStars").disabled = true; $("fStars").disabled = true; }
$("mCordas").addEventListener("click", () => { A.sfx("choose"); saveGame(null); G = null; startLoading("cordas"); });
$("mStars").addEventListener("click", () => { A.sfx("choose"); saveGame(null); G = null; startLoading("constelacao"); });
$("fCordas").addEventListener("click", () => { A.sfx("choose"); startFree("cordas"); });
$("fStars").addEventListener("click", () => { A.sfx("choose"); startFree("constelacao"); });
[$("mCordas"), $("mStars"), $("fCordas"), $("fStars")].forEach(b => b.addEventListener("mouseenter", () => A.sfx("hover")));
$("bContinue").addEventListener("click", () => {
  A.sfx("click"); const g = loadGame(); if (!g) return;
  g.mode = g.mode === "trilhas" ? "cordas" : g.mode === "toque" ? "constelacao" : g.mode;
  g.stats.dinheiro = g.stats.dinheiro || 0;
  g.birthYear = g.birthYear || new Date().getFullYear(); g.birthSeason = g.birthSeason || 0; g.songKeys = g.songKeys || [];
  G = g; startLoading(G.mode, true);
});
$("bContinue").addEventListener("mouseenter", () => A.sfx("hover"));
function linkBtn(id, url, key) {
  const a = $(id);
  if (url) a.href = url;
  else a.addEventListener("click", e => { e.preventDefault(); A.sfx("click"); $("menuMsg").textContent = T("linkSoon", T(key)); });
  a.addEventListener("mouseenter", () => A.sfx("hover"));
}
linkBtn("bSupport", C.supportUrl, "tipSupport"); linkBtn("bBug", C.bugUrl, "tipBug");

const seenNews = () => { try { return localStorage.getItem("compasso_seen") === C.version; } catch (e) { return true; } };
function renderNews() {
  try { localStorage.setItem("compasso_seen", C.version); } catch (e) {}
  $("newDot").hidden = true;
  const tags = {new: "tagNew", better: "tagBetter", fix: "tagFix"};
  $("newsList").innerHTML = I18N.NEWS.map((v, k) => `<div class="nv${k ? " old" : ""}"><h4>v${v.v}<small>${v.name}</small></h4><ul>${
    v.items.map(([tg, pt, en]) => `<li><span class="tg ${tg}">${T(tags[tg])}</span><span>${tr([pt, en])}</span></li>`).join("")}</ul></div>`).join("");
}

const PAINTS = [];
function renderDiff() {
  ["tDiff", "tDiff2", "tDiff3"].forEach(id => { $(id).textContent = dName(OPT.diff); });
  ["dDesc", "dDesc2", "dDesc3"].forEach(id => { $(id).textContent = dDesc(OPT.diff); });
}
function cycleDiff() { OPT.diff = (OPT.diff + 1) % DIFFS.length; IN.setHard(OPT.diff >= 2); A.sfx("click"); saveOpt(); renderDiff(); if (current === "freeScr") renderRecs(); }
function toggle(id, key, after) {
  const e2 = $(id), paint = () => { e2.textContent = OPT[key] ? T("yes") : T("no"); e2.setAttribute("aria-pressed", !!OPT[key]); };
  paint(); PAINTS.push(paint);
  e2.onclick = () => { OPT[key] = OPT[key] ? 0 : 1; A.sfx("click"); saveOpt(); paint(); after && after(); };
}
function cycler(id, key, list, def, after) {
  const e2 = $(id), paint = () => { e2.textContent = T(list)[OPT[key] ?? def]; };
  paint(); PAINTS.push(paint);
  e2.onclick = () => { OPT[key] = ((OPT[key] ?? def) + 1) % T(list).length; A.sfx("click"); saveOpt(); paint(); after && after(); };
}
toggle("tWx", "wx"); toggle("tTxt", "txt"); toggle("tRum", "rum"); toggle("tCam", "cam", () => R.setCamera(OPT.cam));
cycler("tGuide", "guide", "guides", 1);
cycler("tNote", "nsize", "nsizes", 1, () => layout(true));
cycler("tScale", "scale", "scales", 1, () => layout(true));
const LANGS = [["pt", "PORTUGUÊS"], ["en", "ENGLISH"]];
const paintLang = () => { $("tLang").textContent = (LANGS.find(l => l[0] === OPT.lang) || LANGS[0])[1]; };
PAINTS.push(paintLang);
$("tLang").onclick = () => { OPT.lang = OPT.lang === "pt" ? "en" : "pt"; I18N.lang = OPT.lang; A.sfx("click"); saveOpt(); refreshTexts(); };
const paintFull = () => { const on = !!document.fullscreenElement; $("tFull").setAttribute("aria-pressed", on); $("tFull").textContent = on ? T("yes") : T("no"); };
PAINTS.push(paintFull);
const paintLat = () => { $("latVal").textContent = (OPT.lat > 0 ? "+" : "") + (OPT.lat || 0) + " ms"; $("calNow").textContent = T("calNow", (OPT.lat > 0 ? "+" : "") + (OPT.lat || 0)); };
PAINTS.push(paintLat);
$("vMus").value = OPT.mus; $("vSfx").value = OPT.sfx;
$("vMus").oninput = e => { OPT.mus = +e.target.value; A.setVol(OPT.mus / 100, OPT.sfx / 100); saveOpt(); };
$("vSfx").oninput = e => { OPT.sfx = +e.target.value; A.setVol(OPT.mus / 100, OPT.sfx / 100); A.sfx("hover"); saveOpt(); };
$("tDiff").onclick = cycleDiff; $("tDiff2").onclick = cycleDiff; $("tDiff3").onclick = cycleDiff;
$("tFull").onclick = async () => { A.sfx("click"); try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen(); } catch (e) {} };
document.addEventListener("fullscreenchange", paintFull);
$("bControls").addEventListener("click", () => { A.sfx("click"); ctTab = IN.connected ? "pad" : "kb"; renderControls(); show("controls"); });
$("tPad").onclick = () => { OPT.pad = (OPT.pad + 1) % 3; IN.setPref(OPT.pad); A.sfx("click"); saveOpt(); renderControls(); };
$("bCalib").addEventListener("click", () => { A.sfx("click"); calOpen(); });

function refreshTexts() {
  I18N.apply();
  PAINTS.forEach(f => f());
  renderDiff();
  $("sDev").textContent = T("presents", C.devName);
  $("verTxt").textContent = "v" + C.version + " · " + C.versionName;
  $("mStarsNote").textContent = hasMouse ? "" : T("starsMobile");
  $("fStarsNote").textContent = hasMouse ? T("forPC") : T("starsMobile");
  setCardHint();
  if (current === "controls") renderControls();
  if (current === "news") renderNews();
  if (current === "freeScr") renderRecs();
  if (current === "calib") calText();
}

let ctTab = "kb";
$("tabKb").onclick = () => { ctTab = "kb"; A.sfx("click"); renderControls(); };
$("tabPad").onclick = () => { ctTab = "pad"; A.sfx("click"); renderControls(); };
function renderControls() {
  const pad = ctTab === "pad", gl = (k, v) => IN.glyph(k, v);
  $("tabKb").classList.toggle("on", !pad); $("tabPad").classList.toggle("on", pad);
  $("ctPadOpts").hidden = !pad;
  $("tPad").textContent = T("pads")[OPT.pad];
  $("ctStatus").innerHTML = IN.connected ? T("padOn", IN.padType() === "ps" ? "PlayStation" : "Xbox") : T("padOff");
  const row = (name, keys) => `<div class="ctl"><span>${name}</span><span class="k">${keys}</span></div>`;
  let h = "";
  if (pad) {
    const was = OPT.diff >= 2;
    IN.setHard(false); h += row(T("ctlSoft"), IN.PAD[4].map(b => gl("pad", b)).join(""));
    IN.setHard(true); h += row(T("ctlHard"), IN.PAD[8].map(b => gl("pad", b)).join(""));
    IN.setHard(was);
  } else for (const n of [2, 4, 6, 8]) h += row(T("ctlN", n), IN.KEYS[n].map(k => gl("kb", k)).join(""));
  h += row(T("ctlStars"), pad ? gl("pad", 0) : gl("kb", "Space") + " <small>" + T("holdLong") + "</small>");
  h += row(T("ctlPause"), pad ? gl("pad", 9) : gl("kb", "Escape"));
  h += row(T("ctlNav"), pad ? gl("pad", 12) + gl("pad", 13) + gl("pad", 0) + gl("pad", 1) : gl("kb", "↑") + gl("kb", "↓") + gl("kb", "Enter") + gl("kb", "Escape"));
  $("ctList").innerHTML = h;
}
function renderPadStatus() {
  $("lpad").innerHTML = IN.connected ? T("lpadOn", IN.padType() === "ps" ? "PlayStation" : "Xbox") : T("lpadOff");
}

const CAL = {on: false, t0: 0, spb: 60 / 92, next: 0, taps: [], need: 10, res: null, flash: 0, timer: null};
const calCv = $("calCv"), calX = calCv.getContext("2d");
function calOpen() { stopMenuMusic(); A.init(); A.resume(); calReset(); show("calib"); }
function calReset() {
  CAL.on = false; clearInterval(CAL.timer); CAL.timer = null; CAL.taps = []; CAL.res = null;
  $("bCalUse").hidden = true; $("bCalGo").textContent = T("calStart"); calText();
}
function calText() {
  $("calTxt").textContent = CAL.on ? T("calListen") + " " + T("calTaps", Math.min(CAL.taps.length, CAL.need), CAL.need)
    : CAL.res != null ? T("calResult", (CAL.res > 0 ? "+" : "") + CAL.res) : "";
  paintLat();
}
function calStart() {
  calReset(); A.init(); A.resume();
  CAL.on = true; CAL.t0 = A.now() + 0.6; CAL.next = 0; $("bCalGo").textContent = T("calAgain");
  CAL.timer = setInterval(() => {
    while (CAL.t0 + CAL.next * CAL.spb < A.now() + 0.3) { A.metro(CAL.t0 + CAL.next * CAL.spb, CAL.next % 4 === 0); CAL.next++; }
    if (CAL.next > CAL.need + 14) calFinish();
  }, 40);
  calText();
}
function calTap() {
  if (!CAL.on) return;
  const now = A.now(), b = Math.floor((now - CAL.t0) / CAL.spb + 0.3), off = now - (CAL.t0 + b * CAL.spb);
  CAL.flash = 1;
  if (b < 1) return;
  CAL.taps.push(off); calText();
  if (CAL.taps.length >= CAL.need) calFinish();
}
function calFinish() {
  CAL.on = false; clearInterval(CAL.timer); CAL.timer = null;
  const s2 = CAL.taps.slice(2).sort((a, b) => a - b);
  if (s2.length >= 4) { CAL.res = Math.round(clamp(s2[s2.length >> 1] * 1000, -150, 400)); $("bCalUse").hidden = false; }
  calText();
}
function calPaint(dt) {
  const c = calX, W2 = 160, H2 = 64, mid = 80, sc2 = 60 / 250;
  c.fillStyle = "#07051a"; c.fillRect(0, 0, W2, H2);
  for (let k = 0; k < CAL.need; k++) { const x = mid - CAL.need * 4 + k * 8 + 2; c.fillStyle = k < CAL.taps.length ? "#ffcf6b" : "#3b2f6b"; c.fillRect(x, 6, 5, 5); }
  c.fillStyle = "#3b2f6b"; c.fillRect(20, 38, 120, 1);
  for (let ms = -250; ms <= 250; ms += 50) { const x = Math.round(mid + ms * sc2); c.fillStyle = ms ? "#3b2f6b" : "#9b93b8"; c.fillRect(x, ms ? 35 : 31, 1, ms ? 7 : 15); }
  const lat = OPT.lat || 0; c.fillStyle = "#7ad8ff"; const lx2 = Math.round(mid + clamp(lat, -250, 250) * sc2); c.fillRect(lx2 - 1, 44, 3, 2); c.fillRect(lx2, 46, 1, 2);
  CAL.taps.forEach((o, k) => { const x = Math.round(mid + clamp(o * 1000, -250, 250) * sc2); c.fillStyle = k < 2 ? "#5a4a96" : "#ff7aa8"; c.fillRect(x - 1, 22 + (k % 4) * 3, 3, 2); });
  if (CAL.res != null) { const x = Math.round(mid + clamp(CAL.res, -250, 250) * sc2); c.fillStyle = "#ffcf6b"; c.fillRect(x - 2, 50, 5, 1); c.fillRect(x - 1, 51, 3, 1); c.fillRect(x, 52, 1, 1); c.fillRect(x, 28, 1, 22); }
  if (CAL.flash > 0) { R.ring(c, 14, 22, 5 + Math.round((1 - CAL.flash) * 5), "#ffcf6b", CAL.flash); CAL.flash = Math.max(0, CAL.flash - dt * 3); }
  if (CAL.on) { const ph = ((A.now() - CAL.t0) / CAL.spb) % 1; R.disc(c, 146, 22, 2, "#9b93b8", ph < 0 ? 0.2 : 0.25); }
}
$("bCalGo").addEventListener("click", e => { e.stopPropagation(); A.sfx("click"); calStart(); });
$("bCalUse").addEventListener("click", () => { if (CAL.res == null) return; OPT.lat = CAL.res; saveOpt(); A.sfx("choose"); paintLat(); $("calTxt").textContent = T("calResult", (CAL.res > 0 ? "+" : "") + CAL.res) + " · " + T("calSaved"); });
$("bLatM").addEventListener("click", () => { OPT.lat = clamp((OPT.lat || 0) - 5, -150, 400); saveOpt(); A.sfx("click"); paintLat(); });
$("bLatP").addEventListener("click", () => { OPT.lat = clamp((OPT.lat || 0) + 5, -150, 400); saveOpt(); A.sfx("click"); paintLat(); });
$("bLatZ").addEventListener("click", () => { OPT.lat = 0; saveOpt(); A.sfx("click"); paintLat(); });

const FREE_KEYS = ["cello", "violao", "cordas", "caixinha", "synth", "xilo"];
const FREE_STYLES = [["pop", "pluck", 0], ["eletro", "leadSq", 1], ["rock", "guitLead", 1], ["warm", "sax", 0], ["lofi", "epiano", 1], ["folk", "flauta", 0],
  ["dream", "bell", 1], ["caixa", "toy", 0], ["swing", "piano", 0], ["marcha", "xiloLead", 0], ["punk", "guitLead", 0], ["balada", "piano", 1]];
const PROG_MAJ = [[0, 7, 9, 5], [0, 9, 5, 7], [9, 5, 0, 7], [0, 5, 9, 7], [5, 7, 4, 9], [0, 4, 5, 7]];
const PROG_MIN = [[0, 8, 3, 10], [0, 5, 10, 3], [0, 8, 5, 7], [0, 10, 8, 7]];
const MULTS = [[0, 1], [8, 2], [20, 3], [40, 4], [70, 6], [100, 8]];
const pickR = a => a[Math.random() * a.length | 0];
let lastFreeMode = null;
const loadRecs = () => { try { return JSON.parse(localStorage.getItem("compasso_free") || "{}"); } catch (e) { return {}; } };
function renderRecs() {
  const Rc = loadRecs();
  let h = `<b></b>` + [0, 1, 2, 3].map(i => `<b>${dName(i)}</b>`).join("");
  [["cordas", "cordas"], ["constelacao", "stars"]].forEach(([m, lbl]) => {
    h += `<span class="rl">${T(lbl)}</span>` + [0, 1, 2, 3].map(i => `<span${i === OPT.diff ? ' style="color:var(--accent)"' : ""}>${Rc[m + i] ? fmt(Rc[m + i]) : T("noRecord")}</span>`).join("");
  });
  $("recs").innerHTML = h;
}
function triad(pc, minor) { let r = 48 + pc; if (pc >= 8) r -= 12; return [r, r + (minor ? 3 : 4), r + 7]; }
function genSection(bpm, intro) {
  const [style, play, minPref] = pickR(FREE_STYLES), minor = minPref ? Math.random() < 0.75 : Math.random() < 0.2;
  const key = pickR([0, 2, 4, 5, 7, 9, 10]), prog = pickR(minor ? PROG_MIN : PROG_MAJ);
  const chords = [], scale = (minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map(x => (x + key) % 12);
  for (let b = 0; b < 8; b++) { const deg = prog[b % 4], q = minor ? [0, 5].includes(deg) : [2, 4, 9, 11].includes(deg); chords.push(triad((key + deg) % 12, q)); }
  const pool = []; for (let m = 67; m <= 86; m++) if (scale.includes(m % 12)) pool.push(m);
  const RH = bpm > 140 ? [[2, 2], [1, 1, 2], [2, 1, 1], [1, 1, 1, 1], [1.5, 0.5, 2], [3, 1]]
    : bpm > 115 ? [[1, 1, 1, 1], [2, 1, 1], [1, 1, 2], [1.5, 0.5, 2], [0.5, 0.5, 1, 2], [2, 2]]
    : [[1, 1, 1, 1], [0.5, 0.5, 1, 1, 1], [1, 0.5, 0.5, 2], [1.5, 0.5, 1, 1], [0.5, 0.5, 0.5, 0.5, 2], [1, 1, 2]];
  let ci = pool.length >> 1;
  const notes = [];
  for (let b = 0; b < 8; b++) {
    const pcs = chords[b].map(m => m % 12), pat = b === 7 ? [2, 2] : pickR(RH);
    let pos = 0;
    pat.forEach((d, k) => {
      const beat = intro + b * 4 + pos, strong = pos % 2 === 0; pos += d;
      if (b === 7 && k > 0) return;
      if (!strong && k > 0 && Math.random() < 0.08) return;
      if (strong || b === 7) {
        const cand = pool.map((m, j) => [m, j]).filter(([m, j]) => pcs.includes(m % 12) && Math.abs(j - ci) <= 4).sort((x, y) => Math.abs(x[1] - ci) - Math.abs(y[1] - ci));
        if (cand.length) ci = cand[Math.min(cand.length - 1, Math.random() * 3 | 0)][1];
      } else ci = clamp(ci + pickR([-2, -1, -1, 1, 1, 2]), 0, pool.length - 1);
      if (ci <= 1) ci += 2; if (ci >= pool.length - 2) ci -= 2;
      notes.push({beat, midi: pool[ci], dur: d});
    });
  }
  if (intro) chords.unshift(chords[0]);
  return {bpm, style, play, chords, notes, harm: notes, vel: 1, loop: true};
}
function startFree(mode) {
  G = null; P = null; pendingFree = mode; lastFreeMode = null; SEASON = null;
  stopMenuMusic(); A.init(); A.setVol(OPT.mus / 100, OPT.sfx / 100);
  setScene("livre", {band: ["voce"]}); cv.style.filter = "";
  const d = DIFFS[OPT.diff], best = loadRecs()[mode + OPT.diff] || 0;
  $("cAge").textContent = T(mode === "cordas" ? "cordas" : "stars") + " · " + dName(OPT.diff) + " · " + d.bpm + " BPM";
  $("cName").textContent = T("freeTitle");
  $("cLine").textContent = T("freeSub");
  $("cTip").textContent = (mode === "cordas" ? T("tipCordas", Math.max(2, Math.min(d.cap, d.base))) : T("tipStars")) + (best ? T("record", fmt(best)) : "");
  setCardHint();
  show("card");
}
function beginFree() {
  const mode = pendingFree; pendingFree = null;
  A.init();
  const d = DIFFS[OPT.diff], lanes = mode === "cordas", n = lanes ? Math.max(2, Math.min(d.cap, d.base)) : 1;
  const laneKeys = ["voce"]; while (laneKeys.length < n) laneKeys.push("batida" + laneKeys.length);
  const t0 = A.now() + 0.35;
  P = {free: {mode, score: 0, mult: 1, lvl: 0, breath: 1, sec: 0, bpm0: d.bpm, bpm: d.bpm, maxBpm: d.bpm, layers: [], queue: [], dead: 0, best: loadRecs()[mode + OPT.diff] || 0,
      recent: [], pos: {x: 0.5, y: 0.36, ang: -0.6, freeAt: -1, lastT: -9}},
    i: -1, ch: {fade: 1, name: T("freeTitle")}, song: {play: "piano"}, notes: [], t0, spb: 60 / d.bpm, lanes, laneKeys, n,
    approach: 1.3 * d.speed, travel: 1.7 * d.speed * 0.8, win: d.win,
    counts: {perfect: 0, good: 0, ok: 0, miss: 0}, pts: 0, judged: 0, combo: 0, maxCombo: 0, paused: false, done: false,
    endT: 1e9, amp: laneKeys.map(() => 0), press: laneKeys.map(() => 0), sparks: []};
  const F = P.free;
  F.queue.push(queueSection(t0)); F.queue.push(queueSection(F.queue[0].end));
  $("hChap").innerHTML = `<span class="free">${T("freeTitle")}</span>`; $("hAcc").textContent = "0"; $("hCombo").textContent = ""; $("hSeason").textContent = "×1"; $("hSeason").style.color = "#ffcf6b";
  $("hProg").parentElement.classList.add("breath"); $("hProg").style.width = "100%"; $("hProg").style.background = "#7ee081";
  $("hBand").innerHTML = bandHTML([]);
  show("hud");
  if (lanes) { buildLaneUI(); layout(true); }
  playNextSection(P);
}
function queueSection(start) {
  const F = P.free, k = F.sec++, d = DIFFS[OPT.diff], bpm = Math.min(184, F.bpm0 + k * 4);
  if (k > 0 && k % 2 === 0 && F.layers.length < FREE_KEYS.length) {
    const nk = FREE_KEYS[F.layers.length]; F.layers.push(nk);
    const nl = P.lanes ? Math.max(2, Math.min(d.cap, d.base + F.layers.length)) : 1;
    F.nLanes = Math.max(F.nLanes || P.n, nl);
  }
  const sec = genSection(bpm, k === 0 ? 4 : 0), r = F.bpm0 / bpm;
  const ap = 1.3 * d.speed * Math.pow(r, 0.6), trv = 1.7 * d.speed * 0.8 * Math.pow(r, 0.6);
  const all = Object.keys(D.CATS).filter(c => c !== "pet"), weights = {}; all.forEach(c => { weights[c] = 1; });
  const notes = layNotes(sec, {weights, holdMin: 2, nLanes: F.nLanes || P.n, lanes: P.lanes, off: start - P.t0, pos: F.pos, recent: F.recent, ap, tr: trv});
  if (F.recent.length > 16) F.recent.splice(0, F.recent.length - 16);
  P.notes.push(...notes);
  return {sec, start, end: start + sec.chords.length * 4 * 60 / bpm, layers: new Set(F.layers), ap, tr: trv, bpm, nl: F.nLanes || P.n, join: k > 0 && k % 2 === 0 ? F.layers[F.layers.length - 1] : null};
}
function playNextSection(run) {
  if (P !== run || run.done) return;
  const F = run.free, s2 = F.queue.shift();
  F.queue.push(queueSection(F.queue[F.queue.length - 1].end));
  F.cur = s2; F.bpm = s2.bpm; F.maxBpm = Math.max(F.maxBpm, s2.bpm); run.approach = s2.ap; run.travel = s2.tr; run.song = {play: s2.sec.play};
  A.playBacking(s2.sec, s2.start, s2.layers, null, () => playNextSection(run));
  const wait = Math.max(0, (s2.start - A.now()) * 1000);
  setTimeout(() => { if (P === run && !run.done) growLanes(run, s2.nl); }, Math.max(0, wait - 3000));
  setTimeout(() => {
    if (P !== run || run.done) return;
    $("hAge").textContent = s2.bpm + " BPM";
    if (s2.join && !run.joined?.includes(s2.join)) {
      (run.joined = run.joined || []).push(s2.join);
      toast(T("joined", tr(D.INSTRUMENTS[s2.join].name).toUpperCase()), D.INSTRUMENTS[s2.join].col);
      setScene("livre", {band: ["voce", ...run.joined]});
      $("hBand").innerHTML = bandHTML(run.joined);
    }
  }, wait);
}
function growLanes(run, nl) {
  if (!run.lanes || nl <= run.n) return;
  run.laneKeys = ["voce", ...run.free.layers].slice(0, nl); while (run.laneKeys.length < nl) run.laneKeys.push("batida" + run.laneKeys.length);
  run.amp = run.laneKeys.map(() => 0); run.press = run.laneKeys.map(() => 0);
  run.n = nl; buildLaneUI(); layout(true);
}
function freeJudge(n, res) {
  const F = P.free, d = DIFFS[OPT.diff];
  if (res === "miss") F.breath = Math.max(0, F.breath - d.drain);
  else { F.breath = Math.min(1, F.breath + (res === "perfect" ? 0.035 : res === "good" ? 0.025 : 0.012)); F.score += JUDGE[res].pts * 100 * F.mult; }
  let lvl = 0; MULTS.forEach(([c2], k) => { if (P.combo >= c2) lvl = k; });
  if (lvl > F.lvl) {
    const kind = R.event(scene, Math.min(3, lvl - 1)); A.sfx("milestone");
    toast("×" + MULTS[lvl][1] + (kind ? " · " + T("ev")[kind] : ""), BEAMCOL[Math.min(4, lvl)]);
  }
  F.lvl = lvl; F.mult = MULTS[lvl][1];
  $("hAcc").textContent = fmt(F.score);
  $("hSeason").textContent = "×" + F.mult; $("hSeason").style.color = BEAMCOL[Math.min(4, lvl)];
  $("hCombo").textContent = P.combo >= 5 ? "×" + P.combo : "";
  $("hProg").style.width = (F.breath * 100).toFixed(1) + "%"; $("hProg").style.background = F.breath < 0.3 ? "#e8484a" : F.breath < 0.6 ? "#ffcf6b" : "#7ee081";
  if (F.breath <= 0 && !F.dead) freeOver();
}
const BEAMCOL = ["#fff2d0", "#7ad8ff", "#ff7aa8", "#ffcf6b", "#b49cff"];
function freeUpdate(t) {
  const F = P.free;
  if (P.notes.length > 80) { const cut = P.notes.findIndex(n => !(n.st === 2 && t - n.tj > 1)); if (cut > 40) P.notes.splice(0, cut); }
  F.t = Math.max(F.t || 0, t);
}
function freeOver() {
  const F = P.free, run = P;
  F.dead = 0.01; P.done = true; A.stopBacking(); A.sfx("thunder"); rumble(500, 0.8, 0.5);
  toast(T("outBreath"), "#ff7a7a");
  const key = F.mode + OPT.diff, Rc = loadRecs(), isNew = F.score > (Rc[key] || 0);
  if (isNew) { Rc[key] = Math.round(F.score); try { localStorage.setItem("compasso_free", JSON.stringify(Rc)); } catch (e) {} }
  setTimeout(() => {
    if (P !== run) return;
    lastFreeMode = F.mode; P.notes = [];
    const c = P.counts, secs = Math.max(0, Math.round(F.t || 0));
    $("rTitle").textContent = T("showOver");
    $("rRec").hidden = !isNew; $("rRec").textContent = T("newRecord");
    $("rScore").textContent = fmt(F.score);
    $("rGrid").innerHTML = gridHTML(c);
    $("rCats").innerHTML = `<span>${T("freeTime")}: ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}</span><span>${T("freeBpm")}: ${F.maxBpm}</span><span>${T("freeCombo")}: ×${P.maxCombo}</span>` +
      (!isNew && F.best ? `<span class="seq">${T("record", fmt(F.best))}</span>` : "");
    $("bNext").textContent = T("playAgain"); $("bFreeMenu").hidden = false;
    show("results");
  }, 1800);
}

let loadingMode = "cordas";
async function startLoading(mode, cont) {
  loadingMode = mode;
  stopMenuMusic(); show("loading");
  $("lwarn").hidden = mode !== "cordas"; $("lpad").hidden = mode !== "cordas";
  renderPadStatus();
  const order = T("msgs").slice().sort(() => Math.random() - 0.5);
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
  const name = $("nameIn").value.trim().replace(/\s+/g, " ") || T("someone");
  A.sfx("choose"); G = newGame(name, loadingMode); startChapter(0);
});

refreshTexts();
layout(true); requestAnimationFrame(frame);
window.__compasso = {get G() { return G; }, get P() { return P; }, parseSong, get scene() { return scene; }, WX, startChapter, runChoices, epilogue, finishSong: () => finishSong(), startFree, genSection, CAL, calStart, refreshTexts};
}
