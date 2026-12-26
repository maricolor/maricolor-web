// 全テーマ共通の欄の座標。人数(2〜6)で回答欄だけが変わる。
const W = 1346, H = 1168;
const range = (n) => [...Array(n).keys()];

function layout(n) {
  const two = n >= 4, rows = two ? Math.ceil(n / 2) : n;
  const top = 246, total = 430, gap = 14;
  const ch = (total - gap * (rows - 1)) / rows, cw = two ? 293 : 600;
  const tall = rows === 2;
  const cells = range(n).map((i) => {
    const c = two ? i % 2 : 0, r = two ? Math.floor(i / 2) : i;
    return { x: 706 + c * (cw + 14), y: Math.round(top + r * (ch + gap)), w: cw, h: Math.round(ch) };
  });
  const boxes = {
    today: [48, 46, 346, 64], date: [410, 46, 228, 64], mood: [48, 126, 590, 82],
    diary: [48, 226, 590, 524], good: [48, 772, 287, 274], bad: [351, 772, 287, 274],
    question: [706, 46, 600, 186], best: [706, 692, 600, 316], tomorrow: [706, 1030, 372, 64],
  };
  const slot = (id, x, width, fontSize, lineTops) => ({
    id, x, y: lineTops[0], width, height: lineTops[lineTops.length - 1] - lineTops[0] + fontSize + 6,
    fontSize, lines: lineTops.length, lineTops,
  });
  const slots = [
    slot('today', 212, 166, 28, [61]),
    slot('date_month', 500, 42, 28, [61]), slot('date_day', 574, 42, 28, [61]),
    slot('diary', 84, 520, 28, range(9).map((i) => 304 + i * 47)),
    slot('good', 98, 218, 26, [850, 908, 966]), slot('bad', 401, 218, 26, [850, 908, 966]),
    slot('question', 738, 536, 28, [126, 174]),
    ...cells.flatMap((c, i) => {
      const tops = tall ? [60, 106, 152] : [48, 88];
      return [slot(`answer_${i}`, c.x + 24, c.w - 48, 26, tops.map((t) => c.y + t)),
        slot(`author_${i}`, c.x + 52, 150, 22, [c.y + 11])];
    }),
    slot('best_topic', 930, 344, 28, [714]),
    ...[0, 1, 2].map((i) => slot(`best${i + 1}`, 798, 478, 28, [786 + i * 70])),
    slot('tomorrow', 870, 190, 28, [1045]),
  ];
  return { participantCount: n, sourceWidth: W, sourceHeight: H, splitX: 673, slots,
    moodCenters: range(5).map((i) => [250 + i * 80, 167]), boxes, cells };
}
if (typeof module !== 'undefined') module.exports = { layout, W, H };
