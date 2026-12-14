// ===== JOGO =====
{
const $ = id => document.getElementById(id);
const C = window.CONFIG, D = window.DATA, A = window.AUD, R = window.ART;

// ---------- opções salvas ----------
const OPT = {mus: 70, sfx: 80, scale: 1, mode: 0};
try { Object.assign(OPT, JSON.parse(localStorage.getItem("compasso_opts") || "{}")); } catch (e) {}
const saveOpt = () => { try { localStorage.setItem("compasso_opts", JSON.stringify(OPT)); } catch (e) {} };
const loadGame = () => { try { return JSON.parse(localStorage.getItem("compasso_save") || "null"); } catch (e) { return null; } };
const saveGame = g => { try { g ? localStorage.setItem("compasso_save", JSON.stringify(g)) : localStorage.removeItem("compasso_save"); } catch (e) {} };

// ---------- telas ----------
const SCREENS = ["splash", "menu", "options", "about", "loading", "nameScr", "card", "hud", "pause", "results", "choice", "epi"];
let current = "splash", optReturn = "menu";
function show(name) { SCREENS.forEach(s => $(s).classList.toggle("off", s !== name)); current = name; }

// ---------- canvas ----------
const cv = $("scene"), cx = cv.getContext("2d");
let W = 320, H = 180, sceneKey = "menu", who = null, scene = null;
function rebuild() {
  const base = [3, 4, 5][OPT.scale] || 4;
  const sc = Math.max(2, Math.round(Math.min(innerWidth, innerHeight * 1.6) / (base * 80)));
  W = Math.ceil(innerWidth / sc); H = Math.ceil(innerHeight / sc);
  cv.width = W; cv.height = H; cx.imageSmoothingEnabled = false;
  scene = R.build(sceneKey, W, H, who);
}
function setScene(key, w) { sceneKey = key; who = w; R.resetParts(); rebuild(); }
addEventListener("resize", rebuild);

// ---------- parser de música ----------
const PC = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
function noteMidi(s) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(s); if (!m) throw new Error("nota inválida: " + s);
  return (+m[3] + 1) * 12 + PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}
function chordMidi(s) {
  const m = /^([A-G])([#b]?)(m?)$/.exec(s); if (!m) throw new Error("acorde inválido: " + s);
  let pc = (PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12) % 12, r = 48 + pc;
  if (pc >= 8) r -= 12;
  return [r, r + (m[3] ? 3 : 4), r + 7];
}
function parseMelody(str, beat0) {
  const notes = []; let beat = beat0, bars = 0;
  for (const bar of str.split("|")) {
    const toks = bar.trim().split(/\s+/).filter(Boolean); if (!toks.length) continue;
    const start = beat;
    for (const tk of toks) {
      const [n, d] = tk.split("/"), dur = parseFloat(d);
      if (n !== "-") n.split("+").forEach(x => notes.push({beat, midi: noteMidi(x), dur}));
      beat += dur;
    }
    if (Math.abs(beat - start - 4) > 1e-6) throw new Error("compasso com " + (beat - start) + " tempos: " + bar);
    bars++;
  }
  return {notes, bars, beat};
}
function parseSong(key) {
  const S = D.SONGS[key], src = S.from ? D.SONGS[S.from] : S, tr = S.transpose || 0;
  let chords = [], notes = [], beat = 4;
  const add = (ch, mel) => {
    const cs = ch.trim().split(/\s+/).map(chordMidi), r = parseMelody(mel, beat);
    if (cs.length !== r.bars) throw new Error(key + ": " + cs.length + " acordes para " + r.bars + " compassos");
    chords.push(...cs); notes.push(...r.notes); beat = r.beat;
  };
  if (S.form || src.form) (S.form || src.form).split(" ").forEach(p => add(src.parts[p].chords, src.parts[p].melody));
  else add(src.chords, src.melody);
  chords.unshift(chords[0]); chords.push(chords[chords.length - 1]);
  chords = chords.map(c => c.map(m => m + tr)); notes.forEach(n => n.midi += tr);
  return {bpm: S.bpm, drums: S.drums, vel: S.vel || 1, chords, notes};
}

// ---------- estado da vida ----------
let G = null;
function newGame(name) {
  return {name, chapter: 0, stats: {amor: 0, amizade: 0, familia: 0, ambicao: 0, sonhos: 0, coragem: 0, arrependimento: 0, saude: 0, bondade: 0, alegria: 0},
    flags: {parents: true}, cats: {}, chap: [], logs: [], life: [], melody: [], deathAge: 0};
}
function layersNow() {
  const L = new Set(), f = G.flags, ch = G.chapter;
  if (f.parents) L.add("cello");
  if (f.friend) L.add("violao");
  if (f.partner) L.add("cordas");
  if (f.child) L.add("caixinha");
  if (f.career && ch >= 2 && ch <= 3) L.add("synth");
  if (f.pet) L.add("xilo");
  return L;
}
function whoFor(i) {
  const ch = D.CHAPTERS[i];
  return {age: ch.person, partner: !!G.flags.partner && i >= 1, child: !!G.flags.child && i >= 2, pet: !!G.flags.pet,
    shirt: ["#ff7aa8", "#7ad8ff", "#ffcf6b", "#b49cff", "#c98a8a"][i], hair: i >= 4 ? "#d8d4e0" : "#3a2418"};
}

// ---------- notas da fase ----------
function pickCat(weights) {
  const ent = Object.entries(weights), tot = ent.reduce((a, [, w]) => a + w, 0);
  let r = Math.random() * tot;
  for (const [k, w] of ent) { r -= w; if (r <= 0) return k; }
  return ent[0][0];
}
function makeNotes(i, song) {
  const ch = D.CHAPTERS[i], f = G.flags, spb = 60 / song.bpm;
  const ok = c => !((c === "pet" && !f.pet) || (c === "amizade" && !f.friend && i > 1) || (c === "amor" && !f.partner && i !== 1) || (c === "filho" && !f.child));
  const weights = {}; for (const [c, w] of Object.entries(ch.weights)) if (ok(c)) weights[c] = w;
  const rel = {}; ["familia", "amor", "amizade", "filho", "pet", "memoria"].forEach(c => { if (weights[c]) rel[c] = weights[c]; });
  let x = 0.5, y = 0.38, ang = -0.6, prevT = -9;
  return song.notes.map(n => {
    const t = n.beat * spb, hold = n.dur >= ch.holdMin;
    const gap = t - prevT;
    if (gap < 0.01) { x = Math.min(0.9, Math.max(0.1, x + (x > 0.5 ? -0.09 : 0.09))); }
    else {
      const dist = Math.max(0.07, Math.min(0.24, gap * 0.22));
      ang += (Math.random() - 0.5) * 1.5;
      let nx = x + Math.cos(ang) * dist * 0.75, ny = y + Math.sin(ang) * dist;
      if (nx < 0.1 || nx > 0.9) { ang = Math.PI - ang; nx = x + Math.cos(ang) * dist * 0.75; }
      if (ny < 0.2 || ny > 0.6) { ang = -ang; ny = y + Math.sin(ang) * dist; }
      x = Math.min(0.9, Math.max(0.1, nx)); y = Math.min(0.6, Math.max(0.2, ny));
    }
    prevT = t;
    const cat = hold && Object.keys(rel).length ? pickCat(rel) : pickCat(weights);
    return {t, midi: n.midi, dur: n.dur * spb, hold, end: t + n.dur * spb * 0.85, cat, x, y, st: 0, res: null, tj: 0, v: null, by: null};
  });
}

// ---------- tocando uma fase ----------
let P = null;
const JUDGE = {perfect: {pts: 1, txt: "LINDO", col: "#ffcf6b"}, good: {pts: 0.8, txt: "BOM", col: "#7ad8ff"}, ok: {pts: 0.5, txt: "QUASE", col: "#b49cff"}, miss: {pts: 0, txt: "", col: "#6a6580"}};
function startChapter(i) {
  G.chapter = i; saveGame(G);
  const ch = D.CHAPTERS[i];
  if (i === 4 && !G.deathAge) G.deathAge = computeDeath();
  setScene(ch.scene, whoFor(i));
  cv.style.filter = "";
  const endAge = i === 4 ? G.deathAge : ch.ages[1];
  $("cAge").textContent = "CAPÍTULO " + ch.roman + " · " + ch.ages[0] + " A " + endAge + " ANOS";
  $("cName").textContent = ch.name;
  $("cLine").textContent = ch.line;
  $("cTip").textContent = ch.tip;
  const L = [...layersNow()].map(k => D.INSTRUMENTS[k]);
  $("cHint").textContent = "clique para começar";
  show("card");
  A.stopBacking(); playMenuMusic(false);
  $("hBand").innerHTML = L.length ? "tocando com você: " + L.map(x => "<b>" + x.name + "</b> (" + x.who + ")").join(" · ") : "tocando com você: ninguém, por enquanto";
}
function beginSong() {
  const i = G.chapter, ch = D.CHAPTERS[i];
  A.init();
  const song = parseSong(ch.song), spb = 60 / song.bpm, calm = OPT.mode === 1;
  const notes = makeNotes(i, song);
  const t0 = A.now() + 0.25;
  P = {i, ch, song, notes, t0, spb, approach: ch.approach * (calm ? 1.3 : 1), win: calm ? [0.09, 0.17, 0.25] : [0.06, 0.12, 0.18],
    counts: {perfect: 0, good: 0, ok: 0, miss: 0}, pts: 0, judged: 0, combo: 0, maxCombo: 0, paused: false, done: false,
    endT: song.chords.length * 4 * spb, keys: {}, ptrs: {}};
  A.playBacking(song, t0, layersNow());
  $("hChap").textContent = ch.name; $("hAcc").textContent = "100%"; $("hCombo").textContent = ""; $("hProg").style.width = "0";
  show("hud");
}
const songTime = () => A.now() - P.t0;
function judge(n, res, tnow) {
  n.res = res; n.tj = tnow;
  const J = JUDGE[res];
  P.counts[res]++; P.pts += J.pts; P.judged++;
  if (res === "miss") { P.combo = 0; A.sfx("miss"); popAt(n, "memória perdida", "#8a85a0", true); }
  else { P.combo++; P.maxCombo = Math.max(P.maxCombo, P.combo); popAt(n, J.txt, J.col); burst(n); }
  const c = G.cats[n.cat] || (G.cats[n.cat] = {hit: 0, tot: 0});
  c.tot++; if (res !== "miss") c.hit++;
  G.life.push([P.i, n.cat, res === "miss" ? 0 : 1]);
  G.melody.push(res === "miss" ? 0 : n.midi);
  const acc = P.pts / P.judged;
  $("hAcc").textContent = Math.round(acc * 100) + "%";
  $("hCombo").textContent = P.combo >= 5 ? "×" + P.combo : "";
  cv.style.filter = "saturate(" + (0.25 + 0.75 * acc).toFixed(2) + ")";
}
function tryHit(px, py, src) {
  if (!P || P.paused || P.done) return;
  const t = songTime(), wOk = P.win[2];
  let best = null, bd = 1e9;
  for (const n of P.notes) {
    if (n.st !== 0) continue;
    const dt = Math.abs(t - n.t);
    if (dt > wOk) { if (n.t - t > wOk) break; continue; }
    if (px != null) { const d = Math.hypot(n.x * W - px, n.y * H - py); if (d > 14) continue; }
    if (dt < bd) { bd = dt; best = n; }
  }
  if (!best) return;
  const res = bd <= P.win[0] ? "perfect" : bd <= P.win[1] ? "good" : "ok";
  const vel = res === "perfect" ? 1 : res === "good" ? 0.85 : 0.7;
  if (best.hold) {
    best.st = 1; best.res0 = res; best.by = src;
    best.v = A.INST.piano(best.midi, A.now(), best.end - best.t + 0.6, vel);
  } else {
    best.st = 2; A.INST.piano(best.midi, A.now(), Math.min(best.dur, 1.6), vel);
    judge(best, res, t);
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
function drawNotes() {
  if (!P) return;
  const t = songTime(), fade = P.ch.fade;
  for (let k = P.notes.length - 1; k >= 0; k--) {
    const n = P.notes[k];
    const show0 = n.st === 0 && t >= n.t - P.approach;
    const fading = n.st === 2 && t - n.tj < 0.35;
    if (!show0 && n.st !== 1 && !fading) continue;
    const X = Math.round(n.x * W), Y = Math.round(n.y * H), cat = D.CATS[n.cat];
    if (fading) {
      const a = 1 - (t - n.tj) / 0.35;
      if (n.res === "miss") R.icon(cx, cat.icon, X - 4, Y - 4 + Math.round((1 - a) * 6), cat.col, a * 0.8, true);
      else R.ring(cx, X, Y, 7 + Math.round((1 - a) * 6), cat.col, a);
      continue;
    }
    const pre = Math.max(0, n.t - t), appear = Math.min(1, (t - (n.t - P.approach)) / 0.2);
    const alpha = appear * (n.st === 1 ? 1 : fade);
    // fundo
    cx.globalAlpha = 0.55 * alpha; cx.fillStyle = "#07051a";
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (x * x + y * y <= 36) cx.fillRect(X + x, Y + y, 1, 1);
    cx.globalAlpha = 1;
    if (n.hold) R.ring(cx, X, Y, 8, cat.col, alpha * 0.9);
    if (n.st === 1) {
      const frac = Math.min(1, (t - n.t) / (n.end - n.t));
      R.arc(cx, X, Y, 10, frac, cat.col);
      R.icon(cx, cat.icon, X - 4, Y - 4 - (Math.sin(t * 20) > 0 ? 1 : 0), cat.col, 1);
    } else {
      R.ring(cx, X, Y, 7 + Math.round(pre / P.approach * 18), cat.col, alpha * (P.ch.fade < 1 ? 0.6 : 1), pre < 0.12 ? 2 : 1);
      R.icon(cx, cat.icon, X - 4, Y - 4, cat.col, alpha);
    }
  }
  // fagulhas
  for (let k = sparks.length - 1; k >= 0; k--) {
    const s = sparks[k]; s.x += s.vx; s.y += s.vy; s.vy += 0.03; s.l -= 1;
    cx.fillStyle = s.c; cx.globalAlpha = Math.max(0, s.l / 24); cx.fillRect(s.x | 0, s.y | 0, 1, 1);
    if (s.l <= 0) sparks.splice(k, 1);
  }
  cx.globalAlpha = 1;
}
const sparks = [];
function burst(n) {
  const col = D.CATS[n.cat].col;
  for (let i = 0; i < 10; i++) { const a = Math.random() * 6.28, v = 0.4 + Math.random() * 0.8;
    sparks.push({x: n.x * W, y: n.y * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.3, l: 18 + Math.random() * 10, c: Math.random() < 0.3 ? "#ffffff" : col}); }
}
function popAt(n, txt, col, small) {
  if (!txt) return;
  const d = document.createElement("div");
  d.className = "pop" + (small ? " small" : ""); d.textContent = txt; d.style.color = col;
  d.style.left = (n.x * 100) + "%"; d.style.top = (n.y * 100 - 5) + "%";
  $("fx").appendChild(d); setTimeout(() => d.remove(), 750);
}
function toast(txt, col) {
  const d = document.createElement("div");
  d.className = "pop"; d.textContent = txt; d.style.color = col || "#ffcf6b";
  d.style.left = "50%"; d.style.top = "84%"; d.style.animationDuration = "2.6s"; d.style.fontSize = "17px";
  $("fx").appendChild(d); setTimeout(() => d.remove(), 2700);
}
function finishSong() {
  P.done = true; A.stopBacking();
  const c = P.counts, tot = P.notes.length, acc = P.judged ? P.pts / P.judged : 0;
  G.chap[P.i] = {acc, hit: tot - c.miss, tot, maxCombo: P.maxCombo, ...c};
  $("rTitle").textContent = P.ch.name;
  $("rScore").textContent = Math.round(acc * 100) + "%";
  $("rGrid").innerHTML = [["LINDO", c.perfect, "#ffcf6b"], ["BOM", c.good, "#7ad8ff"], ["QUASE", c.ok, "#b49cff"], ["PERDIDAS", c.miss, "#8a85a0"]]
    .map(([l, v, col]) => `<div style="color:${col}"><b>${v}</b>${l}</div>`).join("");
  const per = {};
  P.notes.forEach(n => { const o = per[n.cat] || (per[n.cat] = [0, 0]); o[1]++; if (n.res !== "miss") o[0]++; });
  $("rCats").innerHTML = Object.entries(per).map(([k, [h, t]]) => `<span style="color:${D.CATS[k].col}">${D.CATS[k].label} ${h}/${t}</span>`).join("") +
    `<span>maior sequência ×${P.maxCombo}</span>`;
  setTimeout(() => show("results"), 400);
}

// ---------- escolhas ----------
let choiceQueue = [], typing = null;
function runChoices(i) {
  choiceQueue = D.CHOICES.filter(c => c.after === i);
  nextChoice();
}
function nextChoice() {
  let c;
  while ((c = choiceQueue.shift()) && c.when && !c.when(G)) {}
  if (!c) { saveGame(G); G.chapter < 4 ? startChapter(G.chapter + 1) : epilogue(); return; }
  show("choice");
  $("chAge").textContent = "AOS " + c.age + " ANOS";
  const box = $("chOpts"); box.innerHTML = "";
  typeText($("chText"), c.text, () => {
    const opts = c.event ? [{t: "Seguir em frente", event: true}] : c.options;
    opts.forEach((o, k) => {
      const b = document.createElement("button");
      b.className = "px"; b.textContent = (c.event ? "" : (k + 1) + ". ") + o.t;
      b.addEventListener("mouseenter", () => A.sfx("hover"));
      b.addEventListener("click", () => pick(c, o));
      box.appendChild(b);
    });
  });
}
function pick(c, o) {
  A.sfx("choose");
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
  el.onclick = finish;
  typing = setInterval(() => { k += 2; el.textContent = text.slice(0, k); if (k >= text.length) finish(); }, 28);
}

// ---------- morte e epílogo ----------
function ratio(cat, def) { const c = G.cats[cat]; return c && c.tot ? c.hit / c.tot : def; }
function computeDeath() {
  const h = ratio("saude", 0.6);
  let a = 74 + (h - 0.6) * 30 + G.stats.saude * 2 + (G.flags.partner ? 2 : 0) - (G.stats.ambicao >= 4 ? 3 : 0) + Math.round(Math.random() * 4 - 2);
  return Math.max(64, Math.min(97, Math.round(a)));
}
function narrative() {
  const N = G.name, out = [], acc = k => (G.chap[k] || {acc: 0.7}).acc;
  out.push(acc(0) > 0.8 ? `${N} nasceu numa manhã comum e foi uma criança que não deixava nada passar: cada bola, cada estrela, cada abraço.`
    : acc(0) > 0.55 ? `${N} nasceu numa manhã comum e teve uma infância de joelho ralado e janela acesa.`
    : `${N} nasceu numa manhã comum. Foi uma infância distraída; muita coisa passou sem que você visse.`);
  const logs = a => G.logs.filter(l => l.after === a).map(l => l.text).join(" ");
  if (logs(0)) out.push(logs(0));
  out.push((acc(1) > 0.75 ? "A adolescência veio alta e rápida, e você dançou junto. " : "A adolescência veio alta e rápida, e às vezes você ficou para trás. ") + logs(1));
  out.push((acc(2) > 0.7 ? "Na vida adulta, deu conta de tudo ao mesmo tempo, quase sempre. " : "Na vida adulta, tudo chegava junto, e nem tudo deu para segurar. ") + logs(2));
  out.push((acc(3) > 0.7 ? "Na meia-idade, aprendeu a escolher o que segurar. " : "A meia-idade passou mais rápido do que você esperava. ") + logs(3));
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
  const L = [...layersNow()].map(k => D.INSTRUMENTS[k].name);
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
  G.chapter = 4;
  setScene("epilogo", null); cv.style.filter = "";
  show("epi"); epiFloat = true;
  $("eEnd").hidden = true; $("bSkip").hidden = false;
  $("eTop").textContent = G.name.toUpperCase();
  const box = $("eText"); box.innerHTML = "";
  const paras = narrative();
  paras.forEach(t => { const p = document.createElement("p"); p.textContent = t; box.appendChild(p); });
  // a música da sua vida: as notas que você tocou, em sequência
  A.init();
  const mel = G.melody, n = Math.min(72, mel.length), step = mel.length / Math.max(1, n), t0 = A.now() + 1.2, gap = 0.42;
  const chords = [];
  const prog = ["C", "G", "Am", "F"].map(chordMidi);
  for (let k = 0; k < Math.ceil(n * gap / 3.2) + 2; k++) chords.push(prog[k % 4]);
  A.playBacking({bpm: 75, drums: 0, chords, vel: 0.8}, t0, layersNow());
  for (let k = 0; k < n; k++) { const m = mel[Math.floor(k * step)]; if (m) A.INST.piano(m, t0 + k * gap, 0.8, 0.8); }
  epiTimers.forEach(clearTimeout); epiTimers = [];
  [...box.children].forEach((p, k) => epiTimers.push(setTimeout(() => p.classList.add("show"), 1500 + k * 3600)));
  epiTimers.push(setTimeout(epiEnd, 1500 + paras.length * 3600 + 800));
}
function epiEnd() {
  epiTimers.forEach(clearTimeout); epiTimers = [];
  [...$("eText").children].forEach(p => p.classList.add("show"));
  $("bSkip").hidden = true; $("eEnd").hidden = false;
  $("eName").textContent = G.name;
  $("eDates").textContent = G.deathAge + " anos de música";
  $("eEpitaph").textContent = "“" + epitaph() + "”";
  // partitura
  const sh = $("sheet"), cols = 48, cell = 4, rows = Math.ceil(G.life.length / cols) + 4;
  sh.width = cols * cell; sh.height = rows * cell;
  const c = sh.getContext("2d"); c.clearRect(0, 0, sh.width, sh.height);
  let r = 0, col = 0, lastCh = 0;
  const used = new Set();
  G.life.forEach(([ch, cat, hit]) => {
    if (ch !== lastCh) { r++; col = 0; lastCh = ch; }
    if (col >= cols) { col = 0; r++; }
    c.fillStyle = hit ? D.CATS[cat].col : "#2b2742"; if (hit) used.add(cat);
    c.fillRect(col * cell, r * cell, cell - 1, cell - 1); col++;
  });
  sh.height = (r + 1) * cell;
  // redesenha depois de ajustar altura
  r = 0; col = 0; lastCh = 0;
  G.life.forEach(([ch, cat, hit]) => {
    if (ch !== lastCh) { r++; col = 0; lastCh = ch; }
    if (col >= cols) { col = 0; r++; }
    c.fillStyle = hit ? D.CATS[cat].col : "#2b2742"; c.fillRect(col * cell, r * cell, cell - 1, cell - 1); col++;
  });
  $("eLegend").innerHTML = [...used].map(k => `<span><i style="background:${D.CATS[k].col}"></i>${D.CATS[k].label}</span>`).join("") +
    `<span><i style="background:#2b2742"></i>o que passou</span>`;
}
// estrelas subindo no epílogo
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

// ---------- música do menu ----------
let menuLoop = null;
function playMenuMusic(on) {
  clearTimeout(menuLoop);
  if (!on || !A.ready) return;
  const prog = ["C", "Am", "F", "G", "C", "Am", "Dm", "G"].map(chordMidi), chords = [];
  for (let k = 0; k < 16; k++) chords.push(prog[k % 8]);
  const song = {bpm: 76, drums: 0, chords, vel: 0.9}, t0 = A.now() + 0.2;
  A.playBacking(song, t0, new Set(["caixinha", "cello"]));
  menuLoop = setTimeout(() => playMenuMusic(current === "menu" || current === "options" && optReturn === "menu" || current === "about"), chords.length * 4 * 60 / 76 * 1000 - 300);
}

// ---------- loop principal ----------
let last = 0;
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  if (scene) { cx.drawImage(scene.cv, 0, 0); R.animate(cx, scene, t, dt); }
  if (current === "hud" || current === "pause") { updateSong(); drawNotes(); }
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

// ---------- entrada ----------
addEventListener("pointerdown", e => {
  if (current !== "hud" || e.target.closest("button")) return;
  e.preventDefault();
  tryHit(e.clientX / innerWidth * W, e.clientY / innerHeight * H, "p" + e.pointerId);
}, {passive: false});
addEventListener("pointerup", e => release("p" + e.pointerId));
addEventListener("pointercancel", e => release("p" + e.pointerId));
const HIT_KEYS = new Set(["Space", "KeyZ", "KeyX", "KeyJ", "KeyK", "Enter"]);
addEventListener("keydown", e => {
  if (current === "splash") { leaveSplash(); return; }
  if (current === "hud") {
    if (e.code === "Escape" || e.code === "KeyP") { pauseGame(); return; }
    if (HIT_KEYS.has(e.code) && !e.repeat) { e.preventDefault(); tryHit(null, null, "k" + e.code); }
    return;
  }
  if (current === "pause" && e.code === "Escape") { resumeGame(); return; }
  if (current === "card" && (e.code === "Space" || e.code === "Enter")) { e.preventDefault(); beginSong(); return; }
  if (current === "choice" && /^Digit[1-3]$/.test(e.code)) { const b = $("chOpts").children[+e.code.slice(5) - 1]; b && b.click(); return; }
  if (e.code === "Escape" && (current === "options" || current === "about")) show(current === "options" ? optReturn : "menu");
});
addEventListener("keyup", e => { if (HIT_KEYS.has(e.code)) release("k" + e.code); });
document.addEventListener("visibilitychange", () => { if (document.hidden && current === "hud") pauseGame(); });

function pauseGame() { if (!P || P.done) return; P.paused = true; A.suspend(); show("pause"); }
function resumeGame() { show("hud"); A.resume(); if (P) P.paused = false; }
$("bPause").addEventListener("click", pauseGame);
$("bResume").addEventListener("click", () => { A.sfx("click"); resumeGame(); });
$("bPauseOpt").addEventListener("click", () => { optReturn = "pause"; show("options"); });
$("bQuit").addEventListener("click", () => { P = null; A.stopBacking(); A.resume(); goMenu(); });
$("card").addEventListener("click", () => beginSong());
$("bNext").addEventListener("click", () => { A.sfx("click"); runChoices(G.chapter); });
$("bSkip").addEventListener("click", epiEnd);
$("bAgain").addEventListener("click", () => { A.sfx("click"); A.stopBacking(); epiFloat = false; floaters.length = 0; startLoading(); });
$("bMenu2").addEventListener("click", () => { A.stopBacking(); epiFloat = false; floaters.length = 0; goMenu(); });

// ---------- abertura e menu ----------
$("sDev").textContent = C.devName + " apresenta";
$("ver").textContent = C.version;
$("credits").textContent = "Desenvolvido por " + C.devName + ". Obrigado por jogar.";
const splashT = [setTimeout(() => $("sDev").classList.add("show"), 400), setTimeout(() => $("sQuote").classList.add("show"), 2200), setTimeout(() => $("sHint").classList.add("show"), 4600)];
let splashDone = false;
function leaveSplash() { if (splashDone) return; splashDone = true; splashT.forEach(clearTimeout); A.init(); A.setVol(OPT.mus / 100, OPT.sfx / 100); goMenu(); }
$("splash").addEventListener("click", leaveSplash);
function goMenu() {
  setScene("menu", null); cv.style.filter = "";
  $("bContinue").hidden = !loadGame();
  show("menu"); playMenuMusic(true);
}
document.querySelectorAll("[data-go]").forEach(b => {
  b.addEventListener("mouseenter", () => A.sfx("hover"));
  b.addEventListener("click", () => {
    A.init(); A.sfx("click");
    const g = b.dataset.go;
    if (g === "play") { saveGame(null); startLoading(); }
    else if (g === "back") show(optReturn);
    else { if (g === "options") optReturn = "menu"; show(g); }
  });
});
$("bContinue").addEventListener("click", () => { A.sfx("click"); const g = loadGame(); if (!g) return; G = g; startLoading(true); });
$("bContinue").addEventListener("mouseenter", () => A.sfx("hover"));
function linkBtn(id, url, label) {
  const a = $(id);
  if (url) a.href = url;
  else a.addEventListener("click", e => { e.preventDefault(); A.sfx("click"); $("menuMsg").textContent = label + ": link em breve!"; });
  a.addEventListener("mouseenter", () => A.sfx("hover"));
}
linkBtn("bStripe", C.stripeUrl, "APOIE"); linkBtn("bVakinha", C.vakinhaUrl, "VAKINHA");

// ---------- opções ----------
const SCALES = ["GRANDE", "MÉDIO", "PEQUENO"], MODES = ["NORMAL", "CALMO"];
$("vMus").value = OPT.mus; $("vSfx").value = OPT.sfx; $("tScale").textContent = SCALES[OPT.scale]; $("tMode").textContent = MODES[OPT.mode];
$("vMus").oninput = e => { OPT.mus = +e.target.value; A.setVol(OPT.mus / 100, OPT.sfx / 100); saveOpt(); };
$("vSfx").oninput = e => { OPT.sfx = +e.target.value; A.setVol(OPT.mus / 100, OPT.sfx / 100); A.sfx("hover"); saveOpt(); };
$("tScale").onclick = () => { OPT.scale = (OPT.scale + 1) % 3; $("tScale").textContent = SCALES[OPT.scale]; A.sfx("click"); saveOpt(); rebuild(); };
$("tMode").onclick = () => { OPT.mode = (OPT.mode + 1) % 2; $("tMode").textContent = MODES[OPT.mode]; A.sfx("click"); saveOpt(); };
$("tFull").onclick = async () => { A.sfx("click"); try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen(); } catch (e) {} };
document.addEventListener("fullscreenchange", () => { const on = !!document.fullscreenElement; $("tFull").setAttribute("aria-pressed", on); $("tFull").textContent = on ? "SIM" : "NÃO"; });

// ---------- carregamento ----------
const MSGS = ["Afinando as memórias...", "Ensinando o bebê a respirar...", "Escrevendo a primeira nota...", "Separando as lembranças boas das difíceis...",
  "Guardando um lugar para quem vai chegar...", "Lembrando de ligar para a mãe...", "Contando os anos que ainda não vieram...", "Pendurando estrelas no céu da infância...",
  "Esticando as cordas do violão...", "Escondendo um filhote no portão..."];
async function startLoading(cont) {
  show("loading"); A.stopBacking(); clearTimeout(menuLoop);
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
  const t0 = performance.now();
  for (let k = 0; k < tasks.length; k++) {
    try { await tasks[k](); } catch (e) { console.error(e); }
    await wait(Math.max(0, (k + 1) / tasks.length * 3600 - (performance.now() - t0)));
    const p = Math.round((k + 1) / tasks.length * 100);
    $("lbar").style.width = p + "%"; $("lpct").textContent = p + "%";
  }
  await wait(500);
  clearInterval(iv); $("lbar").style.width = "0"; $("lpct").textContent = "0%";
  if (cont && G) startChapter(G.chapter);
  else { show("nameScr"); setTimeout(() => $("nameIn").focus(), 300); }
}
$("nameForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("nameIn").value.trim().replace(/\s+/g, " ") || "Alguém";
  A.sfx("choose"); G = newGame(name); startChapter(0);
});

// ---------- início ----------
rebuild(); requestAnimationFrame(frame);
window.__compasso = {get G() { return G; }, get P() { return P; }, parseSong, startChapter, epilogue, newGame: n => (G = newGame(n)), finishSong: () => P && finishSong()};
}
