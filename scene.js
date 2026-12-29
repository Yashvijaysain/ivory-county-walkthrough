// Ivory County Plan A, 3 BHK. All plan numbers are pixels of the brochure drawing; S turns them into metres.
// Used by the page and by the light baker, so the order in which things are added must not change without a re-bake.
globalThis.buildFlat = function () {
  const S = 0.0075, H = 2.9;
  const lin = h => [16, 8, 0].map(s => Math.pow(((h >> s) & 255) / 255, 2.2));
  const mk = (hex, tex, f0 = .0, rough = 1, o = {}) => ({ c: lin(hex), tex, f0, rough, ...o });
  const M = {
    paint: mk(0xf0ebe2), accent: mk(0xcfc5b6), ceil: mk(0xf7f5f1), ext: mk(0xe9e2d6), skirt: mk(0xf3efe8, 0, .03, .4),
    marble: mk(0xe6ded2, 'marble', .05, .1), oak: mk(0xb89776, 'plank', .04, .38), deck: mk(0xb08f6e, 'deck'), stone: mk(0x9a9086, 'stone', .04, .3),
    tile: mk(0xded5c8, 'tile', .05, .16), ktile: mk(0xeeebe4, 'ktile', .05, .15), cap: mk(0x4a443d, 0, 0, 1, { em: [.075, .066, .056] }),
    walnut: mk(0x765742, 'grain', .04, .4), door: mk(0x9d7a5c, 'grain', .04, .35), lac: mk(0xeee9e0, 0, .04, .25), sage: mk(0x75816f, 0, .04, .3),
    granite: mk(0x2b2a29, 'granite', .05, .12), stoneTop: mk(0xe9e4da, 'marble', .05, .15), upvc: mk(0xf4f4f2, 0, .04, .3),
    sofa: mk(0xcabda8, 'weave'), sofaD: mk(0x6f7f78, 'weave'), linen: mk(0xf1ece3, 'weave'), duvet: mk(0xe9e3d8, 'weave'), rust: mk(0xa56a50, 'weave'), navy: mk(0x3d5064, 'weave'), sand: mk(0xb9a386, 'weave'), olive: mk(0x7f8260, 'weave'), head: mk(0xa89780, 'weave'), headB: mk(0x5f7480, 'weave'),
    rug: mk(0xd9d0c1, 'rug'), rugB: mk(0x9fa9a8, 'rug'), brass: mk(0x8a6a3c, 0, .5, .5), steel: mk(0x85888a, 0, .5, .55), black: mk(0x1d1d1e, 0, .04, .3), screen: mk(0x0b0c0e, 0, .05, .02),
    cer: mk(0xf4f4f2, 0, .05, .1), mirror: mk(0x111111, 0, .9, 0), pot: mk(0xd8d2c7), leaf: mk(0x4d7a43, 0, .03, .4, { ds: 1 }), soil: mk(0x3a2c22), sheer: mk(0xf5f1e9, 'weave', 0, 1, { ds: 1, trans: .45 }), drape: mk(0xb9ab97, 'weave', 0, 1, { ds: 1, trans: .04 }),
    lamp: mk(0xffffff, 0, 0, 1, { em: [2.6, 2.1, 1.5] }), disc: mk(0xffffff, 0, 0, 1, { em: [5, 4.4, 3.6] }), art1: mk(0xffffff, 'art1'), art2: mk(0xffffff, 'art2'), art3: mk(0xffffff, 'art3'), book1: mk(0xa9563a), book2: mk(0x39505c), book3: mk(0xd9c8a6),
  };
  const rooms = {
    living: { n: 'Living and dining', r: [[57, 702, 511, 1409], [511, 963, 1055, 1409]], box: [57, 702, 1055, 1409] },
    foyer: { n: 'Foyer', r: [[57, 1409, 220, 1750]] }, kitchen: { n: 'Kitchen', r: [[252, 1409, 822, 1734]] }, passage: { n: 'Passage', r: [[1055, 963, 1433, 1117]] },
    bed1: { n: 'Bedroom 1', r: [[791, 324, 1237, 951]] }, bed2: { n: 'Bedroom 2', r: [[1270, 324, 1716, 951]] },
    bed3: { n: 'Bedroom 3', r: [[1445, 963, 1971, 1427], [1445, 1409, 1611, 1489]], box: [1445, 963, 1971, 1427] },
    t1: { n: 'Toilet 1', r: [[535, 504, 779, 951]], wet: 1 }, t2: { n: 'Toilet 2', r: [[1728, 504, 1971, 951]], wet: 1 }, t3: { n: 'Toilet 3', r: [[1067, 1129, 1433, 1409]], wet: 1 },
    bl: { n: 'Living balcony', r: [[57, 445, 503, 688]], out: 1 }, bb: { n: 'Bedroom balcony', r: [[770, 68, 1737, 310]], out: 1 }, bk: { n: 'Kitchen balcony', r: [[843, 1441, 1437, 1683]], out: 1 }, b3: { n: 'Bedroom 3 balcony', r: [[1611, 1441, 2002, 1683]], out: 1 },
  };
  const roomAt = (x, z) => { for (const k in rooms) for (const r of rooms[k].r) if (x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]) return k; return 'out'; };
  const quads = [], meshes = [], lights = [], glass = [], solids = [], blocks = [];
  const quad = (o, u, v, mat, room, dens) => quads.push({ o, u, v, mat, room, dens });

  // ---------- walls ----------
  const wall = (x0, z0, x1, z1, ops = []) => {
    const alongX = x1 - x0 > z1 - z0, a0 = alongX ? x0 : z0, a1 = alongX ? x1 : z1;
    const put = (a, b, y0, y1) => { if (b - a > .5 && y1 - y0 > .01) solids.push(alongX ? [a, z0, b, z1, y0, y1] : [x0, a, x1, b, y0, y1]); };
    let p = a0; for (const [a, b, y0, y1] of ops) { put(p, a, 0, H); put(a, b, 0, y0); put(a, b, y1, H); p = b; } put(p, a1, 0, H);
  };
  const D = 2.1, G = 2.4;
  wall(34, 445, 57, 1767); wall(57, 688, 76, 720); wall(76, 688, 475, 702, [[76, 475, 0, G]]); wall(475, 688, 503, 748);
  wall(503, 310, 535, 963); wall(535, 310, 549, 390); wall(535, 871, 556, 963);
  wall(535, 492, 770, 504, [[618, 698, 1.5, D]]); wall(770, 310, 791, 504); wall(779, 504, 791, 951, [[738, 845, 0, D]]);
  wall(791, 310, 824, 342); wall(824, 310, 1224, 324, [[824, 1224, 0, G]]); wall(1224, 310, 1237, 342); wall(1237, 310, 1270, 963); wall(1270, 310, 1284, 342); wall(1270, 931, 1284, 963);
  wall(556, 951, 1237, 963, [[791, 911, 0, D]]);
  wall(1284, 310, 1683, 324, [[1284, 1683, 0, G]]); wall(1683, 310, 1716, 342); wall(1716, 310, 1737, 492); wall(1716, 492, 1728, 951, [[765, 871, 0, D]]);
  wall(1284, 951, 1971, 963, [[1284, 1403, 0, D]]); wall(1728, 492, 1971, 504, [[1809, 1889, 1.5, D]]); wall(1971, 310, 2002, 1441); wall(1950, 871, 1971, 951); wall(1950, 1409, 1971, 1441); wall(1957, 310, 1971, 390);
  wall(1433, 963, 1445, 1409, [[963, 1083, 0, D], [1302, 1409, 0, D]]); wall(1055, 1117, 1433, 1129, [[1201, 1307, 0, D]]); wall(1055, 1129, 1067, 1409);
  wall(815, 1409, 1445, 1441); wall(676, 1409, 815, 1424); wall(263, 1409, 676, 1421, [[346, 676, 0, G]]);
  wall(220, 1409, 252, 1767); wall(252, 1409, 263, 1441); wall(252, 1734, 903, 1767); wall(57, 1750, 220, 1767, [[57, 196, 0, D]]);
  wall(822, 1441, 843, 1734, [[1521, 1627, 0, D], [1627, 1683, 1.05, D]]); wall(892, 1671, 903, 1734);
  wall(1424, 1441, 1445, 1510); wall(1445, 1489, 1632, 1510); wall(1611, 1409, 1632, 1489); wall(1632, 1427, 1950, 1441, [[1632, 1950, 0, G]]); wall(1989, 1441, 2002, 1683); wall(1697, 28, 1737, 107);

  const inSolid = (x, y, z) => solids.some(s => x > s[0] && x < s[2] && z > s[1] && z < s[3] && y > s[4] && y < s[5]);
  const ex = new Set(), ez = new Set();
  for (const s of solids) { ex.add(s[0]); ex.add(s[2]); ez.add(s[1]); ez.add(s[3]); }
  for (const k in rooms) for (const r of rooms[k].r) { ex.add(r[0]); ex.add(r[2]); ez.add(r[1]); ez.add(r[3]); }
  for (const s of solids) {
    const [x0, z0, x1, z1, y0, y1] = s, ym = (y0 + y1) / 2;
    const side = (alongX, fix, a0, a1, sg) => {
      const cuts = [a0, ...[...(alongX ? ex : ez)].filter(e => e > a0 + .5 && e < a1 - .5).sort((a, b) => a - b), a1];
      let run = null; const flush = () => {
        if (!run) return; const { a, b, room, mat } = run; run = null;
        const len = (b - a) * S;
        // u x v must point outwards
        const o = alongX ? [(sg > 0 ? a : b) * S, y0, fix * S] : [fix * S, y0, (sg > 0 ? b : a) * S];
        const u = alongX ? [sg * len, 0, 0] : [0, 0, -sg * len];
        quad(o, u, [0, y1 - y0, 0], mat, room, 20);
        if (mat === 'paint' && y0 === 0 && len > .1) { const e = .012, n = alongX ? [0, 0, sg * e] : [sg * e, 0, 0], q = [o[0] + n[0], 0, o[2] + n[2]]; quad(q, u, [0, .09, 0], 'skirt', room, 16); quad([q[0], .09, q[2]], u, [-n[0], 0, -n[2]], 'skirt', room, 10); }
      };
      for (let i = 0; i + 1 < cuts.length; i++) {
        const a = cuts[i], b = cuts[i + 1], m = (a + b) / 2, px = alongX ? m : fix + sg * 3, pz = alongX ? fix + sg * 3 : m;
        if (inSolid(px, ym, pz)) { flush(); continue; }
        const room = roomAt(px, pz), R = rooms[room], mat = !R || R.out ? 'ext' : R.wet ? 'tile' : 'paint';
        if (run && run.room === room && run.b === a) run.b = b; else { flush(); run = { a, b, room, mat }; }
      } flush();
    };
    side(true, z1, x0, x1, 1); side(true, z0, x0, x1, -1); side(false, x1, z0, z1, 1); side(false, x0, z0, z1, -1);
    const w = (x1 - x0) * S, d = (z1 - z0) * S, rm = roomAt((x0 + x1) / 2, z1 + 4);
    quad([x0 * S, y1, z1 * S], [w, 0, 0], [0, 0, -d], y1 === H ? 'cap' : 'upvc', rm, 16);
    if (y0 > 0) quad([x0 * S, y0, z0 * S], [w, 0, 0], [0, 0, d], 'paint', rm, 16);
  }
  // ---------- floors and ceilings ----------
  const fl = (x0, z0, x1, z1, mat, room, cm = 'ceil') => {
    quad([x0 * S, 0, z1 * S], [(x1 - x0) * S, 0, 0], [0, 0, (z0 - z1) * S], mat, room, 36);
    quad([x0 * S, H, z0 * S], [(x1 - x0) * S, 0, 0], [0, 0, (z1 - z0) * S], cm, room, 14);
  };
  fl(45, 695, 519, 957, 'marble', 'living'); fl(45, 957, 1061, 1415, 'marble', 'living'); fl(1061, 957, 1439, 1123, 'marble', 'passage');
  fl(45, 1415, 236, 1760, 'marble', 'foyer'); fl(236, 1415, 833, 1750, 'marble', 'kitchen');
  fl(785, 317, 1253, 957, 'oak', 'bed1'); fl(1253, 317, 1722, 957, 'oak', 'bed2'); fl(1439, 957, 1986, 1434, 'oak', 'bed3'); fl(1439, 1434, 1621, 1500, 'oak', 'bed3');
  fl(519, 498, 785, 957, 'stone', 't1'); fl(1722, 498, 1986, 957, 'stone', 't2'); fl(1061, 1123, 1439, 1425, 'stone', 't3');
  fl(45, 445, 463, 695, 'deck', 'bl', 'ext'); fl(463, 595, 519, 695, 'deck', 'bl', 'ext'); fl(770, 68, 1737, 317, 'deck', 'bb', 'ext'); fl(833, 1425, 1437, 1683, 'deck', 'bk', 'ext'); fl(1620, 1434, 1995, 1683, 'deck', 'b3', 'ext');

  // ---------- mesh helpers (metres) ----------
  let T = [0, 0, 1, 0], R = 'living';
  const at = (px, pz, rot, f) => { const o = T; T = [px * S, pz * S, Math.cos(rot), Math.sin(rot)]; f(); T = o; };
  const add = (mat, pos, nor, uv, idx) => {
    const [tx, tz, c, s] = T, p = [], n = [];
    for (let i = 0; i < pos.length; i += 3) { const x = pos[i], z = pos[i + 2], a = nor[i], b = nor[i + 2], l = Math.hypot(a, nor[i + 1], b) || 1; p.push(x * c + z * s + tx, pos[i + 1], -x * s + z * c + tz); n.push((a * c + b * s) / l, nor[i + 1] / l, (-a * s + b * c) / l); }
    const I = []; for (let i = 0; i < idx.length; i += 3) {
      const [a, b, d] = [idx[i], idx[i + 1], idx[i + 2]], P = k => [p[k * 3], p[k * 3 + 1], p[k * 3 + 2]], A = P(a), B = P(b), C = P(d);
      const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], g = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const q = g[0] * (n[a * 3] + n[b * 3] + n[d * 3]) + g[1] * (n[a * 3 + 1] + n[b * 3 + 1] + n[d * 3 + 1]) + g[2] * (n[a * 3 + 2] + n[b * 3 + 2] + n[d * 3 + 2]);
      if (Math.hypot(...g) < 1e-9) continue; q >= 0 ? I.push(a, b, d) : I.push(a, d, b);
    }
    meshes.push({ mat, room: R, pos: p, nor: n, uv, idx: I });
  };
  // rounded box, centre x,z and bottom y
  const box = (mat, x, y, z, w, h, d, r = .006, o = {}) => {
    r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const st = o.st || .22, puff = o.puff || 0, hf = [w / 2, h / 2, d / 2], ctr = [x, y + h / 2, z];
    const grid = k => { const a = hf[k], n = Math.max(1, Math.ceil((2 * a - 2 * r) / st)), g = [-a]; if (r > .03) g.push(-a + r * .4); for (let i = 0; i <= n; i++) g.push(-a + r + (2 * a - 2 * r) * i / n); if (r > .03) g.push(a - r * .4); g.push(a); return g; };
    const pos = [], nor = [], uv = [], idx = [], gs = [grid(0), grid(1), grid(2)];
    for (let k = 0; k < 3; k++) for (const sg of [-1, 1]) {
      const a = (k + 1) % 3, b = (k + 2) % 3, ga = gs[a], gb = gs[b], base = pos.length / 3;
      for (const pa of ga) for (const pb of gb) {
        const p = [0, 0, 0]; p[k] = sg * hf[k]; p[a] = pa; p[b] = pb;
        const inn = p.map((v, i) => Math.max(-hf[i] + r, Math.min(hf[i] - r, v))), n = p.map((v, i) => v - inn[i]), l = Math.hypot(...n), q = inn.map((v, i) => v + n[i] / l * r), m = n.map(v => v / l);
        if (puff) { const A = pa / hf[a], B = pb / hf[b], f = (1 - A * A) * (1 - B * B), pk = puff * Math.min(1, Math.min(hf[a], hf[b]) / .15); q[k] += sg * pk * f; m[a] += pk * 2 * A * (1 - B * B) / hf[a]; m[b] += pk * 2 * B * (1 - A * A) / hf[b]; }
        pos.push(q[0] + ctr[0], q[1] + ctr[1], q[2] + ctr[2]); nor.push(...m);
        uv.push(...(k === 0 ? [q[2] + ctr[2], q[1] + ctr[1]] : k === 1 ? [q[0] + ctr[0], q[2] + ctr[2]] : [q[0] + ctr[0], q[1] + ctr[1]]));
      }
      for (let i = 0; i + 1 < ga.length; i++) for (let j = 0; j + 1 < gb.length; j++) { const v = base + i * gb.length + j, w2 = gb.length; idx.push(v, v + 1, v + w2, v + 1, v + w2 + 1, v + w2); }
    }
    add(mat, pos, nor, uv, idx);
  };
  const pic = (mat, x, y, z, w, h, d, axis) => { // framed picture; uv 0..1 on its face
    const t = .02; box('walnut', x, y, z, axis === 'x' ? .03 : w + .06, h + .06, axis === 'x' ? w + .06 : .03, .004);
    const f = d * .017, X = axis === 'x', p = X ? [[x + f, y + .03, z + d * w / 2], [x + f, y + .03, z - d * w / 2]] : [[x - d * w / 2, y + .03, z + f], [x + d * w / 2, y + .03, z + f]], n = X ? [d, 0, 0] : [0, 0, d];
    add(mat, [...p[0], ...p[1], p[1][0], p[1][1] + h, p[1][2], p[0][0], p[0][1] + h, p[0][2]], [...n, ...n, ...n, ...n], [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3]);
  };
  const cyl = (mat, x, y, z, r0, r1, h, n = 20, rows = 1, prof) => {
    const pos = [], nor = [], uv = [], idx = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { const t = i / n * 6.2832, f = j / rows, r = prof ? prof(f) : r0 + (r1 - r0) * f; pos.push(x + Math.cos(t) * r, y + h * f, z + Math.sin(t) * r); const sl = prof ? (prof(Math.max(0, f - .05)) - prof(Math.min(1, f + .05))) / (.1 * h) : (r0 - r1) / h; nor.push(Math.cos(t), sl, Math.sin(t)); uv.push(i / n * 6.28 * r0, h * f); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; idx.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
    for (const [yy, r, s] of [[y, prof ? prof(0) : r0, -1], [y + h, prof ? prof(1) : r1, 1]]) { if (r < .002) continue; const b = pos.length / 3, rings = r > .2 ? 2 : 1; pos.push(x, yy, z); nor.push(0, s, 0); uv.push(x, z); for (let q = 1; q <= rings; q++) for (let i = 0; i < n; i++) { const t = i / n * 6.2832, rr = r * q / rings; pos.push(x + Math.cos(t) * rr, yy, z + Math.sin(t) * rr); nor.push(0, s, 0); uv.push(x + Math.cos(t) * rr, z + Math.sin(t) * rr); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(b, b + 1 + i, b + 1 + j); if (rings > 1) idx.push(b + 1 + i, b + 1 + n + i, b + 1 + j, b + 1 + j, b + 1 + n + i, b + 1 + n + j); } }
    add(mat, pos, nor, uv, idx);
  };
  const rod = (mat, a, b, r = .008) => { // thin straight bar between two points
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), u = d.map(v => v / l), t = Math.abs(u[1]) > .9 ? [1, 0, 0] : [0, 1, 0], p = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]], pl = Math.hypot(...p).valueOf(), e = p.map(v => v / pl), f = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]], n = 8, pos = [], nor = [], uv = [], idx = [];
    for (const q of [a, b]) for (let i = 0; i < n; i++) { const c = Math.cos(i / n * 6.2832), s = Math.sin(i / n * 6.2832), m = [0, 1, 2].map(k => e[k] * c + f[k] * s); pos.push(q[0] + m[0] * r, q[1] + m[1] * r, q[2] + m[2] * r); nor.push(...m); uv.push(0, 0); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(i, j, n + i, j, n + j, n + i); } add(mat, pos, nor, uv, idx);
  };
  const curtain = (mat, x0, x1, z, y0, y1, amp = .035, per = .13) => {
    const n = Math.max(8, Math.round((x1 - x0) / per * 7)), rows = 8, pos = [], nor = [], uv = [], idx = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, k = 6.2832 / per, f = amp * (1 - .35 * j / rows), w = x * k + Math.sin(x * 9) * .8; pos.push(x, y0 + (y1 - y0) * j / rows, z + Math.sin(w) * f); nor.push(-Math.cos(w) * f * k, 0, 1); uv.push(x * 1.6, y0 + (y1 - y0) * j / rows); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; idx.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
    add(mat, pos, nor, uv, idx);
  };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const plant = (px, pz, h = 1.3, n = 22, pr = .17) => at(px, pz, 0, () => {
    cyl('pot', 0, 0, 0, pr * .75, pr, pr * 1.9, 20, 2); cyl('soil', 0, pr * 1.9 - .02, 0, pr * .9, pr * .9, .025, 16);
    const pos = [], nor = [], uv = [], idx = [], yb = pr * 1.9;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + rnd() * .5, f = (i + 1) / n, y = yb + (h - yb) * (.2 + .6 * f), L = (.3 + .22 * rnd()) * h * .62, W = L * .2, up = .35 + f * .9, c = Math.cos(a), s = Math.sin(a), sg = 5, b = pos.length / 3, st = pr * .35 * rnd();
      for (let j = 0; j <= sg; j++) { const t = j / sg, rr = st + L * t * Math.cos(up * (1 - t * .7)), yy = y + L * (t * Math.sin(up) - t * t * .62), w = W * Math.sin(Math.PI * Math.min(1, .08 + t * .92)) + .002; for (const q of [-1, 0, 1]) { pos.push(c * rr - s * w * q, yy + Math.abs(q) * w * .35, s * rr + c * w * q); nor.push(-c * .4 - s * q * -.3, 1, -s * .4 - c * q * .3); uv.push(t, q); } }
      for (let j = 0; j < sg; j++) for (const q of [0, 1]) { const v = b + j * 3 + q; idx.push(v, v + 1, v + 3, v + 1, v + 4, v + 3); }
      if (i % 3 === 0) rod('leaf', [0, yb, 0], [c * st, y + .02, s * st], .006);
    }
    add('leaf', pos, nor, uv, idx);
  });
  const light = (px, pz, y, r, pw, c = [1, .9, .77], down = 1) => lights.push({ p: [px * S, y, pz * S], r, c: c.map(v => v * pw), down });
  const down = (px, pz, pw = 1.6) => { at(px, pz, 0, () => { cyl('upvc', 0, H - .012, 0, .062, .062, .014, 18); cyl('disc', 0, H - .016, 0, .046, .046, .006, 16); }); light(px, pz, H - .03, .05, pw); };
  const block = (...a) => blocks.push(a);
  const lamp = (px, pz, y) => { at(px, pz, 0, () => { cyl('brass', 0, y, 0, .06, .06, .015, 16); cyl('brass', 0, y, 0, .01, .01, .24, 8); cyl('lamp', 0, y + .2, 0, .12, .09, .19, 20); }); light(px, pz, y + .3, .09, .75, [1, .8, .56], 0); };
  const books = (x, y, z, k = 3) => { for (let i = 0; i < k; i++) box(['book1', 'book3', 'book2'][i % 3], x, y + i * .028, z, .2 - i * .02, .027, .15 - i * .01, .003); };
  const vase = (x, y, z, h = .24, m = 'pot') => cyl(m, x, y, z, 0, 0, h, 18, 8, f => h * (.16 + .2 * Math.sin(Math.min(1, f * 1.25) * 2.9)) * (f > .8 ? 1 : 1));

  // ---------- doors ----------
  const doorLeaf = (hx, hz, rot, w, pan = 1) => at(hx, hz, rot, () => { box('door', w / 2, .01, 0, w - .01, D - .03, .038, .003, { st: .4 }); for (const s of [-1, 1]) { for (const k of [.28, .5, .72]) box('brass', w * .5, D * k, s * .0195, w - .02, .006, .003, .001, { st: 1 }); rod('steel', [w - .07, 1.0, s * .05], [w - .19, 1.0, s * .05], .009); rod('steel', [w - .07, 1.0, s * .015], [w - .07, 1.0, s * .05], .009); } });
  const frameX = (a, b, z, t) => at(0, 0, 0, () => { const m = 'walnut', q = t * S + .02, z0 = z * S; box(m, a * S + .02, 0, z0, .045, D, q, .003, { st: .5 }); box(m, b * S - .02, 0, z0, .045, D, q, .003, { st: .5 }); box(m, (a + b) / 2 * S, D - .045, z0, (b - a) * S, .045, q, .003, { st: .5 }); });
  const frameZ = (a, b, x, t) => at(0, 0, 0, () => { const m = 'walnut', q = t * S + .02, x0 = x * S; box(m, x0, 0, a * S + .02, q, D, .045, .003, { st: .5 }); box(m, x0, 0, b * S - .02, q, D, .045, .003, { st: .5 }); box(m, x0, D - .045, (a + b) / 2 * S, q, .045, (b - a) * S, .003, { st: .5 }); });
  const pi = Math.PI; // rot: leaf points to +x at 0, -z at +90deg
  R = 'foyer'; frameX(57, 196, 1757, 12); doorLeaf(61, 1757, 0, .98);
  R = 'bed1'; frameX(791, 911, 957, 12); doorLeaf(797, 949, pi / 2 - .06, .82);
  R = 'bed2'; frameX(1284, 1403, 957, 12); doorLeaf(1290, 949, pi / 2 - .02, .82);
  R = 't1'; frameZ(738, 845, 785, 12); doorLeaf(777, 839, pi - .1, .72);
  R = 't2'; frameZ(765, 871, 1722, 12); doorLeaf(1730, 865, .1, .72);
  R = 'bed3'; frameZ(963, 1083, 1439, 12); doorLeaf(1447, 971, -.03, .82);
  R = 't3'; frameX(1201, 1307, 1123, 12); doorLeaf(1207, 1131, -pi / 2 + .05, .72); frameZ(1302, 1409, 1439, 12); doorLeaf(1431, 1401, pi + .03, .72);
  R = 'kitchen'; frameZ(1521, 1627, 832, 21); doorLeaf(845, 1527, .05, .72);

  // ---------- sliding doors, windows, railings ----------
  const pane = (a, b) => glass.push({ a, b, room: R });
  const slider = (x0, x1, z, open) => at(0, 0, 0, () => {
    const a = x0 * S, b = x1 * S, w = (b - a) / 3, zz = z * S, m = 'upvc', o = { st: .6 };
    box(m, (a + b) / 2, G - .05, zz, b - a, .05, .1, .003, o); box(m, (a + b) / 2, 0, zz, b - a, .018, .1, .003, o); box(m, a + .025, 0, zz, .05, G, .1, .003, o); box(m, b - .025, 0, zz, .05, G, .1, .003, o);
    for (let i = 0; i < 3; i++) { const k = i === open ? (open === 0 ? 1 : open === 2 ? 1 : 2) : i, c = a + w * (k + .5), q = zz + (i === open ? .032 : i % 2 ? 0 : -.03), W = w + .03; for (const s of [-1, 1]) box(m, c + s * (W / 2 - .03), .02, q, .06, G - .06, .028, .003, o); box(m, c, .02, q, W, .07, .028, .003, o); box(m, c, G - .12, q, W, .07, .028, .003, o); pane([c - W / 2 + .05, .09, q], [c + W / 2 - .05, G - .12, q]); }
  });
  R = 'living'; slider(76, 475, 695, 2); R = 'bed1'; slider(824, 1224, 317, 1); R = 'bed2'; slider(1284, 1683, 317, 1); R = 'bed3'; slider(1632, 1950, 1434, 0);
  const win = (x0, x1, z, y0, y1) => at(0, 0, 0, () => { for (const x of [x0, x1]) box('upvc', x * S, y0, z * S, .04, y1 - y0, .07, .003); for (const y of [y0, y1 - .04]) box('upvc', (x0 + x1) / 2 * S, y, z * S, (x1 - x0) * S, .04, .07, .003); pane([x0 * S, y0, z * S], [x1 * S, y1, z * S]); });
  R = 't1'; win(618, 698, 498, 1.5, D); R = 't2'; win(1809, 1889, 498, 1.5, D);
  R = 'kitchen'; at(0, 0, 0, () => { for (const z of [1629, 1681]) box('upvc', 832 * S, 1.05, z * S, .07, 1.05, .04, .003); for (const y of [1.05, D - .04]) box('upvc', 832 * S, y, 1655 * S, .07, .04, 56 * S, .003); pane([832 * S, 1.05, 1627 * S], [832 * S, D, 1683 * S]); });
  const rail = (x0, z0, x1, z1) => at(0, 0, 0, () => { const X = Math.abs(x1 - x0) > Math.abs(z1 - z0), l = (X ? Math.abs(x1 - x0) : Math.abs(z1 - z0)) * S, cx = (x0 + x1) / 2 * S, cz = (z0 + z1) / 2 * S, n = Math.max(1, Math.round(l / 1.2)); box('ext', cx, 0, cz, X ? l : .1, .1, X ? .1 : l, .004, { st: .4 }); rod('steel', [x0 * S, 1.12, z0 * S], [x1 * S, 1.12, z1 * S], .024); for (let i = 0; i <= n; i++) { const f = i / n; rod('steel', [(x0 + (x1 - x0) * f) * S, .1, (z0 + (z1 - z0) * f) * S], [(x0 + (x1 - x0) * f) * S, 1.12, (z0 + (z1 - z0) * f) * S], .014); } pane([x0 * S, .13, z0 * S], [x1 * S, 1.06, z1 * S]); });
  R = 'bl'; rail(57, 452, 457, 452); rail(457, 452, 457, 601); rail(457, 601, 503, 601);
  R = 'bb'; rail(776, 74, 1697, 74); rail(776, 74, 776, 310); rail(1730, 107, 1730, 310);
  R = 'bk'; rail(903, 1677, 1431, 1677); rail(1431, 1510, 1431, 1677);
  R = 'b3'; rail(1626, 1677, 1989, 1677); rail(1626, 1510, 1626, 1677);
  const drapes = (x0, x1, z) => at(0, 0, 0, () => { const a = x0 * S, b = x1 * S, w = b - a, q = z * S; rod('brass', [a - .05, 2.56, q], [b + .05, 2.56, q], .013); curtain('drape', a - .04, a + w * .13, q, .02, 2.55); curtain('drape', b - w * .13, b + .04, q, .02, 2.55); });
  const sheers = (x0, x1, z) => at(0, 0, 0, () => curtain('sheer', x0 * S, x1 * S, z * S, .02, 2.53, .022, .1));

  // ---------- seating ----------
  const sofa = (w, d, seats, mat, cush) => { // faces +z, centred
    box('walnut', 0, .05, 0, w - .1, .07, d - .1, .01); box(mat, 0, .1, 0, w, .16, d, .035); box(mat, 0, .2, -d / 2 + .11, w, .58, .2, .07, { puff: .01 });
    for (const s of [-1, 1]) box(mat, s * (w / 2 - .08), .2, .02, .16, .4, d - .06, .06, { puff: .01 });
    const iw = (w - .34) / seats; for (let i = 0; i < seats; i++) { const x = -w / 2 + .17 + iw * (i + .5); box(mat, x, .25, .08, iw - .012, .19, d - .24, .055, { puff: .025, st: .12 }); box(mat, x, .42, -d / 2 + .28, iw - .02, .4, .17, .07, { puff: .035, st: .12 }); }
    for (const [x, m, r] of cush) { const o = T; const c = Math.cos(r), s = Math.sin(r); T = [o[0] + (x * o[2] + (-d / 2 + .46) * o[3]), o[1] + (-x * o[3] + (-d / 2 + .46) * o[2]), o[2] * c - o[3] * s, o[3] * c + o[2] * s]; box(m, 0, .45, 0, .42, .4, .1, .05, { puff: .05, st: .07 }); T = o; }
  };
  const arm = (mat, cu) => { for (const x of [-.27, .27]) for (const z of [-.25, .25]) cyl('walnut', x, 0, z, .012, .02, .2, 10); box(mat, 0, .19, .02, .68, .12, .64, .05); box(mat, 0, .29, .06, .5, .14, .54, .06, { puff: .025, st: .12 }); box(mat, 0, .24, -.27, .7, .56, .15, .07, { puff: .02 }); for (const s of [-1, 1]) box(mat, s * .3, .24, .02, .11, .34, .58, .05); box(cu, 0, .42, -.13, .38, .32, .1, .05, { puff: .04, st: .08 }); };
  const round = (mat, r, h, leg = 'walnut') => { cyl(mat, 0, h - .03, 0, r, r, .03, 36); cyl(leg, 0, 0, 0, r * .55, r * .5, .02, 28); cyl(leg, 0, .02, 0, .035, .035, h - .05, 14); };
  const chair = mat => { for (const x of [-.18, .18]) { cyl('walnut', x, 0, .18, .012, .018, .43, 10); rod('walnut', [x, 0, -.2], [x, .82, -.235], .016); } box(mat, 0, .42, 0, .46, .07, .44, .03, { puff: .012, st: .15 }); box(mat, 0, .56, -.235, .44, .3, .045, .02, { puff: .01, st: .15 }); };

  // ---------- living ----------
  R = 'living';
  at(287, 777, 0, () => sofa(1.5, .84, 2, 'sofa', [[-.5, 'rust', .25], [.48, 'linen', -.2]])); at(120, 983, pi / 2, () => sofa(2.1, .84, 3, 'sofa', [[-.8, 'navy', .2], [-.42, 'linen', .05], [.78, 'rust', -.25]]));
  at(238, 1185, pi * .72, () => arm('sofaD', 'sand')); for (const z of [785, 1192]) at(112, z, 0, () => round('stoneTop', .23, .52, 'brass'));
  lamp(112, 785, .52); at(112, 1192, 0, () => { vase(0, .52, 0, .2, 'navy'); });
  at(0, 0, 0, () => box('rug', 298 * S, 0, 984 * S, 1.75, .014, 2.1, .006, { st: .1 }));
  at(296, 935, 0, () => { round('stoneTop', .42, .4, 'brass'); books(-.08, .4, .03); vase(.17, .4, -.1, .17, 'rust'); }); at(302, 1036, 0, () => { round('walnut', .34, .32, 'walnut'); cyl('pot', 0, .32, 0, .1, .14, .05, 20); });
  at(0, 0, 0, () => { box('walnut', 489 * S, .16, 931 * S, .22, .3, 2.72, .01, { st: .15 }); for (let i = 0; i < 46; i++) box('walnut', 501 * S, .46, (755 + i * 4.4) * S, .024, 2.3, .02, .004, { st: .3 }); box('screen', 495 * S, 1.0, 862 * S, .035, .78, 1.38, .008, { st: .2 }); box('black', 486 * S, .46, 862 * S, .08, .06, .9, .02); vase(489 * S, .46, 1060 * S, .28); books(488 * S, .46, 1010 * S, 2); });
  sheers(82, 200, 712); drapes(76, 475, 716); plant(455, 725, 1.1, 16, .11);
  pic('art1', 59.5 * S, 1.15, 983 * S, 1.5, 1.0, 1, 'x');
  // dining
  at(855, 1184, 0, () => { box('walnut', 0, .71, 0, 2.05, .04, .92, .018, { st: .15 }); for (const x of [-.72, .72]) { box('walnut', x, 0, 0, .08, .71, .6, .02); } cyl('pot', 0, .75, 0, .11, .17, .06, 24); for (const [x, z] of [[.02, .02], [-.05, .04], [.05, -.04]]) cyl('rust', x, .78, z, 0, 0, .07, 12, 6, f => .036 * Math.sin(Math.max(.02, Math.min(.98, f)) * pi)); for (const x of [-.62, 0, .62]) for (const s of [-1, 1]) { cyl('linen', x, .75, s * .29, .16, .16, .004, 24); cyl('cer', x, .754, s * .29, .09, .125, .014, 24); } });
  for (const x of [764, 855, 951]) { at(x, 1118, 0, () => chair('sand')); at(x, 1250, pi, () => chair('sand')); }
  for (const x of [790, 855, 920]) { at(x, 1184, 0, () => { rod('black', [0, 1.95, 0], [0, H, 0], .004); cyl('brass', 0, 1.78, 0, .13, .035, .17, 24); cyl('lamp', 0, 1.775, 0, .1, .1, .008, 20); }); light(x, 1184, 1.74, .08, 1.6); }
  at(0, 0, 0, () => { box('walnut', 935 * S, .12, 1386 * S, 1.76, .7, .34, .01, { st: .2 }); for (let i = 0; i < 4; i++) { box('lac', (935 - 86 + i * 57.5) * S, .16, 1362 * S, .42, .62, .02, .004); box('brass', (935 - 66 + i * 57.5) * S, .45, 1360 * S, .012, .12, .02, .004); } vase(860 * S, .82, 1386 * S, .34, 'sage'); books(1000 * S, .82, 1386 * S, 3); }); lamp(1030, 1386, .82);
  pic('art2', 935 * S, 1.25, 1407 * S, 1.3, .9, -1, 'z');
  plant(1022, 1140, 1.5, 24, .18);
  at(0, 0, 0, () => { box('cer', 280 * S, 2.42, 706 * S, .9, .28, .2, .05); });
  for (const [x, z] of [[170, 800], [390, 800], [170, 1010], [390, 1010], [170, 1230], [390, 1230], [600, 1050], [600, 1300], [780, 1010], [980, 1010], [780, 1340]]) down(x, z, 1.7);
  R = 'passage'; for (const x of [1140, 1340]) down(x, 1040, 1.7); pic('art3', 1355 * S, 1.2, 1115 * S, .55, .75, -1, 'z');
  // foyer
  R = 'foyer'; for (const z of [1490, 1660]) down(138, z, 1.8);
  at(0, 0, 0, () => { box('walnut', 208 * S, .72, 1600 * S, .2, .05, .95, .008); box('brass', 217 * S, 1.02, 1600 * S, .02, 1.04, .74, .02); box('mirror', 215 * S, 1.05, 1600 * S, .02, .98, .68, .004); vase(206 * S, .77, 1640 * S, .2, 'rust'); books(206 * S, .77, 1568 * S, 2); });
  pic('art3', 59.5 * S, 1.2, 1500 * S, .6, .85, 1, 'x');

  // ---------- kitchen ----------
  R = 'kitchen';
  at(0, 0, 0, () => {
    const cab = (x, y, z, w, h, d, m, face, n) => { box(m, x, y, z, w, h, d, .004, { st: .3 }); const L = face === 'x' ? d : w; for (let i = 0; i < n; i++) { const c = (i + .5) / n * L - L / 2, l = L / n - .008; if (face === 'x') { box(m, x + w / 2 + .009, y + .01, z + c, .018, h - .02, l, .003); box('brass', x + w / 2 + .024, y > 1 ? y + .05 : y + h - .06, z + c, .012, .012, .16, .004); } else { box(m, x + c, y + .01, z - d / 2 - .009, l, h - .02, .018, .003); box('brass', x + c, y > 1 ? y + .05 : y + h - .06, z - d / 2 - .024, .16, .012, .012, .004); } } };
    box('black', 290 * S, 0, 1577 * S, .5, .1, 2.32, .003); box('black', 537 * S, 0, 1698 * S, 4.2, .1, .5, .003);
    cab(290 * S, .1, 1550 * S, .55, .72, 1.92, 'sage', 'x', 4); cab(577 * S, .1, 1697 * S, 3.65, .72, .55, 'sage', 'z', 7);
    box('granite', 292 * S, .82, 1577 * S, .61, .04, 2.34, .005); box('granite', 537 * S, .82, 1694 * S, 4.25, .04, .61, .005);
    box('ktile', 252.8 * S, .86, 1577 * S, .014, .64, 2.34, .002); box('ktile', 537 * S, .86, 1733.2 * S, 4.25, .64, .014, .002);
    cab(275 * S, 1.5, 1475 * S, .33, .75, .8, 'lac', 'x', 2); cab(275 * S, 1.5, 1682 * S, .33, .75, .76, 'lac', 'x', 1); cab(560 * S, 1.5, 1712 * S, 3.85, .75, .32, 'lac', 'z', 8);
    box('steel', 278 * S, 1.6, 1582 * S, .42, .12, .62, .01); box('steel', 268 * S, 1.72, 1582 * S, .24, 1.0, .26, .01);
    box('screen', 292 * S, .86, 1582 * S, .5, .012, .76, .004); for (const x of [276, 308]) for (const z of [1555, 1609]) { cyl('black', x * S, .872, z * S, .075, .07, .018, 18); cyl('steel', x * S, .89, z * S, .03, .03, .008, 12); }
    cyl('steel', 276 * S, .895, 1609 * S, .1, .1, .11, 24); box('steel', 749 * S, .856, 1692 * S, .74, .012, .44, .02); box('black', 768 * S, .862, 1692 * S, .36, .008, .36, .03); rod('steel', [768 * S, .86, 1722 * S], [768 * S, 1.14, 1722 * S], .012); rod('steel', [768 * S, 1.14, 1722 * S], [768 * S, 1.12, 1698 * S], .011);
    box('steel', 745 * S, .02, 1469 * S, .88, 1.78, .62, .015, { st: .3 }); box('black', 745 * S, .05, 1511 * S, .006, 1.72, .012, .002); for (const s of [-1, 1]) rod('steel', [745 * S + s * .05, .7, 1517 * S], [745 * S + s * .05, 1.4, 1517 * S], .011);
    box('lac', 745 * S, 1.85, 1469 * S, .9, .6, .6, .004); box('walnut', 430 * S, .86, 1712 * S, .3, .4, .025, .01); vase(480 * S, .86, 1700 * S, .16, 'pot'); cyl('rust', 620 * S, .86, 1705 * S, .05, .05, .16, 16); cyl('pot', 640 * S, .86, 1708 * S, .045, .045, .13, 16);
    box('steel', 296 * S, .86, 1690 * S, .34, .24, .44, .02); box('screen', 319 * S, .89, 1684 * S, .01, .18, .3, .004);
    box('lamp', 560 * S, 1.488, 1700 * S, 3.7, .01, .02, .002);
  });
  for (let i = 0; i < 5; i++) light(340 + i * 110, 1700, 1.47, .04, .45); for (const x of [400, 560, 720]) down(x, 1560, 2); plant(236, 1395, .01, 0, .001);

  // ---------- bedrooms ----------
  const bed = (w, l, hb, duv, thr, c1) => { // head at -z, foot +z, origin at head wall centre
    for (let i = 0; i < 8; i++) box(hb, -w / 2 - .06 + (i + .5) * (w + .12) / 8, .2, .045, (w + .12) / 8 - .004, 1.0, .08, .03, { puff: .012, st: .16 });
    box('walnut', 0, .08, l / 2 + .05, w, .2, l, .02, { st: .3 }); box('linen', 0, .27, l / 2 + .06, w - .06, .24, l - .06, .07, { puff: .01, st: .15 });
    box(duv, 0, .22, l * .62, w + .07, .34, l * .74, .09, { puff: .03, st: .1 }); box('linen', 0, .49, l * .31, w + .05, .085, .3, .04, { puff: .012, st: .1 }); box(thr, 0, .215, l * .84, w + .1, .37, .5, .09, { puff: .03, st: .1 });
    for (const s of [-1, 1]) { box('linen', s * w * .25, .5, .3, .68, .17, .42, .08, { puff: .045, st: .08 }); box(c1, s * w * .22, .56, .5, .46, .36, .15, .07, { puff: .045, st: .07 }); } box(thr, 0, .56, .64, .5, .26, .12, .055, { puff: .04, st: .07 });
  };
  const stand = (px, pz, w, d) => { at(px, pz, 0, () => { box('walnut', 0, .12, 0, w, .38, d, .01, { st: .15 }); }); };
  const fan = (px, pz) => at(px, pz, .5, () => { cyl('brass', 0, 2.62, 0, .012, .012, .28, 10); cyl('walnut', 0, 2.52, 0, .09, .11, .1, 24); for (let k = 0; k < 3; k++) { const o = T, a = k * 2.0944, c = Math.cos(a), s = Math.sin(a); T = [o[0], o[1], o[2] * c - o[3] * s, o[3] * c + o[2] * s]; box('walnut', .37, 2.56, 0, .54, .012, .12, .005, { st: .15 }); T = o; } });
  const ac = (px, pz, w, d) => at(px, pz, 0, () => { box('cer', 0, 2.35, 0, w, .28, d, .05, { st: .3 }); });
  const tv = (px, pz, dir, w = 1.25) => at(px, pz, 0, () => { box('walnut', dir * .012, .75, 0, .024, 1.25, w + .5, .004, { st: .2 }); box('screen', dir * .045, 1.02, 0, .03, w * .57, w, .006, { st: .2 }); box('walnut', dir * .13, .42, 0, .26, .16, w + .4, .008, { st: .15 }); });
  const desk = (px, pz, w, d) => at(px, pz, 0, () => { box('walnut', 0, .71, 0, w, .035, d, .006, { st: .15 }); for (const s of [-1, 1]) w > d ? box('walnut', s * (w / 2 - .02), 0, 0, .03, .71, d - .02, .004) : box('walnut', 0, 0, s * (d / 2 - .02), w - .02, .71, .03, .004); });
  const laptop = (px, pz, r, y = .745) => at(px, pz, r, () => { box('steel', 0, y, 0, .32, .014, .22, .005); box('black', 0, y + .01, -.12, .32, .21, .012, .005); });
  const ward = (x0, z0, x1, z1, n, m = 'lac') => at(0, 0, 0, () => { const w = (x1 - x0) * S, d = (z1 - z0) * S, cx = (x0 + x1) / 2 * S, cz = (z0 + z1) / 2 * S; box('walnut', cx, 0, cz + .01, w, H - .02, d - .03, .003, { st: .4 }); for (let i = 0; i < n; i++) { const c = cx - w / 2 + (i + .5) * w / n; for (const [y, h] of [[.08, 2.1], [2.2, .66]]) box(m, c, y, cz - d / 2 + .008, w / n - .008, h, .02, .003, { st: .3 }); box('brass', c + (i % 2 ? -1 : 1) * (w / n / 2 - .05), .95, cz - d / 2 - .012, .014, .5, .02, .005); } });
  R = 'bed1'; at(1237, 637, -pi / 2, () => bed(1.8, 1.98, 'head', 'duvet', 'rust', 'sand')); stand(1206, 795, .44, .5); lamp(1212, 795, .5);
  desk(1206, 430, .46, 1.3); laptop(1203, 405, -pi / 2); at(1158, 413, pi / 2, () => chair('sand')); at(1206, 482, 0, () => vase(0, .745, 0, .2, 'rust'));
  tv(791, 596, 1); at(0, 0, 0, () => box('rug', 985 * S, 0, 637 * S, 1.7, .014, 2.36, .006, { st: .1 })); at(858, 398, .75, () => arm('olive', 'linen')); at(930, 380, 0, () => { round('stoneTop', .24, .5, 'brass'); books(0, .5, 0, 2); });
  at(1066, 911, 0, () => { box('sand', 0, .1, 0, 1.75, .34, .5, .16, { puff: .02, st: .12 }); box('walnut', 0, 0, 0, 1.3, .1, .34, .02); }); drapes(824, 1224, 338); sheers(1095, 1190, 334); fan(1010, 640); ac(1010, 938, .95, .19); pic('art2', 1066 * S, 1.1, 949 * S, .9, .65, -1, 'z');
  for (const [x, z] of [[870, 430], [1150, 430], [870, 860], [1150, 860]]) down(x, z, 1.7);
  R = 'bed2'; at(1716, 572, -pi / 2, () => bed(1.8, 1.98, 'headB', 'linen', 'navy', 'sand')); stand(1685, 415, .44, .48); stand(1685, 731, .44, .48); lamp(1690, 415, .5); lamp(1690, 731, .5);
  tv(1270, 588, 1); at(0, 0, 0, () => box('rugB', 1470 * S, 0, 572 * S, 1.7, .014, 2.36, .006, { st: .1 })); at(1335, 402, .75, () => arm('sand', 'navy')); at(1412, 380, 0, () => { round('walnut', .24, .5, 'walnut'); vase(0, .5, 0, .2); });
  desk(1580, 926, 2.0, .36); laptop(1580, 928, pi); at(1580, 880, 0, () => chair('navy')); at(1500, 928, 0, () => books(0, .745, 0, 3)); pic('art1', 1580 * S, 1.3, 949 * S, 1.1, .7, -1, 'z'); drapes(1284, 1683, 338); sheers(1555, 1650, 334); fan(1490, 640); ac(1340, 938, .01, .01);
  at(0, 0, 0, () => box('cer', 1705 * S, 2.35, 572 * S, .2, .28, .95, .05, { st: .3 })); for (const [x, z] of [[1350, 430], [1630, 430], [1350, 860], [1630, 860]]) down(x, z, 1.7);
  R = 'bed3'; at(1971, 1213, -pi / 2, () => bed(1.8, 1.98, 'olive', 'duvet', 'olive', 'linen')); stand(1940, 1061, .44, .46); stand(1940, 1368, .44, .46); lamp(1942, 1061, .5); lamp(1942, 1368, .5);
  tv(1445, 1196, 1, 1.15); at(0, 0, 0, () => box('rug', 1700 * S, 0, 1213 * S, 1.45, .014, 2.36, .006, { st: .1 })); at(1668, 1213, 0, () => { box('sand', 0, .28, 0, .42, .15, 1.3, .05, { puff: .015, st: .12 }); for (const z of [-.5, .5]) box('walnut', 0, 0, z, .36, .28, .04, .008); });
  desk(1739, 983, 1.2, .28); at(1739, 983, 0, () => { vase(-.35, .745, 0, .22, 'navy'); books(.3, .745, 0, 3); }); at(0, 0, 0, () => { cyl('brass', 0, 0, 0, .001, .001, .001, 3); }); pic('art3', 1739 * S, 1.2, 965 * S, .8, .8, 1, 'z');
  drapes(1640, 1950, 1415); fan(1700, 1213); ac(1739, 976, .01, .01); at(0, 0, 0, () => box('cer', 1960 * S, 2.35, 1213 * S, .2, .28, .95, .05, { st: .3 })); ward(1445, 1409, 1611, 1489, 3); for (const [x, z] of [[1530, 1060], [1860, 1040], [1530, 1330], [1860, 1340]]) down(x, z, 1.6);

  // ---------- toilets ----------
  const wc = () => { cyl('cer', 0, 0, .02, .13, .15, .3, 24, 3); box('cer', 0, .28, 0, .36, .12, .52, .1, { puff: .01, st: .1 }); box('cer', 0, .4, .01, .37, .03, .5, .012); }; // back at -z
  const basin = (w, d, m = 'stoneTop') => { box('walnut', 0, .45, 0, w - .04, .35, d - .04, .008, { st: .2 }); box(m, 0, .8, 0, w, .04, d, .006); box('cer', 0, .84, .02, .42, .12, .34, .05); box('mirror', 0, .955, .02, .001, .001, .001, .0001); box('pot', 0, .945, .02, .34, .022, .26, .01); rod('steel', [0, .84, -d / 2 + .06], [0, 1.1, -d / 2 + .06], .011); rod('steel', [0, 1.1, -d / 2 + .06], [0, 1.08, -d / 2 + .2], .01); };
  const shower = () => { box('steel', 0, 2.12, .22, .24, .012, .24, .005); rod('steel', [0, 2.13, 0], [0, 2.13, .22], .01); rod('steel', [0, .95, .02], [0, 2.13, .02], .009); box('steel', 0, 1.02, .02, .22, .07, .05, .01); };
  const mir = (px, pz, r, w = .8, h = .95) => at(px, pz, r, () => { box('lamp', 0, 1.13, .012, w + .05, h + .05, .01, .003); box('mirror', 0, 1.155, .022, w, h, .012, .003); });
  const gl = (a, b) => { pane(a, b); };
  R = 't1'; at(570, 770, pi / 2, () => basin(.9, .52)); mir(535, 770, pi / 2); at(0, 0, 0, () => box('tile', 769 * S, 0, 677 * S, .15, 1.05, .9, .004)); at(728, 677, -pi / 2, wc); at(535, 561, pi / 2, shower); gl([.0 + 640 * S, 0, 617 * S], [779 * S, 2.0, 617 * S]); ward(556, 871, 779, 951, 3); for (const z of [560, 700, 830]) down(655, z, 1.7); light(560, 770, 1.6, .2, .5, [1, .9, .75], 0);
  R = 't2'; at(1934, 750, -pi / 2, () => basin(1.1, .54)); mir(1971, 760, -pi / 2); at(0, 0, 0, () => box('tile', 1738 * S, 0, 695 * S, .15, 1.05, 1.05, .004)); at(1779, 703, pi / 2, wc); at(1971, 565, -pi / 2, shower); gl([1728 * S, 0, 625 * S], [1865 * S, 2.0, 625 * S]); ward(1728, 871, 1950, 951, 3); for (const z of [560, 700, 830]) down(1850, z, 1.7); light(1946, 760, 1.6, .2, .5, [1, .9, .75], 0);
  R = 't3'; at(1398, 1210, -pi / 2, () => basin(1.2, .52)); mir(1433, 1210, -pi / 2); at(0, 0, 0, () => box('tile', 1247 * S, 0, 1399 * S, .9, 1.05, .15, .004)); at(1247, 1356, pi, wc); at(1126, 1409, pi, shower); gl([1187 * S, 0, 1240 * S], [1187 * S, 2.0, 1409 * S]); for (const x of [1126, 1250, 1370]) down(x, 1265, 1.8); light(1408, 1210, 1.6, .2, .5, [1, .9, .75], 0);

  // ---------- balconies ----------
  R = 'bl'; at(165, 560, .5, () => arm('sand', 'rust')); at(335, 545, -.4, () => arm('sand', 'olive')); at(250, 530, 0, () => { round('walnut', .24, .45, 'black'); vase(0, .45, 0, .16, 'rust'); }); plant(85, 480, 1.2, 20, .16); plant(430, 480, .8, 16, .13); down(260, 570, 1);
  R = 'bb'; at(860, 170, .9, () => arm('linen', 'olive')); at(990, 160, -.5, () => arm('linen', 'rust')); at(925, 150, 0, () => { round('walnut', .24, .45, 'black'); books(0, .45, 0, 2); }); plant(800, 100, 1.3, 22, .17); plant(1250, 105, .9, 16, .14); plant(1290, 105, 1.2, 20, .16); at(1560, 180, pi / 2, () => { box('walnut', 0, .16, 0, .66, .06, 1.8, .01); box('sand', 0, .22, 0, .62, .1, 1.76, .04, { puff: .01, st: .15 }); box('linen', 0, .32, -.7, .5, .1, .3, .05, { puff: .02, st: .1 }); }); plant(1690, 280, 1.2, 20, .16); for (const x of [950, 1250, 1550]) down(x, 190, 1);
  R = 'bk'; at(0, 0, 0, () => { box('lac', 969 * S, 0, 1480 * S, 1.88, .82, .56, .004); box('granite', 969 * S, .82, 1480 * S, 1.9, .04, .59, .005); box('steel', 1027 * S, .857, 1482 * S, .72, .012, .42, .02); box('black', 1046 * S, .863, 1482 * S, .34, .008, .34, .03); rod('steel', [1046 * S, .86, 1446 * S], [1046 * S, 1.12, 1446 * S], .011); rod('steel', [1046 * S, 1.12, 1446 * S], [1046 * S, 1.1, 1470 * S], .01); box('cer', 1310 * S, 0, 1482 * S, .6, .85, .56, .02); at(1310, 1519.6, 0, () => { }); });
  at(1310, 1482, 0, () => { for (let k = 0; k < 24; k++) { const a = k / 24 * 6.2832, b = (k + 1) / 24 * 6.2832; rod('steel', [Math.cos(a) * .19, .42 + Math.sin(a) * .19, .285], [Math.cos(b) * .19, .42 + Math.sin(b) * .19, .285], .014); } box('screen', 0, .29, .28, .26, .26, .012, .005); box('steel', .12, .74, .282, .25, .06, .006, .002); }); down(1130, 1570, 1); plant(1405, 1650, .8, 14, .12);
  R = 'b3'; at(1890, 1560, -.7, () => arm('olive', 'linen')); at(1810, 1600, 0, () => round('walnut', .22, .45, 'black')); plant(1955, 1645, 1.2, 20, .16); plant(1655, 1650, .8, 14, .12); down(1800, 1560, 1);

  block(175, 722, 400, 833); block(64, 843, 178, 1122); block(75, 745, 150, 825); block(200, 1145, 280, 1228); block(240, 880, 352, 1082); block(475, 748, 503, 1115); block(716, 1095, 995, 1275); block(815, 1358, 1055, 1409); block(1000, 1118, 1045, 1162);
  block(252, 1409, 332, 1734); block(252, 1655, 822, 1734); block(685, 1424, 805, 1513); block(196, 1540, 220, 1665);
  block(970, 515, 1237, 760); block(1175, 342, 1237, 519); block(1176, 760, 1237, 829); block(805, 350, 905, 445); block(947, 878, 1186, 951); block(791, 480, 825, 712); block(905, 350, 960, 412);
  block(1450, 450, 1716, 695); block(1655, 380, 1716, 765); block(1444, 895, 1716, 951); block(1270, 470, 1304, 706); block(1285, 350, 1385, 450); block(1385, 350, 1440, 410);
  block(1704, 1090, 1971, 1336); block(1909, 1026, 1971, 1405); block(1638, 1124, 1698, 1303); block(1445, 1096, 1480, 1302); block(1658, 963, 1820, 1003); block(1445, 1409, 1611, 1489);
  block(535, 710, 605, 830); block(690, 640, 779, 712); block(556, 871, 779, 951); block(1890, 675, 1971, 831); block(1728, 660, 1820, 740); block(1728, 871, 1971, 951); block(1363, 1129, 1433, 1292); block(1216, 1317, 1277, 1409); block(843, 1441, 1096, 1520); block(1270, 1441, 1352, 1522);
  return { S, H, M, rooms, roomAt, quads, meshes, lights, glass, solids, blocks };
};
