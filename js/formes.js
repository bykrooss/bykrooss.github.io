/* Les formes 3D : chaque forme est une liste de points d'encre
   (position 3, normale 3, couleur 3 + taille 1) = 10 nombres par point.
   couleur r < 0 : le point prend la couleur de l'encre du moment. */
import * as THREE from "./three.module.min.js";
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const rnd = Math.random;

/* répartit n points sur des surfaces (triangles) et des traits */
export function sample(parts, n) {
  const out = new Float32Array(n * 10), tris = [], cum = [];
  let sum = 0;
  const a = V(), b = V(), c = V(), e = V(), f = V();
  for (const P of parts) {
    if (P.line) {
      for (let i = 0; i < P.line.length - 1; i++) {
        const l = P.line[i].distanceTo(P.line[i + 1]);
        sum += l * (P.w ?? 1) * .05; cum.push(sum); tris.push([P, i]);
      }
      continue;
    }
    let g = P.geo.index ? P.geo.toNonIndexed() : P.geo;
    if (P.m) { g = g.clone(); g.applyMatrix4(P.m); }
    P.g = g; const p = g.attributes.position;
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
      sum += e.subVectors(b, a).cross(f.subVectors(c, a)).length() * .5 * (P.w ?? 1); cum.push(sum); tris.push([P, i]);
    }
  }
  const pick = r => { let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = lo + hi >> 1; cum[m] < r ? lo = m + 1 : hi = m; } return tris[lo]; };
  for (let k = 0; k < n; k++) {
    let x, y, z, nx, ny, nz, t = 0, col = null, P, ok = 0;
    for (let tr = 0; tr < 60; tr++) {
      let i; [P, i] = pick(rnd() * sum);
      if (P.line) {
        const A = P.line[i], B = P.line[i + 1], u = rnd(), j = .012;
        x = A.x + (B.x - A.x) * u + (rnd() - .5) * j; y = A.y + (B.y - A.y) * u + (rnd() - .5) * j; z = A.z + (B.z - A.z) * u + (rnd() - .5) * j;
        nx = 9; ny = nz = 0; t = P.t ?? 1; col = null; ok = 1; break;
      }
      let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v;
      const p = P.g.attributes.position.array, q = P.g.attributes.normal.array, h = P.g.attributes.uv?.array, o = i * 3;
      const L = (s, d) => s[o + d] * w + s[o + 3 + d] * u + s[o + 6 + d] * v;
      x = L(p, 0); y = L(p, 1); z = L(p, 2); nx = L(q, 0); ny = L(q, 1); nz = L(q, 2);
      const U = h ? h[i * 2] * w + h[i * 2 + 2] * u + h[i * 2 + 4] * v : 0, W = h ? h[i * 2 + 1] * w + h[i * 2 + 3] * u + h[i * 2 + 5] * v : 0;
      const r = P.tone(x, y, z, nx, ny, nz, U, W);
      if (Array.isArray(r)) { col = r; t = r[3] ?? 1; } else { col = null; t = r; }
      if (P.both) { nx = 9; ny = nz = 0; }
      if (rnd() < t) { ok = 1; break; }
    }
    const o = k * 10; out[o] = x; out[o + 1] = y; out[o + 2] = z; out[o + 3] = nx; out[o + 4] = ny; out[o + 5] = nz;
    if (col) { out[o + 6] = col[0]; out[o + 7] = col[1]; out[o + 8] = col[2]; } else out[o + 6] = -1;
    out[o + 9] = ok ? (.0048 + .0062 * Math.min(1, t)) : 0;
  }
  const occ = parts.filter(P => P.occ).map(P => P.g.attributes.position.array); /* surfaces pleines : elles cachent les points situés derrière */
  if (occ.length) { const L = new Float32Array(occ.reduce((k, o) => k + o.length, 0)); let k = 0; for (const o of occ) { L.set(o, k); k += o.length; } out.occ = new THREE.BufferGeometry(); out.occ.setAttribute("position", new THREE.BufferAttribute(L, 3)); }
  return out;
}

/* toile 2D dont on lit la noirceur ou la couleur */
function canvas(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true }); draw(x, w, h);
  const d = x.getImageData(0, 0, w, h).data;
  const at = (u, v) => (Math.min(h - 1, Math.max(0, (1 - v) * h | 0)) * w + Math.min(w - 1, Math.max(0, u * w | 0))) * 4;
  return { dark: (u, v) => { const i = at(u, v); return 1 - d[i] / 255; }, rgb: (u, v) => { const i = at(u, v); return [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255]; } };
}
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

const ribbon = (f, nu = 44, nv = 6) => { const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = f(p.getX(i) + .5, p.getY(i) + .5); p.setXYZ(i, ...q); } g.computeVertexNormals(); return g; };
const border = (f, k = 24) => { const l = []; for (let i = 0; i <= k; i++) l.push(V(...f(i / k, 0))); for (let i = 1; i <= k; i++) l.push(V(...f(1, i / k))); for (let i = 1; i <= k; i++) l.push(V(...f(1 - i / k, 1))); for (let i = 1; i <= k; i++) l.push(V(...f(0, 1 - i / k))); return l; };
const M = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1));

/* lumière de manga : aplats noirs, trame, reflets blancs */
const LX = -.45, LY = .62, LZ = .64, lit = (a, b, c) => a * LX + b * LY + c * LZ;
const RED = [.82, .07, .1, 1];

/* une lame seule, réutilisée sur l'accueil et dans le chapitre du savoir-faire */
function lame() {
  const parts = [], bend = x => .055 * x * x, X0 = -1.5, X1 = 3.3, w = .3;
  const top = x => bend(x) + w * .5, bot = x => bend(x) - w * .5 + (x > 2.95 ? Math.pow((x - 2.95) / .35, 1.6) * w : 0);
  const face = z => ribbon((u, v) => { const x = X0 + (X1 - X0) * (z > 0 ? u : 1 - u), a = bot(x), b = top(x); return [x, a + (b - a) * v, z * (v > .55 ? 1 : v / .55)]; }, 90, 9);
  const wave = x => .3 + .1 * Math.sin(x * 9) + .05 * Math.sin(x * 23 + 1);
  for (const z of [.05, -.05]) parts.push({ geo: face(z), both: 1, occ: 1, w: 1.5, tone: (x, y, zz, a, b, c, u, v) => v > .9 ? 1 : v > .62 ? .75 : v > .56 ? 0 : v > wave(x) ? .34 : v > wave(x) - .05 ? .8 : .015 });
  const e = k => Array.from({ length: 61 }, (_, i) => { const x = X0 + (X1 - X0) * i / 60; return V(x, k(x), 0); });
  parts.push({ line: e(top), w: 2.6 }, { line: e(bot), w: 2.6 });
  const g0 = M(X0, bend(X0), 0, 0, 0, PI / 2 - .16), ax = (geo, x, y) => ({ geo, m: M(x, y, 0, 0, 0, PI / 2 - .17) });
  parts.push({ occ: 1, geo: new THREE.CylinderGeometry(.42, .42, .08, 40), m: g0, w: 1.5, tone: (x, y, z, a, b) => { const r = Math.hypot(y - bend(X0), z); return r > .36 ? 1 : (Math.sin(Math.atan2(y - bend(X0), z) * 6) > 0 ? .9 : .2); } });
  const hl = 1.55, dir = V(-Math.cos(.17), Math.sin(.17), 0);
  parts.push({ occ: 1, ...ax(new THREE.CylinderGeometry(.14, .155, hl, 26, 30), X0 + dir.x * hl / 2, bend(X0) + dir.y * hl / 2), w: 1.6, tone: (x, y, z, a, b, c, u, v) => { const p = v * 9, q = u * 4; const d = Math.abs(((p + q) % 1) - .5), k = Math.abs(((p - q + 9) % 1) - .5); return Math.min(d, k) < .13 ? .02 : 1; } });
  parts.push({ ...ax(new THREE.CylinderGeometry(.165, .165, .1, 26), X0 + dir.x * hl, bend(X0) + dir.y * hl), tone: () => 1 });
  return parts;
}

/* KROOSS en lettres 3D, une lame et un soleil derrière. deux = true : nom sur deux lignes (téléphone) */
export function titre(n, deux) {
  const cw = deux ? 330 : 520, ch = deux ? 330 : 200, L = deux ? 3.9 : 6.5, u = L / cw, Z = .26;
  const c = document.createElement("canvas"); c.width = cw; c.height = ch; const lent = c.getContext("2d", { willReadFrequently: true });
  const write = (x, t, y, W) => { x.textAlign = "center"; x.font = "100px Pinceau"; const m = x.measureText(t), k = W / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight); x.font = 100 * k + "px Pinceau"; const q = x.measureText(t); x.fillText(t, cw / 2 + (q.actualBoundingBoxLeft - q.actualBoundingBoxRight) / 2, y + (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2); };
  const nom = x => { if (deux) { write(x, "Kro", ch * .27, cw * .96); write(x, "oss", ch * .76, cw * .92); } else write(x, "Krooss", ch / 2, cw * .985); };
  const x = lent; nom(x);
  /* même dessin en haute définition, pour des lettres bien noires au repos */
  const hd = document.createElement("canvas"); hd.width = cw * 4; hd.height = ch * 4; { const y = hd.getContext("2d"); y.scale(4, 4); y.fillStyle = "#fff"; nom(y); }
  const d = x.getImageData(0, 0, cw, ch).data, on = (i, j) => i >= 0 && j >= 0 && i < cw && j < ch && d[(j * cw + i) * 4 + 3] > 120;
  const face = [], fn = [], side = [], sn = [], X = i => (i - cw / 2) * u, Y = j => (ch / 2 - j) * u;
  const quad = (P, N, a, b, c, d, nn) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let k = 0; k < 6; k++) N.push(...nn); };
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { if (!on(i, j)) continue; const a = X(i), b = X(i + 1), t = Y(j), v = Y(j + 1);
    quad(face, fn, [a, v, Z], [b, v, Z], [b, t, Z], [a, t, Z], [0, 0, 1]);
    if (!on(i - 1, j)) quad(side, sn, [a, v, -Z], [a, v, Z], [a, t, Z], [a, t, -Z], [-1, 0, 0]);
    if (!on(i + 1, j)) quad(side, sn, [b, v, Z], [b, v, -Z], [b, t, -Z], [b, t, Z], [1, 0, 0]);
    if (!on(i, j - 1)) quad(side, sn, [a, t, Z], [b, t, Z], [b, t, -Z], [a, t, -Z], [0, 1, 0]);
    if (!on(i, j + 1)) quad(side, sn, [a, v, -Z], [b, v, -Z], [b, v, Z], [a, v, Z], [0, -1, 0]); }
  const G = (P, N) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(N), 3)); return g; };
  const R = deux ? 2.15 : 2.35, wob = a => R - .1 + .05 * Math.sin(a * 5) + .035 * Math.sin(a * 13 + 2);
  const main = sample([
    { geo: G(face, fn), occ: 1, w: 2.6, tone: () => 1 },
    { geo: G(side, sn), occ: 1, w: 1.5, tone: (x, y, z, a, b) => z > Z - .03 ? 1 : (a < -.5 || b > .5 ? .1 : .5) * (Math.sin((x + y) * 70) > 0 ? 1.5 : .5) },
    { geo: new THREE.CircleGeometry(R, 90).translate(0, 0, -1.7), both: 1, w: .8, tone: (x, y) => { const r = Math.hypot(x, y), a = Math.atan2(y, x), st = Math.sin(r * 30 + a * 2) * Math.sin(r * 9 + 1); return r > wob(a) || (st > .66 && Math.sin(a - .6) > .1) ? 0 : RED; } }
  ], Math.floor(n * .82));
  /* la lame, posée en diagonale entre les lettres et le soleil */
  const kat = sample(lame(), n - Math.floor(n * .82)), k = deux ? .98 : 1.36, m = new THREE.Matrix4().makeRotationZ(deux ? .62 : .36).setPosition(deux ? -.62 : -1.0, deux ? -.75 : -.62, -.95).multiply(new THREE.Matrix4().makeScale(k, k, k)), p = V();
  for (let i = 0; i < kat.length; i += 10) { p.set(kat[i], kat[i + 1], kat[i + 2]).applyMatrix4(m); kat[i] = p.x; kat[i + 1] = p.y; kat[i + 2] = p.z; p.set(kat[i + 3], kat[i + 4], kat[i + 5]); if (p.x < 5) { p.transformDirection(m); kat[i + 3] = p.x; kat[i + 4] = p.y; kat[i + 5] = p.z; } kat[i + 9] *= 1.15; }
  /* mélange : alléger le nuage n'efface aucune partie */
  const all = new Float32Array(n * 10), ord = Uint32Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0, t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
  for (let i = 0; i < n; i++) { const o = ord[i] * 10, q = i * 10; if (q < main.length) all.set(main.subarray(q, q + 10), o); else all.set(kat.subarray(q - main.length, q - main.length + 10), o); }
  const A = main.occ.attributes.position.array, B = kat.occ.applyMatrix4(m).attributes.position.array, O = new Float32Array(A.length + B.length); O.set(A); O.set(B, A.length);
  all.occ = new THREE.BufferGeometry(); all.occ.setAttribute("position", new THREE.BufferAttribute(O, 3)); all.nom = { toile: hd, l: L, h: ch * u, z: Z + .012 };
  if (deux) for (let i = 9; i < all.length; i += 10) all[i] *= 1.45;
  return all;
}

/* katana qui tranche une pellicule ; les images du film sont tes vidéos, en couleur */
export function katana(n, imgs) {
  const parts = lame();
  /* la pellicule */
  const film = canvas(2100, 340, (x, W, H) => { x.fillStyle = "#070707"; x.fillRect(0, 0, W, H); Array.from({ length: 7 }, (_, i) => imgs[i % imgs.length]).forEach((m, i) => { const s = Math.min(m.width / 280, m.height / 220); x.drawImage(m, (m.width - 280 * s) / 2, (m.height - 220 * s) / 2, 280 * s, 220 * s, i * 300 + 10, 60, 280, 220); }); });
  const strip = (dy, u0, u1, k) => {
    const f = (u, v) => { const s = u0 + (u1 - u0) * u, y = (s - .5) * 6.2, a = .5 + (k < 0 ? -1 : 1) * .28; const curl = .34 * Math.sin(s * 9) + .25 * k * Math.pow(Math.abs(y) * .5, 2); return [1.05 + (v - .5) * .95 * Math.cos(a) - y * .3, y + dy, curl + (v - .5) * .95 * Math.sin(a) * .5]; };
    parts.push({ geo: ribbon(f, 80, 4), both: 1, occ: 1, w: 1.25, tone: (x, y, z, a, b, c, u, v) => { const s = u0 + (u1 - u0) * u, edge = Math.min(v, 1 - v); if (edge > .045 && edge < .125 && (s * 42) % 1 < .5) return 0; const q = film.rgb(s, v); return [q[0], q[1], q[2], 1]; } });
  };
  strip(-.32, 0, .485, -1); strip(.32, .515, 1, 1);
  return sample(parts, n);
}

/* jardin zen : sable ratissé en cercles autour du carrousel, et trois rochers */
export function jardin(n) {
  const parts = [];
  for (let k = 0; k < 19; k++) { const r = .5 + k * .165, l = []; for (let i = 0; i <= 140; i++) { const a = i / 140 * 2 * PI; l.push(V(Math.cos(a) * r, -.8 + .012 * Math.sin(a * 9 + k), Math.sin(a) * r)); } parts.push({ line: l, w: k % 3 ? .8 : 1.5 }); }
  [[0, -.62, 0, .42], [.42, -.7, .22, .24], [-.36, -.72, .26, .2]].forEach(([x, y, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 2); g.scale(1, .95, .9); g.translate(x, y, z); parts.push({ geo: g, occ: 1, w: 1.6, tone: (a, b, c, p, q, t) => lit(p, q, t) > .55 ? 1 : lit(p, q, t) > .1 ? .3 : .05 }); });
  const s = sample(parts, n); for (let i = 9; i < s.length; i += 10) s[i] *= .62; return s;
}

/* éclats d'encre sur les bords, derrière la galerie */
export function eclats(n) {
  const parts = [];
  for (let i = 0; i < 70; i++) { const a = -3.1 + rnd() * 4.6, r = 4.1 + rnd() * 1.2, l = 1 + rnd() * 3, q = .02 + rnd() * .05, z = -1 + rnd(); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([Math.cos(a) * r, Math.sin(a) * r * .62, z, Math.cos(a - q) * (r + l), Math.sin(a - q) * (r + l) * .62, z, Math.cos(a + q) * (r + l), Math.sin(a + q) * (r + l) * .62, z]), 3)); g.computeVertexNormals(); parts.push({ geo: g, both: 1, tone: () => 1 }); }
  return sample(parts, n);
}

/* torii sous la lune */
export function torii(n) {
  const parts = [], red = (x, y, z, a, b, c) => { const l = lit(a, b, c); return l > .5 ? [1, .3, .2, 1] : l > .05 ? [.86, .13, .1, 1] : [.45, .04, .06, .9]; }, add = (geo, tone, o) => parts.push({ geo, tone, occ: 1, ...o });
  for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(.115, .145, 2.9, 24).rotateZ(s * .045).translate(s * 1.08, -.1, 0), red, { w: 3.4 }); add(new THREE.CylinderGeometry(.19, .21, .24, 24).translate(s * 1.145, -1.47, 0), (x, y, z, a, b, c) => lit(a, b, c) > .2 ? .5 : .12, { w: 1.4 }); }
  add(new THREE.BoxGeometry(2.75, .17, .14).translate(0, .78, 0), red, { w: 3.4 });
  add(new THREE.BoxGeometry(.24, .34, .1).translate(0, 1.02, 0), (x, y) => Math.abs(x) > .085 || Math.abs(y - 1.02) > .13 ? 1 : 0, { w: 2 });
  const beam = (w, y0, h, d, up, col) => { const g = new THREE.BoxGeometry(w, h, d, 50, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = Math.pow(Math.abs(x) / (w / 2), 2.6); p.setY(i, p.getY(i) + y0 + up * k); } g.computeVertexNormals(); add(g, col, { w: 3 }); };
  beam(3.15, 1.28, .15, .2, .13, red); beam(3.5, 1.42, .13, .3, .2, (x, y, z, a, b, c) => b > .5 ? 1 : .75);
  /* corde sacrée et papiers pliés */
  const rope = Array.from({ length: 41 }, (_, i) => { const u = i / 40 * 2 - 1; return V(u * 1.0, .42 + .2 * u * u, .16); });
  for (let k = 0; k < 6; k++) parts.push({ line: rope.map((p, i) => V(p.x, p.y + .045 * Math.sin(i * .9 + k), p.z + .045 * Math.cos(i * .9 + k))), w: 1.5 });
  for (const u of [-.55, 0, .55]) { const y = .36 + .2 * u * u; [[0, 0], [.07, -.13], [-.01, -.26], [.06, -.39]].forEach(([dx, dy]) => parts.push({ geo: new THREE.PlaneGeometry(.12, .14).translate(u + dx, y + dy - .06, .18), both: 1, w: 2.2, tone: () => 1 })); }
  /* marches */
  for (let i = 0; i < 3; i++) { const w = 1.9 + i * .3, y = -1.62 - i * .1, z = .5 + i * .36; add(new THREE.BoxGeometry(w, .1, .36).translate(0, y, z), (x, yy, zz, a, b, c) => b > .5 ? .16 : c > .5 ? .02 : .1, { w: 1 }); parts.push({ line: [V(-w / 2, y + .05, z + .18), V(w / 2, y + .05, z + .18)], w: 2 }); }
  /* lune, puis brume au pinceau */
  parts.push({ geo: new THREE.CircleGeometry(1.75, 80).translate(.35, .75, -2.2), both: 1, w: 1, tone: (x, y) => { const r = Math.hypot(x - .35, y - .75), m = Math.sin(x * 3.1 + 1) * Math.sin(y * 2.7 + x) + Math.sin(x * 6 + y * 5) * .4; return r > 1.72 ? 0 : m > .45 ? .22 : .95; } });
  for (let i = 0; i < 16; i++) { const y = -1.5 + rnd() * .55, x = (rnd() - .5) * 4.4, l = .6 + rnd() * 1.6, z = -1.4 + rnd() * 1.1; parts.push({ line: Array.from({ length: 9 }, (_, k) => V(x + k / 8 * l, y + .03 * Math.sin(k + i), z)), w: 1 }); }
  return sample(parts, n);
}

/* une image en points de trame, avec du relief selon la lumière ; boîte de largeur 1 */
/* une ou plusieurs images côte à côte, chacune à sa place dans le chapitre */
export function images(n, list) {
  const m = list.length, k = Math.floor(n / m), out = new Float32Array(n * 10);
  list.forEach(([img, s], j) => { const a = image(k, img); for (let i = 0; i < k; i++) { const p = i * 10, o = (i * m + j) * 10; out.set(a.subarray(p, p + 10), o); out[o] = a[p] * s.w + s.x; out[o + 1] = a[p + 1] * s.w + s.y; out[o + 2] = a[p + 2] * s.w + s.z; out[o + 9] = a[p + 9] * s.w; } });
  return out;
}

let perm = null; /* ordre mélangé : on peut alléger le nuage sans couper l'image */
function image(n, img) {
  if (perm?.length !== n) { perm = Uint32Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0, t = perm[i]; perm[i] = perm[j]; perm[j] = t; } }
  const as = img.width / img.height, nx = Math.floor(Math.sqrt(n * as)), ny = Math.floor(n / nx);
  const c = document.createElement("canvas"); c.width = nx; c.height = ny; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, nx, ny);
  const d = x.getImageData(0, 0, nx, ny).data, out = new Float32Array(n * 10), st = 1 / nx;
  for (let k = 0; k < n; k++) { const q = perm[k] < nx * ny ? perm[k] : rnd() * nx * ny | 0, i = q % nx, j = q / nx | 0, p = q * 4, l = (d[p] * .3 + d[p + 1] * .59 + d[p + 2] * .11) / 255, o = k * 10;
    out[o] = (i + .5) / nx - .5; out[o + 1] = (.5 - (j + .5) / ny) / as; out[o + 2] = l * .16; out[o + 3] = 9;
    out[o + 6] = d[p] / 255; out[o + 7] = d[p + 1] / 255; out[o + 8] = d[p + 2] / 255; out[o + 9] = st * (.42 + .75 * Math.sqrt(l)); }
  return out;
}
