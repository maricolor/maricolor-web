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

/* ---------- 1. 平成レトロ(平成女児) ---------- */
function retro() {
  const R = rng(7), F = "'Mochiy Pop One'", OUT = '#d6117f';
  const P = ['#ff3d9e', '#9a5cf5', '#12b5d4', '#ff8a1f', '#3f8cff', '#ff4fc3'];
  const LT = ['#ff9fd2', '#cdb0ff', '#8feaf5', '#ffd08a', '#a6d0ff', '#ffb0e8'];
  const TINT = ['#fff5fb', '#faf6ff', '#f2fdff', '#fffaf0', '#f4f9ff', '#fff4fc'];
  let uid = 0;
  const grad = (c1, c2, c3) => { const id = `g${uid++}`; return [`url(#${id})`, `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".5" stop-color="${c2}"/><stop offset="1" stop-color="${c3 || c2}"/></linearGradient>`]; };
  const shine = (x, y, rx, ry, rot = -35) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="#fff" opacity=".92"/>`;
  const put = (x, y, s, rot, b) => `<g filter="url(#die)">${at(x, y, rot, b, s)}</g>`;
  const eye = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="6.6" fill="#5b2350"/><circle cx="${x - 1.6}" cy="${y - 2.4}" r="2" fill="#fff"/><circle cx="${x + 1.6}" cy="${y + 2.6}" r="1.1" fill="#fff"/>`;

  // ---- シール ----
  const gem = (d, r, i) => { const [g, def] = grad('#fff', LT[i], P[i]); return `${def}<path d="${d}" fill="${g}" stroke="${P[i]}" stroke-width="2.4" stroke-linejoin="round"/><path d="${d}" transform="scale(.6)" fill="${LT[i]}" fill-opacity=".45" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>${shine(-r * .38, -r * .36, r * .22, r * .11)}<path d="${twinkleD(r * .3)}" transform="translate(${r * .42} ${r * .1})" fill="#fff"/>`; };
  const glit = (d, r, i) => { const id = `c${uid++}`, [g, def] = i === 3 ? grad('#fff27a', '#ffc400') : grad(LT[i], P[i]); return `${def}<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${g}" stroke="${P[i]}" stroke-width="2.4" stroke-linejoin="round"/><rect x="${-r * 1.3}" y="${-r * 1.3}" width="${r * 2.6}" height="${r * 2.6}" fill="url(#lame)" clip-path="url(#${id})"/>${shine(-r * .36, -r * .34, r * .22, r * .11)}`; };
  const heart = (i, r = 26) => glit(heartD(r), r, i), jewel = (i, r = 24) => gem(heartD(r), r, i), star = (i, r = 28) => glit(starD(r, .58), r, i);
  const bow = (i) => { const [g, def] = grad(LT[i], P[i]); return `${def}<g fill="${g}" stroke="${P[i]}" stroke-width="2.6" stroke-linejoin="round"><path d="M-3 6L-26 36L-14 34L-9 42L6 8Z"/><path d="M3 6L26 36L14 34L9 42L-6 8Z"/><path d="M0 0C-16-26-46-28-46-6C-46 20-18 18 0 4Z"/><path d="M0 0C16-26 46-28 46-6C46 20 18 18 0 4Z"/></g><g fill="#fff" opacity=".9"><circle cx="-34" cy="-8" r="3.4"/><circle cx="-22" cy="4" r="3.4"/><circle cx="-20" cy="-10" r="2.6"/><circle cx="34" cy="-8" r="3.4"/><circle cx="22" cy="4" r="3.4"/><circle cx="20" cy="-10" r="2.6"/></g>${rect(-9, -9, 18, 19, 7, `fill="${LT[i]}" stroke="${P[i]}" stroke-width="2.6"`)}`; };
  const cherry = () => `<path d="M-15 10Q-10-18 10-32Q14-10 17 8" fill="none" stroke="#2f9e4f" stroke-width="4" stroke-linecap="round"/><path d="M10-32Q34-44 42-24Q24-14 10-32Z" fill="#7ddb7d" stroke="#2f9e4f" stroke-width="2.4"/><circle cx="-16" cy="22" r="16" fill="#ff3b6b" stroke="#c9124a" stroke-width="2.4"/><circle cx="18" cy="20" r="16" fill="#ff3b6b" stroke="#c9124a" stroke-width="2.4"/>${shine(-22, 15, 5, 3)}${shine(12, 13, 5, 3)}`;
  const berry = () => `<path d="M0 34C-30 18-32-14-14-16Q0-20 14-16C32-14 30 18 0 34Z" fill="#ff4a78" stroke="#c9124a" stroke-width="2.4"/>${[[-12, -2], [2, -4], [14, 0], [-7, 10], [7, 10], [0, 22]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="1.8" ry="2.8" fill="#fff3a0"/>`).join('')}<path d="M0-12L-20-10L-11-20L-14-31L0-22L14-31L11-20L20-10Z" fill="#7ddb7d" stroke="#2f9e4f" stroke-width="2.4" stroke-linejoin="round"/>${shine(-18, 2, 4, 2.4, -60)}`;
  const butterfly = (i, j) => { const [g, d] = grad('#fff', LT[i], P[i]), w = `<path d="M2-2C14-36 46-34 42-10C40 6 18 6 2 2Z"/><path d="M2 2C24 4 34 14 26 27C16 36 4 18 2 2Z"/>`; return `${d}<g fill="${g}" stroke="${P[i]}" stroke-width="2.6" stroke-linejoin="round">${w}<g transform="scale(-1 1)">${w}</g></g>${[-1, 1].map((q) => `<circle cx="${q * 28}" cy="-14" r="5" fill="${LT[j]}"/><circle cx="${q * 17}" cy="16" r="3.6" fill="${LT[j]}"/>`).join('')}<path d="M0-10V16M0-10Q-3-24-11-27M0-10Q3-24 11-27" fill="none" stroke="#7a2f8f" stroke-width="3.4" stroke-linecap="round"/>`; };
  const crown = () => `<path d="M-32 20L-37-15L-17 1L0-26L17 1L37-15L32 20Z" fill="#ffdc3d" stroke="#e8900c" stroke-width="2.6" stroke-linejoin="round"/><path d="M-32 20H32V28H-32Z" fill="#ffb81f" stroke="#e8900c" stroke-width="2.6" stroke-linejoin="round"/><circle cx="-37" cy="-17" r="5" fill="#ff4fa8"/><circle cx="0" cy="-28" r="6" fill="#ff4fa8"/><circle cx="37" cy="-17" r="5" fill="#ff4fa8"/>${at(0, 9, 0, `<path d="${heartD(8)}" fill="#ff3d9e"/>`)}<circle cx="-18" cy="12" r="3.6" fill="#38c9e6"/><circle cx="18" cy="12" r="3.6" fill="#38c9e6"/>`;
  const lolly = (i) => `<path d="M0 18V58" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M0 18V58" stroke="${LT[i]}" stroke-width="3" stroke-dasharray="6 6"/><circle r="25" fill="${LT[i]}" stroke="${P[i]}" stroke-width="2.6"/><path d="M0 0C5-6 13 0 9 8C3 17-13 13-14 0C-14-16 6-22 17-13" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${at(0, 36, 0, bow(i), .4)}`;
  const ice = () => `<path d="M-19 4L0 48L19 4Z" fill="#ffce85" stroke="#dc8b2c" stroke-width="2.6" stroke-linejoin="round"/><path d="M-12 20L10 6M-6 33L15 13M12 20L-10 6M6 33L-15 13" stroke="#dc8b2c" stroke-width="1.8"/><path d="M-25 4C-28-32 28-32 25 4Q18 14 12 5Q5 15-1 5Q-8 14-13 5Q-19 13-25 4Z" fill="#ff9fd2" stroke="#ff3d9e" stroke-width="2.6"/>${[[-10, -10, 20, '#12b5d4'], [3, -16, -30, '#ffe23d'], [12, -5, 60, '#fff'], [-2, -3, -10, '#9a5cf5']].map(([a, b, r, c]) => `<rect x="${a}" y="${b}" width="8" height="3.4" rx="1.7" transform="rotate(${r} ${a} ${b})" fill="${c}"/>`).join('')}<circle cx="0" cy="-28" r="7" fill="#ff3b6b" stroke="#c9124a" stroke-width="2"/>`;
  const phone = () => `${rect(-20, -58, 40, 54, 8, 'fill="#ff86c6" stroke="#d6117f" stroke-width="2.6"')}${rect(-14, -51, 28, 34, 3, 'fill="#c8f6ff" stroke="#fff" stroke-width="2"')}${at(0, -34, 0, `<path d="${heartD(9)}" fill="#ff3d9e"/>`)}${rect(-20, -4, 40, 54, 8, 'fill="#ff86c6" stroke="#d6117f" stroke-width="2.6"')}${rect(-13, -7, 26, 7, 3, 'fill="#d6117f"')}<circle cx="0" cy="9" r="6.4" fill="#fff" stroke="#d6117f" stroke-width="1.6"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => rect(-14 + (k % 3) * 10, 19 + Math.floor(k / 3) * 9, 8, 6, 2.5, `fill="${['#fff', '#fff6b0', '#c8f6ff'][k % 3]}"`)).join('')}<path d="M20-50Q38-48 35-28" fill="none" stroke="#9a5cf5" stroke-width="3"/>${at(35, -17, 0, `<path d="${starD(12, .58)}" fill="#ffe23d" stroke="#e8900c" stroke-width="2" stroke-linejoin="round"/>`)}<path d="M-14-60V-70" stroke="#d6117f" stroke-width="5" stroke-linecap="round"/>`;
  const face = `${eye(-14, 2)}${eye(14, 2)}<ellipse cx="-24" cy="12" rx="6" ry="4" fill="#ff8fc0" opacity=".8"/><ellipse cx="24" cy="12" rx="6" ry="4" fill="#ff8fc0" opacity=".8"/>`;
  const bunny = () => `<g fill="#fff" stroke="#c98adf" stroke-width="2.8"><path d="M-22-20C-40-70-14-84-6-28Z"/><path d="M22-20C34-56 58-62 50-40C44-26 32-24 24-12Z"/></g><path d="M-19-32C-25-58-15-64-11-32Z" fill="#ffc2e2"/><ellipse cx="0" cy="4" rx="37" ry="31" fill="#fff" stroke="#c98adf" stroke-width="2.8"/>${face}${at(0, 9, 0, `<path d="${heartD(4)}" fill="#ff3d9e"/>`)}<path d="M-6 15Q-3 20 0 15Q3 20 6 15" fill="none" stroke="#8a4a86" stroke-width="2.2" stroke-linecap="round"/>${at(-18, -25, -14, bow(0), .52)}`;
  const bear = () => `<g fill="#e3b487" stroke="#a8683a" stroke-width="2.8"><circle cx="-27" cy="-22" r="13"/><circle cx="27" cy="-22" r="13"/><ellipse cx="0" cy="4" rx="38" ry="32"/></g><circle cx="-27" cy="-22" r="6" fill="#ffc2e2"/><circle cx="27" cy="-22" r="6" fill="#ffc2e2"/>${face}<ellipse cx="0" cy="14" rx="12" ry="9" fill="#fff3e2"/><ellipse cx="0" cy="10" rx="4.4" ry="3.2" fill="#7a4526"/><path d="M-5 16Q0 21 5 16" fill="none" stroke="#7a4526" stroke-width="2.2" stroke-linecap="round"/>${at(0, -29, 0, crown(), .5)}`;
  const note8 = (i) => `<path d="M-10 18V-20L16-26V12" fill="none" stroke="${P[i]}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="-16" cy="19" rx="9" ry="7" fill="${P[i]}"/><ellipse cx="10" cy="13" rx="9" ry="7" fill="${P[i]}"/>`;
  const stone = (x, y, i, r = 5) => circle(x, y, r, `fill="${LT[i]}" stroke="${P[i]}" stroke-width="1.2"`) + `<path d="M${f(x - r * .5)} ${f(y)}L${f(x)} ${f(y - r * .6)}L${f(x + r * .5)} ${f(y)}L${f(x)} ${f(y + r * .6)}Z" fill="#fff" opacity=".85"/>`;
  const stones = (x1, y1, x2, y2, i, gap = 13) => { const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / gap); let s = ''; for (let k = 0; k <= n; k++) s += stone(x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n, i < 0 ? k % 6 : i, 4.6); return s; };

  // ---- ぷっくり文字: 1文字ずつ色と傾きを変え、ふちどりを3重にする ----
  const puffy = (x, y, s, size, o = {}) => {
    const cs = [...s], set = o.cols || [0, 3, 2, 1, 5, 4], line2 = o.out || OUT;
    const rot = cs.map((_, k) => (k % 2 ? 6 : -6)).join(' '), dy = cs.map((_, k) => (k ? (k % 2 ? 4 : -4) : 0)).join(' ');
    const body = (fill) => cs.map((c, k) => `<tspan${fill ? ` fill="${P[set[k % set.length]]}"` : ''}>${c === ' ' ? '&#8194;' : c}</tspan>`).join('');
    const a = `x="${x}" y="${y}" dy="${dy}" rotate="${rot}" font-size="${size}" font-family="${F}" text-anchor="${o.anchor || 'middle'}" letter-spacing="${o.sp ?? 2}" xml:space="preserve" stroke-linejoin="round"`;
    return `<text ${a} fill="${line2}" stroke="${line2}" stroke-width="${size * .4}">${body()}</text><text ${a} fill="#fff" stroke="#fff" stroke-width="${size * .25}">${body()}</text><text ${a}>${body(1)}</text><text ${a} fill="url(#gloss)">${body()}</text>`;
  };
  const tag = (x, y, s, i, rot, size = 19) => { const w = [...s].length * size + 26; return put(x, y, 1, rot, rect(-w / 2, -17, w, 34, 17, `fill="${P[i]}" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"`) + text(0, size * .37, s, size, F, 'fill="#fff" text-anchor="middle"')); };

  const box = (x, y, w, h, i) => { // レース → 虹色ラメのふち → 水玉の紙
    let s = `<path d="${scallop(x + 5, y + 5, w - 10, h - 10, 19)}" fill="#fff" stroke="${P[i]}" stroke-width="2.4" filter="url(#sh)"/>`;
    const nx = Math.round((w - 10) / 19), ny = Math.round((h - 10) / 19);
    for (let k = 0; k < nx; k++) [y + 3, y + h - 3].forEach((q) => { s += circle(x + 5 + (k + .5) * (w - 10) / nx, q, 2.3, `fill="${P[i]}"`); });
    for (let k = 0; k < ny; k++) [x + 3, x + w - 3].forEach((q) => { s += circle(q, y + 5 + (k + .5) * (h - 10) / ny, 2.3, `fill="${P[i]}"`); });
    return s + rect(x + 10, y + 10, w - 20, h - 20, 13, `fill="${TINT[i]}" stroke="url(#edge${i})" stroke-width="6"`) + rect(x + 10, y + 10, w - 20, h - 20, 13, 'fill="none" stroke="url(#lame)" stroke-width="6"');
  };
  const edge = LT.map((c, i) => `<linearGradient id="edge${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${P[i]}"/><stop offset=".35" stop-color="${LT[(i + 1) % 6]}"/><stop offset=".65" stop-color="${P[i]}"/><stop offset="1" stop-color="${LT[(i + 2) % 6]}"/></linearGradient>`).join('');
  let lame = ''; for (let i = 0; i < 95; i++) lame += circle(R() * 90, R() * 90, .5 + R() * 1.5, `fill="${['#fff', '#fff9c4', '#ffe1f4', '#d8fbff'][Math.floor(R() * 4)]}" opacity="${f(.5 + R() * .5)}"`);

  return {
    title: '平成レトロ', ink: '#5b2350',
    rule: (x1, y, x2, i) => line(x1, y, x2, y, `stroke="${P[i % 6]}" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round" opacity=".8"`),
    defs: gingham('bgL', '#ff4fae', 24, .34) + gingham('bgR', '#4fc4f0', 24, .3) + spine('#a02a80', .3) + edge
      + `<pattern id="lame" width="90" height="90" patternUnits="userSpaceOnUse">${lame}</pattern><linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset=".12" stop-color="#fff" stop-opacity=".75"/><stop offset=".52" stop-color="#fff" stop-opacity=".12"/><stop offset=".56" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="skyL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc0e2"/><stop offset=".5" stop-color="#ffe0f2"/><stop offset="1" stop-color="#e6c6ff"/></linearGradient><linearGradient id="skyR" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bff0ff"/><stop offset=".5" stop-color="#e2e0ff"/><stop offset="1" stop-color="#ffc6ea"/></linearGradient>
      <filter id="sh" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="1" dy="3" stdDeviation="2" flood-color="#8a1f6a" flood-opacity=".3"/></filter>
      <filter id="die" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="3.6" result="m"/><feGaussianBlur in="m" stdDeviation=".7" result="b"/><feComponentTransfer in="b" result="e"><feFuncA type="linear" slope="3" intercept="-1"/></feComponentTransfer><feFlood flood-color="#fff"/><feComposite in2="e" operator="in" result="w"/><feDropShadow in="w" dx="1" dy="3" stdDeviation="1.8" flood-color="#8a1f6a" flood-opacity=".38" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
    bg: () => { let s = rect(0, 0, 673, H, 0, 'fill="url(#skyL)"') + rect(673, 0, 673, H, 0, 'fill="url(#skyR)"') + rect(0, 0, 673, H, 0, 'fill="url(#bgL)"') + rect(673, 0, 673, H, 0, 'fill="url(#bgR)"') + rect(0, 0, W, H, 0, 'fill="url(#lame)"');
      for (let i = 0; i < 90; i++) { const x = R() * W, y = R() * H, r = 6 + R() * 9; s += at(x, y, R() * 50 - 25, `<path d="${[heartD(r), starD(r, .55), twinkleD(r * 1.5)][i % 3]}" fill="${['#fff', LT[i % 6], '#fff'][i % 3]}" opacity=".95"/>`); }
      return s + spineRect + stones(16, 16, 640, 16, -1, 15) + stones(706, 16, 1330, 16, -1, 15) + stones(16, 31, 16, 1152, -1, 15) + stones(1330, 31, 1330, 1152, -1, 15); },
    frame: (k, x, y, w, h, i) => box(x, y, w, h, i % 6),
    label: (x, y, s, i) => text(x, y, s, 23, F, `fill="${P[i % 6]}" stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round"`),
    head: (x, y, w, s, i, k) => {
      if (k === 'best') return puffy(x + 24, y + 58, s, 36, { anchor: 'start', sp: 0 });
      const small = k === 'good' || k === 'bad', cx = x + w / 2;
      return puffy(cx, y + (small ? 54 : 58), s, small ? 26 : 39, { sp: small ? 0 : 3, cols: k === 'good' ? [0, 3, 5] : k === 'bad' ? [4, 1, 2] : undefined, out: k === 'bad' ? '#4a35b8' : OUT });
    },
    ring: (x, y, i) => petals(8, 23, 8.5, 9, `fill="${LT[[0, 3, 2, 4, 1][i]]}"`).replace(/^/, `<g transform="translate(${x} ${y})">`) + '</g>' + circle(x, y, 25, `fill="#fff" stroke="${P[[0, 3, 2, 4, 1][i]]}" stroke-width="3.4"`),
    bullet: (x, y, i, k) => at(x, y, -8, i % 2 && k !== 'good' ? star(i % 6, 13) : jewel(i % 6, 11)),
    rank: (x, y, i) => put(x, y + 5, .92, -5, star([3, 4, 5][i], 32) + text(0, 11, i + 1, 27, F, 'fill="#fff" stroke="#8a1f6a" stroke-width="5" paint-order="stroke" text-anchor="middle"') + (i ? '' : at(0, -29, 0, crown(), .5))),
    deco: (spare, L) => {
      const n = L.participantCount; let s = '';
      const g = (...a) => { s += put(...a); };
      // 見出しの左右
      g(98, 262, .72, -12, bow(0)); g(158, 262, .62, 10, cherry()); g(522, 262, .74, 10, butterfly(1, 0)); g(588, 262, .72, 8, star(3));
      g(764, 84, .72, -10, crown()); g(1238, 84, .66, 12, berry()); g(1282, 62, .74, 14, heart(0));
      // 欄の角
      g(50, 216, .7, -16, heart(2)); g(630, 740, .82, 14, jewel(1)); g(46, 746, .74, -14, star(3)); g(343, 782, .72, 0, bow(5)); g(1306, 692, .66, 10, bow(0)); g(386, 50, .62, 12, star(3)); g(632, 122, .7, 12, jewel(5));
      // 回答欄の右上
      L.cells.forEach((c, i) => { const y = c.y + 25, x = c.x + c.w, it = [() => cherry(), () => butterfly(5, 3), () => berry(), () => jewel(4), () => note8(2), () => bow(1)][i];
        if (n <= 3) { g(x - 38, y + 4, .62, 8, it()); g(x - 86, y + 2, .5, -8, star((i + 3) % 6)); s += tag(x - 196, y + 1, ['ずっとなかよし', 'ラブラブ', 'ナイショだよ'][i], (i + 1) % 6, -3, 17); } else g(x - 36, y, .5, 8, it()); });
      // 下のシール帯
      g(78, 1106, .86, -6, bunny()); s += tag(196, 1072, 'なかよし', 0, -5); g(156, 1128, .8, 10, heart(5)); g(218, 1124, .82, -8, cherry()); g(280, 1096, .84, 6, lolly(1)); g(338, 1112, .74, 10, phone()); g(404, 1086, .82, -10, butterfly(2, 0)); g(400, 1138, .62, 8, jewel(3)); g(458, 1112, .84, -4, ice()); s += tag(520, 1068, 'サイコー', 2, -3); g(514, 1126, .84, -12, star(3)); g(594, 1118, .88, 6, bear());
      g(744, 1130, .72, -8, bow(1)); s += tag(866, 1130, 'トモダチ×2', 5, -3); g(974, 1130, .72, 8, berry()); g(1034, 1130, .8, -8, star(2)); g(1106, 1062, .9, -8, jewel(0)); g(1108, 1126, .78, 10, butterfly(1, 3)); g(1176, 1090, .82, 7, phone()); g(1258, 1102, 1, 5, bunny());
      g(1062, 1032, .6, 12, bow(0));
      if (spare) { const cx = spare.x + 146, cy = spare.y + spare.h / 2; g(cx - 50, cy + 14, 1, -8, bear()); g(cx + 50, cy - 18, .95, 10, heart(0)); g(cx + 64, cy + 34, .8, -8, star(3)); }
      return s;
    },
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
  o += t.deco(spare, L);
  return { title: t.title, ink: t.ink, layout: L, svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${t.defs}${t.extraDefs || ''}</defs>${o}` };
}
module.exports = { paper, themes: Object.keys(themes) };
