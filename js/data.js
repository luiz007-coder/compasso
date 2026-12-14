// dados do jogo: mscs, fases, escolhas e os textos do final.
// qr mudar historia ou msc? eh aq. o resto do codigo so le isso
window.DATA = (() => {
  // as "coisas da vida" q viram nota. icon eh o desenho la do art.js
  const CATS = {
    brincadeira: {icon: "bola", col: "#ffd36b", label: "brincadeiras"},
    familia:     {icon: "casa", col: "#ff9f6b", label: "família"},
    amor:        {icon: "coracao", col: "#ff6b9a", label: "amor"},
    sonhos:      {icon: "estrela", col: "#ffe066", label: "sonhos"},
    saude:       {icon: "maca", col: "#7ee081", label: "saúde"},
    amizade:     {icon: "amigos", col: "#7ad8ff", label: "amizades"},
    estudo:      {icon: "livro", col: "#b49cff", label: "estudos"},
    musica:      {icon: "nota", col: "#f4ecd8", label: "música"},
    trabalho:    {icon: "maleta", col: "#c9a27a", label: "trabalho"},
    contas:      {icon: "moeda", col: "#e8c34a", label: "contas"},
    filho:       {icon: "bebe", col: "#ffb3d1", label: "filhos"},
    memoria:     {icon: "foto", col: "#d8c8a8", label: "memórias"},
    flor:        {icon: "flor", col: "#ff8fb1", label: "pequenas alegrias"},
    pet:         {icon: "pata", col: "#d9a066", label: "seu cachorro"},
    tempo:       {icon: "relogio", col: "#9ad0ff", label: "tempo"}
  };

  // cada pessoa = um instrumento = uma corda a mais no modo cordas. a ordem aq eh a ordem das cordas.
  // icon = desenho la do art.js. nonInst = n eh bem instrumento, ai aparece o nome entre parenteses no hud
  const INSTRUMENTS = {
    cello:    {who: "seus pais", name: "violoncelo", col: "#ff9f6b", icon: "cello"},
    violao:   {who: "seu melhor amigo", name: "violão", col: "#7ad8ff", icon: "violao"},
    cordas:   {who: "seu amor", name: "violino", col: "#ff6b9a", icon: "violino"},
    caixinha: {who: "seu filho", name: "caixinha de música", col: "#ffb3d1", icon: "caixinha", nonInst: 1},
    synth:    {who: "sua carreira", name: "sintetizador", col: "#c9a27a", icon: "synth"},
    xilo:     {who: "seu cachorro", name: "xilofone", col: "#d9a066", icon: "xilo"}
  };

  // mscs. jeito de escrever: compassos separados por |, nota/tempos tipo "E5/1", pausa "-/2".
  // cada compasso TEM q somar 4 tempos senao o jogo reclama no console.
  // td melodia eh uma nota por vez, nunca duas juntas (regra do jogo, n mexe nisso)
  const SONGS = {
    // menu: singela e triste. toca sozinha na caixinha
    menu: {bpm: 66, style: "menu", lead: "caixinha", form: "A B A C", parts: {
      A: ["Am F C G", "E5/1 A5/1 C6/1 B5/1 | A5/2 C6/1 A5/1 | G5/1 E5/1 G5/1 C6/1 | B5/3 -/1"],
      B: ["Am F C E", "C6/1 B5/1 A5/1 E5/1 | F5/2 A5/1 C6/1 | E6/1.5 D6/0.5 C6/1 G5/1 | G#5/3 -/1"],
      C: ["Dm Am E Am", "F5/1 A5/1 D6/1 C6/1 | C6/1 B5/1 A5/2 | G#5/1 B5/1 E6/1 D6/1 | C6/1 B5/0.5 A5/0.5 A5/2"]}},

    // infancia: cantiga de crianca, nota repetida, passinho
    infancia: {bpm: 96, style: "caixa", play: "toy", mood: "Primeiros passos", form: "A B A C B D", parts: {
      A: ["C F G C", "C5/0.5 C5/0.5 G5/1 G5/1 E5/1 | A5/1 A5/1 F5/2 | G5/1 F5/1 E5/1 D5/1 | C5/2 -/2"],
      B: ["F C G C", "F5/1 A5/1 C6/1 A5/1 | G5/1 E5/1 C5/2 | D5/0.5 E5/0.5 F5/1 G5/1 B5/1 | C6/2 -/2"],
      C: ["C Am F G", "E5/0.5 G5/0.5 E5/0.5 G5/0.5 C6/2 | A5/0.5 G5/0.5 E5/1 A5/2 | F5/0.5 G5/0.5 A5/0.5 C6/0.5 A5/1 F5/1 | G5/3 -/1"],
      D: ["F G C C", "A5/1 F5/1 A5/1 C6/1 | B5/1 D6/1 G5/2 | E6/1 D6/1 C6/1 G5/1 | C6/4"]}},

    // adolescencia: 3 jeitos. qual toca depende das escolhas da infancia (ver pickSong la embaixo)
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

    // vida adulta: depende do q vc escolheu estudar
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

    // meia idade: pesada se vc acumulou arrependimento, calma se n
    meia_peso: {bpm: 100, style: "balada", play: "piano", mood: "Peso", form: "A B A B A C", parts: {
      A: ["Dm Bb F C", "D6/1 C6/1 A5/2 | Bb5/1 A5/1 F5/2 | A5/1 C6/1 F6/1 E6/1 | E6/3 -/1"],
      B: ["Gm Dm A Dm", "G5/1 Bb5/1 D6/2 | F6/1 E6/1 D6/2 | C#6/1 E6/1 A6/1 G6/1 | F6/3 -/1"],
      C: ["Bb C Dm Dm", "D6/1 F6/1 Bb5/2 | C6/1 E6/1 G6/2 | F6/1 D6/1 A5/1 F5/1 | D5/4"]}},
    meia_calma: {bpm: 96, style: "lofi", play: "epiano", mood: "Calmaria", form: "A B A B A C", parts: {
      A: ["Bb Gm Eb F", "D6/1 F6/1 Bb5/2 | D6/1 Bb5/1 G5/2 | G5/1 Bb5/1 Eb6/1 D6/1 | C6/3 -/1"],
      B: ["Eb F Dm Gm", "Eb6/1 D6/1 C6/1 Bb5/1 | A5/1 C6/1 F6/2 | F6/1 D6/1 A5/1 D6/1 | G6/3 -/1"],
      C: ["Eb F Bb Bb", "G6/1 F6/1 Eb6/1 Bb5/1 | C6/1 F6/1 A5/2 | Bb5/1 D6/1 F6/1 D6/1 | Bb5/4"]}},

    // velhice: com gnt do lado ou sozinho
    velho_companhia: {bpm: 72, style: "velho", play: "piano", mood: "Companhia", vel: 0.9, form: "A B A B C", parts: {
      A: ["F C Dm Bb", "C6/2 A5/2 | G5/2 E5/2 | F5/1 A5/1 D6/2 | D6/2 F5/2"],
      B: ["Bb F C F", "F5/1 Bb5/1 D6/2 | C6/1 A5/1 F5/2 | E5/1 G5/1 C6/2 | A5/4"],
      C: ["Dm Bb C F", "A5/2 F5/2 | D6/2 Bb5/2 | G5/2 E5/2 | F5/4"]}},
    velho_solidao: {bpm: 64, style: "velho", play: "caixinha", mood: "Solidão", vel: 0.8, form: "A B A B", parts: {
      A: ["Am Em F C", "E5/2 A5/2 | G5/2 B5/2 | A5/1 C6/1 F5/2 | E5/4"],
      B: ["Dm Am E Am", "F5/2 A5/2 | C6/2 E5/2 | G#5/2 B5/2 | A5/4"]}}
  };

  // escolhe a msc da fase olhando o q aconteceu antes. aq pd ser q mude dps
  function pickSong(i, G) {
    const s = G.stats, f = G.flags;
    if (i === 0) return "infancia";
    if (i === 1) {
      const opts = [["adol_amigos", s.amizade], ["adol_rebelde", s.alegria + s.coragem], ["adol_sonhadora", s.sonhos]];
      opts.sort((a, b) => b[1] - a[1]);
      return opts[0][0];
    }
    if (i === 2) return f.passion ? "adulto_paixao" : f.traveler ? "adulto_estrada" : "adulto_corrida";
    if (i === 3) return s.arrependimento >= 2 ? "meia_peso" : "meia_calma";
    return f.partner || f.friend ? "velho_companhia" : "velho_solidao";
  }

  // fases. approach = qnts segundos a nota leva pra chegar (menor = mais dificil)
  const CHAPTERS = [
    {id: "infancia", scene: "infancia", roman: "I", name: "INFÂNCIA", ages: [0, 12], person: "crianca",
      line: "Tudo é novo. Até o chão.", approach: 1.7, lane: 2.3, fade: 1, holdMin: 2,
      tip: "Acerte as notas no tempo da música.",
      weights: {brincadeira: 4, familia: 3, sonhos: 2, saude: 1, musica: 1, pet: 2, amizade: 1}},
    {id: "adolescencia", scene: "adolescencia", roman: "II", name: "ADOLESCÊNCIA", ages: [13, 19], person: "jovem",
      line: "O mundo fica maior. E mais barulhento.", approach: 1.3, lane: 1.8, fade: 1, holdMin: 2,
      tip: "Notas longas: segure até o fim.",
      weights: {estudo: 3, amizade: 3, amor: 2, sonhos: 2, musica: 2, familia: 1, pet: 1, saude: 1}},
    {id: "adulto", scene: "adulto", roman: "III", name: "VIDA ADULTA", ages: [20, 34], person: "adulto",
      line: "Tudo ao mesmo tempo, agora.", approach: 1.1, lane: 1.55, fade: 1, holdMin: 2,
      tip: "Mais gente na sua vida, mais cordas para cuidar.",
      weights: {trabalho: 4, contas: 3, familia: 2, amor: 2, saude: 2, filho: 3, amizade: 1, sonhos: 1}},
    {id: "meia", scene: "meia", roman: "IV", name: "MEIA-IDADE", ages: [35, 59], person: "meia",
      line: "Você começa a contar o tempo ao contrário.", approach: 1.15, lane: 1.6, fade: 1, holdMin: 2,
      tip: "O que você cuidou antes começa a cuidar de você.",
      weights: {trabalho: 3, saude: 4, filho: 3, familia: 2, amor: 2, tempo: 2, amizade: 1, contas: 1}},
    {id: "velhice", scene: "velhice", roman: "V", name: "VELHICE", ages: [60, 99], person: "idoso",
      line: "Agora dá tempo de ouvir.", approach: 1.6, lane: 2.2, fade: 0.55, holdMin: 2,
      tip: "As notas ficam mais fracas. Preste atenção.",
      weights: {memoria: 4, familia: 2, amor: 2, filho: 2, saude: 3, flor: 3, tempo: 1}}
  ];

  // escolhas entre as fases. after = dps de qual fase aparece. log vira frase no final.
  // inst = instrumento q entra, lost = instrumento q sai. core = sempre aparece (se o when deixar).
  // o resto eh sorteado, ent cada vida tem perguntas diferentes. qr mais? so jogar mais coisa aq
  const CHOICES = [
    // ---- infancia (5 a 12) ----
    {after: 0, age: 7, w: 3, text: "Primeiro dia no colégio novo. No recreio, um menino come o lanche sozinho, olhando para o chão.",
      options: [
        {t: "Sentar do lado dele", fx: {amizade: 2, coragem: 1}, flags: {friend: true}, log: "Aos 7, sentou do lado de um menino que comia sozinho. Ele virou seu melhor amigo.", inst: "violao"},
        {t: "Jogar bola com a turma", fx: {alegria: 2}, log: "Na escola, preferiu a turma barulhenta e a bola."},
        {t: "Ficar desenhando sozinho", fx: {sonhos: 2}, log: "Passou os recreios desenhando mundos que só você conhecia."}]},
    {after: 0, age: 9, w: 3, text: "Chove forte. Um filhote encharcado chora no portão de casa.",
      options: [
        {t: "Implorar para ficar com ele", fx: {amor: 1, familia: 1}, flags: {pet: true}, log: "Aos 9, implorou até sua mãe deixar o Biscoito ficar.", inst: "xilo"},
        {t: "Levar para um abrigo", fx: {bondade: 2}, log: "Aos 9, levou um filhote molhado até um abrigo, debaixo de chuva."},
        {t: "Fingir que não viu", fx: {arrependimento: 1}, log: "Aos 9, fingiu que não ouviu um filhote chorando no portão. Ouviu por anos."}]},
    {after: 0, age: 6, text: "Seu avô te chama para a varanda. Ele quer te ensinar a tocar uma música no violão velho dele.",
      options: [
        {t: "Sentar e aprender", fx: {familia: 2, sonhos: 1}, log: "Aos 6, aprendeu três acordes com o avô. Nunca esqueceu nenhum."},
        {t: "Correr pra brincar lá fora", fx: {alegria: 1}, log: "Aos 6, trocou a aula de violão do avô pela rua. Ele ficou tocando sozinho."}]},
    {after: 0, age: 8, text: "Você quebrou o vaso favorito da sua mãe. Ninguém viu.",
      options: [
        {t: "Contar a verdade", fx: {coragem: 1, familia: 1}, log: "Aos 8, confessou que quebrou o vaso. Sua mãe riu e disse que o vaso era feio mesmo."},
        {t: "Culpar o gato do vizinho", fx: {arrependimento: 1, alegria: 1}, log: "Aos 8, culpou o gato do vizinho por um vaso quebrado. O gato nunca foi perdoado."}]},
    {after: 0, age: 10, text: "Tem uma árvore enorme no fim da rua. Dizem que ninguém consegue subir até o topo.",
      options: [
        {t: "Subir até o topo", fx: {coragem: 2, saude: -1}, log: "Aos 10, subiu até o topo da árvore do fim da rua. Desceu com o braço engessado e uma história."},
        {t: "Ficar olhando de baixo", fx: {sonhos: 1}, log: "Aos 10, ficou imaginando como era o mundo lá de cima da árvore."}]},
    {after: 0, age: 11, text: "Feira de ciências. Seu vulcão de bicarbonato pode ganhar, ou explodir na cara do diretor.",
      options: [
        {t: "Caprichar no vulcão", fx: {ambicao: 1, sonhos: 1}, log: "Aos 11, ganhou a feira de ciências com um vulcão. Achou que ia ser cientista."},
        {t: "Mais bicarbonato. Muito mais", fx: {alegria: 2}, log: "Aos 11, explodiu um vulcão de bicarbonato no diretor. A escola inteira lembra."}]},
    {after: 0, age: 5, text: "Primeiro dia na praia. A onda parece do tamanho de um prédio.",
      options: [
        {t: "Correr para a água", fx: {coragem: 1, alegria: 1}, log: "Aos 5, correu para o mar sem medo nenhum."},
        {t: "Fazer castelo de areia com seu pai", fx: {familia: 2}, log: "Aos 5, passou a tarde construindo um castelo de areia com seu pai."}]},
    {after: 0, age: 12, text: "Você ganhou dinheiro do seu aniversário. É o primeiro dinheiro que é só seu.",
      options: [
        {t: "Guardar no cofrinho", fx: {dinheiro: 2}, log: "Aos 12, guardou o dinheiro de aniversário num cofrinho de porquinho."},
        {t: "Comprar um presente pra sua mãe", fx: {familia: 1, bondade: 1}, log: "Aos 12, gastou o primeiro dinheiro da vida num presente para sua mãe."},
        {t: "Doces. Todos os doces", fx: {alegria: 2, saude: -1}, log: "Aos 12, transformou o dinheiro de aniversário em uma dor de barriga histórica."}]},
    {after: 0, age: 9, event: true, text: "Uma noite de febre alta. Sua mãe não dormiu, sentada na beira da cama, trocando o pano da sua testa.",
      fx: {familia: 2}, log: "Aos 9, teve uma febre forte. Lembra mais da mão da sua mãe do que da febre."},

    // ---- adolescencia (13 a 20) ----
    {after: 1, age: 16, core: 1, when: G => G.flags.pet, event: true, text: "O Biscoito ficou doente no inverno. Numa manhã de domingo, ele não acordou.",
      apply: G => { G.flags.pet = false; G.flags.petGone = true; }, log: "Aos 16, perdeu o Biscoito. Foi a primeira vez que a casa ficou quieta demais.", lost: "xilo"},
    {after: 1, age: 17, core: 1, when: G => G.flags.friend, text: "Seu melhor amigo vai se mudar para longe. Vocês têm uma última tarde juntos.",
      options: [
        {t: "Prometer que nada vai mudar", fx: {amizade: 2}, log: "Quando seu amigo se mudou, vocês prometeram que nada ia mudar. E cumpriram."},
        {t: "Não dizer nada. Dói demais", fx: {arrependimento: 2}, flags: {friend: false, friendLost: true}, log: "Quando seu amigo se mudou, você não disse nada. Os telefonemas foram rareando.", lost: "violao"}]},
    {after: 1, age: 17, core: 1, when: G => !G.flags.friend && !G.flags.friendLost, text: "Numa festa, alguém que você mal conhece começa a falar da mesma banda que você ama.",
      options: [
        {t: "Conversar até amanhecer", fx: {amizade: 2, coragem: 1}, flags: {friend: true}, log: "Aos 17, conversou até o sol nascer com alguém que virou seu melhor amigo.", inst: "violao"},
        {t: "Ir embora cedo", fx: {sonhos: 1}, log: "Aos 17, foi embora cedo da festa. Talvez tenha perdido alguma coisa."}]},
    {after: 1, age: 18, core: 1, text: "Hora de escolher o que estudar. Todo mundo tem uma opinião.",
      options: [
        {t: "O que dá dinheiro", fx: {ambicao: 2, dinheiro: 1, sonhos: -1}, flags: {career: true}, log: "Escolheu a profissão que dava dinheiro.", inst: "synth"},
        {t: "O que você ama", fx: {sonhos: 2}, flags: {passion: true}, log: "Escolheu estudar o que amava, mesmo com todo mundo dizendo que não dava futuro."},
        {t: "Viajar antes de decidir", fx: {coragem: 2, sonhos: 1}, flags: {traveler: true}, log: "Colocou uma mochila nas costas e foi ver o mundo antes de decidir qualquer coisa."}]},
    {after: 1, age: 20, core: 1, text: "Alguém sempre guarda um lugar para você. Hoje, essa pessoa te olhou de um jeito diferente.",
      options: [
        {t: "Dizer o que sente", fx: {amor: 2, coragem: 2}, flags: {partner: true}, log: "Aos 20, disse o que sentia. A pessoa sorriu e disse: eu também.", inst: "cordas"},
        {t: "Esperar o momento certo", fx: {arrependimento: 1}, flags: {waited: true}, log: "Aos 20, esperou o momento certo. Ele não chegou."}]},
    {after: 1, age: 14, text: "Sua banda da garagem tem o primeiro show. São doze pessoas, e três são da sua família.",
      options: [
        {t: "Tocar como se fosse um estádio", fx: {alegria: 2, sonhos: 1}, log: "Aos 14, fez o melhor show da vida para doze pessoas."},
        {t: "Desistir por vergonha", fx: {arrependimento: 1}, log: "Aos 14, desistiu do primeiro show da banda. A guitarra ficou no armário."}]},
    {after: 1, age: 15, text: "Seus pais estão brigando de novo. A porta do quarto não abafa nada.",
      options: [
        {t: "Colocar fone e aumentar o som", fx: {sonhos: 1}, log: "Aos 15, aprendeu a aumentar o volume quando a casa ficava barulhenta."},
        {t: "Ir até a cozinha e sentar com eles", fx: {familia: 2, coragem: 1}, log: "Aos 15, sentou na mesa da cozinha no meio de uma briga dos seus pais. Eles pararam e choraram juntos."}]},
    {after: 1, age: 16, text: "Primeiro emprego: lanchonete, sábado e domingo. O cheiro de óleo nunca sai do cabelo.",
      options: [
        {t: "Aceitar", fx: {dinheiro: 2, ambicao: 1}, log: "Aos 16, trabalhou numa lanchonete. Juntou o suficiente para a primeira bicicleta de verdade."},
        {t: "Aproveitar o fim de semana enquanto dá", fx: {alegria: 2}, log: "Aos 16, preferiu os fins de semana livres. Foram bons."}]},
    {after: 1, age: 15, text: "Alguém na sala está sendo zoado todo dia. Hoje passou do limite.",
      options: [
        {t: "Se meter", fx: {bondade: 2, coragem: 1}, log: "Aos 15, se meteu numa briga que não era sua para defender alguém. Valeu a pena."},
        {t: "Rir junto pra não virar o próximo", fx: {arrependimento: 2}, log: "Aos 15, riu junto para não ser o próximo. Não se orgulha disso."}]},
    {after: 1, age: 19, text: "Uma viagem de carro com a turma, sem destino, no feriado.",
      options: [
        {t: "Entrar no carro", fx: {alegria: 2, amizade: 1}, log: "Aos 19, entrou num carro com a turma sem saber para onde. Pararam na praia às quatro da manhã."},
        {t: "Ficar estudando", fx: {ambicao: 2}, log: "Aos 19, ficou estudando enquanto a turma viajava. Passou na prova."}]},
    {after: 1, age: 13, event: true, text: "Seu corpo começou a mudar sem pedir licença. A voz falha no meio da frase.",
      fx: {alegria: -1, coragem: 1}, log: "Aos 13, a voz falhou na frente da sala inteira. Sobreviveu."},
    {after: 1, age: 18, text: "Na sua formatura, seu pai segura o choro do jeito errado e acaba chorando mais.",
      options: [
        {t: "Abraçar ele na frente de todo mundo", fx: {familia: 2}, log: "Na formatura, abraçou seu pai na frente de todo mundo. Ele não esqueceu."},
        {t: "Fingir que não viu", fx: {}, log: "Na formatura, fingiu que não viu seu pai chorando."}]},

    // ---- vida adulta (21 a 34) ----
    {after: 2, age: 33, core: 1, when: G => G.flags.partner, text: "Numa noite qualquer, seu amor pergunta, sem olhar para você: e se a gente tivesse um filho?",
      options: [
        {t: "Sim", fx: {familia: 2, amor: 1}, flags: {child: true}, log: "Aos 33, você virou pai ou mãe. Aprendeu que dá para amar alguém antes de conhecer.", inst: "caixinha"},
        {t: "Ainda não", fx: {ambicao: 1}, log: "Aos 33, decidiram que ainda não era hora de ter filhos. Depois, a hora passou."}]},
    {after: 2, age: 33, core: 1, when: G => !G.flags.partner, text: "Você passa por uma casa de acolhimento todo dia no caminho do trabalho. Hoje, a porta estava aberta.",
      options: [
        {t: "Entrar", fx: {familia: 2, coragem: 1}, flags: {child: true}, log: "Aos 33, entrou por uma porta aberta e saiu, meses depois, com um filho.", inst: "caixinha"},
        {t: "Seguir caminho", fx: {}, log: "Aos 33, seguiu o caminho de sempre."}]},
    {after: 2, age: 34, core: 1, text: "Seu pai foi internado. No mesmo dia, você tem a reunião mais importante do ano.",
      options: [
        {t: "Ir para o hospital", fx: {familia: 2, ambicao: -1}, log: "Quando seu pai foi internado, largou tudo e passou a noite segurando a mão dele."},
        {t: "Ir para a reunião", fx: {ambicao: 2, dinheiro: 1, arrependimento: 2}, flags: {career: true}, log: "Quando seu pai foi internado, foi para a reunião. Ele melhorou. Você nunca esqueceu.", inst: "synth"}]},
    {after: 2, age: 24, text: "Seu primeiro apartamento. Tem infiltração, mas a janela pega o pôr do sol.",
      options: [
        {t: "Pintar as paredes de amarelo", fx: {alegria: 2}, log: "Aos 24, pintou o primeiro apartamento de amarelo. O dono do imóvel não achou graça."},
        {t: "Juntar dinheiro e não mexer em nada", fx: {dinheiro: 2}, log: "Aos 24, morou num apartamento com infiltração para juntar dinheiro."}]},
    {after: 2, age: 27, text: "Te oferecem uma promoção. É em outra cidade, longe de todo mundo.",
      options: [
        {t: "Ir", fx: {ambicao: 2, dinheiro: 2, familia: -1}, flags: {career: true}, log: "Aos 27, mudou de cidade por uma promoção.", inst: "synth"},
        {t: "Ficar perto de quem você ama", fx: {familia: 1, amizade: 1}, log: "Aos 27, recusou uma promoção para ficar perto de casa."}]},
    {after: 2, age: 29, text: "Você está correndo há meses no automático. Hoje acordou sem conseguir levantar da cama.",
      options: [
        {t: "Pedir ajuda", fx: {saude: 2, coragem: 1}, log: "Aos 29, pediu ajuda quando não conseguia mais levantar. Foi a coisa mais corajosa que fez."},
        {t: "Tomar um café e ir trabalhar", fx: {saude: -2, ambicao: 1}, log: "Aos 29, tomou um café e foi trabalhar mesmo sem conseguir. Fez isso por muitos anos."}]},
    {after: 2, age: 26, when: G => G.flags.friend, text: "Seu melhor amigo vai casar e quer que você faça o discurso.",
      options: [
        {t: "Escrever o discurso mais bonito do mundo", fx: {amizade: 2, alegria: 1}, log: "Aos 26, fez o discurso no casamento do seu melhor amigo. Metade da festa chorou."},
        {t: "Improvisar na hora", fx: {alegria: 1, coragem: 1}, log: "Aos 26, improvisou o discurso no casamento do melhor amigo. Ninguém lembra do que foi dito, só das risadas."}]},
    {after: 2, age: 31, when: G => G.flags.passion, text: "O que você ama não paga as contas este mês.",
      options: [
        {t: "Arrumar um segundo emprego e continuar", fx: {sonhos: 2, saude: -1}, log: "Aos 31, arrumou um segundo emprego para continuar fazendo o que amava."},
        {t: "Desistir e procurar algo seguro", fx: {dinheiro: 2, arrependimento: 2}, flags: {passion: false}, log: "Aos 31, desistiu do que amava por algo seguro."}]},
    {after: 2, age: 25, text: "Um cachorro velho no abrigo te olha como se te conhecesse.",
      when: G => !G.flags.pet,
      options: [
        {t: "Levar pra casa", fx: {amor: 1, bondade: 2}, flags: {pet: true}, log: "Aos 25, adotou um cachorro velho no abrigo. Ele viveu os melhores anos dele com você.", inst: "xilo"},
        {t: "Voltar outro dia", fx: {}, log: "Aos 25, prometeu voltar no abrigo outro dia."}]},
    {after: 2, age: 30, event: true, text: "Seu aniversário de 30 anos. Você se pega olhando fotos antigas até de madrugada.",
      fx: {sonhos: 1}, log: "Aos 30, passou a madrugada do aniversário olhando fotos antigas."},
    {after: 2, age: 28, text: "Sua mãe liga no meio do expediente. Só para conversar.",
      options: [
        {t: "Atender e conversar uma hora", fx: {familia: 2, ambicao: -1}, log: "Aos 28, atendeu sua mãe no meio do expediente. Conversaram uma hora sobre nada."},
        {t: "Mandar mensagem: depois te ligo", fx: {arrependimento: 1}, log: "Aos 28, disse para sua mãe: depois te ligo."}]},

    // ---- meia idade (35 a 61) ----
    {after: 3, age: 52, core: 1, text: "O médico tira os óculos e diz, devagar: você precisa desacelerar.",
      options: [
        {t: "Mudar a rotina", fx: {saude: 3, ambicao: -1}, flags: {career: false}, log: "Aos 52, ouviu o médico. Começou a caminhar de manhã e a dormir cedo.", lost: "synth"},
        {t: "Depois eu vejo", fx: {saude: -3, ambicao: 1}, log: "Aos 52, o médico pediu para desacelerar. Você disse que depois via."}]},
    {after: 3, age: 58, core: 1, event: true, text: "Sua mãe se foi numa terça-feira de manhã. Seu pai, alguns meses depois, como se não soubesse ficar sem ela.",
      apply: G => { G.flags.parents = false; }, log: "Aos 58, perdeu seus pais. O violoncelo que sempre esteve lá, embaixo de tudo, ficou em silêncio.", lost: "cello"},
    {after: 3, age: 59, core: 1, when: G => G.flags.friendLost, text: "Arrumando uma gaveta, você acha o número do seu antigo melhor amigo, escrito com a sua letra de adolescente.",
      options: [
        {t: "Ligar agora", fx: {amizade: 2, arrependimento: -2}, flags: {friend: true, reconnected: true}, log: "Aos 59, ligou para o amigo de infância. Ele atendeu no segundo toque e disse: demorou, hein.", inst: "violao"},
        {t: "Deixar para amanhã", fx: {arrependimento: 2}, log: "Aos 59, achou o número do seu velho amigo. Deixou para amanhã."}]},
    {after: 3, age: 61, core: 1, when: G => !G.flags.partner, text: "Na aula de dança, alguém pisa no seu pé, pede desculpas e te convida para um café.",
      options: [
        {t: "Aceitar o café", fx: {amor: 2, coragem: 1}, flags: {partner: true, lateLove: true}, log: "Aos 61, aceitou um café de alguém que pisou no seu pé. O amor chegou tarde, mas chegou.", inst: "cordas"},
        {t: "Agradecer e ir embora", fx: {}, log: "Aos 61, recusou um café. Preferiu o silêncio de casa."}]},
    {after: 3, age: 60, core: 1, when: G => G.flags.partner && !G.flags.lateLove, text: "Vocês fazem quase quarenta anos juntos. Seu amor pergunta o que você quer fazer.",
      options: [
        {t: "Viajar para o mar", fx: {amor: 2, alegria: 1}, log: "Para comemorar quase quarenta anos juntos, foram ver o mar. Você disse que ele estava igual. Não estava. Vocês também não."},
        {t: "Jantar em casa, só nós dois", fx: {amor: 2}, log: "Para comemorar quase quarenta anos juntos, jantaram em casa, com a mesma música da primeira vez."}]},
    {after: 3, age: 45, when: G => G.flags.child, text: "Seu filho, adolescente, bate a porta do quarto e grita que você não entende nada.",
      options: [
        {t: "Bater na porta e esperar", fx: {familia: 2}, log: "Aos 45, esperou do lado de fora da porta do seu filho até ele abrir. Ele abriu."},
        {t: "Gritar de volta", fx: {arrependimento: 1, familia: -1}, log: "Aos 45, gritou de volta com seu filho. Os dois ficaram sem jantar."},
        {t: "Lembrar que você fazia igual", fx: {alegria: 1, familia: 1}, log: "Aos 45, lembrou que batia a porta igualzinho. Riu sozinho no corredor."}]},
    {after: 3, age: 40, text: "Aos 40, alguém te pergunta: se pudesse recomeçar, o que faria?",
      options: [
        {t: "Aprender a tocar piano", fx: {sonhos: 2, alegria: 1}, log: "Aos 40, começou aulas de piano. Os vizinhos sofreram, você não."},
        {t: "Nada. Tá tudo certo", fx: {alegria: 1}, log: "Aos 40, respondeu que não mudaria nada. Era quase verdade."},
        {t: "Tudo", fx: {arrependimento: 2}, log: "Aos 40, respondeu que mudaria tudo. Não sabia por onde começar."}]},
    {after: 3, age: 47, text: "Seu emprego de anos acabou numa reunião de quinze minutos.",
      options: [
        {t: "Abrir o próprio negócio", fx: {coragem: 2, dinheiro: -1, sonhos: 1}, log: "Aos 47, perdeu o emprego e abriu uma padaria. Acordava às quatro, feliz."},
        {t: "Procurar outro igual", fx: {dinheiro: 1}, log: "Aos 47, perdeu o emprego e encontrou outro quase igual."}]},
    {after: 3, age: 50, text: "Uma vizinha idosa mora sozinha no prédio. A luz dela fica acesa a noite toda.",
      options: [
        {t: "Levar um bolo e conversar", fx: {bondade: 2, amizade: 1}, log: "Aos 50, virou o neto adotivo da vizinha do 302. Ela fazia o melhor café do prédio."},
        {t: "Não é da sua conta", fx: {}, log: "Aos 50, achou que a luz acesa da vizinha não era da sua conta."}]},
    {after: 3, age: 38, event: true, text: "Um fio de cabelo branco. Depois outro. Depois você parou de contar.",
      fx: {alegria: 1}, log: "Aos 38, parou de contar os cabelos brancos."},
    {after: 3, age: 55, when: G => G.flags.child, event: true, text: "Seu filho liga do outro lado do país: você vai ser avô ou avó.",
      fx: {familia: 2, alegria: 2}, log: "Aos 55, descobriu que ia ser avô ou avó. Chorou no meio do supermercado."},
    {after: 3, age: 43, text: "Uma corrida de 10 km no parque. Você nunca correu nem até o ônibus.",
      options: [
        {t: "Treinar e correr", fx: {saude: 2, coragem: 1}, log: "Aos 43, correu 10 km. Chegou entre os últimos, sorrindo."},
        {t: "Ficar no sofá vendo a corrida", fx: {saude: -1, alegria: 1}, log: "Aos 43, assistiu à corrida do sofá. Torceu muito."}]}
  ];

  // sorteia as escolhas da vez: as core sempre vem, o resto eh aleatorio. qnts = quantas extras
  function pickChoices(after, G) {
    const ok = c => c.after === after && (!c.when || c.when(G));
    const core = CHOICES.filter(c => ok(c) && c.core);
    const pool = CHOICES.filter(c => ok(c) && !c.core).map(c => [c, Math.random() * (c.w || 1)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const qnts = after === 0 ? 3 : 2;
    return [...core, ...pool.slice(0, qnts)].sort((a, b) => a.age - b.age);
  }

  const EPITAPHS = {
    amor: "Amou mais do que conseguiu dizer.",
    amizade: "Nunca deixou ninguém comer sozinho.",
    familia: "Foi casa para muita gente.",
    ambicao: "Construiu muito. Que agora descanse.",
    sonhos: "Viveu com a cabeça nas estrelas.",
    coragem: "Disse sim quando o mundo dizia espere.",
    arrependimento: "Queria ter ligado mais vezes.",
    bondade: "Abriu portas que nem eram suas.",
    saude: "Cuidou do corpo para ficar mais tempo com quem amava.",
    alegria: "Riu alto, até o fim.",
    dinheiro: "Nunca faltou nada. Nem tempo, espero."
  };

  // frase do final sobre a trilha de cada fase
  const MOOD_LINES = {
    "Rebelde": "Sua adolescência teve trilha de guitarra alta e porta batendo.",
    "Sonhadora": "Sua adolescência foi trilha de quarto escuro e teto cheio de estrelas.",
    "Entre amigos": "Sua adolescência teve trilha de risada no fundo do ônibus.",
    "Correria": "A vida adulta tocou rápido, no ritmo do relógio.",
    "Paixão": "A vida adulta tocou quente, do jeito que você escolheu.",
    "Estrada": "A vida adulta tocou com pé na estrada e violão na mochila.",
    "Peso": "A meia-idade pesou.",
    "Calmaria": "A meia-idade veio mansa.",
    "Companhia": "",
    "Solidão": ""
  };

  return {CATS, INSTRUMENTS, SONGS, CHAPTERS, CHOICES, EPITAPHS, MOOD_LINES, pickSong, pickChoices};
})();
