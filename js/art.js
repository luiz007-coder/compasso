// arte: td pixel art eh desenhada aq por codigo, pixel por pixel. n tem png nenhum.
// tem 2 partes: build() monta o cenario parado e animate() desenha o q mexe por cima (td frame)
window.ART = (() => {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let seed = 1;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // icones das notas (9x9). # eh a cor, o eh contorno escuro, w eh brilho. qr mudar desenho? edita aq msm
  const ICONS = {
    bola:    ["..ooooo..",".o#####o.","o##w####o","o#ww#o##o","o####o##o","o##oo###o","o#######o",".o#####o.","..ooooo.."],
    casa:    ["....o....","...o#o...","..o###o..",".o#####o.","o#######o",".o#ww##o.",".o#ww#oo.",".o###oo..",".ooooooo."],
    coracao: [".........",".oo...oo.","o##o.o##o","o#w#o###o","o#######o",".o#####o.","..o###o..","...o#o...","....o...."],
    estrela: ["....o....","...o#o...","...o#o...","oooo#oooo","o##w####o",".o#####o.","..o###o..",".o#o.o#o.","oo.....oo"],
    maca:    ["....o....","....oo...","..oo.oo..",".o##o##o.","o#w#####o","o#w#####o","o#######o",".o#####o.","..oo.oo.."],
    amigos:  [".oo...oo.","o##o.o##o","o##o.o##o",".oo...oo.",".........",".oo...oo.","o##o.o##o","o##o.o##o","ooooooooo"],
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

  // cada cenario. night = de noite (estrela nasce em vez de flor). events = o q pode rolar nas sequencias
  const SCENES = {
    menu:   {sky: ["#0b0820", "#130d30", "#1d1442", "#2b1c55", "#3d2766"], moon: 1, stars: 1, night: 1, hills: ["#241a4a", "#1a1338", "#110c28"], grass: "#2e2560",
             leaf: ["#2c3d6b", "#233359", "#1a2848"], trunk: "#2a1d3d", house: 1, win: "#ffcf6b", wall: "#3a2f63", roof: "#5c2d5e", fx: "flies",
             clouds: {n: 3, col: "#2e2458", shade: "#221a46", hi: "#3d3070"}, events: ["cadente", "fogos"]},
    infancia: {sky: ["#5fc4ff", "#7dd3ff", "#a2e2ff", "#c9f0ff", "#e8fbff"], sun: "#fff3b0", hills: ["#7ccf7a", "#4fae5f", "#2f8a4d"], grass: "#9be08a",
             leaf: ["#6fd06a", "#45a856", "#2c7d45"], trunk: "#7a4b2e", house: 1, win: "#ffe9a0", wall: "#f2c48d", roof: "#d9534f", fx: "butterflies", flowers: 1,
             clouds: {n: 6, col: "#ffffff", shade: "#d2ecfb", hi: "#ffffff"}, events: ["baloes", "arcoiris", "passaros", "baloes"]},
    adolescencia: {sky: ["#2a1f5c", "#6b2f7a", "#c2457a", "#f27a5e", "#ffc06b"], sun: "#ffe0a0", sunLow: 1,
             city: {far: "#8a3f72", near: "#3a1f4f", win: ["#ffcf6b", "#ff9f6b"], lit: 0.32}, hills: ["#5a2c5e", "#3f1f4a", "#2a1538"], grass: "#7a3d6b",
             leaf: ["#8a3d6b", "#6b2f5a", "#4a1f42"], trunk: "#2a1530", house: 0, fx: "birds",
             clouds: {n: 5, col: "#ff9a7a", shade: "#c2557a", hi: "#ffd08a"}, events: ["passaros", "fogos", "cadente"]},
    adulto: {sky: ["#0a0f1f", "#101a30", "#16233f", "#1d2d4d", "#26395c"], stars: 0.3, night: 1,
             city: {far: "#1b2846", near: "#0f1528", win: ["#ffd36b", "#ffe9a0", "#9ad0ff"], lit: 0.45}, hills: ["#1a2440", "#131b33", "#0d1326"], grass: "#22304f",
             leaf: ["#203050", "#192640", "#121c33"], trunk: "#151a2a", house: 0, fx: "rain",
             clouds: {n: 4, col: "#1f2a44", shade: "#161f36", hi: "#2a3858"}, events: ["fogos", "cadente", "fogos"]},
    meia: {sky: ["#2b2350", "#4a3570", "#7a4a85", "#b86b8a", "#e8a07a"], moon: 1, stars: 0.4, night: 1, hills: ["#4a3a6b", "#352a52", "#231c3d"], grass: "#5a4a80",
             leaf: ["#6a5a8a", "#4f4270", "#3a3058"], trunk: "#2a2040", house: 1, big: 1, win: "#ffcf6b", wall: "#5a4a7a", roof: "#7a3d5e", fx: "flies",
             clouds: {n: 5, col: "#c2809a", shade: "#8a5a85", hi: "#f0b8a0"}, events: ["cadente", "fogos", "passaros"]},
    velhice: {sky: ["#c98a5a", "#ddaa72", "#ecc690", "#f5ddb0", "#fbeed0"], sun: "#fff4d6", sunLow: 1, hills: ["#c9a06a", "#a87d4f", "#7f5a38"], grass: "#d9b57a",
             leaf: ["#e07a3a", "#c95a2a", "#9a3f22"], trunk: "#5a3a26", house: 1, win: "#ffe9a0", wall: "#e8cfa0", roof: "#9a4a3a", fx: "leaves", bench: 1, flowers: 1,
             clouds: {n: 5, col: "#fff2dc", shade: "#e8c79a", hi: "#ffffff"}, events: ["arcoiris", "passaros", "baloes"]},
    epilogo: {sky: ["#020108", "#05031a", "#0a0726", "#110c33", "#1a1240"], stars: 2, night: 1, hills: ["#0d0a20", "#09071a", "#050412"], grass: "#120e2a",
             leaf: ["#0f0c24", "#0b091d", "#070614"], trunk: "#08061a", house: 0, fx: "none", events: ["cadente"]}
  };

  function sprite(c, rows, x, y, col, pal) {
    for (let j = 0; j < rows.length; j++) { const r = rows[j];
      for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch === ".") continue;
        c.fillStyle = pal ? (pal[ch] || col) : col; c.fillRect(x + i, y + j, 1, 1); } }
  }
  // pinta o icone. gray = qnd vc erra a nota
  function icon(c, name, x, y, col, alpha = 1, gray = false) {
    c.globalAlpha = alpha;
    sprite(c, ICONS[name] || ICONS.nota, x, y, col, {o: gray ? "#3a3550" : "#160f2e", "#": gray ? "#6a6580" : col, w: gray ? "#8a85a0" : "#ffffff"});
    c.globalAlpha = 1;
  }
  // circulo pixelado (anel das notas)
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
  function disc(c, X, Y, r, col, a = 1) {
    c.globalAlpha = a; c.fillStyle = col;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) c.fillRect(X + x, Y + y, 1, 1);
    c.globalAlpha = 1;
  }
  function shade(hex, f = 0.75) {
    const n = parseInt(hex.slice(1), 16);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.min(255, Math.round(v * f)).toString(16).padStart(2, "0")).join("");
  }

  // nuvem fofinha pre-desenhada num canvas pequeno (fica leve de desenhar td frame)
  function makeCloud(w, col, sh, hi) {
    const h = Math.round(w * 0.45), cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const c = cv.getContext("2d"), puffs = 3 + (rnd() * 3 | 0);
    for (let k = 0; k < puffs; k++) {
      const px = w * (0.18 + 0.64 * k / Math.max(1, puffs - 1)), r = h * (0.32 + rnd() * 0.2) * (k === 0 || k === puffs - 1 ? 0.75 : 1), py = h - r - 1;
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) {
        c.fillStyle = y > r * 0.35 ? sh : (y < -r * 0.5 && x < 0 ? hi : col);
        c.fillRect(Math.round(px + x), Math.round(py + y), 1, 1);
      }
    }
    c.fillStyle = sh; c.fillRect(Math.round(w * 0.12), h - 2, Math.round(w * 0.76), 2);
    return cv;
  }

  // monta o cenario parado. who = quem aparece na colina: {age, partner, child, pet}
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
    const sc = {cv, S, W, H, stars: [], wins: [], people: [], grown: [], newStars: [], clouds: [], cloudSpr: [], darkSpr: [], fx: [], events: []};
    if (S.stars || S.moon) {
      const n = Math.round(W * H / 180 * (S.stars ?? 1));
      for (let i = 0; i < n; i++) sc.stars.push({x: rnd() * W | 0, y: rnd() * H * 0.55 | 0, p: rnd() * 6.28, s: rnd()});
    }
    // sol ou lua, depende da fase
    const sunDisc = (mx, my, r, col, sh, glow) => {
      for (let y = -r - 4; y <= r + 4; y++) for (let x = -r - 4; x <= r + 4; x++) {
        const d = x * x + y * y;
        if (d <= r * r) { c.fillStyle = sh && ((x + 3) ** 2 + (y - 2) ** 2 < 30 || (x - 4) ** 2 + (y + 4) ** 2 < 6) ? sh : col; c.fillRect(mx + x, my + y, 1, 1); }
        else if (glow && d <= (r + 4) ** 2 && BAYER[((y + 16) % 4) * 4 + (x + 16) % 4] < 6) { c.fillStyle = glow; c.fillRect(mx + x, my + y, 1, 1); }
      }
    };
    if (S.moon) sunDisc(Math.round(W * 0.86), Math.round(H * 0.16), 10, "#f4ecd8", "#c9bfa8", S.sky[3]);
    if (S.sun) sunDisc(Math.round(W * 0.82), Math.round(S.sunLow ? H * 0.5 : H * 0.18), S.sunLow ? 16 : 11, S.sun, null, S.sky[S.sunLow ? 4 : 2]);
    const hillY = (x, k) => [
      H * 0.62 + Math.sin(x / 37) * 6 + Math.sin(x / 13) * 2,
      H * 0.70 + Math.sin(x / 51 + 2) * 8 + Math.sin(x / 17) * 2,
      H * 0.80 - Math.max(0, 22 - Math.abs(x - W * 0.5) / 4) + Math.sin(x / 23) * 2][k];
    sc.hillY = hillY;
    // predios: camada de tras clarinha e camada da frente com janela. algumas janelas ficam numa lista pra piscar
    if (S.city) {
      const base = Math.round(H * 0.68);
      for (const layer of ["far", "near"]) {
        let x = -(rnd() * 6 | 0);
        const far = layer === "far", col = S.city[layer];
        while (x < W) {
          const bw = (far ? 10 : 12) + (rnd() * (far ? 10 : 14) | 0);
          const bh = Math.round((far ? 26 : 14) + rnd() * H * (far ? 0.3 : 0.26)), by = base - bh;
          c.fillStyle = col; c.fillRect(x, by, bw, H - by);
          if (!far) {
            c.fillStyle = shade(col, 1.35); c.fillRect(x, by, 1, base - by);
            c.fillStyle = shade(col, 0.7); c.fillRect(x + bw - 1, by, 1, base - by);
            c.fillStyle = shade(col, 1.2); c.fillRect(x, by, bw, 1);
            const top = rnd();
            if (top < 0.25) { c.fillStyle = col; c.fillRect(x + (bw >> 1), by - 6, 1, 6); c.fillStyle = "#ff4a4a"; c.fillRect(x + (bw >> 1), by - 7, 1, 1); }
            else if (top < 0.45) { c.fillStyle = col; c.fillRect(x + 2, by - 4, 4, 4); c.fillRect(x + 3, by - 5, 2, 1); }
            else if (top < 0.6) { c.fillStyle = col; c.fillRect(x + 1, by - 2, bw - 2, 2); }
            for (let wy = by + 3; wy < base - 2; wy += 4) for (let wx = x + 2; wx < x + bw - 2; wx += 3) {
              const on = rnd() < S.city.lit;
              c.fillStyle = on ? S.city.win[rnd() * S.city.win.length | 0] : shade(col, 0.6);
              c.fillRect(wx, wy, 2, 2);
              if (on && rnd() < 0.15) sc.wins.push({x: wx, y: wy, off: shade(col, 0.6), p: rnd() * 100});
            }
          } else {
            c.fillStyle = shade(col, 1.15);
            for (let wy = by + 4; wy < base - 2; wy += 6) for (let wx = x + 2; wx < x + bw - 2; wx += 4) if (rnd() < 0.25) c.fillRect(wx, wy, 1, 2);
          }
          x += bw + (far ? 0 : (rnd() * 3 | 0));
        }
      }
    }
    // 3 colinas, a da frente eh onde o boneco fica. tem uns tufinhos de grama
    for (let k = 0; k < 3; k++) for (let x = 0; x < W; x++) {
      const y0 = Math.round(hillY(x, k));
      c.fillStyle = S.hills[k]; c.fillRect(x, y0, 1, H - y0);
      if (k === 2) {
        c.fillStyle = S.grass; c.fillRect(x, y0, 1, 1); if (x % 7 === 0) c.fillRect(x, y0 - 1, 1, 1);
        c.fillStyle = shade(S.hills[2], 0.85);
        for (let y = y0 + 3; y < H; y += 3) if (BAYER[((y >> 1) % 4) * 4 + (x % 4)] < 3) c.fillRect(x, y, 1, 1);
      }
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
      c.fillStyle = shade(S.wall, 0.8); c.fillRect(hx + hw - 2, hy, 2, hh);
      const rh = Math.round(hw / 2) - 1;
      for (let i = 0; i < rh; i++) { c.fillStyle = i < 2 ? shade(S.roof) : S.roof; c.fillRect(hx - 2 + i, hy - 1 - i, hw + 4 - i * 2, 1); }
      c.fillStyle = "#1a1433"; c.fillRect(hx + hw - 6, hy + hh - 8, 4, 8);
      c.fillStyle = shade(S.roof); c.fillRect(hx + hw - 4, hy - rh + 1, 3, 5);
      sc.wins.push({x: hx + 3, y: hy + 4, col: S.win, off: shade(S.win, 0.8), house: 1, wall: S.wall});
      if (S.big) sc.wins.push({x: hx + 10, y: hy + 4, col: S.win, off: shade(S.win, 0.8), house: 1, wall: S.wall});
    }
    // arvore do lado do boneco
    const tx = Math.round(W * 0.5) + 22, ty = Math.round(hillY(tx, 2));
    c.fillStyle = S.trunk; c.fillRect(tx, ty - 22, 3, 22); c.fillRect(tx - 3, ty - 14, 3, 1); c.fillRect(tx + 3, ty - 17, 3, 1);
    [[0, -30, 12], [-8, -26, 8], [8, -25, 9], [2, -38, 8]].forEach(([ox, oy, rr]) => {
      for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) if (x * x + y * y <= rr * rr) {
        c.fillStyle = S.leaf[x + y > rr * 0.4 ? 2 : (x + y < -rr * 0.5 ? 0 : 1)]; c.fillRect(tx + 1 + ox + x, ty + oy + y, 1, 1); }
    });
    if (S.bench) { const bx = tx - 20, by = Math.round(hillY(bx, 2)); c.fillStyle = "#6a4428"; c.fillRect(bx, by - 5, 14, 2); c.fillRect(bx, by - 9, 14, 1); c.fillRect(bx + 1, by - 3, 1, 3); c.fillRect(bx + 12, by - 3, 1, 3); }
    // vc + quem ta na sua vida. n fica no fundo pq eles pulam qnd vc acerta
    const px = Math.round(W * 0.5) - 6, ground = x => Math.round(hillY(x, 2)) + 1;
    if (who) {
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
    // nuvens: pre-desenha uns modelos e espalha pelo ceu
    if (S.clouds) {
      for (let k = 0; k < 4; k++) sc.cloudSpr.push(makeCloud(26 + (rnd() * 26 | 0), S.clouds.col, S.clouds.shade, S.clouds.hi));
      for (let k = 0; k < S.clouds.n; k++) sc.clouds.push({x: rnd() * W, y: 4 + rnd() * H * 0.32, s: k % 4, v: 1.5 + rnd() * 3});
    }
    for (let k = 0; k < 4; k++) sc.darkSpr.push(makeCloud(34 + (rnd() * 30 | 0), "#5a5a72", "#3e3e55", "#6e6e88"));
    for (let k = 0; k < 7; k++) sc.fx.push({x: rnd() * W, y: rnd() * H * 0.25 - 4, s: k % 4, v: 3 + rnd() * 3});
    return sc;
  }

  // eventos de sequencia (arco iris, fogos etc). o game.js chama ART.event(sc, nivel)
  function event(sc, lvl) {
    const list = sc.S.events || [];
    if (!list.length) return null;
    const kind = list[lvl % list.length];
    sc.events.push({kind, t: 0, lvl, parts: []});
    return kind;
  }
  // flor nasce na colina (dia) ou estrela acende (noite). chama qnd acerta PERFEITO
  function grow(sc) {
    if (sc.S.night) { if (sc.newStars.length < 140) sc.newStars.push({x: Math.random() * sc.W | 0, y: Math.random() * sc.H * 0.5 | 0, t: 0}); }
    else if (sc.grown.length < 160) {
      const x = Math.random() * sc.W | 0;
      sc.grown.push({x, y: Math.round(sc.hillY(x, 2)) + 3 + (Math.random() * 10 | 0), t: 0, col: ["#ffffff", "#ffe066", "#ff8fb1", "#b49cff", "#7ad8ff"][Math.random() * 5 | 0]});
    }
  }

  // coisas q mexem. wx = clima do jogo: {overcast, rain, bright, flash, jump}
  const parts = [], drops = [];
  function animate(c, sc, t, dt, wx = {}) {
    const S = sc.S, W = sc.W, H = sc.H, oc = wx.overcast || 0, rain = wx.rain || 0, br = wx.bright || 0;
    // estrelas: piscam mais qnd vc ta indo bem
    for (const s of sc.stars) {
      const a = Math.sin(t / 700 + s.p) * (1 - oc * 0.8);
      if (a > -0.3) { c.fillStyle = a > 0.8 && s.s > 0.85 ? "#ffcf6b" : "#f4ecd8"; c.globalAlpha = Math.min(1, 0.4 + 0.6 * Math.max(0, a) + br * 0.3); c.fillRect(s.x, s.y, 1, 1);
        if (s.s > 0.93 - br * 0.1 && a > 0.7) { c.fillRect(s.x - 1, s.y, 3, 1); c.fillRect(s.x, s.y - 1, 1, 3); } }
    }
    for (const s of sc.newStars) {
      s.t += dt; const a = Math.min(1, s.t * 2) * (0.6 + 0.4 * Math.sin(t / 300 + s.x));
      c.globalAlpha = a * (1 - oc * 0.7); c.fillStyle = "#ffe9a0"; c.fillRect(s.x, s.y, 1, 1);
      if (s.t < 0.6) { c.fillRect(s.x - 1, s.y, 3, 1); c.fillRect(s.x, s.y - 1, 1, 3); }
    }
    c.globalAlpha = 1;
    // nuvens normais andando
    for (const cl of sc.clouds) {
      cl.x += cl.v * dt; const spr = sc.cloudSpr[cl.s];
      if (cl.x > W + 4) cl.x = -spr.width - 4;
      c.globalAlpha = 1 - oc * 0.4; c.drawImage(spr, Math.round(cl.x), Math.round(cl.y));
    }
    // nuvens de chuva: chegam conforme vc erra
    if (oc > 0.02) for (const cl of sc.fx) {
      cl.x += cl.v * dt; const spr = sc.darkSpr[cl.s];
      if (cl.x > W + 4) cl.x = -spr.width - 4;
      c.globalAlpha = Math.min(1, oc * 1.3); c.drawImage(spr, Math.round(cl.x), Math.round(cl.y));
    }
    c.globalAlpha = 1;
    drawEvents(c, sc, t, dt);
    // janelas piscando
    for (const w of sc.wins) {
      if (w.house) {
        c.fillStyle = Math.sin(t / 300) + Math.sin(t / 170) > 1.6 ? w.off : w.col;
        c.fillRect(w.x, w.y, 4, 4); c.fillStyle = w.wall; c.fillRect(w.x + 2, w.y, 1, 4); c.fillRect(w.x, w.y + 2, 4, 1);
      } else if (Math.sin(t / 2300 + w.p) > 0.6) { c.fillStyle = w.off; c.fillRect(w.x, w.y, 2, 2); }
    }
    // flores q nasceram
    for (const f of sc.grown) {
      f.t += dt; const g = Math.min(1, f.t * 3);
      c.fillStyle = "#3f9a4a"; c.fillRect(f.x, f.y - Math.round(g * 2), 1, Math.round(g * 2) + 1);
      if (g >= 1) { c.fillStyle = f.col; c.fillRect(f.x, f.y - 3, 1, 1); c.fillRect(f.x - 1, f.y - 2, 1, 1); c.fillRect(f.x + 1, f.y - 2, 1, 1); c.fillStyle = "#ffe066"; c.fillRect(f.x, f.y - 2, 1, 1); }
    }
    // gnt. o principal pula mais, os outros pulam um pouquinho dps
    const jump = wx.jump || 0;
    for (const p of sc.people) {
      const j = p.main ? jump : Math.max(0, jump - (p.d || 0) * 3) * 0.6;
      sprite(c, p.rows, p.x, p.y - Math.round(Math.sin(Math.min(1, j) * Math.PI) * 3), "#c98a4a", p.pal);
    }
    // particulas do clima normal da fase (mais bicho qnd vc ta indo bem)
    const fx = S.fx, want = {flies: 10 + br * 14, butterflies: 6 + br * 10, rain: 90, leaves: 18 + br * 10, birds: 5}[fx] | 0;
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
      if (fx === "rain") { p.y += 180 * dt; p.x -= 30 * dt; c.fillStyle = "#6a8ac0"; c.globalAlpha = 0.5;
        c.fillRect(p.x | 0, p.y | 0, 1, 3); c.globalAlpha = 1; if (p.y > H) parts[i] = spawnPart(fx, W, H); }
      if (fx === "leaves") { p.y += 12 * dt; p.x += Math.sin(p.t * 1.5 + p.ph) * 0.4 + 5 * dt; c.fillStyle = p.col;
        c.fillRect(p.x | 0, p.y | 0, Math.sin(p.t * 4) > 0 ? 2 : 1, 1); if (p.y > H || p.x > W) parts[i] = spawnPart(fx, W, H); }
      if (fx === "birds") { p.x += 10 * dt; const f = Math.sin(p.t * 8) > 0; c.fillStyle = "#2a1538";
        c.fillRect(p.x | 0, p.y | 0, 1, 1); c.fillRect((p.x | 0) - 1, (p.y | 0) - (f ? 1 : 0), 1, 1); c.fillRect((p.x | 0) + 1, (p.y | 0) - (f ? 1 : 0), 1, 1);
        if (p.x > W + 4) parts[i] = spawnPart(fx, W, H); }
    }
    // chuva q vc mesmo trouxe errando
    const wantDrops = Math.round(rain * 160);
    while (drops.length < wantDrops) drops.push({x: Math.random() * (W + 40), y: Math.random() * H});
    if (drops.length > wantDrops) drops.length = wantDrops;
    c.fillStyle = "#9ab4e0";
    for (const d of drops) { d.y += 200 * dt; d.x -= 40 * dt; c.globalAlpha = 0.55; c.fillRect(d.x | 0, d.y | 0, 1, 3); if (d.y > H) { d.y = -4; d.x = Math.random() * (W + 40); } }
    c.globalAlpha = 1;
    if (oc > 0.02) { c.globalAlpha = oc * 0.32; c.fillStyle = "#1a1a30"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (br > 0.05 && !S.night) { c.globalAlpha = br * 0.08; c.fillStyle = "#fff2b0"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if ((wx.flash || 0) > 0.01) { c.globalAlpha = wx.flash * 0.6; c.fillStyle = "#e8f0ff"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  }
  function spawnPart(fx, W, H, init) {
    const r = Math.random;
    if (fx === "flies") return {x: r() * W, y: H * 0.6 + r() * H * 0.35, t: 0, ph: r() * 6};
    if (fx === "butterflies") return {x: init ? r() * W : -4, y: H * 0.5 + r() * H * 0.35, t: r() * 9, ph: r() * 6, col: ["#ffffff", "#ffe066", "#ff8fb1", "#a0e0ff"][r() * 4 | 0]};
    if (fx === "rain") return {x: r() * (W + 40), y: init ? r() * H : -4, t: 0};
    if (fx === "leaves") return {x: init ? r() * W : r() * W * 0.7, y: init ? r() * H : -3, t: 0, ph: r() * 6, col: ["#e07a3a", "#c95a2a", "#f0a040"][r() * 3 | 0]};
    if (fx === "birds") return {x: init ? r() * W : -4, y: 10 + r() * H * 0.3, t: r() * 5};
    return {x: 0, y: 0, t: 0};
  }
  function resetParts() { parts.length = 0; drops.length = 0; }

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

  return {ICONS, PEOPLE, SCENES, sprite, icon, ring, arc, disc, build, animate, resetParts, event, grow, BAYER};
})();
