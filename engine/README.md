# Engine files (GPL-3.0)

These are unmodified builds of Stockfish.js 19.0.2 by Nathan Rugg and the Stockfish developers, copied from the
[`stockfish` npm package](https://www.npmjs.com/package/stockfish/v/19.0.2):

- `stockfish-19-lite-single.js` + `stockfish-19-lite-single.wasm`: single-threaded WebAssembly build with the small NNUE net.
- `stockfish-19-asm.js`: plain-JavaScript fallback for pages that block WebAssembly.

They are licensed under the GNU General Public License v3 (see `Copying.txt`), not under this repository's MIT license.
Source code: https://github.com/nmrugg/stockfish.js (tag v19.0.2) and https://github.com/official-stockfish/Stockfish.

They are vendored here because jsDelivr refuses to serve the `stockfish` npm package: version 19.0.2 unpacks to about
205 MB, over jsDelivr's 150 MB package limit, so every file in it returns HTTP 403.
