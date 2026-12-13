# ChessWithElsie

An interactive chess board that lives inside an AI chat. You play against Stockfish running in your own browser, and an AI coach (Elsie) explains the position whenever you ask.

![The board in its three themes: Graphite, Mist and Night](docs/themes.png)

## Why this exists

Chat assistants can draw small interactive widgets inline, but redrawing a whole chess board every turn means pasting a few thousand tokens of HTML and JavaScript into the conversation each time. A 40-move game burns through context fast.

ChessWithElsie moves all of that code into one file served from a CDN. Each time the assistant shows the board, it only writes a tiny loader (about 60 tokens) with the moves and a short note:

```html
<div id="cc"></div>
<script src="https://cdn.jsdelivr.net/gh/Twinkle661/ChessWithElsie@v0.1.4/board.js"></script>
<script>ChessCoach.mount("cc", { pgn: "1. d4 d5 2. c4 e6", note: "Queen's Gambit Declined..." })</script>
```

Everything else happens in the browser: move rules, the engine, move ratings. The chat only grows when you actually ask for a comment.

## Features

- **Play against Stockfish 19** (lite NNUE build, WebAssembly, in a Web Worker). Set the level from 0 to 20 with the − / + buttons next to its name.
- **Live evaluation bar**, with the top two engine lines shown in standard notation.
- **Move review**: every move is rated (Best, Good, Book, Inaccuracy, Mistake, Blunder) from the engine's centipawn loss, with a badge on the board and dots in the move list. Can be switched off.
- **Opening names** with ECO codes for about 30 common openings.
- **Coach note**: a card for the AI to write in. CJK text works.
- **Two coaching modes**: the note updates only when you tap *Ask Elsie*, or after every move with *Auto* on.
- **History browsing** with the arrow buttons or by tapping a move.
- **Three themes** in a soft neumorphic style: Graphite (mid-key, long tonal range), Mist (high-key, low saturation) and Night (low-key with brass). The board picks Night automatically in dark mode.
- **No build step, no server.** One ~40 KB script; dependencies load from jsDelivr.

## How it works

```
assistant writes loader ──► board.js (jsDelivr) ──► chess.js (rules)
                                    │             └► Stockfish WASM (Web Worker)
                                    ▼
          you play; engine replies, rates moves, updates eval
                                    │
           tap "Ask Elsie" ──► sendPrompt(summary) ──► assistant
                                    ▲                       │
                                    └── new loader with ◄───┘
                                        updated PGN + note
```

The board cannot call the assistant directly. When you ask for help, it posts a compact summary into the chat with the host's `sendPrompt()` function. The assistant reads it, writes its comment, and renders the board again with the same moves plus the new note. If `sendPrompt` is not available (for example, on a plain web page), the summary is copied to the clipboard so you can paste it into any chat.

If the host's sandbox blocks Web Workers, the board still works: the coach becomes your opponent and every move is sent to the chat.

## Options

`ChessCoach.mount(target, options)`, where `target` is an element or its id.

| Option | Default | Meaning |
| --- | --- | --- |
| `pgn` | `""` | Moves so far, in PGN or plain SAN (`"1. e4 e5 2. Nf3"`). |
| `note` | `""` | The coach's comment for this position. Plain text; newlines are kept. |
| `side` | `"w"` | Which side the player plays (`"w"` or `"b"`). The board flips for Black. |
| `opponent` | `"engine"` | `"engine"`: Stockfish plays the other side. `"elsie"`: the assistant plays, and each move is sent to the chat. |
| `level` | saved or `5` | Stockfish skill level, 0–20. The player can change it on the board. |
| `depth` | `14` | Analysis depth for the eval bar, engine lines and ratings. |
| `theme` | saved or auto | `"graphite"`, `"mist"` or `"night"`. |
| `review` | `true` | Show move ratings. |
| `autoCoach` | `false` | Send a summary to the chat after every engine reply. |
| `coachName` | `"Elsie"` | Name shown on the note and the ask button. |
| `playerName` | `"You"` | Name shown for the player. |
| `deps` | jsDelivr URLs | Override `chess`, `engine`, `wasm` and `asm` URLs, e.g. to self-host. |

Theme, level, review and auto-coach choices are remembered in `localStorage` when the browser allows it.

## What the board sends

```text
[ChessWithElsie] The player asks for a comment.
Moves: 1. d4 d5 2. c4 e6 3. Nc3 Nf6
FEN: rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4
Player: White | Opponent: Stockfish level 5
Player's last move: Nc3 (Best)
Engine replied: Nf6
Engine eval: +0.26 (White's view), best line: 4. cxd5 exd5 5. Bg5 Be7 6. e3 h6
Opening: Queen's Gambit Declined (D30)
Settings: {"side":"w","opponent":"engine","level":5,"theme":"graphite","review":true,"autoCoach":false}
```

The first line says why it was sent: the player asked, auto-coach fired, or (with `opponent: "elsie"`) it is the coach's turn to move.

## For AI assistants

If you are an assistant rendering this board:

1. **Render the loader, never the board's code.** Use the snippet above with a pinned tag (`@v0.1.4`), not `@main`, so cached copies stay consistent.
2. **On each `[ChessWithElsie]` message**, render the loader again with:
   - `pgn` set to the `Moves:` line. If you are the opponent, append your reply move.
   - `note` set to your comment. Keep it short (two to four sentences). Explain the idea behind the moves, not just the moves.
   - every key from `Settings:` passed back unchanged, so the player's choices survive the re-render.
3. **Use the engine data, but teach in plain language.** Check your own analysis against the eval and best line. If the player's move was rated a mistake, say what it allowed and what the better idea was.
4. **Don't restate what the board already shows** (the move list, the eval, the opening name) in your chat reply.

## Development

```sh
python3 scripts/build.py   # src/board.template.js + src/pieces.json -> board.js
python3 -m http.server     # then open http://localhost:8000/demo/
```

`board.js` is generated; edit `src/board.template.js`. Bump `VERSION`, rebuild, commit and tag (`git tag v0.x.y`) to publish a new version on jsDelivr.

## Known limitations

- Pawns always promote to a queen.
- Ratings come from centipawn loss at depth 14 (Best ≤ 10, Good ≤ 50, Inaccuracy ≤ 100, Mistake ≤ 250, otherwise Blunder). There is no "brilliant move" detection.
- The opening list is small and matched by move order only, not by transposition.
- If the host page's CSP blocks WebAssembly, the board falls back to the much slower asm.js build of Stockfish. If workers are blocked entirely, the reason is shown under the eval.
- The lite engine is strong but not full-strength Stockfish; analysis depth is kept modest so phones stay responsive.

## Credits and licenses

- Code in this repository: [MIT](LICENSE).
- Piece icons: [Font Awesome Free 6](https://fontawesome.com) by Fonticons, Inc., licensed [CC BY 4.0](https://fontawesome.com/license/free). They are the same glyphs Nerd Fonts ships as `nf-fa-chess_*`.
- Loaded at runtime: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause, from jsDelivr) and [Stockfish.js](https://github.com/nmrugg/stockfish.js) (GPL-3.0), a WebAssembly port of [Stockfish](https://stockfishchess.org). The Stockfish builds are vendored, unmodified, in [`engine/`](engine/) under their own GPL-3.0 license, because jsDelivr won't serve the oversized npm package.
- Fonts: Inter, JetBrains Mono and Noto Sans SC via Google Fonts (SIL Open Font License).
