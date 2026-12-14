// controles: teclado + controle de xbox/playstation.
// o navegador ve o controle como "gamepad padrao", ent os numeros dos botoes sao iguais nos dois.
// so muda o desenho q aparece na tela (A vs ✕ etc)
window.INPUT = (() => {
  // cordas de cima pra baixo. a qtd de cordas eh a chave
  const KEYS = {
    2: ["KeyF", "KeyJ"],
    3: ["KeyD", "KeyF", "KeyJ"],
    4: ["KeyD", "KeyF", "KeyJ", "KeyK"],
    5: ["KeyS", "KeyD", "KeyF", "KeyJ", "KeyK"],
    6: ["KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL"]
  };
  // mao esquerda no direcional, direita nos botoes. 14 ← 13 ↓ 15 → 12 ↑, 0 A/✕ 1 B/○ 2 X/□ 3 Y/△
  const PAD = {
    2: [14, 0],
    3: [14, 0, 1],
    4: [14, 13, 0, 1],
    5: [14, 13, 15, 0, 1],
    6: [14, 13, 15, 2, 0, 1]
  };
  const NAMES = {
    xbox: {0: ["A", "#5cc85c"], 1: ["B", "#e8554e"], 2: ["X", "#4a8ef0"], 3: ["Y", "#f0c040"], 4: ["LB"], 5: ["RB"], 6: ["LT"], 7: ["RT"], 8: ["View"], 9: ["Menu"]},
    ps:   {0: ["✕", "#8ab4ff"], 1: ["○", "#ff6b6b"], 2: ["□", "#ff8fd8"], 3: ["△", "#5fd3a0"], 4: ["L1"], 5: ["R1"], 6: ["L2"], 7: ["R2"], 8: ["Share"], 9: ["Options"]}
  };
  const DPAD = {12: "↑", 13: "↓", 14: "←", 15: "→"};

  let pref = 0;            // 0 automatico, 1 xbox, 2 playstation (vem das opcoes)
  let detected = null;     // o q o navegador disse q ta conectado
  let padName = "";
  let lastDevice = "kb";   // ultimo q o jogador mexeu: "kb" ou "pad"
  const prev = {};
  const listeners = {down: [], up: [], device: []};

  const padType = () => pref === 1 ? "xbox" : pref === 2 ? "ps" : (detected || "xbox");
  function setPref(p) { pref = p; emit("device"); }
  function emit(k, ...a) { listeners[k].forEach(f => f(...a)); }
  function useDevice(d) { if (d !== lastDevice) { lastDevice = d; emit("device"); } }

  // chama isso td frame. ve oq mudou no controle e solta os eventos
  function poll() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = null;
    for (const p of pads) if (p && p.connected) { gp = p; break; }
    if (!gp) { if (detected) { detected = null; padName = ""; emit("device"); } return; }
    const type = /054c|playstation|dualsense|dualshock|sony/i.test(gp.id) ? "ps" : "xbox";
    if (type !== detected) { detected = type; padName = gp.id.replace(/\(.*?\)/g, "").trim(); emit("device"); }
    const st = {};
    gp.buttons.forEach((b, i) => { st[i] = b.pressed || b.value > 0.5; });
    // analogico esquerdo tb funciona como direcional
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    if (ax < -0.6) st[14] = true; if (ax > 0.6) st[15] = true;
    if (ay < -0.6) st[12] = true; if (ay > 0.6) st[13] = true;
    for (const i of Object.keys(st)) {
      if (st[i] && !prev[i]) { useDevice("pad"); emit("down", +i); }
      if (!st[i] && prev[i]) emit("up", +i);
      prev[i] = st[i];
    }
  }

  // desenho do botao em html. kb = codigo da tecla ("KeyF"), pad = numero do botao
  function glyph(kind, v) {
    if (kind === "kb") return `<span class="key">${v.replace(/^Key|^Digit/, "").replace("Space", "ESPAÇO").replace("Escape", "ESC")}</span>`;
    if (DPAD[v]) return `<span class="btn dp">${DPAD[v]}</span>`;
    const [txt, col] = NAMES[padType()][v] || ["?"];
    return `<span class="btn${col ? " face" : " wide"}" style="${col ? "color:" + col : ""}">${txt}</span>`;
  }
  // glyph da corda k qnd tem n cordas, do jeito q o jogador ta jogando agr
  const laneGlyph = (n, k) => lastDevice === "pad" ? glyph("pad", PAD[n][k]) : glyph("kb", KEYS[n][k]);

  addEventListener("keydown", () => useDevice("kb"), true);
  addEventListener("pointerdown", () => useDevice("kb"), true);
  addEventListener("gamepadconnected", () => poll());

  return {KEYS, PAD, poll, glyph, laneGlyph, setPref, padType, on: (k, f) => listeners[k].push(f),
    get device() { return lastDevice; }, get connected() { return !!detected; }, get padName() { return padName; }};
})();
