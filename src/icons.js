// Small interface glyphs share one stroke. Illustrations below have their own ink outlines.
const glyph = {
  star:'<path d="m12 2.5 2.98 6.14 6.77.93-4.92 4.75 1.2 6.72L12 17.8l-6.03 3.24 1.2-6.72-4.92-4.75 6.77-.93Z"/>',
  share:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>',
  send:'<path d="M12 15V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3"/>',
  sliders:'<path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>',
  calc:'<rect x="4" y="2" width="16" height="20" rx="2.5"/><path d="M8 6h8M8 10h.1m4 0h.1m4 0h.1M8 14h.1m4 0h.1M16 14v4M8 18h.1m4 0h.1"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  bookmark:'<path d="M6 4a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 18 4v17l-6-4-6 4Z"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  x:'<path d="M5 5l14 14M19 5 5 19"/>',
  right:'<path d="M3.5 12h17m-7-7 7 7-7 7"/>',
  left:'<path d="M20.5 12h-17m7-7-7 7 7 7"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  layers:'<path d="m3 7 9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4"/>',
  dice:'<g transform="rotate(-14 12 12)"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path stroke-width="2.8" d="M8 8h.08M16 8h.08M8 16h.08M16 16h.08M12 12h.08"/></g>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check:'<path d="m4.5 12.5 4.5 4.6L20 6"/>',
  out:'<path d="M6 18 18 6M6 6h12v12"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  book:'<path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6Zm0 0v15"/>',
  flag:'<path d="M5 21V4m0 1q4-3 8-1t7 0v10q-3 2-7 0t-8 1"/>',
  next:'<path d="m9 5 7 7-7 7"/>',
  restart:'<path d="M3 4v6h6M3.7 10a8.5 8.5 0 1 1 .8 6"/>',
  bulb:'<path d="M9 17c0-3-4-4-4-9a7 7 0 1 1 14 0c0 5-4 6-4 9ZM10 21h4"/>'
};
function icon(name,solid=false){
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="${solid?'currentColor':'none'}" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round">${glyph[name]||''}</svg>`;
}
const drawings = {
  python: `<g transform="rotate(-6 32 32)">
    <rect x="9" y="10" width="47" height="36" rx="4" fill="#4267fd"/>
    <rect x="14" y="15" width="37" height="26" rx="1.5" fill="#fbfcff"/>
    <path d="m24 23-5 5 5 5m16-10 5 5-5 5m-5-13-5 16" stroke-width="3.1"/>
    <path d="m9 46-5 5q0 4 5 4h47q5 0 5-4l-5-5z" fill="#92b6ff"/><path d="M5 51h55M27 46v2h11v-2" stroke-width="2"/>
  </g><path d="m55 3 1 4 4 1-4 2-1 4-2-4-4-2 4-1Z" fill="#ffce32" stroke-width="1.9"/>`,
  english: `<path d="M57 20Q39 13 24 23 11 32 23 47q8 8 20 7l10 6-1-9Q66 40 57 20Z" fill="#97c7ff"/>
    <path d="M30 33h20m-8-5v5m5 0q-2 9-12 13m1-10q5 6 14 10" stroke-width="2.5"/>
    <path d="M3 21Q4 5 24 5q20 0 20 16T18 39L7 45l3-10Q2 31 3 21Z" fill="#ffd347"/>
    <path d="m16 29 7-16 7 16m-11-5h8" stroke-width="3.2"/>`,
  slides: `<g transform="rotate(5 32 32)"><path d="M31 42v15m0-10L19 59m12-12 13 12" stroke-width="3.4"/>
    <rect x="8" y="11" width="46" height="34" rx="1" fill="#fff7e9"/>
    <rect x="5" y="6" width="52" height="8" rx="2" fill="#ff8554"/>
    <rect x="6" y="43" width="50" height="5" rx="2" fill="#ffb78e"/>
    <path d="M16 36v-9h6v9zm11 0V22h6v14zm11 0V19h6v17z" fill="#ff8654" stroke-width="2"/>
  </g><path d="M51 26 60 12M59 9l3 2" stroke-width="2.8"/>`,
  excel: `<g transform="rotate(6 32 32)"><rect x="13" y="6" width="43" height="50" rx="4" fill="#93e4b9"/>
    <path d="M15 17h40M29 18v37M42 18v37M14 29h41M14 42h41" stroke-width="2"/>
    <rect x="4" y="21" width="30" height="30" rx="4" fill="#24b980"/><path d="m13 29 12 14m0-14L13 43" stroke="white" stroke-width="4"/>
    <path d="M20 12h6"/></g>`,
  writing: `<g transform="rotate(-7 32 32)"><path d="M10 6h31l9 10v42H10Z" fill="#fff6da"/><path d="M41 6v11h9M17 22h14M17 31h22M17 40h19M17 49h9"/></g>
    <path d="m29 49 3-12L52 9q3-4 7 0l1 3-21 31Z" fill="#ffcb37"/><path d="m32 37 7 6-10 6zm16-22 8 6M51 11l8 6"/>`,
  search: `<g transform="rotate(-9 30 32)"><rect x="8" y="6" width="37" height="48" rx="3" fill="#cbb6ff"/><path d="M15 15h22M15 23h12M15 31h14M15 39h8"/></g>
    <path d="m43 42 14 14" stroke-width="9"/><path d="m43 42 14 14" stroke="#ffcd46" stroke-width="4"/>
    <circle cx="36" cy="33" r="15" fill="#e4f1ff"/><path d="M29 32q1-6 7-6" stroke-width="3"/>`,
  stats: `<g transform="rotate(-6 31 32)"><rect x="4" y="15" width="48" height="39" rx="5" fill="#b5d6ff"/><path d="M13 23v23h32"/><path d="m17 39 8-9 7 5 10-13" stroke-width="3.8" stroke="#2851ed"/></g>
    <circle cx="47" cy="15" r="12" fill="#ffd343"/><path d="m43 20 8-10M43 11h.1M51 19h.1" stroke-width="3.1"/>`,
  prompting: `<path d="M30 16V9"/><circle cx="30" cy="7" r="4" fill="#ffd343"/><path d="M7 28h50v14H7z" fill="#ffd343"/>
    <rect x="10" y="16" width="44" height="36" rx="10" fill="#fff8eb"/>
    <rect x="15" y="21" width="34" height="21" rx="8" fill="#242425"/><path d="M24 29v5m15-5v5" stroke-width="5" stroke="white"/><path d="M29 47h6"/>
    <path d="m53 4 1 6 6 2-6 2-1 5-2-5-5-2 5-2Z" fill="#92b9ff" stroke-width="2"/>`,
  charts: `<path d="M28 8v27h27A26 26 0 1 1 28 8Z" fill="#7edabd"/><path d="M28 35h27a26 26 0 0 1-12 21Z" fill="#ff835f"/><path d="M34 3q24 2 26 26H34Z" fill="#ffd343"/>`,
  papers: `<g transform="rotate(8 32 32)"><rect x="13" y="5" width="39" height="48" rx="2" fill="#89baff"/></g><g transform="rotate(-8 29 30)">
    <rect x="8" y="10" width="40" height="48" rx="2" fill="#fffdf4"/><path d="M15 19h25M15 43h25M15 50h16"/>
    <path d="M15 25h10v12H15Z" fill="#ffd343"/><path d="M30 26h10m-10 8h8"/></g>
    <path d="m42 7 12-1 1 22-6-5-5 6Z" fill="#ff835f"/>`,
  speaking: `<g transform="rotate(33 34 31)"><rect x="22" y="4" width="23" height="30" rx="11" fill="#ffc653"/><path d="m27 34 2 23h9l2-23Z" fill="#aeabff"/><path d="M23 14h21M23 21h21m-14-9v11m7-11v11M32 41h3"/></g><path d="m6 15 7 4M15 4l4 7M56 31l5 1"/>`,
  sql: `<path d="M10 16v32a22 9 0 0 0 44 0V16Z" fill="#b9acf7"/><ellipse cx="32" cy="16" rx="22" ry="10" fill="#e0dbff"/><path d="M10 31a22 9 0 0 0 44 0M18 31h2m-2 15h2"/><path d="m45 30 12-3 2 12M57 27 43 43" fill="none" stroke-width="4"/>`,
  minutes: `<g transform="rotate(7 32 32)"><rect x="10" y="8" width="44" height="50" rx="4" fill="#ffc954"/><rect x="15" y="13" width="34" height="40" rx="2" fill="white"/><path d="M21 16V8h6a5 5 0 0 1 10 0h6v8Z" fill="#a2c5ff"/><path d="m20 26 3 3 5-6m-8 18 3 3 5-6M33 27h10M33 42h10"/></g>`,
  modeling: `<path d="m15 7 30 4 10 30-27 16L7 34ZM7 34l30-6 8-17M28 57l9-29 18 13M15 7l22 21" fill="#b6dcff"/>
    <g fill="#ffcd3d"><circle cx="15" cy="8" r="5"/><circle cx="45" cy="11" r="5"/><circle cx="55" cy="41" r="5"/><circle cx="28" cy="56" r="5"/><circle cx="8" cy="34" r="5"/><circle cx="37" cy="28" r="6"/></g>`,
  video: `<rect x="7" y="20" width="50" height="36" rx="4" fill="#9cded5"/><path d="M7 20 5 12 54 3l2 8Z" fill="white"/><path d="m12 11 7 6m7-8 7 6m7-8 7 6M8 26h48" stroke-width="4"/><path d="M26 32v17l15-9Z" fill="#fffdf7"/>`,
  notes: `<g transform="rotate(8 30 32)"><rect x="10" y="7" width="43" height="50" rx="4" fill="#ffa489"/><rect x="17" y="5" width="37" height="49" rx="4" fill="#ffcf3d"/><path d="M8 16h12M8 28h12M8 40h12M8 50h12"/><path d="M26 15h22v12H26Z" fill="white"/><path d="M32 21h10"/></g>`,
  brief: `<path d="M7 20h33a5 5 0 0 1 5 5v19a5 5 0 0 1-5 5H20L9 58v-9H7q-4 0-4-5V25q0-5 4-5Z" fill="#baa4ff"/>
    <path d="M24 7h31q5 0 5 5v21q0 5-5 5h-4v9l-11-9H24q-5 0-5-5V12q0-5 5-5Z" fill="#fff6d4"/><path d="m30 23 6 6 13-14" stroke-width="3.8" stroke="#2851ed"/>`,
  cutout: `<path stroke-dasharray="3 5" d="M7 5h50v49H7Z"/><circle cx="17" cy="45" r="9" fill="#ff9e78"/><circle cx="42" cy="48" r="9" fill="#ffd343"/><path d="m22 39 22-27q4 8-1 14L26 46m12-5L20 11q-4 6 0 14l14 22" fill="#cfdded"/><circle cx="30" cy="32" r="3" fill="#fffdf7"/>`
};
function art(id) {
  return `<svg class="drawing" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#191916" stroke-width="2.55" stroke-linejoin="round" stroke-linecap="round">${drawings[id]||drawings.notes}</svg>`;
}
