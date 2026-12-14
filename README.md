# Compasso

Um jogo musical em pixel art sobre uma vida inteira. Cada nota é um momento da vida. Cada pessoa é um instrumento.

## Como jogar

- Toque nas notas quando o anel encostar nelas, ou aperte **Espaço** (também Z, X, J, K).
- Notas com anel duplo são longas: segure até o círculo se completar.
- **Esc** pausa.

## Configurar

Edite `js/config.js`:

- `devName`: nome que aparece na abertura
- `stripeUrl`: link de pagamento do Stripe (Payment Link)
- `vakinhaUrl`: link da vakinha

## Estrutura

- `index.html` e `style.css`: telas e visual
- `js/audio.js`: instrumentos e sequenciador (música gerada em tempo real)
- `js/art.js`: pixel art (cenários, personagens, ícones)
- `js/data.js`: músicas, fases, escolhas e epitáfios
- `js/game.js`: motor do jogo
- `build.py`: gera `dist/compasso.html`, um arquivo único com tudo dentro
