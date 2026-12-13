/*!
 * ChessWithElsie board v0.1.4
 * An in-chat chess board with a local Stockfish engine and an AI coach hook.
 * Code: MIT. Piece icons: Font Awesome Free 6 (CC BY 4.0, https://fontawesome.com/license/free).
 * Loads at runtime (not bundled): chess.js (BSD-2-Clause), Stockfish.js (GPL-3.0).
 */
(function () {
  "use strict";
  if (window.ChessCoach && window.ChessCoach.version) return;

  var VERSION = "0.1.4";
  var DEPS = {
    chess: "https://cdn.jsdelivr.net/npm/chess.js@0.10.3/chess.js",
    // The stockfish npm package is over jsDelivr's 150 MB limit (HTTP 403), so the builds are vendored in engine/,
    // pinned to the commit that added them.
    engine: "https://cdn.jsdelivr.net/gh/Twinkle661/ChessWithElsie@e4de04f47ffc545d48318b65d6406f7924369ab4/engine/stockfish-19-lite-single.js",
    wasm: "https://cdn.jsdelivr.net/gh/Twinkle661/ChessWithElsie@e4de04f47ffc545d48318b65d6406f7924369ab4/engine/stockfish-19-lite-single.wasm",
    asm: "https://cdn.jsdelivr.net/gh/Twinkle661/ChessWithElsie@e4de04f47ffc545d48318b65d6406f7924369ab4/engine/stockfish-19-asm.js"
  };
  var FONTS = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=JetBrains+Mono:wght@400;500&family=Noto+Sans+SC:wght@400;500&display=swap";

  var PIECES = {"k":{"vb":"0 0 448 512","d":"M224 0c17.7 0 32 14.3 32 32l0 16 16 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-16 0 0 48 152 0c22.1 0 40 17.9 40 40c0 5.3-1 10.5-3.1 15.4L368 400 80 400 3.1 215.4C1 210.5 0 205.3 0 200c0-22.1 17.9-40 40-40l152 0 0-48-16 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l16 0 0-16c0-17.7 14.3-32 32-32zM38.6 473.4L80 432l288 0 41.4 41.4c4.2 4.2 6.6 10 6.6 16c0 12.5-10.1 22.6-22.6 22.6L54.6 512C42.1 512 32 501.9 32 489.4c0-6 2.4-11.8 6.6-16z"},"q":{"vb":"0 0 512 512","d":"M256 0a56 56 0 1 1 0 112A56 56 0 1 1 256 0zM134.1 143.8c3.3-13 15-23.8 30.2-23.8c12.3 0 22.6 7.2 27.7 17c12 23.2 36.2 39 64 39s52-15.8 64-39c5.1-9.8 15.4-17 27.7-17c15.3 0 27 10.8 30.2 23.8c7 27.8 32.2 48.3 62.1 48.3c10.8 0 21-2.7 29.8-7.4c8.4-4.4 18.9-4.5 27.6 .9c13 8 17.1 25 9.2 38L399.7 400 384 400l-40.4 0-175.1 0L128 400l-15.7 0L5.4 223.6c-7.9-13-3.8-30 9.2-38c8.7-5.3 19.2-5.3 27.6-.9c8.9 4.7 19 7.4 29.8 7.4c29.9 0 55.1-20.5 62.1-48.3zM256 224s0 0 0 0s0 0 0 0s0 0 0 0zM112 432l288 0 41.4 41.4c4.2 4.2 6.6 10 6.6 16c0 12.5-10.1 22.6-22.6 22.6L86.6 512C74.1 512 64 501.9 64 489.4c0-6 2.4-11.8 6.6-16L112 432z"},"r":{"vb":"0 0 448 512","d":"M32 192L32 48c0-8.8 7.2-16 16-16l64 0c8.8 0 16 7.2 16 16l0 40c0 4.4 3.6 8 8 8l32 0c4.4 0 8-3.6 8-8l0-40c0-8.8 7.2-16 16-16l64 0c8.8 0 16 7.2 16 16l0 40c0 4.4 3.6 8 8 8l32 0c4.4 0 8-3.6 8-8l0-40c0-8.8 7.2-16 16-16l64 0c8.8 0 16 7.2 16 16l0 144c0 10.1-4.7 19.6-12.8 25.6L352 256l16 144L80 400 96 256 44.8 217.6C36.7 211.6 32 202.1 32 192zm176 96l32 0c8.8 0 16-7.2 16-16l0-48c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 48c0 8.8 7.2 16 16 16zM22.6 473.4L64 432l320 0 41.4 41.4c4.2 4.2 6.6 10 6.6 16c0 12.5-10.1 22.6-22.6 22.6L38.6 512C26.1 512 16 501.9 16 489.4c0-6 2.4-11.8 6.6-16z"},"b":{"vb":"0 0 320 512","d":"M128 0C110.3 0 96 14.3 96 32c0 16.1 11.9 29.4 27.4 31.7C78.4 106.8 8 190 8 288c0 47.4 30.8 72.3 56 84.7L64 400l192 0 0-27.3c25.2-12.5 56-37.4 56-84.7c0-37.3-10.2-72.4-25.3-104.1l-99.4 99.4c-6.2 6.2-16.4 6.2-22.6 0s-6.2-16.4 0-22.6L270.8 154.6c-23.2-38.1-51.8-69.5-74.2-90.9C212.1 61.4 224 48.1 224 32c0-17.7-14.3-32-32-32L128 0zM48 432L6.6 473.4c-4.2 4.2-6.6 10-6.6 16C0 501.9 10.1 512 22.6 512l274.7 0c12.5 0 22.6-10.1 22.6-22.6c0-6-2.4-11.8-6.6-16L272 432 48 432z"},"n":{"vb":"0 0 448 512","d":"M96 48L82.7 61.3C70.7 73.3 64 89.5 64 106.5l0 132.4c0 10.7 5.3 20.7 14.2 26.6l10.6 7c14.3 9.6 32.7 10.7 48.1 3l3.2-1.6c2.6-1.3 5-2.8 7.3-4.5l49.4-37c6.6-5 15.7-5 22.3 0c10.2 7.7 9.9 23.1-.7 30.3L90.4 350C73.9 361.3 64 380 64 400l320 0 28.9-159c2.1-11.3 3.1-22.8 3.1-34.3l0-14.7C416 86 330 0 224 0L83.8 0C72.9 0 64 8.9 64 19.8c0 7.5 4.2 14.3 10.9 17.7L96 48zm24 68a20 20 0 1 1 40 0 20 20 0 1 1 -40 0zM22.6 473.4c-4.2 4.2-6.6 10-6.6 16C16 501.9 26.1 512 38.6 512l370.7 0c12.5 0 22.6-10.1 22.6-22.6c0-6-2.4-11.8-6.6-16L384 432 64 432 22.6 473.4z"},"p":{"vb":"0 0 320 512","d":"M215.5 224c29.2-18.4 48.5-50.9 48.5-88c0-57.4-46.6-104-104-104S56 78.6 56 136c0 37.1 19.4 69.6 48.5 88L96 224c-17.7 0-32 14.3-32 32c0 16.5 12.5 30 28.5 31.8L80 400l160 0L227.5 287.8c16-1.8 28.5-15.3 28.5-31.8c0-17.7-14.3-32-32-32l-8.5 0zM22.6 473.4c-4.2 4.2-6.6 10-6.6 16C16 501.9 26.1 512 38.6 512l242.7 0c12.5 0 22.6-10.1 22.6-22.6c0-6-2.4-11.8-6.6-16L256 432 64 432 22.6 473.4z"}};

  var THEMES = {
    graphite: { label: "Graphite", bg: "#C9CCCF", l: "#E9ECEF", d: "#A3A6A9", text: "#15181B", sub: "#454A50", accent: "#2A2E33", onAccent: "#F2F2EF", accentText: "#7A5520", lt: "#E6E4DE", dk: "#727880", hlL: "#E9D9A6", hlD: "#A8945C", coordL: "#5A5F66", coordD: "#E6E4DE", swatch: "#727880", shadow: "drop-shadow(0 4px 3px rgba(0,0,0,.28)) drop-shadow(0 1px 1px rgba(0,0,0,.18))" },
    mist: { label: "Mist", bg: "#E7E5E1", l: "#FFFFFF", d: "#C3C0BB", text: "#33332F", sub: "#625F5A", accent: "#6F7D71", onAccent: "#FFFFFF", accentText: "#4F6152", lt: "#F4F1EC", dk: "#B5AEA2", hlL: "#E8E2BE", hlD: "#C7BE8E", coordL: "#7A7468", coordD: "#F4F1EC", swatch: "#B5AEA2", shadow: "drop-shadow(0 4px 3px rgba(0,0,0,.24)) drop-shadow(0 1px 1px rgba(0,0,0,.16))" },
    night: { label: "Night", bg: "#25282C", l: "#30343A", d: "#191B1E", text: "#ECEDEE", sub: "#A5AAB0", accent: "#D4A65A", onAccent: "#1E1A12", accentText: "#E0B66E", lt: "#9AA0A6", dk: "#585F67", hlL: "#C9B57A", hlD: "#8F7D45", coordL: "#3A3F45", coordD: "#D2D6DA", swatch: "#D4A65A", shadow: "drop-shadow(0 4px 3px rgba(0,0,0,.55)) drop-shadow(0 1px 1px rgba(0,0,0,.4))" }
  };

  var CLASSES = {
    book: { label: "Book", color: "#A07850", icon: "B" },
    best: { label: "Best", color: "#5B9E4D", icon: "★" },
    good: { label: "Good", color: "#8FB36F", icon: "✓" },
    inaccuracy: { label: "Inaccuracy", color: "#D9AE3A", icon: "?!" },
    mistake: { label: "Mistake", color: "#E2833A", icon: "?" },
    blunder: { label: "Blunder", color: "#D24C48", icon: "??" }
  };
  var LEGEND = ["best", "good", "book", "inaccuracy", "mistake", "blunder"];

  var OPENINGS = [
    ["e4", "King's Pawn Opening", "B00"], ["e4 e5", "Open Game", "C20"], ["e4 e5 Nf3 Nc6 Bb5", "Ruy Lopez", "C60"],
    ["e4 e5 Nf3 Nc6 Bc4", "Italian Game", "C50"], ["e4 e5 Nf3 Nc6 Bc4 Nf6", "Two Knights Defense", "C55"],
    ["e4 e5 Nf3 Nc6 d4", "Scotch Game", "C44"], ["e4 e5 Nf3 Nf6", "Petrov's Defense", "C42"], ["e4 e5 f4", "King's Gambit", "C30"],
    ["e4 e5 Nc3", "Vienna Game", "C25"], ["e4 c5", "Sicilian Defense", "B20"],
    ["e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", "Sicilian Defense, Najdorf", "B90"], ["e4 e6", "French Defense", "C00"],
    ["e4 c6", "Caro-Kann Defense", "B10"], ["e4 d5", "Scandinavian Defense", "B01"], ["e4 d6", "Pirc Defense", "B07"],
    ["e4 Nf6", "Alekhine's Defense", "B02"], ["e4 g6", "Modern Defense", "B06"], ["d4", "Queen's Pawn Opening", "A40"],
    ["d4 d5", "Queen's Pawn Game", "D00"], ["d4 d5 Bf4", "London System", "D00"], ["d4 d5 c4", "Queen's Gambit", "D06"],
    ["d4 d5 c4 e6", "Queen's Gambit Declined", "D30"], ["d4 d5 c4 dxc4", "Queen's Gambit Accepted", "D20"],
    ["d4 d5 c4 c6", "Slav Defense", "D10"], ["d4 Nf6", "Indian Defense", "A45"], ["d4 Nf6 c4 g6", "King's Indian Defense", "E60"],
    ["d4 Nf6 c4 e6 Nc3 Bb4", "Nimzo-Indian Defense", "E20"], ["d4 Nf6 c4 e6 Nf3 b6", "Queen's Indian Defense", "E12"],
    ["d4 f5", "Dutch Defense", "A80"], ["c4", "English Opening", "A10"], ["Nf3", "Réti Opening", "A04"]
  ];

  var CSS = [
    ".cc{--r:18px;box-sizing:border-box;width:100%;max-width:400px;margin:0 auto;padding:20px;border-radius:24px;background:var(--bg);color:var(--text);font-family:Inter,'Noto Sans SC','PingFang SC',system-ui,sans-serif;font-size:14px;line-height:1.5;display:flex;flex-direction:column;gap:16px;-webkit-font-smoothing:antialiased}",
    ".cc *{box-sizing:border-box}",
    ".cc .cc-b{box-sizing:border-box;font:inherit;color:inherit;cursor:pointer;border:none;padding:0;margin:0;user-select:none;-webkit-tap-highlight-color:transparent}",
    ".cc .cc-b:focus-visible{outline:2px solid var(--accent);outline-offset:2px}",
    ".cc-raised{background:var(--bg);box-shadow:8px 8px 16px var(--d),-8px -8px 16px var(--l)}",
    ".cc-raised-sm{background:var(--bg);box-shadow:4px 4px 8px var(--d),-4px -4px 8px var(--l)}",
    ".cc-inset{background:var(--bg);box-shadow:inset 4px 4px 8px var(--d),inset -4px -4px 8px var(--l)}",
    ".cc-row{display:flex;justify-content:space-between;align-items:center;gap:8px}",
    ".cc-who{display:flex;align-items:center;gap:10px;min-width:0}",
    ".cc-av{flex:none;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:500}",
    ".cc-name{font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cc-name span{color:var(--sub);font-weight:400}",
    ".cc-pals{display:flex;gap:10px}",
    ".cc-pal{width:28px;height:28px;border-radius:50%;padding:5px!important;box-shadow:2px 2px 4px var(--d),-2px -2px 4px var(--l)}",
    ".cc-pal[aria-pressed=true]{box-shadow:inset 2px 2px 4px var(--d),inset -2px -2px 4px var(--l)}",
    ".cc-pal i{display:block;width:18px;height:18px;border-radius:50%}",
    ".cc-tray{padding:10px;border-radius:var(--r);display:flex;gap:10px;align-items:stretch}",
    ".cc-slot{flex:none;width:20px;padding:3px;border-radius:10px;box-shadow:inset 3px 3px 6px var(--d),inset -3px -3px 6px var(--l)}",
    ".cc-strip{position:relative;width:14px;height:100%;border-radius:7px;overflow:hidden;display:flex;flex-direction:column;box-shadow:inset 0 3px 4px rgba(0,0,0,.5),inset 0 -2px 3px rgba(0,0,0,.25),inset 2px 0 2px rgba(255,255,255,.35)}",
    ".cc-strip b{display:block;transition:flex-grow .4s ease}.cc-strip .cc-sep{height:2px;flex:none;background:var(--accent)}",
    ".cc-board{flex:1;min-width:0;aspect-ratio:1/1;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));border-radius:10px;overflow:hidden}",
    ".cc-sq{position:relative;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;background:var(--dk)}",
    ".cc-sq.l{background:var(--lt)}.cc-sq.hl{background:var(--hlD)}.cc-sq.l.hl{background:var(--hlL)}",
    ".cc-sq.sel{box-shadow:inset 0 0 0 3px var(--accent)}",
    ".cc-sq.dot::after{content:'';position:absolute;width:26%;height:26%;border-radius:50%;background:rgba(0,0,0,.22)}",
    ".cc-sq.cap::after{content:'';position:absolute;inset:4px;border-radius:50%;border:3px solid rgba(0,0,0,.22)}",
    ".cc-sq .cc-pc{display:block;width:66%;height:66%;max-width:none;margin:0;transform:translateY(-2px);filter:var(--pshadow);pointer-events:none;user-select:none}",
    ".cc-co{position:absolute;font-size:10px;line-height:1;pointer-events:none;color:var(--coordD)}.cc-sq.l .cc-co{color:var(--coordL)}",
    ".cc-co.r{top:3px;left:3px}.cc-co.f{bottom:2px;right:3px}",
    ".cc-badge{position:absolute;top:-1px;right:-1px;min-width:16px;height:16px;padding:0 3px;border-radius:8px;color:#fff;font-size:9px;font-weight:500;display:flex;align-items:center;justify-content:center;z-index:1}",
    ".cc-switch{display:flex;align-items:center;gap:8px;color:var(--sub);font-size:12px;min-height:44px}",
    ".cc-track{position:relative;width:40px;height:22px;border-radius:11px;box-shadow:inset 2px 2px 4px var(--d),inset -2px -2px 4px var(--l)}",
    ".cc-knob{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:var(--bg);box-shadow:2px 2px 4px var(--d),-2px -2px 4px var(--l);transition:left .2s ease}",
    ".cc-switch[aria-pressed=true] .cc-knob{left:21px;background:var(--accent)}",
    ".cc-moves{display:flex;flex-wrap:wrap;gap:4px 8px;padding:10px 12px;border-radius:12px;font-family:'JetBrains Mono',monospace;font-size:13px;min-height:42px}",
    ".cc-mv{display:inline-flex;align-items:center;gap:5px;padding:2px 6px!important;border-radius:6px}",
    ".cc-mv.cur{color:var(--accentText);font-weight:500}.cc-mv i{width:6px;height:6px;border-radius:50%}",
    ".cc-card{padding:12px 14px;border-radius:14px;display:flex;flex-direction:column;gap:8px}",
    ".cc-pill{padding:2px 8px;border-radius:999px;color:#fff;font-size:12px;font-weight:500}",
    ".cc-sub{color:var(--sub);font-size:12px}.cc-tiny{color:var(--sub);font-size:11px}",
    ".cc-legend{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:11px;color:var(--sub)}.cc-legend span{display:inline-flex;align-items:center;gap:4px}.cc-legend i{width:8px;height:8px;border-radius:50%}",
    ".cc-mono{font-family:'JetBrains Mono',monospace;font-size:13px}",
    ".cc-line{display:flex;gap:10px}.cc-line b{color:var(--accentText);font-weight:500;flex:none}",
    ".cc-h{font-weight:500}.cc-acc{color:var(--accentText);font-size:12px;font-weight:500}",
    ".cc-note{font-size:14px;line-height:1.7;white-space:pre-wrap}",
    ".cc-btn{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center}",
    ".cc-btn.is-off{opacity:.45;cursor:default}",
    ".cc-ask{display:inline-flex;align-items:center;justify-content:center;height:44px;padding:0 22px!important;border-radius:22px;background:var(--accent)!important;color:var(--onAccent)!important;font-weight:500;box-shadow:4px 4px 8px var(--d),-4px -4px 8px var(--l)}",
    ".cc-ask.is-off{opacity:.6;cursor:default}",
    ".cc-err{color:#D24C48;font-size:12px}",
    ".cc-step{flex:none;display:flex;align-items:center;gap:2px;padding:3px;border-radius:18px;box-shadow:inset 2px 2px 4px var(--d),inset -2px -2px 4px var(--l)}",
    ".cc-step .cc-b{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;line-height:1}",
    ".cc-step .cc-b.is-off{opacity:.4;cursor:default}",
    ".cc-step output{min-width:40px;text-align:center;font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--sub)}"
  ].join("\n");

  // ---------- small helpers ----------
  var loaded = {};
  function loadScript(url) {
    if (!loaded[url]) {
      loaded[url] = new Promise(function (res, rej) {
        var s = document.createElement("script");
        s.src = url; s.async = true;
        s.onload = function () { res(); };
        s.onerror = function () { rej(new Error("Failed to load " + url)); };
        document.head.appendChild(s);
      });
    }
    return loaded[url];
  }
  function once(id, make) {
    if (document.getElementById(id)) return;
    var n = make(); n.id = id; document.head.appendChild(n);
  }
  // Chat hosts restyle <button> (padding, borders, transparent backgrounds), which squeezed the squares.
  // So every "button" is a div with role=button, keyboard support and a .disabled property.
  function fakeButton() {
    var n = document.createElement("div"), off = false;
    n.setAttribute("role", "button"); n.setAttribute("tabindex", "0"); n.classList.add("cc-b");
    Object.defineProperty(n, "disabled", {
      get: function () { return off; },
      set: function (v) { off = !!v; n.classList.toggle("is-off", off); n.setAttribute("aria-disabled", off ? "true" : "false"); n.setAttribute("tabindex", off ? "-1" : "0"); }
    });
    n.addEventListener("click", function (e) { if (off) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    n.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!off) n.click(); }
    });
    return n;
  }
  function h(tag, attrs, kids) {
    var n = tag === "button" ? fakeButton() : document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") n.className = (tag === "button" ? "cc-b " : "") + v;
      else if (k === "text") n.textContent = v;
      else if (k === "style") n.style.cssText = v;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  var SVGNS = "http://www.w3.org/2000/svg";
  function icon(path) {
    var s = document.createElementNS(SVGNS, "svg");
    s.setAttribute("width", "18"); s.setAttribute("height", "18"); s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
    ["width", "height", "min-width", "min-height"].forEach(function (k) { s.style.setProperty(k, "18px", "important"); });
    s.style.setProperty("max-width", "none", "important");
    var p = document.createElementNS(SVGNS, "path"); p.setAttribute("d", path); s.appendChild(p);
    p.style.setProperty("fill", "none", "important"); p.style.setProperty("stroke", "currentColor", "important");
    return s;
  }
  // Pieces are <img> data URIs, so host-page CSS rules for svg/path cannot resize or recolour them.
  var pieceCache = {};
  function pieceSvg(type, color) {
    var key = type + color;
    if (!pieceCache[key]) {
      var def = PIECES[type];
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + def.vb + '"><path fill="' +
        (color === "w" ? "#FBFAF6" : "#1B1D20") + '" d="' + def.d + '"/></svg>';
      pieceCache[key] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }
    var img = document.createElement("img");
    img.className = "cc-pc"; img.src = pieceCache[key]; img.alt = ""; img.draggable = false;
    img.setAttribute("aria-hidden", "true");
    img.style.cssText = "width:66%;height:66%;max-width:none;display:block";
    return img;
  }
  function store(key, val) {
    try {
      if (val === undefined) return window.localStorage.getItem("chesswithelsie." + key);
      window.localStorage.setItem("chesswithelsie." + key, val);
    } catch (e) { return null; }
  }
  function fmtEval(e) {
    if (!e) return "…";
    if (e.winner) return e.winner === "w" ? "1-0" : "0-1";
    if (e.mate != null) return (e.mate > 0 ? "#" : "#-") + Math.abs(e.mate);
    var v = (e.cp / 100);
    return (v > 0 ? "+" : "") + v.toFixed(2);
  }
  function cpOf(e) {
    if (!e) return 0;
    if (e.mate != null) return e.mate > 0 ? 3000 - e.mate : -3000 - e.mate;
    return Math.max(-1500, Math.min(1500, e.cp));
  }
  function whiteShare(e) {
    if (!e) return 50;
    if (e.mate != null) return e.mate > 0 ? 100 : 0;
    return 50 + 50 * (2 / (1 + Math.exp(-0.004 * e.cp)) - 1);
  }

  // ---------- engine ----------
  // Sandboxed chat iframes differ in which worker URLs they accept, so try blob: first, then data:.
  // "inline": the page fetches the engine (and wasm) itself and hands the worker blob: URLs, so the
  // worker never makes a network request of its own (some hosts give workers no network access).
  function fetchOk(url, kind) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return kind === "text" ? r.text() : r.arrayBuffer();
    });
  }
  function makeWorker(jsUrl, wasmUrl, how) {
    if (how === "inline") {
      return Promise.all([fetchOk(jsUrl, "text"), wasmUrl ? fetchOk(wasmUrl, "bin") : null]).then(function (r) {
        var hash = r[1] ? "#" + encodeURIComponent(URL.createObjectURL(new Blob([r[1]], { type: "application/wasm" }))) : "";
        return new Worker(URL.createObjectURL(new Blob([r[0]], { type: "application/javascript" })) + hash);
      });
    }
    var code = "importScripts(" + JSON.stringify(jsUrl) + ");";
    var hash = wasmUrl ? "#" + encodeURIComponent(wasmUrl) : "";
    if (how === "blob") return Promise.resolve(new Worker(URL.createObjectURL(new Blob([code], { type: "application/javascript" })) + hash));
    return Promise.resolve(new Worker("data:application/javascript;charset=utf-8," + encodeURIComponent(code) + hash));
  }
  // Workers made from blob:/data: URLs inherit the page's CSP, so a page-level check tells us whether WebAssembly can run.
  function wasmAllowed() {
    try { new WebAssembly.Module(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0])); return true; } catch (e) { return false; }
  }
  function Engine(jsUrl, wasmUrl, how, timeout) {
    var self = this;
    this.queue = Promise.resolve();
    this.listeners = [];
    var made;
    try { made = makeWorker(jsUrl, wasmUrl, how); } catch (e) { made = Promise.reject(e); }
    this.ready = made.then(function (w) { return new Promise(function (res, rej) {
      self.w = w;
      var fail = function (msg) { clearTimeout(t); try { w.terminate(); } catch (e) {} rej(new Error(msg)); };
      var t = setTimeout(function () { fail("timed out"); }, timeout || 20000);
      w.onerror = function (ev) { if (ev && ev.preventDefault) ev.preventDefault(); fail((ev && ev.message) || "worker error"); };
      w.onmessage = function (ev) {
        var line = typeof ev.data === "string" ? ev.data : "";
        if (line === "uciok") { w.postMessage("isready"); }
        if (line === "readyok") { clearTimeout(t); res(); }
        self.listeners.slice().forEach(function (f) { f(line); });
      };
      w.postMessage("uci");
    }); });
  }
  Engine.prototype.cmd = function (s) { this.w.postMessage(s); };
  // Run one search; resolves with {lines:[{cp|mate,pv}], best, depth}. Scores are from White's view.
  Engine.prototype.search = function (fen, opt) {
    var self = this;
    var job = function () {
      return self.ready.then(function () {
        return new Promise(function (res) {
          var lines = [], depth = 0, white = fen.split(" ")[1] === "w";
          var f = function (line) {
            if (line.indexOf("info") === 0 && line.indexOf(" pv ") > 0) {
              var m = /multipv (\d+)/.exec(line), k = m ? +m[1] - 1 : 0;
              var d = /depth (\d+)/.exec(line); if (d) depth = Math.max(depth, +d[1]);
              var sc = /score (cp|mate) (-?\d+)/.exec(line); if (!sc) return;
              var v = +sc[2]; if (!white) v = -v;
              var e = sc[1] === "cp" ? { cp: v } : { mate: v };
              e.pv = line.split(" pv ")[1].trim().split(" ");
              lines[k] = e;
            } else if (line.indexOf("bestmove") === 0) {
              self.listeners.splice(self.listeners.indexOf(f), 1);
              res({ lines: lines.filter(Boolean), best: line.split(" ")[1], depth: depth });
            }
          };
          self.listeners.push(f);
          self.cmd("setoption name Skill Level value " + (opt.skill == null ? 20 : opt.skill));
          self.cmd("setoption name MultiPV value " + (opt.multipv || 1));
          self.cmd("position fen " + fen);
          self.cmd(opt.movetime ? "go movetime " + opt.movetime : "go depth " + (opt.depth || 12));
        });
      });
    };
    var p = this.queue.then(job, job);
    this.queue = p.catch(function () {});
    return p;
  };

  // ---------- coach widget ----------
  var uid = 0;
  function Coach(root, opts) {
    this.root = root;
    this.o = {
      pgn: opts.pgn || "",
      note: opts.note || "",
      side: opts.side === "b" ? "b" : "w",
      opponent: opts.opponent === "elsie" ? "elsie" : "engine",
      level: Math.max(0, Math.min(20, opts.level != null ? +opts.level : (store("level") ? +store("level") : 5))),
      depth: opts.depth || 14,
      coachName: opts.coachName || "Elsie",
      playerName: opts.playerName || "You",
      deps: Object.assign({}, DEPS, opts.deps || {})
    };
    var dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    this.theme = THEMES[opts.theme] ? opts.theme : (THEMES[store("theme")] ? store("theme") : (dark ? "night" : "graphite"));
    this.review = opts.review != null ? !!opts.review : store("review") !== "off";
    this.auto = opts.autoCoach != null ? !!opts.autoCoach : store("auto") === "on";
    this.id = "cc" + (++uid);
    this.evals = [];      // evals[k] = analysis of position after k plies
    this.classes = [];    // classes[k] = class of ply k (1-based)
    this.view = null;     // null = live, else ply index being viewed
    this.sel = null;
    this.waiting = false; // waiting for Elsie (opponent=elsie) or engine move
    this.engineState = "loading";
    this.start();
  }

  Coach.prototype.start = function () {
    var me = this;
    once("cc-style", function () { return h("style", { text: CSS }); });
    once("cc-fonts", function () { return h("link", { rel: "stylesheet", href: FONTS }); });
    this.root.textContent = "";
    this.root.appendChild(h("div", { class: "cc-sub", text: "Setting up the board…" }));
    loadScript(this.o.deps.chess).then(function () {
      me.game = new window.Chess();
      if (me.o.pgn && !me.game.load_pgn(me.o.pgn)) me.error = "Could not read the moves; starting a new game.";
      me.moves = me.game.history({ verbose: true });
      me.build();
      me.render();
      me.bootEngine();
    }, function (e) {
      me.root.textContent = "";
      me.root.appendChild(h("div", { class: "cc-err", text: "Could not load the chess rules library (" + e.message + ")." }));
    });
  };

  // Try the WebAssembly build, then the plain-JS (asm.js) build for hosts whose CSP blocks WebAssembly.
  Coach.prototype.bootEngine = function () {
    var me = this, d = this.o.deps, errs = [];
    var plans = [
      { name: "wasm", js: d.engine, wasm: d.wasm, how: "inline", t: 30000 },
      { name: "asm", js: d.asm, wasm: "", how: "inline", t: 60000 },
      { name: "wasm", js: d.engine, wasm: d.wasm, how: "blob", t: 15000 },
      { name: "wasm", js: d.engine, wasm: d.wasm, how: "data", t: 15000 },
      { name: "asm", js: d.asm, wasm: "", how: "blob", t: 40000 },
      { name: "asm", js: d.asm, wasm: "", how: "data", t: 40000 }
    ].filter(function (p) { return p.js && (p.name !== "wasm" || wasmAllowed()); });
    if (!wasmAllowed()) errs.push("WebAssembly blocked by this page");
    var next = function (i) {
      if (i >= plans.length) {
        me.engineState = "off"; me.engineErr = errs.join("; ");
        if (me.o.opponent === "engine") me.o.opponent = "elsie";
        me.render(); return;
      }
      var p = plans[i], eng;
      try { eng = new Engine(p.js, p.wasm, p.how, p.t); }
      catch (e) { errs.push(p.name + "/" + p.how + ": " + (e.message || e)); next(i + 1); return; }
      eng.ready.then(function () {
        me.engine = eng; me.engineKind = p.name; me.engineState = "on"; me.render();
        me.analyseAll().then(function () { me.maybeEngineMove(); });
      }, function (e) { errs.push(p.name + "/" + p.how + ": " + (e && e.message || e)); next(i + 1); });
    };
    next(0);
  };

  // Position FEN after k plies.
  Coach.prototype.fenAt = function (k) {
    var g = new window.Chess();
    for (var i = 0; i < k; i++) g.move(this.moves[i].san);
    return g.fen();
  };
  Coach.prototype.sanList = function (k) { return this.moves.slice(0, k).map(function (m) { return m.san; }); };

  Coach.prototype.opening = function (k) {
    var seq = this.sanList(k).join(" "), hit = null;
    OPENINGS.forEach(function (o) { if ((seq + " ").indexOf(o[0] + " ") === 0 && (!hit || o[0].length > hit[0].length)) hit = o; });
    return hit;
  };
  Coach.prototype.isBook = function (k) {
    var seq = this.sanList(k).join(" ");
    return OPENINGS.some(function (o) { return (o[0] + " ").indexOf(seq + " ") === 0; });
  };

  Coach.prototype.analyse = function (k) {
    var me = this, fen = this.fenAt(k);
    var g = new window.Chess(fen);
    if (g.game_over()) {
      var e = { cp: 0, lines: [] };
      if (g.in_checkmate()) { e.winner = g.turn() === "w" ? "b" : "w"; e.cp = e.winner === "w" ? 3000 : -3000; }
      me.evals[k] = e; me.classify(k); me.render(); return Promise.resolve();
    }
    return this.engine.search(fen, { depth: this.o.depth, multipv: 2 }).then(function (r) {
      var top = r.lines[0] || { cp: 0 };
      me.evals[k] = { cp: top.cp, mate: top.mate, lines: r.lines, best: r.best, depth: r.depth };
      me.classify(k); if (k + 1 <= me.moves.length) me.classify(k + 1);
      me.render();
    });
  };
  Coach.prototype.analyseAll = function () {
    var me = this, p = Promise.resolve(), n = this.moves.length;
    // current position first, then history from the start
    p = p.then(function () { return me.evals[n] ? null : me.analyse(n); });
    for (var k = 0; k < n; k++) (function (k) { p = p.then(function () { return me.evals[k] ? null : me.analyse(k); }); })(k);
    return p;
  };
  // Class of ply k (the move that produced position k), from the mover's point of view.
  Coach.prototype.classify = function (k) {
    if (k < 1) return;
    var before = this.evals[k - 1], after = this.evals[k], mv = this.moves[k - 1];
    if (this.isBook(k)) { this.classes[k] = { key: "book", loss: 0 }; return; }
    if (!before || !after) return;
    var white = mv.color === "w";
    var mate = after.winner && after.winner === mv.color;
    var loss = white ? cpOf(before) - cpOf(after) : cpOf(after) - cpOf(before);
    if (mate) loss = 0;
    var uci = mv.from + mv.to + (mv.promotion || "");
    var key = (uci === before.best || loss <= 10) ? "best" : loss <= 50 ? "good" : loss <= 100 ? "inaccuracy" : loss <= 250 ? "mistake" : "blunder";
    var bestSan = null;
    if (before.best && uci !== before.best) {
      var g = new window.Chess(this.fenAt(k - 1));
      var b = g.move({ from: before.best.slice(0, 2), to: before.best.slice(2, 4), promotion: before.best[4] || "q" });
      bestSan = b && b.san;
    }
    this.classes[k] = { key: key, loss: Math.max(0, loss), bestSan: bestSan };
  };

  Coach.prototype.live = function () { return this.view == null || this.view === this.moves.length; };
  Coach.prototype.myTurn = function () {
    return this.live() && !this.waiting && !this.game.game_over() && this.game.turn() === this.o.side;
  };

  Coach.prototype.tap = function (sq) {
    if (!this.myTurn()) return;
    var p = this.game.get(sq);
    if (this.sel) {
      var ok = this.game.moves({ square: this.sel, verbose: true }).filter(function (m) { return m.to === sq; })[0];
      if (ok) { this.play({ from: this.sel, to: sq, promotion: "q" }); return; }
    }
    this.sel = p && p.color === this.game.turn() && this.sel !== sq ? sq : null;
    this.render();
  };

  Coach.prototype.play = function (m) {
    var me = this, done = this.game.move(m);
    if (!done) return;
    this.moves = this.game.history({ verbose: true });
    this.sel = null; this.view = null; this.flash = null;
    var k = this.moves.length;
    this.render();
    if (this.o.opponent === "elsie" || this.engineState !== "on") {
      this.waiting = !this.game.game_over();
      this.render();
      var send = function () { me.send("move"); };
      if (this.engineState === "on") this.analyse(k).then(send, send); else send();
      return;
    }
    this.analyse(k).then(function () { return me.maybeEngineMove(); }).then(function () {
      if (me.auto) me.send("auto");
    });
  };

  Coach.prototype.maybeEngineMove = function () {
    var me = this;
    if (this.o.opponent !== "engine" || this.engineState !== "on") return Promise.resolve();
    if (this.game.game_over() || this.game.turn() === this.o.side) return Promise.resolve();
    this.waiting = true; this.render();
    return this.engine.search(this.game.fen(), { skill: this.o.level, movetime: 300 + this.o.level * 40, multipv: 1 }).then(function (r) {
      me.waiting = false;
      if (r.best && r.best !== "(none)") {
        me.game.move({ from: r.best.slice(0, 2), to: r.best.slice(2, 4), promotion: r.best[4] || "q" });
        me.moves = me.game.history({ verbose: true });
      }
      me.render();
      return me.analyse(me.moves.length);
    });
  };

  Coach.prototype.prompt = function (kind) {
    var n = this.moves.length, cur = this.evals[n], last = this.moves[n - 1], cls = this.classes[n];
    var you = this.o.side === "w" ? "White" : "Black";
    var pgn = this.game.pgn().replace(/\[[^\]]*\]\s*/g, "").trim();
    var L = ["[ChessWithElsie] " + ({ ask: "The player asks for a comment.", auto: "Auto-coach update.", move: "The player moved; your turn to reply." })[kind]];
    L.push("Moves: " + (pgn || "(start position)"));
    L.push("FEN: " + this.game.fen());
    L.push("Player: " + you + " | Opponent: " + (this.o.opponent === "engine" ? "Stockfish level " + this.o.level : this.o.coachName));
    var mine = null;
    for (var i = n; i >= 1; i--) if (this.moves[i - 1].color === this.o.side) { mine = i; break; }
    if (mine) {
      var mc = this.classes[mine], mm = this.moves[mine - 1];
      L.push("Player's last move: " + mm.san + (mc ? " (" + CLASSES[mc.key].label + (mc.key !== "best" && mc.key !== "book" && mc.loss ? ", lost " + (mc.loss / 100).toFixed(2) : "") + (mc.bestSan ? ", engine preferred " + mc.bestSan : "") + ")" : ""));
    }
    if (last && last.color !== this.o.side && this.o.opponent === "engine") L.push("Engine replied: " + last.san);
    if (cur && cur.lines && cur.lines.length) L.push("Engine eval: " + fmtEval(cur) + " (White's view), best line: " + this.pvSan(n, cur.lines[0].pv, 6));
    else if (this.engineState !== "on") L.push("Engine: unavailable in this view" + (this.engineErr ? " (" + this.engineErr + ")." : "."));
    var op = this.opening(n); if (op) L.push("Opening: " + op[1] + " (" + op[2] + ")");
    if (this.game.game_over()) L.push("Game over: " + this.status());
    L.push("Settings: " + JSON.stringify({ side: this.o.side, opponent: this.o.opponent, level: this.o.level, theme: this.theme, review: this.review, autoCoach: this.auto }));
    return L.join("\n");
  };
  Coach.prototype.send = function (kind) {
    var text = this.prompt(kind);
    if (typeof window.sendPrompt === "function") { window.sendPrompt(text); this.flash = kind === "ask" ? "Sent to " + this.o.coachName : null; }
    else if (navigator.clipboard) { navigator.clipboard.writeText(text); this.flash = "Copied. Paste it into your chat with " + this.o.coachName + "."; }
    else { this.flash = "Copy this into your chat:\n" + text; }
    this.render();
  };

  Coach.prototype.pvSan = function (k, pv, max) {
    var g = new window.Chess(this.fenAt(k)), out = [], num = Math.floor(k / 2) + 1, first = true;
    for (var i = 0; i < Math.min(pv.length, max); i++) {
      var t = g.turn(), m = g.move({ from: pv[i].slice(0, 2), to: pv[i].slice(2, 4), promotion: pv[i][4] || "q" });
      if (!m) break;
      if (t === "w") out.push(num + ". " + m.san);
      else { out.push((first ? num + "… " : "") + m.san); num++; }
      first = false;
    }
    return out.join(" ");
  };

  Coach.prototype.status = function () {
    var g = this.game;
    if (g.in_checkmate()) return "Checkmate · " + (g.turn() === this.o.side ? "you lost" : "you won");
    if (g.in_stalemate()) return "Stalemate";
    if (g.in_threefold_repetition()) return "Draw by repetition";
    if (g.insufficient_material()) return "Draw · insufficient material";
    if (g.in_draw()) return "Draw";
    if (!this.live()) return "Viewing move " + this.view + " of " + this.moves.length;
    if (this.waiting) return this.o.opponent === "engine" ? "Engine is thinking…" : "Waiting for " + this.o.coachName + "…";
    return g.turn() === this.o.side ? "to move" + (g.in_check() ? " · check" : "") : "waiting";
  };

  // ---------- DOM ----------
  Coach.prototype.build = function () {
    var me = this;
    this.root.textContent = "";
    var el = this.el = h("div", { class: "cc", role: "group", "aria-label": "Chess board with coach" });
    var sideName = function (c) { return c === "w" ? "White" : "Black"; };
    var opp = this.o.side === "w" ? "b" : "w";

    this.oppName = h("div", { class: "cc-name" });
    var pals = h("div", { class: "cc-pals" });
    this.palBtns = Object.keys(THEMES).map(function (k) {
      var b = h("button", { class: "cc-pal", "aria-label": THEMES[k].label + " theme", onclick: function () { me.theme = k; store("theme", k); me.render(); } }, [h("i", { style: "background:" + THEMES[k].swatch })]);
      pals.appendChild(b); return b;
    });
    this.oppAv = h("div", { class: "cc-av cc-raised-sm" });
    var setLevel = function (d) { me.o.level = Math.max(0, Math.min(20, me.o.level + d)); store("level", String(me.o.level)); me.render(); };
    this.lvMinus = h("button", { class: "cc-raised-sm", "aria-label": "Easier", onclick: function () { setLevel(-1); } }, ["−"]);
    this.lvPlus = h("button", { class: "cc-raised-sm", "aria-label": "Harder", onclick: function () { setLevel(1); } }, ["+"]);
    this.lvOut = h("output", { "aria-live": "polite" });
    this.stepper = h("div", { class: "cc-step", role: "group", "aria-label": "Engine level" }, [this.lvMinus, this.lvOut, this.lvPlus]);
    el.appendChild(h("div", { class: "cc-row" }, [h("div", { class: "cc-who" }, [this.oppAv, this.oppName, this.stepper]), pals]));

    this.stripTop = h("b"); this.stripBot = h("b");
    this.slot = h("div", { class: "cc-slot", role: "img" }, [h("div", { class: "cc-strip" }, [this.stripTop, h("b", { class: "cc-sep" }), this.stripBot])]);
    this.board = h("div", { class: "cc-board", role: "grid", "aria-label": "Board" });
    this.sqs = {};
    var files = "abcdefgh";
    for (var i = 0; i < 64; i++) {
      var r = this.o.side === "w" ? 8 - Math.floor(i / 8) : 1 + Math.floor(i / 8);
      var f = this.o.side === "w" ? i % 8 : 7 - (i % 8);
      var name = files[f] + r;
      var b = h("button", { class: "cc-sq" + ((f + r) % 2 === 0 ? " l" : ""), "data-sq": name, onclick: (function (n) { return function () { me.tap(n); }; })(name) });
      if (i % 8 === 0) b.appendChild(h("span", { class: "cc-co r", text: String(r) }));
      if (i >= 56) b.appendChild(h("span", { class: "cc-co f", text: files[f] }));
      this.sqs[name] = b; this.board.appendChild(b);
    }
    el.appendChild(h("div", { class: "cc-tray cc-raised" }, [this.slot, this.board]));

    this.youName = h("div", { class: "cc-name" });
    this.reviewBtn = h("button", { class: "cc-switch", "aria-label": "Move review", onclick: function () { me.review = !me.review; store("review", me.review ? "on" : "off"); me.render(); } }, ["Review", h("span", { class: "cc-track" }, [h("span", { class: "cc-knob" })])]);
    el.appendChild(h("div", { class: "cc-row" }, [h("div", { class: "cc-who" }, [h("div", { class: "cc-av cc-raised-sm", text: this.o.playerName.charAt(0).toUpperCase() }), this.youName]), this.reviewBtn]));

    this.movesEl = h("div", { class: "cc-moves cc-inset", "aria-label": "Moves" });
    el.appendChild(this.movesEl);

    this.reviewCard = h("div", { class: "cc-card cc-raised" });
    el.appendChild(this.reviewCard);

    this.engineCard = h("div", { class: "cc-card cc-inset" });
    el.appendChild(this.engineCard);

    this.noteHint = h("div", { class: "cc-tiny" });
    this.autoBtn = h("button", { class: "cc-switch", "aria-label": "Auto-coach", onclick: function () { me.auto = !me.auto; store("auto", me.auto ? "on" : "off"); me.render(); } }, ["Auto", h("span", { class: "cc-track" }, [h("span", { class: "cc-knob" })])]);
    this.noteText = h("div", { class: "cc-note" });
    this.flashEl = h("div", { class: "cc-tiny" });
    this.noteCard = h("div", { class: "cc-card cc-raised", style: "gap:4px" }, [
      h("div", { class: "cc-row" }, [h("div", {}, [h("div", { class: "cc-acc", text: this.o.coachName + "’s note" }), this.noteHint]), this.autoBtn]),
      this.noteText, this.flashEl
    ]);
    el.appendChild(this.noteCard);

    this.prevBtn = h("button", { class: "cc-btn cc-raised-sm", "aria-label": "Previous move", onclick: function () { me.step(-1); } }, [icon("M15 6l-6 6 6 6")]);
    this.nextBtn = h("button", { class: "cc-btn cc-raised-sm", "aria-label": "Next move", onclick: function () { me.step(1); } }, [icon("M9 6l6 6-6 6")]);
    this.askBtn = h("button", { class: "cc-ask", onclick: function () { me.send("ask"); } }, ["Ask " + this.o.coachName + " ↗"]);
    el.appendChild(h("div", { class: "cc-row" }, [h("div", { style: "display:flex;gap:12px" }, [this.prevBtn, this.nextBtn]), this.askBtn]));

    this.sideName = sideName; this.oppSide = opp;
    this.root.appendChild(el);
  };

  Coach.prototype.step = function (d) {
    var n = this.moves.length, v = this.view == null ? n : this.view;
    v = Math.max(0, Math.min(n, v + d));
    this.view = v === n ? null : v; this.sel = null; this.render();
  };

  Coach.prototype.render = function () {
    if (!this.el) return;
    var me = this, t = THEMES[this.theme], el = this.el;
    ["bg", "l", "d", "text", "sub", "accent", "onAccent", "accentText", "lt", "dk", "hlL", "hlD", "coordL", "coordD"].forEach(function (k) { el.style.setProperty("--" + k, t[k]); });
    el.style.setProperty("--pshadow", t.shadow);
    this.palBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", Object.keys(THEMES)[i] === me.theme); });

    var n = this.moves.length, k = this.view == null ? n : this.view;
    var g = k === n ? this.game : new window.Chess(this.fenAt(k));

    var oppLabel = this.o.opponent === "engine" ? "Stockfish" : this.o.coachName;
    this.oppAv.textContent = oppLabel.charAt(0);
    this.oppName.textContent = oppLabel + " ";
    if (this.o.opponent !== "engine") this.oppName.appendChild(h("span", { text: "· " + this.sideName(this.oppSide) }));
    this.stepper.style.display = this.o.opponent === "engine" && this.engineState !== "off" ? "" : "none";
    this.lvOut.textContent = "Lv " + this.o.level;
    this.lvMinus.disabled = this.o.level <= 0; this.lvPlus.disabled = this.o.level >= 20;
    this.youName.textContent = this.o.playerName + " ";
    this.youName.appendChild(h("span", { text: "· " + this.sideName(this.o.side) + " · " + this.status() }));

    // eval strip (white at the player's side if playing white)
    var ev = this.evals[k], ws = whiteShare(ev);
    var topIsBlack = this.o.side === "w";
    this.stripTop.style.background = topIsBlack ? "#2A2D31" : "#F2F1EC";
    this.stripBot.style.background = topIsBlack ? "#F2F1EC" : "#2A2D31";
    this.stripTop.style.flexGrow = topIsBlack ? 100 - ws : ws;
    this.stripBot.style.flexGrow = topIsBlack ? ws : 100 - ws;
    this.slot.setAttribute("aria-label", "Evaluation " + fmtEval(ev));

    // board
    var last = k > 0 ? this.moves[k - 1] : null;
    var targets = this.sel ? this.game.moves({ square: this.sel, verbose: true }) : [];
    var cls = this.review ? this.classes[k] : null;
    Object.keys(this.sqs).forEach(function (s) {
      var b = me.sqs[s];
      Array.prototype.slice.call(b.querySelectorAll(".cc-pc,.cc-badge")).forEach(function (x) { x.remove(); });
      var p = g.get(s);
      b.classList.toggle("hl", !!last && (s === last.from || s === last.to));
      b.classList.toggle("sel", s === me.sel);
      var tg = targets.filter(function (m) { return m.to === s; })[0];
      b.classList.toggle("dot", !!tg && !p);
      b.classList.toggle("cap", !!tg && !!p);
      if (p) b.insertBefore(pieceSvg(p.type, p.color), b.firstChild);
      if (cls && last && s === last.to) {
        var c = CLASSES[cls.key];
        b.appendChild(h("span", { class: "cc-badge", style: "background:" + c.color, text: c.icon, "aria-hidden": "true" }));
      }
      b.setAttribute("aria-label", s + (p ? " " + (p.color === "w" ? "white " : "black ") + ({ k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" })[p.type] : ""));
    });

    // moves
    this.movesEl.textContent = "";
    if (!n) this.movesEl.appendChild(h("span", { class: "cc-sub", text: "No moves yet" }));
    this.moves.forEach(function (m, i) {
      var c = me.classes[i + 1];
      var chip = h("button", { class: "cc-mv" + (i + 1 === k ? " cur" : ""), onclick: function () { me.view = i + 1 === n ? null : i + 1; me.sel = null; me.render(); } },
        [(m.color === "w" ? (Math.floor(i / 2) + 1) + ". " : "") + m.san, h("i", { style: "background:" + (me.review && c ? CLASSES[c.key].color : "transparent") })]);
      me.movesEl.appendChild(chip);
    });

    // review card
    this.reviewCard.style.display = this.review ? "" : "none";
    this.reviewCard.textContent = "";
    if (this.review) {
      var rc = this.classes[k], row = h("div", { style: "display:flex;align-items:center;gap:8px;flex-wrap:wrap" });
      if (rc && last) {
        row.appendChild(h("span", { class: "cc-pill", style: "background:" + CLASSES[rc.key].color, text: CLASSES[rc.key].label }));
        row.appendChild(h("span", { class: "cc-h", text: (Math.floor((k - 1) / 2) + 1) + (last.color === "w" ? ". " : "… ") + last.san }));
        row.appendChild(h("span", { class: "cc-sub", text: rc.key === "book" ? "opening theory" : "Δ " + (rc.loss / 100).toFixed(2) + (rc.bestSan ? " · best was " + rc.bestSan : "") }));
      } else {
        row.appendChild(h("span", { class: "cc-sub", text: !last ? "Make a move to see it rated." : this.engineState === "on" ? "Rating this move…" : "Move ratings need the engine." }));
      }
      this.reviewCard.appendChild(row);
      var lg = h("div", { class: "cc-legend" });
      LEGEND.forEach(function (key) { lg.appendChild(h("span", {}, [h("i", { style: "background:" + CLASSES[key].color }), CLASSES[key].label])); });
      this.reviewCard.appendChild(lg);
    }

    // engine card
    this.engineCard.textContent = "";
    var op = this.opening(k);
    var head = h("div", { class: "cc-row", style: "align-items:flex-start" }, [
      h("div", { style: "display:flex;flex-direction:column;gap:2px;min-width:0" }, [
        h("div", { class: "cc-h" }, [op ? op[1] + " " : "Opening", op ? h("span", { class: "cc-sub", text: op[2] }) : null]),
        h("div", { class: "cc-sub", text: this.engineState === "on" ? "Stockfish 19 " + (this.engineKind === "asm" ? "asm.js" : "lite") + " · depth " + (ev && ev.depth || "…") : this.engineState === "loading" ? "Starting Stockfish…" : "Engine unavailable here" + (this.engineErr ? " (" + this.engineErr + ")" : "") })
      ]),
      h("div", { class: "cc-mono cc-h", style: "font-size:14px", text: this.engineState === "on" ? fmtEval(ev) : "" })
    ]);
    this.engineCard.appendChild(head);
    if (ev && ev.lines && ev.lines.length) {
      var box = h("div", { style: "display:flex;flex-direction:column;gap:4px", class: "cc-mono" });
      ev.lines.slice(0, 2).forEach(function (ln) { box.appendChild(h("div", { class: "cc-line" }, [h("b", { text: fmtEval(ln) }), h("span", { text: me.pvSan(k, ln.pv, 4) })])); });
      this.engineCard.appendChild(box);
    }

    // note
    this.noteHint.textContent = this.auto ? "Updates after every move" : "Updates when you tap Ask " + this.o.coachName;
    this.autoBtn.setAttribute("aria-pressed", this.auto);
    this.autoBtn.style.display = this.o.opponent === "engine" ? "" : "none";
    this.reviewBtn.setAttribute("aria-pressed", this.review);
    this.noteText.textContent = this.o.note || "Tap Ask " + this.o.coachName + " for a comment on this position.";
    this.noteText.style.color = this.o.note ? "" : "var(--sub)";
    this.flashEl.textContent = this.flash || this.error || "";
    this.flashEl.style.display = this.flashEl.textContent ? "" : "none";

    this.prevBtn.disabled = k === 0;
    this.nextBtn.disabled = k === n;
    this.askBtn.disabled = this.waiting && this.o.opponent === "elsie";
  };

  window.ChessCoach = {
    version: VERSION,
    themes: Object.keys(THEMES),
    mount: function (target, opts) {
      var root = typeof target === "string" ? document.getElementById(target) : target;
      if (!root) throw new Error("ChessCoach.mount: target not found");
      return new Coach(root, opts || {});
    }
  };
})();
