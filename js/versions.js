// historico de versoes. a primeira da lista eh a atual.
// toda vez q mudar algo, cria uma entrada nova aq em cima. o build.py gera o CHANGELOG.md a partir disso
window.VERSIONS = /*VERSIONS*/[
  {
    "v": "0.4.0",
    "name": "Biscoito Supernova",
    "date": "2026-12-14",
    "added": [
      "Quatro dificuldades: Calmo, Ritmado, Intenso e Fortíssimo. Quanto mais difícil, mais botões e menos margem de erro.",
      "Mundo reativo: errar fecha o tempo e traz chuva e trovão; acertar abre o céu, faz flor nascer na colina e estrela acender no céu.",
      "Eventos de sequência: arco-íris, balões, estrela cadente, fogos e revoada de pássaros em 10, 25, 50 e 100 acertos seguidos.",
      "O personagem pula quando você acerta.",
      "Nuvens animadas em todos os cenários.",
      "Cidade nova, com duas camadas de prédios, janelas acesas que piscam, antenas e caixas d'água.",
      "Menu novo: título em pauta musical, botões com notas caindo no fundo e brilho no hover.",
      "Tela de novidades com o histórico de versões (clique na versão no menu)."
    ],
    "changed": [
      "Os modos ganharam nome: CORDAS (controle) e CONSTELAÇÃO (PC, só com espaço).",
      "CONSTELAÇÃO voltou a ser o modo da primeira versão: notas pela tela, anel fechando, tudo no ESPAÇO.",
      "No modo CORDAS, o controle usa só A, B, X, Y, LB, RB, LT e RT (✕, ○, □, △, L1, R1, L2 e R2 no PlayStation). Nada de direcional ou analógico no jogo.",
      "As cordas ficam numa faixa fina embaixo e o jogo fica em cima, sem nada cobrindo o cenário.",
      "O aviso de controle recomendado ficou pequeno e embaixo da barra de carregamento.",
      "O texto dos botões fica centralizado."
    ],
    "fixed": [
      "Duas notas longas não aparecem mais ao mesmo tempo (segurar espaço só segurava uma).",
      "Prédios sem janela e com desenho quebrado no pôr do sol.",
      "Ícone de nota errada caindo em cima do nome da corda."
    ],
    "known": [
      "Os sons ainda são gerados pelo jogo; a trilha original entra numa versão futura.",
      "Os botões do controle foram testados só no navegador, sem controle físico."
    ]
  },
  {
    "v": "0.3.0",
    "name": "Cordas Bambas",
    "date": "2026-12-14",
    "added": [
      "Modo de cordas, com notas correndo da direita para a esquerda.",
      "Suporte a controle de Xbox e PlayStation, com tela de controles.",
      "Trilhas que mudam conforme as escolhas da fase anterior.",
      "Música própria no menu."
    ],
    "changed": ["Uma nota por vez: nunca duas juntas."],
    "fixed": [],
    "known": ["Cordas grandes demais cobrindo o cenário.", "Duas notas longas podiam aparecer juntas no modo de clicar."]
  },
  {
    "v": "0.2.0",
    "name": "Vida Inteira",
    "date": "2026-12-14",
    "added": ["Cinco fases da vida, escolhas entre elas, instrumentos como pessoas e final narrado com epitáfio e partitura."],
    "changed": [],
    "fixed": [],
    "known": []
  },
  {
    "v": "0.1.0",
    "name": "Primeira Nota",
    "date": "2026-12-14",
    "added": ["Abertura, menu, opções, sobre, apoio e tela de carregamento."],
    "changed": [],
    "fixed": [],
    "known": []
  }
]/*END*/;
