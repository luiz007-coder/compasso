// ===== DADOS: músicas, categorias de notas, escolhas e narrativa =====
window.DATA = (() => {
  // ---- categorias das notas (as "coisas da vida") ----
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

  // ---- instrumentos (cada pessoa da vida é um instrumento) ----
  const INSTRUMENTS = {
    cello:    {who: "seus pais", name: "violoncelo"},
    violao:   {who: "seu melhor amigo", name: "violão"},
    cordas:   {who: "seu amor", name: "cordas"},
    caixinha: {who: "seu filho", name: "caixinha de música"},
    synth:    {who: "sua carreira", name: "sintetizador"},
    xilo:     {who: "seu cachorro", name: "xilofone"}
  };

  // ---- músicas ----
  // melodia: compassos separados por |, notas "E5/1" (nota/tempos), acordes "A5+C6/1", pausa "-/2"
  const SONGS = {
    infancia: {
      bpm: 84, drums: 0,
      chords: "C F C G Am F C G  C F C G Am F C G  C F C G Am F G C",
      melody: `E5/2 G5/2 | A5/2 F5/2 | E5/1 D5/1 C5/2 | D5/4 | C5/2 E5/2 | F5/2 A5/2 | G5/1 E5/1 C5/2 | D5/2 -/2 |
        E5/1 G5/1 C6/1 G5/1 | A5/1 C6/1 A5/1 F5/1 | G5/1 E5/1 G5/1 C6/1 | B5/2 D6/2 | C6/1 B5/1 A5/1 E5/1 | F5/1 A5/1 C6/2 | E6/1 D6/1 C6/1 G5/1 | B5/1 D6/1 G5/2 |
        C6/1 E5/0.5 G5/0.5 C6/1 E6/1 | D6/1 C6/1 A5/2 | G5/0.5 A5/0.5 G5/1 E5/1 C5/1 | D5/1 E5/1 G5/2 | A5/1 C6/1 E6/1 C6/1 | F6/1 E6/1 C6/2 | D6/1 B5/1 G5/1 D6/1 | C6/4`
    },
    adolescencia: {
      bpm: 108, drums: 1,
      chords: "Em C G D Em C G D  Em C G D Em C G D  C D Bm Em C D G D  Em C G D Em C D G",
      melody: `B5/1.5 G5/0.5 E5/1 G5/1 | E5/0.5 G5/1 C6/1.5 B5/1 | B5/1 A5/1 G5/1 D5/1 | F#5/1.5 A5/0.5 D6/2 |
        B5/0.5 B5/0.5 G5/1 E5/0.5 G5/0.5 B5/1 | C6/1 B5/0.5 A5/0.5 G5/1 E5/1 | D5/0.5 G5/0.5 B5/1 D6/1 B5/1 | A5/2 -/2 |
        E6/1 D6/0.5 B5/0.5 G5/1 B5/1 | C6/0.5 E6/0.5 C6/1 G5/1 E5/1 | G5/0.5 B5/0.5 D6/1 G6/1 D6/1 | F#6/1 E6/0.5 D6/0.5 A5/2 |
        B5/0.5 E6/0.5 B5/0.5 G5/0.5 E5/1 G5/1 | A5/0.5 G5/0.5 E5/1 C6/1 B5/1 | B5/1 D6/0.5 B5/0.5 G5/1 A5/1 | F#5/1 A5/1 D6/2 |
        E5/2 G5/2 | F#5/2 A5/2 | B5/1 D6/1 F#5/2 | G5/1 B5/1 E5/2 | C6/1 B5/1 G5/1 E5/1 | D6/1 C6/1 A5/1 F#5/1 | G5/1 B5/1 D6/1 G6/1 | F#6/2 -/2 |
        E6/0.5 D6/0.5 B5/0.5 G5/0.5 E5/0.5 G5/0.5 B5/1 | C6/0.5 B5/0.5 C6/0.5 E6/0.5 G6/1 E6/1 | D6/0.5 B5/0.5 G5/0.5 B5/0.5 D6/1 G6/1 | F#6/1.5 E6/0.5 D6/2 |
        B5/0.5 B5/0.5 E6/1 B5/0.5 G5/0.5 E5/1 | G5/0.5 A5/0.5 C6/1 E6/1 C6/1 | D6/0.5 E6/0.5 F#6/1 A6/1 F#6/1 | G6/4`
    },
    adulto: {
      bpm: 120, drums: 2,
      form: "A A B A C",
      parts: {
        A: {chords: "Am F C G Am F C G", melody: `A5/0.5 C6/0.5 E6/0.5 C6/0.5 A5/0.5 E5/0.5 A5/1 | F5/0.5 A5/0.5 C6/0.5 A5/0.5 F6/1 E6/1 |
          E6/0.5 D6/0.5 C6/0.5 G5/0.5 E5/0.5 G5/0.5 C6/1 | B5/0.5 D6/0.5 G6/1 D6/0.5 B5/0.5 G5/1 | C6+E6/1 A5/0.5 C6/0.5 E6/1 A6/1 |
          A6/0.5 G6/0.5 F6/0.5 E6/0.5 C6/1 A5/1 | G5/0.5 C6/0.5 E6/0.5 G6/0.5 E6/1 C6/1 | D6+G6/2 B5/1 D6/1`},
        B: {chords: "Dm Am E Am Dm Am E E", melody: `D6/1 F6/0.5 E6/0.5 D6/1 A5/1 | C6/1 E6/0.5 D6/0.5 C6/1 A5/1 | B5/0.5 G#5/0.5 E5/0.5 G#5/0.5 B5/1 E6/1 |
          A5+C6/2 E6/1 C6/1 | F6/0.5 E6/0.5 D6/0.5 F6/0.5 A6/1 F6/1 | E6/0.5 C6/0.5 A5/0.5 C6/0.5 E6/1 A6/1 | G#6/1 E6/0.5 B5/0.5 G#5/1 B5/1 | E6+G#6/2 -/2`},
        C: {chords: "Am F C G Am F E Am", melody: `A5/1 C6/1 E6/1 A6/1 | A6/1 F6/1 C6/1 A5/1 | G5/0.5 C6/0.5 E6/0.5 G6/0.5 C7/2 | B6/1 G6/1 D6/1 B5/1 |
          A5/0.5 E6/0.5 A5/0.5 E6/0.5 C6/1 E6/1 | F6/1 E6/1 C6/1 A5/1 | G#5/1 B5/1 E6/1 G#6/1 | A5+C6/4`}
      }
    },
    meia: {
      bpm: 112, drums: 1, transpose: -7, from: "adulto", form: "B A C"
    },
    velhice: {
      bpm: 66, drums: 0, vel: 0.85,
      chords: "F Dm Bb C F Dm Bb C F Dm Bb C Bb C Am Dm Bb C C F",
      melody: `A5/2 C6/2 | D6/2 A5/2 | F5/2 D6/2 | C6/4 | A5/1 G5/1 F5/2 | A5/2 F5/2 | D5/1 F5/1 Bb5/2 | G5/2 E5/2 |
        F5/1 A5/1 C6/1 F6/1 | E6/2 D6/2 | D6/1 C6/1 Bb5/1 F5/1 | G5/2 C6/2 | D6/2 F6/2 | E6/2 C6/2 | C6/1 A5/1 E5/2 | F5/1 A5/1 D6/2 |
        D6/2 C6/1 Bb5/1 | G5/1 E5/1 C5/2 | E5/2 G5/2 | F5/4`
    }
  };

  // ---- fases da vida ----
  const CHAPTERS = [
    {id: "infancia", song: "infancia", scene: "infancia", roman: "I", name: "INFÂNCIA", ages: [0, 12], person: "crianca",
      line: "Tudo é novo. Até o chão.", approach: 1.7, fade: 1, holdMin: 4,
      tip: "Toque nas notas quando o anel encostar nelas. Ou aperte ESPAÇO.",
      weights: {brincadeira: 4, familia: 3, sonhos: 2, saude: 1, musica: 1, pet: 2, amizade: 1}},
    {id: "adolescencia", song: "adolescencia", scene: "adolescencia", roman: "II", name: "ADOLESCÊNCIA", ages: [13, 19], person: "jovem",
      line: "O mundo fica maior. E mais barulhento.", approach: 1.3, fade: 1, holdMin: 2,
      tip: "Notas longas: segure até o anel se completar.",
      weights: {estudo: 3, amizade: 3, amor: 2, sonhos: 2, musica: 2, familia: 1, pet: 1, saude: 1}},
    {id: "adulto", song: "adulto", scene: "adulto", roman: "III", name: "VIDA ADULTA", ages: [20, 34], person: "adulto",
      line: "Tudo ao mesmo tempo, agora.", approach: 1.05, fade: 1, holdMin: 2,
      tip: "Tem nota que vem junto. Algumas coisas não esperam a outra terminar.",
      weights: {trabalho: 4, contas: 3, familia: 2, amor: 2, saude: 2, filho: 3, amizade: 1, sonhos: 1}},
    {id: "meia", song: "meia", scene: "meia", roman: "IV", name: "MEIA-IDADE", ages: [35, 59], person: "meia",
      line: "Você começa a contar o tempo ao contrário.", approach: 1.1, fade: 1, holdMin: 2,
      tip: "O que você cuidou antes começa a cuidar de você.",
      weights: {trabalho: 3, saude: 4, filho: 3, familia: 2, amor: 2, tempo: 2, amizade: 1, contas: 1}},
    {id: "velhice", song: "velhice", scene: "velhice", roman: "V", name: "VELHICE", ages: [60, 99], person: "idoso",
      line: "Agora dá tempo de ouvir.", approach: 1.6, fade: 0.55, holdMin: 2,
      tip: "As notas ficam mais fracas. Preste atenção.",
      weights: {memoria: 4, familia: 2, amor: 2, filho: 2, saude: 3, flor: 3, tempo: 1}}
  ];

  // ---- escolhas e acontecimentos entre as fases ----
  // after: índice da fase depois da qual aparece. fx: muda atributos. flags: muda a vida. log: vira frase na narrativa final
  const CHOICES = [
    {after: 0, age: 12, text: "Primeiro dia no colégio novo. No recreio, um menino come o lanche sozinho, olhando para o chão.",
      options: [
        {t: "Sentar do lado dele", fx: {amizade: 2, coragem: 1}, flags: {friend: true}, log: "Aos 12, sentou do lado de um menino que comia sozinho. Ele virou seu melhor amigo.", inst: "violao"},
        {t: "Jogar bola com a turma", fx: {amizade: 1, alegria: 1}, log: "Na escola, preferiu a turma barulhenta e a bola."},
        {t: "Ficar desenhando sozinho", fx: {sonhos: 2}, log: "Passou os recreios desenhando mundos que só você conhecia."}]},
    {after: 0, age: 12, text: "Chove forte. Um filhote encharcado chora no portão de casa.",
      options: [
        {t: "Implorar para ficar com ele", fx: {amor: 1, familia: 1}, flags: {pet: true}, log: "Aos 12, implorou até sua mãe deixar o Biscoito ficar.", inst: "xilo"},
        {t: "Levar para um abrigo", fx: {bondade: 2}, log: "Aos 12, levou um filhote molhado até um abrigo, debaixo de chuva."}]},
    {after: 1, age: 19, when: G => G.flags.pet, event: true, text: "O Biscoito ficou doente no inverno. Numa manhã de domingo, ele não acordou.",
      apply: G => { G.flags.pet = false; G.flags.petGone = true; }, log: "Aos 19, perdeu o Biscoito. Foi a primeira vez que a casa ficou quieta demais.", lost: "xilo"},
    {after: 1, age: 19, when: G => G.flags.friend, text: "Seu melhor amigo vai se mudar para longe. Vocês têm uma última tarde juntos.",
      options: [
        {t: "Prometer que nada vai mudar", fx: {amizade: 2}, log: "Quando seu amigo se mudou, vocês prometeram que nada ia mudar. E cumpriram."},
        {t: "Não dizer nada. Dói demais", fx: {arrependimento: 2}, flags: {friend: false, friendLost: true}, log: "Quando seu amigo se mudou, você não disse nada. Os telefonemas foram rareando.", lost: "violao"}]},
    {after: 1, age: 19, when: G => !G.flags.friend, text: "Numa festa, alguém que você mal conhece começa a falar da mesma banda que você ama.",
      options: [
        {t: "Conversar até amanhecer", fx: {amizade: 2, coragem: 1}, flags: {friend: true}, log: "Aos 19, conversou até o sol nascer com alguém que virou seu melhor amigo.", inst: "violao"},
        {t: "Ir embora cedo", fx: {sonhos: 1}, log: "Aos 19, foi embora cedo da festa. Talvez tenha perdido alguma coisa."}]},
    {after: 1, age: 19, text: "Hora de escolher o que estudar. Todo mundo tem uma opinião.",
      options: [
        {t: "O que dá dinheiro", fx: {ambicao: 2, sonhos: -1}, flags: {career: true}, log: "Escolheu a profissão que dava dinheiro.", inst: "synth"},
        {t: "O que você ama", fx: {sonhos: 2}, flags: {passion: true}, log: "Escolheu estudar o que amava, mesmo com todo mundo dizendo que não dava futuro."},
        {t: "Viajar antes de decidir", fx: {coragem: 2, sonhos: 1}, flags: {traveler: true}, log: "Colocou uma mochila nas costas e foi ver o mundo antes de decidir qualquer coisa."}]},
    {after: 1, age: 20, text: "Alguém sempre guarda um lugar para você. Hoje, essa pessoa te olhou de um jeito diferente.",
      options: [
        {t: "Dizer o que sente", fx: {amor: 2, coragem: 2}, flags: {partner: true}, log: "Aos 20, disse o que sentia. A pessoa sorriu e disse: eu também.", inst: "cordas"},
        {t: "Esperar o momento certo", fx: {arrependimento: 1}, flags: {waited: true}, log: "Aos 20, esperou o momento certo. Ele não chegou."}]},
    {after: 2, age: 33, when: G => G.flags.partner, text: "Numa noite qualquer, seu amor pergunta, sem olhar para você: e se a gente tivesse um filho?",
      options: [
        {t: "Sim", fx: {familia: 2, amor: 1}, flags: {child: true}, log: "Aos 33, você virou pai ou mãe. Aprendeu que dá para amar alguém antes de conhecer.", inst: "caixinha"},
        {t: "Ainda não", fx: {ambicao: 1}, log: "Aos 33, decidiram que ainda não era hora de ter filhos. Depois, a hora passou."}]},
    {after: 2, age: 33, when: G => !G.flags.partner, text: "Você passa por uma casa de acolhimento todo dia no caminho do trabalho. Hoje, a porta estava aberta.",
      options: [
        {t: "Entrar", fx: {familia: 2, coragem: 1}, flags: {child: true}, log: "Aos 33, entrou por uma porta aberta e saiu, meses depois, com um filho.", inst: "caixinha"},
        {t: "Seguir caminho", fx: {}, log: "Aos 33, seguiu o caminho de sempre."}]},
    {after: 2, age: 34, text: "Seu pai foi internado. No mesmo dia, você tem a reunião mais importante do ano.",
      options: [
        {t: "Ir para o hospital", fx: {familia: 2, ambicao: -1}, log: "Quando seu pai foi internado, largou tudo e passou a noite segurando a mão dele."},
        {t: "Ir para a reunião", fx: {ambicao: 2, arrependimento: 2}, flags: {career: true}, log: "Quando seu pai foi internado, foi para a reunião. Ele melhorou. Você nunca esqueceu.", inst: "synth"}]},
    {after: 3, age: 59, text: "O médico tira os óculos e diz, devagar: você precisa desacelerar.",
      options: [
        {t: "Mudar a rotina", fx: {saude: 3, ambicao: -1}, flags: {career: false}, log: "Aos 59, ouviu o médico. Começou a caminhar de manhã e a dormir cedo.", lost: "synth"},
        {t: "Depois eu vejo", fx: {saude: -3, ambicao: 1}, log: "Aos 59, o médico pediu para desacelerar. Você disse que depois via."}]},
    {after: 3, age: 60, event: true, text: "Sua mãe se foi numa terça-feira de manhã. Seu pai, alguns meses depois, como se não soubesse ficar sem ela.",
      apply: G => { G.flags.parents = false; }, log: "Aos 60, perdeu seus pais. O violoncelo que sempre esteve lá, embaixo de tudo, ficou em silêncio.", lost: "cello"},
    {after: 3, age: 60, when: G => G.flags.friendLost, text: "Arrumando uma gaveta, você acha o número do seu antigo melhor amigo, escrito com a sua letra de adolescente.",
      options: [
        {t: "Ligar agora", fx: {amizade: 2, arrependimento: -2}, flags: {friend: true, reconnected: true}, log: "Aos 60, ligou para o amigo de infância. Ele atendeu no segundo toque e disse: demorou, hein.", inst: "violao"},
        {t: "Deixar para amanhã", fx: {arrependimento: 2}, log: "Aos 60, achou o número do seu velho amigo. Deixou para amanhã."}]},
    {after: 3, age: 61, when: G => !G.flags.partner, text: "Na aula de dança, alguém pisa no seu pé, pede desculpas e te convida para um café.",
      options: [
        {t: "Aceitar o café", fx: {amor: 2, coragem: 1}, flags: {partner: true, lateLove: true}, log: "Aos 61, aceitou um café de alguém que pisou no seu pé. O amor chegou tarde, mas chegou.", inst: "cordas"},
        {t: "Agradecer e ir embora", fx: {}, log: "Aos 61, recusou um café. Preferiu o silêncio de casa."}]},
    {after: 3, age: 61, when: G => G.flags.partner && !G.flags.lateLove, text: "Vocês fazem quase quarenta anos juntos. Seu amor pergunta o que você quer fazer.",
      options: [
        {t: "Viajar para o mar", fx: {amor: 2, alegria: 1}, log: "Para comemorar quase quarenta anos juntos, foram ver o mar. Você disse que ele estava igual. Não estava. Vocês também não."},
        {t: "Jantar em casa, só nós dois", fx: {amor: 2}, log: "Para comemorar quase quarenta anos juntos, jantaram em casa, com a mesma música da primeira vez."}]}
  ];

  // ---- epitáfios por atributo dominante ----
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
    alegria: "Riu alto, até o fim."
  };

  return {CATS, INSTRUMENTS, SONGS, CHAPTERS, CHOICES, EPITAPHS};
})();
