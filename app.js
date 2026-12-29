(async () => {
  const $ = i => document.getElementById(i), film = location.hash === '#film', THREE = window.THREE, bar = $('load').querySelector('i');
  if (film) document.documentElement.classList.add('film');
  const step = async p => { bar.style.width = p + '%'; if (!film) await new Promise(r => setTimeout(r, 0)); };
  const fail = m => { $('load').querySelector('b').textContent = 'The 3D view could not start'; $('load').querySelector('p').textContent = m; };
  if (!THREE) return fail('Check your connection and reload the page.');
  let gl; try { gl = new THREE.WebGLRenderer({ canvas: $('v'), antialias: true, preserveDrawingBuffer: film, powerPreference: 'high-performance' }); } catch (e) { return fail('This browser has 3D graphics turned off. Try Chrome or Safari on another device.'); }
  gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = true;
  const F = buildFlat(), S = F.S, H = F.H, RNG = 8; await step(20);
  const img = u => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = u; });
  let li, vi; try { [li, vi] = await Promise.all([img('light.webp'), img('verts.png')]); } catch (e) { return fail('A file did not load. Please reload the page.'); } await step(45);
  const lm = new THREE.Texture(li); lm.flipY = false; lm.generateMipmaps = false; lm.minFilter = lm.magFilter = THREE.LinearFilter; lm.needsUpdate = true;
  const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const vcv = cv(vi.width, vi.height), vx = vcv.getContext('2d', { willReadFrequently: true }); vx.drawImage(vi, 0, 0); const vd = vx.getImageData(0, 0, vi.width, vi.height).data;

  // ---------- textures: drawn here, sized in metres ----------
  let sd = 11; const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647;
  const noise = (g, w, h, a) => { const d = g.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { const n = (rnd() - .5) * a; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } g.putImageData(d, 0, 0); };
  const vein = (g, w, h, n, col, lw) => { for (let i = 0; i < n; i++) { let x = rnd() * w, y = rnd() * h, a = .5 + rnd() * .5; g.strokeStyle = col; g.lineWidth = lw * (.3 + rnd()); g.globalAlpha = .1 + rnd() * .35; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const s = sd; g.beginPath(); let X = x + ox, Y = y + oy, A = a; g.moveTo(X, Y); for (let k = 0; k < 26; k++) { A += (rnd() - .5) * .8; X += Math.cos(A) * 15; Y += Math.sin(A) * 15; g.lineTo(X, Y); } g.stroke(); sd = s; } for (let k = 0; k < 30; k++) rnd(); } g.globalAlpha = 1; };
  const grain = (g, x, y, w, h, base, dv) => { const b = base + (rnd() - .5) * dv; g.fillStyle = `rgb(${b},${b * .985},${b * .96})`; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const vert = h > w, L = vert ? h : w, C = vert ? w : h; for (let i = 0; i < C / 2.2; i++) { const c = rnd() * C, a = rnd() * 6, f = 1 + rnd() * 2, d = b - 12 - rnd() * 40; g.strokeStyle = `rgba(${d},${d * .95},${d * .88},${.12 + rnd() * .3})`; g.lineWidth = .5 + rnd() * 1.6; g.beginPath(); for (let t = 0; t <= 12; t++) { const q = c + Math.sin(t / 12 * f * 3 + a) * C * .05, l = t / 12 * L; vert ? g.lineTo(x + q, y + l) : g.lineTo(x + l, y + q); } g.stroke(); } g.restore(); };
  const TX = {
    marble: [1.2, 1.2, 1024, 1024, (g, w, h) => { g.fillStyle = '#e2e0dc'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const x = rnd() * w, y = rnd() * h, r = 60 + rnd() * 150; for (const a of [-w, 0, w]) for (const b of [-h, 0, h]) { const q = g.createRadialGradient(x + a, y + b, 0, x + a, y + b, r); const c = i % 2 ? '255,253,248' : '205,198,188'; q.addColorStop(0, `rgba(${c},.28)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, w, h); } } vein(g, w, h, 16, '#a89c8a', 2.2); vein(g, w, h, 18, '#ffffff', 3); g.strokeStyle = '#aaa294'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); }],
    stone: [.6, .6, 512, 512, (g, w, h) => { g.fillStyle = '#cfcac3'; g.fillRect(0, 0, w, h); vein(g, w, h, 14, '#8d857b', 3); vein(g, w, h, 10, '#efece6', 3); noise(g, w, h, 34); g.strokeStyle = '#837c72'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }],
    tile: [1.2, 1.2, 1024, 1024, (g, w, h) => { g.fillStyle = '#dedbd6'; g.fillRect(0, 0, w, h); vein(g, w, h, 16, '#b7ada0', 3); vein(g, w, h, 14, '#f7f4ef', 4); noise(g, w, h, 8); g.strokeStyle = '#b3aa9d'; g.lineWidth = 3; for (const y of [0, h / 2, h]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (const x of [0, w]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }],
    ktile: [.4, .2, 512, 256, (g, w, h) => { g.fillStyle = '#c3beb5'; g.fillRect(0, 0, w, h); for (let r = 0; r < 2; r++) for (let c = -1; c < 3; c++) { const b = 236 + rnd() * 12; g.fillStyle = `rgb(${b},${b},${b - 3})`; g.fillRect(c * w / 2 + (r ? w / 4 : 0) + 3, r * h / 2 + 3, w / 2 - 6, h / 2 - 6); } }],
    plank: [1.28, 2.4, 1024, 1920, (g, w, h) => { for (let c = 0; c < 8; c++) { const o = [0, .42, .17, .71, .3, .86, .55, .08][c] * h; for (const k of [-1, 0, 1]) { const s = sd; sd = 900 + c * 77; grain(g, c * w / 8, o + k * h, w / 8, h / 2, 206, 42); grain(g, c * w / 8, o + k * h + h / 2, w / 8, h / 2, 206, 42); sd = s; } g.fillStyle = '#6f5a48'; g.fillRect(c * w / 8, 0, 1.6, h); for (const k of [0, .5]) g.fillRect(c * w / 8, (o + k * h) % h, w / 8, 1.8); } }],
    deck: [1.12, 2.4, 768, 1024, (g, w, h) => { for (let c = 0; c < 8; c++) { grain(g, c * w / 8, 0, w / 8, h, 200, 34); g.fillStyle = '#4e4035'; g.fillRect(c * w / 8, 0, 5, h); } }],
    grain: [.9, 1.8, 512, 1024, (g, w, h) => { grain(g, 0, 0, w, h, 205, 0); grain(g, 0, 0, 0, 0, 200, 0); }],
    granite: [.5, .5, 512, 512, (g, w, h) => { g.fillStyle = '#8c8a88'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const b = rnd() < .75 ? 60 + rnd() * 60 : 170 + rnd() * 85; g.fillStyle = `rgba(${b},${b},${b * .97},.7)`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 4, 1 + rnd() * 4); } }],
    weave: [.12, .12, 256, 256, (g, w, h) => { g.fillStyle = '#cbcbcb'; g.fillRect(0, 0, w, h); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const b = ((x + y) & 1 ? 214 : 184) + rnd() * 24; g.fillStyle = `rgb(${b},${b},${b})`; g.fillRect(x * 8 + .8, y * 8 + .8, 6.6, 6.6); } }],
    rug: [1, 1, 512, 512, (g, w, h) => { g.fillStyle = '#d2d2d0'; g.fillRect(0, 0, w, h); g.lineWidth = 10; g.strokeStyle = '#a9a7a2'; for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h], [w / 2, h / 2]]) for (const r of [120, 210]) { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); g.stroke(); } noise(g, w, h, 70); }],
    art1: [0, 0, 768, 512, (g, w, h) => { g.fillStyle = '#e9dcc6'; g.fillRect(0, 0, w, h); g.fillStyle = '#d99a62'; g.beginPath(); g.arc(w * .68, h * .36, 84, 0, 7); g.fill(); [['#b9a184', .55], ['#8d7a68', .66], ['#5d6f70', .76], ['#33464f', .88]].forEach(([c, b], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * b - Math.sin(x / (130 - i * 12) + i * 1.9) * (44 - i * 7) - Math.sin(x / 47 + i) * 7); g.lineTo(w, h); g.fill(); }); noise(g, w, h, 16); }],
    art2: [0, 0, 768, 512, (g, w, h) => { g.fillStyle = '#efe8db'; g.fillRect(0, 0, w, h); for (const [c, x, y, r, a] of [['#4b6257', .3, .55, 150, 0], ['#c2724a', .52, .42, 120, 1], ['#d8b98c', .72, .6, 135, 2]]) { g.fillStyle = c; g.globalAlpha = .9; g.beginPath(); g.ellipse(w * x, h * y, r, r * .72, a, 0, 7); g.fill(); } g.globalAlpha = 1; g.strokeStyle = '#2d2a26'; g.lineWidth = 4; g.beginPath(); g.moveTo(90, 400); g.bezierCurveTo(260, 40, 420, 470, 690, 110); g.stroke(); noise(g, w, h, 16); }],
    art3: [0, 0, 512, 640, (g, w, h) => { g.fillStyle = '#e7e0d2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#46594a'; g.fillStyle = '#5f7560'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h * .92); g.quadraticCurveTo(w * .44, h * .5, w * .55, h * .1); g.stroke(); for (let i = 0; i < 11; i++) { const y = h * (.85 - i * .07), s = i % 2 ? 1 : -1; g.save(); g.translate(w * (.49 + i * .004), y); g.rotate(s * (.9 - i * .03)); g.beginPath(); g.ellipse(0, -72 + i * 3, 22, 66 - i * 3, 0, 0, 7); g.fill(); g.restore(); } noise(g, w, h, 14); }],
  };
  const tex = {}, aniso = gl.capabilities.getMaxAnisotropy();
  for (const k in TX) {
    const [sx, sy, w, h, f] = TX[k], c = cv(w, h), g = c.getContext('2d', { willReadFrequently: true }); f(g, w, h);
    const m = cv(16, 16), q = m.getContext('2d', { willReadFrequently: true }); q.drawImage(c, 0, 0, 16, 16); const d = q.getImageData(0, 0, 16, 16).data, a = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) a[j] += Math.pow(d[i + j] / 255, 2.2) / 256;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, aniso); tex[k] = { t, r: sx ? [1 / sx, 1 / sy] : [1, 1], n: sx ? a.map(v => 1 / v) : [1, 1, 1] };
  }
  await step(65);
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;

  // ---------- shading ----------
  const G = { uExp: { value: 1 }, uTone: { value: 1 }, uRef: { value: 0 } };
  const TONE = `uniform float uExp,uTone;vec3 tone(vec3 c){if(uTone<.5)return c;c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);c=mix(vec3(dot(c,vec3(.25,.65,.1))),c,.9);return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}`;
  const VS = `attribute vec3 aL;attribute vec2 aM;varying vec3 vL,vP,vN;varying vec2 vU,vM;void main(){vL=aL;vM=aM;vU=uv;vP=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
  const ENV = `uniform samplerCube uEnv;uniform vec3 uC,uB0,uB1;uniform float uPar,uRef;vec3 env(vec3 p,vec3 r,float lod){if(uPar>.5){vec3 q=clamp(p,uB0+.01,uB1-.01),s=sign(r)*max(abs(r),1e-4),a=max((uB1-q)/s,(uB0-q)/s);r=q+r*min(a.x,min(a.y,a.z))-uC;}return min(textureLod(uEnv,r,lod).rgb,vec3(6.));}`;
  const FS = `varying vec3 vL,vP,vN;varying vec2 vU,vM;uniform sampler2D uMap,uLm;uniform vec3 uCol,uEm;uniform vec2 uRep;uniform float uF0,uRough;${TONE}${ENV}
  void main(){vec3 e;
  #ifdef LM
  e=texture2D(uLm,vM).rgb;
  #else
  e=vL;
  #endif
  e=e*e*${RNG}.0;vec3 a=uCol*texture2D(uMap,vU*uRep).rgb;vec3 n=normalize(vN),v=normalize(cameraPosition-vP);if(dot(n,v)<0.)n=-n;
  vec3 c=a*e+uEm;if(uF0>0.&&uRef>.5){float nv=max(dot(n,v),0.),f=uF0+(1.-uF0)*pow(1.-nv,5.)*(1.-uRough*.9);vec3 t=uF0>.3&&uF0<.8?mix(vec3(1.),uCol/max(uCol.r,.01),.5):vec3(1.);float oc=uF0>.3?1.:clamp(dot(e,vec3(.4))*1.6,.15,1.);c+=env(vP,reflect(-v,n),uRough*7.)*f*t*oc;}
  gl_FragColor=vec4(tone(c),1.);}`;
  const scene = new THREE.Scene(), top = new THREE.Group(), ext = new THREE.Group(), body = new THREE.Group(), glassG = new THREE.Group(); scene.add(ext, body, top, glassG);
  const env = {}, mats = [];
  const boxOf = k => { const R = F.rooms[k]; if (!R || R.out) return null; const b = R.box || R.r[0]; return [[b[0] * S, 0, b[1] * S], [b[2] * S, H, b[3] * S]]; };
  const cen = { living: [430, 1080], bed1: [900, 700], bed2: [1390, 760], bed3: [1570, 1240], kitchen: [560, 1560] };
  const blank = new THREE.WebGLCubeRenderTarget(4).texture;
  const envU = k => { const b = boxOf(k), key = b ? k : 'out'; const c = b ? (cen[k] ? [cen[k][0] * S, 1.4, cen[k][1] * S] : [(b[0][0] + b[1][0]) / 2, 1.4, (b[0][2] + b[1][2]) / 2]) : [1255 * S, 1.5, 100 * S]; env[key] ??= { c, u: { value: blank } }; return { uEnv: env[key].u, uC: { value: new THREE.Vector3(...env[key].c) }, uB0: { value: new THREE.Vector3(...(b ? b[0] : [0, 0, 0])) }, uB1: { value: new THREE.Vector3(...(b ? b[1] : [1, 1, 1])) }, uPar: { value: b ? 1 : 0 } }; };
  const V3 = a => new THREE.Vector3(...a);
  const groups = new Map(), grp = (mat, room, isLm, hi) => { const k = [mat, room, isLm, hi].join(); if (!groups.has(k)) groups.set(k, { mat, room, isLm, hi, p: [], n: [], u: [], l: [], m: [], i: [] }); return groups.get(k); };
  const A = ATLAS;
  F.quads.forEach((q, k) => { const g = grp(q.mat, q.room, 1, 0), b = g.p.length / 3, [x, y, w, h] = A.q[k], { o, u, v } = q, n = V3(u).cross(V3(v)).normalize(); for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const p = [0, 1, 2].map(j => o[j] + u[j] * s + v[j] * t); g.p.push(...p); g.n.push(n.x, n.y, n.z); g.u.push(...(Math.abs(n.y) > .5 ? [p[0], p[2]] : Math.abs(n.x) > .5 ? [p[2], p[1]] : [p[0], p[1]])); g.m.push((x + s * w) / A.W, (y + t * h) / A.H); g.l.push(0, 0, 0); } g.i.push(b, b + 1, b + 2, b, b + 2, b + 3); });
  let vo = 0; for (const m of F.meshes) { let lo = 9; for (let i = 1; i < m.pos.length; i += 3) lo = Math.min(lo, m.pos[i]); const g = grp(m.mat, m.room, 0, lo > 2.3 ? 1 : 0), b = g.p.length / 3, n = m.pos.length / 3; for (let i = 0; i < n * 3; i++) { g.p.push(m.pos[i]); g.n.push(m.nor[i]); } for (let i = 0; i < n; i++) { g.u.push(m.uv[i * 2], m.uv[i * 2 + 1]); g.m.push(0, 0); const z = (vo + i) * 4; const hid = m.pos[i * 3 + 1] > H - .06 && lo < 1; hid ? g.l.push(80, 76, 70) : g.l.push(vd[z], vd[z + 1], vd[z + 2]); } for (const i of m.idx) g.i.push(b + i); vo += n; }
  for (const g of groups.values()) {
    const m = F.M[g.mat], t = m.tex ? tex[m.tex] : null, geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2)); geo.setAttribute('aM', new THREE.Float32BufferAttribute(g.m, 2)); geo.setAttribute('aL', new THREE.BufferAttribute(new Uint8Array(g.l), 3, true)); geo.setIndex(g.i);
    const mt = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, defines: g.isLm ? { LM: 1 } : {}, side: m.ds ? THREE.DoubleSide : THREE.FrontSide, uniforms: { ...G, ...envU(g.room), uMap: { value: t ? t.t : white }, uLm: { value: lm }, uCol: { value: V3(m.c.map((c, i) => m.em ? 0 : c * (t ? t.n[i] : 1))) }, uEm: { value: V3(m.em || [0, 0, 0]) }, uRep: { value: new THREE.Vector2(...(t ? t.r : [1, 1])) }, uF0: { value: m.f0 }, uRough: { value: m.rough } } });
    const me = new THREE.Mesh(geo, mt); me.matrixAutoUpdate = false; (g.hi ? top : body).add(me);
  }
  // glass
  const GF = `varying vec3 vP,vN;uniform float uK;${TONE}${ENV}void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);if(dot(n,v)<0.)n=-n;float f=.04+.96*pow(1.-max(dot(n,v),0.),5.);vec3 r=uRef>.5?env(vP,reflect(-v,n),.5):vec3(.5);gl_FragColor=vec4(tone(r*f*uK),f*.6+.035);}`;
  for (const { a, b, room } of F.glass) { const X = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, b[0], a[1], b[2], ...b, a[0], b[1], a[2]], 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 2, 3].flatMap(() => X ? [0, 0, 1] : [1, 0, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); glassG.add(new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, fragmentShader: GF, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...G, ...envU(room), uK: { value: 1 } } }))); }

  // ---------- view outside ----------
  const sun = V3([Math.cos(.471) * Math.sin(-.42), Math.sin(.471), -Math.cos(.471) * Math.cos(-.42)]), SKY = `uniform vec3 uS;vec3 sky(vec3 d){float h=max(d.y,0.),f=pow(1.-h,4.);vec3 c=mix(vec3(.5,.86,1.5),vec3(1.75,1.72,1.62),f);float g=max(dot(d,uS),0.);return c*1.15+vec3(1.5,1.1,.7)*pow(g,10.)*.7+vec3(6.)*smoothstep(.9992,.9996,g);}`;
  const EY = -39, oMat = (vs, fs, u = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: TONE + SKY + fs, uniforms: { ...G, uS: { value: sun }, ...u }, ...o });
  const haze = `c=mix(c,sky(normalize(vec3(d.x,.02,d.z))),1.-exp(-l*.0009));gl_FragColor=vec4(tone(c),1.);`;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 20), oMat(`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`, `varying vec3 vP;void main(){gl_FragColor=vec4(tone(sky(normalize(vP))),1.);}`, {}, { side: THREE.BackSide, depthWrite: false })); dome.renderOrder = -1; dome.frustumCulled = false; ext.add(dome);
  const gc = cv(1024, 1024), g2 = gc.getContext('2d'); g2.fillStyle = '#6d8652'; g2.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 900; i++) { g2.fillStyle = ['#5d7a45', '#7c9560', '#6b8a4c', '#86996b'][i % 4]; g2.globalAlpha = .4; g2.beginPath(); g2.ellipse(rnd() * 1024, rnd() * 1024, 8 + rnd() * 40, 8 + rnd() * 26, rnd() * 3, 0, 7); g2.fill(); } g2.globalAlpha = 1; g2.strokeStyle = '#c9bfae'; g2.lineCap = 'round'; g2.lineWidth = 26; g2.strokeRect(0, 0, 1024, 1024); g2.lineWidth = 9; g2.beginPath(); g2.moveTo(0, 300); g2.bezierCurveTo(300, 120, 520, 620, 1024, 420); g2.moveTo(380, 0); g2.bezierCurveTo(520, 400, 240, 700, 560, 1024); g2.stroke(); g2.fillStyle = '#5fa3b5'; g2.beginPath(); g2.ellipse(690, 650, 110, 62, .4, 0, 7); g2.fill(); g2.strokeStyle = '#e3dccd'; g2.stroke();
  const gt = new THREE.CanvasTexture(gc); gt.colorSpace = THREE.SRGBColorSpace; gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.anisotropy = 8;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2).translate(0, EY, 0), oMat(`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, `varying vec3 vP;uniform sampler2D uT;void main(){vec3 d=vP-cameraPosition;float l=length(d);vec3 c=texture2D(uT,vP.xz/170.+.37).rgb*1.45;${haze}}`, { uT: { value: gt } })); ext.add(ground);
  { // towers and trees
    const P = [], N = [], C = [], I = [], bx = (x, y, z, w, h, d, c) => { for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const b = P.length / 3, hf = [w / 2, h / 2, d / 2], a = (k + 1) % 3, e = (k + 2) % 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [x, y + h / 2, z], n = [0, 0, 0]; p[k] += s * hf[k]; p[a] += i * hf[a]; p[e] += j * hf[e]; n[k] = s; P.push(...p); N.push(...n); C.push(...c); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); } };
    const cols = [[.8, .74, .64], [.74, .7, .66], [.82, .79, .74], [.7, .64, .56], [.76, .77, .78]];
    for (let i = 0; i < 190; i++) { const a = i * 2.39996, r = 120 + i * 5.2 + rnd() * 40, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 45 + rnd() * 62, w = 20 + rnd() * 14, d = 18 + rnd() * 12, c = cols[i % 5]; if (Math.abs(a % 6.2832 - 4.4) < .5 && r < 330) continue; bx(x, EY, z, w, h, d, c); bx(x, EY, z, w * .5, h + 4, d + 5, c.map(v => v * .94)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('col', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    const vs = `attribute vec3 col;varying vec3 vP,vN,vC;void main(){vC=col;vN=normal;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
    ext.add(new THREE.Mesh(g, oMat(vs, `varying vec3 vP,vN,vC;void main(){vec3 d=vP-cameraPosition;float l=length(d);vec3 n=normalize(vN);float s=max(dot(n,uS),0.);vec3 c=vC*(vec3(.75,.85,1.)*.75+vec3(1.9,1.6,1.2)*s);if(abs(n.y)<.5){float u=abs(n.x)>.5?vP.z:vP.x,y=vP.y+39.;vec2 f=fract(vec2(u/3.4,y/3.1)),w=fwidth(vec2(u/3.4,y/3.1));float k=smoothstep(.0,w.x+.01,f.x-.18)*smoothstep(.0,w.x+.01,.82-f.x)*smoothstep(.0,w.y+.01,f.y-.28)*smoothstep(.0,w.y+.01,.86-f.y);k=mix(k,.42,clamp(max(w.x,w.y)*1.6-.3,0.,1.));float b=smoothstep(.0,w.y+.01,.1-f.y);c=mix(c,vec3(.16,.22,.27)+.25*s,k*.85);c*=1.-.22*b;}${haze}}`, {}, { side: THREE.DoubleSide })));
    const tg = new THREE.IcosahedronGeometry(1, 2), tp = tg.attributes.position; for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i), f = 1 + .16 * Math.sin(x * 7 + z * 3) * Math.sin(y * 6 + x * 2); tp.setXYZ(i, x * f, y * f, z * f); }
    const n = 900, im = new THREE.InstancedMesh(tg, oMat(`varying vec3 vP,vN;varying float vT;void main(){vN=normalize(position);vT=instanceMatrix[3].x;vec4 p=instanceMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`, `varying vec3 vP,vN;varying float vT;void main(){vec3 d=vP-cameraPosition;float l=length(d);vec3 n=normalize(vN);float h=fract(sin(vT*12.9)*438.5);vec3 a=mix(vec3(.10,.19,.06),vec3(.2,.27,.09),h);vec3 q=floor(vP*2.6);float h2=fract(sin(dot(q,vec3(12.9,78.2,37.7)))*4375.5);a*=mix(1.,.55+.9*h2,exp(-l*.006));vec3 c=a*(vec3(.8,.95,1.)*(.55+.45*n.y)+vec3(2.6,2.2,1.5)*max(dot(n,uS),0.));${haze}}`), n), mt = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const a = rnd() * 6.283, r = 24 + Math.pow(rnd(), 1.4) * 420, s = 2.6 + rnd() * 3; mt.makeScale(s, s * 1.15, s).setPosition(Math.cos(a) * r + 9, EY + s * .9, Math.sin(a) * r + 6); im.setMatrixAt(i, mt); } im.frustumCulled = false; ext.add(im);
  }
  await step(80);

  // ---------- one reflection capture per room ----------
  const reflect = gl.getContext(); G.uTone.value = 0; const cc = [];
  for (const k in env) { const rt = new THREE.WebGLCubeRenderTarget(k === 'living' || k === 'kitchen' || /^t/.test(k) ? 512 : 256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), c = new THREE.CubeCamera(.05, 2000, rt); c.position.set(...env[k].c); cc.push([k, c, rt]); }
  for (const [k, c, rt] of cc) { c.update(gl, scene); env[k].u.value = rt.texture; await step(80 + 18 * cc.findIndex(q => q[0] === k) / cc.length); }
  G.uTone.value = 1; G.uRef.value = 1;

  // ---------- rooms, tour and camera ----------
  const INFO = {
    foyer: ['Foyer', "4'-1\" × 8'-0\"", [130, 1715, 3]], living: ['Living', "11'-0\" × 17'-0\"", [445, 1330, -24]], dining: ['Dining', "13'-7\" × 11'-0\"", [560, 1345, 58]], bl: ['Living balcony', "10'-0\" × 6'-0\"", [425, 655, -45]],
    kitchen: ['Kitchen', "14'-0\" × 8'-0\"", [735, 1555, -118]], bk: ['Kitchen balcony', "14'-8\" × 6'-0\"", [890, 1610, 72]], passage: ['Passage', "9'-4\" × 3'-9\"", [1072, 1045, 90]],
    t3: ['Common toilet', "9'-0\" × 6'-11\"", [1262, 1165, 142]], bed3: ['Bedroom 3', "13'-0\" × 11'-0\"", [1510, 1385, 48]], b3: ['Bedroom 3 balcony', "9'-1\" × 6'-0\"", [1680, 1500, 140]],
    bed2: ['Bedroom 2', "11'-0\" × 15'-0\"", [1330, 865, 38]], t2: ['Bedroom 2 toilet', "6'-0\" × 11'-0\"", [1790, 850, 14]], bed1: ['Bedroom 1', "11'-0\" × 15'-0\"", [848, 850, 40]], t1: ['Bedroom 1 toilet', "6'-0\" × 11'-0\"", [738, 808, -28]], bb: ['Bedroom balcony', "23'-10\" × 6'-0\"", [1040, 250, 68]],
  };
  // [x, z, heading (0 = up the plan, 90 = right), pitch, seconds from the previous point]
  const SEG = [
    { doll: 1, d: 7 },
    { k: [[130, 1725, 0, -3, 0], [130, 1520, 3, -4, 3], [150, 1340, 22, -5, 2.6], [330, 1275, -4, -6, 3], [420, 1190, -22, -7, 2.6], [425, 1000, -26, -8, 2.8], [430, 800, -14, -5, 2.8], [434, 690, -8, -4, 1.8], [400, 600, -28, -7, 2.4], [395, 595, 14, -9, 3]] },
    { k: [[455, 1230, 62, -5, 0], [560, 1335, 58, -6, 3.2], [590, 1345, 100, -5, 2.4], [560, 1385, 178, -7, 2.8], [570, 1490, 212, -8, 2.8], [610, 1555, 236, -8, 2.2], [650, 1572, 118, -7, 3.6], [790, 1574, 92, -5, 2.2], [930, 1595, 84, -7, 2.4], [1090, 1600, 112, -8, 2.8]] },
    { k: [[960, 1045, 92, -4, 0], [1190, 1045, 100, -5, 3], [1262, 1075, 168, -8, 2.2], [1275, 1180, 192, -10, 2.4], [1310, 1290, 128, -8, 2.6], [1400, 1355, 86, -5, 2.4], [1535, 1360, 50, -7, 2.6], [1560, 1330, 34, -8, 2.6], [1610, 1385, 120, -6, 2.8], [1684, 1430, 172, -5, 2], [1700, 1560, 170, -7, 2.4], [1720, 1570, 128, -8, 2]] },
    { k: [[1345, 1030, 2, -4, 0], [1345, 900, 24, -6, 2.6], [1362, 800, 46, -8, 2.8], [1395, 800, 64, -8, 2], [1500, 825, 82, -7, 2.4], [1690, 820, 88, -6, 2.6], [1800, 822, 40, -8, 2.4], [1835, 790, 4, -8, 2.2], [1830, 780, 76, -6, 2.6]] },
    { k: [[851, 1030, 0, -4, 0], [851, 900, 26, -6, 2.6], [885, 800, 48, -8, 2.8], [890, 782, -40, -6, 2.8], [800, 792, -84, -7, 2], [710, 800, -62, -8, 2], [680, 780, -8, -8, 2.4]] },
    { k: [[890, 640, 22, -6, 0], [905, 480, 40, -6, 2.6], [1010, 430, 14, -4, 2.2], [1024, 320, 4, -4, 1.8], [1030, 235, 24, -7, 2.4], [1110, 215, 72, -7, 3], [1230, 205, 60, -5, 2.8], [1330, 200, 30, -3, 2.6]] },
  ];
  let T = 0; for (const s of SEG) { s.t0 = T; if (s.k) { let t = 0; s.t = s.k.map(k => t += k[4]); s.d = t + .6; } T += s.d; }
  const DUR = T;
  const spline = (s, t) => { const K = s.k, t_ = s.t; let i = 0; while (i < K.length - 2 && t > t_[i + 1]) i++; const h = t_[i + 1] - t_[i], u = Math.max(0, Math.min(1, (t - t_[i]) / h)), f = (j, c) => (j <= 0 || j >= K.length - 1) ? 0 : (K[j + 1][c] - K[j - 1][c]) / (t_[j + 1] - t_[j - 1]), g = c => { const a = K[i][c], b = K[i + 1][c], m = f(i, c) * h, n = f(i + 1, c) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * b + (u3 - u2) * n; }; return [g(0), g(1), g(2), g(3)]; };
  const BG = new THREE.Color().setRGB(.15, .133, .114), cam = new THREE.PerspectiveCamera(60, 1, .04, 3000), eye = 1.52, DC = [1010 * S, .4, 900 * S];
  const mouseLook = new FpsMouseLook($('v'), cam, scene);
  let mode = 'tour', time = 0, playing = !film && !matchMedia('(prefers-reduced-motion:reduce)').matches, x = 130, z = 1715, yaw = 3, pit = -4, expo = 1, cur = '', orb = { a: .5, e: .95, r: 1 }, goal = null, dirty = true;
  const roomOf = (x, z) => { const r = F.roomAt(x, z); return r === 'living' ? (x > 540 ? 'dining' : 'living') : r; };
  const label = r => { if (r === cur) return; cur = r; const i = INFO[r]; $('room').children[0].textContent = r === 'doll' ? 'The whole flat' : i ? i[0] : ''; $('room').children[1].textContent = r === 'doll' ? 'Carpet area 1,255 sq. ft., balconies 358 sq. ft.' : i ? i[1] : ''; for (const b of $('chips').children) { const on = b.dataset.r === r; b.classList.toggle('on', on); if (on && !film) $('chips').scrollTo({ left: b.offsetLeft - 80, behavior: 'smooth' }); } };
  const EXP = r => r === 'doll' ? .8 : F.rooms[r]?.out ? .55 : /^t/.test(r) ? .72 : r === 'passage' || r === 'foyer' ? .85 : .8;
  const place = (snap, dt) => {
    const asp = cam.aspect, doll = mode === 'doll' || (mode === 'tour' && segAt(time).s.doll);
    ext.visible = top.visible = !doll; gl.setClearColor(BG);
    if (doll) { mouseLook.resetBody(); const L = mode === 'tour' ? time / 7 : 0, a = mode === 'tour' ? .15 + L * .45 : orb.a, e = mode === 'tour' ? 1.12 - L * .22 : orb.e, r = (mode === 'tour' ? 21 : 20 * orb.r) * Math.max(1, 1.35 / asp); cam.fov = 45; cam.position.set(DC[0] + Math.sin(a) * Math.cos(e) * r, DC[1] + Math.sin(e) * r, DC[2] + Math.cos(a) * Math.cos(e) * r); cam.up.set(0, 1, 0); cam.lookAt(...DC); label('doll'); }
    else { cam.fov = asp > 1 ? 64 : 82; mouseLook.pose(x * S, eye, z * S, yaw, pit); const r = roomOf(x, z); if (INFO[r]) label(r); }
    cam.updateProjectionMatrix(); const te = EXP(doll ? 'doll' : roomOf(x, z)); expo = snap ? te : expo + (te - expo) * Math.min(1, dt * 1.6); G.uExp.value = expo;
    const d = $('dot'); if (d) { d.style.display = doll ? 'none' : ''; d.setAttribute('transform', `translate(${x} ${z}) rotate(${yaw})`); }
  };
  const segAt = t => { let s = SEG[0]; for (const q of SEG) if (t >= q.t0) s = q; return { s, u: t - s.t0 }; };
  const tour = t => { const { s, u } = segAt(t); if (s.k) [x, z, yaw, pit] = spline(s, u); const f = .45, o = Math.max(s === SEG[0] ? 0 : 1 - u / f, s === SEG.at(-1) ? 0 : 1 - (s.d - u) / f, 0); $('fade').style.opacity = o; return s; };
  const size = () => { const w = innerWidth, h = innerHeight; gl.setPixelRatio(film ? 1 : Math.min(devicePixelRatio, w < 700 ? 1.75 : 1.5)); gl.setSize(w, h, false); cam.aspect = w / h; dirty = true; }; addEventListener('resize', size); size();

  // plan
  const NSV = 'M0-88 L56 56 L0 26 L-56 56Z'; $('map').innerHTML = `<svg viewBox="20 20 1995 1760" role="img" aria-label="Floor plan showing where you are">${Object.entries(F.rooms).map(([k, r]) => r.r.map(q => `<rect data-r="${k}" x="${q[0]}" y="${q[1]}" width="${q[2] - q[0]}" height="${q[3] - q[1]}" fill="${r.out ? '#5a5347' : '#8d8372'}"/>`).join('')).join('')}${F.solids.filter(s => s[4] === 0 && s[5] > 2.5).map(s => `<rect x="${s[0]}" y="${s[1]}" width="${s[2] - s[0]}" height="${s[3] - s[1]}" fill="#f6f1e7"/>`).join('')}<path id="dot" d="${NSV}" fill="#e2572b" stroke="#fff" stroke-width="14"/></svg>`;
  $('chips').innerHTML = Object.entries(INFO).map(([k, i]) => `<button data-r="${k}">${i[0]}</button>`).join('');
  const ui = () => { if (mode !== 'walk') mouseLook.unlock(); $('play').textContent = mode === 'tour' && playing ? 'Pause tour' : mode === 'tour' && time > .1 && time < DUR ? 'Resume tour' : 'Play tour'; $('walk').setAttribute('aria-pressed', mode === 'walk'); $('doll').setAttribute('aria-pressed', mode === 'doll'); $('joy').hidden = !(mode === 'walk' && matchMedia('(pointer:coarse)').matches); dirty = true; };
  const free = () => { mode = 'walk'; playing = false; goal = null; $('fade').style.opacity = 0; ui(); };
  const go = r => { const i = INFO[r]; if (!i) return; [x, z, yaw] = i[2]; pit = -6; free(); };
  $('play').onclick = () => { if (mode !== 'tour') { mode = 'tour'; playing = true; if (time >= DUR) time = 0; } else { if (time >= DUR) time = 0; playing = !playing; } ui(); };
  $('walk').onclick = event => {
    if (event?.isTrusted && matchMedia('(any-pointer:fine)').matches) mouseLook.lock(); if (mode === 'doll' || (mode === 'tour' && segAt(time).s.doll)) go('foyer'); else free(); };
  $('doll').onclick = () => { if (mode === 'doll') return go('living'); mode = 'doll'; playing = false; $('fade').style.opacity = 0; ui(); };
  $('chips').onclick = e => e.target.dataset.r && go(e.target.dataset.r);
  $('map').onclick = e => { const r = e.target.dataset?.r; if (r) { const m = e.currentTarget.querySelector('svg'), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.getScreenCTM().inverse()); go(r === 'living' && p.x > 560 ? 'dining' : r); } };
  // walking
  const rects = [...F.solids.filter(s => s[4] < 1).map(s => s.slice(0, 4)), ...F.blocks, [0, 400, 57, 1800], [20, 380, 503, 459], [450, 445, 503, 608], [770, 40, 1737, 84], [760, 68, 790, 310], [1717, 68, 1760, 310], [843, 1668, 1440, 1720], [1419, 1500, 1450, 1690], [1600, 1510, 1640, 1690], [1620, 1668, 2002, 1720], [57, 1735, 220, 1770], [76, 688, 342, 702], [824, 310, 952, 324], [1096, 310, 1224, 324], [1284, 310, 1412, 324], [1555, 310, 1683, 324], [1742, 1427, 1950, 1441], [1182, 1235, 1192, 1409], [640, 612, 779, 622], [1728, 620, 1865, 630]];
  const hitR = (X, Z, r) => rects.some(q => X > q[0] - r && X < q[2] + r && Z > q[1] - r && Z < q[3] + r);
  const move = (dx, dz) => { const r = 20; let ok = false; if (hitR(x, z, r)) { x += dx; z += dz; return true; } if (!hitR(x + dx, z, r)) { x += dx; ok = Math.abs(dx) > .01; } if (!hitR(x, z + dz, r)) { z += dz; ok = ok || Math.abs(dz) > .01; } return ok; };
  const keys = {}, joy = { x: 0, y: 0 };
  addEventListener('keydown', e => { if (/^(Arrow|Key[WASDQE])/.test(e.code) && !e.metaKey && !e.ctrlKey) { keys[e.code] = 1; if (mode !== 'walk') $('walk').onclick(); e.preventDefault(); } if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { $('play').click(); e.preventDefault(); } }); addEventListener('keyup', e => delete keys[e.code]); addEventListener('blur', () => { for (const k in keys) delete keys[k]; });
  const defaultNote = $('note').textContent;
  document.addEventListener('pointerlockchange', () => {
    $('note').textContent = mouseLook.locked ? 'Move the mouse to look around · Esc releases the cursor' : defaultNote;
  });
  const ptr = new Map(); let moved = 0, pinch = 0; const c = $('v');
  c.onpointerdown = e => { if (mouseLook.locked) return; c.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; pinch = 0; };
  // Ignore the first sample after crossing a toolbar or entering the canvas.
  let mousePosition = null;
  c.addEventListener('pointerleave', () => { mousePosition = null; });
  c.onpointermove = e => {
    if (mouseLook.locked) return;
    const p = ptr.get(e.pointerId);
    if (e.pointerType === 'mouse') {
      const previous = mousePosition;
      mousePosition = [e.clientX, e.clientY];
      if (!p && previous && mode !== 'tour' && (mode !== 'walk' || !mouseLook.released)) {
        const dx = e.clientX - previous[0], dy = e.clientY - previous[1];
        if (mode === 'walk') {
          const sensitivity = cam.fov / innerHeight * 1.15;
          yaw += dx * sensitivity;
          pit = Math.max(-70, Math.min(70, pit - dy * sensitivity));
        } else if (mode === 'doll') {
          orb.a -= dx * .006;
          orb.e = Math.max(.3, Math.min(1.5, orb.e + dy * .005));
        }
        dirty = true;
      }
    }
    if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (moved < 6) return; if (mode === 'tour') { if (segAt(time).s.doll) { mode = 'doll'; playing = false; ui(); } else free(); } if (mode === 'doll') { if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) orb.r = Math.max(.35, Math.min(1.6, orb.r * pinch / d)); pinch = d; } else { orb.a -= dx * .006; orb.e = Math.max(.3, Math.min(1.5, orb.e + dy * .005)); } } else { const k = cam.fov / innerHeight * 1.15; yaw -= dx * k; pit = Math.max(-70, Math.min(70, pit + dy * k)); goal = null; } dirty = true; };
  c.onpointerup = c.onpointercancel = e => { if (mouseLook.locked) return; ptr.delete(e.pointerId); if (moved < 6 && e.type === 'pointerup' && mode === 'walk') { const v = new THREE.Vector3(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2, .5).unproject(cam).sub(cam.getWorldPosition(new THREE.Vector3())); if (v.y < -.02) { const t = Math.min(eye / -v.y, 7 / Math.hypot(v.x, v.z)); goal = [x + v.x * t / S, z + v.z * t / S]; } } };
  c.addEventListener('wheel', e => { if (mode === 'doll') { orb.r = Math.max(.35, Math.min(1.6, orb.r * (1 + e.deltaY * .001))); dirty = true; } e.preventDefault(); }, { passive: false });
  const J = $('joy'), jm = e => { const b = J.getBoundingClientRect(); let a = (e.clientX - b.x - 56) / 44, q = (e.clientY - b.y - 56) / 44; const l = Math.max(1, Math.hypot(a, q)); joy.x = a / l; joy.y = q / l; J.firstChild.style.transform = `translate(${joy.x * 34}px,${joy.y * 34}px)`; };
  J.onpointerdown = e => { J.setPointerCapture(e.pointerId); joy.on = 1; jm(e); }; J.onpointermove = e => joy.on && jm(e); J.onpointerup = J.onpointercancel = () => { joy.on = joy.x = joy.y = 0; J.firstChild.style.transform = ''; };

  const draw = () => gl.render(scene, cam);
  let last = 0; const loop = now => {
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let act = dirty;
    const look = mouseLook.readFrame(yaw, pit);
    if (look && mode === 'walk') { [yaw, pit] = look; goal = null; act = true; }
    if (mode === 'tour' && playing) { time += dt; if (time >= DUR) { time = DUR; free(); } else tour(time); act = true; $('prog').firstChild.style.width = time / DUR * 100 + '%'; }
    if (mode === 'walk') { let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y, s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), t = (keys.ArrowRight || keys.KeyE ? 1 : 0) - (keys.ArrowLeft || keys.KeyQ ? 1 : 0) + joy.x * .8; if (t) { yaw += t * dt * 80; act = true; } if (f || s) { goal = null; const a = yaw * Math.PI / 180, v = 1.7 * dt / S; move((Math.sin(a) * f + Math.cos(a) * s) * v, (-Math.cos(a) * f + Math.sin(a) * s) * v); act = true; } if (goal) { const a = goal[0] - x, b = goal[1] - z, l = Math.hypot(a, b), v = Math.min(l, 1.9 * dt / S); if (l < 3 || !move(a / l * v, b / l * v)) goal = null; act = true; } }
    if (act || Math.abs(expo - EXP(mode === 'doll' ? 'doll' : roomOf(x, z))) > .005) { dirty = false; place(false, dt); draw(); }
    requestAnimationFrame(loop);
  };
  if (mode === 'tour') tour(0); place(true, 0); draw(); $('load').hidden = true; ui();
  if (film) window.FILM = { DUR, at(t, dt) { mode = 'tour'; time = t; tour(t); place(!dt, dt || 0); draw(); }, view(r) { [x, z, yaw] = INFO[r][2]; pit = -6; mode = 'walk'; $('fade').style.opacity = 0; place(true, 0); draw(); } }; else requestAnimationFrame(loop);
})();
