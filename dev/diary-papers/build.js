// node build.js [テーマ] [人数]  → paper-<テーマ>-<人数>.png と layout-<人数>.json、記入例 preview-*.jpg を作る
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { paper, themes } = require('./papers');
const only = process.argv[2], counts = process.argv[3] ? [+process.argv[3]] : [2, 3, 4, 5, 6];
const names = ['みかん', 'ゆず', 'すもも', 'りんご', 'かりん', 'あんず'];
const ans = ['雪の温泉街で足湯につかりたい', '水族館でペンギンを見たいな', 'スケートに挑戦！', 'みんなで鍋パーティー', 'イルミネーションを見たい', '初日の出を見に行きたい'];
const sample = (id) => { const [k, i] = id.split('_'); return { today: 'みかん', date_month: '12', date_day: '26', tomorrow: 'ゆず',
  diary: '今日は放課後にゆずと図書室へ行って、文化祭の出し物の案をたくさん考えたよ。途中でおなかがすいて、帰りに肉まんを半分こした。寒かったけどとても楽しい一日だった！',
  good: '肉まんが熱々！', bad: '手袋を忘れた', question: '冬休みにみんなで行ってみたい場所と、そこで一番やりたいことを教えてね！',
  best_topic: '最近おいしかったもの', best1: '駅前のパン屋の焼きたてメロンパン', best2: '半分この肉まん', best3: 'ゆずのはちみつレモン' }[id] || (k === 'answer' ? ans[i] : k === 'author' ? names[i] : ''); };
const dir = __dirname, out = path.join(dir, 'papers'), html = path.join(dir, '.render.html');
const css = ['hachi-maru-pop/400', 'kaisei-decol/400', 'kiwi-maru/400', 'kiwi-maru/500', 'mochiy-pop-one/400', 'yomogi/400', 'zen-maru-gothic/400', 'zen-maru-gothic/700'].map((x) => `<link rel="stylesheet" href="node_modules/@fontsource/${x}.css">`).join('');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(html, `<!doctype html><meta charset="utf-8">${css}<style>body{margin:0}svg{display:block}</style><div id="a"></div>`);
  const b = await chromium.launch(); let bad = 0;
  await Promise.all(themes.filter((t) => !only || t === only).map(async (key) => {
    const page = await b.newPage({ viewport: { width: 1346, height: 1168 } });
    await page.goto('file://' + html);
    for (const n of counts) {
      const p = paper(key, n), { boxes, cells, ...L } = p.layout;
      const data = L.slots.map((s) => ({ ...s, text: sample(s.id) }));
      await page.evaluate(async ({ svg }) => { document.getElementById('a').innerHTML = svg + '<g id="ink"></g></svg>';
        const byFont = {}; document.querySelectorAll('text').forEach((t) => { const k = `${t.getAttribute('font-weight') || 400} 28px ${t.getAttribute('font-family')}`; byFont[k] = (byFont[k] || '') + t.textContent; });
        await Promise.all(Object.entries(byFont).map(([k, s]) => document.fonts.load(k, s))); await document.fonts.ready; }, p);
      await page.screenshot({ path: path.join(out, `paper-${key}-${n}.png`) });
      const over = await page.evaluate(async ({ data, ink }) => {
        await document.fonts.load("28px Yomogi", data.map((s) => s.text).join('')); await document.fonts.ready;
        const g = document.getElementById('ink'), over = [], ns = 'http://www.w3.org/2000/svg';
        for (const s of data) { let rest = [...s.text];
          for (const y of s.lineTops) { if (!rest.length) break;
            const t = document.createElementNS(ns, 'text'); for (const [k, v] of Object.entries({ x: s.x, y: y + s.fontSize, 'font-size': s.fontSize, 'font-family': 'Yomogi', fill: ink })) t.setAttribute(k, v); g.append(t);
            let m = 0; while (m < rest.length) { t.textContent = rest.slice(0, m + 1).join(''); if (t.getComputedTextLength() > s.width) break; m++; }
            if (m < rest.length && '。、！？ーっゃゅょ'.includes(rest[m])) m--; t.textContent = rest.slice(0, m).join(''); rest = rest.slice(m); }
          if (rest.length) over.push(`${s.id}: ${rest.join('')}`); }
        return over; }, { data, ink: p.ink });
      if (over.length) { bad++; console.log('はみ出し', key, n, over); }
      await page.screenshot({ path: path.join(out, `preview-${key}-${n}.jpg`), type: "jpeg", quality: 88 });
      if (key === (only || themes[0])) fs.writeFileSync(path.join(out, `layout-${n}.json`), JSON.stringify(L, null, 1) + '\n');
    }
    await page.close();
  }));
  await b.close(); fs.unlinkSync(html); console.log(bad ? 'NG' : 'OK: 記入例はすべて欄に収まった'); process.exitCode = bad ? 1 : 0;
})();
