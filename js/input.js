// controles: teclado + controle de xbox/playstation.
// o navegador ve os dois como "gamepad padrao", ent os numeros dos botoes sao iguais.
// so muda o desenho na tela (A vs ✕ etc)
// botoes: 0 A/✕  1 B/○  2 X/□  3 Y/△  4 LB/L1  5 RB/R1  6 LT/L2  7 RT/R2  9 start  12-15 direcional
window.INPUT = (() => {
  // cordas de cima pra baixo, a chave eh qnts cordas tem. no jogo so vale botao, nada de direcional/analogico
  // calmo/ritmado = so os gatilhos (LT LB RB RT). intenso pra frente = gatilhos + botoes
  const PAD_SOFT = {
    2: [4, 5],
    3: [4, 5, 7],
    4: [6, 4, 5, 7]
  };
  const PAD_HARD = {
    2: [4, 5],
    3: [4, 5, 0],
    4: [4, 5, 1, 0],
    5: [6, 4, 5, 7, 0],
    6: [6, 4, 5, 7, 1, 0],
    7: [6, 4, 5, 7, 3, 1, 0],
    8: [6, 4, 5, 7, 3, 2, 1, 0]
  };
  let hard = false;
  const PAD = new Proxy({}, {get: (_, n) => (hard ? PAD_HARD : PAD_SOFT)[n] || PAD_HARD[n]});
  const KEYS = {
    2: ["KeyF", "KeyJ"],
    3: ["KeyD", "KeyF", "KeyJ"],
    4: ["KeyD", "KeyF", "KeyJ", "KeyK"],
    5: ["KeyS", "KeyD", "KeyF", "KeyJ", "KeyK"],
    6: ["KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL"],
    7: ["KeyA", "KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL"],
    8: ["KeyA", "KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL", "Semicolon"]
  };
  const NAMES = {
    xbox: {0: ["A", "#5cc85c"], 1: ["B", "#e8554e"], 2: ["X", "#4a8ef0"], 3: ["Y", "#f0c040"], 4: ["LB"], 5: ["RB"], 6: ["LT"], 7: ["RT"], 8: ["View"], 9: ["Menu"]},
    ps:   {0: ["✕", "#8ab4ff"], 1: ["○", "#ff6b6b"], 2: ["□", "#ff8fd8"], 3: ["△", "#5fd3a0"], 4: ["L1"], 5: ["R1"], 6: ["L2"], 7: ["R2"], 8: ["Share"], 9: ["Options"]}
  };
  const DPAD = {12: "↑", 13: "↓", 14: "←", 15: "→"};

  let pref = 0;            // 0 automatico, 1 xbox, 2 playstation (vem das opcoes)
  let detected = null;
  let lastDevice = "kb";   // ultimo q o jogador mexeu
  const prev = {};
  const listeners = {down: [], up: [], device: []};

  const padType = () => pref === 1 ? "xbox" : pref === 2 ? "ps" : (detected || "xbox");
  function setPref(p) { pref = p; emit("device"); }
  function emit(k, ...a) { listeners[k].forEach(f => f(...a)); }
  function useDevice(d) { if (d !== lastDevice) { lastDevice = d; emit("device"); } }

  // chama td frame. ve oq apertou/soltou no controle
  function poll() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = null;
    for (const p of pads) if (p && p.connected) { gp = p; break; }
    if (!gp) { if (detected) { detected = null; emit("device"); } return; }
    const type = /054c|playstation|dualsense|dualshock|sony/i.test(gp.id) ? "ps" : "xbox";
    if (type !== detected) { detected = type; emit("device"); }
    gp.buttons.forEach((b, i) => {
      const on = b.pressed || b.value > 0.5;   // gatilho conta como apertado da metade pra baixo
      if (on && !prev[i]) { useDevice("pad"); emit("down", i); }
      if (!on && prev[i]) emit("up", i);
      prev[i] = on;
    });
  }

  // desenho do botao em html. kb = codigo da tecla, pad = numero do botao
  function glyph(kind, v) {
    if (kind === "kb") {
      const t = v.replace(/^Key|^Digit/, "").replace("Space", "ESPAÇO").replace("Escape", "ESC").replace("Semicolon", "Ç").replace("Enter", "ENTER");
      return `<span class="key">${t}</span>`;
    }
    if (DPAD[v]) return `<span class="btn dp">${DPAD[v]}</span>`;
    const [txt, col] = NAMES[padType()][v] || ["?"];
    return `<span class="btn${col ? " face" : " wide"}" style="${col ? "color:" + col : ""}">${txt}</span>`;
  }
  const laneGlyph = (n, k) => lastDevice === "pad" ? glyph("pad", PAD[n][k]) : glyph("kb", KEYS[n][k]);

  addEventListener("keydown", () => useDevice("kb"), true);
  addEventListener("pointerdown", () => useDevice("kb"), true);
  addEventListener("gamepadconnected", () => poll());

  return {KEYS, PAD, poll, setHard: v => { hard = !!v; }, glyph, laneGlyph, setPref, padType, on: (k, f) => listeners[k].push(f),
    get device() { return lastDevice; }, get connected() { return !!detected; }};
})();
