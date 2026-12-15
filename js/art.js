window.ART = (() => {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let seed = 1;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  function shade(hex, f = 0.75) {
    const n = parseInt(hex.slice(1), 16);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.min(255, Math.round(v * f)).toString(16).padStart(2, "0")).join("");
  }
  function mix(a, b, t) {
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    return "#" + [16, 8, 0].map(s => Math.round(lerp((x >> s) & 255, (y >> s) & 255, t)).toString(16).padStart(2, "0")).join("");
  }
  const cnv = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };

  const FIX = {o: "#160f2e", w: "#ffffff", l: "#c8c0d8", r: "#e8484a", g: "#5fbf5a", G: "#2f7a3a", y: "#ffd24a", b: "#8a5a32",
    B: "#5a3820", k: "#2a2040", s: "#f0c09a", c: "#7ad8ff", p: "#ff8fb1", n: "#f4ecd8"};
  const ICONS = {
    bola: ["....oooo....", "..oowwr#oo..", ".owwwrr###o.", ".owwwrr###o.", "owwwwrr####o", "owwwwrr##d#o", "owwwrrr##ddo", "olwwrrr#dddo", ".olwwrr#ddo.", ".ollwrrdddo.", "..oolrddoo..", "....oooo...."],
    casa: ["........ooo.", ".....oo.oBo.", "....o##ooBo.", "...o#####oo.", "..o#######o.", ".o#ddddddd#o", "oooooooooooo", ".onnnnnnnnno", ".onyyonnkkno", ".onyyonnkkno", ".onnnnnnkkno", ".oooooooooo."],
    coracao: ["............", ".ooo....ooo.", "o###o..o###o", "o#ww#oo####o", "o#w########o", "o##########o", ".o#######do.", "..o#####do..", "...o###do...", "....o#do....", ".....oo.....", "............"],
    estrela: [".....oo.....", "....o##o....", "....o#wo....", "oooo##w#oooo", "o####w####do", ".o########o.", "..o######o..", "..o##dd##o..", ".o##o..o##o.", "o#do....od#o", "ooo......ooo", "............"],
    maca: ["......ooo...", ".....oBo.oo.", ".....oBoogo.", "..oooooBoo..", ".o##w#####o.", "o#ww#######o", "o#w########o", "o##########o", "o#########do", ".o#######do.", "..o##oo#do..", "...oo..oo..."],
    amigos: ["............", "..ooo..ooo..", ".oBBBooyyyo.", ".osssoossso.", ".osssoossso.", "..ooo..ooo..", ".o###oo###o.", "o####ss####o", "o####dd####o", "o##########o", "oooooooooooo", "............"],
    livro: ["............", "............", ".oooo..oooo.", "o#nnnoonnn#o", "o#kknoonkk#o", "o#nnnoonnn#o", "o#kknoonkk#o", "o#nnnoonnn#o", "o##########o", ".oooo##oooo.", ".....oo.....", "............"],
    nota: ["............", "...ooooooooo", "...o#######o", "...o#ooooo#o", "...o#o...o#o", "...o#o...o#o", "...o#o...o#o", ".ooo#o.ooo#o", "o##w#oo#w##o", "o####oo####o", ".oooo..oooo.", "............"],
    maleta: ["............", "....oooo....", "...oo..oo...", "oooooooooooo", "o##########o", "o#w########o", "o####yy####o", "oddddyyddddo", "o##########o", "o########ddo", "oooooooooooo", "............"],
    moeda: ["...oooooo...", ".oo######oo.", ".o####d###o.", "o#w##ddd###o", "o#w#d#d####o", "o####ddd###o", "o#####d#d##o", "o####ddd###o", ".o####d###o.", ".oo######oo.", "...oooooo...", "............"],
    bebe: ["...oooooo...", "..osssssso..", ".o" + "s".repeat(8) + "o.", ".oskssssks" + "o.", ".opssssssp" + "o.", ".osssrrssso.", "..osssssso..", "...oooooo...", "..o######o..", ".o###ww###o.", ".o########o.", "..oooooooo.."],
    foto: ["oooooooooooo", "onnnnnnnnnno", "on########no", "on#####yy#no", "on#####yy#no", "on###g####no", "on##ggg###no", "on#ggggg#gno", "onGGGGGGGGno", "onnnnnnnnnno", "onnnnnnnnnno", "oooooooooooo"],
    flor: ["....oooo....", "..ooo##ooo..", ".o##o##o##o.", ".o###yy###o.", "..oo#yy#oo..", ".o##o##o##o.", "..ooogooo...", ".....Go.oo..", "....oGooggo.", "....oGgggo..", ".....Go.....", "....oooo...."],
    pata: ["...oo..oo...", "..o##oo##o..", "..o##oo##o..", "oo.oo..oo.oo", "o#o..oo..o#o", "o#o.o##o.o#o", ".o.o####o.o.", "..o######o..", "..o#w####o..", "..o######o..", "...oooooo...", "............"],
    relogio: ["...oooooo...", ".oo######oo.", ".o#nnknnn#o.", "o#nnnknnnn#o", "o#nnnknnnn#o", "o#nnnkkkkn#o", "o#nnnnnnnn#o", "o#nnnnnnnn#o", ".o#nnnnnn#o.", ".oo######oo.", "...oooooo...", "....o..o...."],
    piano: ["............", "............", "oooooooooooo", "o#########do", "oooooooooooo", "onknknnknkno", "onknknnknkno", "onlnlnlnlnlo", "onlnlnlnlnlo", "oooooooooooo", ".o........o.", ".o........o."],
    cello: [".....oo.....", ".....kk.....", ".....kk.....", "....okko....", "...o#kk#o...", "..o##kk##o..", "...o#kk#o...", "..o##kk##o..", ".o###yy###o.", ".o###kk###o.", "..o######o..", ".....oo....."],
    violao: [".....oo.....", ".....kk.....", ".....kk.....", ".....kk.....", "....okko....", "...o#kk#o...", "...o#kk#o...", "..o##kk##o..", ".o###oo###o.", ".o###yy###o.", "..o######o..", "...oooooo..."],
    violino: ["............", "....oo.....l", "....kk....l.", "...okko..l..", "..o#kk#ol...", ".o##kkl#o...", "..o#lk#o....", ".o#lyy##o...", ".olkk###o...", "l.o####o....", "...oooo.....", "............"],
    caixinha: ["..k....k....", ".kk...kk....", "oooooooooo..", "o########o..", "oddddddddo..", "oooooooooo..", "o##yyyy##o..", "o########okk", "o#w######o.k", "o########o..", "oooooooooo..", "............"],
    synth: ["............", "............", "............", "oooooooooooo", "o#yy#cc#pp#o", "o##########o", "onknknnknkno", "onknknnknkno", "onlnlnlnlnlo", "oooooooooooo", "............", "............"],
    xilo: ["............", "rr..........", "rryy........", "rryygg......", "rryyggcc....", "rryyggccpp..", "rryyggccppnn", "rryyggccppnn", "kkkkkkkkkkkk", "rryyggccppnn", "rryyggccppnn", ".k........k."],
    bateria: ["l..........l", ".l........l.", "..l......l..", "..oooooooo..", ".onnnnnnnno.", "oonnnnnnnnoo", "o##########o", "o#y#y#y#y##o", "o##########o", "o#########do", ".oooooooooo.", "............"],
    cifrao: [".....##.....", "...######...", "..##.##.##..", "..##.##.....", "...#####....", ".....#####..", ".....##.##..", "..##.##.##..", "...######...", ".....##.....", "............", "............"],
    engrenagem: [".....##.....", ".##..##..##.", ".##########.", "..###..###..", "..##....##..", "####....####", "####....####", "..##....##..", "..###..###..", ".dddddddddd.", ".dd..dd..dd.", ".....dd....."],
    ajuda: ["...######...", "..########..", "..###..###..", "........###.", ".......####.", ".....####...", ".....###....", ".....###....", "............", ".....###....", ".....###....", "............"],
    inseto: ["..k......k..", "...k....k...", "....kkkk....", "...kkkkkk...", "k.o##kk##o.k", ".ko#wkk##ok.", "..o##kk##o..", "k.o##kk##o.k", ".ko##kk##ok.", "..o##kk##o..", "...o#kk#o...", "....oooo...."]
  };
  const ICOL = {piano: "#3a2f63", cello: "#b5652e", violao: "#d9a066", violino: "#a8462a", caixinha: "#c96a8a", synth: "#4a4a6a", xilo: "#888888", bateria: "#d9534f", cifrao: "#ffcf6b", inseto: "#e8484a", engrenagem: "#c9c3e0", ajuda: "#7ad8ff"};
  function grayOf(hex) {
    const n = parseInt(hex.slice(1), 16), l = ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255;
    const v = Math.round(58 + l * 70);
    return "#" + [v, v - 4, v + 14].map(x => clamp(x, 0, 255).toString(16).padStart(2, "0")).join("");
  }
  const iconCache = {};
  function iconCanvas(name, col, gray) {
    const key = name + col + (gray ? 1 : 0);
    if (iconCache[key]) return iconCache[key];
    const rows = ICONS[name] || ICONS.nota, cv = cnv(12, 12), c = cv.getContext("2d");
    col = col || ICOL[name] || "#ffffff";
    const map = {"#": col, d: shade(col, 0.68)};
    rows.forEach((r, y) => { for (let x = 0; x < 12; x++) { const ch = r[x]; if (!ch || ch === ".") continue;
      let f = map[ch] || FIX[ch] || col; if (gray) f = ch === "o" ? "#2a2540" : grayOf(f);
      c.fillStyle = f; c.fillRect(x, y, 1, 1); } });
    if (name === "cifrao" || name === "engrenagem" || name === "ajuda") { const s = cnv(12, 12), sc = s.getContext("2d"); sc.drawImage(cv, 1, 1); sc.globalCompositeOperation = "source-in"; sc.fillStyle = "#160f2e"; sc.fillRect(0, 0, 12, 12); sc.globalCompositeOperation = "source-over"; sc.drawImage(cv, 0, 0); return (iconCache[key] = s); }
    return (iconCache[key] = cv);
  }
  function icon(c, name, x, y, col, alpha = 1, gray = false) {
    c.globalAlpha = alpha; c.drawImage(iconCanvas(name, col, gray), Math.round(x), Math.round(y)); c.globalAlpha = 1;
  }
  const boxCache = {};
  function iconBox(name) {
    if (boxCache[name]) return boxCache[name];
    const rows = ICONS[name] || ICONS.nota; let sx = 0, sy = 0, n = 0;
    rows.forEach((r, y) => { for (let x = 0; x < 12; x++) if (r[x] && r[x] !== ".") { sx += x + 0.5; sy += y + 0.5; n++; } });
    return (boxCache[name] = {cx: Math.round(sx / n * 2) / 2, cy: Math.round(sy / n * 2) / 2});
  }
  function iconC(c, name, X, Y, col, alpha = 1, gray = false, size = 12) {
    const b = iconBox(name), k = size / 12;
    c.globalAlpha = alpha;
    c.drawImage(iconCanvas(name, col, gray), Math.round(X + 0.5 - b.cx * k), Math.round(Y + 0.5 - b.cy * k), size, size);
    c.globalAlpha = 1;
  }
  const urlCache = {};
  function iconURL(name, col, scale = 3) {
    const key = name + col + scale;
    if (urlCache[key]) return urlCache[key];
    const cv = cnv(12 * scale, 12 * scale), c = cv.getContext("2d");
    c.imageSmoothingEnabled = false; c.drawImage(iconCanvas(name, col), 0, 0, 12 * scale, 12 * scale);
    return (urlCache[key] = cv.toDataURL());
  }

  const PEOPLE = {
    crianca:  [".hhh.", "hhhhh", "hsess", ".sss.", "ccccc", "sccc.", ".ppp.", ".p.p.", ".b.b."],
    jovem:    [".hhh.", "hhhhh", "hsess", ".sss.", "..s..", "ccccc", "ccccc", "sccc.", ".ccc.", ".ppp.", ".p.p.", ".p.p.", ".b.b."],
    adulto:   [".hhh.", "hhhhh", "hsess", ".sss.", "..s..", "ccccc", "ccccc", "ccccc", "sccc.", ".ppp.", ".ppp.", ".p.p.", ".p.p.", ".b.b."],
    meia:     [".ggh.", "hhhhh", "hsess", ".sss.", "..s..", "ccccc", "ccccc", "ccccc", "sccc.", ".ppp.", ".ppp.", ".p.p.", ".p.p.", ".b.b."],
    idoso:    ["......", ".ggg..", "ggggg.", "gsess.", ".sss..", "..s...", "cccc..", "ccccc.", "cccc.k", "sccc.k", ".ppp.k", ".ppp.k", ".p.p.k", ".b.b.k"],
    parceiro: [".hhh.", "hhhhh", "hsess", "hsss.", "h.s..", "ccccc", "ccccc", "ccccc", "sccc.", ".ccc.", ".ppp.", ".p.p.", ".p.p.", ".b.b."],
    filho:    [".hh.", "hsse", ".ss.", "cccc", ".cc.", ".pp.", ".b.b"],
    cachorro: ["......oo", "......oo", "oo.ooooo", "ooooooo.", "ooooo...", ".o..o...", ".o..o..."],
    fantasma: ["...uuuuuuu...", ".uuuuuuuuuuu.", "uuUuuUuuUuuUu", "......x......", "......x......", ".fff..x......", "fffffxx......", "fefef........", "fffff........", "fffff........", "f.f.f........"]
  };
  function sprite(c, rows, x, y, col, pal) {
    for (let j = 0; j < rows.length; j++) { const r = rows[j];
      for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch === ".") continue;
        c.fillStyle = pal ? (pal[ch] || col) : col; c.fillRect(x + i, y + j, 1, 1); } }
  }

  const SCENES = {
    menu: {sky: ["#0b0820", "#130d30", "#1d1442", "#2b1c55", "#3d2766"], moon: 1, stars: 1, night: 1, react: "calmo",
      hills: ["#241a4a", "#1a1338", "#110c28"], grass: "#2e2560", leaf: ["#34497a", "#283b66", "#1d2b4d"], trunk: "#2a1d3d",
      house: {wall: "#4a3d78", roof: "#6a2d5e", trim: "#2a1f48", lit: "#ffcf6b", path: "#2a2150"}, fx: ["flies"],
      clouds: {n: 3, col: "#2e2458", sh: "#221a46", hi: "#3d3070"}, events: ["cadente", "fogos"]},
    infancia: {sky: ["#4fb8f5", "#6cc8fb", "#8fd8ff", "#b6e8ff", "#dcf6ff"], sun: "#fff3b0", react: "chuva",
      hills: ["#8fd486", "#5cb866", "#3c9450"], grass: "#a8e894", leaf: ["#7fda74", "#52b45e", "#33854a"], trunk: "#7a4b2e",
      house: {wall: "#f4d0a0", roof: "#d9534f", trim: "#8a3a3a", lit: "#ffe9a0", path: "#d8b27a"}, flowers: 1, fx: ["butterflies"],
      clouds: {n: 6, col: "#ffffff", sh: "#cfe6f5", hi: "#ffffff", mid: "#eef7fd"}, events: ["baloes", "arcoiris", "passaros", "baloes"]},
    adolescencia: {sky: ["#2a1f5c", "#6b2f7a", "#c2457a", "#f27a5e", "#ffc06b"], sun: "#ffe0a0", sunLow: 1, react: "anoitecer",
      city: {far: "#8a3f72", near: "#3a1f4f", win: ["#ffcf6b", "#ff9f6b", "#ffe9a0"], lit: 0.4},
      hills: ["#5a2c5e", "#3f1f4a", "#2a1538"], grass: "#7a3d6b", leaf: ["#8a3d6b", "#6b2f5a", "#4a1f42"], trunk: "#2a1530", fx: ["birds"],
      clouds: {n: 5, col: "#ffb08a", sh: "#c2557a", hi: "#ffe0a0", mid: "#f08a80"}, events: ["passaros", "fogos", "cadente"]},
    adulto: {sky: ["#0a0f1f", "#101a30", "#16233f", "#1d2d4d", "#26395c"], moon: 1, stars: 0.6, night: 1, react: "cidade",
      city: {far: "#1b2846", near: "#121a30", win: ["#ffd36b", "#ffe9a0", "#9ad0ff"], lit: 0.5, road: 1},
      hills: ["#1a2440", "#131b33", "#0d1326"], grass: "#22304f", leaf: ["#24365a", "#1b2a48", "#132036"], trunk: "#151a2a", fx: [],
      clouds: {n: 3, col: "#24304d", sh: "#1a2440", hi: "#33446a"}, events: ["fogos", "cadente", "fogos"]},
    meia: {sky: ["#2b2350", "#4a3570", "#7a4a85", "#b86b8a", "#e8a07a"], moon: 1, stars: 0.4, night: 1, react: "vento",
      hills: ["#4a3a6b", "#352a52", "#231c3d"], grass: "#5a4a80", leaf: ["#7a6a9a", "#5a4d80", "#3f3562"], trunk: "#2a2040",
      house: {wall: "#6a5a8a", roof: "#7a3d5e", trim: "#3a2a50", lit: "#ffcf6b", path: "#4a3d68", big: 1}, fx: ["flies"],
      clouds: {n: 5, col: "#d090a5", sh: "#8a5a85", hi: "#f6c4ac", mid: "#b07895"}, events: ["cadente", "fogos", "passaros"]},
    velhice: {sky: ["#c98a5a", "#ddaa72", "#ecc690", "#f5ddb0", "#fbeed0"], sun: "#fff4d6", sunLow: 1, react: "neve",
      hills: ["#c9a06a", "#a87d4f", "#7f5a38"], grass: "#d9b57a", leaf: ["#f08a3a", "#d0622a", "#9a3f22"], trunk: "#5a3a26",
      house: {wall: "#ecd4a6", roof: "#9a4a3a", trim: "#5a2a22", lit: "#ffe9a0", path: "#c2985e"}, bench: 1, flowers: 1, fx: ["leaves"],
      clouds: {n: 5, col: "#fff4e0", sh: "#e2bf92", hi: "#ffffff", mid: "#f6e2c4"}, events: ["arcoiris", "passaros", "baloes"]},
    epilogo: {sky: ["#020108", "#05031a", "#0a0726", "#110c33", "#1a1240"], stars: 0.25, night: 1, moon: 1, react: "calmo",
      hills: ["#0d0a20", "#09071a", "#050412"], grass: "#141030", leaf: ["#100d26", "#0c0a1e", "#080616"], trunk: "#08061a", fx: [], events: ["cadente"]}
  };

  function poly(c, pts, col) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    c.fillStyle = col;
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        const px = x + 0.5, py = y + 0.5; let ins = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) c.fillRect(x, y, 1, 1);
      }
    }
  }
  function disc(c, X, Y, r, col, a = 1) {
    c.globalAlpha = a; c.fillStyle = col;
    for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); c.fillRect(X - w, Y + y, w * 2 + 1, 1); }
    c.globalAlpha = 1;
  }
  function ring(c, cx, cy, r, col, alpha = 1, thick = 1) {
    c.globalAlpha = alpha; c.fillStyle = col;
    for (let k = 0; k < thick; k++) {
      const rr = r - k, n = Math.max(12, Math.round(rr * 7));
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2;
        c.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), 1, 1); }
    }
    c.globalAlpha = 1;
  }
  function arc(c, cx, cy, r, frac, col) {
    c.fillStyle = col; const n = Math.max(12, Math.round(r * 7));
    for (let i = 0; i < n * frac; i++) { const a = -Math.PI / 2 + i / n * Math.PI * 2;
      c.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1);
      c.fillRect(Math.round(cx + Math.cos(a) * (r - 1)), Math.round(cy + Math.sin(a) * (r - 1)), 1, 1); }
  }
  const patCache = {};
  function dither(c, col, lvl) {
    const key = col + lvl;
    if (!patCache[key]) {
      const p = cnv(4, 4), x = p.getContext("2d"); x.fillStyle = col;
      for (let i = 0; i < 16; i++) if (BAYER[i] < lvl) x.fillRect(i % 4, i >> 2, 1, 1);
      patCache[key] = p;
    }
    return c.createPattern(patCache[key], "repeat");
  }

  function makeCloud(w, pal) {
    const h = Math.round(w * 0.46), cv = cnv(w, h), c = cv.getContext("2d"), m = new Uint8Array(w * h);
    const base = h - 2, n = 3 + (rnd() * 3 | 0), span = w * 0.62, step = span / (n - 1);
    const set = (x, y) => { if (x >= 0 && y >= 0 && x < w && y <= base) m[y * w + x] = 1; };
    for (let k = 0; k < n; k++) {
      const mid = 1 - Math.abs(k / (n - 1) - 0.5) * 1.4;
      const r = Math.max(step * 0.75, h * (0.28 + 0.3 * mid + rnd() * 0.08)), cx = w * 0.19 + k * step, cy = base - r * 0.55;
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) set(Math.round(cx + x), Math.round(cy + y));
    }
    for (let y = Math.round(base - h * 0.22); y <= base; y++) for (let x = Math.round(w * 0.16); x < w * 0.84; x++) set(x, y);
    const Mk = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x];
    for (let it = 0; it < 4; it++) {
      const kill = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Mk(x, y) && (!Mk(x - 1, y) || !Mk(x + 1, y)) && (!Mk(x, y - 1) || !Mk(x, y + 1))) kill.push(y * w + x);
      kill.forEach(i => m[i] = 0);
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Mk(x, y)) {
      let col = pal.col;
      if (!Mk(x, y + 2) || y >= base - 1) col = pal.sh;
      else if (!Mk(x, y + 4) && pal.mid) col = pal.mid;
      else if (!Mk(x, y - 1) || (!Mk(x - 1, y - 1) && !Mk(x + 1, y - 2))) col = pal.hi;
      c.fillStyle = col; c.fillRect(x, y, 1, 1);
    }
    return cv;
  }

  const M = 12;

  function build(kind, W, H, who) {
    if (kind === "livre") return buildStage(W, H, who);
    const S = SCENES[kind] || SCENES.menu;
    seed = 11 + kind.length * 7;
    const LW = W + M * 2;
    const sky = cnv(W, H), far = cnv(LW, H), mid = cnv(LW, H), near = cnv(LW, H);
    const cs = sky.getContext("2d"), cf = far.getContext("2d"), cm = mid.getContext("2d"), cn = near.getContext("2d");
    const sc = {S, W, H, LW, kind, sky, far, mid, near, stars: [], wins: [], hwins: [], people: [], grown: [], newStars: [], clouds: [], dark: [],
      events: [], parts: [], drops: [], flakes: [], leavesOut: [], smoke: [], cars: [], blades: [], st: {bad: 0, good: 0, cam: 0, rain: 0}, stormy: false};
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = y / (H * 0.85) * (S.sky.length - 1) + (BAYER[(y % 4) * 4 + x % 4] / 16 - 0.5);
      cs.fillStyle = S.sky[clamp(Math.round(t), 0, S.sky.length - 1)]; cs.fillRect(x, y, 1, 1);
    }
    if (who && who.life) {
      const life = who.life, hits = life.filter(l => l[2]).length, CATS = (window.DATA || {}).CATS || {};
      const hitL = life.filter(l => l[2]), want = Math.min(40, Math.ceil(hitL.length / 6));
      for (let i = 0; i < want; i++) {
        const l = hitL[Math.floor(i * hitL.length / want)];
        for (let tries = 0; tries < 30; tries++) {
          const x = 4 + rnd() * (W - 8), y = 4 + rnd() * H * 0.5;
          if (sc.stars.some(o => o.col && Math.hypot(o.x - x, o.y - y) < 14)) continue;
          sc.stars.push({x: x | 0, y: y | 0, p: rnd() * 6.28, s: rnd(), col: (CATS[l[1]] || {}).col}); break;
        }
      }
      sc.lifeRatio = life.length ? hits / life.length : 0;
    }
    if (S.stars || S.moon) {
      const n = Math.round(W * H / 180 * (S.stars ?? 1) * (sc.lifeRatio ?? 1));
      for (let i = 0; i < n; i++) sc.stars.push({x: rnd() * W | 0, y: rnd() * H * 0.6 | 0, p: rnd() * 6.28, s: rnd()});
    }
    const orb = (r, col, glow, craters) => {
      const g = 5, cv = cnv((r + g) * 2 + 1, (r + g) * 2 + 1), c = cv.getContext("2d"), o = r + g;
      for (let y = -o; y <= o; y++) for (let x = -o; x <= o; x++) {
        const d = x * x + y * y;
        if (d <= r * r) {
          let f = col;
          if (craters && ((x + 3) ** 2 + (y - 2) ** 2 < 10 || (x - 4) ** 2 + (y + 4) ** 2 < 5 || (x + 1) ** 2 + (y + 5) ** 2 < 3)) f = shade(col, 0.82);
          else if (x + y > r * 0.9) f = shade(col, 0.9);
          else if (x + y < -r * 0.9) f = mix(col, "#ffffff", 0.5);
          c.fillStyle = f; c.fillRect(o + x, o + y, 1, 1);
        } else if (d <= (r + g) ** 2 && BAYER[((y + 40) % 4) * 4 + (x + 40) % 4] < (d <= (r + 2) ** 2 ? 8 : 3)) { c.fillStyle = glow; c.fillRect(o + x, o + y, 1, 1); }
      }
      return cv;
    };
    if (S.moon) sc.orb = {cv: orb(9, "#f4ecd8", S.sky[3], 1), x: Math.round(W * 0.84), y: Math.round(H * 0.15), moon: 1};
    if (S.sun) sc.orb = {cv: orb(S.sunLow ? 15 : 11, S.sun, mix(S.sun, S.sky[2], 0.5)), x: Math.round(W * 0.8), y: Math.round(S.sunLow ? H * 0.5 : H * 0.17)};

    const hillY = (x, k) => { const xs = x - M; return [
      H * 0.6 + Math.sin(xs / 37) * 6 + Math.sin(xs / 13) * 2,
      H * 0.7 + Math.sin(xs / 51 + 2) * 8 + Math.sin(xs / 17) * 2,
      H * 0.8 - Math.max(0, 22 - Math.abs(xs - W * 0.5) / 4) + Math.sin(xs / 23) * 1.5][k]; };
    sc.hillY = hillY;
    const hill = (c, k, col, top) => {
      for (let x = 0; x < LW; x++) {
        const y0 = Math.round(hillY(x, k));
        c.fillStyle = col; c.fillRect(x, y0, 1, H - y0);
        c.fillStyle = top; c.fillRect(x, y0, 1, 1);
        for (let y = y0 + 2; y < H; y++) { const dd = (y - y0) / (H - y0 + 1);
          if (BAYER[(y % 4) * 4 + (x % 4)] < dd * 9) { c.fillStyle = shade(col, 0.86); c.fillRect(x, y, 1, 1); } }
      }
    };
    if (!S.city) hill(cf, 0, S.hills[0], shade(S.hills[0], 1.12));
    if (S.city) {
      const base = Math.round(H * 0.68);
      let x = -(rnd() * 6 | 0);
      while (x < LW) {
        const bw = 9 + (rnd() * 10 | 0), bh = Math.round(24 + rnd() * H * 0.3), by = base - bh;
        cf.fillStyle = S.city.far; cf.fillRect(x, by, bw, H - by);
        cf.fillStyle = shade(S.city.far, 1.12);
        for (let wy = by + 4; wy < base - 2; wy += 5) for (let wx = x + 2; wx < x + bw - 2; wx += 3) if (rnd() < 0.3) cf.fillRect(wx, wy, 1, 2);
        x += bw;
      }
      x = -(rnd() * 8 | 0);
      const blds = [];
      while (x < LW) { const bw = 12 + (rnd() * 12 | 0), d = 3 + (rnd() * 3 | 0); blds.push({x, bw, d, bh: Math.round(16 + rnd() * H * 0.27)}); x += bw + d; }
      for (const b of blds) {
        const col = S.city.near, by = base - b.bh, lit = shade(col, 1.15), side = shade(col, 0.7), top = shade(col, 1.25);
        for (let i = 1; i <= b.d; i++) { cm.fillStyle = side; cm.fillRect(b.x + b.bw - 1 + i, by - i, 1, H - by + i); }
        for (let i = 1; i <= b.d; i++) { cm.fillStyle = top; cm.fillRect(b.x + i, by - i, b.bw - 1, 1); }
        cm.fillStyle = col; cm.fillRect(b.x, by, b.bw, H - by);
        cm.fillStyle = lit; for (let y = by; y < H; y++) if (BAYER[(y % 4) * 4 + (b.x % 4)] > (y - by) / (H - by) * 22) cm.fillRect(b.x, y, 1, 1);
        cm.fillStyle = shade(col, 1.15); cm.fillRect(b.x, by, b.bw, 1);
        const r = rnd();
        if (r < 0.22) { cm.fillStyle = side; cm.fillRect(b.x + (b.bw >> 1), by - b.d - 6, 1, 6); sc.wins.push({x: b.x + (b.bw >> 1), y: by - b.d - 7, beacon: 1}); }
        else if (r < 0.42) { cm.fillStyle = side; cm.fillRect(b.x + 3, by - 5, 4, 4); cm.fillStyle = col; cm.fillRect(b.x + 3, by - 5, 3, 3); cm.fillRect(b.x + 4, by - 7, 1, 2); }
        const wEnd = S.city.road ? base - 3 : H - 2;
        for (let wy = by + 3; wy < wEnd; wy += 4) for (let wx = b.x + 2; wx < b.x + b.bw - 2; wx += 3) {
          cm.fillStyle = shade(col, 0.6); cm.fillRect(wx, wy, 2, 2);
          sc.wins.push({x: wx, y: wy, th: rnd(), col: S.city.win[rnd() * S.city.win.length | 0], fl: rnd() < 0.05 ? rnd() * 100 : 0});
        }
        for (let wy = by + 3; wy < wEnd; wy += 4) for (let i = 2; i < b.d; i += 2) { cm.fillStyle = shade(side, 0.8); cm.fillRect(b.x + b.bw - 1 + i, wy - i, 1, 2); }
      }
      if (S.city.road) {
        cm.fillStyle = S.hills[1]; cm.fillRect(0, base + 8, LW, H - base - 8);
        cm.fillStyle = "#2a2d3a"; cm.fillRect(0, base + 8, LW, 1);
        cm.fillStyle = "#1a1c26"; cm.fillRect(0, base, LW, 8);
        cm.fillStyle = "#2a2d3a"; cm.fillRect(0, base, LW, 1);
        cm.fillStyle = "#6a6a5a"; for (let rx = 0; rx < LW; rx += 8) cm.fillRect(rx, base + 4, 4, 1);
        sc.road = base;
        for (let k = 0; k < 8; k++) sc.cars.push({x: rnd() * LW, lane: k % 2, v: 18 + rnd() * 14, col: ["#c94a4a", "#4a7ac9", "#d9d9d9", "#e8c34a", "#6ac98a"][k % 5], k});
      }
    } else hill(cm, 1, S.hills[1], shade(S.hills[1], 1.12));
    hill(cn, 2, S.hills[2], S.grass);
    for (let x = 0; x < LW; x++) { const y0 = Math.round(hillY(x, 2)); cn.fillStyle = S.grass; if (x % 5 === 0 || x % 7 === 0) cn.fillRect(x, y0 - 1, 1, 1); }
    if (S.flowers) for (let i = 0; i < LW / 5; i++) {
      const fx = rnd() * LW | 0, fy = Math.round(hillY(fx, 2)) + 2 + (rnd() * (H * 0.16) | 0);
      cn.fillStyle = ["#ffffff", "#ffe066", "#ff8fb1"][i % 3]; cn.fillRect(fx, fy, 1, 1);
    }
    if (S.react === "neve") {
      sc.snow = cnv(LW, H); const c = sc.snow.getContext("2d");
      for (let x = 0; x < LW; x++) { const y0 = Math.round(hillY(x, 2));
        c.fillStyle = "#ffffff"; c.fillRect(x, y0 - (x % 3 === 0 ? 1 : 0), 1, 3);
        c.fillStyle = "#e8eef8"; for (let y = y0 + 3; y < H; y++) if (BAYER[(y % 4) * 4 + x % 4] < 7) c.fillRect(x, y, 1, 1); }
    }

    const cx0 = M + Math.round(W * 0.5);
    if (S.house) {
      const P = S.house, k = P.big ? 1.3 : 1, fw = Math.round(16 * k), wh = Math.round(11 * k), gh = Math.round(fw / 2), D = Math.round(5 * k);
      let hx = M + Math.round(W * 0.78);
      if (hx + fw + D * 2 > LW - 4) hx = LW - fw - D * 2 - 4;
      let gy = 0; for (let x = hx; x < hx + fw + D * 2; x++) gy = Math.max(gy, Math.round(hillY(x, 2)));
      const base = gy + 1, top = base - wh;
      const door = hx + Math.round(fw * 0.62);
      for (let y = base; y < H; y++) {
        const dy = y - base, cxp = door + 1 - dy * 0.9 + Math.sin(dy / 6) * 2, hw = 1.5 + dy * 0.32;
        for (let x = Math.round(cxp - hw); x <= Math.round(cxp + hw); x++) {
          cn.fillStyle = BAYER[(y % 4) * 4 + (x & 3)] < 3 ? shade(P.path, 0.8) : (x === Math.round(cxp - hw) ? shade(P.path, 0.88) : P.path);
          cn.fillRect(x, y, 1, 1);
        }
      }
      cn.fillStyle = shade(S.hills[2], 0.8); cn.fillRect(hx - 2, base - 1, fw + D * 2 + 3, 3);
      const side = shade(P.wall, 0.72), roofL = P.roof, roofR = shade(P.roof, 0.78);
      poly(cn, [[hx + fw, top], [hx + fw + D * 2, top - D], [hx + fw + D * 2, base - D], [hx + fw, base]], side);
      const ax = hx + fw / 2, ay = top - gh;
      poly(cn, [[hx - 1, top + 1], [ax, ay - 1], [ax + D * 2, ay - 1 - D], [hx - 1 + D * 2, top + 1 - D]], roofL);
      poly(cn, [[ax, ay - 1], [hx + fw + 1, top + 1], [hx + fw + 1 + D * 2, top + 1 - D], [ax + D * 2, ay - 1 - D]], roofR);
      cn.fillStyle = shade(P.roof, 0.65);
      for (let i = 2; i < D * 2; i += 3) for (let s = 0; s <= gh; s += 2) cn.fillRect(Math.round(ax + s + i), Math.round(ay + s - i / 2), 1, 1);
      cn.fillStyle = P.wall; cn.fillRect(hx, top, fw, wh + 1);
      poly(cn, [[hx, top + 0.5], [ax, ay + 0.5], [hx + fw, top + 0.5]], P.wall);
      cn.fillStyle = P.trim;
      for (let s = 0; s <= gh + 1; s++) { cn.fillRect(Math.round(ax - s) - 1, ay - 1 + s, 2, 1); cn.fillRect(Math.round(ax + s), ay - 1 + s, 2, 1); }
      cn.fillRect(hx, base, fw, 1);
      const dw = Math.max(3, Math.round(4 * k)), dh = Math.round(7 * k);
      cn.fillStyle = P.trim; cn.fillRect(door - 1, base - dh - 1, dw + 2, dh + 1);
      cn.fillStyle = shade(P.trim, 1.4); cn.fillRect(door, base - dh, dw, dh);
      cn.fillStyle = "#ffcf6b"; cn.fillRect(door + dw - 1, base - (dh >> 1), 1, 1);
      sc.hwins.push({x: hx + 2, y: top + 2, w: 4, h: 4, col: P.lit});
      sc.hwins.push({x: hx + fw + 3, y: top + 1, w: 2, h: 4, col: P.lit, side: 1});
      if (P.big) sc.hwins.push({x: hx + fw + D * 2 - 4, y: top + 3 - D, w: 2, h: 4, col: P.lit, side: 1});
      sc.hwins.push({x: Math.round(ax) - 1, y: ay + Math.round(gh * 0.45), w: 2, h: 2, col: P.lit});
      sc.houseWall = P.wall; sc.houseTrim = P.trim;
      const chx = Math.round(ax + D + 3), chy = Math.round(ay - D / 2 + 1);
      cn.fillStyle = shade(P.trim, 1.1); cn.fillRect(chx, chy - 6, 3, 6);
      cn.fillStyle = shade(P.trim, 0.8); cn.fillRect(chx + 3, chy - 7, 1, 6);
      cn.fillStyle = shade(P.trim, 1.3); cn.fillRect(chx - 1, chy - 7, 5, 1);
      sc.chimney = {x: chx + 1, y: chy - 8};
    }
    const tx = cx0 + 22, ty = Math.round(hillY(tx, 2));
    for (let x = -9; x <= 12; x++) for (let y = -1; y <= 2; y++) if (x * x / 100 + y * y / 4 <= 1 && BAYER[((y + 4) % 4) * 4 + ((x + 12) % 4)] < 8) { cn.fillStyle = shade(S.hills[2], 0.7); cn.fillRect(tx + 1 + x, ty + y + 1, 1, 1); }
    cn.fillStyle = S.trunk; cn.fillRect(tx, ty - 22, 3, 23);
    cn.fillStyle = shade(S.trunk, 1.35); cn.fillRect(tx + 2, ty - 22, 1, 23);
    cn.fillStyle = shade(S.trunk, 0.75); cn.fillRect(tx, ty - 22, 1, 23);
    cn.fillStyle = S.trunk;
    [[-1, -15, -6, -22], [3, -17, 9, -25], [1, -21, -2, -32], [2, -22, 6, -34], [-1, -18, -9, -27]].forEach(([x0, y0, x1, y1]) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let s = 0; s <= n; s++) cn.fillRect(Math.round(tx + x0 + (x1 - x0) * s / n), Math.round(ty + y0 + (y1 - y0) * s / n), 1, 1);
    });
    cn.fillRect(tx - 2, ty, 7, 1);
    {
      const cw = 36, chh = 30, m = new Uint8Array(cw * chh);
      [[18, 15, 11], [10, 17, 8], [26, 17, 8], [18, 8, 8], [12, 10, 6], [25, 10, 6]].forEach(([ox, oy, r]) => {
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) { const X = ox + x, Y = oy + y; if (X >= 0 && Y >= 0 && X < cw && Y < chh) m[Y * cw + X] = 1; } });
      const Mm = (x, y) => x >= 0 && y >= 0 && x < cw && y < chh && m[y * cw + x];
      const cv = cnv(cw, chh), c = cv.getContext("2d");
      for (let y = 0; y < chh; y++) for (let x = 0; x < cw; x++) if (Mm(x, y)) {
        const edgeTR = !Mm(x + 1, y - 1) || !Mm(x + 2, y - 2), edgeBL = !Mm(x - 2, y + 2) || !Mm(x, y + 3);
        let f = S.leaf[1];
        if (edgeBL) f = S.leaf[2]; else if (edgeTR) f = S.leaf[0];
        else if (BAYER[(y % 4) * 4 + x % 4] < 3) f = S.leaf[2];
        else if (BAYER[(y % 4) * 4 + x % 4] > 13) f = S.leaf[0];
        c.fillStyle = f; c.fillRect(x, y, 1, 1);
      }
      sc.canopy = {cv, x: tx + 1 - 18, y: ty - 44};
    }
    if (S.bench) { const bx = tx - 22, by = Math.round(hillY(bx, 2));
      cn.fillStyle = "#4a2e1a"; cn.fillRect(bx + 1, by - 3, 1, 4); cn.fillRect(bx + 12, by - 3, 1, 4); cn.fillRect(bx + 3, by - 4, 1, 2); cn.fillRect(bx + 14, by - 4, 1, 2);
      cn.fillStyle = "#8a5a32"; cn.fillRect(bx, by - 5, 14, 1); cn.fillRect(bx + 2, by - 6, 14, 1);
      cn.fillStyle = "#6a4428"; cn.fillRect(bx + 2, by - 10, 14, 1); cn.fillRect(bx + 2, by - 8, 14, 1); cn.fillRect(bx + 2, by - 10, 1, 4); cn.fillRect(bx + 15, by - 10, 1, 4); }

    const px = cx0 - 6, ground = x => Math.round(hillY(x, 2)) + 1;
    if (who && who.age) {
      const pal = {h: who.hair || "#3a2418", s: "#e8b796", e: "#2a1830", c: who.shirt || "#ff7aa8", p: "#3b5fa8", b: "#1a1433", g: "#d8d4e0", k: "#6a4428"};
      const body = PEOPLE[who.age] || PEOPLE.crianca;
      sc.people.push({rows: body, x: px, y: ground(px + 2) - body.length, pal, main: 1});
      if (who.partner) { const b = PEOPLE[who.age === "idoso" ? "idoso" : "parceiro"], qx = px - 8;
        sc.people.push({rows: b, x: qx, y: ground(qx + 2) - b.length, pal: {...pal, h: who.age === "idoso" || who.age === "meia" ? "#d8d4e0" : "#7a3b1e", c: "#5fd3c0", p: "#4a3a6b"}, d: 0.15}); }
      if (who.child) { const b = PEOPLE.filho, qx = px + 8;
        sc.people.push({rows: b, x: qx, y: ground(qx + 2) - b.length, pal: {...pal, h: "#5a3420", c: "#ffd36b", p: "#3b5fa8"}, d: 0.08}); }
      if (who.pet) { const b = PEOPLE.cachorro, qx = px - (who.partner ? 18 : 10);
        sc.people.push({rows: b, x: qx, y: ground(qx + 4) - b.length, pal: {o: "#c98a4a"}, d: 0.22}); }
    }
    const cp = S.clouds || {n: 0, col: "#ffffff", sh: "#dddddd", hi: "#ffffff"};
    const spr = []; for (let k = 0; k < 5; k++) spr.push(makeCloud(30 + (rnd() * 30 | 0), cp));
    for (let k = 0; k < cp.n; k++) sc.clouds.push({x: rnd() * W, y: 3 + rnd() * H * 0.3, cv: spr[k % 5], v: 1.2 + rnd() * 2.5});
    const darkPal = S.react === "anoitecer" ? {col: "#5a4a72", sh: "#3a2f52", hi: "#7a6a90", mid: "#4a3d62"} :
      S.react === "cidade" ? {col: "#3a3f52", sh: "#262a38", hi: "#4a5068", mid: "#30354a"} : {col: "#6e7186", sh: "#44465a", hi: "#8a8da2", mid: "#5a5d72"};
    for (let k = 0; k < 9; k++) sc.dark.push({x: rnd() * (W + 60) - 30, y: -4 + rnd() * H * 0.28, cv: makeCloud(40 + (rnd() * 34 | 0), darkPal), v: 2 + rnd() * 3, th: k / 9});
    if (sc.orb) sc.cover = makeCloud(Math.round(sc.orb.cv.width * 2.2), darkPal);
    for (let x = -30; x < W + 30; x += 2 + (rnd() * 3 | 0)) sc.blades.push({x, h: 2 + (rnd() * 5 | 0), ph: rnd() * 6, col: rnd() < 0.5 ? S.grass : shade(S.hills[2], 1.2)});
    if (kind === "epilogo") cemetery(sc);
    return sc;
  }

  function event(sc, lvl) {
    let list = (sc.S.events || []).slice();
    if (sc.st.rain > 0.1) list = list.filter(k => k !== "passaros" && k !== "baloes");
    if (!list.length) return null;
    const kind = list[lvl % list.length];
    sc.events.push({kind, t: 0, lvl, parts: []});
    return kind;
  }
  function grow(sc) {
    if (sc.stage) return;
    if (sc.S.night) { if (sc.newStars.length < 140) sc.newStars.push({x: Math.random() * sc.W | 0, y: Math.random() * sc.H * 0.5 | 0, t: 0}); }
    else if (sc.grown.length < 160) {
      const x = M + (Math.random() * sc.W | 0);
      sc.grown.push({x, y: Math.round(sc.hillY(x, 2)) + 3 + (Math.random() * 12 | 0), t: 0, col: ["#ffffff", "#ffe066", "#ff8fb1", "#b49cff", "#7ad8ff"][Math.random() * 5 | 0]});
    }
  }

  let pointer = 0, camOn = true;
  const setPointer = v => { pointer = clamp(v, -1, 1); };
  const setCamera = on => { camOn = !!on; };
  function resetParts() {}

  function animate(c, sc, t, dt, wx = {}) {
    if (sc.stage) return drawStage(c, sc, t, dt, wx);
    const S = sc.S, W = sc.W, H = sc.H, st = sc.st, R = S.react;
    const mood = R === "calmo" ? 0.35 : (wx.mood ?? 0.35);
    const tb = clamp((0.3 - mood) / 1.1), tg = clamp((mood - 0.45) / 0.5);
    st.bad += (tb - st.bad) * Math.min(1, dt * 1.2); st.good += (tg - st.good) * Math.min(1, dt * 1.2);
    const bad = st.bad, good = st.good;
    const camT = camOn ? clamp(Math.sin(t / 7000) * 0.35 + pointer * 0.75, -1, 1) * M : 0;
    st.cam += (camT - st.cam) * Math.min(1, dt * 2);
    const oF = Math.round(-M - st.cam * 0.25), oM = Math.round(-M - st.cam * 0.55), oN = Math.round(-M - st.cam);
    let rain = 0, skyTint = null, skyA = 0, dim = 0, dimCol = "#14142a", starA = 1, sunDrop = 0, sunA = 1, cover = 0, darkN = bad, fog = 0, lit = 1, wind = 0.15, snow = 0, leafLoss = 0, warm = 0;
    if (R === "chuva") {
      cover = clamp(bad * 1.5); sunA = 1 - clamp((bad - 0.5) * 2.5); rain = clamp((bad - 0.4) * 1.7);
      skyTint = "#8a90a2"; skyA = bad * 0.7; dim = bad * 0.32; darkN = clamp(bad * 1.3); warm = good; wind = 0.2 + bad * 0.8;
    } else if (R === "anoitecer") {
      sunDrop = bad * H * 0.32; skyTint = "#120c30"; skyA = bad * 0.8; dim = bad * 0.38; dimCol = "#0a0820"; starA = bad; darkN = clamp(bad * 1.1);
      lit = clamp(1 - bad * 0.95 + good * 0.3, 0.03, 1.4); warm = good;
    } else if (R === "cidade") {
      fog = bad; starA = 1 - bad * 0.9; sunA = 1 - clamp(bad * 1.3); lit = clamp(0.7 - bad * 0.8 + good * 0.5, 0, 1.3); darkN = bad * 0.6;
      if (bad > 0.75) lit *= 0.25;
    } else if (R === "vento") {
      wind = 0.2 + bad * 2.2; leafLoss = clamp(bad * 1.2); darkN = clamp(bad * 1.2); cover = clamp(bad * 1.3); sunA = 1 - clamp((bad - 0.4) * 2);
      dim = bad * 0.3; dimCol = "#1a2040"; warm = good * 0.7;
    } else if (R === "neve") {
      snow = clamp((bad - 0.1) * 1.4); skyTint = "#b8bcc8"; skyA = bad * 0.75; dim = bad * 0.22; dimCol = "#2a3050"; cover = clamp(bad * 1.2);
      sunA = 1 - clamp((bad - 0.45) * 2); darkN = clamp(bad * 1.1); warm = good;
    }
    st.rain = rain; sc.stormy = R === "chuva" && rain > 0.6;
    c.drawImage(sc.sky, 0, 0);
    if (skyTint && skyA > 0.01) { c.globalAlpha = skyA; c.fillStyle = skyTint; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    for (const s of sc.stars) {
      const a = Math.sin(t / 700 + s.p);
      if (a < -0.3) continue;
      c.globalAlpha = clamp((0.4 + 0.6 * Math.max(0, a)) * (s.col ? 1 : starA) + good * 0.2);
      c.fillStyle = s.col || (a > 0.8 && s.s > 0.85 ? "#ffcf6b" : "#f4ecd8"); c.fillRect(s.x, s.y, 1, 1);
      if ((s.col && a > 0.6) || (s.s > 0.93 && a > 0.7)) { c.fillRect(s.x - 1, s.y, 3, 1); c.fillRect(s.x, s.y - 1, 1, 3); }
    }
    for (const s of sc.newStars) {
      s.t += dt; c.globalAlpha = Math.min(1, s.t * 2) * (0.6 + 0.4 * Math.sin(t / 300 + s.x)) * starA;
      c.fillStyle = "#ffe9a0"; c.fillRect(s.x, s.y, 1, 1);
      if (s.t < 0.6) { c.fillRect(s.x - 1, s.y, 3, 1); c.fillRect(s.x, s.y - 1, 1, 3); }
    }
    c.globalAlpha = 1;
    if (sc.orb) {
      const o = sc.orb, w = o.cv.width, ox = o.x - (w >> 1), oy = Math.round(o.y + sunDrop + Math.sin(t / 2000) * 0.5) - (w >> 1);
      c.globalAlpha = clamp(sunA); c.drawImage(o.cv, ox, oy); c.globalAlpha = 1;
      if (cover > 0.01 && sc.cover) {
        const cw = sc.cover.width, cx = Math.round(lerp(o.x - cw * 1.6, o.x - cw / 2, cover)), cy = Math.round(o.y + sunDrop - sc.cover.height * 0.45);
        c.globalAlpha = clamp(cover * 2); c.drawImage(sc.cover, cx, cy); c.globalAlpha = 1;
      }
    }
    for (const cl of sc.clouds) {
      cl.x += cl.v * dt * (1 + wind); if (cl.x > W + 4) cl.x = -cl.cv.width - 4;
      c.globalAlpha = 1 - bad * 0.5; c.drawImage(cl.cv, Math.round(cl.x), Math.round(cl.y));
    }
    for (const cl of sc.dark) {
      cl.x += cl.v * dt * (1 + wind); if (cl.x > W + 4) cl.x = -cl.cv.width - 4;
      const a = clamp((darkN - cl.th) * 4);
      if (a > 0.01) { c.globalAlpha = a; c.drawImage(cl.cv, Math.round(cl.x), Math.round(cl.y)); }
    }
    c.globalAlpha = 1;
    drawEvents(c, sc, t, dt);
    c.drawImage(sc.far, oF, 0);
    c.drawImage(sc.mid, oM, 0);
    for (const w of sc.wins) {
      if (w.beacon) { if (Math.sin(t / 400) > 0.2) { c.fillStyle = "#ff4a4a"; c.fillRect(w.x + oM, w.y, 1, 1); } continue; }
      let on = w.th < (S.city.lit * lit);
      if (on && w.fl && Math.sin(t / 900 + w.fl) > 0.85) on = false;
      if (on) { c.fillStyle = w.col; c.fillRect(w.x + oM, w.y, 2, 2); }
    }
    if (sc.road) {
      const want = Math.round((2 + good * 6) * (1 - bad * 0.8));
      for (const car of sc.cars) {
        if (car.k >= want) continue;
        const dir = car.lane ? -1 : 1, sp = car.v * (1 - bad * 0.7);
        car.x += dir * sp * dt; if (car.x > sc.LW + 10) car.x = -10; if (car.x < -10) car.x = sc.LW + 10;
        const x = Math.round(car.x) + oM, y = sc.road + (car.lane ? 1 : 5) - 1;
        c.fillStyle = car.col; c.fillRect(x, y, 7, 2); c.fillRect(x + 2, y - 1, 3, 1);
        c.fillStyle = "#9ad0ff"; c.fillRect(x + (dir > 0 ? 4 : 2), y - 1, 1, 1);
        c.fillStyle = "#ffe9a0"; c.fillRect(dir > 0 ? x + 7 : x - 1, y, 1, 1);
        c.globalAlpha = 0.25; c.fillRect(dir > 0 ? x + 8 : x - 5, y, 4, 1); c.globalAlpha = 1;
        c.fillStyle = "#ff3a3a"; c.fillRect(dir > 0 ? x : x + 6, y, 1, 1);
      }
    }
    if (fog > 0.02) {
      if (!sc.fogB) {
        sc.fogB = [];
        for (let k = 0; k < 3; k++) {
          const w = W * 2, h = 40, f = cnv(w, h), x = f.getContext("2d"), ph = k * 2.1;
          for (let i = 0; i < w; i++) {
            const per = Math.PI * 2 / w;
            const top = 8 + Math.round(3 * Math.sin(i * per * 6 + ph) + 2 * Math.sin(i * per * 17 + ph * 3));
            x.fillStyle = "#7a87a2"; x.fillRect(i, top + 2, 1, h);
            x.fillStyle = "#8e9ab4"; if ((i + top) % 2 === 0) x.fillRect(i, top, 1, 1); x.fillRect(i, top + 1, 1, 1);
          }
          sc.fogB.push({cv: f, x: 0, v: 2 + k * 1.5, k});
        }
      }
      const gy = Math.round(H * 0.6);
      for (const b of sc.fogB) {
        b.x = (b.x + b.v * dt) % b.cv.width;
        const rise = Math.round(fog * (14 + b.k * 10)), y = gy - rise + b.k * 7 + Math.round(Math.sin(t / 2600 + b.k) * 1.5);
        c.globalAlpha = clamp(fog * 1.3 - b.k * 0.2) * (0.42 - b.k * 0.06);
        c.drawImage(b.cv, Math.round(b.x) - b.cv.width, y); c.drawImage(b.cv, Math.round(b.x), y);
      }
      c.globalAlpha = 1;
    }
    c.drawImage(sc.near, oN, 0);
    if (sc.cem) drawCem(c, sc, t, dt, oN);
    if (snow > 0.01 && sc.snow) { c.globalAlpha = clamp(snow * 1.3); c.drawImage(sc.snow, oN, 0); c.globalAlpha = 1; }
    const darkOut = S.night || dim > 0.12 || sunDrop > H * 0.12;
    for (const w of sc.hwins) {
      c.fillStyle = darkOut ? w.col : shade(sc.houseWall || "#888888", 0.55);
      c.fillRect(w.x + oN, w.y, w.w, w.h);
      if (!w.side && w.w >= 4) { c.fillStyle = sc.houseTrim; c.fillRect(w.x + oN + (w.w >> 1), w.y, 1, w.h); c.fillRect(w.x + oN, w.y + (w.h >> 1), w.w, 1); }
      if (darkOut && !w.side && w.w >= 4) { c.globalAlpha = 0.18; c.fillStyle = w.col; c.fillRect(w.x + oN - 1, w.y + w.h, w.w + 2, 3); c.globalAlpha = 1; }
    }
    if (sc.chimney) {
      if (Math.random() < dt * 4) sc.smoke.push({x: sc.chimney.x, y: sc.chimney.y, t: 0});
      for (let k = sc.smoke.length - 1; k >= 0; k--) {
        const p = sc.smoke[k]; p.t += dt; p.y -= 5 * dt; p.x += (2 + wind * 10) * dt + Math.sin(p.t * 2) * 0.05;
        const a = clamp(1 - p.t / 3.2) * 0.55, r = p.t > 1.2 ? 1 : 0;
        c.globalAlpha = a; c.fillStyle = S.night ? "#8a85a8" : "#e8e4f0";
        c.fillRect(Math.round(p.x) + oN - r, Math.round(p.y) - r, 1 + r * 2, 1 + r);
        if (p.t > 3.2) sc.smoke.splice(k, 1);
      }
      c.globalAlpha = 1;
    }
    if (sc.canopy) {
      const sway = Math.round(Math.sin(t / (900 - wind * 250)) * Math.min(2, wind * 1.4));
      c.globalAlpha = 1 - leafLoss * 0.88; c.drawImage(sc.canopy.cv, sc.canopy.x + oN + sway, sc.canopy.y); c.globalAlpha = 1;
      if (sc.shed == null || leafLoss < sc.shed) sc.shed = leafLoss;
      while (leafLoss - sc.shed > 0.015) { sc.shed += 0.015; sc.leavesOut.push({x: sc.canopy.x + 4 + Math.random() * 28, y: sc.canopy.y + 4 + Math.random() * 22, t: 0, ph: Math.random() * 6, col: S.leaf[Math.random() * 3 | 0]}); }
    }
    for (const f of sc.grown) {
      f.t += dt; const g = Math.min(1, f.t * 3), x = f.x + oN;
      c.fillStyle = "#3f9a4a"; c.fillRect(x, f.y - Math.round(g * 2), 1, Math.round(g * 2) + 1);
      if (g >= 1) { c.fillStyle = f.col; c.fillRect(x, f.y - 3, 1, 1); c.fillRect(x - 1, f.y - 2, 1, 1); c.fillRect(x + 1, f.y - 2, 1, 1); c.fillStyle = "#ffe066"; c.fillRect(x, f.y - 2, 1, 1); }
    }
    const jump = wx.jump || 0;
    for (const p of sc.people) {
      const j = p.main ? jump : Math.max(0, jump - (p.d || 0) * 3) * 0.6, hop = Math.round(Math.sin(Math.min(1, j) * Math.PI) * 3), x = p.x + oN;
      c.globalAlpha = 0.35; c.fillStyle = "#000000"; c.fillRect(x - (hop ? 0 : 1), p.y + p.rows.length, p.rows[0].length + (hop ? 0 : 2), 1); c.globalAlpha = 1;
      sprite(c, p.rows, x, p.y - hop, "#c98a4a", p.pal);
    }
    const ghostA = R === "chuva" ? clamp((rain - 0.1) * 3) : R === "neve" ? clamp((snow - 0.3) * 3) : 0;
    if (ghostA > 0.01 && sc.people.length) {
      const p = sc.people[0], gx = p.x + oN - 5, gy = p.y - 6 + Math.round(Math.sin(t / 500));
      c.globalAlpha = ghostA * 0.95;
      sprite(c, PEOPLE.fantasma, gx, gy, "#ffffff", {u: "#ff6b9a", U: "#c94a7a", x: "#3a2f63", f: "#eef0ff", e: "#2a2040"});
      c.globalAlpha = 1;
    }
    const calmWeather = rain < 0.1 && snow < 0.2;
    for (const fx of S.fx) {
      const want = !calmWeather ? 0 : {flies: 10 + good * 16, butterflies: 6 + good * 12, leaves: 14 + good * 10, birds: 4 + good * 6}[fx] | 0;
      let arr = sc.parts.filter(p => p.fx === fx);
      while (arr.length < want) { const p = spawn(fx, sc, true); sc.parts.push(p); arr.push(p); }
      if (arr.length > want) { const del = new Set(arr.slice(want)); sc.parts = sc.parts.filter(p => !del.has(p)); }
    }
    for (let i = 0; i < sc.parts.length; i++) {
      const p = sc.parts[i]; p.t += dt;
      if (p.fx === "flies") { const x = p.x + Math.sin(p.t * 0.7) * 6, y = p.y + Math.sin(p.t * 1.3) * 3;
        if (Math.sin(p.t * 2 + p.ph) > -0.2) { c.fillStyle = "#d8ff7a"; c.fillRect(x | 0, y | 0, 1, 1); c.globalAlpha = 0.3; c.fillRect((x | 0) - 1, (y | 0), 3, 1); c.globalAlpha = 1; } }
      if (p.fx === "butterflies") { p.x += Math.sin(p.t * 0.8 + p.ph) * 0.3 + 0.15; p.y += Math.sin(p.t * 2.1) * 0.25;
        const open = Math.sin(p.t * 12) > 0; c.fillStyle = p.col;
        c.fillRect(p.x | 0, p.y | 0, 1, 1); if (open) { c.fillRect((p.x | 0) - 1, (p.y | 0) - 1, 1, 1); c.fillRect((p.x | 0) + 1, (p.y | 0) - 1, 1, 1); }
        if (p.x > W + 5) sc.parts[i] = spawn(p.fx, sc); }
      if (p.fx === "leaves") { p.y += 12 * dt; p.x += Math.sin(p.t * 1.5 + p.ph) * 0.4 + 5 * dt; c.fillStyle = p.col;
        c.fillRect(p.x | 0, p.y | 0, Math.sin(p.t * 4) > 0 ? 2 : 1, 1); if (p.y > H || p.x > W) sc.parts[i] = spawn(p.fx, sc); }
      if (p.fx === "birds") { p.x += 10 * dt; const f = Math.sin(p.t * 8) > 0; c.fillStyle = "#2a1538";
        c.fillRect(p.x | 0, p.y | 0, 1, 1); c.fillRect((p.x | 0) - 1, (p.y | 0) - (f ? 1 : 0), 1, 1); c.fillRect((p.x | 0) + 1, (p.y | 0) - (f ? 1 : 0), 1, 1);
        if (p.x > W + 4) sc.parts[i] = spawn(p.fx, sc); }
    }
    for (let k = sc.leavesOut.length - 1; k >= 0; k--) {
      const l = sc.leavesOut[k]; l.t += dt; l.x += (10 + wind * 22) * dt; l.y += (8 + Math.sin(l.t * 3 + l.ph) * 10) * dt;
      c.fillStyle = l.col; c.fillRect(Math.round(l.x) + oN, Math.round(l.y), Math.sin(l.t * 6) > 0 ? 2 : 1, 1);
      if (l.x > sc.LW + 4 || l.y > H) sc.leavesOut.splice(k, 1);
    }
    const wantDrops = Math.round(rain * 220);
    while (sc.drops.length < wantDrops) sc.drops.push({x: Math.random() * (W + 60), y: Math.random() * H});
    if (sc.drops.length > wantDrops) sc.drops.length = wantDrops;
    c.fillStyle = "#b4c8ec";
    for (const d of sc.drops) {
      d.y += (190 + rain * 80) * dt; d.x -= (30 + wind * 40) * dt;
      const gy = sc.hillY(Math.round(d.x - oN), 2);
      if (d.y > gy && d.y < gy + 30 && Math.random() < 0.3) { c.globalAlpha = 0.6; c.fillRect((d.x | 0) - 1, d.y | 0, 1, 1); c.fillRect((d.x | 0) + 1, d.y | 0, 1, 1); d.y = H + 1; }
      c.globalAlpha = 0.6; c.fillRect(d.x | 0, d.y | 0, 1, 3 + (rain > 0.7 ? 1 : 0));
      if (d.y > H) { d.y = -4 - Math.random() * 20; d.x = Math.random() * (W + 60); }
    }
    c.globalAlpha = 1;
    const wantFl = Math.round(snow * 200);
    while (sc.flakes.length < wantFl) sc.flakes.push({x: Math.random() * W, y: Math.random() * H, ph: Math.random() * 6, s: Math.random() < 0.3 ? 2 : 1});
    if (sc.flakes.length > wantFl) sc.flakes.length = wantFl;
    c.fillStyle = "#ffffff";
    for (const f of sc.flakes) {
      f.y += (10 + f.s * 6 + snow * 10) * dt; f.x += (Math.sin(t / 900 + f.ph) * 6 + snow * 8) * dt;
      c.globalAlpha = 0.9; c.fillRect(f.x | 0, f.y | 0, f.s, f.s);
      if (f.y > H) { f.y = -2; f.x = Math.random() * W; } if (f.x > W) f.x = 0;
    }
    c.globalAlpha = 1;
    const oG = Math.round(-st.cam * 1.6);
    for (const b of sc.blades) {
      const lean = Math.round(Math.sin(t / 600 + b.ph) * (0.5 + wind * 0.8));
      c.fillStyle = snow > 0.5 ? "#e8eef8" : b.col;
      for (let y = 0; y < b.h; y++) c.fillRect(b.x + oG + (y > b.h / 2 ? lean : 0), H - y - 1, 1, 1);
    }
    c.globalAlpha = 1;
    if (dim > 0.01) { c.globalAlpha = dim; c.fillStyle = dimCol; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (warm > 0.05) { c.globalAlpha = warm * 0.07; c.fillStyle = S.night ? "#ffcf8a" : "#fff2b0"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if ((wx.flash || 0) > 0.01) { c.globalAlpha = wx.flash * 0.65; c.fillStyle = "#e8f0ff"; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
      if (wx.flash > 0.7) drawBolt(c, sc, W, H); }
  }
  function drawBolt(c, sc, W, H) {
    if (!sc.bolt || sc.bolt.age > 0.2) { let x = W * (0.15 + Math.random() * 0.7), y = 0; const pts = [];
      while (y < H * 0.55) { pts.push([x | 0, y | 0]); x += (Math.random() - 0.5) * 8; y += 3 + Math.random() * 4; } sc.bolt = {pts, age: 0}; }
    sc.bolt.age += 0.016; c.fillStyle = "#ffffff";
    const p = sc.bolt.pts; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], n = Math.max(1, Math.abs(y1 - y0));
      for (let s = 0; s <= n; s++) c.fillRect(Math.round(x0 + (x1 - x0) * s / n), Math.round(y0 + (y1 - y0) * s / n), 1, 1); }
  }
  function spawn(fx, sc, init) {
    const r = Math.random, W = sc.W, H = sc.H;
    if (fx === "flies") return {fx, x: r() * W, y: H * 0.6 + r() * H * 0.35, t: 0, ph: r() * 6};
    if (fx === "butterflies") return {fx, x: init ? r() * W : -4, y: H * 0.5 + r() * H * 0.35, t: r() * 9, ph: r() * 6, col: ["#ffffff", "#ffe066", "#ff8fb1", "#a0e0ff"][r() * 4 | 0]};
    if (fx === "leaves") return {fx, x: init ? r() * W : r() * W * 0.7, y: init ? r() * H : -3, t: 0, ph: r() * 6, col: ["#e07a3a", "#c95a2a", "#f0a040"][r() * 3 | 0]};
    if (fx === "birds") return {fx, x: init ? r() * W : -4, y: 10 + r() * H * 0.3, t: r() * 5};
    return {fx, x: 0, y: 0, t: 0};
  }

  function drawEvents(c, sc, t, dt) {
    const W = sc.W, H = sc.H;
    for (let k = sc.events.length - 1; k >= 0; k--) {
      const e = sc.events[k]; e.t += dt;
      if (e.kind === "arcoiris") {
        const life = 8, a = Math.min(1, e.t) * Math.min(1, (life - e.t) / 1.5);
        const cols = ["#ff6b6b", "#ffa94d", "#ffe066", "#7ee081", "#7ad8ff", "#b49cff"], cxr = W * 0.5, cyr = H * 0.95, R0 = Math.min(W * 0.55, H * 0.85);
        c.globalAlpha = Math.max(0, a) * 0.55;
        cols.forEach((col, i) => { const r = R0 - i * 2; c.fillStyle = col;
          for (let s = 0; s < r * 3.2; s++) { const an = Math.PI + s / (r * 3.2) * Math.PI; c.fillRect(Math.round(cxr + Math.cos(an) * r), Math.round(cyr + Math.sin(an) * r), 1, 2); } });
        c.globalAlpha = 1;
        if (e.t > life) sc.events.splice(k, 1);
      } else if (e.kind === "baloes") {
        if (!e.parts.length) for (let i = 0; i < 5 + e.lvl * 2; i++) e.parts.push({x: W * (0.15 + Math.random() * 0.7), y: H + 8 + Math.random() * 30, v: 10 + Math.random() * 8, col: ["#ff6b6b", "#ffe066", "#7ad8ff", "#ff8fb1", "#7ee081"][i % 5], ph: Math.random() * 6});
        for (const b of e.parts) {
          b.y -= b.v * dt; const x = Math.round(b.x + Math.sin(e.t + b.ph) * 2), y = Math.round(b.y);
          disc(c, x, y, 2, b.col); c.fillStyle = "#ffffff"; c.fillRect(x - 1, y - 1, 1, 1);
          c.fillStyle = "#6a6580"; for (let s = 3; s < 9; s++) c.fillRect(x + (s % 2), y + s, 1, 1);
        }
        if (e.parts.every(b => b.y < -12)) sc.events.splice(k, 1);
      } else if (e.kind === "cadente") {
        if (!e.parts.length) for (let i = 0; i < 1 + e.lvl; i++) e.parts.push({x: W * (0.3 + Math.random() * 0.7), y: Math.random() * H * 0.2, d: i * 0.5});
        for (const s of e.parts) {
          const tt = e.t - s.d; if (tt < 0 || tt > 1.4) continue;
          const x = s.x - tt * 90, y = s.y + tt * 40;
          for (let q = 0; q < 14; q++) { c.globalAlpha = (1 - q / 14) * Math.min(1, (1.4 - tt) * 2); c.fillStyle = q < 2 ? "#ffffff" : "#ffe9a0"; c.fillRect(Math.round(x + q * 2.2), Math.round(y - q), 1, 1); }
        }
        c.globalAlpha = 1;
        if (e.t > 1.5 + e.parts.length * 0.5) sc.events.splice(k, 1);
      } else if (e.kind === "fogos") {
        const shots = 2 + e.lvl * 2;
        if (e.t < 2 + e.lvl && e.parts.length < shots * 30 && Math.random() < dt * 3) {
          const x = W * (0.15 + Math.random() * 0.7), y = H * (0.1 + Math.random() * 0.3), col = ["#ff6b9a", "#ffcf6b", "#7ad8ff", "#7ee081", "#b49cff"][Math.random() * 5 | 0];
          for (let i = 0; i < 30; i++) { const a = i / 30 * 6.28, v = 14 + Math.random() * 10; e.parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1.2, col}); }
        }
        for (const p of e.parts) { if (p.l <= 0) continue; p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 12 * dt;
          c.globalAlpha = Math.max(0, p.l); c.fillStyle = p.col; c.fillRect(p.x | 0, p.y | 0, 1, 1); }
        c.globalAlpha = 1;
        if (e.t > 3.5 + e.lvl) sc.events.splice(k, 1);
      } else if (e.kind === "confete") {
        if (!e.parts.length) for (let i = 0; i < 40 + e.lvl * 30; i++) e.parts.push({x: Math.random() * W, y: -Math.random() * H * 0.5, v: 14 + Math.random() * 18, ph: Math.random() * 6, col: ["#ff6b9a", "#ffcf6b", "#7ad8ff", "#7ee081", "#b49cff", "#ffffff"][i % 6]});
        for (const p of e.parts) { p.y += p.v * dt; const x = Math.round(p.x + Math.sin(e.t * 4 + p.ph) * 2);
          c.fillStyle = p.col; c.fillRect(x, Math.round(p.y), Math.sin(e.t * 9 + p.ph) > 0 ? 2 : 1, 1); }
        if (e.t > 6) sc.events.splice(k, 1);
      } else if (e.kind === "passaros") {
        const n = 7 + e.lvl * 3, x0 = -20 + e.t * 26, y0 = H * 0.22;
        c.fillStyle = sc.S.night ? "#0a0820" : "#2a1538";
        for (let i = 0; i < n; i++) {
          const side = i % 2 ? 1 : -1, row = Math.ceil(i / 2), x = Math.round(x0 - row * 4), y = Math.round(y0 + side * row * 3 + Math.sin(e.t * 3 + i));
          const f = Math.sin(e.t * 10 + i) > 0;
          c.fillRect(x, y, 1, 1); c.fillRect(x - 1, y - (f ? 1 : 0), 1, 1); c.fillRect(x + 1, y - (f ? 1 : 0), 1, 1);
        }
        if (x0 > W + 60) sc.events.splice(k, 1);
      }
    }
  }

  function buildStage(W, H, who) {
    seed = 777;
    const LW = W + M * 2, back = cnv(LW, H), front = cnv(LW, H), cb = back.getContext("2d"), cf = front.getContext("2d");
    const floorY = Math.round(H * 0.62), edgeY = Math.round(H * 0.8), vx = LW / 2, vy = floorY - H * 0.9;
    for (let y = 0; y < floorY; y++) for (let x = 0; x < LW; x++) {
      const fold = 0.5 + 0.5 * Math.sin(x * 0.45), lv = fold * 3 + BAYER[(y % 4) * 4 + x % 4] / 16 - y / floorY * 0.6;
      cb.fillStyle = lv > 2.6 ? "#4a1236" : lv > 1.7 ? "#36102a" : lv > 0.9 ? "#260b1f" : "#180714"; cb.fillRect(x, y, 1, 1);
    }
    for (let y = 0; y < floorY; y++) { const a = 1 - y / floorY; cb.globalAlpha = a * 0.55; cb.fillStyle = "#05030a"; cb.fillRect(0, y, LW, 1); }
    cb.globalAlpha = 1;
    for (let y = floorY; y < edgeY; y++) {
      const k = (y - floorY) / (edgeY - floorY);
      for (let x = 0; x < LW; x++) {
        const seam = Math.round((x - vx) / ((y - vy) * 0.09)), sx = vx + seam * (y - vy) * 0.09;
        let col = ["#3a2414", "#452b18", "#4f321c"][((seam % 3) + 3) % 3];
        if (Math.abs(x - sx) < 0.6) col = "#26160b";
        if (BAYER[(y % 4) * 4 + x % 4] < 2) col = shade(col, 0.85);
        cb.fillStyle = col; cb.fillRect(x, y, 1, 1);
      }
      cb.globalAlpha = (1 - k) * 0.5; cb.fillStyle = "#05030a"; cb.fillRect(0, y, LW, 1); cb.globalAlpha = 1;
    }
    cb.fillStyle = "#6a4426"; cb.fillRect(0, edgeY, LW, 1);
    cb.fillStyle = "#24140a"; cb.fillRect(0, edgeY + 1, LW, 4);
    cb.fillStyle = "#c99a3a"; for (let x = 2; x < LW; x += 10) cb.fillRect(x, edgeY + 2, 2, 1);
    cb.fillStyle = "#05030a"; cb.fillRect(0, edgeY + 5, LW, H - edgeY - 5);
    const cw = Math.round(W * 0.13);
    for (const side of [0, 1]) for (let y = 0; y < H; y++) {
      const tie = y > H * 0.55 ? (y - H * 0.55) / (H * 0.45) : 0, w = Math.round(cw * (1 - Math.sin(Math.min(1, y / (H * 0.62)) * Math.PI) * 0.35) * (1 - tie * 0.3));
      for (let i = 0; i < w; i++) {
        const x = side ? LW - 1 - i : i, f = 0.5 + 0.5 * Math.sin(i * 0.9 + y * 0.02), lv = f * 3 + BAYER[(y % 4) * 4 + x % 4] / 16;
        cf.fillStyle = i === w - 1 ? "#2a0618" : lv > 2.7 ? "#c23a5e" : lv > 1.8 ? "#9a2448" : lv > 0.9 ? "#741838" : "#4e0f26"; cf.fillRect(x, y, 1, 1);
      }
      if (Math.abs(y - Math.round(H * 0.6)) < 2) { cf.fillStyle = "#c99a3a"; const x0 = side ? LW - w - 1 : 0; cf.fillRect(x0, y, w + 1, 1); }
    }
    const vh = Math.round(H * 0.11);
    for (let x = 0; x < LW; x++) {
      const sc2 = Math.round(Math.abs(Math.sin(x * Math.PI / 18)) * 4), bot = vh + sc2;
      for (let y = 0; y < bot; y++) { const lv = (0.5 + 0.5 * Math.sin(x * 0.7)) * 3 + BAYER[(y % 4) * 4 + x % 4] / 16; cf.fillStyle = lv > 2.4 ? "#b0304f" : lv > 1.4 ? "#8a2040" : "#5e1430"; cf.fillRect(x, y, 1, 1); }
      cf.fillStyle = "#c99a3a"; cf.fillRect(x, bot, 1, 1); if (x % 4 === 0) cf.fillRect(x, bot + 1, 1, 1);
    }
    const sc = {stage: 1, kind: "livre", S: {events: ["confete", "fogos", "confete"], night: 1}, W, H, LW, back, front, floorY, edgeY, events: [], parts: [], st: {cam: 0, rain: 0, bad: 0, good: 0}, stormy: false,
      lamps: [0.22, 0.36, 0.5, 0.64, 0.78].map((k, i) => ({x: Math.round(LW * k), y: vh + 7, i})), crowd: [], band: [], spark: [], hillY: () => edgeY};
    for (let r = 0; r < 3; r++) for (let x = -4 + r * 3; x < LW + 4; x += 7 + (rnd() * 3 | 0))
      sc.crowd.push({x, y: H - 9 + r * 4 - (r === 0 ? 0 : 0), r, ph: rnd() * 6, col: ["#0c0818", "#120c22", "#18102c"][r], hair: rnd() < 0.3});
    const band = (who && who.band) || ["voce"], mid = LW / 2, ICOLS = {voce: "#f4ecd8", cello: "#ff9f6b", violao: "#7ad8ff", cordas: "#ff6b9a", caixinha: "#ffb3d1", synth: "#c9a27a", xilo: "#d9a066"};
    band.forEach((k, i) => {
      const slot = i === 0 ? 0 : (i % 2 ? -1 : 1) * Math.ceil(i / 2), x = Math.round(mid + slot * W * 0.11), depth = i === 0 ? 0.75 : 0.45 + (Math.ceil(i / 2) % 2) * 0.12;
      const y = Math.round(floorY + (edgeY - floorY) * depth);
      sc.band.push({key: k, x, y, col: ICOLS[k] || "#9b93b8", icon: k === "voce" ? "piano" : k.startsWith("batida") ? "bateria" : ({cello: "cello", violao: "violao", cordas: "violino", caixinha: "caixinha", synth: "synth", xilo: "xilo"})[k], d: i * 0.07});
    });
    sc.band.sort((a, b) => a.y - b.y);
    return sc;
  }
  const GHOST = ["..###..", ".#####.", "##o#o##", "#######", "###o###", "#######", "#######", "#.#.#.#"];
  const SKEL = ["..www..", ".wkwkw.", ".wwwww.", "..w.w..", "...w...", ".wwwww.", "w.www.w", "..www..", "..w.w..", ".ww.ww."];
  function cemetery(sc) {
    const W = sc.W, H = sc.H, LW = sc.LW, hz = Math.round(H * 0.56), cxm = LW / 2;
    sc.cem = {candles: [], ghosts: [], skels: []};
    sc.canopy = null; sc.blades = []; sc.hwins = []; sc.wins = []; sc.chimney = null; sc.people = []; sc.grown = [];
    const far = cnv(LW, H), mid = cnv(LW, H), near = cnv(LW, H), cf = far.getContext("2d"), cm = mid.getContext("2d"), cn = near.getContext("2d");
    for (let x = 0; x < LW; x++) {
      const y0 = Math.round(hz - 6 - Math.sin(x / 23) * 3 - Math.sin(x / 9 + 1) * 1.5);
      cf.fillStyle = "#0b0920"; cf.fillRect(x, y0, 1, H - y0);
      cf.fillStyle = "#16123a"; cf.fillRect(x, y0, 1, 1);
    }
    const deadTree = (c, x, y, h, col) => {
      c.fillStyle = col; c.fillRect(x, y - h, 2, h);
      const br = (bx, by, dx, len) => { for (let k = 0; k < len; k++) c.fillRect(Math.round(bx + dx * k), Math.round(by - k * 0.8), 1, 1); };
      br(x, y - h * 0.6, -1, h * 0.4); br(x + 1, y - h * 0.75, 1, h * 0.35); br(x, y - h * 0.9, -0.6, h * 0.25); br(x + 1, y - h, 0.7, h * 0.2);
    };
    deadTree(cf, Math.round(LW * 0.12), hz - 6, 26, "#0f0c28"); deadTree(cf, Math.round(LW * 0.86), hz - 7, 30, "#0f0c28"); deadTree(cf, Math.round(LW * 0.66), hz - 8, 16, "#0d0b24");
    cf.fillStyle = "#1a1640";
    for (let x = 0; x < LW; x += 3) { cf.fillRect(x, hz - 9, 1, 6); if (x % 9 === 0) { cf.fillRect(x, hz - 10, 1, 1); } }
    cf.fillRect(0, hz - 8, LW, 1); cf.fillRect(0, hz - 5, LW, 1);
    for (let y = hz - 3; y < H; y++) {
      const d = (y - hz + 3) / (H - hz + 3);
      for (let x = 0; x < LW; x++) {
        const b = BAYER[(y % 4) * 4 + x % 4] / 16, lv = d * 3 + b * 0.9;
        let col = lv > 2.6 ? "#1e2a3a" : lv > 1.8 ? "#172133" : lv > 1 ? "#11182a" : "#0c1020";
        const pw = 2 + d * W * 0.16, dx = Math.abs(x - cxm - Math.sin(d * 4) * d * 10);
        if (dx < pw) { const e = dx > pw - 1.5; col = e ? "#2a2838" : (lv + b > 2.4 ? "#4a4458" : lv > 1.5 ? "#3a3548" : "#2c283a"); }
        cm.fillStyle = col; cm.fillRect(x, y, 1, 1);
      }
    }
    const stone = ["#6a7090", "#545a78", "#3e4360", "#2a2e46"];
    const grave = (c, x, yb, s, type, withCandle) => {
      const w = Math.max(3, Math.round(8 * s)), h = Math.max(4, Math.round((type === 1 ? 14 : type === 2 ? 16 : 11) * s));
      c.globalAlpha = 0.5; c.fillStyle = "#05060e";
      for (let k = 0; k < Math.max(1, Math.round(2 * s)); k++) c.fillRect(x - Math.round(w * 0.3) + k, yb + k, w + Math.round(w * 0.6), 1);
      c.globalAlpha = 1;
      if (type === 1) {
        const bw = Math.max(1, Math.round(2 * s)), ax = x + Math.round(w / 2 - bw / 2), arm = Math.max(3, Math.round(7 * s)), ay = yb - h + Math.round(h * 0.28);
        c.fillStyle = stone[1]; c.fillRect(ax, yb - h, bw, h); c.fillRect(ax - Math.round((arm - bw) / 2), ay, arm, bw);
        c.fillStyle = stone[0]; c.fillRect(ax, yb - h, 1, h); c.fillRect(ax - Math.round((arm - bw) / 2), ay, arm, 1);
        c.fillStyle = stone[3]; c.fillRect(ax + bw - 1, yb - h + 1, 1, h - 1);
      } else {
        const tw = type === 2 ? Math.max(2, Math.round(w * 0.55)) : w;
        for (let y = 0; y < h; y++) {
          const yy = yb - h + y, wy = type === 2 ? Math.round(tw + (w - tw) * y / h) : w, r = type === 0 ? Math.min(w / 2, h / 3) : 0;
          let inset = 0; if (type === 0 && y < r) inset = Math.round(r - Math.sqrt(Math.max(0, r * r - (r - y) * (r - y))));
          const x0 = x + Math.round((w - wy) / 2) + inset, x1 = x + Math.round((w + wy) / 2) - inset;
          for (let xx = x0; xx < x1; xx++) {
            const f = (xx - x0) / Math.max(1, x1 - x0 - 1);
            c.fillStyle = f < 0.22 ? stone[0] : f > 0.78 ? stone[2] : BAYER[(yy % 4) * 4 + xx % 4] < 2 ? stone[2] : stone[1]; c.fillRect(xx, yy, 1, 1);
          }
          if (type === 2 && y === 0) { c.fillStyle = stone[0]; c.fillRect(x0 + Math.round((x1 - x0) / 2) - 1, yy - 1, 1, 1); }
        }
        if (s > 0.7 && type === 0) { c.fillStyle = stone[3]; const mx = x + Math.round(w / 2); c.fillRect(mx, yb - h + Math.round(h * 0.25), 1, Math.round(h * 0.35)); c.fillRect(mx - 1, yb - h + Math.round(h * 0.35), 3, 1);
          c.fillRect(x + 2, yb - Math.round(h * 0.3), w - 4, 1); }
      }
      if (s > 0.55) { c.fillStyle = "#151b2c"; c.fillRect(x - 1, yb, w + 2, Math.max(1, Math.round(s * 1.5))); }
      if (withCandle) sc.cem.candles.push({x: x + w + 1, y: yb - 1, s, ph: rnd() * 6});
    };
    const rows = [];
    for (let r = 0; r < 7; r++) rows.push(0.08 + r * 0.15);
    const layerFor = d => d < 0.35 ? cm : cn;
    for (const d0 of rows) {
      const d = d0, y = Math.round(hz - 3 + (H - hz + 3) * d), s = 0.3 + d * 1.15, pw = 2 + d * W * 0.16, off = Math.sin(d * 4) * d * 10;
      for (const side of [-1, 1]) {
        let x = cxm + off + side * (pw + 4 + 6 * s);
        for (let k = 0; k < 9; k++) {
          const w = Math.round(8 * s), gx = side < 0 ? Math.round(x - w) : Math.round(x);
          if (gx < -w || gx > LW) break;
          const type = rnd() < 0.3 ? 1 : rnd() < 0.25 ? 2 : 0;
          grave(layerFor(d), gx, y + Math.round(rnd() * 2), s, type, d > 0.3 && rnd() < 0.22);
          x += side * (w + Math.round((7 + rnd() * 8) * s));
        }
      }
    }
    sc.cem.skels.push({x: Math.round(cxm - W * 0.3), y: Math.round(hz + (H - hz) * 0.78), wave: 1}, {x: Math.round(cxm + W * 0.24), y: Math.round(hz + (H - hz) * 0.52), wave: 0});
    sc.cem.ghosts.push({x: LW * 0.28, y: hz - 14, ph: 0}, {x: LW * 0.72, y: hz + 4, ph: 2.6});
    sc.far = far; sc.mid = mid; sc.near = near;
  }
  function drawCem(c, sc, t, dt, oN) {
    for (const k of sc.cem.candles) {
      const x = k.x + oN, f = 0.75 + 0.25 * Math.sin(t / 90 + k.ph) * Math.sin(t / 37 + k.ph * 2), h = Math.max(2, Math.round(3 * k.s));
      c.globalAlpha = 0.07 * f; c.fillStyle = "#ffb347";
      const r = Math.round(3 * k.s + 2); for (let y = -r; y <= r; y++) { const hw = Math.round(Math.sqrt(r * r - y * y)); c.fillRect(x - hw, k.y - h + y, hw * 2 + 1, 1); }
      c.globalAlpha = 1;
      c.fillStyle = "#e8e0c8"; c.fillRect(x, k.y - h, Math.max(1, Math.round(k.s)), h);
      c.fillStyle = f > 0.8 ? "#fff3c4" : "#ffb347"; c.fillRect(x, k.y - h - 1 - (f > 0.9 ? 1 : 0), 1, f > 0.9 ? 2 : 1);
    }
    for (const s2 of sc.cem.skels) {
      const x = s2.x + oN, y = s2.y - SKEL.length;
      sprite(c, SKEL, x, y, "#d8d4c8", {w: "#d8d4c8", k: "#1a1630"});
      if (s2.wave) { const up = Math.sin(t / 300) > 0; c.fillStyle = "#d8d4c8"; c.fillRect(x + 7, y + (up ? 3 : 5), 1, 2); c.fillRect(x + 8, y + (up ? 2 : 5), 1, 1); }
      else if (Math.sin(t / 1700) > 0.6) { c.fillStyle = "#1a1630"; c.fillRect(x + 2, y + 1, 1, 1); c.fillRect(x + 4, y + 1, 1, 1); }
    }
    for (const g of sc.cem.ghosts) {
      g.ph += dt; const x = Math.round(g.x + oN + Math.sin(g.ph * 0.4) * 14), y = Math.round(g.y + Math.sin(g.ph * 1.3) * 2);
      c.globalAlpha = 0.28 + 0.12 * Math.sin(g.ph * 0.7); sprite(c, GHOST, x, y, "#dfe8ff", {"#": "#dfe8ff", o: "#2a2c4a"}); c.globalAlpha = 1;
    }
  }
  const BEAM = ["#fff2d0", "#7ad8ff", "#ff7aa8", "#ffcf6b", "#b49cff"];
  function drawStage(c, sc, t, dt, wx) {
    const W = sc.W, H = sc.H, st = sc.st, lvl = wx.lvl || 0, dead = wx.dead || 0, breath = wx.breath ?? 1, jump = wx.jump || 0;
    const camT = camOn ? clamp(Math.sin(t / 7000) * 0.35 + pointer * 0.75, -1, 1) * M : 0;
    st.cam += (camT - st.cam) * Math.min(1, dt * 2);
    const oB = Math.round(-M - st.cam * 0.4), oF = Math.round(-M - st.cam);
    c.fillStyle = "#05030a"; c.fillRect(0, 0, W, H);
    c.drawImage(sc.back, oB, 0);
    const on = dead ? 0 : Math.min(5, 1 + lvl), floorMid = sc.floorY + (sc.edgeY - sc.floorY) * 0.55;
    for (const L of sc.lamps) {
      const k = L.i, lit = k === 2 ? on > 0 : Math.abs(k - 2) * 2 - (k < 2 ? 1 : 0) < on;
      const lx = L.x + oB, col = lvl >= 5 ? BEAM[Math.floor(t / 400 + k) % 5] : BEAM[Math.min(4, lvl)];
      if (lit) {
        const tx = lx + Math.sin(t / 1400 + k * 1.7) * W * (k === 2 ? 0.03 : 0.09), half = W * 0.06, y0 = L.y + 3, y1 = Math.round(floorMid);
        c.fillStyle = col;
        for (let y = y0; y <= y1; y++) { const f = (y - y0) / (y1 - y0), cx2 = lx + (tx - lx) * f, hw = 1 + half * f;
          c.globalAlpha = 0.1 + 0.06 * (1 - f); c.fillRect(Math.round(cx2 - hw), y, Math.round(hw * 2), 1); }
        c.globalAlpha = 0.22;
        for (let y = -4; y <= 4; y++) { const hw = Math.round(Math.sqrt(1 - (y * y) / 16) * half * 1.1); c.fillRect(Math.round(tx - hw), y1 + y, hw * 2, 1); }
        c.globalAlpha = 1;
      }
      c.fillStyle = "#1a1626"; c.fillRect(lx - 3, L.y - 4, 7, 6); c.fillStyle = "#2c2640"; c.fillRect(lx - 3, L.y - 4, 7, 1);
      c.fillStyle = lit ? col : "#2a2236"; c.fillRect(lx - 2, L.y + 2, 5, 1);
      c.fillStyle = "#0e0b18"; c.fillRect(lx, L.y - 8, 1, 4);
    }
    for (const b of sc.band) {
      const j = Math.max(0, jump - b.d * 3), hop = Math.round(Math.sin(Math.min(1, j) * Math.PI) * 2), x = b.x + oB;
      c.globalAlpha = 0.4; c.fillStyle = "#000000"; c.fillRect(x - 3, b.y, 8, 1); c.globalAlpha = 1;
      const rows = PEOPLE.adulto;
      sprite(c, rows, x - 2, b.y - rows.length - hop, "#c98a4a", {h: b.key === "voce" ? "#3a2418" : "#2a1a12", s: "#e8b796", e: "#2a1830", c: b.col, p: "#2a2440", b: "#1a1433"});
      iconC(c, b.icon, x + 9, b.y - 7 - hop, null, 1, false, 12);
    }
    c.drawImage(sc.front, oF, 0);
    drawEvents(c, sc, t, dt);
    const hype = Math.min(1, lvl / 4);
    for (const p of sc.crowd) {
      const bob = Math.round(Math.max(0, Math.sin(t / (260 - hype * 80) + p.ph)) * (1 + hype * 2) + Math.sin(Math.min(1, jump) * Math.PI) * (2 + p.r));
      const x = p.x + Math.round(-st.cam * 1.4), y = p.y - bob;
      c.fillStyle = p.col; c.fillRect(x - 1, y, 5, 1); c.fillRect(x - 2, y + 1, 7, 9); c.fillRect(x, y - 3, 3, 3); c.fillRect(x - 1, y - 2, 5, 2);
      if (lvl >= 3 && (p.ph * 10 | 0) % 4 === 0) { c.fillRect(x + 4, y - 5 - bob, 1, 5); if (lvl >= 4) { c.fillStyle = "#ffe9a0"; c.globalAlpha = 0.6 + 0.4 * Math.sin(t / 200 + p.ph); c.fillRect(x + 4, y - 6 - bob, 1, 1); c.globalAlpha = 1; } }
    }
    if (lvl >= 4 && !dead) {
      if (Math.random() < dt * 30) sc.spark.push({x: Math.random() * W, y: Math.random() * H * 0.7, l: 0.4});
      c.fillStyle = "#ffffff";
      for (let k = sc.spark.length - 1; k >= 0; k--) { const s = sc.spark[k]; s.l -= dt; c.globalAlpha = Math.max(0, s.l * 2.5); c.fillRect(s.x | 0, s.y | 0, 1, 1); if (s.l <= 0) sc.spark.splice(k, 1); }
      c.globalAlpha = 1;
    }
    if (breath < 0.3 && !dead) { c.globalAlpha = (0.3 - breath) * 1.2 * (0.6 + 0.4 * Math.sin(t / 140)); c.fillStyle = "#3a0012"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (dead) { c.globalAlpha = Math.min(0.75, dead * 0.75); c.fillStyle = "#020108"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if ((wx.flash || 0) > 0.01) { c.globalAlpha = wx.flash * 0.3; c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  }

  function tomb(acc, cols) {
    const W = 120, H = 84, cv = cnv(W, H), c = cv.getContext("2d");
    seed = 99;
    const sx = 26, sw = 68, top = 6, base = 72, r = sw / 2;
    for (let x = 0; x < W; x++) { const y0 = base - 2 + Math.round(Math.sin(x / 9) * 1.5);
      c.fillStyle = "#1d1838"; c.fillRect(x, y0, 1, H - y0); c.fillStyle = "#2e2a58"; c.fillRect(x, y0, 1, 1);
      if (x % 3 === 0) { c.fillStyle = "#3a3570"; c.fillRect(x, y0 - 1 - (x % 2), 1, 1); } }
    c.fillStyle = "#120f26"; c.fillRect(sx + 6, base - 1, sw + 6, 3);
    const inside = (x, y) => y >= top + r ? (x >= sx && x < sx + sw && y <= base) : ((x - (sx + r - 0.5)) ** 2 + (y - (top + r)) ** 2 <= r * r);
    for (let y = top - 4; y <= base; y++) for (let x = sx; x < sx + sw + 5; x++) if (!inside(x, y) && inside(x - 4, y + 2)) { c.fillStyle = "#4a4766"; c.fillRect(x, y, 1, 1); }
    for (let y = top; y <= base; y++) for (let x = sx; x < sx + sw; x++) if (inside(x, y)) {
      let f = "#8a86a6";
      if (!inside(x - 1, y) || !inside(x, y - 1)) f = "#b4b0cc";
      else if (!inside(x + 1, y) || !inside(x, y + 1)) f = "#5e5a7c";
      else if (BAYER[(y % 4) * 4 + x % 4] < 2) f = "#7c7898";
      c.fillStyle = f; c.fillRect(x, y, 1, 1);
    }
    for (let y = top + 4; y <= base - 4; y++) for (let x = sx + 4; x < sx + sw - 4; x++) {
      const on = inside(x, y) && (!inside(x - 4, y) || !inside(x + 4, y) || !inside(x, y - 4) || !inside(x, y + 4));
      const in2 = inside(x - 5, y) && inside(x + 5, y) && inside(x, y - 5) && inside(x, y + 5);
      if (on && !in2) { c.fillStyle = "#6e6a8c"; c.fillRect(x, y, 1, 1); }
    }
    const nx = sx + r - 3, ny = top + 6;
    c.fillStyle = "#56527a"; c.fillRect(nx + 3, ny, 1, 6); c.fillRect(nx + 4, ny, 2, 1); c.fillRect(nx + 1, ny + 5, 3, 2);
    const moss = clamp(1 - acc);
    for (let i = 0; i < moss * 160; i++) { const x = sx + (rnd() * sw | 0), y = base - (rnd() * rnd() * (base - top) | 0); if (inside(x, y)) { c.fillStyle = rnd() < 0.5 ? "#4a6a48" : "#5e8a52"; c.fillRect(x, y, 1, 1); } }
    if (acc < 0.45) { c.fillStyle = "#3a3656"; let x = sx + sw - 18, y = top + 10; for (let i = 0; i < 18; i++) { c.fillRect(x, y, 1, 1); x += rnd() < 0.5 ? -1 : 1; y += 1; } }
    const nfl = Math.round(acc * 14), fc = cols && cols.length ? cols : ["#ff8fb1", "#ffe066", "#ffffff"];
    for (let i = 0; i < nfl; i++) {
      const x = sx - 8 + Math.round(i / Math.max(1, nfl - 1) * (sw + 14)) + (rnd() * 3 | 0), y = base + 2 + (rnd() * 4 | 0);
      c.fillStyle = "#3f8a4a"; c.fillRect(x, y - 3, 1, 4);
      c.fillStyle = fc[i % fc.length]; c.fillRect(x, y - 5, 1, 1); c.fillRect(x - 1, y - 4, 1, 1); c.fillRect(x + 1, y - 4, 1, 1); c.fillStyle = "#ffe066"; c.fillRect(x, y - 4, 1, 1);
    }
    c.fillStyle = "#f4ecd8"; c.fillRect(sx + sw + 8, base - 4, 2, 5); c.fillStyle = "#ffcf6b"; c.fillRect(sx + sw + 8, base - 6, 2, 2); c.fillStyle = "#ff8a3a"; c.fillRect(sx + sw + 8, base - 6, 1, 1);
    return cv;
  }

  return {ICONS, PEOPLE, SCENES, sprite, icon, iconC, iconURL, ring, arc, disc, build, animate, resetParts, event, grow, tomb, setPointer, setCamera, BAYER};
})();
