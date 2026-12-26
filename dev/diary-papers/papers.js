// 5テーマの紙面をSVGとして描く。文字を書き込む座標は layout.js が持つ。
const { layout, W, H } = require('./layout');

function rng(seed) { let a = seed; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
const f = (v) => Math.round(v * 10) / 10;
const poly = (pts) => 'M' + pts.map((p) => p.map(f).join(' ')).join('L') + 'Z';
const at = (x, y, rot, body, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s})">${body}</g>`;
const rect = (x, y, w, h, r, a) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" ${a}/>`;
const circle = (x, y, r, a) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" ${a}/>`;
const text = (x, y, s, size, font, a = '') => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" font-family="${font}" ${a}>${s}</text>`;
const line = (x1, y1, x2, y2, a) => `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" fill="none" ${a}/>`;

const starD = (r, k = 0.52) => poly([...Array(10).keys()].map((i) => { const q = i % 2 ? r * k : r, t = -Math.PI / 2 + i * Math.PI / 5; return [q * Math.cos(t), q * Math.sin(t)]; }));
const heartD = (r) => `M0 ${f(r * .9)}C${f(-r * 1.5)} ${f(-r * .1)} ${f(-r * .8)} ${f(-r * 1.15)} 0 ${f(-r * .4)}C${f(r * .8)} ${f(-r * 1.15)} ${f(r * 1.5)} ${f(-r * .1)} 0 ${f(r * .9)}Z`;
const twinkleD = (r) => `M0 ${-r}Q${r * .14} ${-r * .14} ${r} 0Q${r * .14} ${r * .14} 0 ${r}Q${-r * .14} ${r * .14} ${-r} 0Q${-r * .14} ${-r * .14} 0 ${-r}Z`;
const cloudD = 'M-44 18C-66 18-66-10-44-10C-42-34-12-40 0-22C14-38 42-28 38-8C62-10 64 18 42 18Z';
const petals = (n, d, rx, ry, a) => [...Array(n).keys()].map((i) => `<ellipse cx="0" cy="${-d}" rx="${rx}" ry="${ry}" transform="rotate(${i * 360 / n})" ${a}/>`).join('');

function scallop(x, y, w, h, s = 17) {
  const nx = Math.round(w / s), ny = Math.round(h / s), dx = w / nx, dy = h / ny;
  let d = `M${f(x)} ${f(y)}`;
  for (let i = 1; i <= nx; i++) d += `A${f(dx * .56)} ${f(dx * .56)} 0 0 1 ${f(x + i * dx)} ${f(y)}`;
  for (let i = 1; i <= ny; i++) d += `A${f(dy * .56)} ${f(dy * .56)} 0 0 1 ${f(x + w)} ${f(y + i * dy)}`;
  for (let i = 1; i <= nx; i++) d += `A${f(dx * .56)} ${f(dx * .56)} 0 0 1 ${f(x + w - i * dx)} ${f(y + h)}`;
  for (let i = 1; i <= ny; i++) d += `A${f(dy * .56)} ${f(dy * .56)} 0 0 1 ${f(x)} ${f(y + h - i * dy)}`;
  return d + 'Z';
}
function wobble(x, y, w, h, R, j = 3) {
  const p = [], r = 16, seg = 90;
  const side = (x1, y1, x2, y2) => { const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / seg)); for (let i = 0; i <= n; i++) p.push([x1 + (x2 - x1) * i / n + (R() - .5) * 2 * j, y1 + (y2 - y1) * i / n + (R() - .5) * 2 * j]); };
  side(x + r, y, x + w - r, y); side(x + w, y + r, x + w, y + h - r); side(x + w - r, y + h, x + r, y + h); side(x, y + h - r, x, y + r);
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = 'M' + m(p[p.length - 1], p[0]).map(f).join(' ');
  p.forEach((q, i) => { d += `Q${q.map(f).join(' ')} ${m(q, p[(i + 1) % p.length]).map(f).join(' ')}`; });
  return d + 'Z';
}
const gingham = (id, c, s, o = .3) => `<pattern id="${id}" width="${s * 2}" height="${s * 2}" patternUnits="userSpaceOnUse"><rect width="${s}" height="${s * 2}" fill="${c}" opacity="${o}"/><rect width="${s * 2}" height="${s}" fill="${c}" opacity="${o}"/></pattern>`;
// マスキングテープ: 両端がギザギザの帯
function tape(x, y, w, h, rot, fill, base = '#fff', o = .9) {
  const l = [], r = [], n = 5;
  for (let i = 0; i <= n * 2; i++) { l.push([-w / 2 + (i % 2 ? 5 : 0), h / 2 - h * i / (n * 2)]); r.push([w / 2 - (i % 2 ? 5 : 0), -h / 2 + h * i / (n * 2)]); }
  const d = poly([...l, ...r]);
  return at(x, y, rot, `<g opacity="${o}"><path d="${d}" fill="${base}"/><path d="${d}" fill="${fill}"/></g>`);
}
const spine = (c, o) => `<linearGradient id="spine"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".48" stop-color="${c}" stop-opacity="${o}"/><stop offset=".52" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`;
const spineRect = '<rect x="649" y="0" width="48" height="1168" fill="url(#spine)"/>';

/* ---------- 1. 平成レトロ ---------- */
function retro() {
  const R = rng(7), P = ['#ff5fa8', '#9b7bf0', '#28b9c9', '#ff9a3d', '#4e9bf5', '#e86ad0'];
  const F = "'Mochiy Pop One'";
  let clip = 0;
  const seal = (d, x, y, r, rot, c1, c2) => { // ラメ入りシール
    const id = `s${clip++}`; let g = '';
    for (let i = 0; i < r * 2.6; i++) g += circle((R() - .5) * 2.4 * r, (R() - .5) * 2.4 * r, .6 + R() * 1.7, `fill="${['#fff', '#fff6b0', '#ffd0ee', '#c9f6ff'][Math.floor(R() * 4)]}" opacity="${f(.55 + R() * .45)}"`);
    return at(x, y, rot, `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><clipPath id="${id}"><path d="${d}"/></clipPath>
      <path d="${d}" fill="#fff" stroke="#fff" stroke-width="11" stroke-linejoin="round" filter="url(#sh)"/><path d="${d}" fill="url(#${id}g)" stroke="${c2}" stroke-width="2" stroke-linejoin="round"/><g clip-path="url(#${id})">${g}</g>
      <ellipse cx="${f(-r * .36)}" cy="${f(-r * .34)}" rx="${f(r * .2)}" ry="${f(r * .11)}" transform="rotate(-35 ${f(-r * .36)} ${f(-r * .34)})" fill="#fff" opacity=".9"/>`);
  };
  const star = (x, y, r, rot, a = '#ffe45c', b = '#ffab2e') => seal(starD(r, .56), x, y, r, rot, a, b);
  const heart = (x, y, r, rot, a = '#ff9fcf', b = '#ff3d94') => seal(heartD(r), x, y, r, rot, a, b);
  const frame = (x, y, w, h, i) => { const c = P[i % P.length]; return `<path d="${scallop(x + 6, y + 6, w - 12, h - 12)}" fill="#fff" stroke="${c}" stroke-width="4"/>` + rect(x + 11, y + 11, w - 22, h - 22, 10, `fill="none" stroke="${c}" stroke-width="1.8" stroke-dasharray="6 5" opacity=".55"`); };
  const pop = (x, y, s, size, c, a = '') => text(x, y, s, size, F, `fill="${c}" stroke="#fff" stroke-width="9" stroke-linejoin="round" paint-order="stroke" ${a}`);
  return {
    title: '平成レトロ', ink: '#5a3550', rule: (x1, y, x2, i) => line(x1, y, x2, y, `stroke="${P[i % 6]}" stroke-width="1.8" stroke-dasharray="7 5" opacity=".6"`),
    defs: gingham('bgL', '#ff7dbb', 26) + gingham('bgR', '#a58bf5', 26) + gingham('tp', '#ff5fa8', 7, .4) + gingham('tb', '#28b9c9', 7, .4) + spine('#8b3b78', .3) + '<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1" dy="3" stdDeviation="2" flood-color="#7a2f66" flood-opacity=".32"/></filter>',
    bg: () => { let s = rect(0, 0, 673, H, 0, 'fill="#fff3f9"') + rect(673, 0, 673, H, 0, 'fill="#f7f3ff"') + rect(0, 0, 673, H, 0, 'fill="url(#bgL)"') + rect(673, 0, 673, H, 0, 'fill="url(#bgR)"'); for (let i = 0; i < 46; i++) s += at(R() * W, R() * H, 0, `<path d="${twinkleD(7 + R() * 9)}" fill="#fff"/>`); return s + spineRect; },
    frame: (k, x, y, w, h, i) => frame(x, y, w, h, i),
    label: (x, y, s, i) => text(x, y, s, 23, F, `fill="${P[i % 6]}"`),
    head: (x, y, w0, s, i, k, w = k === 'best' ? 178 : w0) => `<rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="50" rx="12" fill="${P[i % 6]}"/><rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="50" rx="12" fill="url(#hd)"/>` + text(x + w / 2, y + 49, s, 28, F, 'fill="#fff" text-anchor="middle" letter-spacing="2"'),
    extraDefs: '<pattern id="hd" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="20" fill="#fff" opacity=".16"/></pattern>',
    ring: (x, y, i) => circle(x, y, 26, `fill="#fff" stroke="${['#ff5fa8', '#ff9a3d', '#48c78e', '#4e9bf5', '#9b7bf0'][i]}" stroke-width="4"`),
    bullet: (x, y, i) => at(x, y, 0, `<path d="${i % 2 ? starD(12, .55) : heartD(11)}" fill="${P[i % 6]}"/>`),
    rank: (x, y, i) => at(x, y, 0, `<path d="${starD(32, .62)}" fill="${['#ffb92e', '#8fb4ea', '#f09a6a'][i]}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>` + text(0, 10, i + 1, 25, F, 'fill="#fff" text-anchor="middle"')),
    deco: (spare) => tape(560, 1122, 150, 32, -5, 'url(#tp)') + tape(770, 1128, 130, 30, 4, 'url(#tb)')
      + heart(92, 1100, 34, -14) + star(180, 1108, 34, 10) + heart(262, 1098, 25, 12, '#d9c4ff', '#8a63ee') + star(338, 1108, 27, -12, '#b8f3f0', '#25b5c5') + heart(414, 1100, 32, 8, '#ffc9a8', '#ff7a4d')
      + star(1128, 1068, 34, -10, '#ffc4e3', '#ff5fa8') + heart(1208, 1076, 36, 10, '#c9e2ff', '#4e8ff5') + star(1282, 1066, 27, 14)
      + star(622, 236, 24, 14) + heart(1292, 54, 22, 14) + star(50, 762, 21, -14, '#b8f3f0', '#25b5c5') + heart(1294, 1002, 20, -10)
      + (spare ? heart(spare.x + 105, spare.y + spare.h / 2, 38, -12) + star(spare.x + 195, spare.y + spare.h / 2, 36, 12) : ''),
  };
}

/* ---------- 2. 放課後文房具 ---------- */
function stationery() {
  const F = "'Kiwi Maru'", ink = '#4a4038';
  const notes = ['#fff0a3', '#ffd3dc', '#cdeccf', '#cfe5fb', '#ffdcb8', '#e2d6f7'], T = ['url(#t0)', 'url(#t1)', 'url(#t2)', 'url(#t3)'];
  const note = (x, y, w, h, c) => `<path d="M${x} ${y}H${x + w}V${y + h - 22}L${x + w - 22} ${y + h}H${x}Z" fill="${c}" filter="url(#sh)"/><path d="M${x + w} ${y + h - 22}L${x + w - 22} ${y + h}L${x + w - 19} ${y + h - 19}Z" fill="#fff" opacity=".75"/>` + rect(x, y, w, 9, 0, 'fill="#8a6d3b" opacity=".06"');
  const sheet = (x, y, w, h, fill = '#fffefa') => rect(x, y, w, h, 5, `fill="${fill}" filter="url(#sh)"`);
  const pencil = (x, y, len, rot, c, dark) => at(x, y, rot, `<g filter="url(#sh)">${rect(0, -10, len, 7, 0, `fill="${dark}"`)}${rect(0, -4, len, 8, 0, `fill="${c}"`)}${rect(0, 3, len, 7, 0, `fill="${dark}"`)}${rect(-8, -10, 12, 20, 4, `fill="${dark}"`)}<path d="M${len} -10L${len + 28} 0L${len} 10Q${len + 5} 6 ${len} 3Q${len + 5} 0 ${len} -4Q${len + 5} -7 ${len} -10Z" fill="#f3d6a8"/><path d="M${len + 18} -3.6L${len + 28} 0L${len + 18} 3.6Z" fill="${c}"/>${rect(16, -2, 38, 3, 1, 'fill="#fff" opacity=".6"')}</g>`);
  const eraser = (x, y, rot) => at(x, y, rot, `<g filter="url(#sh)">${rect(-52, -21, 104, 42, 8, 'fill="#fffdf8" stroke="#ded5c8" stroke-width="1.5"')}${rect(-52, -21, 72, 42, 4, 'fill="#4f86c6"')}${rect(-52, -8, 72, 16, 0, 'fill="#fff"')}${rect(-52, 8, 72, 13, 0, 'fill="#3b3f52"')}${text(-16, 5, 'けしごむ', 13, F, `text-anchor="middle" fill="${ink}"`)}</g>`);
  const clip = (x, y, rot, c) => at(x, y, rot, `<path d="M-8 20V-14A8 8 0 0 1 8 -14V18A5.5 5.5 0 0 1 -3 18V-8" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`);
  return {
    title: '放課後文房具', ink, rule: (x1, y, x2) => line(x1, y, x2, y, 'stroke="#86a9cb" stroke-width="1.6" opacity=".75"'),
    defs: gingham('t0', '#f0839b', 7, .45) + '<pattern id="t1" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#9fd3c7"/><circle cx="8" cy="8" r="3.2" fill="#fff"/></pattern><pattern id="t2" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#ffd978"/><rect width="6" height="14" fill="#fff" opacity=".65"/></pattern>' + gingham('t3', '#6d9fd8', 7, .45)
      + '<pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#e3d9c6" stroke-width="1"/></pattern><filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="1.5" dy="3" stdDeviation="2.5" flood-color="#6b5230" flood-opacity=".28"/></filter>' + spine('#7a5c38', .28),
    bg: () => rect(0, 0, W, H, 0, 'fill="#f6eedd"') + rect(0, 0, W, H, 0, 'fill="url(#grid)"') + spineRect,
    frame: (k, x, y, w, h, i) => {
      if (k === 'good') return note(x, y, w, h, notes[0]);
      if (k === 'bad') return note(x, y, w, h, notes[3]);
      if (k === 'answer') return note(x, y, w, h, notes[(i + 1) % 6]);
      if (k === 'diary') { let s = sheet(x, y, w, h); for (let j = 0; j < 13; j++) s += circle(x + 15, y + 26 + j * 39.3, 6, 'fill="#e6dac3" stroke="#cdbd9f"'); return s + line(x + 29, y + 4, x + 29, y + h - 4, 'stroke="#f0a0a8" stroke-width="1.6"'); }
      if (k === 'question') return sheet(x, y, w, h) + rect(x, y + h - 7, w, 7, 0, 'fill="#f0839b"');
      if (k === 'best') return sheet(x, y, w, h) + rect(x, y, w, 12, 3, 'fill="#5fae9e"');
      return sheet(x, y, w, h);
    },
    label: (x, y, s) => text(x, y, s, 23, F, `fill="${ink}" font-weight="500"`),
    head: (x, y, w, s, i, k) => (k === 'good' || k === 'bad') ? tape(x + w / 2, y + 36, 214, 42, k === 'good' ? -1.5 : 1.5, k === 'good' ? T[2] : T[3]) + text(x + w / 2, y + 45, s, 25, F, `fill="${ink}" text-anchor="middle" font-weight="500" stroke="#fff" stroke-width="6" paint-order="stroke" stroke-linejoin="round"`)
      : k === 'best' ? text(x + 32, y + 52, s, 34, F, 'fill="#3f8c7d" font-weight="500"')
        : tape(x + 156, y + 36, 236, 44, -1.2, k === 'diary' ? T[1] : T[0]) + text(x + 156, y + 46, s, 28, F, `fill="${ink}" text-anchor="middle" font-weight="500" stroke="#fff" stroke-width="7" paint-order="stroke" stroke-linejoin="round"`),
    ring: (x, y, i) => circle(x, y, 26, `fill="#fff" stroke="${['#ee7d95', '#f0ac45', '#6dba83', '#5f9bd8', '#a487d4'][i]}" stroke-width="3"`),
    bullet: (x, y, i, k) => k === 'answer' ? circle(x, y, 7, `fill="${['#ee7d95', '#6dba83', '#5f9bd8', '#f0963c', '#a487d4', '#e3b32c'][i % 6]}"`) : rect(x - 9, y - 9, 18, 18, 3, `fill="#fff" stroke="${ink}" stroke-width="2"`),
    rank: (x, y, i) => rect(x - 24, y - 24, 48, 48, 4, `fill="${['#ffe07a', '#d5e2ef', '#f6cda9'][i]}" transform="rotate(${[-4, 3, -3][i]} ${x} ${y})" filter="url(#sh)"`) + text(x, y + 10, i + 1, 27, F, `fill="${ink}" text-anchor="middle" font-weight="500"`),
    deco: (spare) => pencil(56, 1086, 215, 3, '#f08a9c', '#dd6f84') + pencil(64, 1118, 185, -2, '#63b7a5', '#4a9d8b') + pencil(56, 1146, 225, 1, '#f2b84a', '#dc9f2f') + eraser(410, 1102, -9) + tape(560, 1112, 132, 32, 7, T[3])
      + pencil(1098, 1056, 160, 4, '#6ea3de', '#5488c4') + pencil(1112, 1094, 140, -3, '#a98bdc', '#8f70c6') + tape(860, 1130, 150, 28, -2, T[2]) + clip(1272, 44, 12, '#5f9bd8') + clip(610, 226, -10, '#ee7d95')
      + (spare ? eraser(spare.x + 146, spare.y + spare.h / 2, -8) : ''),
  };
}

/* ---------- 3. 手描き落書き ---------- */
function doodle() {
  const R = rng(21), F = "'Hachi Maru Pop'", P = ['#ef6f6c', '#f29b38', '#3fa56b', '#3f8fd2', '#8d6bc9', '#e0679f'], ink = '#4b4a55';
  const cr = (d, c, w = 3.5, fill = 'none', o = 1) => `<path d="${d}" fill="${fill}" fill-opacity="${o}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" filter="url(#crayon)"/>`;
  const flower = (x, y, s, c, stem) => at(x, y, 0, (stem ? cr('M0 12Q4 40 -2 62', '#3fa56b', 4) + cr('M0 46Q20 26 25 40Q14 54 0 46', '#3fa56b', 3, '#bfe3bd', .8) : '') + `<g filter="url(#crayon)">${petals(5, 13, 9, 11, `fill="${c}" fill-opacity=".35" stroke="${c}" stroke-width="3"`)}<circle r="7" fill="#ffd84d" stroke="#f29b38" stroke-width="2.5"/></g>`, s);
  const cloud = (x, y, s) => at(x, y, 0, cr(cloudD, '#3f8fd2', 3.5, '#dff0fc', .9), s);
  const rainbow = (x, y, s) => at(x, y, 0, ['#ef6f6c', '#f29b38', '#f5cf3f', '#3fa56b', '#3f8fd2', '#8d6bc9'].map((c, i) => cr(`M${-84 + i * 9} 0A${84 - i * 9} ${84 - i * 9} 0 0 1 ${84 - i * 9} 0`, c, 7)).join('') + at(-62, 6, 0, cr(cloudD, '#3f8fd2', 4, '#fff'), .7) + at(62, 6, 0, cr(cloudD, '#3f8fd2', 4, '#fff'), .7), s);
  const spiral = (x, y, c) => at(x, y, 0, cr('M0 0C5-5 11 2 5 9C-4 17-16 7-13-5C-8-21 16-20 21-3', c, 3));
  return {
    title: '手描き落書き', ink, rule: (x1, y, x2, i) => { let d = `M${x1} ${y}`; const n = Math.round((x2 - x1) / 60); for (let j = 1; j <= n; j++) d += `Q${f(x1 + (x2 - x1) * (j - .5) / n)} ${f(y + (R() - .5) * 5)} ${f(x1 + (x2 - x1) * j / n)} ${f(y + (R() - .5) * 1.5)}`; return `<path d="${d}" fill="none" stroke="${P[i % 6]}" stroke-width="1.8" opacity=".5" stroke-linecap="round"/>`; },
    defs: '<filter id="crayon" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="9" result="g"/><feColorMatrix in="g" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -3.2 2.75" result="m"/><feComposite in="d" in2="m" operator="in"/></filter><pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="1.5" fill="#d9d2c2"/></pattern>' + spine('#8a7a58', .2),
    bg: () => rect(0, 0, W, H, 0, 'fill="#fffdf4"') + rect(0, 0, W, H, 0, 'fill="url(#dots)"') + spineRect,
    frame: (k, x, y, w, h, i) => { const c = P[i % 6]; return `<path d="${wobble(x + 4, y + 4, w - 8, h - 8, R, 2)}" fill="#fff"/>` + cr(wobble(x + 4, y + 4, w - 8, h - 8, R), c, 4) + ((k === 'diary' || k === 'question' || k === 'best' || k === 'good' || k === 'bad') ? `<g opacity=".55">${cr(wobble(x + 8, y + 8, w - 16, h - 16, R, 3.5), c, 2)}</g>` : ''); },
    label: (x, y, s, i) => text(x, y, s, 22, F, `fill="${P[i % 6]}" stroke="${P[i % 6]}" stroke-width=".9"`),
    head: (x, y, w, s, i, k) => { const c = P[i % 6], size = (k === 'good' || k === 'bad') ? 25 : 30, est = [...s].reduce((q, ch) => q + (ch.charCodeAt(0) < 256 ? .66 : 1), 0) * size, l = k === 'best' ? x + 36 : x + w / 2 - est / 2; return cr(`M${l - 4} ${y + 57}Q${l + est * .25} ${y + 50} ${l + est * .5} ${y + 57}T${l + est + 4} ${y + 55}`, '#ffd84d', 9) + text(k === 'best' ? l : x + w / 2, y + 48, s, size, F, `fill="${c}" stroke="${c}" stroke-width="1.3" ${k === 'best' ? '' : 'text-anchor="middle"'}`); },
    ring: (x, y, i) => cr(wobble(x - 26, y - 26, 52, 52, R, 1).replace(/.*/, `M${x} ${y - 26}C${x + 36} ${y - 27} ${x + 35} ${y + 27} ${x} ${y + 26}C${x - 35} ${y + 27} ${x - 36} ${y - 25} ${x + 3} ${y - 27}`), P[i], 3.5, '#fff'),
    bullet: (x, y, i, k) => k === 'answer' ? flower(x, y, .48, P[i % 6]) : at(x, y, 0, cr(starD(12, .5), P[i % 6], 2.6, '#fff')),
    rank: (x, y, i) => cr(`M${x} ${y - 25}C${x + 35} ${y - 26} ${x + 33} ${y + 26} ${x} ${y + 25}C${x - 34} ${y + 26} ${x - 35} ${y - 24} ${x + 4} ${y - 26}`, P[i], 4, ['#ffe9e6', '#fff0da', '#e2f3e5'][i]) + text(x, y + 10, i + 1, 27, F, `fill="${P[i]}" stroke="${P[i]}" text-anchor="middle"`),
    deco: (spare) => flower(84, 1084, 1.05, P[5], 1) + flower(142, 1096, .85, P[1], 1) + flower(196, 1082, 1, P[3], 1) + cr('M40 1152Q120 1140 230 1152T440 1148T632 1152', '#3fa56b', 4) + rainbow(350, 1136, .92) + cloud(500, 1094, .75) + flower(588, 1088, 1, P[0], 1)
      + cloud(1146, 1062, .72) + rainbow(1240, 1144, .8) + cr('M716 1152Q800 1140 900 1152T1120 1148', '#3fa56b', 4) + flower(786, 1118, .5, P[0]) + flower(880, 1122, .5, P[4]) + flower(970, 1118, .5, P[1])
      + spiral(600, 250, P[3]) + at(1276, 78, 10, cr(heartD(15), P[0], 3, '#fbd5d3')) + at(742, 80, -8, cr(starD(16), P[1], 3, '#ffeaa8')) + at(80, 258, -8, cr(starD(16), P[1], 3, '#ffeaa8'))
      + (spare ? rainbow(spare.x + 146, spare.y + spare.h / 2 + 34, .85) : ''),
  };
}

/* ---------- 4. 大人かわいい ---------- */
function otona() {
  const R = rng(33), F = "'Kaisei Decol'", P = ['#b98a8a', '#8b9a83', '#8a97a8', '#b0977a', '#9d8aa0', '#a9808a'], ink = '#6a5c58', W2 = ['#dcb4b0', '#b9c5ad', '#b5c3d0', '#dcc6a6', '#c9b8cc'];
  const wash = (x, y, r, c, o = .55) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * (.6 + R() * .3))}" transform="rotate(${f(R() * 90 - 45)} ${f(x)} ${f(y)})" fill="${c}" opacity="${o}"/>`;
  const washes = (l) => `<g filter="url(#wc)">${l.map((a) => wash(...a)).join('')}</g><g filter="url(#wc2)">${l.map((a) => wash(a[0] + 18, a[1] + 10, a[2] * .55, a[3], .2)).join('')}</g>`;
  const bloom = (x, y, r, c) => at(x, y, R() * 70, petals(5, r * .55, r * .42, r * .52, `fill="${c}" opacity=".72"`) + `<circle r="${f(r * .2)}" fill="#c9a45f"/>`);
  const leaf = (x, y, l, rot, c) => at(x, y, rot, `<path d="M0 0Q${l * .35} ${-l * .32} ${l} 0Q${l * .35} ${l * .32} 0 0Z" fill="${c}" opacity=".7"/>`);
  const sprig = (x, y, rot, s, c) => { let b = '<path d="M0 0Q40 -16 104 -4" fill="none" stroke="#8b9a83" stroke-width="1.8"/>'; [[18, -7], [40, -11], [62, -11], [84, -8]].forEach(([a, q], i) => { b += leaf(a, q, 19, i % 2 ? 42 : -58, '#9caa91'); }); return at(x, y, rot, b + bloom(106, -5, 13, c) + bloom(52, -28, 10, W2[3]) + circle(76, 12, 3.6, `fill="${c}"`) + circle(28, -26, 3.2, `fill="${c}"`), s); };
  const bunch = (x, y, s, flip = 1) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">${sprig(0, 0, -28, 1, '#d09a98')}${sprig(0, 4, 4, .95, '#b7a3bd')}${bloom(10, -6, 23, '#d09a98')}${bloom(40, 9, 17, '#dcc6a6')}${bloom(-13, 13, 15, '#a9b9c9')}</g>`;
  return {
    title: '大人かわいい', ink, rule: (x1, y, x2) => line(x1, y, x2, y, 'stroke="#b9a79f" stroke-width="1.3" opacity=".75"'),
    defs: '<filter id="wc" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".009" numOctaves="3" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="80" result="d"/><feGaussianBlur in="d" stdDeviation="30"/></filter><filter id="wc2" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="16" result="d"/><feGaussianBlur in="d" stdDeviation="4"/></filter><filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 .45 0 0 0 0 .38 0 0 0 0 .32 0 0 0 .22 -.03"/></filter>' + spine('#8a7468', .2),
    bg: () => rect(0, 0, W, H, 0, 'fill="#fbf7f2"') + washes([[60, 60, 200, W2[0]], [600, 190, 170, W2[3]], [40, 640, 190, W2[1]], [620, 760, 190, W2[4]], [210, 1110, 250, W2[0]], [590, 1120, 150, W2[2]], [760, 40, 180, W2[2]], [1300, 130, 190, W2[0]], [740, 560, 170, W2[4]], [1310, 640, 180, W2[1]], [800, 1120, 210, W2[3]], [1240, 1110, 210, W2[0]]]) + `<rect width="${W}" height="${H}" filter="url(#paper)" opacity=".35"/>` + spineRect,
    frame: (k, x, y, w, h) => rect(x, y, w, h, 14, 'fill="#fffdfa" fill-opacity=".84"') + rect(x + 6, y + 6, w - 12, h - 12, 9, 'fill="none" stroke="#c0a59b" stroke-width="1.4"'),
    label: (x, y, s) => text(x, y, s, 23, F, `fill="${ink}"`),
    head: (x, y, w, s, i, k) => { const cx = k === 'best' ? x + 92 : x + w / 2, half = (k === 'best' ? 62 : k === 'diary' ? 92 : 110), side = k === 'diary' || k === 'question'; return `<g filter="url(#wc2)"><ellipse cx="${cx + 14}" cy="${y + 46}" rx="${half}" ry="17" fill="${W2[i % 5]}" opacity=".6"/></g>` + text(cx, y + 50, s, k === 'good' || k === 'bad' ? 25 : 30, F, `fill="${ink}" text-anchor="middle" letter-spacing="2"`) + (side ? sprig(cx + 122, y + 46, 0, .72, W2[0]) + `<g transform="translate(${cx - 122} ${y + 46}) scale(-.72 .72)">${sprig(0, 0, 0, 1, W2[0])}</g>` : ''); },
    ring: (x, y, i) => circle(x, y, 26, `fill="#fffdfa" stroke="${['#cf9a98', '#cfae78', '#9caa91', '#97a8ba', '#a895ae'][i]}" stroke-width="2.4"`),
    bullet: (x, y, i) => bloom(x, y, 13, ['#d09a98', '#a9b9c9', '#dcb98a', '#a9b89e', '#b7a3bd', '#c98fa0'][i % 6]),
    rank: (x, y, i) => circle(x, y, 23, `fill="${['#e6cfa0', '#cfd5dc', '#dfbfa8'][i]}" opacity=".75"`) + circle(x, y, 27, 'fill="none" stroke="#c0a59b" stroke-width="1.2"') + text(x, y + 9, i + 1, 25, F, `fill="${ink}" text-anchor="middle"`),
    deco: (spare) => bunch(80, 1112, 1.05) + bunch(604, 1112, 1.05, -1) + sprig(286, 1112, 0, 1, '#d09a98') + bunch(1284, 1090, 1.2, -1) + sprig(740, 1134, 2, .95, '#b7a3bd') + sprig(900, 1134, -2, .95, '#d09a98')
      + (spare ? bunch(spare.x + 95, spare.y + spare.h / 2 + 12, 1) : ''),
  };
}

/* ---------- 5. シンプル ---------- */
function simple() {
  const F = "'Zen Maru Gothic'", ink = '#3f4650', acc = '#e58c7a', ln = '#9aa5b1';
  return {
    title: 'シンプル', ink, rule: (x1, y, x2) => line(x1, y, x2, y, 'stroke="#b4bec9" stroke-width="1.3"'),
    defs: '<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse" x="1"><path d="M24 0H0V24" fill="none" stroke="#dbe4ec" stroke-width="1"/></pattern>' + spine('#5c6b7a', .16),
    bg: () => rect(0, 0, W, H, 0, 'fill="#fdfdfb"') + rect(0, 0, W, H, 0, 'fill="url(#grid)"') + spineRect,
    frame: (k, x, y, w, h) => rect(x, y, w, h, 8, `fill="#fff" stroke="${ln}" stroke-width="1.8"`),
    label: (x, y, s) => text(x, y, s, 22, F, `fill="${ink}" font-weight="700"`),
    head: (x, y, w, s, i, k) => rect(x + 24, y + 27, 6, 28, 3, `fill="${acc}"`) + text(x + 42, y + 51, s, k === 'good' || k === 'bad' ? 25 : 29, F, `fill="${ink}" font-weight="700" letter-spacing="1"`) + (k === 'best' ? '' : line(x + 24, y + 67, x + w - 24, y + 67, `stroke="${ln}" stroke-width="1.3"`)),
    ring: (x, y) => circle(x, y, 26, `fill="#fff" stroke="${ln}" stroke-width="2"`),
    bullet: (x, y, i, k) => circle(x, y, k === 'answer' ? 6 : 4.5, k === 'answer' ? `fill="none" stroke="${acc}" stroke-width="2.5"` : `fill="${ln}"`),
    rank: (x, y, i) => circle(x, y, 22, i ? `fill="#fff" stroke="${ln}" stroke-width="2"` : `fill="${acc}"`) + text(x, y + 9, i + 1, 24, F, `fill="${i ? ink : '#fff'}" text-anchor="middle" font-weight="700"`),
    deco: () => `<path d="M1262 0H1290V84L1276 70L1262 84Z" fill="${acc}"/>` + at(1276, 34, 0, `<path d="${starD(9)}" fill="#fff"/>`) + line(48, 1096, 638, 1096, `stroke="${ln}" stroke-width="1.3"`) + at(343, 1096, 0, `<circle r="22" fill="#fdfdfb"/><path d="${starD(12)}" fill="${acc}"/>`),
  };
}

const themes = { 'heisei-retro': retro, stationery, doodle, 'otona-kawaii': otona, simple };

function paper(key, n) {
  const t = themes[key](), L = layout(n), B = L.boxes, S = Object.fromEntries(L.slots.map((s) => [s.id, s]));
  const rules = (id, i) => S[id].lineTops.map((y) => t.rule(S[id].x, y + S[id].fontSize + 8, S[id].x + S[id].width, i)).join('');
  let o = t.bg();
  const fr = (k, i) => { o += t.frame(k, ...B[k], i); };
  fr('today', 0); o += t.label(72, 87, '今日の担当', 0);
  fr('date', 1); o += t.label(434, 87, '日付', 1) + text(554, 88, '/', 28, "'Zen Maru Gothic'", `fill="${t.ink}" text-anchor="middle"`);
  fr('mood', 2); o += t.label(72, 175, '今日の気分', 2) + L.moodCenters.map(([x, y], i) => t.ring(x, y, i)).join('');
  fr('diary', 0); o += t.head(B.diary[0], B.diary[1], B.diary[2], '今日の日記', 0, 'diary') + rules('diary', 0);
  ['good', 'bad'].forEach((k, j) => { const i = j ? 4 : 3; fr(k, i); o += t.head(B[k][0], B[k][1], B[k][2], k.toUpperCase() + ' NEWS', i, k) + rules(k, i) + S[k].lineTops.map((y) => t.bullet(S[k].x - 22, y + 18, i, k)).join(''); });
  fr('question', 1); o += t.head(B.question[0], B.question[1], B.question[2], 'みんなに質問！', 1, 'question') + rules('question', 1);
  L.cells.forEach((c, i) => { o += t.frame('answer', c.x, c.y, c.w, c.h, i) + rules(`answer_${i}`, i) + t.bullet(c.x + 32, c.y + 25, i, 'answer'); });
  fr('best', 5); o += t.head(B.best[0], B.best[1], B.best[2], 'BEST3', 5, 'best') + rules('best_topic', 5) + text(884, 742, 'お題', 20, "'Zen Maru Gothic'", `fill="${t.ink}" font-weight="700"`);
  [0, 1, 2].forEach((i) => { o += t.rank(756, 804 + i * 70, i) + rules(`best${i + 1}`, 5); });
  fr('tomorrow', 2); o += t.label(730, 1071, '明日の担当', 2);
  const spare = n === 5 ? { x: 1013, y: L.cells[4].y, h: L.cells[4].h } : null;
  o += t.deco(spare);
  return { title: t.title, ink: t.ink, layout: L, svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${t.defs}${t.extraDefs || ''}</defs>${o}` };
}
module.exports = { paper, themes: Object.keys(themes) };
