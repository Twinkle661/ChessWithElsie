# ChessWithElsie

An interactive chess board that lives inside an AI chat. You play against Stockfish running in your own browser, and ask the chat assistant about the position whenever you like.

![The board in its three themes: Graphite, Mist and Night](docs/themes.png)

## Why this exists

Chat assistants can draw small interactive widgets inline, but pasting a whole chess board's HTML and JavaScript into the conversation costs a few thousand tokens each time.

ChessWithElsie moves all of that code into one file served from a CDN. The assistant renders a tiny loader once, and the board then runs on its own for the whole game:

```html
<div id="cc"></div>
<script src="https://cdn.jsdelivr.net/gh/Twinkle661/ChessWithElsie@v0.2.0/board.js"></script>
<script>ChessCoach.mount("cc", { pgn: "1. d4 d5 2. c4 e6" })</script>
```

Move rules, the engine and move ratings all run in the browser. The chat only grows when you tap **Review**, and the assistant answers in plain text.

## Features

- **Play against Stockfish 19** (lite NNUE build, WebAssembly, in a Web Worker). Set the level from 0 to 20 with the − / + buttons next to its name.
- **Review button with an optional question.** Type something like "what if I play Ka3?" and tap Review; the board sends the position, the engine's view and your question to the chat.
- **Simple by default.** With *Detailed* off you see only the board, the eval strip and the Review row ([screenshot](docs/board.png)). Turn it on and a panel opens between the board and the Review row (which always stays at the bottom, next to the chat's own input), with:
  - history arrows, a switch-sides button and the theme swatches;
  - the eval with your expected score and the engine's top three lines;
  - the move history, with the rating legend on top and a coloured dot per move.
- **Move ratings** (Best, Good, Inaccuracy, Mistake, Blunder) from the engine's centipawn loss. In the detailed view the last move also gets a badge on the board.
- **Three themes** in a soft neumorphic style: Graphite, Mist and Night. The board picks Night automatically in dark mode.
- **No build step, no server.** One script; dependencies load from jsDelivr.

## How it works

```
assistant renders loader once ──► board.js (jsDelivr) ──► chess.js (rules)
                                         │             └► Stockfish WASM (Web Worker)
                                         ▼
               you play; engine replies, rates moves, updates eval
                                         │
             tap "Review" ──► sendPrompt(summary) ──► assistant replies in text
```

The board cannot call the assistant directly. When you tap Review, it posts a summary into the chat with the host's `sendPrompt()` function. If `sendPrompt` is not available (for example, on a plain web page), the summary is copied to the clipboard instead.

If the host's sandbox blocks Web Workers, the board still works: the chat assistant becomes your opponent and each of your moves is sent to the chat.

## Options

`ChessCoach.mount(target, options)`, where `target` is an element or its id.

| Option | Default | Meaning |
| --- | --- | --- |
| `pgn` | `""` | Moves so far, in PGN or plain SAN (`"1. e4 e5 2. Nf3"`). |
| `side` | `"w"` | Which side the player plays (`"w"` or `"b"`). The board flips for Black. |
| `opponent` | `"engine"` | `"engine"`: Stockfish plays the other side. `"chat"`: the assistant plays, and each move is sent to the chat. |
| `level` | saved or `5` | Stockfish skill level, 0–20. |
| `depth` | `14` | Analysis depth for the eval, engine lines and ratings. |
| `theme` | saved or auto | `"graphite"`, `"mist"` or `"night"`. |
| `detailed` | saved or `false` | Start with the detailed panel open. |
| `playerName` | `"You"` | Name shown for the player. |
| `deps` | jsDelivr URLs | Override `chess`, `engine`, `wasm` and `asm` URLs, e.g. to self-host. |

Theme, level and the detailed switch are remembered in `localStorage` when the browser allows it.

## What the board sends

```text
[ChessWithElsie] The player asks for a review.
Question: If I play Bg5, what about ...Bb4?
Moves: 1. d4 d5 2. c4 e6 3. Nc3 Nf6
Position, White to move: White: Ke1, Qd1, Ra1, Rh1, Bc1, Bf1, Nc3, Ng1, pawns a2 b2 c4 d4 e2 f2 g2 h2 | Black: Ke8, Qd8, Ra8, Rh8, Bc8, Bf8, Nb8, Nf6, pawns a7 b7 c7 d5 e6 f7 g7 h7
FEN: rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4
Player: White | Opponent: Stockfish level 5
Player's last move: 3. Nc3 (Best)
Engine replied: 3… Nf6
Eval: +0.24 (White's view); White's expected score ≈ 52%
Engine line 1: +0.24  4. cxd5 Nxd5 5. e4 Nxc3 6. bxc3 c5
Engine line 2: +0.17  4. Bg5 c5 5. cxd5 cxd4 6. Qxd4 Be7
Engine line 3: +0.13  4. Nf3 c5 5. cxd5 cxd4 6. Nxd4 Nxd5
```

`Question:` appears only when the player typed one. A `Flagged moves:` line lists every inaccuracy, mistake or blunder so far, with the loss and the better move. The expected score is the eval mapped through a logistic curve, not a measured win rate.

## For AI assistants

If you are an assistant rendering this board:

1. **Render the loader once, never the board's code.** Use the snippet above with a pinned tag (`@v0.2.0`), not `@main`.
2. **On a `[ChessWithElsie]` message, answer in text. Do not render the board again.** The board keeps its own state; re-rendering resets it to the loader's moves.
3. **Re-render only when the player asks** (for example, because the widget was unloaded). Use the most recent summary: `pgn` from `Moves:`, `side` and `level` from the `Player:` line.
4. **If the player asks about a specific move or line,** work it out from the piece list and engine lines. Only the current position was analysed, so say so when a claim goes beyond that.
5. **Teach in plain language.** If a move was flagged, say what it allowed and what the better idea was. Don't repeat the eval or the move list back.
6. **With `opponent: "chat"`** (no engine), the message says it is your turn: render the loader again with your reply appended to `pgn`.

## Development

```sh
python3 scripts/build.py   # src/board.template.js + src/pieces.json -> board.js
python3 -m http.server     # then open http://localhost:8000/demo/
```

`board.js` is generated; edit `src/board.template.js`. Bump `VERSION`, rebuild, commit and tag (`git tag v0.x.y`) to publish a new version on jsDelivr.

## Known limitations

- Pawns always promote to a queen.
- Ratings come from centipawn loss at depth 14 (Best ≤ 10, Good ≤ 50, Inaccuracy ≤ 100, Mistake ≤ 250, otherwise Blunder). There is no "brilliant move" detection, and no opening book.
- If the host page's CSP blocks WebAssembly, the board falls back to the much slower asm.js build of Stockfish. If workers are blocked entirely, the reason is shown under the eval.
- The lite engine is strong but not full-strength Stockfish; analysis depth is kept modest so phones stay responsive.

## Credits and licenses

- Code in this repository: [MIT](LICENSE).
- Piece icons: [Font Awesome Free 6](https://fontawesome.com) by Fonticons, Inc., licensed [CC BY 4.0](https://fontawesome.com/license/free). They are the same glyphs Nerd Fonts ships as `nf-fa-chess_*`.
- Loaded at runtime: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause, from jsDelivr) and [Stockfish.js](https://github.com/nmrugg/stockfish.js) (GPL-3.0), a WebAssembly port of [Stockfish](https://stockfishchess.org). The Stockfish builds are vendored, unmodified, in [`engine/`](engine/) under their own GPL-3.0 license, because jsDelivr won't serve the oversized npm package.
- Fonts: Inter, JetBrains Mono and Noto Sans SC via Google Fonts (SIL Open Font License).
