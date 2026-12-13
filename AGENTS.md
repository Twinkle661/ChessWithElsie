# Notes for AI assistants

- To show the board in a chat, render the small loader from README.md ("For AI assistants") once. Never paste board.js itself into a widget, and answer `[ChessWithElsie]` messages in text without re-rendering.
- `board.js` is generated. Edit `src/board.template.js` (and `src/pieces.json` for icons), then run `python3 scripts/build.py`.
- Releases are git tags (`v0.1.0`, ...). jsDelivr serves `https://cdn.jsdelivr.net/gh/Twinkle661/ChessWithElsie@<tag>/board.js`. Bump `VERSION`, rebuild, commit, tag, push, and update the tag in README.md.
- Keep personal names out of the repo. The board itself names no coach; "ChessWithElsie" is only the project name and the summary's tag.
