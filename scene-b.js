// Ivory County Plan A, 3 BHK. All plan numbers are pixels of the brochure drawing; S turns them into metres.
// Used by the page and by the light baker, so the order in which things are added must not change without a re-bake.
globalThis.buildFlat = function () {
  const S = 1 / 45, H = 2.9;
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

  // Coordinates follow the Plan B brochure drawing. One drawing pixel is 1/45 m.
  // Register the traced wall faces to the printed clear dimensions.
  // Coordinates are in 1/45-metre units. Interpolate shared grid lines so
  // doors, furniture anchors, room polygons and tour positions stay aligned.
  const coordinate = (input, grid) => {
    const next = grid.findIndex(([drawing]) => drawing >= input);
    const end = next < 0 ? grid.length - 1 : Math.max(1, next);
    const [a, base] = grid[end-1], [b, target] = grid[end];
    return base + (input-a)*(target-base)/(b-a);
  };
  const horizontal = [[1874,0],[1880,6],[1932,61],[1990,117.7],[1997,124.7],
    [2034,159.1],[2046,170.7],[2057,172.8],[2137,254.925],[2145,262.925],
    [2233,357],[2256,376.575],[2263,384.575],[2295,413.675],[2312,430.675],
    [2327,453.2],[2363,484.8],[2369,490.8],[2460,581.425],[2465,586.425],[2546,668.55]];
  const vertical = [[107,0],[108,1],[190,83.125],[195,88.125],[244,136.5],
    [251,143],[347,238.625],[358,248.625],[418,307.5],[427,316.5],
    [478,367.575],[485,374.5],[577,470.125],[579,472.125],[585,478.125],
    [605,495],[613,508.475],[615,515.825],[704,601.875],[706,603.875],
    [712,609.875],[766,661.85],[785,678.95]];
  const X = x => coordinate(x,horizontal), Z = z => coordinate(z,vertical);
  const rect = (a,b,c,d) => [X(a),Z(b),X(c),Z(d)];
  const room = (n, a, out=0, wet=0) => ({n,r:a.map(q=>rect(...q)),out,wet});
  const rooms = {
    living: room('Living and dining',[[1883,358,2034,601],[2034,427,2186,579],[2186,478,2278,579]]),
    foyer: room('Foyer',[[1883,601,1930,656]]),
    kitchen: room('Kitchen',[[2046,581,2261,707]]),
    utility: room('Utility room',[[1931,609,2034,708]]),
    ut: room('Utility toilet',[[1929,710,1994,790]],0,1),
    puja: room('Puja room',[[2058,398,2140,425]]),
    passage: room('Passage',[[2186,425,2365,478]]),
    bed1: room('Bedroom 1',[[2143,195,2304,424]]),
    bed2: room('Bedroom 2',[[2311,195,2462,424]]),
    bed3: room('Bedroom 3',[[2365,426,2546,590]]),
    t1: room('Bedroom 1 toilet',[[2057,243,2141,398]],0,1),
    t2: room('Bedroom 2 toilet',[[2463,243,2546,398]],0,1),
    t3: room('Common toilet',[[2234,480,2363,580]],0,1),
    bl: room('Living balcony',[[1876,251,2031,347]],1),
    bb: room('Bedroom balcony',[[2141,108,2463,190]],1),
    b3: room('Bedroom 3 balcony',[[2426,591,2557,672]],1),
    bk: room('Utility balcony',[[1997,712,2263,766],[2263,615,2327,766]],1)
  };
  const roomAt = (x,z) => {for(const k in rooms) for(const r of rooms[k].r)
    if(x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3]) return k; return 'out';};
  const quads=[], meshes=[], lights=[], glass=[], solids=[], blocks=[];
  const quad=(o,u,v,mat,room,dens)=>quads.push({o,u,v,mat,room,dens});
  const wall = (x0, z0, x1, z1, ops = []) => {
    const alongX = x1 - x0 > z1 - z0, a0 = alongX ? x0 : z0, a1 = alongX ? x1 : z1;
    const put = (a, b, y0, y1) => { if (b - a > .5 && y1 - y0 > .01) solids.push(alongX ? [a, z0, b, z1, y0, y1] : [x0, a, x1, b, y0, y1]); };
    let p = a0; for (const [a, b, y0, y1] of ops) { put(p, a, 0, H); put(a, b, 0, y0); put(a, b, y1, H); p = b; } put(p, a1, 0, H);
  };

  const D=2.1,G=2.4;
  const W=(a,b,c,d,ops=[])=>{const horizontal=c-a>d-b;
    wall(...rect(a,b,c,d),ops.map(([p,q,y0,y1])=>[horizontal?X(p):Z(p),horizontal?X(q):Z(q),y0,y1]));};
  // External walls and the entrance.
  W(1875,347,1880,657); W(1880,653,1929,657,[[1880,1925,0,D]]);
  W(1883,347,2034,358,[[1885,2029,0,G]]);
  W(2029,250,2046,427); W(2034,427,2046,520); W(2046,190,2057,425);
  W(2046,190,2557,195,[[2145,2294,0,G],[2313,2458,0,G]]);
  W(2546,190,2557,591);
  // Bedrooms, service shafts and adjoining bathrooms.
  W(2057,238,2143,244); W(2057,281,2143,286,[[2077,2113,1.5,D]]);
  W(2137,195,2145,425,[[332,367,0,D],[368,396,0,H]]); W(2057,366,2137,369);
  W(2295,195,2312,425);
  W(2460,195,2465,425,[[359,395,0,D],[396,423,0,H]]); W(2465,394,2546,397);
  W(2465,238,2546,244); W(2465,280,2546,285,[[2484,2520,1.5,D]]);
  W(2057,398,2140,407);
  W(2145,418,2546,427,[[2145,2186,0,D],[2313,2354,0,D]]);
  W(2363,427,2369,591,[[427,470,0,D],[543,577,0,D]]);
  W(2233,478,2365,485,[[2283,2323,0,D]]);
  W(2233,485,2239,581); W(2239,577,2365,591);
  W(2425,584,2546,591,[[2430,2540,0,G]]);
  // Kitchen, utility and service balcony.
  W(2034,579,2046,708);
  W(2046,579,2263,585,[[2075,2217,0,G]]);
  W(2256,585,2263,708,[[620,655,0,D],[655,704,.98,D]]);
  W(1930,605,2034,613);
  W(1926,613,1932,790,[[672,707,0,D]]);
  W(1932,706,1996,712,[[1955,1989,0,D]]);
  W(1990,712,1997,790); W(1926,785,1997,793);
  W(1997,704,2256,712,[[1999,2033,0,D]]);
  W(2425,591,2430,672); W(2549,591,2557,672);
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

  const fl=(a,b,c,d,mat,r,cm='ceil')=>{
    const [x0,z0,x1,z1]=rect(a,b,c,d);
    quad([x0*S,0,z1*S],[(x1-x0)*S,0,0],[0,0,(z0-z1)*S],mat,r,36);
    if(cm) quad([x0*S,H,z0*S],[(x1-x0)*S,0,0],[0,0,(z1-z0)*S],cm,r,14);
  };
  fl(1880,353,2040,601,'marble','living'); fl(2040,425,2186,581,'marble','living');
  fl(2186,478,2278,581,'marble','living');
  fl(2186,425,2368,478,'marble','passage'); fl(1880,601,1930,656,'marble','foyer');
  fl(2040,581,2260,709,'marble','kitchen'); fl(1930,609,2040,709,'tile','utility');
  fl(1929,709,1994,790,'stone','ut'); fl(2057,398,2143,427,'oak','puja');
  fl(2141,193,2304,425,'oak','bed1'); fl(2310,193,2463,425,'oak','bed2');
  fl(2365,425,2552,588,'oak','bed3'); fl(2365,588,2426,611,'oak','bed3');
  fl(2057,243,2141,398,'stone','t1'); fl(2463,243,2550,398,'stone','t2');
  fl(2234,480,2365,582,'stone','t3');
  fl(1876,251,2031,350,'deck','bl',null); fl(2141,108,2463,193,'deck','bb',null);
  fl(2426,588,2557,672,'deck','b3',null); fl(1997,712,2263,766,'deck','bk',null);
  fl(2263,615,2327,766,'deck','bk',null);
  fl(1999,708,2033,712,'deck','bk',null);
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
  // ---------- sliding doors, windows, railings ----------
  const pane = (a, b) => glass.push({ a, b, room: R });
  const win = (x0, x1, z, y0, y1) => at(0, 0, 0, () => { for (const x of [x0, x1]) box('upvc', x * S, y0, z * S, .04, y1 - y0, .07, .003); for (const y of [y0, y1 - .04]) box('upvc', (x0 + x1) / 2 * S, y, z * S, (x1 - x0) * S, .04, .07, .003); pane([x0 * S, y0, z * S], [x1 * S, y1, z * S]); });
  const rail = (x0, z0, x1, z1) => at(0, 0, 0, () => { const X = Math.abs(x1 - x0) > Math.abs(z1 - z0), l = (X ? Math.abs(x1 - x0) : Math.abs(z1 - z0)) * S, cx = (x0 + x1) / 2 * S, cz = (z0 + z1) / 2 * S, n = Math.max(1, Math.round(l / 1.2)); box('ext', cx, 0, cz, X ? l : .1, .1, X ? .1 : l, .004, { st: .4 }); rod('steel', [x0 * S, 1.12, z0 * S], [x1 * S, 1.12, z1 * S], .024); for (let i = 0; i <= n; i++) { const f = i / n; rod('steel', [(x0 + (x1 - x0) * f) * S, .1, (z0 + (z1 - z0) * f) * S], [(x0 + (x1 - x0) * f) * S, 1.12, (z0 + (z1 - z0) * f) * S], .014); } pane([x0 * S, .13, z0 * S], [x1 * S, 1.06, z1 * S]); });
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

  const stand = (px, pz, w, d) => { at(px, pz, 0, () => { box('walnut', 0, .12, 0, w, .38, d, .01, { st: .15 }); }); };
  const fan = (px, pz) => at(px, pz, .5, () => { cyl('brass', 0, 2.62, 0, .012, .012, .28, 10); cyl('walnut', 0, 2.52, 0, .09, .11, .1, 24); for (let k = 0; k < 3; k++) { const o = T, a = k * 2.0944, c = Math.cos(a), s = Math.sin(a); T = [o[0], o[1], o[2] * c - o[3] * s, o[3] * c + o[2] * s]; box('walnut', .37, 2.56, 0, .54, .012, .12, .005, { st: .15 }); T = o; } });
  const ac = (px, pz, w, d) => at(px, pz, 0, () => { box('cer', 0, 2.35, 0, w, .28, d, .05, { st: .3 }); });
  const tv = (px, pz, dir, w = 1.25) => at(px, pz, 0, () => { box('walnut', dir * .012, .75, 0, .024, 1.25, w + .5, .004, { st: .2 }); box('screen', dir * .045, 1.02, 0, .03, w * .57, w, .006, { st: .2 }); box('walnut', dir * .13, .42, 0, .26, .16, w + .4, .008, { st: .15 }); });
  const desk = (px, pz, w, d) => at(px, pz, 0, () => { box('walnut', 0, .71, 0, w, .035, d, .006, { st: .15 }); for (const s of [-1, 1]) w > d ? box('walnut', s * (w / 2 - .02), 0, 0, .03, .71, d - .02, .004) : box('walnut', 0, 0, s * (d / 2 - .02), w - .02, .71, .03, .004); });
  const laptop = (px, pz, r, y = .745) => at(px, pz, r, () => { box('steel', 0, y, 0, .32, .014, .22, .005); box('black', 0, y + .01, -.12, .32, .21, .012, .005); });
  const ward = (x0, z0, x1, z1, n, m = 'lac') => at(0, 0, 0, () => { const w = (x1 - x0) * S, d = (z1 - z0) * S, cx = (x0 + x1) / 2 * S, cz = (z0 + z1) / 2 * S; box('walnut', cx, 0, cz + .01, w, H - .02, d - .03, .003, { st: .4 }); for (let i = 0; i < n; i++) { const c = cx - w / 2 + (i + .5) * w / n; for (const [y, h] of [[.08, 2.1], [2.2, .66]]) box(m, c, y, cz - d / 2 + .008, w / n - .008, h, .02, .003, { st: .3 }); box('brass', c + (i % 2 ? -1 : 1) * (w / n / 2 - .05), .95, cz - d / 2 - .012, .014, .5, .02, .005); } });
  const wc = () => { cyl('cer', 0, 0, .02, .13, .15, .3, 24, 3); box('cer', 0, .28, 0, .36, .12, .52, .1, { puff: .01, st: .1 }); box('cer', 0, .4, .01, .37, .03, .5, .012); }; // back at -z
  const basin = (w, d, m = 'stoneTop') => { box('walnut', 0, .45, 0, w - .04, .35, d - .04, .008, { st: .2 }); box(m, 0, .8, 0, w, .04, d, .006); box('cer', 0, .84, .02, .42, .12, .34, .05); box('mirror', 0, .955, .02, .001, .001, .001, .0001); box('pot', 0, .945, .02, .34, .022, .26, .01); rod('steel', [0, .84, -d / 2 + .06], [0, 1.1, -d / 2 + .06], .011); rod('steel', [0, 1.1, -d / 2 + .06], [0, 1.08, -d / 2 + .2], .01); };
  const shower = () => { box('steel', 0, 2.12, .22, .24, .012, .24, .005); rod('steel', [0, 2.13, 0], [0, 2.13, .22], .01); rod('steel', [0, .95, .02], [0, 2.13, .02], .009); box('steel', 0, 1.02, .02, .22, .07, .05, .01); };
  const mir = (px, pz, r, w = .8, h = .95) => at(px, pz, r, () => { box('lamp', 0, 1.13, .012, w + .05, h + .05, .01, .003); box('mirror', 0, 1.155, .022, w, h, .012, .003); });
  const gl = (a, b) => { pane(a, b); };

  const P=(x,z,a,f)=>at(X(x),Z(z),a,f);
  for (const [name, piece] of Object.entries(INTERIOR_20.meshes)) {
    if (piece.texture) M[name] = mk(0xffffff, piece.texture, 0, 1, {ds:piece.cutout, cutout:piece.cutout});
  }
  const furnishing = (name, elevation = 0, scale = [1,1,1], depthOffset = 0) => {
    const { material, pos, nor, uv, idx } = INTERIOR_20.meshes[name];
    const offset = [0, elevation, depthOffset];
    add(material || name, pos.map((v,i)=>v*scale[i%3]+offset[i%3]),
        nor.map((v,i)=>v/scale[i%3]), uv, idx);
  };
  const bedroomBed = () => furnishing('bed', 0, [1,1,1], 1.02);
  const B=(...v)=>block(...rect(...v));
  const L=(x,z,p=1.7)=>down(X(x),Z(z),p);
  const Pl=(x,z,height,rotation)=>P(x,z,rotation,()=>{
    for (const part of ['planter','pottingSoil','foliage']) furnishing(part,0,[height,height,height]);
  });
  const glazedLeaf = (cx,cz,rotation,width,height) => at(cx/S,cz/S,rotation,()=>{
    furnishing('balconyFrame',.012,[width,height,1]);
    const [lower,upper]=INTERIOR_20.glassBounds;
    const corner=([x,y,z])=>[cx+x*width*Math.cos(rotation)+z*Math.sin(rotation),
      .012+y*height,cz-x*width*Math.sin(rotation)+z*Math.cos(rotation)];
    glass.push({a:corner(lower),b:corner(upper),room:R,door:true});
    for (const side of [-1,1]) {
      const x=width*.40, z=side*.049;
      rod('black',[x,.92,z],[x,1.16,z],.012);
      for (const y of [.92,1.16]) rod('black',[x,y,z],[x,y,side*.014],.009);
    }
  });
  const gateBlocks=[];
  const DX=(a,b,z,openBay=1)=>{
    const left=X(a)*S, right=X(b)*S, width=(right-left)/3, depth=Z(z)*S;
    at(0,0,0,()=>{
      box('black',(left+right)/2,0,depth,right-left,.012,.14,.002);
      box('black',(left+right)/2,G-.025,depth,right-left,.025,.14,.003);
    });
    const parked=openBay===2?1:2;
    for (const [bay,track] of [[0,0],[parked,-.055],[parked,.055]]) {
      const start=left+bay*width;
      glazedLeaf(start+width/2,depth+track,0,width,G-.04);
      gateBlocks.push([start/S,(depth+track-.02)/S,(start+width)/S,(depth+track+.02)/S]);
    }
  };
  const hingedGlass=(hx,hz,rotation,width)=>{
    glazedLeaf(X(hx)*S+width*Math.cos(rotation)/2,Z(hz)*S-width*Math.sin(rotation)/2,
               rotation,width,D-.035);
  };
  const DR=(a,b,z)=>drapes(X(a),X(b),Z(z));
  const SH=(a,b,z)=>sheers(X(a),X(b),Z(z));
  const railP=(a,b,c,d)=>rail(...rect(a,b,c,d));
  const doorX=(a,b,z,angle=pi/2)=>{frameX(X(a),X(b),Z(z),6);doorLeaf(X(a),Z(z),angle,(b-a)*S*.92);};
  const doorZ=(a,b,x,angle=0)=>{frameZ(Z(a),Z(b),X(x),6);doorLeaf(X(x),Z(a),angle,(b-a)*S*.92);};
  R='foyer'; doorX(1880,1925,655,pi/2-.06);
  R='bed1'; doorX(2145,2186,423); R='bed2'; doorX(2313,2354,423);
  // The passage ends at Bedroom 3's west wall. Its north wall is continuous.
  R='bed3'; frameZ(Z(427),Z(470),X(2366),6);
  doorLeaf(X(2369),Z(428),-.035,(Z(470)-Z(428))*S-.035);
  R='t1'; doorZ(332,367,2141,pi); R='t2'; frameZ(Z(359),Z(395),X(2463),5);
  doorLeaf(X(2465),Z(394),.30,(Z(394)-Z(359))*S-.035);
  R='t3';
  frameX(X(2283),X(2323),Z(481),7);
  doorLeaf(X(2284),Z(485),-pi/2+.22,(X(2323)-X(2284))*S-.035);
  frameZ(Z(543),Z(577),X(2366),6);
  doorLeaf(X(2363),Z(576),pi-.23,(Z(576)-Z(543))*S-.035);
  R='utility';
  frameZ(Z(672),Z(707),X(1929),6);
  doorLeaf(X(1929),Z(706),.10,34*S);
  frameX(X(1999),X(2033),Z(708),6);
  hingedGlass(1999,708,-pi/2+.09,(X(2033)-X(1999))*S*.92);
  R='ut'; frameX(X(1955),X(1989),Z(709),6);
  doorLeaf(X(1988),Z(709),-pi/2-.10,33*S);
  R='kitchen'; frameZ(Z(620),Z(655),X(2260),6);
  hingedGlass(2260,620,-.12,(Z(655)-Z(620))*S*.92);
  pane([X(2260)*S,.98,Z(655)*S],[X(2260)*S,D,Z(704)*S]);
  R='living'; DX(1885,2029,353,2);
  R='bed1'; DX(2145,2294,193); R='bed2'; DX(2313,2458,193);
  R='bed3'; DX(2430,2540,588);
  R='t1'; win(X(2077),X(2113),Z(283),1.5,D);
  R='t2'; win(X(2484),X(2520),Z(283),1.5,D);
  R='bl'; railP(1876,251,2031,251); railP(1876,251,1876,347); railP(2031,251,2031,326);
  R='bb'; railP(2141,108,2463,108); railP(2141,108,2141,190); railP(2463,108,2463,190);
  R='b3'; railP(2426,672,2557,672); railP(2426,591,2426,672); railP(2557,591,2557,672);
  R='bk'; railP(1997,766,2327,766); railP(2327,615,2327,766);
  // Living and dining
  R='living';
  P(1910,447,pi/2,()=>furnishing('sectional'));
  P(1955,373,0,()=>sofa(1.4,.8,2,'sofa',[[-.4,'rust',.2],[.4,'linen',-.2]]));
  P(1936,514,2.4,()=>arm('sofaD','sand'));
  P(1968,452,0,()=>{furnishing('livingRug',.007);furnishing('coffeeTable',.008);books(-.1,.408,0);vase(.16,.408,0,.18);});
  tv(X(2034),Z(462),-1,1.3);
  DR(1885,2029,360); SH(1887,1920,359);
  Pl(1901,579,1.3,.35);
  P(2130,514,0,()=>{furnishing('diningTable');
    cyl('pot',0,.75,0,.11,.17,.06,24);vase(0,.8,0,.2,'sage');
    for(const x of [-.62,0,.62]) for(const s of [-1,1]) cyl('cer',x,.75,s*.29,.13,.13,.015,24);});
  for(const x of [2102,2130,2158]) {P(x,489,0,()=>furnishing('diningChair'));P(x,539,pi,()=>furnishing('diningChair'));}
  for(const x of [2107,2130,2153]) {P(x,514,0,()=>{rod('black',[0,1.95,0],[0,H,0],.004);cyl('brass',0,1.78,0,.13,.035,.17,24);cyl('lamp',0,1.775,0,.1,.1,.008,20);});light(X(x),Z(514),1.74,.08,1.6);}
  P(2221,530,pi/2,()=>{box('walnut',0,0,0,2.15,.88,.43,.01);
    box('stoneTop',0,.88,0,2.18,.04,.46,.008);});
  for(const [x,z] of [[1910,397],[1997,397],[1910,550],[1997,550],[2080,457],[2200,457],[2080,565],[2200,565]]) L(x,z);
  // Register the FBX living/dining light rig to this room and ceiling height.
  for (const { position: [x,y,z], intensity, color } of INTERIOR_20.lights) {
    lights.push({p:[X(2006 + x*.16)*S, 1.1 + y*.002, Z(447 + z*.34)*S],
      c:color.map(channel => channel * intensity / 10000), pointSource:true});
  }
  R='foyer'; L(1905,628);
  R='passage'; L(2210,450);L(2335,450);
  R='puja'; P(2099,410,0,()=>{box('walnut',0,0,0,1.45,.8,.36,.02);box('brass',0,.8,0,1.15,.05,.32,.01);vase(0,.85,0,.2);});
  // Kitchen cabinetry and appliances
  R='kitchen';
  P(2150,694,0,()=>{
    box('sage',0,.1,0,4.0,.72,.55,.008,{st:.3});box('granite',0,.82,0,4.1,.04,.61,.005);
    for(let i=0;i<8;i++){let x=-1.75+i*.5;box('sage',x,.12,-.28,.49,.68,.02,.004);box('brass',x,.73,-.3,.16,.012,.015,.003);}
    box('steel',1.55,.86,0,.7,.012,.42,.02);box('black',1.55,.874,0,.35,.008,.3,.03);
    rod('steel',[1.55,.86,.23],[1.55,1.15,.23],.012);rod('steel',[1.55,1.15,.23],[1.55,1.15,0],.012);
    // A walnut-lined dresser occupies the left end of the existing counter.
    box('walnut',-1.22,1.12,.145,1.48,1.18,.055,.009);
    for(const x of [-1.95,-.49]) box('walnut',x,.86,.03,.035,1.44,.29,.006);
    box('walnut',-1.22,1.32,.015,1.48,.045,.33,.006);
    box('walnut',-1.22,2.26,.015,1.48,.045,.33,.006);
    pic('art3',-1.57,1.46,.10,.44,.60,-1,'z');
    pic('art1',-.93,1.53,.10,.57,.40,-1,'z');
    for(const x of [-1.65,-1.36,-1.07]){
      cyl('cer',x,1.365,-.035,.061,.07,.12,24);
      cyl('granite',x,1.478,-.035,.058,.059,.004,24);
      rod('brass',[x+.06,1.40,-.035],[x+.095,1.40,-.035],.008);
      rod('brass',[x+.095,1.40,-.035],[x+.095,1.45,-.035],.008);
      rod('brass',[x+.095,1.45,-.035],[x+.06,1.45,-.035],.008);
    }
    box('walnut',-1.55,.86,0,.50,.025,.32,.016);
    for(const [x,height] of [[-1.68,.24],[-1.45,.18]]){
      cyl('pot',x,.885,0,.078,.078,height,24);
      cyl('walnut',x,.885+height,0,.082,.082,.022,24);
    }
    books(-.84,.86,-.02);
    for(let i=0;i<4;i++){
      const x=-.46+(i+.5)*.615;
      box('lac',x,1.5,.10,.606,.76,.33,.009);
      box('brass',x,1.54,-.079,.13,.013,.016,.004);
    }
    box('lamp',.77,1.489,-.03,2.35,.01,.018,.002);
    box('walnut',.43,.86,.02,.44,.024,.27,.018);
    vase(.45,.884,.02,.22,'sage');
  });
  P(2059,640,pi/2,()=>{box('sage',0,.1,0,1.5,.72,.55,.008);box('granite',0,.82,0,1.55,.04,.61,.005);
    box('screen',0,.86,0,.65,.012,.5,.004);
    for(const x of [-.2,.2])for(const z of [-.14,.14])cyl('steel',x,.875,z,.07,.07,.018,18);
    box('steel',0,1.6,0,.75,.15,.45,.015);});
  P(2240,596,0,()=>{box('steel',0,0,0,.72,1.8,.58,.025);box('black',0,.05,-.3,.008,1.7,.01,.002);});
  for(const x of [2080,2150,2220]) L(x,641,2);
  P(2140,667,0,()=>box('rugB',0,.002,0,1.65,.009,.40,.003));
  R='living';
  P(1881,450,0,()=>pic('art1',0,1.17,0,1.38,.78,1,'x'));
  P(2221,530,pi/2,()=>{books(-.48,.92,0);vase(.45,.92,0,.32,'rust');});
  R='bed1'; P(2294,310,0,()=>pic('art2',0,1.46,0,1.15,.56,-1,'x'));
  R='bed2'; P(2459,310,0,()=>pic('art3',0,1.48,0,.63,.82,-1,'x'));
  R='bed3'; P(2545,510,0,()=>pic('art1',0,1.46,0,1.12,.62,-1,'x'));
  R='utility'; P(1980,634,pi/2,()=>furnishing('bed',0,[.72/1.8,.72,1.75/1.98]));
  P(1950,662,0,()=>{
    box('walnut',0,0,0,.32,.43,.25,.014);
    box('stoneTop',0,.43,0,.35,.025,.28,.008);
  });L(2007,660);
  const bedroomCupboard=(x,z,rotation,width,depth,doors)=>P(x,z,rotation,()=>{
    box('walnut',0,.025,0,width,2.76,depth,.012);
    const leaf=width/doors, front=-depth/2-.016;
    for(let i=0;i<doors;i++){
      const center=-width/2+(i+.5)*leaf;
      box('door',center,.095,front,leaf-.014,2.05,.032,.007);
      box('lac',center,2.164,front,leaf-.014,.55,.032,.007);
      const handle=center+(i%2?-1:1)*(leaf/2-.055);
      box('brass',handle,.91,front-.034,.022,.37,.04,.005);
    }
  });
  // Bedrooms
  R='bed1'; P(2289,321,-pi/2,bedroomBed);
  P(2160,231,.7,()=>arm('olive','linen'));P(2200,220,0,()=>{round('walnut',.24,.5);books(0,.5,0);});
  DR(2145,2294,200);SH(2250,2285,198);P(2225,410,0,()=>box('sand',0,.1,0,1.5,.34,.42,.12));
  tv(X(2146),Z(307),1); 
  bedroomCupboard(2131,382,-pi/2,.59,.55,2);
  for(const z of [250,392]) L(2230,z);P(2220,303,0,()=>{});
  R='bed2'; P(2448,322,-pi/2,bedroomBed);
  P(2332,227,.7,()=>arm('sand','navy'));P(2380,412,0,()=>{box('sand',0,.1,0,1.5,.34,.42,.12);});
  tv(X(2313),Z(305),1); DR(2313,2458,200);SH(2410,2450,198);
  bedroomCupboard(2474,409,pi/2,.59,.55,2);
  for(const z of [250,390]) L(2390,z);
  R='bed3'; P(2536,511,-pi/2,bedroomBed);
  tv(X(2369),Z(505),1,1.15);DR(2430,2540,580);
  bedroomCupboard(2396,596,0,1.22,.49,2);
  L(2400,480);L(2510,550);
  // Bathrooms
  R='t1';
  P(2116,302,pi/2,wc); P(2068,330,pi/2,()=>basin(.65,.42));
  P(2065,265,pi/2,shower); L(2090,320);
  R='t2';
  P(2482,330,-pi/2,wc); P(2533,365,-pi/2,()=>basin(.65,.42));
  P(2538,295,-pi/2,shower); L(2500,335);
  R='t3';
  P(2300,560,pi,wc); P(2346,521,-pi/2,()=>basin(.75,.42));
  P(2257,493,0,shower);
  P(0,0,0,()=>pane([X(2277)*S,0,Z(485)*S],[X(2277)*S,2.05,Z(577)*S]));
  L(2300,520);
  R='ut'; P(1957,777,0,wc); L(1957,746);
  
  R='bl';P(1920,294,.6,()=>arm('sand','rust'));Pl(1898,273,1.2,.8);L(1970,294,1);
  R='bb';P(2190,149,.6,()=>arm('sand','olive'));P(2230,146,0,()=>round('walnut',.24,.45));Pl(2162,129,1.2,.25);Pl(2440,129,1.2,1.7);
  R='b3';P(2515,630,.4,()=>arm('olive','linen'));Pl(2448,650,1.1,-.8);
  R='bk';P(2313,683,pi/2,()=>box('lac',0,0,0,.9,.82,.45,.01));Pl(2308,745,.8,2.1);
  B(1886,398,1935,496);B(1918,360,1980,389);B(1949,433,1987,471);
  B(2017,400,2034,521);B(2090,493,2170,536);B(2046,581,2072,698);
  B(2072,683,2256,708);B(2205,585,2256,614);B(1938,617,2022,651);
  B(2200,260,2295,370);B(2118,369,2144,395);B(2360,260,2460,370);
  B(2461,396,2487,423);B(2445,460,2546,552);B(2368,584,2424,608);
  return {X,Z,S,H,M,rooms,roomAt,quads,meshes,lights,glass,solids,blocks,gateBlocks};
};
