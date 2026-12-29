globalThis.buildFlat = function () {
  const S = 1 / 60, H = 2.9;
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

  const coordinate = (input, grid) => {
    const next = grid.findIndex(([drawing]) => drawing >= input);
    const end = next < 0 ? grid.length - 1 : Math.max(1, next);
    const [a, base] = grid[end-1], [b, target] = grid[end];
    return base + (input-a)*(target-base)/(b-a);
  };
  const horizontal=[[120, 0.0], [132, 11.80328], [134, 13.90371], [294, 176.20264], [338, 217.90405], [345, 224.7893], [437, 317.4437], [443, 324.05354], [452, 333.96829], [566, 446.57511], [579, 457.82756], [581, 460.03084], [584, 462.78467], [674, 554.28373], [692, 570.80671], [698, 577.41654], [720, 597.34886], [735, 613.87345], [843, 716.89908], [900, 779.69252], [903, 782.99744], [915, 795.28816], [994, 871.82788], [1000, 878.43771], [1004, 882.84427], [1053, 930.86069], [1068, 943.84429], [1110, 987.93722], [1229, 1106.71615]], vertical=[[110, 0.0], [134, 23.60656], [242, 133.10627], [248, 139.00791], [249, 139.87348], [298, 187.57573], [305, 194.89154], [318, 209.21285], [418, 305.68045], [430, 318.90012], [433, 322.20504], [434, 323.30668], [440, 328.50012], [441, 329.3657], [518, 406.57505], [526, 414.02399], [533, 420.083], [571, 452.97481], [578, 460.68628], [643, 527.79435], [650, 533.85337], [762, 639.0844], [769, 646.68924], [781, 658.46154], [787, 663.65498], [853, 733.39097], [867, 745.50901], [935, 810.19024], [938, 812.78696], [945, 820.49844], [975, 853.54762], [998, 878.09685], [1073, 951.89764]];
  const X = x => coordinate(x,horizontal), Z = z => coordinate(z,vertical);
  const rect = (a,b,c,d) => [X(a),Z(b),X(c),Z(d)];

  const layout=APARTMENT_2727;
  const rooms={};
  for(const [key,[n,,finish,areas]] of Object.entries(layout.rooms)){
    rooms[key]={n,r:areas.map(a=>rect(...a)),out:finish==='deck',wet:finish==='stone'};
  }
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
  for(const [a,b,c,d,openings] of layout.walls) W(a,b,c,d,openings);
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

  for(const [room,[,,finish,areas]] of Object.entries(layout.rooms)){
    for(const area of areas) fl(...area,finish,room,rooms[room].out?null:'ceil');
  }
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
  const DR=(a,b,z)=>drapes(X(a),X(b),Z(z));
  const SH=(a,b,z)=>sheers(X(a),X(b),Z(z));
  const railP=(a,b,c,d)=>rail(...rect(a,b,c,d));
// Called inside the shared scene builder with dimensions and hardware in metres.
  const shadowBoxes=[];
  function solidFurniture(x,z,width,depth,height) {
    const cx=X(x)*S, cz=Z(z)*S;
    const bounds=[cx-width/2,cz-depth/2,cx+width/2,cz+depth/2];
    blocks.push(bounds.map(v=>v/S));
    shadowBoxes.push([bounds[0],0,bounds[1],bounds[2],height,bounds[3]]);
  }
  for(const [room,axis,a,b,line,far,angle,type] of layout.doors){
    R=room;
    const horizontal=axis==='x', start=horizontal?X(a):Z(a), end=horizontal?X(b):Z(b);
    if(horizontal) frameX(start,end,Z(line),6); else frameZ(start,end,X(line),6);
    const hx=horizontal?(far?end:start):X(line), hz=horizontal?Z(line):(far?end:start);
    const rot=angle*pi/180, width=(end-start)*S-.06;
    if(type==='glass') glazedLeaf(hx*S+width*Math.cos(rot)/2,hz*S-width*Math.sin(rot)/2,rot,width,D-.035);
    else doorLeaf(hx,hz,rot,width);
    const ex=hx+width*Math.cos(rot)/S, ez=hz-width*Math.sin(rot)/S;
    gateBlocks.push([Math.min(hx,ex)-.6,Math.min(hz,ez)-.6,Math.max(hx,ex)+.6,Math.max(hz,ez)+.6]);
  }
  for(const [room,a,b,z] of layout.sliders){
    R=room;
    const left=X(a)*S,right=X(b)*S,cz=Z(z)*S,width=right-left;
    // Two pocketed stacks keep the marked centre passage usable even on the narrow doors.
    at(0,0,0,()=>{
      box('black',(left+right)/2,0,cz,width,.012,.12,.002);
      box('black',(left+right)/2,G-.025,cz,width,.025,.12,.003);
    });
    for(const side of [-1,1]){
      const leaf=width/4,c=(left+right)/2+side*(width/2-leaf/2);
      for(const track of [-.03,.03]) glazedLeaf(c,cz+track,0,leaf,G-.04);
      gateBlocks.push([(c-leaf/2)/S,(cz-.05)/S,(c+leaf/2)/S,(cz+.05)/S]);
    }
    const inside=z===864?-1:1;
    DR(a,b,z+inside*5);
  }
  for(const [room,points] of layout.rails){
    R=room;
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i];
      railP(Math.min(x,u),Math.min(z,v),Math.max(x,u),Math.max(z,v));
    }
  }
  for(const [room,a,b,z] of [['tk',620,657,295],['tm',982,1016,246],['tp',1037,1072,860],['kitchen',661,713,940]]){
    R=room; win(X(a),X(b),Z(z),room==='kitchen'?1:1.48,2.14);
  }
  for(const [room,x,z0,z1] of [['tg',213,886,921],['ut',679,999,1030]]){
    R=room;pane([X(x)*S,room==='ut'?1.3:1.48,Z(z0)*S],[X(x)*S,2.14,Z(z1)*S]);
  }
  const radians=degrees=>degrees*pi/180;
  function piece(name,x,z,degrees,width,depth,height,scale=[1,1,1]){
    P(x,z,radians(degrees),()=>furnishing(name,0,scale));
    if(width)solidFurniture(x,z,width,depth,height);
  }
  const art=(mat,x,z,width,height,normal,axis)=>P(x,z,0,()=>pic(mat,0,1.32,0,width,height,normal,axis));
  const sideTable=(x,z)=>P(x,z,0,()=>{
    round('walnut',.21,.47);cyl('brass',0,.47,0,.085,.105,.045,24);
    rod('brass',[0,.51,0],[0,.72,0],.014);
    cyl('lamp',0,.70,0,.115,.09,.13,32);
    light(X(x),Z(z),.81,.12,.56,[1,.77,.53]);
  });
  function textileBed(room,x,z,degrees,nightstands,width=1.8,length=1.98){
    R=room; const turned=Math.abs(degrees)===90;
    piece('bed',x,z,degrees,turned?length:width,turned?width:length,.55,[width/1.8,1,length/1.98]);
    for(const [sx,sz] of nightstands)sideTable(sx,sz);
  }
  textileBed('guest',194,639,90,[[149,567],[149,713]]);
  textileBed('kids',839,371,-90,[[884,306],[884,447]]);
  textileBed('master',1066,580,180,[[993,627],[1136,627]]);
  textileBed('parents',893,713,0,[[821,666],[960,666]]);
  R='utility';piece('bed',514,1043,-90,1.75,.72,.43,[.72/1.8,.72,1.75/1.98]);
  // Tailored joinery and task furniture are matched to the illustrated wall runs.
  function cabinet(room,x,z,angle,w,d,h,finish='walnut'){
    R=room;P(x,z,radians(angle),()=>{
      box(finish,0,.06,0,w,h-.06,d,.008);
      const leaves=Math.max(2,Math.round(w/.49));
      for(let i=0;i<leaves;i++){
        const cx=(i+.5)*w/leaves-w/2;
        box('oak',cx,.09,d/2+.009,w/leaves-.007,h-.11,.018,.004);
        box('brass',cx+w/leaves*.31,Math.min(.95,h*.73),d/2+.033,.012,.13,.016,.003);
      }
    });
    solidFurniture(x,z,angle%180?d:w,angle%180?w:d,h);
  }
  cabinet('guest',174,779,0,1.15,.47,2.35);
  cabinet('kids',873,513,-90,1.22,.44,.76);
  R='kids';desk(X(838),Z(550),1.28,.46);laptop(X(840),Z(549),0);P(814,514,pi,()=>chair('sand'));
  cabinet('master',1037,363,180,.49,1.96,2.48);
  cabinet('parents',820,842,180,.83,.32,.62);
  R='guest';tv(X(337),Z(635),-1,.95);art('art1',137,640,1.10,.53,1,'x');
  R='kids';tv(X(700),Z(351),1,1.0);art('art2',898,367,1.12,.53,-1,'x');
  R='master';art('art3',1066,641,1.44,.61,-1,'z');P(1207,601,-.8,()=>arm('sand','olive'));
  R='parents';art('art1',894,652,1.20,.53,1,'z');
  R='living';piece('sectional',382,560,90,1.0,2.10,.72,[.97,.98,.89]);
  piece('livingRug',445,553,0,0,0,0,[1.03,1,.96]);
  P(445,552,0,()=>{furnishing('coffeeTable',.01,[.95,1,.95]);books(-.10,.41,0);vase(.16,.41,-.08,.20,'pot');});
  solidFurniture(445,552,.76,.76,.39);
  for(const [x,z,angle] of [[433,479,174],[484,479,186],[408,651,137]])P(x,z,radians(angle),()=>arm('sofaD','sand'));
  tv(X(565),Z(527),-1,1.35);
  piece('diningTable',606,696,0,1.80,.86,.75,[.88,1,.94]);
  for(const x of [569,606,643])for(const [z,angle] of [[664,0],[730,180]]){
    piece('diningChair',x,z,angle,.40,.39,.76,[.86,.98,.84]);
  }
  P(606,696,0,()=>{
    for(const x of [-.58,0,.58])for(const z of [-.24,.24]){
      cyl('cer',x,.757,z,.105,.105,.013,32);cyl('cer',x,.77,z,.075,.08,.009,28);
      rod('steel',[x+.135,.77,z-.07],[x+.135,.77,z+.06],.004);
    }
    vase(0,.76,0,.22,'sage');
    for(const x of [-.53,0,.53]){
      rod('brass',[x,2.16,0],[x,H,0],.005);
      cyl('brass',x,2.035,0,.12,.045,.125,32);
      cyl('lamp',x,2.03,0,.104,.104,.008,32);
    }
  });
  cabinet('living',706,716,-90,1.87,.32,.86);
  R='living';Pl(548,458,.83,.42);P(376,468,0,()=>{round('walnut',.23,.47);vase(0,.47,0,.24,'sage');});
  R='foyer';P(426,843,pi/2,()=>{box('oak',0,.71,0,.90,.07,.24,.014);vase(-.22,.78,0,.24);});
  art('art3',436,843,.67,.61,-1,'x');
  R='puja';P(634,535,0,()=>{
    box('walnut',0,.035,0,1.14,.48,.30,.012);box('stoneTop',0,.515,0,1.18,.033,.32,.008);
    box('oak',0,.55,-.10,1.14,1.34,.06,.01);
    for(const x of [-.39,.39]){cyl('brass',x,.55,0,.053,.034,.145,24);cyl('lamp',x,.69,0,.025,.012,.04,16);}
  });
  function counter(x,z,angle,w,withUpper){
    P(x,z,radians(angle),()=>{
      box('walnut',0,.03,0,w,.79,.56,.009);box('stoneTop',0,.82,0,w+.012,.045,.61,.008);
      const count=Math.round(w/.48);
      for(let i=0;i<count;i++){
        const cx=(i+.5)*w/count-w/2;
        box('sage',cx,.087,.284,w/count-.009,.72,.018,.007);
        box('brass',cx,.72,.302,.13,.012,.022,.004);
        if(withUpper)box('lac',cx,1.52,-.107,w/count-.006,.70,.31,.008);
      }
      if(withUpper)box('lamp',0,1.516,.02,w,.008,.02,.002);
    });
    solidFurniture(x,z,angle%180?.60:w,angle%180?w:.60,.86);
  }
  R='kitchen';counter(461,853,90,2.12,true);counter(539,917,180,2.11,false);counter(699,872,-90,1.91,true);
  P(541,916,0,()=>{
    box('black',0,.868,0,.62,.017,.44,.012);
    for(const x of [-.17,.17])for(const z of [-.11,.11]){
      cyl('steel',x,.886,z,.069,.069,.013,24);cyl('black',x,.898,z,.038,.038,.01,18);
    }
    box('steel',0,1.64,.12,.74,.06,.42,.014);box('steel',0,1.7,.21,.29,H-1.7,.20,.01);
  });
  P(699,893,pi/2,()=>{
    box('steel',0,.866,0,.69,.012,.40,.022);
    for(const x of [-.16,.16])box('black',x,.877,0,.285,.008,.30,.035);
    rod('steel',[0,.87,-.16],[0,1.12,-.16],.012);rod('steel',[0,1.12,-.16],[0,1.12,.02],.012);
  });
  P(701,805,0,()=>{box('steel',0,0,0,.57,1.92,.59,.025);box('black',0,.68,.298,.55,.008,.005,.001);});
  art('art1',444,850,.52,.34,1,'x');
  const wash=(room,toilet,sink,spray)=>{
    R=room;P(toilet[0],toilet[1],radians(toilet[2]),wc);
    P(sink[0],sink[1],radians(sink[2]),()=>basin(.52,.34));
    const a=radians(sink[2]);mir(X(sink[0])-.17*Math.sin(a)/S,Z(sink[1])-.17*Math.cos(a)/S,a,.49,.71);
    if(spray)P(spray[0],spray[1],radians(spray[2]),shower);
  };
  wash('tg',[320,839,-90],[234,847,90],[277,928,180]);
  wash('tk',[676,385,-90],[599,416,90],[603,305,0]);
  wash('tm',[941,336,90],[932,406,90],[980,255,0]);
  wash('tp',[1018,771,90],[1091,758,-90],[1077,845,180]);
  wash('ut',[644,1056,180],[601,1054,180]);
  for(const [room,x0,z0,x1,z1] of [['tk',591,352,679,352],['tm',925,306,1044,306],['tp',1007,801,1067,801],['tg',221,872,282,872]]){
    R=room;pane([X(x0)*S,.03,Z(z0)*S],[X(x1)*S,2.02,Z(z1)*S]);
  }
  for(const [room,x,z,rot] of [['bg',153,440,.4],['bl',374,335,1.2],['bk',605,163,2.2],['bm',1207,344,.6],['bp',868,948,1.4]]){
    R=room;Pl(x,z,.92,rot);
  }
  R='bl';P(505,348,pi,()=>arm('olive','sand'));P(467,340,0,()=>round('walnut',.20,.46));
  R='bk';P(851,165,pi,()=>arm('sand','olive'));R='service';
  P(750,965,0,()=>{box('lac',0,0,0,.57,.85,.55,.018);box('steel',0,.32,.28,.34,.35,.025,.13);});
  // Ceiling and task lighting; the baker adds sky and sun through each opening.
  for(const [room,points] of Object.entries({
    foyer:[[389,846]],living:[[391,469],[526,485],[383,686],[521,726],[677,623],[663,759]],
    guest:[[174,565],[288,725]],kids:[[743,285],[843,504]],master:[[966,480],[1180,583]],
    parents:[[776,685],[941,813]],passage:[[780,608],[865,608]],puja:[[634,552]],
    tg:[[270,856]],tk:[[637,393]],tm:[[981,342]],tp:[[1050,764]],kitchen:[[511,831],[655,856]],
    utility:[[510,985]],ut:[[628,1027]]
  })){
    R=room;for(const [x,z] of points)L(x,z,room==='kitchen'?2.2:1.55);
  }
  for(const x of [573,606,639])light(X(x),Z(696),2.0,.10,1.38,[1,.84,.67]);
  for(const [x,z] of [[462,848],[697,870]])light(X(x),Z(z),1.47,.18,1.48,[1,.9,.73]);
  return {X,Z,S,H,M,rooms,roomAt,quads,meshes,lights,glass,solids,blocks,gateBlocks,shadowBoxes};

};
