# GDG PolyU Typing Test

[![Live demo](https://img.shields.io/badge/Live_demo-gdg--typing--game.vercel.app-000000?logo=vercel&logoColor=white)](https://gdg-typing-game.vercel.app/)
[![CI](https://github.com/AhmadHussain792/gdg-typing-game/actions/workflows/ci.yml/badge.svg)](https://github.com/AhmadHussain792/gdg-typing-game/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

A retro terminal-style typing speed test for the Google Developer Groups on Campus (GDGoC) PolyU booth. Players pick a time limit and a text type, race a 3-second countdown, and get net WPM, gross WPM and accuracy at the end.

**Play it at [gdg-typing-game.vercel.app](https://gdg-typing-game.vercel.app/).** A physical keyboard is needed.

## How it plays

1. **Home**: choose a time limit (30s, 60s or 120s) and a difficulty, then press **Start** or hit **Enter**.
2. **Countdown**: 3, 2, 1.
3. **Typing**: start typing straight away; there's no input box to click. Correct characters turn green, mistakes turn red, and Backspace fixes them. Press **Esc** at any point to quit to the home screen.
4. **Results**: net WPM, gross WPM, accuracy and keystroke counts.

### Difficulties

| Mode | What you type |
|---|---|
| Plain English | A continuous stream of sentences about GDG PolyU |
| Code | One shell command or code snippet at a time; finishing a line loads the next one |

The text bank is shuffled every round, so consecutive players don't get the same text.

### Scoring

- **Gross WPM**: characters left on screen ÷ 5 ÷ minutes.
- **Net WPM**: *correct* characters left on screen ÷ 5 ÷ minutes.
- **Accuracy**: correct keystrokes ÷ total keystrokes, so a mistake still counts against you after you fix it.

WPM is based on the text left after corrections, so typing a character, deleting it and retyping it doesn't raise the score.

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

| Script | Does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |

## Project structure

```
src/
├── App.jsx                  # Screen switching (home → playing → results)
├── components/
│   ├── Home.jsx             # Time and difficulty selection
│   ├── TypingBoard.jsx      # Countdown, live stats and the typing area
│   ├── Results.jsx          # End-of-round stats
│   ├── CreditBadge.jsx      # "Developed by GDGoC: PolyU" corner badge
│   └── GdgBorder.jsx        # Animated Google-colour border wrapper
├── hooks/
│   └── useTypingEngine.js   # Game state: timer, key handling, scoring
├── data/
│   └── textBanks.js         # Text for each difficulty, time options
└── index.css                # Tailwind theme, Google colours, border styles
```

## Customising

- **Text**: add or edit lines in `src/data/textBanks.js`. Key `1` is Plain English and key `2` is Code. More lines means less repetition between rounds.
- **Time limits**: edit `TIME_OPTIONS` in the same file.
- **Colours and font**: the `@theme` block in `src/index.css` defines the Google palette and the VT323 pixel font.
- **Animated border**: wrap any element in `<GdgBorder radius={20}>…</GdgBorder>` to give it the Google-colour border whose colours travel around the edge. Every border moves at the same speed (`SPEED_PX_PER_SECOND` in `GdgBorder.jsx`); add `glow` for a soft coloured halo.

## Deployment and CI

- The live site at [gdg-typing-game.vercel.app](https://gdg-typing-game.vercel.app/) is hosted on Vercel.
- Each push to `main` and each pull request runs `npm run lint` and `npm run build` through GitHub Actions (`.github/workflows/ci.yml`).

## License

[MIT](LICENSE)
