// arte: td pixel art eh desenhada aq por codigo, pixel por pixel. n tem png nenhum
window.ART = (() => {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let seed = 1;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // icones das notas (9x9). # eh a cor, o eh contorno escuro, w eh brilho. qr mudar desenho? edita a "imagem" aq msm
  const ICONS = {
    bola:    ["..ooooo..",".o#####o.","o##w####o","o#ww#o##o","o####o##o","o##oo###o","o#######o",".o#####o.","..ooooo.."],
    casa:    ["....o....","...o#o...","..o###o..",".o#####o.","o#######o",".o#ww##o.",".o#ww#oo.",".o###oo..",".ooooooo."],
    coracao: [".........",".oo...oo.","o##o.o##o","o#w#o###o","o#######o",".o#####o.","..o###o..","...o#o...","....o...."],
    estrela: ["....o....","...o#o...","...o#o...","oooo#oooo","o##w####o",".o#####o.","..o###o..",".o#o.o#o.","oo.....oo"],
    maca:    ["....o....","....oo...","..oo.oo..",".o##o##o.","o#w#####o","o#w#####o","o#######o",".o#####o.","..oo.oo.."],
    amigos:  [".oo...oo.","o##o.o##o","o##o.o##o",".oo...oo.","..........".slice(0, 9),".o###o###","o####o###","o########","ooooooooo"],
    livro:   [".........","ooooooooo","o###o###o","o#ww#ww#o","o###o###o","o#ww#ww#o","o###o###o","ooooooooo","........."],
    nota:    ["....ooooo","....o###o","....o#ooo","....o#o..","....o#o..",".ooo##o..","o####o...","o###o....",".ooo....."],
    maleta:  [".........","...ooo...","..o...o..","ooooooooo","o#######o","o###w###o","ooooooooo","o#######o","ooooooooo"],
    moeda:   ["..ooooo..",".o#####o.","o##ooo##o","o#o####wo","o##ooo##o","o####o#wo","o#ooo##wo",".o#####o.","..ooooo.."],
    bebe:    ["...ooo...","..o###o..",".o#w#w#o.",".o#####o.","..o#o#o..","...ooo...","..o###o..",".o#####o.","..ooooo.."],
    foto:    ["ooooooooo","o#######o","o#ww####o","o#####w#o","o##oo###o","o#oooo##o","o#######o","o#######o","ooooooooo"],
    flor:    ["...ooo...","..o#w#o..",".oo###oo.","o#oo#oo#o","o##ooo##o",".oo.o.oo.","..o.o.o..","...ooo...","....o...."],
    pata:    [".oo...oo.","o##o.o##o",".oo...oo.","oo.....oo","o#o.o.o#o",".o.o#o.o.","..o###o..","..o###o..","...ooo..."],
    relogio: ["..ooooo..",".o#####o.","o###o###o","o###o###o","o###oo##o","o#######o","o#######o",".o#####o.","..ooooo.."]
  };

  // bonequinhos. h cabelo, s pele, c camisa, p calca, b sapato, g grisalho, k bengala, e olho
  const PEOPLE = {
    crianca:  [".hhh.","hhhhh","hsess",".sss.","ccccc","sccc.",".ppp.",".p.p.",".b.b."],
    jovem:    [".hhh.","hhhhh","hsess",".sss.","..s..","ccccc","ccccc","sccc.",".ccc.",".ppp.",".p.p.",".p.p.",".b.b."],
    adulto:   [".hhh.","hhhhh","hsess",".sss.","..s..","ccccc","ccccc","ccccc","sccc.",".ppp.",".ppp.",".p.p.",".p.p.",".b.b."],
    meia:     [".ggh.","hhhhh","hsess",".sss.","..s..","ccccc","ccccc","ccccc","sccc.",".ppp.",".ppp.",".p.p.",".p.p.",".b.b."],
    idoso:    ["......",".ggg..","ggggg.","gsess.",".sss..","..s...","cccc..","ccccc.","cccc.k","sccc.k",".ppp.k",".ppp.k",".p.p.k",".b.b.k"],
    parceiro: [".hhh.","hhhhh","hsess","hsss.","h.s..","ccccc","ccccc","ccccc","sccc.",".ccc.",".ppp.",".p.p.",".p.p.",".b.b."],
    filho:    [".hh.","hsse",".ss.","cccc",".cc.",".pp.",".b.b"],
    cachorro: ["......oo","......oo","oo.ooooo","ooooooo.","ooooo...",".o..o...",".o..o..."]
  };

  const SCENES = {
    menu:   {sky: ["#0b0820", "#130d30", "#1d1442", "#2b1c55", "#3d2766"], moon: 1, stars: 1, hills: ["#241a4a", "#1a1338", "#110c28"], grass: "#2e2560",
             leaf: ["#2c3d6b", "#233359", "#1a2848"], trunk: "#2a1d3d", house: 1, win: "#ffcf6b", wall: "#3a2f63", roof: "#5c2d5e", fx: "flies"},
    infancia: {sky: ["#5fc4ff", "#7dd3ff", "#a2e2ff", "#c9f0ff", "#e8fbff"], sun: "#fff3b0", clouds: 1, hills: ["#7ccf7a", "#4fae5f", "#2f8a4d"], grass: "#9be08a",
             leaf: ["#6fd06a", "#45a856", "#2c7d45"], trunk: "#7a4b2e", house: 1, win: "#ffe9a0", wall: "#f2c48d", roof: "#d9534f", fx: "butterflies", flowers: 1},
    adolescencia: {sky: ["#2a1f5c", "#6b2f7a", "#c2457a", "#f27a5e", "#ffc06b"], sun: "#ffe0a0", sunLow: 1, city: "#3a1f4f", hills: ["#5a2c5e", "#3f1f4a", "#2a1538"], grass: "#7a3d6b",
             leaf: ["#8a3d6b", "#6b2f5a", "#4a1f42"], trunk: "#2a1530", house: 0, win: "#ffcf6b", fx: "birds"},
    adulto: {sky: ["#0a0f1f", "#101a30", "#16233f", "#1d2d4d", "#26395c"], stars: 0.3, city: "#141c33", cityWin: "#ffd36b", hills: ["#1a2440", "#131b33", "#0d1326"], grass: "#22304f",
             leaf: ["#203050", "#192640", "#121c33"], trunk: "#151a2a", house: 0, fx: "rain"},
    meia: {sky: ["#2b2350", "#4a3570", "#7a4a85", "#b86b8a", "#e8a07a"], moon: 1, stars: 0.4, hills: ["#4a3a6b", "#352a52", "#231c3d"], grass: "#5a4a80",
             leaf: ["#6a5a8a", "#4f4270", "#3a3058"], trunk: "#2a2040", house: 1, big: 1, win: "#ffcf6b", wall: "#5a4a7a", roof: "#7a3d5e", fx: "flies"},
    velhice: {sky: ["#c98a5a", "#ddaa72", "#ecc690", "#f5ddb0", "#fbeed0"], sun: "#fff4d6", sunLow: 1, hills: ["#c9a06a", "#a87d4f", "#7f5a38"], grass: "#d9b57a",
             leaf: ["#e07a3a", "#c95a2a", "#9a3f22"], trunk: "#5a3a26", house: 1, win: "#ffe9a0", wall: "#e8cfa0", roof: "#9a4a3a", fx: "leaves", bench: 1},
    epilogo: {sky: ["#020108", "#05031a", "#0a0726", "#110c33", "#1a1240"], stars: 2, hills: ["#0d0a20", "#09071a", "#050412"], grass: "#120e2a",
             leaf: ["#0f0c24", "#0b091d", "#070614"], trunk: "#08061a", house: 0, fx: "none"}
  };

  function sprite(c, rows, x, y, col, pal) {
    for (let j = 0; j < rows.length; j++) { const r = rows[j];
      for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch === ".") continue;
        c.fillStyle = pal ? (pal[ch] || col) : col; c.fillRect(x + i, y + j, 1, 1); } }
  }
  // pinta o icone. gray = qnd vc erra a nota
  function icon(c, name, x, y, col, alpha = 1, gray = false) {
    const rows = ICONS[name] || ICONS.nota;
    c.globalAlpha = alpha;
    sprite(c, rows, x, y, col, {o: gray ? "#3a3550" : "#160f2e", "#": gray ? "#6a6580" : col, w: gray ? "#8a85a0" : "#ffffff"});
    c.globalAlpha = 1;
  }
  // circulo pixelado (o anel das notas)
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

  // monta o cenario parado (ceu, colina, casa, arvore, gnt). so refaz qnd muda a tela ou o tamanho
  // who = quem aparece na colina: {age, partner, child, pet}
  function build(kind, W, H, who) {
    const S = SCENES[kind] || SCENES.menu;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d");
    seed = 11;
    const horizon = H * 0.85;
    for (let y = 0; y < horizon; y++) for (let x = 0; x < W; x++) {
      const t = y / horizon * (S.sky.length - 1) + (BAYER[(y % 4) * 4 + x % 4] / 16 - 0.5);
      c.fillStyle = S.sky[Math.max(0, Math.min(S.sky.length - 1, Math.round(t)))]; c.fillRect(x, y, 1, 1);
    }
    const out = {cv, stars: [], kid: null, win: null, S, W, H};
    if (S.stars || S.moon) {
      const n = Math.round(W * H / 180 * (S.stars ?? 1));
      for (let i = 0; i < n; i++) out.stars.push({x: rnd() * W | 0, y: rnd() * H * 0.55 | 0, p: rnd() * 6.28, s: rnd()});
    }
    // sol ou lua, depende da fase
    const disc = (mx, my, r, col, shade, glow) => {
      for (let y = -r - 4; y <= r + 4; y++) for (let x = -r - 4; x <= r + 4; x++) {
        const d = x * x + y * y;
        if (d <= r * r) { c.fillStyle = shade && ((x + 3) ** 2 + (y - 2) ** 2 < 30 || (x - 4) ** 2 + (y + 4) ** 2 < 6) ? shade : col; c.fillRect(mx + x, my + y, 1, 1); }
        else if (glow && d <= (r + 4) ** 2 && BAYER[((y + 16) % 4) * 4 + (x + 16) % 4] < 6) { c.fillStyle = glow; c.fillRect(mx + x, my + y, 1, 1); }
      }
    };
    if (S.moon) disc(Math.round(W * 0.86), Math.round(H * 0.16), 10, "#f4ecd8", "#c9bfa8", S.sky[3]);
    if (S.sun) disc(Math.round(W * 0.82), Math.round(S.sunLow ? H * 0.5 : H * 0.18), S.sunLow ? 16 : 11, S.sun, null, S.sky[S.sunLow ? 4 : 2]);
    if (S.clouds) for (let k = 0; k < 5; k++) {
      const cx0 = rnd() * W, cy0 = 10 + rnd() * H * 0.3;
      for (let b = 0; b < 5; b++) { const bx = cx0 + b * 7 - 14, by = cy0 - Math.sin(b / 4 * Math.PI) * 5, r = 5 + rnd() * 3;
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) {
          c.fillStyle = y > r * 0.3 ? "#d7f2ff" : "#ffffff"; c.fillRect(bx + x | 0, by + y | 0, 1, 1); } }
    }
    // predios no fundo (adolescencia e adulto)
    const hillY = (x, k) => [
      H * 0.62 + Math.sin(x / 37) * 6 + Math.sin(x / 13) * 2,
      H * 0.70 + Math.sin(x / 51 + 2) * 8 + Math.sin(x / 17) * 2,
      H * 0.80 - Math.max(0, 22 - Math.abs(x - W * 0.5) / 4) + Math.sin(x / 23) * 2][k];
    out.hillY = hillY;
    if (S.city) {
      let x = 0;
      while (x < W) {
        const bw = 8 + rnd() * 14 | 0, bh = 14 + rnd() * H * 0.32 | 0, by = Math.round(H * 0.66 - bh);
        c.fillStyle = S.city; c.fillRect(x, by, bw, H - by);
        if (rnd() < 0.3) c.fillRect(x + bw / 2 | 0, by - 5, 1, 5);
        if (S.cityWin) for (let wy = by + 3; wy < H * 0.66; wy += 4) for (let wx = x + 2; wx < x + bw - 2; wx += 3)
          if (rnd() < 0.35) { c.fillStyle = rnd() < 0.8 ? S.cityWin : "#9ad0ff"; c.fillRect(wx, wy, 1, 2); }
        x += bw + (rnd() * 3 | 0);
      }
    }
    // 3 colinas, a da frente eh onde o boneco fica
    for (let k = 0; k < 3; k++) for (let x = 0; x < W; x++) {
      const y0 = Math.round(hillY(x, k));
      c.fillStyle = S.hills[k]; c.fillRect(x, y0, 1, H - y0);
      if (k === 2) { c.fillStyle = S.grass; c.fillRect(x, y0, 1, 1); if (x % 7 === 0) c.fillRect(x, y0 - 1, 1, 1); }
    }
    if (S.flowers) for (let i = 0; i < W / 6; i++) {
      const fx = rnd() * W | 0, fy = Math.round(hillY(fx, 2)) + 2 + (rnd() * (H * 0.15) | 0);
      c.fillStyle = ["#ffffff", "#ffe066", "#ff8fb1"][i % 3]; c.fillRect(fx, fy, 1, 1);
    }
    // a casa da familia, com a janela acesa
    if (S.house) {
      const big = S.big ? 1.4 : 1, hw = Math.round(18 * big), hh = Math.round(14 * big);
      const hx = Math.round(W * 0.8), hy = Math.round(hillY(hx, 1)) - hh + 2;
      c.fillStyle = S.wall; c.fillRect(hx, hy, hw, hh);
      const rh = Math.round(hw / 2) - 1;
      for (let i = 0; i < rh; i++) { c.fillStyle = i < 2 ? shade(S.roof) : S.roof; c.fillRect(hx - 2 + i, hy - 1 - i, hw + 4 - i * 2, 1); }
      c.fillStyle = "#1a1433"; c.fillRect(hx + hw - 6, hy + hh - 8, 4, 8);
      c.fillStyle = shade(S.roof); c.fillRect(hx + hw - 4, hy - rh + 1, 3, 5);
      out.win = {x: hx + 3, y: hy + 4, col: S.win, wall: S.wall};
      if (S.big) out.win2 = {x: hx + 10, y: hy + 4};
    }
    // arvore do lado do boneco
    const tx = Math.round(W * 0.5) + 22, ty = Math.round(hillY(tx, 2));
    c.fillStyle = S.trunk; c.fillRect(tx, ty - 22, 3, 22); c.fillRect(tx - 3, ty - 14, 3, 1); c.fillRect(tx + 3, ty - 17, 3, 1);
    [[0, -30, 12], [-8, -26, 8], [8, -25, 9], [2, -38, 8]].forEach(([ox, oy, rr]) => {
      for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) if (x * x + y * y <= rr * rr) {
        c.fillStyle = S.leaf[x + y > rr * 0.4 ? 2 : (x + y < -rr * 0.5 ? 0 : 1)]; c.fillRect(tx + 1 + ox + x, ty + oy + y, 1, 1); }
    });
    if (S.bench) { const bx = tx - 20, by = Math.round(hillY(bx, 2)); c.fillStyle = "#6a4428"; c.fillRect(bx, by - 5, 14, 2); c.fillRect(bx, by - 9, 14, 1); c.fillRect(bx + 1, by - 3, 1, 3); c.fillRect(bx + 12, by - 3, 1, 3); }
    // vc + quem ta na sua vida (amor, filho, cachorro)
    const px = Math.round(W * 0.5) - 6;
    const groundAt = x => Math.round(hillY(x, 2));
    if (who) {
      const pal = {h: who.hair || "#3a2418", s: "#e8b796", e: "#2a1830", c: who.shirt || "#ff7aa8", p: "#3b5fa8", b: "#1a1433", g: "#d8d4e0", k: "#6a4428"};
      const body = PEOPLE[who.age] || PEOPLE.crianca;
      out.kid = {x: px + 2, y: groundAt(px + 2) - body.length};
      sprite(c, body, px, groundAt(px + 2) - body.length + 1, null, pal);
      if (who.partner) { const b = PEOPLE[who.age === "idoso" ? "idoso" : "parceiro"], qx = px - 8;
        sprite(c, b, qx, groundAt(qx + 2) - b.length + 1, null, {...pal, h: who.age === "idoso" || who.age === "meia" ? "#d8d4e0" : "#7a3b1e", c: "#5fd3c0", p: "#4a3a6b"}); }
      if (who.child) { const b = PEOPLE.filho, qx = px + 8;
        sprite(c, b, qx, groundAt(qx + 2) - b.length + 1, null, {...pal, h: "#5a3420", c: "#ffd36b", p: "#3b5fa8"}); }
      if (who.pet) { const b = PEOPLE.cachorro, qx = px - (who.partner ? 18 : 10);
        sprite(c, b, qx, groundAt(qx + 4) - b.length + 1, "#c98a4a", {o: "#c98a4a"}); }
    }
    return out;
  }
  function shade(hex) {
    const n = parseInt(hex.slice(1), 16), f = 0.75;
    return "#" + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * f).toString(16).padStart(2, "0")).join("");
  }

  // coisas q mexem por cima: estrelas, janela, chuva, folha, borboleta
  const parts = [];
  function animate(c, sc, t, dt) {
    const S = sc.S, W = sc.W, H = sc.H;
    for (const s of sc.stars) {
      const a = Math.sin(t / 700 + s.p);
      if (a > -0.3) { c.fillStyle = a > 0.8 && s.s > 0.85 ? "#ffcf6b" : "#f4ecd8"; c.globalAlpha = 0.4 + 0.6 * Math.max(0, a); c.fillRect(s.x, s.y, 1, 1);
        if (s.s > 0.93 && a > 0.7) { c.fillRect(s.x - 1, s.y, 3, 1); c.fillRect(s.x, s.y - 1, 1, 3); } }
    }
    c.globalAlpha = 1;
    for (const w of [sc.win, sc.win2]) if (w) {
      c.fillStyle = Math.sin(t / 300) + Math.sin(t / 170) > 1.6 ? shade(sc.win.col) : sc.win.col;
      c.fillRect(w.x, w.y, 4, 4); c.fillStyle = sc.win.wall; c.fillRect(w.x + 2, w.y, 1, 4); c.fillRect(w.x, w.y + 2, 4, 1);
    }
    // clima de cada fase
    const fx = S.fx, want = {flies: 10, butterflies: 6, rain: 90, leaves: 18, birds: 5}[fx] || 0;
    while (parts.length < want) parts.push(spawnPart(fx, W, H, true));
    while (parts.length > want) parts.pop();
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i]; p.t += dt;
      if (fx === "flies") { const x = p.x + Math.sin(p.t * 0.7) * 6, y = p.y + Math.sin(p.t * 1.3) * 3;
        if (Math.sin(p.t * 2 + p.ph) > -0.2) { c.fillStyle = "#d8ff7a"; c.fillRect(x | 0, y | 0, 1, 1); } }
      if (fx === "butterflies") { p.x += Math.sin(p.t * 0.8 + p.ph) * 0.3 + 0.15; p.y += Math.sin(p.t * 2.1) * 0.25;
        const open = Math.sin(p.t * 12) > 0; c.fillStyle = p.col;
        c.fillRect(p.x | 0, p.y | 0, 1, 1); if (open) { c.fillRect((p.x | 0) - 1, (p.y | 0) - 1, 1, 1); c.fillRect((p.x | 0) + 1, (p.y | 0) - 1, 1, 1); }
        if (p.x > W + 5) parts[i] = spawnPart(fx, W, H); }
      if (fx === "rain") { p.y += 180 * dt; p.x -= 30 * dt; c.fillStyle = "#6a8ac0"; c.globalAlpha = 0.6;
        c.fillRect(p.x | 0, p.y | 0, 1, 3); c.globalAlpha = 1; if (p.y > H) parts[i] = spawnPart(fx, W, H); }
      if (fx === "leaves") { p.y += 12 * dt; p.x += Math.sin(p.t * 1.5 + p.ph) * 0.4 + 5 * dt; c.fillStyle = p.col;
        c.fillRect(p.x | 0, p.y | 0, Math.sin(p.t * 4) > 0 ? 2 : 1, 1); if (p.y > H || p.x > W) parts[i] = spawnPart(fx, W, H); }
      if (fx === "birds") { p.x += 10 * dt; const f = Math.sin(p.t * 8) > 0; c.fillStyle = "#2a1538";
        c.fillRect(p.x | 0, p.y | 0, 1, 1); c.fillRect((p.x | 0) - 1, (p.y | 0) - (f ? 1 : 0), 1, 1); c.fillRect((p.x | 0) + 1, (p.y | 0) - (f ? 1 : 0), 1, 1);
        if (p.x > W + 4) parts[i] = spawnPart(fx, W, H); }
    }
  }
  function spawnPart(fx, W, H, init) {
    const r = Math.random;
    if (fx === "flies") return {x: r() * W, y: H * 0.7 + r() * H * 0.25, t: 0, ph: r() * 6};
    if (fx === "butterflies") return {x: init ? r() * W : -4, y: H * 0.55 + r() * H * 0.3, t: r() * 9, ph: r() * 6, col: ["#ffffff", "#ffe066", "#ff8fb1", "#a0e0ff"][r() * 4 | 0]};
    if (fx === "rain") return {x: r() * (W + 40), y: init ? r() * H : -4, t: 0};
    if (fx === "leaves") return {x: init ? r() * W : r() * W * 0.7, y: init ? r() * H : -3, t: 0, ph: r() * 6, col: ["#e07a3a", "#c95a2a", "#f0a040"][r() * 3 | 0]};
    if (fx === "birds") return {x: init ? r() * W : -4, y: 10 + r() * H * 0.3, t: r() * 5};
    return {x: 0, y: 0, t: 0};
  }
  function resetParts() { parts.length = 0; }

  return {ICONS, PEOPLE, SCENES, sprite, icon, ring, arc, build, animate, resetParts, BAYER};
})();
