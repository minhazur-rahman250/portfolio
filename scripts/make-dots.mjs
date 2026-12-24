// Turns five pictures into the same 16,516 dots. One dot stands for 10,000 people counted in the 2022 census.
// Output per picture: 8 bytes a dot (x and y as 16 bits, red, green, blue, spare). Run: npm run dots
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const districts = JSON.parse(readFileSync('assets/districts.json')),
  map = JSON.parse(readFileSync('assets/map.json'));
const people = districts.reduce((s, d) => s + d.people, 0),
  COUNT = Math.round(people / 10_000);
let seed = 20221215;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const raster = async (svg, w, h) =>
  (
    await sharp(Buffer.from(svg))
      .resize(w, h, { fit: 'fill' })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
  ).data;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

/** Spreads n dots evenly over the pixels that are allowed: best of a few random tries, using a grid of neighbours. */
function spread(n, w, h, allowed) {
  const cells = [];
  for (let i = 0; i < w * h; i++) if (allowed(i)) cells.push(i);
  const gap = Math.sqrt(cells.length / n),
    g = gap,
    cols = Math.ceil(w / g),
    grid = new Map(),
    out = [];
  const near = (x, y) => {
    let m = 1e9;
    const cx = Math.floor(x / g),
      cy = Math.floor(y / g);
    for (let a = -2; a <= 2; a++)
      for (let b = -2; b <= 2; b++)
        for (const [px, py] of grid.get((cy + b) * cols + cx + a) ?? []) m = Math.min(m, (px - x) ** 2 + (py - y) ** 2);
    return m;
  };
  while (out.length < n) {
    let best,
      far = -1;
    for (let k = 0; k < 9; k++) {
      const i = cells[Math.floor(rnd() * cells.length)],
        x = (i % w) + rnd(),
        y = Math.floor(i / w) + rnd(),
        d = near(x, y);
      if (d > far) {
        far = d;
        best = [x, y, i];
      }
    }
    const key = Math.floor(best[1] / g) * cols + Math.floor(best[0] / g);
    grid.set(key, [...(grid.get(key) ?? []), best]);
    out.push(best);
  }
  return out;
}
/** Sorting by a loose diagonal keeps neighbours together in flight, so the dots move like a flock and not like noise. */
const save = (name, dots) => {
  if (dots.length !== COUNT) throw new Error(`${name}: ${dots.length} dots, expected ${COUNT}`);
  const order = dots
      .map((d) => [d.x * 0.55 + d.y + rnd() * 0.16, d])
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1]),
    b = Buffer.alloc(COUNT * 8);
  order.forEach((d, i) => {
    b.writeUInt16LE(Math.round(Math.min(1, Math.max(0, d.x)) * 65535), i * 8);
    b.writeUInt16LE(Math.round(Math.min(1, Math.max(0, d.y)) * 65535), i * 8 + 2);
    d.c.forEach((v, k) => b.writeUInt8(Math.min(255, Math.max(0, Math.round(v))), i * 8 + 4 + k));
  });
  writeFileSync(`public/dots/${name}.bin`, b);
};
const fromSvg = async (svg, n = COUNT, w = 800, h = 800) => {
  const px = await raster(svg, w, h);
  return spread(n, w, h, (i) => px[i * 4 + 3] > 128).map(([x, y, i]) => ({
    x: x / w,
    y: y / h,
    c: [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]].map((v) => v + (rnd() - 0.5) * 22),
  }));
};
const S = (inner, box = '0 0 400 400') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${inner}</svg>`;

// 1. Portrait: the GitHub profile photo, cut out by hand so the flowers behind are left away.
{
  const W = 920,
    cut = await raster(
      S(
        '<path fill="#fff" d="M214 84Q218 58 246 48Q288 42 306 72Q313 104 304 140Q296 154 284 160L281 184L300 200L332 214Q352 232 360 290L370 372Q366 402 342 410L334 424V460H136V418L96 412Q64 400 67 376L96 312L120 240Q138 218 214 188L223 168Q212 128 214 84Z"/>',
        '0 0 460 460',
      ),
      W,
      W,
    );
  const { data } = await sharp('assets/portrait.jpg')
    .resize(W, W, { kernel: 'lanczos3' })
    .sharpen({ sigma: 1.6 })
    .modulate({ saturation: 1.15 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  save(
    'portrait',
    spread(COUNT, W, W, (i) => cut[i * 4 + 3] > 128).map(([x, y, i]) => ({
      x: (x / W) * 1.08 - 0.02,
      y: (y / W) * 1.08 - 0.08,
      c: [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]],
    })),
  );
}
// 2. A leaf with rust, as in Leaf Atlas.
{
  const veins = [
    [110, 92],
    [152, 122],
    [196, 132],
    [240, 124],
    [284, 98],
  ]
    .map(
      ([y, w]) =>
        `M200 ${y + 26}Q${200 - w / 2} ${y} ${200 - w} ${y - 22}M200 ${y + 26}Q${200 + w / 2} ${y} ${200 + w} ${y - 22}`,
    )
    .join('');
  const spots = Array.from({ length: 34 }, () => [80 + rnd() * 240, 60 + rnd() * 270, 4 + rnd() * 10])
    .map(
      ([x, y, r]) =>
        `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="#f0cf4a"/><circle cx="${x}" cy="${y}" r="${r}" fill="#e0601c"/>`,
    )
    .join('');
  save(
    'leaf',
    await fromSvg(
      S(
        `<defs><radialGradient id="g"><stop offset="0" stop-color="#c0ea70"/><stop offset="1" stop-color="#3da04a"/></radialGradient><clipPath id="c"><path d="M200 14C296 62 350 152 336 244C324 322 262 358 200 372C138 358 76 322 64 244C50 152 104 62 200 14Z"/></clipPath></defs><path d="M200 366Q202 384 214 398" stroke="#6fbf58" stroke-width="9" fill="none"/><g clip-path="url(#c)"><rect width="400" height="400" fill="url(#g)"/>${spots}<path d="M200 14V372${veins}" stroke="#f0ffd0" stroke-width="5" fill="none"/></g>`,
      ),
    ),
  );
}
// 3. Bangladesh: every district gets its true share of the dots.
{
  const W = 600,
    H = 820,
    ids = await raster(
      S(
        districts
          .map((d, i) => `<path shape-rendering="crispEdges" fill="rgb(${i + 1},0,0)" d="${map.shapes[d.code]}"/>`)
          .join(''),
        `0 0 ${W} ${H}`,
      ),
      W * 2,
      H * 2,
    );
  const share = districts.map((d) => {
    const v = (d.people / people) * COUNT;
    return { n: Math.floor(v), rest: v % 1 };
  });
  let left = COUNT - share.reduce((s, x) => s + x.n, 0);
  for (const x of [...share].sort((a, b) => b.rest - a.rest)) if (left-- > 0) x.n++;
  const lo = Math.min(...districts.map((d) => d.literacy)),
    hi = Math.max(...districts.map((d) => d.literacy)),
    from = hex('#8d98e6'),
    to = hex('#1f2a6b');
  save(
    'bangladesh',
    districts.flatMap((d, k) =>
      spread(share[k].n, W * 2, H * 2, (i) => ids[i * 4] === k + 1 && ids[i * 4 + 3] === 255).map(([x, y]) => ({
        x: (x / 2 - W / 2) / H + 0.5,
        y: y / 2 / H,
        c: from.map((v, j) => v + ((to[j] - v) * (d.literacy - lo)) / (hi - lo)),
      })),
    ),
  );
}
// 4. The finger without its voting ink. The missing ink drifts beside it.
{
  const finger = S(
      '<path fill="#d89d74" d="M96 400V138C96 76 128 34 178 34s82 42 82 104v262z"/><path fill="#c08058" d="M96 400V138C96 76 128 34 178 34c-32 18-46 60-46 108v258z"/><path fill="#fbe6d6" d="M128 142c0-50 18-78 50-78s50 28 50 78v28c0 12-20 19-50 19s-50-7-50-19z"/><path d="M118 272q60 17 118 0M120 290q56 16 114 0M122 368q54 15 112 0" stroke="#9c6240" stroke-width="5" fill="none"/>',
    ),
    ink = '<path fill="#fff" d="M204 104c16-5 36 2 60 8 6 40 4 74-2 102-20 6-34 6-50 2-12-32-16-76-8-112z"/>',
    INK = 1500;
  const [a, b] = await Promise.all([raster(finger, 800, 800), raster(S(ink), 800, 800)]);
  const body = spread(COUNT - INK, 800, 800, (i) => a[i * 4 + 3] > 128 && b[i * 4 + 3] < 128).map(([x, y, i]) => ({
    x: x / 800,
    y: y / 800,
    c: [a[i * 4], a[i * 4 + 1], a[i * 4 + 2]].map((v) => v + (rnd() - 0.5) * 20),
  }));
  const drops = Array.from({ length: INK }, () => {
    const t = rnd() * Math.PI * 2,
      r = Math.sqrt(rnd()) * (0.09 + rnd() * 0.09);
    return {
      x: 0.84 + Math.cos(t) * r * 0.7,
      y: 0.36 + Math.sin(t) * r * 1.25,
      c: hex(rnd() > 0.35 ? '#b48cff' : '#8a4df0'),
    };
  });
  save('finger', [...body, ...drops]);
}
// 5. A leave calendar with the Friday and Saturday weekend, and three approved days.
{
  const day = (c, r, fill) =>
    `<rect x="${22 + c * 52}" y="${104 + r * 56}" width="43" height="46" rx="7" fill="${fill}"/>`;
  let cells = '';
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 7; c++)
      if (!(r === 0 && c < 2) && !(r === 4 && c > 4))
        cells += day(c, r, r === 2 && c > 1 && c < 5 ? '#127a49' : c > 4 ? '#e08a00' : '#34434f');
  save(
    'calendar',
    await fromSvg(
      S(
        `<rect x="22" y="22" width="355" height="56" rx="9" fill="#b32f2f"/><rect x="82" y="6" width="18" height="38" rx="9" fill="#34434f"/><rect x="298" y="6" width="18" height="38" rx="9" fill="#34434f"/>${cells}<path d="M140 238l20 20 34-40M244 238" stroke="#fff" stroke-width="0" fill="none"/>`,
      ),
    ),
  );
}
console.log(COUNT, 'dots in each picture');
