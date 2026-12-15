window.DATA = (() => {
  const CATS = {
    brincadeira: {icon: "bola", col: "#ffd36b", label: ["brincadeiras", "play"]},
    familia:     {icon: "casa", col: "#ff9f6b", label: ["família", "family"]},
    amor:        {icon: "coracao", col: "#ff6b9a", label: ["amor", "love"]},
    sonhos:      {icon: "estrela", col: "#ffe066", label: ["sonhos", "dreams"]},
    saude:       {icon: "maca", col: "#7ee081", label: ["saúde", "health"]},
    amizade:     {icon: "amigos", col: "#7ad8ff", label: ["amizades", "friendship"]},
    estudo:      {icon: "livro", col: "#b49cff", label: ["estudos", "studies"]},
    musica:      {icon: "nota", col: "#f4ecd8", label: ["música", "music"]},
    trabalho:    {icon: "maleta", col: "#c9a27a", label: ["trabalho", "work"]},
    contas:      {icon: "moeda", col: "#e8c34a", label: ["contas", "bills"]},
    filho:       {icon: "bebe", col: "#ffb3d1", label: ["filhos", "children"]},
    memoria:     {icon: "foto", col: "#d8c8a8", label: ["memórias", "memories"]},
    flor:        {icon: "flor", col: "#ff8fb1", label: ["pequenas alegrias", "small joys"]},
    pet:         {icon: "pata", col: "#d9a066", label: ["seu cachorro", "your dog"]},
    tempo:       {icon: "relogio", col: "#9ad0ff", label: ["tempo", "time"]}
  };

  const INSTRUMENTS = {
    cello:    {who: ["seus pais", "your parents"], name: ["violoncelo", "cello"], col: "#ff9f6b", icon: "cello", pan: -0.45},
    violao:   {who: ["seu melhor amigo", "your best friend"], name: ["violão", "guitar"], col: "#7ad8ff", icon: "violao", pan: 0.4},
    cordas:   {who: ["seu amor", "your love"], name: ["violino", "violin"], col: "#ff6b9a", icon: "violino", pan: 0.22},
    caixinha: {who: ["seu filho", "your child"], name: ["caixinha de música", "music box"], col: "#ffb3d1", icon: "caixinha", nonInst: 1, pan: 0.55},
    synth:    {who: ["sua carreira", "your career"], name: ["sintetizador", "synthesizer"], col: "#c9a27a", icon: "synth", pan: -0.55},
    xilo:     {who: ["seu cachorro", "your dog"], name: ["xilofone", "xylophone"], col: "#d9a066", icon: "xilo", pan: -0.25}
  };

  const SONGS = {
    menu: {bpm: 66, style: "menu", lead: "caixinha", form: "A B A C", parts: {
      A: ["Am F C G", "E5/1 A5/1 C6/1 B5/1 | A5/2 C6/1 A5/1 | G5/1 E5/1 G5/1 C6/1 | B5/3 -/1"],
      B: ["Am F C E", "C6/1 B5/1 A5/1 E5/1 | F5/2 A5/1 C6/1 | E6/1.5 D6/0.5 C6/1 G5/1 | G#5/3 -/1"],
      C: ["Dm Am E Am", "F5/1 A5/1 D6/1 C6/1 | C6/1 B5/1 A5/2 | G#5/1 B5/1 E6/1 D6/1 | C6/1 B5/0.5 A5/0.5 A5/2"]}},

    infancia: {bpm: 88, style: "brinca", play: "xiloLead", mood: "Primeiros passos", form: "A B A C B D", parts: {
      A: ["C F G C", "C5/0.5 C5/0.5 G5/1 G5/1 E5/1 | A5/1 A5/1 F5/2 | G5/1 F5/1 E5/1 D5/1 | C5/2 -/2"],
      B: ["F C G C", "F5/1 A5/1 C6/1 A5/1 | G5/1 E5/1 C5/2 | D5/0.5 E5/0.5 F5/1 G5/1 B5/1 | C6/2 -/2"],
      C: ["C Am F G", "E5/0.5 G5/0.5 E5/0.5 G5/0.5 C6/2 | A5/0.5 G5/0.5 E5/1 A5/2 | F5/0.5 G5/0.5 A5/0.5 C6/0.5 A5/1 F5/1 | G5/3 -/1"],
      D: ["F G C C", "A5/1 F5/1 A5/1 C6/1 | B5/1 D6/1 G5/2 | E6/1 D6/1 C6/1 G5/1 | C6/4"]}},
    infancia_quintal: {bpm: 100, style: "marcha", play: "toy", mood: "Quintal", form: "A B A B C", parts: {
      A: ["C G C G", "E5/1 G5/1 E5/1 C5/1 | D5/1 G5/1 B5/2 | C6/1 B5/1 A5/1 G5/1 | D5/2 G5/2"],
      B: ["F C G C", "A5/0.5 A5/0.5 A5/1 C6/1 A5/1 | G5/0.5 G5/0.5 G5/1 E5/2 | F5/1 E5/1 D5/1 B4/1 | C5/2 -/2"],
      C: ["Am F G C", "C6/1 E6/1 C6/1 A5/1 | F5/1 A5/1 C6/2 | B5/0.5 C6/0.5 D6/1 G5/2 | C6/4"]}},

    adol_rebelde: {bpm: 138, style: "rock", play: "guitLead", mood: "Rebelde", form: "A A B C A B C C", parts: {
      A: ["Em C G D", "E5/0.5 E5/0.5 G5/1 E5/0.5 D5/0.5 E5/1 | G5/0.5 G5/0.5 A5/1 G5/0.5 E5/0.5 C5/1 | B5/1 B5/0.5 A5/0.5 G5/1 D5/1 | F#5/2 A5/2"],
      B: ["Em C G D", "B5/0.5 B5/0.5 B5/0.5 A5/0.5 G5/1 E5/1 | C6/1 B5/0.5 G5/0.5 E5/2 | D6/0.5 D6/0.5 B5/1 G5/0.5 A5/0.5 B5/1 | A5/3 -/1"],
      C: ["C D Em Em", "E6/1 E6/1 D6/1 B5/1 | D6/1 C6/1 A5/2 | B5/1.5 G5/0.5 E5/1 G5/1 | E5/2 -/2"]}},
    adol_sonhadora: {bpm: 92, style: "dream", play: "bell", mood: "Sonhadora", form: "A B A B A C", parts: {
      A: ["D Bm G A", "F#5/1 A5/1 D6/2 | C#6/1 B5/1 F#5/2 | G5/1 B5/1 D6/1 E6/1 | C#6/3 -/1"],
      B: ["G A F#m Bm", "B5/1 D6/1 G6/2 | F#6/1 E6/1 C#6/2 | A5/1 C#6/1 F#6/1 E6/1 | D6/3 -/1"],
      C: ["G A D D", "D6/1 B5/1 G5/1 B5/1 | A5/1 C#6/1 E6/2 | F#6/1 E6/1 D6/1 A5/1 | D6/4"]}},
    adol_amigos: {bpm: 120, style: "pop", play: "pluck", mood: "Entre amigos", form: "A B C A B C", parts: {
      A: ["G D Em C", "D5/0.5 G5/0.5 G5/0.5 A5/0.5 B5/1 G5/1 | A5/0.5 F#5/0.5 D5/1 A5/1 F#5/1 | G5/0.5 B5/0.5 E6/1 D6/0.5 B5/0.5 G5/1 | E5/1 G5/1 C6/2"],
      B: ["G D Em C", "B5/1 D6/1 B5/0.5 A5/0.5 G5/1 | F#5/1 A5/1 D6/2 | E6/0.5 D6/0.5 B5/1 G5/1 B5/1 | C6/1 B5/1 A5/2"],
      C: ["C D G Em C D G G", "E6/1 E6/1 D6/1 C6/1 | D6/2 A5/2 | B5/1 D6/1 G6/2 | E6/1 D6/1 B5/2 | C6/1 E6/1 G6/1 E6/1 | F#6/1 E6/1 D6/1 A5/1 | G6/2 D6/1 B5/1 | G5/4"]}},
    adol_banda: {bpm: 150, style: "punk", play: "guitLead", mood: "Garagem", form: "A A B C A C", parts: {
      A: ["G C D G", "G5/0.5 G5/0.5 B5/0.5 D6/0.5 D6/1 B5/1 | C6/0.5 C6/0.5 E6/0.5 C6/0.5 G5/2 | A5/0.5 A5/0.5 B5/0.5 C6/0.5 D6/1 F#5/1 | G5/3 -/1"],
      B: ["Em C G D", "B5/1 B5/0.5 A5/0.5 G5/1 E5/1 | E6/1 D6/0.5 C6/0.5 G5/2 | D6/0.5 D6/0.5 B5/1 G5/1 B5/1 | A5/2 D6/2"],
      C: ["C D Em C D G", "E6/1 E6/1 D6/1 C6/1 | D6/1 D6/1 C6/1 A5/1 | B5/0.5 B5/0.5 G5/1 E5/2 | E6/1 D6/1 C6/1 G5/1 | F#5/1 A5/1 D6/2 | G6/4"]}},

    adulto_corrida: {bpm: 126, style: "eletro", play: "leadSq", mood: "Correria", form: "A A B A B C A C", parts: {
      A: ["Am F C G", "A5/0.5 C6/0.5 E6/0.5 A5/0.5 C6/0.5 E6/0.5 A6/1 | F6/0.5 E6/0.5 C6/0.5 A5/0.5 F5/1 A5/1 | G5/0.5 C6/0.5 E6/0.5 G5/0.5 C6/0.5 E6/0.5 G6/1 | D6/1 B5/1 G5/2"],
      B: ["Dm Am E Am", "D6/0.5 F6/0.5 A6/1 F6/0.5 D6/0.5 A5/1 | C6/0.5 E6/0.5 A6/1 E6/0.5 C6/0.5 A5/1 | B5/0.5 G#5/0.5 E5/1 G#5/0.5 B5/0.5 E6/1 | A5/3 -/1"],
      C: ["F G Am Am", "C6/1 A5/0.5 C6/0.5 F6/1 E6/1 | D6/1 B5/0.5 D6/0.5 G6/1 F6/1 | E6/1 C6/1 A5/1 E6/1 | A6/4"]}},
    adulto_paixao: {bpm: 108, style: "warm", play: "sax", mood: "Paixão", form: "A B A B C A C", parts: {
      A: ["F Dm Bb C", "A5/1 C6/1 F6/1.5 E6/0.5 | D6/1 A5/1 F5/2 | D6/1 C6/0.5 Bb5/0.5 A5/1 G5/1 | E5/1 G5/1 C6/2"],
      B: ["Bb C Am Dm", "F5/1 Bb5/1 D6/1 F6/1 | E6/1.5 D6/0.5 C6/2 | C6/1 A5/1 E5/1 A5/1 | F5/2 D6/2"],
      C: ["Gm C F F", "Bb5/1 D6/1 G6/1 F6/1 | E6/1 C6/1 G5/1 Bb5/1 | A5/1 C6/1 F6/1 E6/1 | F6/4"]}},
    adulto_estrada: {bpm: 116, style: "folk", play: "flauta", mood: "Estrada", form: "A A B A C B C", parts: {
      A: ["D G D A", "D5/0.5 F#5/0.5 A5/1 F#5/0.5 A5/0.5 D6/1 | B5/1 G5/1 D5/2 | F#5/0.5 G5/0.5 A5/1 D6/1 A5/1 | E5/0.5 F#5/0.5 G5/1 A5/2"],
      B: ["Bm G D A", "B5/1 D6/1 F#6/1 D6/1 | G6/1 E6/1 B5/2 | A5/1 D6/1 F#6/1 E6/1 | C#6/3 -/1"],
      C: ["G A D D", "B5/0.5 D6/0.5 G6/1 F#6/0.5 E6/0.5 D6/1 | C#6/0.5 E6/0.5 A6/1 G6/0.5 E6/0.5 C#6/1 | D6/1 A5/1 F#5/1 A5/1 | D6/4"]}},
    adulto_casa: {bpm: 104, style: "urbano", play: "epiano", mood: "Casa", form: "A B A B C", parts: {
      A: ["C Am Dm G", "E5/1 G5/1 C6/1.5 B5/0.5 | A5/1 C6/1 E6/2 | D6/1 C6/1 A5/1 F5/1 | G5/3 -/1"],
      B: ["F G Em Am", "A5/1 C6/1 F6/1 E6/1 | D6/1 B5/1 G5/2 | G5/1 B5/1 E6/1 D6/1 | C6/3 -/1"],
      C: ["Dm G C C", "F5/1 A5/1 D6/1 C6/1 | B5/1 D6/1 G6/2 | E6/1 D6/1 C6/1 G5/1 | C6/4"]}},

    meia_peso: {bpm: 84, style: "beatles", play: "piano", mood: "Peso", form: "A B A B A C", parts: {
      A: ["Dm Bb F C", "D6/1 C6/1 A5/2 | Bb5/1 A5/1 F5/2 | A5/1 C6/1 F6/1 E6/1 | E6/3 -/1"],
      B: ["Gm Dm A Dm", "G5/1 Bb5/1 D6/2 | F6/1 E6/1 D6/2 | C#6/1 E6/1 A6/1 G6/1 | F6/3 -/1"],
      C: ["Bb C Dm Dm", "D6/1 F6/1 Bb5/2 | C6/1 E6/1 G6/2 | F6/1 D6/1 A5/1 F5/1 | D5/4"]}},
    meia_calma: {bpm: 80, style: "jazz", play: "sax", mood: "Calmaria", form: "A B A B A C", parts: {
      A: ["Bb Gm Eb F", "D6/1 F6/1 Bb5/2 | D6/1 Bb5/1 G5/2 | G5/1 Bb5/1 Eb6/1 D6/1 | C6/3 -/1"],
      B: ["Eb F Dm Gm", "Eb6/1 D6/1 C6/1 Bb5/1 | A5/1 C6/1 F6/2 | F6/1 D6/1 A5/1 D6/1 | G6/3 -/1"],
      C: ["Eb F Bb Bb", "G6/1 F6/1 Eb6/1 Bb5/1 | C6/1 F6/1 A5/2 | Bb5/1 D6/1 F6/1 D6/1 | Bb5/4"]}},
    meia_festa: {bpm: 144, style: "swing", play: "sax", mood: "Festa", form: "A A B A C B C", parts: {
      A: ["F Dm Gm C", "C6/0.5 A5/0.5 F5/1 A5/1 C6/1 | D6/1 F6/1 D6/2 | Bb5/0.5 G5/0.5 D5/1 G5/1 Bb5/1 | C6/2 E6/2"],
      B: ["Bb C Am Dm", "D6/1 Bb5/1 F5/1 Bb5/1 | E6/1 C6/1 G5/2 | C6/1 A5/0.5 C6/0.5 E6/1 A5/1 | D6/3 -/1"],
      C: ["Gm C F F", "G5/0.5 Bb5/0.5 D6/1 G6/1 F6/1 | E6/1 C6/1 G5/1 E5/1 | F5/1 A5/1 C6/1 E6/1 | F6/4"]}},

    velho_companhia: {bpm: 72, style: "classico", play: "piano", mood: "Companhia", vel: 0.9, form: "A B A B C", parts: {
      A: ["F C Dm Bb", "C6/2 A5/2 | G5/2 E5/2 | F5/1 A5/1 D6/2 | D6/2 F5/2"],
      B: ["Bb F C F", "F5/1 Bb5/1 D6/2 | C6/1 A5/1 F5/2 | E5/1 G5/1 C6/2 | A5/4"],
      C: ["Dm Bb C F", "A5/2 F5/2 | D6/2 Bb5/2 | G5/2 E5/2 | F5/4"]}},
    velho_solidao: {bpm: 66, style: "classico", play: "flauta", mood: "Solidão", vel: 0.8, form: "A B A B", parts: {
      A: ["Am Em F C", "E5/2 A5/2 | G5/2 B5/2 | A5/1 C6/1 F5/2 | E5/4"],
      B: ["Dm Am E Am", "F5/2 A5/2 | C6/2 E5/2 | G#5/2 B5/2 | A5/4"]}},
    velho_saudade: {bpm: 60, style: "classico", play: "piano", mood: "Saudade", vel: 0.85, form: "A B A C", parts: {
      A: ["Dm Bb F A", "A5/2 D6/2 | F5/2 Bb5/2 | C6/1 A5/1 F5/2 | E5/4"],
      B: ["Gm Dm Bb A", "G5/2 Bb5/2 | A5/2 F5/2 | D6/1 C6/1 Bb5/2 | C#6/4"],
      C: ["Dm Bb Gm A Dm Dm", "F5/2 A5/2 | D6/2 F6/2 | E6/1 D6/1 Bb5/2 | A5/3 -/1 | D6/2 A5/2 | D5/4"]}},
    fim: {bpm: 52, style: "requiem", play: "piano", vel: 0.9, form: "A B A C D E", parts: {
      A: ["Am F C E", "E5/3 C5/1 | A5/3 G5/1 | G5/2 E5/2 | G#5/4"],
      B: ["Am Dm G C", "A5/2 B5/1 C6/1 | D6/3 C6/1 | B5/2 G5/2 | E5/4"],
      C: ["F G Em Am", "C6/2 B5/1 A5/1 | B5/2 D6/2 | G5/2 B5/1 E5/1 | A5/4"],
      D: ["Dm Am E Am", "F6/3 E6/1 | E6/2 C6/2 | B5/2 G#5/1 B5/1 | A5/4"],
      E: ["F Dm E Am", "A5/2 C6/2 | F5/2 D5/2 | E5/2 G#5/2 | A5/4"]}}
  };

  function pickSong(i, G) {
    const s = G.stats, f = G.flags;
    if (i === 0) return Math.random() < 0.5 ? "infancia" : "infancia_quintal";
    if (i === 1) {
      const opts = [["adol_amigos", s.amizade], ["adol_rebelde", s.alegria + s.coragem], ["adol_sonhadora", s.sonhos],
        ["adol_banda", f.guitar ? s.alegria + s.familia + 1 : -9]];
      opts.sort((a, b) => b[1] - a[1]);
      return opts[0][0];
    }
    if (i === 2) return f.passion ? "adulto_paixao" : f.traveler ? "adulto_estrada" : f.partner && !f.career ? "adulto_casa" : "adulto_corrida";
    if (i === 3) return s.arrependimento >= 2 ? "meia_peso" : s.alegria >= 4 ? "meia_festa" : "meia_calma";
    return f.partner || f.friend ? "velho_companhia" : s.arrependimento >= 3 ? "velho_saudade" : "velho_solidao";
  }

  const CHAPTERS = [
    {id: "infancia", scene: "infancia", roman: "I", name: ["INFÂNCIA", "CHILDHOOD"], ages: [0, 12], person: "crianca",
      line: ["Tudo é novo. Até o chão.", "Everything is new. Even the floor."], approach: 1.7, lane: 2.3, fade: 1, holdMin: 2,
      tip: ["Acerte as notas no tempo da música.", "Hit the notes in time with the music."],
      weights: {brincadeira: 4, familia: 3, sonhos: 2, saude: 1, musica: 1, pet: 2, amizade: 1}},
    {id: "adolescencia", scene: "adolescencia", roman: "II", name: ["ADOLESCÊNCIA", "TEENS"], ages: [13, 19], person: "jovem",
      line: ["O mundo fica maior. E mais barulhento.", "The world gets bigger. And louder."], approach: 1.3, lane: 1.8, fade: 1, holdMin: 2,
      tip: ["Notas longas: segure até o fim.", "Long notes: hold until the end."],
      weights: {estudo: 3, amizade: 3, amor: 2, sonhos: 2, musica: 2, familia: 1, pet: 1, saude: 1}},
    {id: "adulto", scene: "adulto", roman: "III", name: ["VIDA ADULTA", "ADULT LIFE"], ages: [20, 34], person: "adulto",
      line: ["Tudo ao mesmo tempo, agora.", "Everything, all at once, right now."], approach: 1.1, lane: 1.55, fade: 1, holdMin: 2,
      tip: ["Mais gente na sua vida, mais cordas para cuidar.", "More people in your life, more strings to look after."],
      weights: {trabalho: 4, contas: 3, familia: 2, amor: 2, saude: 2, filho: 3, amizade: 1, sonhos: 1}},
    {id: "meia", scene: "meia", roman: "IV", name: ["MEIA-IDADE", "MIDDLE AGE"], ages: [35, 59], person: "meia",
      line: ["Você começa a contar o tempo ao contrário.", "You start counting time backwards."], approach: 1.15, lane: 1.6, fade: 1, holdMin: 2,
      tip: ["O que você cuidou antes começa a cuidar de você.", "What you cared for starts caring for you."],
      weights: {trabalho: 3, saude: 4, filho: 3, familia: 2, amor: 2, tempo: 2, amizade: 1, contas: 1}},
    {id: "velhice", scene: "velhice", roman: "V", name: ["VELHICE", "OLD AGE"], ages: [60, 99], person: "idoso",
      line: ["Agora dá tempo de ouvir.", "Now there's time to listen."], approach: 1.6, lane: 2.2, fade: 0.55, holdMin: 2,
      tip: ["As notas ficam mais fracas. Preste atenção.", "The notes grow fainter. Pay attention."],
      weights: {memoria: 4, familia: 2, amor: 2, filho: 2, saude: 3, flor: 3, tempo: 1}}
  ];

  const CHOICES = [
    {after: 0, age: 7, w: 3, text: ["Primeiro dia no colégio novo. No recreio, um menino come o lanche sozinho, olhando para o chão.", "First day at a new school. At recess, a boy eats his lunch alone, staring at the ground."],
      options: [
        {t: ["Sentar do lado dele", "Sit next to him"], fx: {amizade: 2, coragem: 1}, flags: {friend: true}, log: ["Aos 7, sentou do lado de um menino que comia sozinho. Ele virou seu melhor amigo.", "At 7, you sat next to a boy who was eating alone. He became your best friend."], inst: "violao"},
        {t: ["Jogar bola com a turma", "Play ball with the gang"], fx: {alegria: 2}, log: ["Na escola, preferiu a turma barulhenta e a bola.", "At school, you went for the loud crowd and the ball."]},
        {t: ["Ficar desenhando sozinho", "Keep drawing alone"], fx: {sonhos: 2}, log: ["Passou os recreios desenhando mundos que só você conhecia.", "You spent recess drawing worlds only you knew."]}]},
    {after: 0, age: 9, w: 3, text: ["Chove forte. Um filhote encharcado chora no portão de casa.", "It's pouring. A soaked puppy is crying at your gate."],
      options: [
        {t: ["Implorar para ficar com ele", "Beg to keep him"], fx: {amor: 1, familia: 1}, flags: {pet: true}, log: ["Aos 9, implorou até sua mãe deixar o Biscoito ficar.", "At 9, you begged until your mom let Biscuit stay."], inst: "xilo"},
        {t: ["Levar para um abrigo", "Take him to a shelter"], fx: {bondade: 2}, log: ["Aos 9, levou um filhote molhado até um abrigo, debaixo de chuva.", "At 9, you carried a wet puppy to a shelter, in the rain."]},
        {t: ["Fingir que não viu", "Pretend you didn't see"], fx: {arrependimento: 1}, log: ["Aos 9, fingiu que não ouviu um filhote chorando no portão. Ouviu por anos.", "At 9, you pretended not to hear a puppy crying at the gate. You heard it for years."]}]},
    {after: 0, age: 6, text: ["Seu avô te chama para a varanda. Ele quer te ensinar a tocar uma música no violão velho dele.", "Your grandpa calls you to the porch. He wants to teach you a song on his old guitar."],
      options: [
        {t: ["Sentar e aprender", "Sit and learn"], fx: {familia: 2, sonhos: 1}, flags: {guitar: true}, log: ["Aos 6, aprendeu três acordes com o avô. Nunca esqueceu nenhum.", "At 6, you learned three chords from grandpa. You never forgot a single one."]},
        {t: ["Correr pra brincar lá fora", "Run out to play"], fx: {alegria: 1}, log: ["Aos 6, trocou a aula de violão do avô pela rua. Ele ficou tocando sozinho.", "At 6, you traded grandpa's guitar lesson for the street. He kept playing alone."]}]},
    {after: 0, age: 8, text: ["Você quebrou o vaso favorito da sua mãe. Ninguém viu.", "You broke your mom's favorite vase. Nobody saw."],
      options: [
        {t: ["Contar a verdade", "Tell the truth"], fx: {coragem: 1, familia: 1}, log: ["Aos 8, confessou que quebrou o vaso. Sua mãe riu e disse que o vaso era feio mesmo.", "At 8, you confessed to breaking the vase. Your mom laughed and said it was ugly anyway."]},
        {t: ["Culpar o gato do vizinho", "Blame the neighbor's cat"], fx: {arrependimento: 1, alegria: 1}, log: ["Aos 8, culpou o gato do vizinho por um vaso quebrado. O gato nunca foi perdoado.", "At 8, you blamed the neighbor's cat for a broken vase. The cat was never forgiven."]}]},
    {after: 0, age: 10, text: ["Tem uma árvore enorme no fim da rua. Dizem que ninguém consegue subir até o topo.", "There's a huge tree at the end of the street. They say nobody can climb to the top."],
      options: [
        {t: ["Subir até o topo", "Climb to the top"], roll: [
          {p: 0.55, good: 1, fx: {coragem: 2, alegria: 1}, res: ["Você chegou lá em cima. Dava pra ver a cidade inteira.", "You made it to the top. You could see the whole town."], log: ["Aos 10, foi a primeira criança da rua a chegar no topo da árvore.", "At 10, you were the first kid on the street to reach the top of the tree."]},
          {p: 0.45, fx: {coragem: 2, saude: -1}, res: ["Um galho estalou. Você desceu mais rápido do que subiu.", "A branch snapped. You came down faster than you went up."], log: ["Aos 10, subiu na árvore do fim da rua. Desceu com o braço engessado e uma história.", "At 10, you climbed the tree at the end of the street. You came down with a cast and a story."]}]},
        {t: ["Ficar olhando de baixo", "Watch from below"], fx: {sonhos: 1}, log: ["Aos 10, ficou imaginando como era o mundo lá de cima da árvore.", "At 10, you kept imagining what the world looked like from the top of that tree."]}]},
    {after: 0, age: 11, text: ["Feira de ciências. Seu vulcão de bicarbonato pode ganhar, ou explodir na cara do diretor.", "Science fair. Your baking-soda volcano could win, or blow up in the principal's face."],
      options: [
        {t: ["Caprichar no vulcão", "Make it perfect"], fx: {ambicao: 1, sonhos: 1}, log: ["Aos 11, ganhou a feira de ciências com um vulcão. Achou que ia ser cientista.", "At 11, you won the science fair with a volcano. You thought you'd be a scientist."]},
        {t: ["Mais bicarbonato. Muito mais", "More baking soda. Way more"], fx: {alegria: 2}, log: ["Aos 11, explodiu um vulcão de bicarbonato no diretor. A escola inteira lembra.", "At 11, you exploded a baking-soda volcano on the principal. The whole school remembers."]}]},
    {after: 0, age: 5, text: ["Primeiro dia na praia. A onda parece do tamanho de um prédio.", "First day at the beach. The wave looks as big as a building."],
      options: [
        {t: ["Correr para a água", "Run into the water"], fx: {coragem: 1, alegria: 1}, log: ["Aos 5, correu para o mar sem medo nenhum.", "At 5, you ran into the sea without any fear."]},
        {t: ["Fazer castelo de areia com seu pai", "Build a sandcastle with dad"], fx: {familia: 2}, log: ["Aos 5, passou a tarde construindo um castelo de areia com seu pai.", "At 5, you spent the afternoon building a sandcastle with your dad."]}]},
    {after: 0, age: 12, text: ["Você ganhou dinheiro do seu aniversário. É o primeiro dinheiro que é só seu.", "You got money for your birthday. It's the first money that's all yours."],
      options: [
        {t: ["Guardar no cofrinho", "Put it in the piggy bank"], fx: {dinheiro: 2}, log: ["Aos 12, guardou o dinheiro de aniversário num cofrinho de porquinho.", "At 12, you saved your birthday money in a piggy bank."]},
        {t: ["Comprar um presente pra sua mãe", "Buy your mom a present"], fx: {familia: 1, bondade: 1}, log: ["Aos 12, gastou o primeiro dinheiro da vida num presente para sua mãe.", "At 12, you spent the first money of your life on a present for your mom."]},
        {t: ["Doces. Todos os doces", "Candy. All the candy"], fx: {alegria: 2, saude: -1}, log: ["Aos 12, transformou o dinheiro de aniversário em uma dor de barriga histórica.", "At 12, you turned your birthday money into a legendary stomachache."]}]},
    {after: 0, age: 9, event: true, text: ["Uma noite de febre alta. Sua mãe não dormiu, sentada na beira da cama, trocando o pano da sua testa.", "A night of high fever. Your mom didn't sleep, sitting on the edge of the bed, changing the cloth on your forehead."],
      fx: {familia: 2}, log: ["Aos 9, teve uma febre forte. Lembra mais da mão da sua mãe do que da febre.", "At 9, you had a bad fever. You remember your mom's hand more than the fever."]},
    {after: 0, age: 7, text: ["Tem um cachorro bravo no caminho da escola. Hoje ele está solto.", "There's an angry dog on the way to school. Today he's loose."],
      options: [
        {t: ["Passar correndo", "Run past him"], roll: [
          {p: 0.5, good: 1, fx: {coragem: 1, alegria: 1}, res: ["Você passou voando. O cachorro nem viu.", "You flew past. The dog didn't even notice."], log: ["Aos 7, passou correndo pelo cachorro bravo da rua. E venceu.", "At 7, you ran past the angriest dog on the street. And won."]},
          {p: 0.5, fx: {alegria: 1}, res: ["O cachorro viu. Você chegou na escola sem um pé do tênis.", "The dog saw you. You got to school missing a sneaker."], log: ["Aos 7, perdeu um tênis fugindo do cachorro bravo da rua. Virou lenda na escola.", "At 7, you lost a sneaker running from the street's angry dog. You became a school legend."]}]},
        {t: ["Oferecer metade do lanche", "Offer half your sandwich"], roll: [
          {p: 0.7, good: 1, fx: {bondade: 1, amor: 1}, res: ["Ele abanou o rabo. Viraram amigos.", "He wagged his tail. You became friends."], log: ["Aos 7, fez amizade com o cachorro mais bravo da rua usando meio sanduíche.", "At 7, you befriended the angriest dog on the street with half a sandwich."]},
          {p: 0.3, fx: {alegria: 1}, res: ["Ele comeu o lanche inteiro. E a lancheira.", "He ate the whole sandwich. And the lunchbox."], log: ["Aos 7, perdeu o lanche e a lancheira para o cachorro bravo da rua.", "At 7, you lost your lunch and your lunchbox to the angry dog down the street."]}]},
        {t: ["Dar a volta no quarteirão", "Go around the block"], fx: {}, log: ["Aos 7, dava a volta no quarteirão inteiro só para não passar pelo cachorro bravo.", "At 7, you walked around the whole block just to avoid the angry dog."]}]},
    {after: 0, age: 8, quick: 7, text: ["Pique-esconde. Você achou o esconderijo perfeito. Só que está morrendo de vontade de ir ao banheiro.", "Hide and seek. You found the perfect spot. Except you really, really need to pee."],
      late: {fx: {alegria: 1, arrependimento: 1}, res: ["Você demorou demais para decidir. A decisão foi tomada por você.", "You took too long to decide. The decision was made for you."], log: ["Aos 8, perdeu o pique-esconde do pior jeito possível.", "At 8, you lost hide and seek in the worst possible way."]},
      options: [
        {t: ["Aguentar firme", "Hold it in"], roll: [
          {p: 0.5, good: 1, fx: {coragem: 1, alegria: 1}, res: ["Ninguém te achou. Você venceu e correu pro banheiro.", "Nobody found you. You won and ran to the bathroom."], log: ["Aos 8, ganhou o pique-esconde mais longo da história da rua.", "At 8, you won the longest game of hide and seek in the street's history."]},
          {p: 0.5, fx: {alegria: 1, arrependimento: 1}, res: ["Não deu. Ninguém comentou, mas todo mundo soube.", "You didn't make it. Nobody said a word, but everybody knew."], log: ["Aos 8, perdeu o pique-esconde do pior jeito possível.", "At 8, you lost hide and seek in the worst possible way."]}]},
        {t: ["Sair e ir ao banheiro", "Come out and go"], fx: {saude: 1}, log: ["Aos 8, abandonou o esconderijo perfeito para ir ao banheiro. Prioridades.", "At 8, you gave up the perfect hiding spot to go to the bathroom. Priorities."]}]},
    {after: 0, age: 11, text: ["No show de talentos da escola, sobrou uma vaga.", "There's one spot left in the school talent show."],
      options: [
        {t: ["Cantar sozinho", "Sing solo"], need: {coragem: 2}, fx: {alegria: 2, sonhos: 1}, log: ["Aos 11, cantou sozinho no show de talentos. A voz falhou na nota alta e todo mundo aplaudiu mais.", "At 11, you sang solo at the talent show. Your voice cracked on the high note and everyone clapped harder."]},
        {t: ["Cuidar das luzes", "Run the lights"], fx: {amizade: 1}, log: ["Aos 11, ficou cuidando das luzes no show de talentos. Foi a melhor parte.", "At 11, you ran the lights at the talent show. It was the best part."]},
        {t: ["Fingir que está doente", "Pretend to be sick"], fx: {arrependimento: 1}, log: ["Aos 11, fingiu estar doente no dia do show de talentos.", "At 11, you faked being sick on the day of the talent show."]}]},

    {after: 1, age: 16, core: 1, when: G => G.flags.pet, event: true, text: ["O Biscoito ficou doente. Numa manhã de domingo, ele não acordou.", "Biscuit got sick. One Sunday morning, he didn't wake up."],
      apply: G => { G.flags.pet = false; G.flags.petGone = true; }, log: ["Aos 16, perdeu o Biscoito. Foi a primeira vez que a casa ficou quieta demais.", "At 16, you lost Biscuit. It was the first time the house felt too quiet."], lost: "xilo"},
    {after: 1, age: 17, core: 1, when: G => G.flags.friend, text: ["Seu melhor amigo vai se mudar para longe. Vocês têm uma última tarde juntos.", "Your best friend is moving far away. You have one last afternoon together."],
      options: [
        {t: ["Prometer que nada vai mudar", "Promise nothing will change"], fx: {amizade: 2}, log: ["Quando seu amigo se mudou, vocês prometeram que nada ia mudar. E cumpriram.", "When your friend moved away, you both promised nothing would change. And you kept it."]},
        {t: ["Não dizer nada. Dói demais", "Say nothing. It hurts too much"], fx: {arrependimento: 2}, flags: {friend: false, friendLost: true}, log: ["Quando seu amigo se mudou, você não disse nada. Os telefonemas foram rareando.", "When your friend moved away, you said nothing. The phone calls grew rare."], lost: "violao"}]},
    {after: 1, age: 17, core: 1, when: G => !G.flags.friend && !G.flags.friendLost, text: ["Numa festa, alguém que você mal conhece começa a falar da mesma banda que você ama.", "At a party, someone you barely know starts talking about the same band you love."],
      options: [
        {t: ["Conversar até amanhecer", "Talk until sunrise"], fx: {amizade: 2, coragem: 1}, flags: {friend: true}, log: ["Aos 17, conversou até o sol nascer com alguém que virou seu melhor amigo.", "At 17, you talked until sunrise with someone who became your best friend."], inst: "violao"},
        {t: ["Ir embora cedo", "Leave early"], fx: {sonhos: 1}, log: ["Aos 17, foi embora cedo da festa. Talvez tenha perdido alguma coisa.", "At 17, you left the party early. Maybe you missed something."]}]},
    {after: 1, age: 18, core: 1, text: ["Hora de escolher o que estudar. Todo mundo tem uma opinião.", "Time to choose what to study. Everyone has an opinion."],
      options: [
        {t: ["O que dá dinheiro", "What pays well"], fx: {ambicao: 2, dinheiro: 1, sonhos: -1}, flags: {career: true}, log: ["Escolheu a profissão que dava dinheiro.", "You chose the career that paid well."], inst: "synth"},
        {t: ["O que você ama", "What you love"], fx: {sonhos: 2}, flags: {passion: true}, log: ["Escolheu estudar o que amava, mesmo com todo mundo dizendo que não dava futuro.", "You chose to study what you loved, even with everyone saying it had no future."]},
        {t: ["Viajar antes de decidir", "Travel before deciding"], fx: {coragem: 2, sonhos: 1}, flags: {traveler: true}, log: ["Colocou uma mochila nas costas e foi ver o mundo antes de decidir qualquer coisa.", "You put on a backpack and went to see the world before deciding anything."]}]},
    {after: 1, age: 20, core: 1, text: ["Alguém sempre guarda um lugar para você. Hoje, essa pessoa te olhou de um jeito diferente.", "Someone always saves you a seat. Today, they looked at you differently."],
      options: [
        {t: ["Dizer o que sente", "Say how you feel"], fx: {amor: 2, coragem: 2}, flags: {partner: true}, log: ["Aos 20, disse o que sentia. A pessoa sorriu e disse: eu também.", "At 20, you said how you felt. They smiled and said: me too."], inst: "cordas"},
        {t: ["Esperar o momento certo", "Wait for the right moment"], fx: {arrependimento: 1}, flags: {waited: true}, log: ["Aos 20, esperou o momento certo. Ele não chegou.", "At 20, you waited for the right moment. It never came."]}]},
    {after: 1, age: 14, text: ["Sua banda da garagem tem o primeiro show. São doze pessoas, e três são da sua família.", "Your garage band has its first show. Twelve people came, and three are family."],
      options: [
        {t: ["Tocar como se fosse um estádio", "Play like it's a stadium"], fx: {alegria: 2, sonhos: 1}, flags: {band: true}, log: ["Aos 14, fez o melhor show da vida para doze pessoas.", "At 14, you played the best show of your life for twelve people."]},
        {t: ["Desistir por vergonha", "Back out, too embarrassed"], fx: {arrependimento: 1}, log: ["Aos 14, desistiu do primeiro show da banda. A guitarra ficou no armário.", "At 14, you backed out of the band's first show. The guitar stayed in the closet."]}]},
    {after: 1, age: 15, text: ["Seus pais estão brigando de novo. A porta do quarto não abafa nada.", "Your parents are fighting again. The bedroom door doesn't muffle a thing."],
      options: [
        {t: ["Colocar fone e aumentar o som", "Put on headphones, turn it up"], fx: {sonhos: 1}, log: ["Aos 15, aprendeu a aumentar o volume quando a casa ficava barulhenta.", "At 15, you learned to turn up the volume when the house got loud."]},
        {t: ["Ir até a cozinha e sentar com eles", "Go sit with them in the kitchen"], fx: {familia: 2, coragem: 1}, log: ["Aos 15, sentou na mesa da cozinha no meio de uma briga dos seus pais. Eles pararam e choraram juntos.", "At 15, you sat at the kitchen table in the middle of your parents' fight. They stopped and cried together."]}]},
    {after: 1, age: 16, text: ["Primeiro emprego: lanchonete, sábado e domingo. O cheiro de óleo nunca sai do cabelo.", "First job: a burger joint, Saturdays and Sundays. The smell of oil never leaves your hair."],
      options: [
        {t: ["Aceitar", "Take it"], fx: {dinheiro: 2, ambicao: 1}, log: ["Aos 16, trabalhou numa lanchonete. Juntou o suficiente para a primeira bicicleta de verdade.", "At 16, you worked at a burger joint. You saved enough for your first real bike."]},
        {t: ["Aproveitar o fim de semana enquanto dá", "Enjoy the weekends while you can"], fx: {alegria: 2}, log: ["Aos 16, preferiu os fins de semana livres. Foram bons.", "At 16, you kept your weekends free. They were good."]}]},
    {after: 1, age: 15, text: ["Alguém na sala está sendo zoado todo dia. Hoje passou do limite.", "Someone in class gets picked on every day. Today it went too far."],
      options: [
        {t: ["Se meter", "Step in"], fx: {bondade: 2, coragem: 1}, log: ["Aos 15, se meteu numa briga que não era sua para defender alguém. Valeu a pena.", "At 15, you stepped into a fight that wasn't yours to defend someone. It was worth it."]},
        {t: ["Rir junto pra não virar o próximo", "Laugh along so you're not next"], fx: {arrependimento: 2}, log: ["Aos 15, riu junto para não ser o próximo. Não se orgulha disso.", "At 15, you laughed along so you wouldn't be next. You're not proud of it."]}]},
    {after: 1, age: 19, text: ["Uma viagem de carro com a turma, sem destino, no feriado.", "A road trip with the gang, no destination, over the holiday."],
      options: [
        {t: ["Entrar no carro", "Get in the car"], fx: {alegria: 2, amizade: 1}, log: ["Aos 19, entrou num carro com a turma sem saber para onde. Pararam na praia às quatro da manhã.", "At 19, you got in a car with the gang not knowing where to. You ended up at the beach at four in the morning."]},
        {t: ["Ficar estudando", "Stay and study"], fx: {ambicao: 2}, log: ["Aos 19, ficou estudando enquanto a turma viajava. Passou na prova.", "At 19, you stayed home studying while the gang traveled. You passed the exam."]}]},
    {after: 1, age: 13, event: true, text: ["Seu corpo começou a mudar sem pedir licença. A voz falha no meio da frase.", "Your body started changing without asking. Your voice cracks mid-sentence."],
      fx: {alegria: -1, coragem: 1}, log: ["Aos 13, a voz falhou na frente da sala inteira. Sobreviveu.", "At 13, your voice cracked in front of the whole class. You survived."]},
    {after: 1, age: 18, text: ["Na sua formatura, seu pai segura o choro do jeito errado e acaba chorando mais.", "At your graduation, your dad tries to hold back tears the wrong way and ends up crying harder."],
      options: [
        {t: ["Abraçar ele na frente de todo mundo", "Hug him in front of everyone"], fx: {familia: 2}, log: ["Na formatura, abraçou seu pai na frente de todo mundo. Ele não esqueceu.", "At graduation, you hugged your dad in front of everyone. He never forgot."]},
        {t: ["Fingir que não viu", "Pretend you didn't see"], fx: {}, log: ["Na formatura, fingiu que não viu seu pai chorando.", "At graduation, you pretended not to see your dad crying."]}]},
    {after: 1, age: 17, quick: 7, text: ["Prova surpresa de matemática. O colega do lado está com a cola aberta.", "Pop quiz in math. The kid next to you has a cheat sheet out."],
      late: {fx: {arrependimento: 1}, res: ["O tempo acabou enquanto você pensava. Entregou a prova em branco.", "Time ran out while you were thinking. You handed in a blank test."], log: ["Aos 17, entregou uma prova em branco porque ficou pensando demais.", "At 17, you handed in a blank test because you overthought it."]},
      options: [
        {t: ["Olhar a cola", "Peek at the sheet"], roll: [
          {p: 0.6, good: 1, fx: {ambicao: 1, arrependimento: 1}, res: ["Passou com nota boa. Mas a nota não parece sua.", "You passed with a good grade. But it doesn't feel like yours."], log: ["Aos 17, colou numa prova de matemática. Tirou nove e não comemorou.", "At 17, you cheated on a math test. You got an A and didn't celebrate."]},
          {p: 0.4, fx: {familia: -1, arrependimento: 1}, res: ["O professor viu. Zero e um bilhete para casa.", "The teacher saw. A zero and a note home."], log: ["Aos 17, foi pego colando. O bilhete para casa foi pior que o zero.", "At 17, you got caught cheating. The note home was worse than the zero."]}]},
        {t: ["Fazer sozinho", "Do it yourself"], fx: {coragem: 1, ambicao: 1}, log: ["Aos 17, fez a prova sozinho. Tirou seis e se orgulhou de cada décimo.", "At 17, you took the test on your own. You got a C and were proud of every point."]}]},
    {after: 1, age: 16, text: ["Você gravou uma música que compôs no quarto. Dá pra mandar pra rádio da cidade.", "You recorded a song you wrote in your bedroom. You could send it to the local radio."],
      options: [
        {t: ["Mandar", "Send it"], roll: [
          {p: 0.3, good: 1, fx: {sonhos: 2, alegria: 2}, flags: {band: true}, res: ["Tocou na rádio! Às duas da manhã, mas tocou.", "It played on the radio! At two in the morning, but it played."], log: ["Aos 16, ouviu uma música sua tocar na rádio às duas da manhã.", "At 16, you heard your own song on the radio at two in the morning."]},
          {p: 0.7, fx: {sonhos: 1}, res: ["Ninguém respondeu. Você guardou a gravação numa caixa.", "Nobody answered. You kept the recording in a box."], log: ["Aos 16, mandou uma música para a rádio. Ninguém respondeu, mas você continuou compondo.", "At 16, you sent a song to the radio. Nobody answered, but you kept writing."]}]},
        {t: ["Guardar pra você", "Keep it to yourself"], fx: {sonhos: 1}, log: ["Aos 16, compôs uma música que só você ouviu.", "At 16, you wrote a song only you ever heard."]}]},
    {after: 1, age: 19, text: ["Um carro velho está à venda no bairro. Ele mal liga, mas é lindo.", "An old car is for sale in the neighborhood. It barely starts, but it's beautiful."],
      options: [
        {t: ["Comprar", "Buy it"], need: {dinheiro: 2}, fx: {alegria: 2, dinheiro: -2, amizade: 1}, log: ["Aos 19, comprou um carro velho que ligava uma vez a cada três tentativas. Levou a turma inteira para todo lado.", "At 19, you bought an old car that started one try in three. You took the whole gang everywhere."]},
        {t: ["Continuar de ônibus", "Stick with the bus"], fx: {saude: 1}, log: ["Aos 19, continuou de ônibus, com fone no ouvido e a testa na janela.", "At 19, you kept taking the bus, headphones on, forehead on the window."]}]},

    {after: 2, age: 33, core: 1, when: G => G.flags.partner, text: ["Numa noite qualquer, seu amor pergunta, sem olhar para você: e se a gente tivesse um filho?", "On an ordinary night, your love asks, without looking at you: what if we had a kid?"],
      options: [
        {t: ["Sim", "Yes"], fx: {familia: 2, amor: 1}, flags: {child: true}, log: ["Aos 33, você virou pai ou mãe. Aprendeu que dá para amar alguém antes de conhecer.", "At 33, you became a parent. You learned you can love someone before you meet them."], inst: "caixinha"},
        {t: ["Ainda não", "Not yet"], fx: {ambicao: 1}, log: ["Aos 33, decidiram que ainda não era hora de ter filhos. Depois, a hora passou.", "At 33, you decided it wasn't time for kids yet. Then the time passed."]}]},
    {after: 2, age: 33, core: 1, when: G => !G.flags.partner, text: ["Você passa por uma casa de acolhimento todo dia no caminho do trabalho. Hoje, a porta estava aberta.", "You pass a foster home every day on your way to work. Today, the door was open."],
      options: [
        {t: ["Entrar", "Go in"], fx: {familia: 2, coragem: 1}, flags: {child: true}, log: ["Aos 33, entrou por uma porta aberta e saiu, meses depois, com um filho.", "At 33, you walked through an open door and came out, months later, with a child."], inst: "caixinha"},
        {t: ["Seguir caminho", "Keep walking"], fx: {}, log: ["Aos 33, seguiu o caminho de sempre.", "At 33, you took the usual way."]}]},
    {after: 2, age: 34, core: 1, text: ["Seu pai foi internado. No mesmo dia, você tem a reunião mais importante do ano.", "Your dad was hospitalized. The same day, you have the most important meeting of the year."],
      options: [
        {t: ["Ir para o hospital", "Go to the hospital"], fx: {familia: 2, ambicao: -1}, log: ["Quando seu pai foi internado, largou tudo e passou a noite segurando a mão dele.", "When your dad was hospitalized, you dropped everything and spent the night holding his hand."]},
        {t: ["Ir para a reunião", "Go to the meeting"], fx: {ambicao: 2, dinheiro: 1, arrependimento: 2}, flags: {career: true}, log: ["Quando seu pai foi internado, foi para a reunião. Ele melhorou. Você nunca esqueceu.", "When your dad was hospitalized, you went to the meeting. He got better. You never forgot."], inst: "synth"}]},
    {after: 2, age: 24, text: ["Seu primeiro apartamento. Tem infiltração, mas a janela pega o pôr do sol.", "Your first apartment. It has a leak, but the window catches the sunset."],
      options: [
        {t: ["Pintar as paredes de amarelo", "Paint the walls yellow"], fx: {alegria: 2}, log: ["Aos 24, pintou o primeiro apartamento de amarelo. O dono do imóvel não achou graça.", "At 24, you painted your first apartment yellow. The landlord was not amused."]},
        {t: ["Juntar dinheiro e não mexer em nada", "Save money, touch nothing"], fx: {dinheiro: 2}, log: ["Aos 24, morou num apartamento com infiltração para juntar dinheiro.", "At 24, you lived with a leaky ceiling to save money."]}]},
    {after: 2, age: 27, text: ["Te oferecem uma promoção. É em outra cidade, longe de todo mundo.", "You're offered a promotion. It's in another city, far from everyone."],
      options: [
        {t: ["Ir", "Go"], fx: {ambicao: 2, dinheiro: 2, familia: -1}, flags: {career: true}, log: ["Aos 27, mudou de cidade por uma promoção.", "At 27, you moved cities for a promotion."], inst: "synth"},
        {t: ["Ficar perto de quem você ama", "Stay close to the people you love"], fx: {familia: 1, amizade: 1}, log: ["Aos 27, recusou uma promoção para ficar perto de casa.", "At 27, you turned down a promotion to stay close to home."]}]},
    {after: 2, age: 29, text: ["Você está correndo há meses no automático. Hoje acordou sem conseguir levantar da cama.", "You've been running on autopilot for months. Today you woke up and couldn't get out of bed."],
      options: [
        {t: ["Pedir ajuda", "Ask for help"], fx: {saude: 2, coragem: 1}, log: ["Aos 29, pediu ajuda quando não conseguia mais levantar. Foi a coisa mais corajosa que fez.", "At 29, you asked for help when you couldn't get up anymore. It was the bravest thing you ever did."]},
        {t: ["Tomar um café e ir trabalhar", "Have a coffee and go to work"], fx: {saude: -2, ambicao: 1}, log: ["Aos 29, tomou um café e foi trabalhar mesmo sem conseguir. Fez isso por muitos anos.", "At 29, you had a coffee and went to work anyway. You did that for many years."]}]},
    {after: 2, age: 26, when: G => G.flags.friend, text: ["Seu melhor amigo vai casar e quer que você faça o discurso.", "Your best friend is getting married and wants you to give the speech."],
      options: [
        {t: ["Escrever o discurso mais bonito do mundo", "Write the most beautiful speech ever"], fx: {amizade: 2, alegria: 1}, log: ["Aos 26, fez o discurso no casamento do seu melhor amigo. Metade da festa chorou.", "At 26, you gave the speech at your best friend's wedding. Half the party cried."]},
        {t: ["Improvisar na hora", "Improvise on the spot"], roll: [
          {p: 0.6, good: 1, fx: {alegria: 2, coragem: 1}, res: ["Saiu perfeito. Ninguém acreditou que foi improviso.", "It came out perfect. Nobody believed it was improvised."], log: ["Aos 26, improvisou o discurso no casamento do melhor amigo. Foi aplaudido de pé.", "At 26, you improvised the speech at your best friend's wedding. Standing ovation."]},
          {p: 0.4, fx: {alegria: 1, amizade: 1}, res: ["Você esqueceu o nome da noiva. Duas vezes.", "You forgot the bride's name. Twice."], log: ["Aos 26, improvisou o discurso no casamento do melhor amigo e esqueceu o nome da noiva. Ele ri disso até hoje.", "At 26, you improvised your best friend's wedding speech and forgot the bride's name. He still laughs about it."]}]}]},
    {after: 2, age: 31, when: G => G.flags.passion, text: ["O que você ama não paga as contas este mês.", "What you love isn't paying the bills this month."],
      options: [
        {t: ["Arrumar um segundo emprego e continuar", "Get a second job and keep going"], fx: {sonhos: 2, saude: -1}, log: ["Aos 31, arrumou um segundo emprego para continuar fazendo o que amava.", "At 31, you took a second job to keep doing what you loved."]},
        {t: ["Desistir e procurar algo seguro", "Give up and find something safe"], fx: {dinheiro: 2, arrependimento: 2}, flags: {passion: false}, log: ["Aos 31, desistiu do que amava por algo seguro.", "At 31, you gave up what you loved for something safe."]}]},
    {after: 2, age: 25, text: ["Um cachorro velho no abrigo te olha como se te conhecesse.", "An old dog at the shelter looks at you like he knows you."],
      when: G => !G.flags.pet,
      options: [
        {t: ["Levar pra casa", "Take him home"], fx: {amor: 1, bondade: 2}, flags: {pet: true}, log: ["Aos 25, adotou um cachorro velho no abrigo. Ele viveu os melhores anos dele com você.", "At 25, you adopted an old dog from the shelter. He lived his best years with you."], inst: "xilo"},
        {t: ["Voltar outro dia", "Come back another day"], fx: {}, log: ["Aos 25, prometeu voltar no abrigo outro dia.", "At 25, you promised to come back to the shelter another day."]}]},
    {after: 2, age: 30, event: true, text: ["Seu aniversário de 30 anos. Você se pega olhando fotos antigas até de madrugada.", "Your 30th birthday. You catch yourself looking at old photos until dawn."],
      fx: {sonhos: 1}, log: ["Aos 30, passou a madrugada do aniversário olhando fotos antigas.", "At 30, you spent the night of your birthday looking at old photos."]},
    {after: 2, age: 28, text: ["Sua mãe liga no meio do expediente. Só para conversar.", "Your mom calls in the middle of the workday. Just to chat."],
      options: [
        {t: ["Atender e conversar uma hora", "Pick up and talk for an hour"], fx: {familia: 2, ambicao: -1}, log: ["Aos 28, atendeu sua mãe no meio do expediente. Conversaram uma hora sobre nada.", "At 28, you picked up your mom's call at work. You talked for an hour about nothing."]},
        {t: ["Mandar mensagem: depois te ligo", "Text her: I'll call you later"], fx: {arrependimento: 1}, log: ["Aos 28, disse para sua mãe: depois te ligo.", "At 28, you told your mom: I'll call you later."]}]},
    {after: 2, age: 25, text: ["Você decide cozinhar pela primeira vez para impressionar alguém.", "You decide to cook for the first time to impress someone."],
      options: [
        {t: ["A receita da vó", "Grandma's recipe"], roll: [
          {p: 0.8, good: 1, fx: {familia: 1, amor: 1}, res: ["Ficou com gosto de domingo. Pediram a receita.", "It tasted like Sunday. They asked for the recipe."], log: ["Aos 25, fez a receita da vó para impressionar alguém. Funcionou.", "At 25, you made grandma's recipe to impress someone. It worked."]},
          {p: 0.2, fx: {alegria: 1}, res: ["Faltou sal, sobrou amor. Comeram assim mesmo.", "Not enough salt, plenty of love. They ate it anyway."], log: ["Aos 25, errou a receita da vó. Comeram rindo.", "At 25, you botched grandma's recipe. Everyone ate it laughing."]}]},
        {t: ["Uma receita difícil da internet", "A fancy recipe from the internet"], roll: [
          {p: 0.35, good: 1, fx: {alegria: 2, amor: 1}, res: ["Ficou perfeito. Nem você acreditou.", "It came out perfect. Not even you believed it."], log: ["Aos 25, acertou de primeira uma receita de restaurante.", "At 25, you nailed a restaurant recipe on your first try."]},
          {p: 0.65, fx: {alegria: 2}, res: ["O alarme de incêndio disparou. Pediram pizza e riram a noite toda.", "The smoke alarm went off. You ordered pizza and laughed all night."], log: ["Aos 25, disparou o alarme de incêndio tentando impressionar alguém. A pizza salvou a noite.", "At 25, you set off the smoke alarm trying to impress someone. Pizza saved the night."]}]}]},
    {after: 2, age: 29, quick: 8, text: ["A vaga dos seus sonhos fecha em uma hora. Seu currículo está desatualizado.", "Your dream job posting closes in an hour. Your résumé is out of date."],
      late: {fx: {arrependimento: 1}, res: ["Enquanto você hesitava, a vaga fechou.", "While you hesitated, the posting closed."], log: ["Aos 29, deixou a vaga dos sonhos fechar enquanto hesitava.", "At 29, you let your dream job close while you hesitated."]},
      options: [
        {t: ["Mandar assim mesmo", "Send it as it is"], roll: [
          {p: 0.4, good: 1, fx: {ambicao: 2, alegria: 1, dinheiro: 1}, flags: {career: true}, res: ["Te chamaram! Disseram que gostaram da coragem.", "They called you! They said they liked the nerve."], log: ["Aos 29, mandou um currículo desatualizado e conseguiu o emprego dos sonhos.", "At 29, you sent an outdated résumé and landed your dream job."], inst: "synth"},
          {p: 0.6, fx: {coragem: 1}, res: ["Não responderam. Mas pelo menos você tentou.", "No reply. But at least you tried."], log: ["Aos 29, tentou a vaga dos sonhos. Não deu, mas tentou.", "At 29, you went for your dream job. It didn't work out, but you tried."]}]},
        {t: ["Atualizar com calma", "Update it properly"], fx: {arrependimento: 1}, log: ["Aos 29, foi atualizar o currículo com calma. Quando terminou, a vaga tinha fechado.", "At 29, you took your time updating your résumé. When you finished, the posting had closed."]}]},
    {after: 2, age: 31, text: ["Um colega jura que uma ação vai disparar. Ele está suando.", "A coworker swears a stock is about to skyrocket. He's sweating."],
      options: [
        {t: ["Apostar alto", "Bet big"], need: {dinheiro: 2}, roll: [
          {p: 0.25, good: 1, fx: {dinheiro: 4, alegria: 1}, res: ["Disparou mesmo. Você comprou um sofá novo e uma bicicleta.", "It really took off. You bought a new couch and a bike."], log: ["Aos 31, apostou alto numa ação e ganhou. Comprou um sofá que dura até hoje.", "At 31, you bet big on a stock and won. You bought a couch that's still around."]},
          {p: 0.75, fx: {dinheiro: -2, arrependimento: 1}, res: ["Despencou. Seu colega parou de suar e começou a chorar.", "It crashed. Your coworker stopped sweating and started crying."], log: ["Aos 31, apostou alto numa ação e perdeu. Aprendeu a não confiar em gente suando.", "At 31, you bet big on a stock and lost. You learned not to trust sweaty people."]}]},
        {t: ["Apostar pouquinho", "Bet a little"], roll: [
          {p: 0.5, good: 1, fx: {dinheiro: 1}, res: ["Subiu um pouco. Deu pra uma pizza.", "It went up a bit. Enough for a pizza."], log: ["Aos 31, apostou pouco numa ação e ganhou uma pizza.", "At 31, you bet a little on a stock and won a pizza."]},
          {p: 0.5, fx: {dinheiro: -1}, res: ["Caiu um pouco. Doeu pouco.", "It dropped a bit. It hurt a bit."], log: ["Aos 31, perdeu um pouquinho na bolsa. Sem drama.", "At 31, you lost a little on the stock market. No drama."]}]},
        {t: ["Não apostar", "Don't bet"], fx: {}, log: ["Aos 31, não apostou na ação do colega.", "At 31, you passed on your coworker's stock tip."]}]},

    {after: 3, age: 52, core: 1, text: ["O médico tira os óculos e diz, devagar: você precisa desacelerar.", "The doctor takes off his glasses and says, slowly: you need to slow down."],
      options: [
        {t: ["Mudar a rotina", "Change your routine"], fx: {saude: 3, ambicao: -1}, flags: {career: false}, log: ["Aos 52, ouviu o médico. Começou a caminhar de manhã e a dormir cedo.", "At 52, you listened to the doctor. You started walking in the mornings and sleeping early."], lost: "synth"},
        {t: ["Depois eu vejo", "I'll deal with it later"], fx: {saude: -3, ambicao: 1}, log: ["Aos 52, o médico pediu para desacelerar. Você disse que depois via.", "At 52, the doctor told you to slow down. You said you'd deal with it later."]}]},
    {after: 3, age: 58, core: 1, event: true, text: ["Sua mãe se foi numa terça-feira de manhã. Seu pai, alguns meses depois, como se não soubesse ficar sem ela.", "Your mom passed on a Tuesday morning. Your dad, a few months later, as if he didn't know how to be without her."],
      apply: G => { G.flags.parents = false; }, log: ["Aos 58, perdeu seus pais. O violoncelo que sempre esteve lá, embaixo de tudo, ficou em silêncio.", "At 58, you lost your parents. The cello that had always been there, beneath everything, went silent."], lost: "cello"},
    {after: 3, age: 59, core: 1, when: G => G.flags.friendLost, text: ["Arrumando uma gaveta, você acha o número do seu antigo melhor amigo, escrito com a sua letra de adolescente.", "Cleaning out a drawer, you find your old best friend's number, in your teenage handwriting."],
      options: [
        {t: ["Ligar agora", "Call right now"], fx: {amizade: 2, arrependimento: -2}, flags: {friend: true, reconnected: true}, log: ["Aos 59, ligou para o amigo de infância. Ele atendeu no segundo toque e disse: demorou, hein.", "At 59, you called your childhood friend. He picked up on the second ring and said: took you long enough."], inst: "violao"},
        {t: ["Deixar para amanhã", "Leave it for tomorrow"], fx: {arrependimento: 2}, log: ["Aos 59, achou o número do seu velho amigo. Deixou para amanhã.", "At 59, you found your old friend's number. You left it for tomorrow."]}]},
    {after: 3, age: 61, core: 1, when: G => !G.flags.partner, text: ["Na aula de dança, alguém pisa no seu pé, pede desculpas e te convida para um café.", "At dance class, someone steps on your foot, apologizes and invites you for coffee."],
      options: [
        {t: ["Aceitar o café", "Accept the coffee"], fx: {amor: 2, coragem: 1}, flags: {partner: true, lateLove: true}, log: ["Aos 61, aceitou um café de alguém que pisou no seu pé. O amor chegou tarde, mas chegou.", "At 61, you accepted coffee from someone who stepped on your foot. Love came late, but it came."], inst: "cordas"},
        {t: ["Agradecer e ir embora", "Say thanks and leave"], fx: {}, log: ["Aos 61, recusou um café. Preferiu o silêncio de casa.", "At 61, you turned down a coffee. You preferred the quiet at home."]}]},
    {after: 3, age: 60, core: 1, when: G => G.flags.partner && !G.flags.lateLove, text: ["Vocês fazem quase quarenta anos juntos. Seu amor pergunta o que você quer fazer.", "You're almost forty years together. Your love asks what you want to do."],
      options: [
        {t: ["Viajar para o mar", "Go see the sea"], fx: {amor: 2, alegria: 1}, log: ["Para comemorar quase quarenta anos juntos, foram ver o mar. Você disse que ele estava igual. Não estava. Vocês também não.", "To celebrate almost forty years together, you went to see the sea. You said it looked the same. It didn't. Neither did you."]},
        {t: ["Jantar em casa, só nós dois", "Dinner at home, just us"], fx: {amor: 2}, log: ["Para comemorar quase quarenta anos juntos, jantaram em casa, com a mesma música da primeira vez.", "To celebrate almost forty years together, you had dinner at home, with the same song as the first time."]}]},
    {after: 3, age: 45, when: G => G.flags.child, text: ["Seu filho, adolescente, bate a porta do quarto e grita que você não entende nada.", "Your teenage kid slams the bedroom door and yells that you don't understand anything."],
      options: [
        {t: ["Bater na porta e esperar", "Knock and wait"], fx: {familia: 2}, log: ["Aos 45, esperou do lado de fora da porta do seu filho até ele abrir. Ele abriu.", "At 45, you waited outside your kid's door until they opened it. They did."]},
        {t: ["Gritar de volta", "Yell back"], fx: {arrependimento: 1, familia: -1}, log: ["Aos 45, gritou de volta com seu filho. Os dois ficaram sem jantar.", "At 45, you yelled back at your kid. Neither of you had dinner."]},
        {t: ["Lembrar que você fazia igual", "Remember you did the same"], fx: {alegria: 1, familia: 1}, log: ["Aos 45, lembrou que batia a porta igualzinho. Riu sozinho no corredor.", "At 45, you remembered slamming doors just the same. You laughed alone in the hallway."]}]},
    {after: 3, age: 40, text: ["Aos 40, alguém te pergunta: se pudesse recomeçar, o que faria?", "At 40, someone asks you: if you could start over, what would you do?"],
      options: [
        {t: ["Aprender a tocar piano", "Learn to play piano"], fx: {sonhos: 2, alegria: 1}, log: ["Aos 40, começou aulas de piano. Os vizinhos sofreram, você não.", "At 40, you started piano lessons. The neighbors suffered. You didn't."]},
        {t: ["Nada. Tá tudo certo", "Nothing. All good"], fx: {alegria: 1}, log: ["Aos 40, respondeu que não mudaria nada. Era quase verdade.", "At 40, you said you wouldn't change a thing. It was almost true."]},
        {t: ["Tudo", "Everything"], fx: {arrependimento: 2}, log: ["Aos 40, respondeu que mudaria tudo. Não sabia por onde começar.", "At 40, you said you'd change everything. You didn't know where to start."]}]},
    {after: 3, age: 47, text: ["Seu emprego de anos acabou numa reunião de quinze minutos.", "Your job of many years ended in a fifteen-minute meeting."],
      options: [
        {t: ["Abrir o próprio negócio", "Start your own business"], roll: [
          {p: 0.55, good: 1, fx: {coragem: 2, sonhos: 1, dinheiro: 1}, res: ["A padaria deu certo. Tem fila na porta às seis da manhã.", "The bakery worked out. There's a line at the door at six in the morning."], log: ["Aos 47, perdeu o emprego e abriu uma padaria. Acordava às quatro, feliz.", "At 47, you lost your job and opened a bakery. You woke up at four, happy."]},
          {p: 0.45, fx: {coragem: 2, dinheiro: -2}, res: ["A padaria fechou em oito meses. Mas o pão era bom.", "The bakery closed in eight months. But the bread was good."], log: ["Aos 47, abriu uma padaria que durou oito meses. Até hoje alguém lembra do pão.", "At 47, you opened a bakery that lasted eight months. Someone still remembers the bread."]}]},
        {t: ["Procurar outro igual", "Find another one like it"], fx: {dinheiro: 1}, log: ["Aos 47, perdeu o emprego e encontrou outro quase igual.", "At 47, you lost your job and found another almost the same."]}]},
    {after: 3, age: 50, text: ["Uma vizinha idosa mora sozinha no prédio. A luz dela fica acesa a noite toda.", "An elderly neighbor lives alone in your building. Her light stays on all night."],
      options: [
        {t: ["Levar um bolo e conversar", "Bring a cake and chat"], fx: {bondade: 2, amizade: 1}, log: ["Aos 50, virou o neto adotivo da vizinha do 302. Ela fazia o melhor café do prédio.", "At 50, you became the adopted grandchild of the lady in 302. She made the best coffee in the building."]},
        {t: ["Não é da sua conta", "None of your business"], fx: {}, log: ["Aos 50, achou que a luz acesa da vizinha não era da sua conta.", "At 50, you decided your neighbor's light wasn't your business."]}]},
    {after: 3, age: 38, event: true, text: ["Um fio de cabelo branco. Depois outro. Depois você parou de contar.", "One gray hair. Then another. Then you stopped counting."],
      fx: {alegria: 1}, log: ["Aos 38, parou de contar os cabelos brancos.", "At 38, you stopped counting the gray hairs."]},
    {after: 3, age: 55, when: G => G.flags.child, event: true, text: ["Seu filho liga do outro lado do país: você vai ser avô ou avó.", "Your kid calls from across the country: you're going to be a grandparent."],
      fx: {familia: 2, alegria: 2}, log: ["Aos 55, descobriu que ia ser avô ou avó. Chorou no meio do supermercado.", "At 55, you found out you'd be a grandparent. You cried in the middle of the supermarket."]},
    {after: 3, age: 43, text: ["Uma corrida de 10 km no parque. Você nunca correu nem até o ônibus.", "A 10K race in the park. You've never even run for the bus."],
      options: [
        {t: ["Treinar e correr", "Train and run it"], fx: {saude: 2, coragem: 1}, log: ["Aos 43, correu 10 km. Chegou entre os últimos, sorrindo.", "At 43, you ran a 10K. You finished near the back, smiling."]},
        {t: ["Ficar no sofá vendo a corrida", "Watch from the couch"], fx: {saude: -1, alegria: 1}, log: ["Aos 43, assistiu à corrida do sofá. Torceu muito.", "At 43, you watched the race from the couch. You cheered a lot."]}]},
    {after: 3, age: 44, quick: 6, text: ["No casamento de um primo, começa a tocar a música da sua juventude.", "At a cousin's wedding, the song of your youth starts playing."],
      late: {fx: {arrependimento: 1}, res: ["A música acabou antes de você decidir.", "The song ended before you decided."], log: ["Aos 44, ficou na dúvida e a música da sua juventude acabou sem você.", "At 44, you hesitated and the song of your youth ended without you."]},
      options: [
        {t: ["Ir pra pista", "Hit the dance floor"], roll: [
          {p: 0.7, good: 1, fx: {alegria: 2}, res: ["Você dançou como se tivesse dezessete. Virou vídeo da família.", "You danced like you were seventeen. It became a family video."], log: ["Aos 44, dançou a música da sua juventude no casamento do primo. O vídeo circula até hoje.", "At 44, you danced to the song of your youth at your cousin's wedding. The video still circulates."]},
          {p: 0.3, fx: {alegria: 1, saude: -1}, res: ["No terceiro passo, as costas travaram. Valeu mesmo assim.", "On the third move, your back locked up. Worth it anyway."], log: ["Aos 44, travou as costas dançando no casamento do primo. Valeu a pena.", "At 44, you threw out your back dancing at your cousin's wedding. Worth it."]}]},
        {t: ["Ficar na mesa", "Stay at the table"], fx: {}, log: ["Aos 44, ouviu a música da sua juventude sentado, batendo o pé.", "At 44, you heard the song of your youth sitting down, tapping your foot."]}]},
    {after: 3, age: 48, when: G => G.flags.child, text: ["Seu filho te desafia para uma partida de videogame.", "Your kid challenges you to a video game match."],
      options: [
        {t: ["Jogar sério", "Play for real"], roll: [
          {p: 0.3, good: 1, fx: {alegria: 2, familia: 1}, res: ["Você ganhou. Seu filho exigiu revanche por três semanas.", "You won. Your kid demanded a rematch for three weeks."], log: ["Aos 48, ganhou do seu filho no videogame. Ele nunca superou.", "At 48, you beat your kid at a video game. They never got over it."]},
          {p: 0.7, fx: {familia: 1, alegria: 1}, res: ["Perdeu feio. Seu filho tirou print.", "You lost badly. Your kid took a screenshot."], log: ["Aos 48, perdeu feio para o seu filho no videogame. O print existe até hoje.", "At 48, you lost badly to your kid at a video game. The screenshot still exists."]}]},
        {t: ["Deixar ganhar", "Let them win"], fx: {familia: 2}, log: ["Aos 48, deixou seu filho ganhar no videogame. Ele sabia, e gostou mesmo assim.", "At 48, you let your kid win at a video game. They knew, and loved it anyway."]}]},
    {after: 3, age: 56, text: ["Você comprou um bilhete de loteria sem pensar muito.", "You bought a lottery ticket without thinking much."],
      options: [
        {t: ["Conferir agora", "Check it now"], roll: [
          {p: 0.08, good: 1, fx: {dinheiro: 4, alegria: 2}, res: ["Você ganhou! Não é uma fortuna, mas dá pra uma viagem.", "You won! Not a fortune, but enough for a trip."], log: ["Aos 56, ganhou na loteria. Gastou tudo numa viagem com quem amava.", "At 56, you won the lottery. You spent it all on a trip with the people you loved."]},
          {p: 0.92, fx: {}, res: ["Nada. Como sempre.", "Nothing. As usual."], log: ["Aos 56, não ganhou na loteria. Como sempre.", "At 56, you didn't win the lottery. As usual."]}]},
        {t: ["Esquecer o bilhete na gaveta", "Forget it in a drawer"], fx: {alegria: 1}, log: ["Aos 56, esqueceu um bilhete de loteria numa gaveta. Nunca soube se ganhou, e isso foi ótimo.", "At 56, you forgot a lottery ticket in a drawer. You never knew if you won, and that was great."]}]},
    {after: 3, age: 53, text: ["Um amigo te chama para subir uma montanha no fim de semana.", "A friend invites you to climb a mountain this weekend."],
      options: [
        {t: ["Subir até o topo", "Climb to the top"], need: {saude: 2}, fx: {saude: 1, alegria: 2, amizade: 1}, log: ["Aos 53, subiu uma montanha com um amigo. Lá de cima, tudo parecia pequeno, até os problemas.", "At 53, you climbed a mountain with a friend. From the top, everything looked small, even your problems."]},
        {t: ["Esperar lá embaixo tomando café", "Wait at the bottom with a coffee"], fx: {alegria: 1}, log: ["Aos 53, esperou o amigo no pé da montanha tomando café. Ouviu a história inteira na volta.", "At 53, you waited for your friend at the foot of the mountain with a coffee. You heard the whole story on the way back."]}]},

    {after: 4, age: 0, core: 1, last: 1, text: ["No seu último aniversário, perguntam o que você quer de presente.", "On your last birthday, they ask what you'd like as a present."],
      options: [
        {t: ["Todo mundo junto numa foto", "Everyone together in one photo"], fx: {familia: 2}, log: ["No último aniversário, pediu todo mundo junto numa foto. A foto ficou torta e perfeita.", "On your last birthday, you asked for everyone in one photo. It came out crooked and perfect."]},
        {t: ["Ouvir a música da sua vida mais uma vez", "Hear the song of your life once more"], fx: {sonhos: 2}, log: ["No último aniversário, pediu para ouvir a música da sua vida mais uma vez.", "On your last birthday, you asked to hear the song of your life once more."]},
        {t: ["Um pedaço de bolo. Talvez dois", "A slice of cake. Maybe two"], fx: {alegria: 2}, log: ["No último aniversário, comeu dois pedaços de bolo. Ninguém teve coragem de dizer não.", "On your last birthday, you had two slices of cake. Nobody had the heart to say no."]}]}
  ];

  function pickChoices(after, G) {
    const ok = c => c.after === after && (!c.when || c.when(G));
    const core = CHOICES.filter(c => ok(c) && c.core);
    const pool = CHOICES.filter(c => ok(c) && !c.core).map(c => [c, Math.random() * (c.w || 1)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const qnts = after === 4 ? 0 : 3;
    return [...core, ...pool.slice(0, qnts)].sort((a, b) => a.age - b.age);
  }

  const EPITAPHS = {
    amor: ["Amou mais do que conseguiu dizer.", "Loved more than they could say."],
    amizade: ["Nunca deixou ninguém comer sozinho.", "Never let anyone eat alone."],
    familia: ["Foi casa para muita gente.", "Was home to many people."],
    ambicao: ["Construiu muito. Que agora descanse.", "Built a lot. May they rest now."],
    sonhos: ["Viveu com a cabeça nas estrelas.", "Lived with their head in the stars."],
    coragem: ["Disse sim quando o mundo dizia espere.", "Said yes when the world said wait."],
    arrependimento: ["Queria ter ligado mais vezes.", "Wished they had called more often."],
    bondade: ["Abriu portas que nem eram suas.", "Opened doors that weren't even theirs."],
    saude: ["Cuidou do corpo para ficar mais tempo com quem amava.", "Took care of their body to stay longer with the ones they loved."],
    alegria: ["Riu alto, até o fim.", "Laughed out loud, until the end."],
    dinheiro: ["Nunca faltou nada. Nem tempo, espero.", "Never lacked anything. Not even time, I hope."]
  };

  const MOOD_LINES = {
    "Rebelde": ["Sua adolescência teve trilha de guitarra alta e porta batendo.", "Your teens had a soundtrack of loud guitars and slammed doors."],
    "Sonhadora": ["Sua adolescência foi trilha de quarto escuro e teto cheio de estrelas.", "Your teens were a soundtrack of dark rooms and ceilings full of stars."],
    "Entre amigos": ["Sua adolescência teve trilha de risada no fundo do ônibus.", "Your teens had a soundtrack of laughter at the back of the bus."],
    "Garagem": ["Sua adolescência teve trilha de garagem: três acordes e muito barulho.", "Your teens had a garage soundtrack: three chords and a lot of noise."],
    "Correria": ["A vida adulta tocou rápido, no ritmo do relógio.", "Adult life played fast, to the beat of the clock."],
    "Paixão": ["A vida adulta tocou quente, do jeito que você escolheu.", "Adult life played warm, the way you chose."],
    "Estrada": ["A vida adulta tocou com pé na estrada e violão na mochila.", "Adult life played on the road, with a guitar in the backpack."],
    "Casa": ["A vida adulta tocou baixinho, com cheiro de café e alguém cantando no chuveiro.", "Adult life played softly, smelling of coffee, with someone singing in the shower."],
    "Peso": ["A meia-idade pesou.", "Middle age weighed on you."],
    "Calmaria": ["A meia-idade veio mansa.", "Middle age came gently."],
    "Festa": ["A meia-idade virou festa, com dança na cozinha.", "Middle age turned into a party, with dancing in the kitchen."]
  };

  return {CATS, INSTRUMENTS, SONGS, CHAPTERS, CHOICES, EPITAPHS, MOOD_LINES, pickSong, pickChoices};
})();
