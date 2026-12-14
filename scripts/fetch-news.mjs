<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#03070f">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Headline atlas">
<title>Headline atlas</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Sora:wght@600;700&display=swap">
<style>
  /* Layout: brand bar, ticker, category chips, then the globe with a story panel beside it (below on phones).
     Look: Earth from space. Red = breaking, amber = developing, steel blue = latest. Gold ring = explored. */
  :root {
    color-scheme: dark;
    --bg: #03070f; --panel: #0a1424; --card: #0f1c30; --glass: rgba(6, 14, 27, 0.82);
    --ink: #eef4ff; --muted: #8da3bf; --line: rgba(140, 180, 230, 0.16);
    --red: #ff3b4e; --amber: #ffa733; --steel: #6f8fb8; --gold: #f5c451; --green: #5fd16a;
    --shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
    --font-display: "Sora", system-ui, -apple-system, "Segoe UI", sans-serif;
    --font-sans: "DM Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
    --font-mono: "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    padding-top: env(safe-area-inset-top, 0px);
    padding-bottom: env(safe-area-inset-bottom, 0px);
    -webkit-text-size-adjust: 100%;
  }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }
  html, body { height: 100%; }
  body {
    margin: 0; background: var(--bg); color: var(--ink); font-family: var(--font-sans); font-size: 15px; line-height: 1.4;
    padding-block: 10px; padding-left: max(14px, env(safe-area-inset-left, 0px)); padding-right: max(14px, env(safe-area-inset-right, 0px));
    overflow: hidden;
  }
  h1, h2, p, ul { margin: 0; }
  ul { padding: 0; list-style: none; }
  button { font: inherit; color: inherit; cursor: pointer; }
  button:focus-visible, a:focus-visible { outline: 2px solid var(--amber); outline-offset: 2px; }
 
  .app { height: 100%; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto auto minmax(0, 1fr); gap: 9px; }
 
  .top { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-width: 0; }
  .brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .logo { flex: none; width: 32px; height: 32px; color: var(--red); }
  h1 { font: 700 18px/1.1 var(--font-display); letter-spacing: -0.01em; }
  .tag { margin-top: 3px; font: 400 11.5px/1.2 var(--font-sans); color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .chips { display: flex; align-items: center; gap: 8px; flex: none; }
  .chip { display: flex; align-items: center; gap: 7px; height: 34px; padding: 0 11px; background: var(--glass); border: 1px solid var(--line); border-radius: 999px; font: 500 12px/1 var(--font-mono); white-space: nowrap; }
  .live-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--muted); }
  .chip.live .live-dot { background: var(--green); animation: beat 2s ease-out infinite; }
  .chip .muted { color: var(--muted); }
  .streak svg { width: 13px; height: 13px; color: var(--amber); }
  @media (max-width: 560px) { .tag { display: none; } .chip .long { display: none; } }
  @keyframes beat { 0% { box-shadow: 0 0 0 0 rgba(95, 209, 106, 0.55); } 100% { box-shadow: 0 0 0 9px rgba(95, 209, 106, 0); } }
 
  .ticker { position: relative; overflow: hidden; height: 34px; background: var(--glass); border: 1px solid var(--line); border-radius: 12px;
    -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 22px, #000 calc(100% - 22px), transparent 100%); mask-image: linear-gradient(90deg, transparent 0, #000 22px, #000 calc(100% - 22px), transparent 100%); }
  .tk-track { display: flex; width: max-content; height: 100%; animation: marquee var(--dur, 90s) linear infinite; }
  .ticker:hover .tk-track, .ticker:focus-within .tk-track { animation-play-state: paused; }
  .tk { display: flex; align-items: center; gap: 8px; height: 100%; padding: 0 18px; background: none; border: 0; font-size: 13px; white-space: nowrap; }
  .tk b { font-weight: 600; }
  .tk .t { color: var(--muted); max-width: 46ch; overflow: hidden; text-overflow: ellipsis; }
  .tk.t0 .t { color: var(--ink); } .tk.t2 { opacity: 0.6; }
  .pip { width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--steel); }
  .pip.t0 { background: var(--red); box-shadow: 0 0 9px var(--red); width: 9px; height: 9px; }
  .pip.t1 { background: var(--amber); }
  @keyframes marquee { to { transform: translateX(-50%); } }
 
  .cats { display: flex; gap: 7px; overflow-x: auto; scrollbar-width: none; padding: 1px 0 2px; -webkit-overflow-scrolling: touch; }
  .cats::-webkit-scrollbar { display: none; }
  .cat { flex: none; display: flex; align-items: center; gap: 7px; height: 34px; padding: 0 13px; background: var(--glass); border: 1px solid var(--line); border-radius: 999px; font: 600 12.5px/1 var(--font-sans); color: var(--muted); transition: background 0.15s, color 0.15s, border-color 0.15s; }
  .cat i { font: 500 11px/1 var(--font-mono); opacity: 0.8; font-style: normal; }
  .cat:hover { color: var(--ink); }
  .cat.on { background: var(--ink); color: #07101d; border-color: var(--ink); }
  .cat.crisis:not(.on) { color: #ff8892; border-color: rgba(255, 59, 78, 0.4); }
 
  .stage { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 46fr) minmax(0, 54fr); gap: 10px; min-height: 0; }
  @media (min-width: 900px) { .stage { grid-template-columns: minmax(0, 1fr) 420px; grid-template-rows: minmax(0, 1fr); } }
 
  .globe { position: relative; min-width: 0; min-height: 0; overflow: hidden; border: 1px solid var(--line); border-radius: 18px; background: radial-gradient(90% 90% at 50% 45%, #060f20, #010309); box-shadow: var(--shadow); }
  .globe canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab; }
  .globe canvas:active { cursor: grabbing; }
 
  .legend { position: absolute; left: 10px; bottom: 10px; max-width: calc(100% - 130px); display: flex; flex-wrap: wrap; gap: 5px 12px; padding: 8px 11px; background: var(--glass); border: 1px solid var(--line); border-radius: 12px; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); font: 400 11px/1.2 var(--font-mono); color: var(--muted); pointer-events: none; }
  .legend li { display: flex; align-items: center; gap: 6px; }
  .dotk { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
  .dotk.t0 { background: var(--red); box-shadow: 0 0 7px var(--red); } .dotk.t1 { background: var(--amber); } .dotk.t2 { background: var(--steel); }
  .dotk.done { background: transparent; border: 2px solid var(--gold); }
  @media (max-width: 560px) { .legend { gap: 4px 9px; padding: 6px 8px; font-size: 10px; } }
 
  .tools { position: absolute; right: 10px; bottom: 10px; display: flex; flex-direction: column; gap: 6px; }
  .tools button { width: 42px; height: 42px; display: grid; place-items: center; padding: 0; background: var(--glass); border: 1px solid var(--line); border-radius: 12px; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); font-size: 22px; line-height: 1; transition: transform 0.15s, background 0.15s; }
  .tools button:hover { background: var(--card); } .tools button:active { transform: scale(0.94); }
  .tools button.on { border-color: var(--amber); color: var(--amber); }
  .tools svg { width: 19px; height: 19px; }
 
  .tip { position: absolute; z-index: 3; pointer-events: none; max-width: 240px; padding: 8px 11px; background: var(--glass); border: 1px solid var(--line); border-radius: 10px; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); box-shadow: var(--shadow); opacity: 0; transition: opacity 0.12s; }
  .tip.show { opacity: 1; }
  .tip b { display: block; font: 600 13px/1.2 var(--font-display); }
  .tip span { color: var(--muted); font: 400 11.5px/1.3 var(--font-mono); }
 
  .loader { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 12px; color: var(--muted); font: 400 13px/1.3 var(--font-sans); text-align: center; padding: 20px; pointer-events: none; }
  .spin { width: 30px; height: 30px; border-radius: 50%; border: 3px solid var(--line); border-top-color: var(--red); animation: spin 0.9s linear infinite; }
  .loader.err .spin { display: none; }
  .paint { position: absolute; left: 50%; top: 10px; transform: translateX(-50%); padding: 6px 12px; background: var(--glass); border: 1px solid var(--line); border-radius: 99px; font: 500 11px/1 var(--font-mono); color: var(--muted); pointer-events: none; }
  @keyframes spin { to { transform: rotate(360deg); } }
 
  .panel { min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; background: var(--panel); border: 1px solid var(--line); border-radius: 18px; box-shadow: var(--shadow); }
  .panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 14px 16px 8px; }
  .panel-titles { min-width: 0; flex: 1; }
  h2 { font: 700 20px/1.15 var(--font-display); letter-spacing: -0.01em; overflow-wrap: anywhere; }
  .sub { margin-top: 5px; font: 400 12px/1.3 var(--font-mono); color: var(--muted); }
  .ghost { flex: none; height: 38px; padding: 0 13px; display: flex; align-items: center; gap: 6px; background: var(--card); border: 1px solid var(--line); border-radius: 11px; font: 500 12px/1 var(--font-mono); }
  .ghost:hover { border-color: var(--amber); } .ghost svg { width: 14px; height: 14px; }
  .sorter { display: flex; gap: 4px; padding: 3px; background: var(--card); border: 1px solid var(--line); border-radius: 10px; flex: none; }
  .sorter button { height: 28px; padding: 0 10px; background: none; border: 0; border-radius: 7px; font: 500 11.5px/1 var(--font-mono); color: var(--muted); }
  .sorter button.on { background: var(--ink); color: #07101d; }
  .panel-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 4px 12px 14px; display: grid; align-content: start; grid-auto-rows: max-content; gap: 9px; }
  .note { padding: 9px 16px; border-top: 1px solid var(--line); font: 400 11px/1.35 var(--font-mono); color: var(--muted); }
 
  .quest { display: grid; gap: 10px; padding: 13px 14px; border: 1px solid var(--line); border-radius: 14px; background: linear-gradient(135deg, color-mix(in srgb, var(--gold) 14%, var(--card)), var(--card)); }
  .quest-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .quest b { font: 700 15px/1.2 var(--font-display); }
  .quest small { display: block; margin-top: 3px; font: 400 12px/1.3 var(--font-sans); color: var(--muted); }
  .bar { height: 8px; border-radius: 99px; background: var(--line); overflow: hidden; }
  .bar i { display: block; height: 100%; width: 0; border-radius: 99px; background: linear-gradient(90deg, var(--gold), var(--amber)); transition: width 0.7s cubic-bezier(.2, .8, .2, 1); }
  .btn { flex: none; display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 15px; background: var(--red); color: #fff; border: 0; border-radius: 12px; font: 700 13px/1 var(--font-display); transition: transform 0.15s, filter 0.15s; }
  .btn:hover { filter: brightness(1.1); } .btn:active { transform: scale(0.96); } .btn svg { width: 17px; height: 17px; }
 
  .chips2 { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
  .tagchip { padding: 4px 9px; border: 1px solid var(--line); border-radius: 99px; font: 500 11px/1.2 var(--font-mono); color: var(--muted); }
  .tagchip.hot { color: var(--red); border-color: currentColor; } .tagchip.gold { color: var(--gold); border-color: currentColor; }
 
  .card { position: relative; display: flex; align-items: flex-start; gap: 11px; width: 100%; padding: 12px 12px 12px 15px; text-align: start; color: inherit; text-decoration: none; background: var(--card); border: 1px solid var(--line); border-radius: 14px; overflow: hidden; animation: rise 0.38s cubic-bezier(.2, .8, .2, 1) both; animation-delay: calc(var(--i, 0) * 38ms); transition: transform 0.18s, border-color 0.18s; }
  .card::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--steel); }
  .card.t1::before { background: var(--amber); }
  .card.t0 { border-color: rgba(255, 59, 78, 0.55); background: linear-gradient(100deg, rgba(255, 59, 78, 0.16), var(--card) 70%); box-shadow: 0 0 22px rgba(255, 59, 78, 0.16); padding-block: 14px; }
  .card.t0::before { background: var(--red); width: 5px; }
  .card.t2 { opacity: 0.78; padding-block: 9px; }
  .card.t2 .title { font-size: 13.5px; }
  .card.t0 .title { font-size: 17px; font-weight: 700; line-height: 1.3; }
  @media (hover: hover) { .card:hover { transform: translateY(-2px); border-color: color-mix(in srgb, var(--amber) 55%, var(--line)); opacity: 1; } }
  .av { flex: none; width: 34px; height: 34px; border-radius: 11px; display: grid; place-items: center; background: hsl(var(--h, 210) 48% 36%); color: #fff; font: 700 12px/1 var(--font-display); letter-spacing: 0.02em; }
  .card.t2 .av { width: 28px; height: 28px; font-size: 10.5px; border-radius: 9px; }
  .cbody { min-width: 0; flex: 1; display: grid; gap: 5px; }
  .meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 9px; font: 400 11.5px/1.2 var(--font-mono); color: var(--muted); }
  .meta .src { color: var(--ink); font-weight: 500; }
  .badge { padding: 2px 6px; border-radius: 6px; font: 700 10px/1.1 var(--font-mono); letter-spacing: 0.06em; text-transform: uppercase; }
  .badge.t0 { background: var(--red); color: #fff; animation: blink 1.6s ease-in-out infinite; } .badge.t1 { background: rgba(255, 167, 51, 0.18); color: var(--amber); }
  .badge.bcat { border: 1px solid var(--line); color: var(--muted); font-weight: 500; letter-spacing: 0.02em; text-transform: none; }
  @keyframes blink { 50% { opacity: 0.65; } }
  .title { font: 600 15px/1.35 var(--font-sans); text-wrap: pretty; overflow-wrap: anywhere; }
  .card.read .title { font-weight: 500; color: var(--muted); }
  .unread-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--red); margin-top: 6px; flex: none; }
  .card.read .unread-dot, .card.t2 .unread-dot { display: none; }
  .code { padding: 1px 6px; border: 1px solid var(--line); border-radius: 5px; color: var(--ink); }
  .empty { padding: 22px 6px; color: var(--muted); }
  @keyframes rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
 
  .toast { position: fixed; left: 50%; bottom: calc(22px + env(safe-area-inset-bottom, 0px)); z-index: 20; transform: translate(-50%, 30px); opacity: 0; pointer-events: none; max-width: min(92vw, 420px); padding: 12px 18px; border-radius: 14px; background: var(--card); border: 1px solid var(--gold); box-shadow: var(--shadow); font: 600 14px/1.3 var(--font-display); text-align: center; transition: transform 0.35s cubic-bezier(.2, .8, .2, 1), opacity 0.25s; }
  .toast.show { transform: translate(-50%, 0); opacity: 1; }
  #fx { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 19; }
 
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: 0.001s !important; animation-iteration-count: 1 !important; transition-duration: 0.001s !important; }
    .ticker { overflow-x: auto; -webkit-mask-image: none; mask-image: none; } .tk-track { animation: none; }
  }
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/topojson/3.0.2/topojson.min.js"></script>
</head>
<body>
<div class="app">
  <header class="top">
    <div class="brand">
      <svg class="logo" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <circle cx="18" cy="18" r="14"/><ellipse cx="18" cy="18" rx="6" ry="14"/><path d="M4.5 14h27M4.5 22h27"/>
        <circle cx="27" cy="9" r="3.4" fill="currentColor" stroke="none"/>
      </svg>
      <div><h1>Headline atlas</h1><p class="tag">Newest English stories, country by country</p></div>
    </div>
    <div class="chips">
      <div class="chip" id="statusChip"><i class="live-dot"></i><span id="statusText">Connecting</span><span class="muted long" id="updatedText"></span></div>
      <div class="chip streak" id="streakChip" hidden title="Days in a row you opened the atlas">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.6 2.2c.3 3-1 4.6-2.4 6.2-1.2 1.4-2.2 2.6-2.2 4.7a4.2 4.2 0 0 0 1.5 3.3c-.3-1.8.5-3 1.6-4 .9 1.5 3.7 2.5 3.7 5.1 0 .8-.2 1.5-.6 2 2-.9 3.4-2.9 3.4-5.4 0-3.4-2.4-5.2-3.3-7.6-.4-1-.6-1.8-1.7-2.3z"/></svg>
        <span id="streakText">1</span>
      </div>
    </div>
  </header>
 
  <div class="ticker" id="ticker" aria-label="Top headlines" hidden><div class="tk-track" id="tkTrack"></div></div>
  <nav class="cats" id="cats" aria-label="Categories"></nav>
 
  <main class="stage">
    <section class="globe" id="globe" aria-label="Globe. Drag to turn it, tap a country to read its headlines.">
      <canvas id="cv"></canvas>
      <div class="loader" id="loader"><i class="spin"></i><span id="loaderText">Loading the planet</span></div>
      <div class="paint" id="paint" hidden>Painting the planet</div>
      <ul class="legend" aria-label="Key">
        <li><i class="dotk t0"></i>Breaking</li>
        <li><i class="dotk t1"></i>Developing</li>
        <li><i class="dotk t2"></i>Latest</li>
        <li><i class="dotk done"></i>Explored</li>
      </ul>
      <div class="tools">
        <button type="button" id="zoomIn" aria-label="Zoom in">+</button>
        <button type="button" id="zoomOut" aria-label="Zoom out">&minus;</button>
        <button type="button" id="spinBtn" class="on" aria-label="Auto spin" title="Auto spin">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg>
        </button>
      </div>
      <div class="tip" id="tip" role="presentation"><b id="tipName"></b><span id="tipSub"></span></div>
    </section>
 
    <section class="panel" id="panel" aria-label="Headlines">
      <div class="panel-head">
        <div class="panel-titles">
          <h2 id="panelTitle">Top stories</h2>
          <p class="sub" id="panelSub"></p>
          <div class="chips2" id="panelChips"></div>
        </div>
        <div class="sorter" id="sorter" role="group" aria-label="Sort"><button type="button" data-s="top" class="on">Top</button><button type="button" data-s="new">Newest</button></div>
        <button type="button" class="ghost" id="backBtn" hidden>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>World
        </button>
      </div>
      <div class="panel-body" id="panelBody"></div>
      <p class="note" id="noteText"></p>
    </section>
  </main>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<canvas id="fx" aria-hidden="true"></canvas>
<script>
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var D2R = Math.PI / 180;
 
  var ATLAS_110 = ["https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json", "https://unpkg.com/world-atlas@2.0.2/countries-110m.json"];
  var ATLAS_50 = ["https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json", "https://unpkg.com/world-atlas@2.0.2/countries-50m.json"];
 
  var NUM = {
    "840": "US", "124": "CA", "484": "MX", "076": "BR", "032": "AR", "170": "CO", "152": "CL", "604": "PE",
    "826": "GB", "372": "IE", "250": "FR", "276": "DE", "528": "NL", "056": "BE", "724": "ES", "620": "PT",
    "380": "IT", "756": "CH", "040": "AT", "616": "PL", "804": "UA", "752": "SE", "578": "NO", "246": "FI",
    "208": "DK", "300": "GR", "792": "TR", "643": "RU", "376": "IL", "682": "SA", "784": "AE", "364": "IR",
    "818": "EG", "504": "MA", "566": "NG", "231": "ET", "404": "KE", "710": "ZA", "356": "IN", "586": "PK",
    "156": "CN", "392": "JP", "410": "KR", "764": "TH", "704": "VN", "608": "PH", "360": "ID", "702": "SG",
    "036": "AU", "554": "NZ"
  };
  var NAME_FIX = { US: "United States" };
 
  /* ---------- Saved progress (stays on this device) ---------- */
  var STORE_KEY = "headline-atlas-v1";
  var save = { read: {}, explored: {}, ms: {}, streak: 0, lastDay: "", best: 0 };
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) { var o = JSON.parse(raw); if (o && typeof o === "object") { save.read = o.read || {}; save.explored = o.explored || {}; save.ms = o.ms || {}; save.streak = o.streak || 0; save.lastDay = o.lastDay || ""; save.best = o.best || 0; } }
  } catch (e) { /* no storage: progress is not kept */ }
  function persist() {
    try {
      var keys = Object.keys(save.read);
      if (keys.length > 3000) { keys.sort(function (a, b) { return save.read[a] - save.read[b]; }); keys.slice(0, keys.length - 2500).forEach(function (k) { delete save.read[k]; }); }
      localStorage.setItem(STORE_KEY, JSON.stringify(save));
    } catch (e) { /* ignore */ }
  }
  function dayKey(d) { var p = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  var streakNews = "";
  (function () {
    var today = dayKey(new Date());
    if (save.lastDay === today) return;
    var y = dayKey(new Date(Date.now() - 864e5));
    save.streak = save.lastDay === y ? save.streak + 1 : 1;
    save.best = Math.max(save.best, save.streak);
    save.lastDay = today;
    if (save.streak >= 2) streakNews = "Day " + save.streak + " in a row";
    persist();
  })();
 
  /* ---------- State ---------- */
  var news = {};             // code -> [story] sorted by score
  var mode = "loading";
  var creditText = "", updatedAt = null;
  var selected = null, catFilter = "all", sortMode = "top";
  var featByCode = {}, feats = [], infoCache = {}, atlasReady = false;
 
  /* ---------- Helpers ---------- */
  function make(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function mins(s) { return Math.max(1, Math.round((Date.now() - s.t) / 60000)); }
  function ago(m) { if (m < 60) return m + " min ago"; if (m < 1440) return Math.round(m / 60) + " h ago"; return Math.round(m / 1440) + " d ago"; }
  function hue(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360; return h; }
  function initials(name) {
    var w = String(name).replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/).filter(Boolean);
    if (!w.length) return "?"; if (w.length === 1) return w[0].slice(0, 2).toUpperCase(); return (w[0][0] + w[1][0]).toUpperCase();
  }
  function nameOf(code) {
    if (NAME_FIX[code]) return NAME_FIX[code];
    var f = featByCode[code]; return f && f.properties && f.properties.name ? f.properties.name : code;
  }
 
  /* ---------- Categories ---------- */
  var CATS = [
    { id: "all", name: "All" },
    { id: "crisis", name: "Crisis" },
    { id: "politics", name: "Politics" },
    { id: "economy", name: "Economy" },
    { id: "tech", name: "Tech & Science" },
    { id: "sport", name: "Sport" },
    { id: "culture", name: "Culture" },
    { id: "society", name: "Society" }
  ];
  var CAT_NAME = {}; CATS.forEach(function (c) { CAT_NAME[c.id] = c.name; });
  var CAT_RULES = [
    ["crisis", /\b(war|wars|attack(s|ed)?|killed|kills|dead|death toll|dies|died|bomb|bombing|missile|strike(s)? on|airstrike|shooting|shot|gunman|hostage|terror|explosion|blast|earthquake|quake|flood(s|ing)?|wildfire|hurricane|cyclone|typhoon|tsunami|storm|crash(es|ed)?|collision|rescue|evacuat\w*|emergency|disaster|famine|outbreak|ceasefire|invasion|troops|military|drone|casualt\w*|victims?|fire)\b/i],
    ["politics", /\b(president|prime minister|minister|government|parliament|congress|senate|senator|election|elections|vote|votes|voters|poll|polls|campaign|party|mp|mps|lawmakers?|treaty|sanctions?|diplomat\w*|embassy|summit|policy|law|bill|court|judge|trial|prosecut\w*|ruling|supreme court|coalition|opposition|cabinet|referendum|immigration|tariffs?)\b/i],
    ["economy", /\b(econom\w*|inflation|interest rates?|central bank|bank|banks|market|markets|stocks?|shares|shareholders?|profit|profits|revenue|earnings|business|company|companies|ceo|jobs|unemployment|wages?|prices?|price|tax|taxes|budget|trade|exports?|imports?|gdp|currency|dollar|euro|oil|gas|energy|housing|mortgage|investors?|deal|merger|bankruptcy|retail|billion|million)\b/i],
    ["tech", /\b(tech|technology|ai|a\.i\.|artificial intelligence|robot\w*|software|app|apps|cyber\w*|hack\w*|data|chip|chips|startup|internet|online|digital|google|apple|microsoft|meta|openai|tesla|space|nasa|rocket|satellite|launch|scientists?|research\w*|study|climate|species|vaccine|cancer|medical|medicine|health|hospital|virus|disease|drug)\b/i],
    ["sport", /\b(football|soccer|cricket|rugby|tennis|golf|nba|nfl|nhl|mlb|f1|formula one|olympic\w*|world cup|league|premier league|champions league|match|matches|goal|goals|coach|manager|season|player|players|team|teams|win(s)?|beat|defeat\w*|final|semi-?final|tournament|medal|athlete\w*|race|boxing|ufc|marathon)\b/i],
    ["culture", /\b(film|films|movie|movies|cinema|actor|actress|director|oscar|oscars|festival|music|album|singer|song|concert|tour|band|rapper|art|artist|museum|gallery|theatre|theater|book|novel|author|award|awards|celebrity|star|netflix|tv|series|show|fashion|royal|king|queen|prince|princess)\b/i]
  ];
  function classify(title) {
    for (var i = 0; i < CAT_RULES.length; i++) if (CAT_RULES[i][1].test(title)) return CAT_RULES[i][0];
    return "society";
  }
 
  /* ---------- Importance: how big is this story? ---------- */
  var URGENT = /\b(breaking|just in|urgent|live updates?|developing|alert|dies|dead|killed|death toll|explosion|attack|earthquake|evacuat\w*|state of emergency|resigns?|ceasefire|invasion|hostages?)\b/i;
  var HARD_BREAK = /\b(breaking|just in|urgent)\b/i;
  var CAT_BONUS = { crisis: 8, politics: 4, economy: 3, tech: 1, sport: 0, culture: 0, society: 0 };
  function tokens(t) {
    var out = {}; String(t).toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).forEach(function (w) { if (w.length > 3) out[w] = 1; });
    return out;
  }
  function jacc(a, b) {
    var ka = Object.keys(a), inter = 0;
    ka.forEach(function (k) { if (b[k]) inter++; });
    var uni = ka.length + Object.keys(b).length - inter;
    return uni ? inter / uni : 0;
  }
  function scoreCountry(list) {
    var tk = list.map(function (s) { return tokens(s.title); });
    list.forEach(function (s, i) {
      var srcs = {}; srcs[s.source || ("#" + i)] = 1;
      list.forEach(function (o, j) { if (i !== j && jacc(tk[i], tk[j]) >= 0.4) srcs[o.source || ("#" + j)] = 1; });
      s.n = Object.keys(srcs).length;
      s.cat = classify(s.title);
      s.extra = (URGENT.test(s.title) ? 28 : 0) + (HARD_BREAK.test(s.title) ? 15 : 0) + Math.min(36, (s.n - 1) * 18) + (CAT_BONUS[s.cat] || 0);
    });
    rescore(list);
  }
  // Score = how fresh (halves every 90 min) + how urgent + how many outlets cover it. Re-run every minute so stories cool down.
  function rescore(list) {
    list.forEach(function (s) {
      var age = Math.max(0, (Date.now() - s.t) / 60000);
      s.score = s.extra + 60 * Math.pow(0.5, age / 90);
      s.tier = s.score >= 68 ? 0 : s.score >= 42 ? 1 : 2;
    });
  }
  function rescoreAll() { Object.keys(news).forEach(function (c) { rescore(news[c]); }); }
  function pass(s) { return catFilter === "all" || s.cat === catFilter; }
  function visible(code) { return (news[code] || []).filter(pass); }
  function bestTier(code) { var l = visible(code), t = 3; l.forEach(function (s) { if (s.tier < t) t = s.tier; }); return l.length ? t : -1; }
  function allStories() {
    var out = [];
    Object.keys(news).forEach(function (c) { news[c].forEach(function (s) { if (pass(s)) out.push({ code: c, story: s }); }); });
    out.sort(function (a, b) { return sortMode === "new" ? b.story.t - a.story.t : b.story.score - a.story.score; });
    return out;
  }
  function unreadCount(code) { return (news[code] || []).filter(function (s) { return !save.read[s.url]; }).length; }
  function totalCountries() { return Object.keys(news).length; }
  function exploredCount() { return Object.keys(news).filter(function (c) { return save.explored[c]; }).length; }
 
  /* ---------- Toast and confetti ---------- */
  var toastTimer = 0;
  function toast(msg) {
    var el = $("toast"); el.textContent = msg; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3400);
  }
  var fx = $("fx"), fctx = fx.getContext ? fx.getContext("2d") : null;
  function burst() {
    if (reduceMotion || !fctx) return;
    var dpr = window.devicePixelRatio || 1;
    fx.width = innerWidth * dpr; fx.height = innerHeight * dpr; fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var colors = ["#ff3b4e", "#ffa733", "#5fd16a", "#f5c451", "#ffffff"], parts = [];
    for (var i = 0; i < 90; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9, sp = 6 + Math.random() * 9;
      parts.push({ x: innerWidth / 2, y: innerHeight - 70, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: 4 + Math.random() * 5, c: colors[i % 5], r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4 });
    }
    var start = performance.now();
    (function frame(now) {
      var k = (now - start) / 1700;
      fctx.clearRect(0, 0, innerWidth, innerHeight);
      if (k >= 1) return;
      parts.forEach(function (p) { p.vy += 0.32; p.vx *= 0.992; p.x += p.vx; p.y += p.vy; p.r += p.vr; fctx.save(); fctx.globalAlpha = 1 - k * k; fctx.translate(p.x, p.y); fctx.rotate(p.r); fctx.fillStyle = p.c; fctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); fctx.restore(); });
      requestAnimationFrame(frame);
    })(start);
  }
 
  /* ================== Painting the planet: a climate-based Earth texture ================== */
  var TW = 1280, TH = 640;
  var tex = null;            // Uint32Array of RGBA pixels, equirectangular. Alpha 254 = ocean, 255 = land.
  var texBusy = 0;
  function c8(v) { return v < 0 ? 0 : v > 255 ? 255 : v | 0; }
 
  function hash2(ix, iy) {
    var h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, per) {
    var x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var xa = ((x0 % per) + per) % per, xb = (xa + 1) % per;
    var a = hash2(xa, y0), b = hash2(xb, y0), c = hash2(xa, y0 + 1), d = hash2(xb, y0 + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function fbm(u, v, fx, fy, oct, seed) {
    var s = 0, amp = 0.5, tot = 0;
    for (var o = 0; o < oct; o++) {
      var m = Math.pow(2, o);
      s += amp * vnoise(u * fx * m, v * fy * m + seed, fx * m);
      tot += amp; amp *= 0.5;
    }
    return s / tot;
  }
 
  // [longitude, latitude, width in degrees, height in degrees, strength]
  var DRY = [[10, 23, 30, 7.5, -0.8], [18, 20, 14, 6, -0.4], [45, 24, 10, 7, -0.65], [58, 33, 12, 6, -0.4], [103, 43, 14, 5, -0.55], [84, 39.5, 7, 3, -0.6], [71, 27, 5, 4, -0.5],
    [134, -25, 17, 8, -0.65], [20, -24, 8, 6, -0.5], [-70, -23, 3, 6, -0.75], [-68, -44, 5, 8, -0.4], [-113, 35, 8, 7, -0.5], [-106, 30, 5, 4, -0.4], [45, 7, 6, 5, -0.4], [38, 18, 6, 4, -0.4], [66, 42, 9, 4, -0.4], [-8, 22, 8, 5, -0.2]];
  var WET = [[-62, -4, 14, 9, 0.55], [-52, -15, 6, 6, 0.1], [22, 0, 10, 7, 0.55], [102, 16, 8, 8, 0.45], [113, -1, 14, 5, 0.55], [85, 22, 7, 5, 0.35], [75, 13, 3, 6, 0.45], [-82, 36, 10, 8, 0.4],
    [0, 48, 10, 7, 0.3], [112, 30, 8, 7, 0.45], [-6, 6, 7, 4, 0.5], [-85, 12, 6, 5, 0.45], [-123, 48, 4, 6, 0.4], [144, -6, 5, 3, 0.5], [122, 13, 3, 5, 0.45], [138, 36, 4, 5, 0.4],
    [49, -18, 2, 6, 0.4], [172, -42, 4, 5, 0.35], [-45, -22, 3, 4, 0.3], [30, 50, 12, 6, 0.15], [150, -30, 3, 7, 0.25], [92, 25, 4, 3, 0.45], [34, 2, 5, 5, 0.1], [-72, 5, 4, 4, 0.3]];
  var MTN = [[86, 29, 15, 3.5, 1.0], [90, 33, 10, 5, 0.7], [-70, -20, 2.5, 22, 0.9], [-75, 2, 2.5, 10, 0.75], [-110, 45, 4, 15, 0.75], [10, 46.5, 5.5, 2, 0.85], [78, 42, 9, 2.5, 0.75],
    [39, 9, 4, 4, 0.65], [13, 63, 3, 6, 0.6], [60, 60, 2, 8, 0.5], [44, 42, 4, 1.5, 0.75], [-4, 32, 6, 2, 0.55], [52, 31, 5, 3, 0.55], [-80, 38, 3, 6, 0.3], [36, -3, 3, 6, 0.4],
    [-120, 40, 3, 8, 0.6], [100, 30, 5, 5, 0.6], [-150, 62, 8, 3, 0.7], [145, 60, 12, 5, 0.4], [170, -44, 3, 3, 0.6]];
  function gsum(list, lon, lat) {
    var s = 0;
    for (var i = 0; i < list.length; i++) {
      var g = list[i], dl = ((lon - g[0] + 540) % 360) - 180, dy = lat - g[1];
      var q = (dl * dl) / (g[2] * g[2]) + (dy * dy) / (g[3] * g[3]);
      if (q < 9) s += g[4] * Math.exp(-q);
    }
    return s;
  }
  // Base rainfall by latitude: wet at the equator, dry near 25 degrees, green in the temperate belts, cold at the poles.
  var LATM = [[0, 0.82], [6, 0.74], [12, 0.5], [18, 0.3], [25, 0.2], [32, 0.36], [40, 0.58], [50, 0.64], [58, 0.55], [66, 0.35], [75, 0.2], [90, 0.1]];
  function latMoist(a) {
    a = Math.abs(a);
    for (var i = 1; i < LATM.length; i++) if (a <= LATM[i][0]) { var p = LATM[i - 1], q = LATM[i]; return p[1] + (q[1] - p[1]) * (a - p[0]) / (q[0] - p[0]); }
    return 0.1;
  }
  // Colours by moisture: sand -> savanna -> bright green -> rainforest.
  var STOPS = [[0, 232, 200, 138], [0.14, 220, 186, 118], [0.28, 190, 172, 92], [0.42, 140, 168, 70], [0.56, 96, 164, 56], [0.7, 52, 144, 52], [0.86, 26, 116, 46], [1, 16, 96, 42]];
  function moistColor(m, out) {
    m = clamp(m, 0, 1);
    for (var i = 1; i < STOPS.length; i++) if (m <= STOPS[i][0]) {
      var a = STOPS[i - 1], b = STOPS[i], t = (m - a[0]) / (b[0] - a[0]);
      out[0] = a[1] + (b[1] - a[1]) * t; out[1] = a[2] + (b[2] - a[2]) * t; out[2] = a[3] + (b[3] - a[3]) * t; return;
    }
    out[0] = 16; out[1] = 96; out[2] = 42;
  }
 
  function boxBlur(src, w, h, r) {
    var tmp = new Float32Array(w * h), out = new Float32Array(w * h), n = 2 * r + 1, x, y, acc;
    for (y = 0; y < h; y++) {
      acc = 0;
      for (x = -r; x <= r; x++) acc += src[y * w + ((x + w) % w)];
      for (x = 0; x < w; x++) { tmp[y * w + x] = acc / n; acc += src[y * w + ((x + r + 1) % w)] - src[y * w + ((x - r + w) % w)]; }
    }
    for (x = 0; x < w; x++) {
      acc = 0;
      for (y = -r; y <= r; y++) acc += tmp[clamp(y, 0, h - 1) * w + x];
      for (y = 0; y < h; y++) { out[y * w + x] = acc / n; acc += tmp[clamp(y + r + 1, 0, h - 1) * w + x] - tmp[clamp(y - r, 0, h - 1) * w + x]; }
    }
    return out;
  }
 
  function buildTexture(features, done, onProgress) {
    var token = ++texBusy;
    var cvs = document.createElement("canvas"); cvs.width = TW; cvs.height = TH;
    var c2 = cvs.getContext("2d");
    var pr = d3.geoPath(d3.geoEquirectangular().scale(TW / (2 * Math.PI)).translate([TW / 2, TH / 2]), c2);
    c2.fillStyle = "#fff";
    c2.beginPath(); features.forEach(function (f) { pr(f); }); c2.fill();
    var px = c2.getImageData(0, 0, TW, TH).data, N = TW * TH, land = new Float32Array(N), i;
    for (i = 0; i < N; i++) land[i] = px[i * 4 + 3] > 127 ? 1 : 0;
    var shelf = boxBlur(boxBlur(land, TW, TH, 5), TW, TH, 5);
    var out = new Uint32Array(N), E = new Float32Array(N), M = new Float32Array(N);
    var col = [0, 0, 0], y = 0, CH = 32;
 
    function pass1() {
      var end = Math.min(TH, y + CH);
      for (; y < end; y++) {
        var lat = 90 - (y + 0.5) / TH * 180, v = y / TH;
        var lm = latMoist(lat);
        for (var x = 0; x < TW; x++) {
          var idx = y * TW + x;
          if (!land[idx]) continue;
          var lon = (x + 0.5) / TW * 360 - 180, u = x / TW;
          var nz = fbm(u, v, 10, 5, 4, 0) - 0.5;
          var mt = gsum(MTN, lon, lat);
          var e = clamp(mt * (0.8 + 0.5 * fbm(u, v, 40, 20, 3, 9)) + 0.18 * (fbm(u, v, 24, 12, 3, 5) - 0.4), 0, 1.3);
          var m = lm + gsum(DRY, lon, lat) + gsum(WET, lon, lat) + nz * 0.55 - e * 0.35;
          E[idx] = e; M[idx] = m;
        }
      }
      if (token !== texBusy) return;
      if (onProgress) onProgress(y / TH * 0.6);
      if (y < TH) setTimeout(pass1, 0); else { y = 0; setTimeout(pass2, 0); }
    }
    function pass2() {
      var end = Math.min(TH, y + CH);
      for (; y < end; y++) {
        var lat = 90 - (y + 0.5) / TH * 180, v = y / TH, alat = Math.abs(lat);
        for (var x = 0; x < TW; x++) {
          var idx = y * TW + x, u = x / TW, r, g, b, a;
          var lon = (x + 0.5) / TW * 360 - 180;
          if (land[idx]) {
            var m = M[idx], e = E[idx];
            moistColor(m, col); r = col[0]; g = col[1]; b = col[2];
            // cold lands: boreal forest, tundra, then ice
            if (alat > 58) { var k = clamp((alat - 58) / 16, 0, 1); r += (150 - r) * k * 0.7; g += (160 - g) * k * 0.7; b += (140 - b) * k * 0.7; }
            // bare rock on high ground, snow above that
            var rock = clamp((e - 0.35) / 0.4, 0, 1);
            r += (128 - r) * rock * 0.8; g += (116 - g) * rock * 0.8; b += (102 - b) * rock * 0.8;
            var snow = clamp((e - 0.72) / 0.25, 0, 1) * (0.7 + 0.3 * fbm(u, v, 60, 30, 2, 3));
            // Greenland and Antarctica are ice sheets
            var ice = 0;
            if (lat < -62) ice = 1; else if (lat < -58) ice = (-58 - lat) / 4;
            var gl = ((lon + 42) * (lon + 42)) / (26 * 26) + ((lat - 73) * (lat - 73)) / (11 * 11);
            if (gl < 1.3 && lat > 59 && lon > -75 && lon < -10) ice = Math.max(ice, clamp(1.4 - gl, 0, 1));
            var wsnow = clamp((alat - 72) / 8, 0, 1) * 0.8; // Arctic islands and coasts
            snow = Math.max(snow, ice, wsnow);
            // hill shading from the elevation field
            var eL = E[idx - (x > 0 ? 1 : 0)], eR = E[idx + (x < TW - 1 ? 1 : 0)], eU = E[idx - (y > 0 ? TW : 0)], eD = E[idx + (y < TH - 1 ? TW : 0)];
            var sh = 1 + clamp(((eL - eR) * 0.9 + (eU - eD) * 0.9) * 5, -0.35, 0.35) * (e > 0.05 ? 1 : 0);
            r *= sh; g *= sh; b *= sh;
            r += (244 - r) * snow; g += (248 - g) * snow; b += (252 - b) * snow;
            a = 255;
          } else {
            var sf = shelf[idx];
            var d = fbm(u, v, 8, 4, 3, 21);
            r = 3 + 6 * d; g = 24 + 24 * d; b = 62 + 40 * d;
            var coast = clamp(sf * 2.6, 0, 1);              // shallow water near land
            var tq = Math.pow(coast, 1.3);
            r += (22 - r) * tq; g += (150 - g) * tq; b += (178 - b) * tq;
            if (alat > 68) { var ci = clamp((alat - 68) / 10 + (fbm(u, v, 30, 15, 3, 4) - 0.5) * 1.2, 0, 1); if (alat > 80) ci = Math.max(ci, 0.9); r += (232 - r) * ci; g += (240 - g) * ci; b += (248 - b) * ci; }
            a = 254;
          }
          // soft baked clouds, thicker along the equator and the storm tracks
          var wgt = Math.exp(-(lat * lat) / 120) * 0.9 + Math.exp(-((alat - 50) * (alat - 50)) / 120) * 0.8 + 0.12;
          var cn = fbm(u, v, 7, 14, 5, 40), cl = clamp((cn - 0.5 + (wgt - 0.45) * 0.35) * 3.2, 0, 1) * 0.5;
          r += (255 - r) * cl; g += (255 - g) * cl; b += (255 - b) * cl;
          out[idx] = (a << 24) | (c8(b) << 16) | (c8(g) << 8) | c8(r);
        }
      }
      if (token !== texBusy) return;
      if (onProgress) onProgress(0.6 + y / TH * 0.4);
      if (y < TH) setTimeout(pass2, 0); else { E = M = null; done(out); }
    }
    pass1();
  }
 
  /* ================== The globe: orthographic view, drawn pixel by pixel ================== */
  var gEl = $("globe"), cv = $("cv"), ctx = cv.getContext("2d");
  var dpr = 1, gw = 1, gh = 1, cx = 0, cy = 0, R0 = 1;
  var view = { lon: 10, lat: 22, k: 1 };
  var LIGHT = (function () { var x = -0.35, y = 0.45, z = 0.82, n = Math.hypot(x, y, z); return [x / n, y / n, z / n]; })();
  var HALF = (function () { var x = LIGHT[0], y = LIGHT[1], z = LIGHT[2] + 1, n = Math.hypot(x, y, z); return [x / n, y / n, z / n]; })();
 
  var lo = [], loByCode = {}, hiByCode = {}, meshLo = null, meshHi = null, hasHi = false;
  var earthCv = document.createElement("canvas"), earthCtx = earthCv.getContext("2d");
  var earth = { key: "", q: 0, x0: 0, y0: 0, w: 0, h: 0, img: null };
  var starsCv = null;
  var texVersion = 0, dirty = true;
 
  function projFor() {
    return d3.geoOrthographic().rotate([-view.lon, -view.lat]).scale(R0 * view.k).translate([cx, cy]).clipAngle(90).precision(0.4);
  }
 
  function setSize() {
    var r = gEl.getBoundingClientRect();
    gw = Math.max(1, r.width); gh = Math.max(1, r.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(gw * dpr); cv.height = Math.round(gh * dpr);
    cx = gw / 2; cy = gh / 2 - (gh > 330 ? 6 : 0);
    R0 = Math.min(gw, gh) * 0.43;
    starsCv = null; earth.key = ""; dirty = true;
  }
  function makeStars() {
    starsCv = document.createElement("canvas"); starsCv.width = cv.width; starsCv.height = cv.height;
    var s = starsCv.getContext("2d"), seed = 7, n = Math.round(cv.width * cv.height / 5000);
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < n; i++) {
      var r = rnd(), a = 0.2 + rnd() * 0.7;
      s.fillStyle = r > 0.93 ? "rgba(190,215,255," + a + ")" : r > 0.88 ? "rgba(255,230,200," + a + ")" : "rgba(255,255,255," + (a * 0.7) + ")";
      var sz = r > 0.97 ? 2.2 : r > 0.85 ? 1.5 : 1;
      s.fillRect(rnd() * cv.width, rnd() * cv.height, sz * dpr * 0.8, sz * dpr * 0.8);
    }
  }
 
  /* ----- Earth pixels: for every screen pixel, find which spot on the texture sits under it ----- */
  function renderEarth(q, smooth) {
    var Rd = R0 * view.k * dpr, cxd = cx * dpr, cyd = cy * dpr, W = cv.width, H = cv.height;
    var x0 = Math.max(0, Math.floor(cxd - Rd)), x1 = Math.min(W, Math.ceil(cxd + Rd));
    var y0 = Math.max(0, Math.floor(cyd - Rd)), y1 = Math.min(H, Math.ceil(cyd + Rd));
    var w = Math.max(1, Math.ceil((x1 - x0) / q)), h = Math.max(1, Math.ceil((y1 - y0) / q));
    if (earthCv.width !== w || earthCv.height !== h) { earthCv.width = w; earthCv.height = h; earth.img = null; }
    if (!earth.img) earth.img = earthCtx.createImageData(w, h);
    var img = earth.img, out = new Uint32Array(img.data.buffer);
    var lam = view.lon * D2R, phi = view.lat * D2R, sl = Math.sin(lam), cl = Math.cos(lam), sp = Math.sin(phi), cp = Math.cos(phi);
    var ex = -sl, ey = cl, nx = -sp * cl, ny = -sp * sl, nz = cp, ccx = cp * cl, ccy = cp * sl, ccz = sp;
    var T = tex, hasT = !!T, TWm = TW - 1, THm = TH - 1, TWf = TW / (2 * Math.PI), THf = TH / Math.PI;
    var L0 = LIGHT[0], L1 = LIGHT[1], L2 = LIGHT[2], H0 = HALF[0], H1 = HALF[1], H2 = HALF[2];
    var i = 0, j, px, py, u, v, r2, z, pxx, pyy, pzz, lat, lon, tx, ty, t, nl, spec, haze, r, g, b, flag, shade, k2;
    for (j = 0; j < h; j++) {
      py = y0 + (j + 0.5) * q; v = (cyd - py) / Rd;
      for (var ii = 0; ii < w; ii++, i++) {
        px = x0 + (ii + 0.5) * q; u = (px - cxd) / Rd;
        r2 = u * u + v * v;
        if (r2 >= 1) { out[i] = 0; continue; }
        z = Math.sqrt(1 - r2);
        pxx = u * ex + v * nx + z * ccx; pyy = u * ey + v * ny + z * ccy; pzz = v * nz + z * ccz;
        nl = u * L0 + v * L1 + z * L2;
        if (!hasT) { r = 6; g = 30; b = 70; flag = 254; }
        else {
          lat = Math.asin(pzz > 1 ? 1 : pzz < -1 ? -1 : pzz); lon = Math.atan2(pyy, pxx);
          tx = (lon + Math.PI) * TWf; ty = (Math.PI / 2 - lat) * THf;
          var ix = tx | 0, iy = ty | 0; if (ix > TWm) ix = TWm; if (iy > THm) iy = THm;
          t = T[iy * TW + ix]; flag = t >>> 24;
          if (smooth) {
            var fx = tx - ix, fy = ty - iy, ix2 = ix === TWm ? 0 : ix + 1, iy2 = iy === THm ? iy : iy + 1;
            var t1 = T[iy * TW + ix2], t2 = T[iy2 * TW + ix], t3 = T[iy2 * TW + ix2];
            var w0 = (1 - fx) * (1 - fy), w1 = fx * (1 - fy), w2 = (1 - fx) * fy, w3 = fx * fy;
            r = (t & 255) * w0 + (t1 & 255) * w1 + (t2 & 255) * w2 + (t3 & 255) * w3;
            g = ((t >> 8) & 255) * w0 + ((t1 >> 8) & 255) * w1 + ((t2 >> 8) & 255) * w2 + ((t3 >> 8) & 255) * w3;
            b = ((t >> 16) & 255) * w0 + ((t1 >> 16) & 255) * w1 + ((t2 >> 16) & 255) * w2 + ((t3 >> 16) & 255) * w3;
          } else { r = t & 255; g = (t >> 8) & 255; b = (t >> 16) & 255; }
        }
        // light: bright everywhere, a touch brighter toward the light, softly darker at the edge
        shade = 0.78 + 0.34 * (nl > 0 ? nl : 0) + 0.1 * z;
        r *= shade; g *= shade; b *= shade;
        if (flag === 254) {
          var dd = u * H0 + v * H1 + z * H2;
          if (dd > 0.9) { spec = Math.pow((dd - 0.9) * 10, 2.2) * 110; r += spec * 0.9; g += spec; b += spec; }
        }
        // blue haze near the rim (looking through more atmosphere)
        k2 = 1 - z; haze = k2 * k2 * k2 * 1.15; if (haze > 0.75) haze = 0.75;
        r += (96 - r) * haze; g += (170 - g) * haze; b += (255 - b) * haze;
        out[i] = (255 << 24) | ((b > 255 ? 255 : b | 0) << 16) | ((g > 255 ? 255 : g | 0) << 8) | (r > 255 ? 255 : r | 0);
      }
    }
    earthCtx.putImageData(img, 0, 0);
    earth.x0 = x0; earth.y0 = y0; earth.w = w; earth.h = h; earth.q = q;
  }
  function earthKeyNow(q, smooth) {
    return [view.lon.toFixed(3), view.lat.toFixed(3), view.k.toFixed(3), cv.width, cv.height, texVersion, q, smooth ? 1 : 0].join("|");
  }
  function ensureEarth(level) {
    var Rd = R0 * view.k * dpr, area = Math.min(cv.width, 2 * Rd) * Math.min(cv.height, 2 * Rd);
    var budget = [110000, 260000, 900000][level];
    var q = Math.max(1, Math.ceil(Math.sqrt(area / budget)));
    var smooth = level === 2 && q === 1;
    var key = earthKeyNow(q, smooth);
    if (key !== earth.key) { renderEarth(q, smooth); earth.key = key; }
  }
 
  /* ----- Overlays: colour tints, borders, markers ----- */
  var TINT = ["rgba(255,59,78,0.42)", "rgba(255,167,51,0.26)", "rgba(111,143,184,0.11)"];
  var markerPts = [];
  var geoCache = {};
  function mainPart(f) {
    var g = f.geometry;
    if (g && g.type === "MultiPolygon") {
      var best = null, ba = -1;
      g.coordinates.forEach(function (poly) { var a = d3.geoArea({ type: "Polygon", coordinates: poly }); if (a > ba) { ba = a; best = poly; } });
      return { type: "Feature", properties: f.properties, geometry: { type: "Polygon", coordinates: best } };
    }
    return f;
  }
  function geomInfo(code) {
    if (geoCache[code]) return geoCache[code];
    var f = loByCode[code]; if (!f || !f.geometry) return null;
    var part = mainPart(f), c = d3.geoCentroid(part), b = d3.geoBounds(part);
    if (!isFinite(c[0]) || !isFinite(b[0][0])) return null;
    var dl = b[1][0] - b[0][0]; if (dl < 0) dl += 360;
    geoCache[code] = { ll: c, theta: Math.max(dl * Math.cos(c[1] * D2R), b[1][1] - b[0][1], 1) };
    return geoCache[code];
  }
  function featFor(code, idle) { return idle && hiByCode[code] ? hiByCode[code] : loByCode[code]; }
 
  function drawOverlays(idle, tNow) {
    var proj = projFor(), path = d3.geoPath(proj, ctx);
    ctx.lineJoin = "round";
    // tints by importance
    var codes = Object.keys(news), c, i, f, t;
    for (i = 0; i < codes.length; i++) {
      c = codes[i]; t = bestTier(c); f = featFor(c, idle);
      if (t < 0 || !f) continue;
      ctx.beginPath(); path(f); ctx.fillStyle = TINT[t]; ctx.fill();
    }
    // borders
    var mesh = idle && meshHi ? meshHi : meshLo;
    if (mesh) { ctx.beginPath(); path(mesh); ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.lineWidth = 0.7; ctx.stroke(); }
    // red countries get a glowing edge; explored ones get a gold edge
    for (i = 0; i < codes.length; i++) {
      c = codes[i]; f = featFor(c, idle); if (!f) continue;
      var tier = bestTier(c);
      if (tier === 0) { ctx.beginPath(); path(f); ctx.strokeStyle = "rgba(255,70,90,0.95)"; ctx.lineWidth = 1.6; ctx.stroke(); }
      if (save.explored[c] && tier >= 0) { ctx.beginPath(); path(f); ctx.strokeStyle = "rgba(245,196,81,0.95)"; ctx.lineWidth = tier === 0 ? 2.8 : 1.6; ctx.setLineDash(tier === 0 ? [5, 3] : []); ctx.stroke(); ctx.setLineDash([]); }
    }
    if (selected && featFor(selected, idle)) {
      f = featFor(selected, idle);
      ctx.beginPath(); path(f); ctx.fillStyle = "rgba(255,255,255,0.2)"; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
    }
    if (hoverCode && hoverCode !== selected && featFor(hoverCode, idle)) {
      ctx.beginPath(); path(featFor(hoverCode, idle)); ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fill();
    }
    // markers: biggest and reddest on top
    markerPts = [];
    var center = [view.lon, view.lat], list = [];
    codes.forEach(function (code) {
      var tr = bestTier(code); if (tr < 0) return;
      var info = geomInfo(code); if (!info) return;
      if (d3.geoDistance(center, info.ll) > 1.45) return;
      var p = proj(info.ll); if (!p) return;
      list.push({ code: code, x: p[0], y: p[1], tier: tr });
    });
    list.sort(function (a, b) { return b.tier - a.tier; });
    list.forEach(function (m) {
      var rad = m.tier === 0 ? 6 : m.tier === 1 ? 4.8 : 3.4, col = m.tier === 0 ? "255,59,78" : m.tier === 1 ? "255,167,51" : "130,165,210";
      var allRead = unreadCount(m.code) === 0;
      if (m.tier < 2 || selected === m.code) {
        var gr = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, rad * (m.tier === 0 ? 4.5 : 3));
        gr.addColorStop(0, "rgba(" + col + "," + (m.tier === 0 ? 0.65 : 0.4) + ")"); gr.addColorStop(1, "rgba(" + col + ",0)");
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(m.x, m.y, rad * (m.tier === 0 ? 4.5 : 3), 0, 6.283); ctx.fill();
      }
      if (m.tier === 0 && !reduceMotion) {
        var ph = ((tNow + hue(m.code) * 7) % 1800) / 1800;
        ctx.beginPath(); ctx.arc(m.x, m.y, rad + ph * 16, 0, 6.283); ctx.strokeStyle = "rgba(" + col + "," + (0.85 * (1 - ph)) + ")"; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(m.x, m.y, rad, 0, 6.283);
      if (allRead && m.tier > 0) { ctx.fillStyle = "rgba(4,10,20,0.85)"; ctx.fill(); ctx.strokeStyle = "rgb(" + col + ")"; ctx.lineWidth = 1.6; ctx.stroke(); }
      else { ctx.fillStyle = "rgb(" + col + ")"; ctx.fill(); ctx.strokeStyle = m.tier === 0 ? "#fff" : "rgba(4,10,20,0.9)"; ctx.lineWidth = m.tier === 0 ? 1.6 : 1.2; ctx.stroke(); }
      markerPts.push(m);
    });
  }
 
  function draw(level, tNow) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (!starsCv) makeStars();
    ctx.drawImage(starsCv, 0, 0);
    var Rd = R0 * view.k * dpr, cxd = cx * dpr, cyd = cy * dpr;
    // atmosphere glow outside the planet
    var ag = ctx.createRadialGradient(cxd, cyd, Rd * 0.97, cxd, cyd, Rd * 1.22);
    ag.addColorStop(0, "rgba(110,175,255,0.55)"); ag.addColorStop(0.35, "rgba(70,130,235,0.2)"); ag.addColorStop(1, "rgba(40,90,200,0)");
    ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(cxd, cyd, Rd * 1.22, 0, 6.283); ctx.fill();
    ensureEarth(level);
    ctx.save();
    ctx.beginPath(); ctx.arc(cxd, cyd, Rd, 0, 6.283); ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(earthCv, earth.x0, earth.y0, earth.w * earth.q, earth.h * earth.q);
    ctx.restore();
    // thin bright rim
    var rg = ctx.createRadialGradient(cxd, cyd, Rd * 0.9, cxd, cyd, Rd);
    rg.addColorStop(0, "rgba(140,200,255,0)"); rg.addColorStop(1, "rgba(150,210,255,0.3)");
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cxd, cyd, Rd, 0, 6.283); ctx.fill();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawOverlays(level === 2 && hasHi, tNow);
    return level === 2;
  }
 
  /* ================== Loading the map shapes ================== */
  var hoverCode = null;
  function codeOf(f, idx) {
    var id = f.id == null ? "" : String(f.id); if (id) id = id.padStart(3, "0");
    return NUM[id] || ("#" + (id || (f.properties && f.properties.name) || idx));
  }
  function getJSON(urls, i, ok, fail) {
    if (i >= urls.length) { fail(); return; }
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 40000) : 0;
    fetch(urls[i], ctl ? { signal: ctl.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error("status " + r.status); return r.json(); })
      .then(function (j) { clearTimeout(timer); ok(j); })
      .catch(function () { clearTimeout(timer); getJSON(urls, i + 1, ok, fail); });
  }
  function startPaint(feats) {
    var p = $("paint"); p.hidden = false;
    buildTexture(feats, function (t) {
      tex = t; texVersion++; dirty = true; p.hidden = true;
    }, function (f) { p.textContent = "Painting the planet " + Math.round(f * 100) + "%"; });
  }
  function onLo(topo) {
    var fc = topojson.feature(topo, topo.objects.countries);
    lo = (fc.features || []).map(function (f, i) { return { code: codeOf(f, i), f: f, b: d3.geoBounds(f) }; });
    lo.forEach(function (e) { loByCode[e.code] = e.f; });
    featByCode = loByCode;
    meshLo = topojson.mesh(topo, topo.objects.countries, function (a, b) { return a !== b; });
    atlasReady = true; $("loader").hidden = true;
    startPaint(lo.map(function (e) { return e.f; }));
    onAtlasReady();
    getJSON(ATLAS_50, 0, onHi, function () { /* the lighter map stays */ });
  }
  function onHi(topo) {
    var fc = topojson.feature(topo, topo.objects.countries), feats = fc.features || [];
    feats.forEach(function (f, i) { hiByCode[codeOf(f, i)] = f; });
    meshHi = topojson.mesh(topo, topo.objects.countries, function (a, b) { return a !== b; });
    hasHi = true; dirty = true; earth.key = "";
    startPaint(feats);
  }
  function showMapError(msg) { var l = $("loader"); l.classList.add("err"); $("loaderText").textContent = msg; }
  function loadAtlas() {
    if (typeof d3 === "undefined" || typeof topojson === "undefined") { showMapError("The map tools could not load. Check your connection and reload the page."); return; }
    getJSON(ATLAS_110, 0, onLo, function () { showMapError("The map shapes could not load. Check your connection and reload the page."); });
  }
 
  /* ================== Hit tests ================== */
  function countryAt(x, y) {
    var proj = projFor(), ll = proj.invert([x, y]);
    if (!ll || !isFinite(ll[0])) return null;
    if (d3.geoDistance([view.lon, view.lat], ll) > 1.5707) return null;
    var lon = ll[0];
    for (var i = 0; i < lo.length; i++) {
      var b = lo[i].b, inLon = b[0][0] <= b[1][0] ? (lon >= b[0][0] && lon <= b[1][0]) : (lon >= b[0][0] || lon <= b[1][0]);
      if (!inLon || ll[1] < b[0][1] || ll[1] > b[1][1]) continue;
      if (d3.geoContains(lo[i].f, ll)) return lo[i].code;
    }
    return null;
  }
  function pick(x, y) {
    var best = null, bd = 17;
    markerPts.forEach(function (m) { var d = Math.hypot(m.x - x, m.y - y) - (m.tier === 0 ? 3 : 0); if (d < bd) { bd = d; best = m.code; } });
    return best || countryAt(x, y);
  }
 
  /* ================== Motion: drag, momentum, spin, fly-to ================== */
  var vel = { lon: 0, lat: 0 }, dragging = false, anim = null, autoSpin = !reduceMotion, resumeAt = 0, lastT = 0, lastDraw = 0, lastSharp = false, activeUntil = 0;
  var pointers = {}, tap = null, lastMoveT = 0, pinch = 0;
  function normLon() { while (view.lon > 180) view.lon -= 360; while (view.lon < -180) view.lon += 360; }
  function flyTo(t, dur) {
    var dl = ((t.lon - view.lon + 540) % 360) - 180;
    if (reduceMotion) { view.lon += dl; view.lat = t.lat; view.k = t.k; normLon(); dirty = true; return; }
    anim = { f: { lon: view.lon, lat: view.lat, k: view.k }, dl: dl, t: t, s: performance.now(), d: dur || 950 };
    vel.lon = vel.lat = 0;
  }
  function flyToCountry(code) {
    var info = geomInfo(code); if (!info) return;
    flyTo({ lon: info.ll[0], lat: clamp(info.ll[1], -65, 65), k: clamp(66 / info.theta, 1, 4.2) });
  }
  function flyHome() { flyTo({ lon: view.lon, lat: clamp(view.lat, -10, 40), k: 1 }); }
  function hasRed() { var c = Object.keys(news); for (var i = 0; i < c.length; i++) if (bestTier(c[i]) === 0) return true; return false; }
  var redNow = false;
 
  function frame(now) {
    var dt = Math.min(64, now - (lastT || now)); lastT = now;
    var level = 2, active = false;
    if (anim) {
      var k = Math.min(1, (now - anim.s) / anim.d), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      view.lon = anim.f.lon + anim.dl * e; view.lat = anim.f.lat + (anim.t.lat - anim.f.lat) * e;
      view.k = anim.f.k * Math.pow(anim.t.k / anim.f.k, e); normLon();
      active = true; level = 0; if (k >= 1) anim = null;
    } else if (dragging) { level = 0; active = true; }
    else if (Math.abs(vel.lon) + Math.abs(vel.lat) > 0.004) {
      view.lon += vel.lon * dt; view.lat = clamp(view.lat + vel.lat * dt, -85, 85); normLon();
      var f = Math.pow(0.94, dt / 16.7); vel.lon *= f; vel.lat *= f; level = 0; active = true;
    } else if (autoSpin && !selected && now > resumeAt && !document.hidden) {
      view.lon -= 3.2 * dt / 1000; normLon(); level = 1; active = true;
    }
    if (now < activeUntil) { level = 0; active = true; }
    if (active || dirty || !lastSharp || (redNow && now - lastDraw > 33)) {
      lastSharp = draw(level, now); dirty = false; lastDraw = now;
    }
    requestAnimationFrame(frame);
  }
  function local(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
 
  cv.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    pointers[e.pointerId] = local(e); anim = null; vel.lon = vel.lat = 0; resumeAt = Infinity;
    var ids = Object.keys(pointers);
    if (ids.length === 1) { dragging = true; tap = { x: e.clientX, y: e.clientY, moved: false }; lastMoveT = performance.now(); }
    else { if (tap) tap.moved = true; var a = pointers[ids[0]], b = pointers[ids[1]]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
    setHover(null);
  });
  var hoverPending = null;
  cv.addEventListener("pointermove", function (e) {
    var cur = local(e), prev = pointers[e.pointerId];
    if (!prev) {
      if (e.pointerType === "mouse" && !hoverPending) {
        hoverPending = cur;
        requestAnimationFrame(function () { var p = hoverPending; hoverPending = null; if (!dragging && p) setHover(countryAt(p.x, p.y), p); });
      }
      return;
    }
    var ids = Object.keys(pointers), now = performance.now();
    if (ids.length === 1) {
      if (tap && !tap.moved && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 6) tap.moved = true;
      if (tap && tap.moved) {
        var R = R0 * view.k, dx = cur.x - prev.x, dy = cur.y - prev.y, dts = Math.max(1, now - lastMoveT);
        view.lon -= dx / R * 57.2958; view.lat = clamp(view.lat + dy / R * 57.2958, -85, 85); normLon();
        vel.lon = 0.6 * (-dx / R * 57.2958 / dts) + 0.4 * vel.lon; vel.lat = 0.6 * (dy / R * 57.2958 / dts) + 0.4 * vel.lat;
        lastMoveT = now; setHover(null);
      }
    } else if (ids.length === 2) {
      pointers[e.pointerId] = cur;
      var a = pointers[ids[0]], b = pointers[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch > 0 && d > 0) view.k = clamp(view.k * d / pinch, 0.7, 4.5);
      pinch = d; activeUntil = now + 120; return;
    }
    pointers[e.pointerId] = cur;
  });
  function endPointer(e) {
    if (!pointers[e.pointerId]) return;
    var p = pointers[e.pointerId]; delete pointers[e.pointerId];
    if (Object.keys(pointers).length === 0) {
      dragging = false; resumeAt = performance.now() + 5000;
      if (performance.now() - lastMoveT > 90) vel.lon = vel.lat = 0;
      if (tap && !tap.moved && e.type === "pointerup") { var c = pick(p.x, p.y); if (c) selectCountry(c); else if (selected) selectCountry(null); }
      tap = null;
    }
  }
  cv.addEventListener("pointerup", endPointer);
  cv.addEventListener("pointercancel", endPointer);
  cv.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") setHover(null); });
  cv.addEventListener("dblclick", function (e) { var p = local(e); var c = countryAt(p.x, p.y); if (c) selectCountry(c); });
  cv.addEventListener("wheel", function (e) {
    e.preventDefault();
    var dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    view.k = clamp(view.k * Math.exp(-dy * 0.0015), 0.7, 4.5); activeUntil = performance.now() + 140; anim = null;
  }, { passive: false });
  $("zoomIn").addEventListener("click", function () { flyTo({ lon: view.lon, lat: view.lat, k: clamp(view.k * 1.6, 0.7, 4.5) }, 450); });
  $("zoomOut").addEventListener("click", function () { flyTo({ lon: view.lon, lat: view.lat, k: clamp(view.k / 1.6, 0.7, 4.5) }, 450); });
  $("spinBtn").addEventListener("click", function () { autoSpin = !autoSpin; this.classList.toggle("on", autoSpin); resumeAt = 0; });
 
  var tip = $("tip"), tipFor = null;
  function setHover(code, p) {
    if (hoverCode !== code) { hoverCode = code; dirty = true; }
    if (!code) { tip.classList.remove("show"); return; }
    var l = visible(code);
    $("tipName").textContent = nameOf(code);
    $("tipSub").textContent = !news[code] ? "No feed yet" : l.length ? l.length + " stories, top one " + ["breaking", "developing", "latest"][l.reduce(function (m, s) { return Math.min(m, s.tier); }, 3)] : "Nothing in this category";
    tip.style.left = clamp(p.x + 14, 8, gw - 250) + "px"; tip.style.top = clamp(p.y + 16, 8, gh - 60) + "px";
    tip.classList.add("show");
  }
  if (window.ResizeObserver) new ResizeObserver(setSize).observe(gEl); else window.addEventListener("resize", setSize);
 
  /* ================== Status, ticker, category bar ================== */
  var TIER_NAME = ["Breaking", "Developing", "Latest"];
  function renderStatus() {
    var chip = $("statusChip");
    chip.classList.toggle("live", mode === "live");
    $("statusText").textContent = mode === "live" ? "Live" : mode === "sample" ? "Sample data" : "Connecting";
    var upd = "";
    if (mode === "live" && updatedAt) upd = "updated " + ago(Math.max(1, Math.round((Date.now() - Date.parse(updatedAt)) / 60000)));
    $("updatedText").textContent = upd;
    var note = $("noteText");
    if (mode === "live") note.textContent = creditText || "Tap a story to read it on the outlet's own site.";
    else if (mode === "sample") note.textContent = "Live news is not available right now. These are sample headlines that show the layout.";
    else note.textContent = "Loading the latest stories.";
  }
  function renderTicker() {
    var box = $("ticker"), track = $("tkTrack");
    while (track.firstChild) track.removeChild(track.firstChild);
    var items = allStories().sort(function (a, b) { return b.story.score - a.story.score; }).slice(0, 14);
    if (!items.length) { box.hidden = true; return; }
    box.hidden = false;
    for (var p = 0; p < 2; p++) {
      var half = make("div"); half.style.display = "flex";
      if (p === 1) half.setAttribute("aria-hidden", "true");
      items.forEach(function (it) {
        var b = make("button", "tk t" + it.story.tier); b.type = "button"; if (p === 1) b.tabIndex = -1;
        b.appendChild(make("i", "pip t" + it.story.tier));
        b.appendChild(make("b", null, nameOf(it.code)));
        var t = make("span", "t", it.story.title); t.setAttribute("dir", "auto"); b.appendChild(t);
        b.addEventListener("click", function () { selectCountry(it.code); });
        half.appendChild(b);
      });
      track.appendChild(half);
    }
    track.style.setProperty("--dur", Math.max(60, items.length * 7) + "s");
  }
  function renderCats() {
    var box = $("cats"), counts = { all: 0 };
    Object.keys(news).forEach(function (c) { news[c].forEach(function (s) { counts.all++; counts[s.cat] = (counts[s.cat] || 0) + 1; }); });
    box.textContent = "";
    CATS.forEach(function (c) {
      if (c.id !== "all" && !counts[c.id]) return;
      var b = make("button", "cat" + (c.id === catFilter ? " on" : "") + (c.id === "crisis" ? " crisis" : ""));
      b.type = "button"; b.appendChild(document.createTextNode(c.name)); b.appendChild(make("i", null, String(counts[c.id] || 0)));
      b.addEventListener("click", function () { setCat(c.id); });
      box.appendChild(b);
    });
  }
  function setCat(id) {
    catFilter = id; renderCats(); renderTicker(); renderPanel(false); dirty = true; redNow = hasRed();
    var on = $("cats").querySelector(".on"); if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) { /* ignore */ } }
  }
 
  /* ================== Panel ================== */
  var titleEl = $("panelTitle"), subEl = $("panelSub"), bodyEl = $("panelBody"), chipsEl = $("panelChips"), backBtn = $("backBtn");
 
  function storyCard(item, asLink, index) {
    var s = item.story, m = mins(s);
    var el = asLink ? make("a", "card") : make("button", "card");
    el.classList.add("t" + s.tier);
    if (save.read[s.url]) el.classList.add("read");
    el.style.setProperty("--i", String(Math.min(index, 12)));
    if (asLink) { el.href = s.url; el.target = "_blank"; el.rel = "noopener noreferrer"; el.addEventListener("click", function () { markRead(s.url, item.code, el); }); }
    else { el.type = "button"; el.addEventListener("click", function () { selectCountry(item.code); }); }
    var av = make("span", "av", initials(s.source || nameOf(item.code))); av.style.setProperty("--h", String(hue(s.source || item.code)));
    var body = make("span", "cbody"), meta = make("span", "meta");
    if (s.tier === 0) meta.appendChild(make("span", "badge t0", "Breaking"));
    else if (s.tier === 1) meta.appendChild(make("span", "badge t1", "Developing"));
    if (asLink) meta.appendChild(make("span", "src", s.source || "News"));
    else { meta.appendChild(make("span", "code", item.code.charAt(0) === "#" ? "--" : item.code)); meta.appendChild(make("span", "src", nameOf(item.code))); }
    meta.appendChild(make("span", null, ago(m)));
    if (s.n > 1) meta.appendChild(make("span", null, s.n + " outlets"));
    if (catFilter === "all" && s.tier < 2) meta.appendChild(make("span", "badge bcat", CAT_NAME[s.cat]));
    var title = make("span", "title", s.title); title.setAttribute("dir", "auto");
    body.appendChild(meta); body.appendChild(title);
    el.appendChild(av); el.appendChild(body); el.appendChild(make("i", "unread-dot"));
    return el;
  }
  function renderWorld(keepScroll) {
    var top = bodyEl.scrollTop;
    while (bodyEl.firstChild) bodyEl.removeChild(bodyEl.firstChild);
    chipsEl.textContent = ""; backBtn.hidden = true; $("sorter").hidden = false;
    titleEl.textContent = catFilter === "all" ? "Top stories" : CAT_NAME[catFilter];
    var total = totalCountries();
    if (mode === "loading" && !total) { subEl.textContent = "Loading the latest stories"; return; }
    var list = allStories();
    var red = list.filter(function (x) { return x.story.tier === 0; }).length;
    subEl.textContent = red ? red + " breaking now. " + total + " countries with stories." : total + " countries with stories. Spin the globe or tap a story.";
    var done = exploredCount();
    var q = make("div", "quest"), row = make("div", "quest-row"), txt = make("div");
    txt.appendChild(make("b", null, done >= total && total ? "Every country explored" : "Explored " + done + " of " + total));
    txt.appendChild(make("small", null, done >= total && total ? "New stories keep arriving. Check back soon." : "Open a country to add a gold ring to your globe."));
    row.appendChild(txt);
    var btn = make("button", "btn"); btn.type = "button";
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>';
    btn.appendChild(document.createTextNode("Surprise me")); btn.addEventListener("click", surprise);
    row.appendChild(btn); q.appendChild(row);
    var bar = make("div", "bar"), fill = make("i"); fill.style.width = (total ? Math.round(done / total * 100) : 0) + "%"; bar.appendChild(fill); q.appendChild(bar);
    if (total) bodyEl.appendChild(q);
    if (!list.length && total) bodyEl.appendChild(make("p", "empty", "No stories in this category right now. Try another one."));
    list.slice(0, 14).forEach(function (it, i) { bodyEl.appendChild(storyCard(it, false, i + 1)); });
    if (keepScroll) bodyEl.scrollTop = top;
    renderProgress();
  }
  function renderCountry(code, keepScroll) {
    var top = bodyEl.scrollTop;
    while (bodyEl.firstChild) bodyEl.removeChild(bodyEl.firstChild);
    chipsEl.textContent = ""; backBtn.hidden = false;
    var name = nameOf(code); titleEl.textContent = name;
    var all = news[code];
    if (!all || !all.length) { subEl.textContent = "No stories yet"; $("sorter").hidden = true; bodyEl.appendChild(make("p", "empty", "There is no news feed for " + name + " yet. Countries with a colored glow have stories.")); return; }
    $("sorter").hidden = false;
    var list = all.filter(pass).slice().sort(function (a, b) { return sortMode === "new" ? b.t - a.t : b.score - a.score; });
    subEl.textContent = list.length + " of " + all.length + " stories. Newest " + ago(mins(all.slice().sort(function (a, b) { return b.t - a.t; })[0])) + ".";
    var un = unreadCount(code);
    chipsEl.appendChild(un ? make("span", "tagchip hot", un + " unread") : make("span", "tagchip", "All read"));
    if (save.explored[code]) chipsEl.appendChild(make("span", "tagchip gold", "Explored"));
    if (catFilter !== "all") chipsEl.appendChild(make("span", "tagchip", CAT_NAME[catFilter]));
    if (!list.length) bodyEl.appendChild(make("p", "empty", "No " + CAT_NAME[catFilter] + " stories here. Pick All to see everything."));
    list.forEach(function (s, i) { bodyEl.appendChild(storyCard({ code: code, story: s }, true, i)); });
    if (keepScroll) bodyEl.scrollTop = top;
  }
  function renderPanel(keepScroll) { if (selected) renderCountry(selected, keepScroll); else renderWorld(keepScroll); }
  function renderProgress() {
    var chip = $("streakChip"); chip.hidden = !(save.streak >= 1);
    $("streakText").textContent = String(save.streak); chip.title = "Days in a row you opened the atlas. Best: " + save.best;
    var bar = document.querySelector(".quest .bar i"); if (bar) { var t = totalCountries(); bar.style.width = (t ? Math.round(exploredCount() / t * 100) : 0) + "%"; }
  }
  document.querySelectorAll("#sorter button").forEach(function (b) {
    b.addEventListener("click", function () {
      sortMode = b.getAttribute("data-s");
      document.querySelectorAll("#sorter button").forEach(function (x) { x.classList.toggle("on", x === b); });
      renderPanel(false);
    });
  });
 
  /* ================== Rewards ================== */
  var MILESTONES = [1, 5, 10, 20, 30, 40];
  function checkMilestones() {
    var done = exploredCount(), total = totalCountries(), msg = "";
    if (total >= 5 && done === total && !save.ms.all) { save.ms.all = 1; msg = "Every country explored. You have seen the whole globe."; }
    else MILESTONES.forEach(function (n) { if (done >= n && !save.ms["m" + n]) { save.ms["m" + n] = 1; msg = n === 1 ? "First stop. Your globe has its first gold ring." : n + " countries explored."; } });
    if (msg) { toast(msg); burst(); }
  }
  function markExplored(code) {
    if (!news[code] || save.explored[code]) return;
    save.explored[code] = Date.now(); persist(); dirty = true; checkMilestones(); renderProgress();
  }
  function markRead(url, code, el) {
    if (save.read[url]) return;
    save.read[url] = Date.now(); persist(); if (el) el.classList.add("read"); dirty = true;
    var un = unreadCount(code);
    if (selected === code) {
      chipsEl.textContent = ""; chipsEl.appendChild(un ? make("span", "tagchip hot", un + " unread") : make("span", "tagchip", "All read"));
      if (save.explored[code]) chipsEl.appendChild(make("span", "tagchip gold", "Explored"));
      if (!un) toast("All caught up in " + nameOf(code));
    }
  }
  function surprise() {
    var codes = Object.keys(news).filter(function (c) { return visible(c).length && geomInfo(c); });
    if (!codes.length) return;
    var pool = codes.filter(function (c) { return !save.explored[c]; });
    if (!pool.length) pool = codes.filter(function (c) { return unreadCount(c) > 0; });
    if (!pool.length) pool = codes;
    if (pool.length > 1 && selected) pool = pool.filter(function (c) { return c !== selected; });
    selectCountry(pool[Math.floor(Math.random() * pool.length)]);
  }
 
  /* ================== Selecting ================== */
  function selectCountry(code, fromHash) {
    setHover(null);
    selected = code && (news[code] || loByCode[code]) ? code : null;
    if (selected) { flyToCountry(selected); markExplored(selected); }
    else { flyHome(); resumeAt = performance.now() + 5000; }
    dirty = true; renderPanel(false);
    if (!fromHash) { try { history.replaceState(null, "", selected && /^[A-Z]{2}$/.test(selected) ? "#" + selected : location.pathname + location.search); } catch (e) { /* ignore */ } }
  }
  function onHash() {
    var h = (location.hash || "").replace("#", "").toUpperCase();
    if (h && loByCode[h]) selectCountry(h, true); else if (!h && selected) selectCountry(null, true);
  }
  function onAtlasReady() { dirty = true; renderPanel(true); redNow = hasRed(); }
  backBtn.addEventListener("click", function () { selectCountry(null); });
  window.addEventListener("hashchange", onHash);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && selected) selectCountry(null);
    else if ((e.key === "s" || e.key === "S") && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|textarea|select/i.test((e.target && e.target.tagName) || "")) surprise();
  });
 
  /* ================== News ================== */
  var SAMPLE = ["Parliament debates new budget plan", "Storm warning issued for coastal regions", "Central bank holds interest rates steady", "National team names squad for next fixture", "Rail strike enters second day", "Health ministry opens vaccination drive", "Court hears appeal in landmark case", "Harvest forecast lifts farm exports", "Talks resume on regional energy deal", "City opens new metro line to the airport", "Breaking: earthquake shakes northern region", "New film festival opens with record crowds", "Tech startup unveils AI assistant for schools"];
  function makeSample() {
    var out = {};
    Object.keys(NUM).forEach(function (id) {
      var code = NUM[id], h = hue(code) * 7 + code.charCodeAt(0), count = 2 + (h % 4), newest = 2 + (h % 330);
      out[code] = [];
      for (var i = 0; i < count; i++) out[code].push({ title: SAMPLE[(h + i * 3) % SAMPLE.length], source: ["Sample Wire", "Sample Daily", "Sample Press", "Sample Times"][(h + i) % 4], url: "https://example.com/" + code + i, t: Date.now() - (newest + i * (25 + ((h >> 2) + i * 7) % 90)) * 60000 });
    });
    return out;
  }
  function convert(countries) {
    var out = {};
    Object.keys(countries || {}).forEach(function (code) {
      if (!Array.isArray(countries[code])) return;
      var list = countries[code].filter(function (a) { return a && a.title && typeof a.url === "string" && /^https?:\/\//i.test(a.url); }).map(function (a) {
        var t = Date.parse(a.publishedAt); return { title: String(a.title), source: String(a.source || ""), url: a.url, t: isNaN(t) ? Date.now() : t };
      });
      if (!list.length) return;
      scoreCountry(list);
      list.sort(function (x, y) { return y.score - x.score; });
      out[code] = list;
    });
    return out;
  }
  function applyNews(data, newMode) {
    news = data; mode = newMode;
    renderStatus(); renderCats(); renderTicker(); renderPanel(true); renderProgress();
    redNow = hasRed(); dirty = true;
  }
  var greeted = false;
  function loadNews() {
    return fetch("headlines.json?t=" + Date.now())
      .then(function (res) { if (!res.ok) throw new Error("status " + res.status); return res.json(); })
      .then(function (json) {
        var data = convert(json.countries);
        if (!Object.keys(data).length) throw new Error("no stories yet");
        if (mode === "live" && json.updatedAt === updatedAt) { renderStatus(); return; }
        updatedAt = json.updatedAt; creditText = typeof json.credit === "string" ? json.credit : "";
        applyNews(data, "live");
        if (!greeted) { greeted = true; if (streakNews) setTimeout(function () { toast(streakNews + ". Welcome back."); }, 900); if (location.hash) onHash(); }
      })
      .catch(function () { if (mode !== "live") applyNews(makeSample(), "sample"); });
  }
 
  /* ================== Start ================== */
  setSize();
  renderStatus(); renderWorld(false); renderProgress();
  loadAtlas(); loadNews();
  requestAnimationFrame(frame);
  setInterval(loadNews, 5 * 60 * 1000);
  setInterval(function () {
    if (mode === "loading") return;
    rescoreAll(); renderStatus(); renderCats(); renderTicker(); renderPanel(true); redNow = hasRed(); dirty = true;
  }, 60 * 1000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) loadNews(); });
  var hashWait = setInterval(function () { if (atlasReady && mode !== "loading") { clearInterval(hashWait); if (location.hash) onHash(); } }, 400);
})();
</script>
</body>
</html>
 
