import * as THREE from "./three.module.min.js";
import { CREATIONS, LOGICIELS } from "./contenu.js";
import * as F from "./formes.js";

const $ = s => document.querySelector(s), root = document.documentElement, body = document.body;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
root.classList.add("js");

/* ---------- chapitres des créations ---------- */
const host = $("#videos"), NC = CREATIONS.length, CH = []; /* CH : les créations de chaque chapitre */
CREATIONS.forEach((w, i) => { const c = w.groupe && CH.find(c => CREATIONS[c[0]].groupe === w.groupe); c ? c.push(i) : CH.push([i]); });
CH.forEach(c => {
  const w = CREATIONS[c[0]], s = document.createElement("section"); s.className = "ch work"; s.style.setProperty("--c", w.couleur);
  const d = document.createElement("div"), add = (t, x, o = {}, to = d) => { const e = Object.assign(document.createElement(t), { textContent: x }, o); to.append(e); return e; };
  const o = add("span", w.son, { className: "sfx", lang: "ja" }); o.setAttribute("aria-hidden", "true");
  add("span", w.sens, { className: "sens" }).setAttribute("aria-hidden", "true");
  if (c.length === 1) { add("h2", w.titre); add("p", w.detail); add("button", "Lire la vidéo", { className: "go", type: "button", onclick: () => play(c[0]) }).setAttribute("aria-label", "Lire la vidéo " + w.titre); }
  else { add("h2", w.groupe); const l = add("ul", "", { className: "duo" }); c.forEach(i => { const li = add("li", "", {}, l), v = CREATIONS[i]; add("h3", v.titre, {}, li); add("p", v.detail, {}, li); add("button", "Lire", { className: "go", type: "button", onclick: () => play(i) }, li).setAttribute("aria-label", "Lire la vidéo " + v.titre); }); }
  s.append(d); host.append(s);
});
const chapters = [...document.querySelectorAll(".ch")], NW = CH.length;
/* 0 = papier blanc, 1 = nuit */
const night = [0, ...CH.map(() => 1), 1, 0, 0, 1];
const C = NW + 1, G = NW + 2, K = NW + 3; /* carrousel, galerie, katana */

/* ---------- galerie : une planche de manga recomposée à chaque filtre ---------- */
const grid = $("#grid"), filt = $("#filt");
/* les aperçus ne tournent que lorsqu'ils sont à l'écran */
const seen = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => on ? v.play().catch(() => {}) : v.pause()));
function gallery(genre) {
  seen.disconnect();
  const list = CREATIONS.map((w, i) => [w, i]).filter(([w]) => !genre || w.genre === genre), rows = [], sizes = [2, 3];
  for (let i = 0, r = 0; i < list.length; r++) { let n = sizes[r % 2]; if (list.length - i - n === 1) n = n === 2 ? 3 : 2; rows.push(list.slice(i, i += n)); }
  grid.replaceChildren(...rows.map((row, r) => {
    const R = document.createElement("div"); R.className = "row";
    row.forEach(([w, i], c) => {
      const b = document.createElement("button"), s = 46, lean = (r + c) % 2 ? 1 : -1, prev = (r + c - 1) % 2 ? 1 : -1; b.type = "button"; b.className = "case"; b.onclick = () => play(i); b.setAttribute("aria-label", "Lire la vidéo " + w.titre);
      const L = c > 0, Q = c < row.length - 1;
      b.style.cssText = `--f:${row.length === 2 ? (c === r % 4 / 2 ? 1.5 : 1) : 1};--l:${L ? s - 12 : 0}px;--p:polygon(${L ? (prev > 0 ? s : 0) : 0}px 0,${Q ? `calc(100% - ${lean > 0 ? 0 : s}px)` : "100%"} 0,${Q ? `calc(100% - ${lean > 0 ? s : 0}px)` : "100%"} 100%,${L ? (prev > 0 ? 0 : s) : 0}px 100%)`;
      const box = document.createElement("i"), cap = document.createElement("b"); if (w.boucle && !calm) { const v = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, preload: "none", poster: w.image, src: w.boucle }); box.append(v); seen.observe(v); } else box.append(Object.assign(new Image(), { src: w.image, alt: "", loading: "lazy" })); cap.append(w.titre, Object.assign(document.createElement("small"), { textContent: w.detail })); b.append(box, cap); R.append(b);
    });
    return R;
  }));
  filt.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.g === genre));
}
["", ...new Set(CREATIONS.map(w => w.genre))].forEach(g => { const b = Object.assign(document.createElement("button"), { type: "button", textContent: g || "Tout", onclick: () => gallery(g) }); b.dataset.g = g; filt.append(b); });
gallery("");

/* ---------- carrousel ---------- */
const step = Math.PI * 2 / NC, car = { off: 0, rot: 0, h: 0, drag: 0, front: -1 };
const showFront = i => { if (i === car.front) return; car.front = i; $("#ct").textContent = CREATIONS[i].titre; $("#cd").textContent = CREATIONS[i].detail; }; showFront(0);
$("#cp").onclick = () => car.off += step; $("#cn").onclick = () => car.off -= step; $("#cl").onclick = () => play(car.front);

/* ---------- logiciels : plaques suspendues qui défilent ---------- */
const TRAITS = {
  montage: "M4 12h17v10H4zM25 12h19v10H25zM4 27h9v10H4zM17 27h27v10H17zM23 5v38M19 5h8",
  courbe: "M4 38h10C28 38 20 10 34 10h10M10 34h8v8h-8zM30 6h8v8h-8z",
  telephone: "M14 4h20v40H14zM21 18l9 6-9 6zM21 39h6",
  camera: "M4 16h26v20H4zM30 23l14-7v20l-14-7M10 16a5 5 0 1 1 7-7 5 5 0 1 1 7 7",
  volume: "M24 4l18 10v20L24 44 6 34V14zM6 14l18 10 18-10M24 24v20M15 9l18 10M33 9L15 19"
};
{
  const plaque = (l, k, copy) => {
    const li = document.createElement("li"), txt = document.createElement("span"); li.style.setProperty("--d", (k * -.83).toFixed(2) + "s"); if (copy) li.setAttribute("aria-hidden", "true");
    if (l.logo) li.append(Object.assign(new Image(), { src: l.logo, alt: "" }));
    else { const v = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS(v.namespaceURI, "path"); v.setAttribute("viewBox", "0 0 48 48"); v.setAttribute("aria-hidden", "true"); p.setAttribute("d", TRAITS[l.dessin] || TRAITS.montage); v.append(p); li.append(v); }
    txt.append(l.nom, Object.assign(document.createElement("small"), { textContent: l.usage })); li.append(txt); return li;
  };
  $("#tools").append(...[0, 1, 2, 3].flatMap(c => LOGICIELS.map((l, k) => plaque(l, k + c * 5, c > 0))));
}

/* ---------- flèches : glissent jusqu'au chapitre suivant ---------- */
let trip = 0;
function goTo(k) {
  const c = chapters[Math.min(k, chapters.length - 1)], a = scrollY, hold = Math.max(0, c.offsetHeight - vh), b = c.getBoundingClientRect().top + a + (k === C || k === G ? 4 : hold * .3), t0 = performance.now(), T = calm ? 1 : 1700, me = ++trip;
  for (const n of ["wheel", "touchstart", "keydown"]) addEventListener(n, () => { if (me === trip) trip++; }, { once: true, passive: true });
  const go = t => { if (me !== trip) return; const p = clamp((t - t0) / T); scrollTo(0, a + (b - a) * smooth(p)); if (p < 1) requestAnimationFrame(go); }; requestAnimationFrame(go);
}
$("#go").onclick = e => { e.preventDefault(); goTo(1); };
$("#down").onclick = () => goTo(Math.floor(where(scrollY).s + .5) + 1);

/* ---------- lecteur ---------- */
const dlg = $("#player"), box = $("#box");
function play(i) {
  const w = CREATIONS[i], v = document.createElement("video"); Object.assign(v, { src: w.video, controls: true, autoplay: true, playsInline: true, poster: w.image });
  $("#pt").textContent = w.titre; $("#note").textContent = w.detail; box.replaceChildren(v);
  v.addEventListener("error", () => {
    const im = Object.assign(new Image(), { src: w.image, alt: w.titre }), a = Object.assign(document.createElement("a"), { href: "https://bmkroossportfolio.netlify.app/" + w.video, textContent: "L'ouvrir sur le site actuel" });
    a.style.pointerEvents = "auto"; box.replaceChildren(im); $("#note").replaceChildren("La vidéo complète n'est pas encore dans cette maquette. ", a);
  }, { once: true });
  dlg.showModal();
}
$("#close").onclick = () => dlg.close(); dlg.addEventListener("close", () => box.replaceChildren());
$("#legal").onclick = () => $("#mentions").showModal(); $("#mclose").onclick = () => $("#mentions").close();

/* les impacts font partie du site ; ils s'effacent seulement si l'appareil demande de réduire les animations */
const fx = !calm;

/* ---------- position dans l'histoire ---------- */
let tops = [], vh = innerHeight, pos = scrollY;
const measure = () => { vh = chapters[0].firstElementChild.offsetHeight || innerHeight; /* ne bouge pas quand la barre d'adresse du téléphone se replie */ tops = chapters.map(c => ({ y: c.getBoundingClientRect().top + scrollY, h: c.offsetHeight })); };
function where(y) { /* renvoie {s: étape continue, h: avancée dans la pause} */
  for (let i = 0; i < tops.length; i++) { const { y: t, h } = tops[i], end = t + h - vh; if (y <= end || i === tops.length - 1) { if (y >= t) return { s: i, h: clamp((y - t) / Math.max(1, end - t)) }; return i ? { s: i - clamp((t - y) / vh), h: 0 } : { s: 0, h: 0 }; } }
}
const load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
const navs = [...document.querySelectorAll(".top nav a")];
let active = -1;
function setActive(i) { if (i === active) return; active = i; chapters.forEach((c, k) => c.classList.toggle("on", k === i)); $("#down").classList.toggle("show", i > 0 && i < chapters.length - 1); if (i < 0) $("#down").classList.toggle("show", scrollY > innerHeight && scrollY < document.documentElement.scrollHeight - innerHeight * 1.6); const id = i > 0 && i <= NW ? "videos" : i === C ? "galerie" : chapters[Math.max(0, i)].id; navs.forEach(a => a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); }

start().catch(e => { console.error(e); fallback(); });
function fallback() { /* sans 3D : les images restent visibles */
  $("#scene").remove(); $("#carrousel").remove(); chapters.forEach((c, i) => { c.classList.add("on"); c.style.height = "auto"; if (i > 0 && i <= NW) c.firstChild.prepend(Object.assign(new Image(), { src: CREATIONS[CH[i - 1][0]].image, alt: CREATIONS[CH[i - 1][0]].titre, style: "max-width:90vw;margin-bottom:20px" })); });
}

async function start() {
  measure(); setActive(where(scrollY).s | 0);
  const small = matchMedia("(pointer:coarse)").matches || innerWidth < 760, N = small ? 70000 : 130000;
  const renderer = new THREE.WebGLRenderer({ canvas: $("#scene"), antialias: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; /* on travaille directement en couleurs d'écran */
  const [imgs] = await Promise.all([Promise.all(CREATIONS.map(c => load(c.image))), ...[["40px Boku", "衝撃編集"], ["40px Pinceau", "K"]].map(a => document.fonts.load(...a).catch(() => {}))]);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1, 60);
  const shapes = [F.titre(N, innerWidth < innerHeight * .95)];
  const blank = document.createElement("canvas"); blank.width = 16; blank.height = 9;
  const pics = imgs.map(i => i || blank);
  /* place de chaque image dans son chapitre, dans une boîte de largeur 1 */
  const slot = pics.map(() => ({ x: 0, y: 0, z: 0, w: 1 })), boxA = CH.map(c => {
    const m = c.length, gap = .045, w = (1 - gap * (m - 1)) / m; let hh = 0;
    c.forEach((i, k) => { const h = w * pics[i].height / pics[i].width, y = m > 1 ? (k % 2 ? -.028 : .028) : 0; slot[i] = { x: m > 1 ? -.5 + w / 2 + k * (w + gap) : 0, y, z: m > 1 ? (k % 2 ? .07 : -.03) : 0, w }; hh = Math.max(hh, h + Math.abs(y) * 2); });
    return 1 / hh; });
  CH.forEach(c => shapes.push(F.images(N, c.map(i => [pics[i], slot[i]]))));
  shapes.push(null, null, null, null); /* construites juste après, quand le premier écran est affiché */
  const late = [() => shapes[C] = F.jardin(N), () => shapes[G] = F.eclats(N), () => shapes[K] = F.katana(N, pics), () => shapes[K + 1] = F.torii(N)];
  const ensure = i => { if (!shapes[i]) late[i - NW - 1](); return shapes[i]; };

  /* --- l'encre : un seul nuage qui devient tout --- */
  const U = { uT: { value: 0 }, uM: { value: 0 }, A: { value: new THREE.Matrix4() }, B: { value: new THREE.Matrix4() }, sA: { value: 1 }, sB: { value: 1 }, uInk: { value: new THREE.Color() }, uPx: { value: 1 }, uMax: { value: 30 }, uMouse: { value: new THREE.Vector2(9, 9) }, uHide: { value: 0 }, uAsp: { value: 1 }, uCut: { value: 0 } };
  /* la coupe : les deux moitiés du nom glissent le long de la diagonale */
  const COUPE = `uniform float uCut; vec3 coupe(vec3 p){ if(uCut!=0.&&p.z>-.6){ vec2 d=normalize(vec2(1.,.42)); float s=sign(dot(p.xy,vec2(-d.y,d.x))); p.xy+=d*s*uCut+vec2(-d.y,d.x)*s*abs(uCut)*.22; } return p; }`;
  const geo = new THREE.BufferGeometry(), bufs = [0, 1].map(() => new THREE.InterleavedBuffer(new Float32Array(N * 10), 10).setUsage(THREE.DynamicDrawUsage));
  const R = new Float32Array(N * 4); for (let i = 0; i < R.length; i++) R[i] = Math.random();
  geo.setAttribute("position", new THREE.InterleavedBufferAttribute(bufs[0], 3, 0)); geo.setAttribute("aN", new THREE.InterleavedBufferAttribute(bufs[0], 3, 3)); geo.setAttribute("aC", new THREE.InterleavedBufferAttribute(bufs[0], 4, 6));
  geo.setAttribute("bP", new THREE.InterleavedBufferAttribute(bufs[1], 3, 0)); geo.setAttribute("bN", new THREE.InterleavedBufferAttribute(bufs[1], 3, 3)); geo.setAttribute("bC", new THREE.InterleavedBufferAttribute(bufs[1], 4, 6));
  geo.setAttribute("aR", new THREE.BufferAttribute(R, 4));
  const ink = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: COUPE + `
    attribute vec3 aN,bP,bN; attribute vec4 aC,bC,aR; uniform float uT,uM,sA,sB,uPx,uMax,uHide,uAsp; uniform mat4 A,B; uniform vec3 uInk; uniform vec2 uMouse; varying vec3 vC;
    vec3 place(vec3 p,vec3 n,mat4 m){ return (m*vec4(p,1.)).xyz; }
    float face(vec3 n,mat4 m,vec3 w){ if(n.x>5.)return 1.; vec3 q=normalize(mat3(m)*n); return smoothstep(-.02,.12,dot(q,normalize(cameraPosition-w))); }
    void main(){
      float d=aR.x*.42, t=clamp((uM-d)/.58,0.,1.); t=t*t*(3.-2.*t); float b=4.*t*(1.-t);
      vec3 a=place(coupe(position),aN,A), e=place(bP,bN,B);
      float an=aR.y*6.2832+uM*2.6, r=1.1+aR.z*aR.z*5.; vec3 mid=vec3(cos(an)*r,sin(an)*r*.72,mix(-9.,6.5,aR.w));
      vec3 p=(1.-t)*(1.-t)*a+2.*t*(1.-t)*mid+t*t*e;
      p+=b*.35*vec3(sin(p.y*2.1+uT*.7+aR.x*6.),sin(p.z*1.7+uT*.6+aR.y*6.),sin(p.x*1.9+uT*.8));
      vec4 v=viewMatrix*vec4(p,1.); vec4 c=projectionMatrix*v;
      vec2 s=(c.xy/c.w-uMouse)*vec2(uAsp,1.); float k=exp(-dot(s,s)*26.)*(1.-uHide); v.xy+=normalize(s+1e-4)*k*.16; v.z+=k*.5*aR.z; c=projectionMatrix*v;
      float sz=mix(aC.w*sA*face(aN,A,a),bC.w*sB*face(bN,B,e),t); sz=mix(sz,.007+.034*aR.x*aR.x*aR.x,b*.75);
      vC=mix(aC.x<0.?uInk:aC.rgb,bC.x<0.?uInk:bC.rgb,t);
      gl_Position=c; vec4 cz=projectionMatrix*(v+vec4(0.,0.,.03*mix(sA,sB,t),0.)); gl_Position.z=cz.z/cz.w*c.w; gl_PointSize=min(uMax,sz*2.*uPx/max(.2,-v.z)+.9)*step(.3,-v.z); if(sz<.0012||uHide>.995)gl_Position=vec4(9.);
    }`, alphaToCoverage: true, fragmentShader: `varying vec3 vC; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=clamp((1.-r)/max(fwidth(r),1e-3)+.5,0.,1.); if(a<.02)discard; gl_FragColor=vec4(vC,a); }` }));
  ink.frustumCulled = false; scene.add(ink);
  const occ = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ colorWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, uniforms: { uCut: U.uCut }, vertexShader: COUPE + `void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(coupe(position),1.); }`, fragmentShader: `void main(){ gl_FragColor=vec4(1.); }` })); occ.renderOrder = -1; occ.matrixAutoUpdate = false; occ.frustumCulled = false; scene.add(occ);

  /* --- pétales autour, pour sentir l'espace --- */
  const dn = small ? 130 : 300, dp = new Float32Array(dn * 3), dr = new Float32Array(dn); for (let i = 0; i < dn; i++) { const a = Math.random() * 6.3, r = 1.6 + Math.random() * 6; dp.set([Math.cos(a) * r, Math.sin(a) * r * .7, Math.random() * 20], i * 3); dr[i] = Math.pow(Math.random(), 5); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3)); dg.setAttribute("r", new THREE.BufferAttribute(dr, 1)); const DU = { uZ: { value: 0 }, uInk: U.uInk, uPx: U.uPx };
  DU.uT = U.uT;
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ uniforms: DU, vertexShader: `attribute float r; uniform float uZ,uPx,uT; varying float a; void main(){ vec3 p=position; float q=p.z*7.; p.z=mod(p.z+uZ,20.)-13.; p.y=mod(p.y-uT*(.12+.1*fract(q))+5.,10.)-5.; p.x+=.35*sin(uT*.6+q); a=q+uT*(.5+fract(q*3.)); vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=min(70.,((.03+.07*r))*uPx/max(.3,-v.z)); }`, fragmentShader: `uniform vec3 uInk; varying float a; void main(){ vec2 p=gl_PointCoord-.5; float c=cos(a),s=sin(a); p=mat2(c,s,-s,c)*p; p.x*=1.25+.9*abs(sin(a*.7)); float y=p.y+.5; float w=.36*sqrt(clamp(y,0.,1.))*sqrt(clamp(1.06-y,0.,1.))*1.7; if(abs(p.x)>w||(y>.86&&abs(p.x)<(y-.86)*.6))discard; gl_FragColor=vec4(uInk,1.); }` })); dust.frustumCulled = false; scene.add(dust);

  /* --- l'image nette qui se révèle comme une tache d'encre --- */
  const noise = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);} float fb(vec2 p){return n(p)*.55+n(p*2.3)*.28+n(p*5.1)*.17;}`;
  const planes = pics.map((im, i) => {
    const tex = new THREE.Texture(im); tex.needsUpdate = true; tex.colorSpace = THREE.NoColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const as = im.width / im.height, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / as, 24, 14), new THREE.ShaderMaterial({ side: 2, uniforms: { t: { value: tex }, a: { value: 0 }, dim: { value: 1 }, as: { value: as }, tm: U.uT }, vertexShader: `varying vec2 u; uniform float tm; void main(){u=uv;vec3 p=position;p.z+=.012*sin(p.x*7.+tm*.9)+.004;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: noise + `varying vec2 u; uniform sampler2D t; uniform float a,as,dim; void main(){ vec2 g=gl_FrontFacing?u:vec2(1.-u.x,u.y); vec2 q=u*vec2(as,1.); float k=fb(q*4.+3.); if(k>a*1.25-.1)discard; vec2 e=min(u,1.-u)*vec2(as,1.); float r=(fb(q*13.)-.3)*.035+n(q*vec2(90.,90.))*.004; if(min(e.x,e.y)<r)discard; gl_FragColor=vec4(texture2D(t,g).rgb*dim*(gl_FrontFacing?1.:.45),1.); }` }));
    m.visible = false; m.userData = { as, w: CREATIONS[i] }; scene.add(m); return m;
  });
  /* --- les lettres de l'accueil, pleines quand tout est en place : une moitié de chaque côté de la coupe --- */
  const nomT = new THREE.CanvasTexture(shapes[0].nom.toile); nomT.anisotropy = 4; const NU = { t: { value: nomT }, a: { value: 0 }, uCut: U.uCut, uInk: U.uInk };
  const lettres = [-1, 1].map(cote => { const { l, h, z } = shapes[0].nom, m = new THREE.Mesh(new THREE.PlaneGeometry(l, h).translate(0, 0, z), new THREE.ShaderMaterial({ side: 2, uniforms: { ...NU, cote: { value: cote } }, vertexShader: `uniform float uCut,cote; varying vec2 u,q; void main(){ u=uv; q=position.xy; vec3 p=position; vec2 d=normalize(vec2(1.,.42)); p.xy+=d*cote*uCut+vec2(-d.y,d.x)*cote*abs(uCut)*.22; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`, fragmentShader: noise + `uniform sampler2D t; uniform float a,cote; uniform vec3 uInk; varying vec2 u,q; void main(){ if(dot(q,vec2(-.42,1.))*cote<0.||texture2D(t,u).a<.5||fb(q*3.5+4.)>a*1.25-.1)discard; gl_FragColor=vec4(uInk,1.); }` })); m.matrixAutoUpdate = false; m.frustumCulled = false; scene.add(m); return m; });
  /* extrait animé, si le fichier est présent */
  const wantLoop = m => { const u = m.userData; if (u.tried || calm || !u.w.boucle) return; u.tried = 1; const v = document.createElement("video"); Object.assign(v, { muted: true, loop: true, playsInline: true, src: u.w.boucle }); v.addEventListener("playing", () => { const t = new THREE.VideoTexture(v); t.colorSpace = THREE.NoColorSpace; m.material.uniforms.t.value = t; }, { once: true }); u.v = v; v.play().catch(() => {}); };

  /* --- le tirage final : papier, trame, impact frames, coupe --- */
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4 });
  const kj = document.createElement("canvas"); kj.width = 1024; kj.height = 512; { const x = kj.getContext("2d"); x.fillStyle = "#fff"; x.font = "470px Boku"; x.textAlign = "center"; x.fillText("撃", 256, 425); x.fillText("斬", 768, 425); }
  const P = { t: { value: rt.texture }, kj: { value: new THREE.CanvasTexture(kj) }, paper: { value: new THREE.Color() }, ink: { value: new THREE.Color() }, acc: { value: new THREE.Color() }, k: { value: 9 }, kind: { value: 0 }, seed: { value: 0 }, asp: { value: 1 }, c: { value: new THREE.Vector2(.5, .5) }, px: { value: 1 }, cut: { value: 0 }, trait: { value: 0 }, sy: { value: .5 }, sh: { value: new THREE.Vector2() } };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, uniforms: P, vertexShader: `varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: noise + `
    varying vec2 u; uniform sampler2D t,kj; uniform vec3 paper,ink,acc; uniform float k,kind,seed,asp,px,cut,trait,sy; uniform vec2 c,sh;
    float lines(vec2 p,float inner,float dens){ float a=atan(p.y,p.x),r=length(p); float q=n(vec2(a*34.,seed))*.6+n(vec2(a*91.,seed+7.))*.4; float w=n(vec2(a*17.+40.,seed*3.)); return step(1.-dens,q)*smoothstep(inner+w*.3,inner+w*.3+.02,r)*step((1.-dens)+.10/(r*7.+.2),q); }
    float glyph(vec2 p,float s,float off){ vec2 g=p/s+.5; if(g.x<0.||g.x>1.||g.y<0.||g.y>1.)return 0.; return texture2D(kj,vec2((g.x+off)*.5,g.y)).a; }
    void main(){
      vec2 v=u+sh; vec2 dir=normalize(vec2(1.,.42)), pr=(u-vec2(.5,.52))*vec2(asp,1.); float side=dot(pr,vec2(-dir.y,dir.x));
      if(cut>.001) v+=sign(side)*dir/vec2(asp,1.)*cut*.16;
      vec3 s=texture2D(t,v).rgb, col=s; float dif=distance(s,paper);
      /* trame de points dans le coin du papier */
      if(dif<.02){ vec2 g=mat2(.7071,.7071,-.7071,.7071)*(u*vec2(asp,1.)*px/9.); float tone=smoothstep(.62,1.5,length((u-vec2(.12,.95))*vec2(asp*.62,1.)))*.5; float d=length(fract(g)-.5); col=mix(paper,ink,(1.-smoothstep(tone-.06,tone+.06,d))*step(.03,tone)*mix(.5,.2,step(.5,ink.r))); }
      vec2 p=(u-c)*vec2(asp,1.);
      if(cut>.001){ float g=abs(side); col=mix(col,ink,step(g,cut*.05)); }
      /* trait de sabre de l'accueil */
      if(trait>.001){ vec2 q=(u-vec2(.5,sy))*vec2(asp,1.); float al=dot(q,dir)/(asp*.6), ac=abs(dot(q,vec2(-dir.y,dir.x))); float w=(1.-al*al)*.02*(1.-smoothstep(.45,1.,trait))+.0006; if(al<-1.+trait*4.&&abs(al)<1.&&ac<w)col=mix(vec3(.9,.06,.08),vec3(1.),step(ac,w*.45)); }
      if(k<6.){
        if(kind<.5){ float l=lines(p,.42+k*.09,.34-k*.05); col=mix(col,k<1.?ink:acc,l*step(k,4.)); }
        else {
          float sil=step(.16,dif), L=lines(p,k<3.?.2:.36+.1*(k-3.),k<3.?.52:.42-.09*(k-3.)), of=step(1.5,kind), sl=0.;
          if(of>.5){ sl=step(abs(side)+.006*n(vec2(dot(pr,dir)*30.,seed)),.05*(1.-abs(dot(pr,dir))/(asp*.62))); }
          float G=glyph(pr,k<2.?.92:1.02,of);
          if(k<1.) col=mix(ink,paper,max(max(sil,L),sl));
          else if(k<2.){ col=mix(acc,vec3(.02),max(L,sil*.0)); col=mix(col,vec3(.98),max(G,sl)); }
          else if(k<3.){ col=mix(vec3(.02),vec3(.98),max(L,sl)); col=mix(col,acc,G); }
          else col=mix(col,ink,L*step(k,5.));
        }
      }
      col+=(h(u*vec2(913.,717.)+seed)-.5)*.018; gl_FragColor=vec4(col,1.);
    }` }));
  const post = new THREE.Scene(); post.add(quad); const pc = new THREE.Camera();

  /* --- mise en page 3D selon l'écran --- */
  let vw = 1, H = 1, dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75), asp = 1;
  const Z = 8.4;
  const resize = () => { const w = innerWidth, h = $("#scene").clientHeight || innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); rt.setSize(w * dpr, h * dpr); asp = w / h; cam.aspect = asp; cam.updateProjectionMatrix(); H = 2 * Z * Math.tan(cam.fov * Math.PI / 360); vw = H * asp; U.uPx.value = h * dpr / (2 * Math.tan(cam.fov * Math.PI / 360)); U.uMax.value = 26 * dpr; U.uAsp.value = P.asp.value = asp; P.px.value = h * 1; measure(); };
  const e = new THREE.Euler(), q = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), ms = { x: 0, y: 0, tx: 0, ty: 0 };
  /* matrice d'une étape : i = étape, h = avancée de la pause (0..1) */
  function layout(i, h, t, out) {
    const tall = asp < .95, sway = calm || small ? 0 : 1; /* au repos sur téléphone, rien ne flotte */ let x = 0, y = 0, z = 0, s = 1, rx = 0, ry = 0, rz = 0;
    const m = h - .5;
    if (i === 0) { s = tall ? Math.min(vw / 4.15, H / 6) : Math.min(vw / 7.4, H / 5.1); x = 0; y = tall ? H * .13 : H * .12; rx = .05; ry = -.2 + h * .4 + ms.x * .3 + Math.sin(t * .4) * .06 * sway; y += Math.sin(t * .8) * .03 * sway; }
    else if (i <= NW) { const a = boxA[i - 1]; s = tall ? Math.min(vw * .9, H * .46 * a) : Math.min(vw * .58, H * .74 * a); x = tall ? 0 : vw * .135; y = tall ? H * .14 : H * .01; const f = i % 2 ? 1 : -1; ry = f * (-.3 + h * .34); rx = f * .05 * (1 - 2 * h); rz = f * -.02; }
    else if (i === C) { s = tall ? vw / 4.6 : Math.min(vw / 6.8, H / 4.3); y = tall ? H * .16 : H * .245; rx = .12; ry = car.rot; z = -1.5 * s; }
    else if (i === G) { s = 1; if (tall) s = .8; }
    else if (i === K) { s = tall ? Math.min(vw / 6, H / 13.5) : Math.min(vw / 11, H / 5.6); x = tall ? -vw * .03 : vw * .27; y = tall ? H * .31 : -H * .02; rz = .5; ry = -.25 + m * .6; rx = .15 + Math.sin(t * .5) * .04 * sway; if (asp < 1.35 && !tall) { y = H * .24; s *= .8; x = vw * .05; } }
    else { s = tall ? Math.min(vw / 4, H * .42 / 3.6) : Math.min(vw / 7.6, H / 4.75); x = tall ? 0 : vw * .21; y = tall ? H * .2 : H * .045; ry = -.5 + h * .42 + Math.sin(t * .3) * .05 * sway; rx = .07; }
    if (i !== C) ry += ms.x * .16; rx += ms.y * .1;
    out.compose(v1.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), v2.setScalar(s)); return s;
  }
  /* coup de sabre : tout seul de temps en temps, ou au clic sur l'accueil */
  let clock = 0, sabre = 1e9; const frappe = d => { if (!calm) sabre = clock + d; };
  frappe(1.1); $("#scene").addEventListener("click", () => { if (active === 0 && clock - sabre > .5) frappe(0); });
  let ia = -1, ib = -1;
  const bind = (a, b) => { if (a !== ia) { ia = a; bufs[0].array.set(ensure(a)); bufs[0].needsUpdate = true; } if (b !== ib) { ib = b; bufs[1].array.set(ensure(b)); bufs[1].needsUpdate = true; } };

  /* --- impacts --- */
  let pol = -1, polV = 0, hitT = -9e9, lastBig = -9e9, side = -1, cutT = -9e9;
  function hit(kind, color, now) { if (!fx) return; if (kind > 0 && now - lastBig < 1100) kind = 0; if (kind > 0) lastBig = now; hitT = now; P.kind.value = kind; P.acc.value.set(color); if (kind === 2) cutT = now; if (kind > 0) { body.classList.add("impact"); setTimeout(() => body.classList.remove("impact"), 270); } }
  const paper = [new THREE.Color("#f3f4f2"), new THREE.Color("#050505")], inkC = [new THREE.Color("#080808"), new THREE.Color("#f6f7f5")];

  let last = performance.now(), slow = 0, frames = 0, running = true;
  function frame(now) {
    if (!running) return; requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000), raw = now - last; last = now; clock += dt;
    pos += (scrollY - pos) * (calm ? 1 : 1 - Math.exp(-dt * 6.5)); if (Math.abs(scrollY - pos) < .3) pos = scrollY;
    ms.x += (ms.tx - ms.x) * .07; ms.y += (ms.ty - ms.y) * .07;
    const w = where(pos), a = Math.min(Math.floor(w.s), chapters.length - 1), f = w.s - a, b = Math.min(a + 1, chapters.length - 1);
    bind(a, b); setActive(Math.abs(where(scrollY).s - Math.round(w.s)) > .45 ? -1 : f < .16 ? a : f > .84 ? b : -1);
    const near = (side === a || side === b) && Math.abs(f - .5) < .05 ? side : f < .5 ? a : b, first = side < 0;
    if (near !== side) { const up = Math.max(near, side), dn = Math.min(near, side); side = near; const p = night[near];
      if (!first) { const col = near >= 1 && near <= NW ? CREATIONS[CH[near - 1][0]].couleur : "#e8202a"; if (Math.abs(up - dn) > 1 || p !== pol) hit(up === K && dn === G ? 2 : p !== pol ? 1 : 0, col, now); else if (near <= NW && near) hit(0, col, now); }
      pol = p; root.classList.toggle("night", !!p); if (first || fx) polV = p; }
    polV += (pol - polV) * (1 - Math.exp(-dt * 9));
    scene.background = P.paper.value.copy(paper[0]).lerp(paper[1], polV); P.ink.value.copy(inkC[0]).lerp(inkC[1], polV); U.uInk.value.copy(P.ink.value);
    /* carrousel : la molette et la souris font tourner l'anneau, qui se cale sur la carte la plus proche */
    car.h = a === C ? (f > 0 ? 1 : w.h) : b === C ? 0 : car.h; const tot = car.off - car.h * step * (NC - 1); car.rot += ((car.drag ? tot : Math.round(tot / step) * step) - car.rot) * (1 - Math.exp(-dt * (car.drag ? 18 : 7)));
    if (a === C || b === C) showFront(((Math.round(-car.rot / step) % NC) + NC) % NC);
    U.uT.value = clock; U.uM.value = f; U.sA.value = layout(a, a === near && f === 0 ? w.h : 1, clock, U.A.value); U.sB.value = layout(b, b === a ? w.h : 0, clock, U.B.value);
    { const o = shapes[f < .5 ? a : b]?.occ; occ.visible = !!o && (f < .05 || f > .97); if (occ.visible) { occ.geometry = o; occ.matrix.copy(f < .5 ? U.A.value : U.B.value); occ.matrixWorldNeedsUpdate = true; } }
    { const c = clock - sabre, home = a === 0 && f < .5; U.uCut.value = c < .07 || c > 2.6 || a !== 0 ? 0 : .27 * (c < .17 ? smooth((c - .07) / .1) : 1 - smooth((c - 1.55) / .9)); P.trait.value = home && c > 0 && c < .34 ? c / .34 : 0; v1.setFromMatrixPosition(U.A.value); P.sy.value = .5 + v1.y / H; const plein = a === 0 ? clamp(f > 0 ? 1 - f * 7 : Math.min(1, NU.a.value + dt * 1.5)) : 0; NU.a.value = plein; lettres.forEach(m => { m.visible = plein > .01; m.matrix.copy(U.A.value); m.matrixWorldNeedsUpdate = true; }); if (c > 7) frappe(0); }
    let hide = 0;
    planes.forEach((m, i) => { const k = CH.findIndex(c => c.includes(i)) + 1, sl = slot[i]; let r = 0; const ring = a === C || (b === C && f > .5); if (k === a || a === C) r = f > 0 ? 1 - f * 7 : 1; else if (k === b || b === C) r = (f - .9) * 10; r = clamp(r); if ((k === a || a === C) && f === 0) r = clamp(Math.min(1, m.userData.r + dt * 1.7)); m.userData.r = r; m.visible = r > .01; m.material.uniforms.a.value = r;
      if (m.visible) { m.matrixAutoUpdate = false; if (ring) { const rel = i * step + car.rot, to = NC < 7 ? rel - .42 * Math.sin(rel) : rel, th = to - car.rot /* peu de cartes : on rapproche les voisines du devant */, cw = Math.min(2.05, 1.3 * m.userData.as); q.setFromAxisAngle(v2.set(0, 1, 0), th); m.matrix.compose(v1.set(Math.sin(th) * 2.3, 0, Math.cos(th) * 2.3), q, v2.setScalar(cw)).premultiply(a === C ? U.A.value : U.B.value); m.material.uniforms.dim.value = .3 + .7 * smooth((Math.cos(to) + .6) / 1.5); }
        else { m.matrix.compose(v1.set(sl.x, sl.y, sl.z), q.identity(), v2.setScalar(sl.w)).premultiply(k === a ? U.A.value : U.B.value); m.material.uniforms.dim.value = 1; } m.matrixWorldNeedsUpdate = true; if (r > .5) wantLoop(m); if (!ring) hide = Math.max(hide, r); }
      const v = m.userData.v; if (v) { if (m.visible && v.paused) v.play().catch(() => {}); else if (!m.visible && !v.paused) v.pause(); } });
    U.uHide.value = hide >= 1 ? 1 : 0;
    const br = Math.sin(f * Math.PI); cam.position.set(ms.x * .25, -ms.y * .15, Z - br * 2.6); cam.rotation.set(0, 0, br * .22 * (a % 2 ? 1 : -1)); DU.uZ.value = (a + smooth(f)) * 9 + clock * .12;
    /* temps d'animation par images tenues, comme en animation */
    const el = now - hitT, st = el < 65 ? 0 : el < 150 ? 1 : el < 240 ? 2 : 3 + Math.floor((el - 240) / 75); P.k.value = P.kind.value > .5 ? st : Math.floor(el / 60); if (P.kind.value < .5 && P.k.value > 5) P.k.value = 9;
    P.seed.value = small && el > 900 && clock - sabre > .5 ? 7 : Math.floor(now / 83) % 97; const c = 1 - clamp((now - cutT - 200) / 650), coup = clock - sabre; P.cut.value = now - cutT < 200 ? .0 : now - cutT < 850 ? c * c * c : 0; const sk = el < 420 && !calm ? (1 - el / 420) * (P.kind.value > .5 ? .02 : .009) * (small ? (P.kind.value > .5 ? .35 : 0) : 1) : 0; P.sh.value.set((Math.floor(now / 45) % 2 ? 1 : -1) * sk, (Math.floor(now / 70) % 2 ? 1 : -1) * sk * .7); if (!small && coup > .05 && coup < .3 && a === 0) P.sh.value.x += (Math.floor(now / 45) % 2 ? 1 : -1) * .006 * (1 - coup / .3);
    v1.setFromMatrixPosition(f < .5 ? U.A.value : U.B.value); P.c.value.set(.5 + v1.x / vw, .5 + v1.y / H);
    renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.render(post, pc);
    /* appareil lent : on allège tout seul */
    if (++frames > 30 && !document.hidden) { slow = slow * .95 + raw * .05; if (slow > 30 && frames > 90) { frames = 0; slow = 16; if (dpr > 1) { dpr = 1; resize(); } else if (geo.drawRange.count > N * .5) geo.setDrawRange(0, Math.floor(N * .5)); } }
    if (late.length && frames > 20 && f === 0) { const i = NW + 1 + [0, 1, 2, 3].findIndex(j => !shapes[NW + 1 + j]); if (i > NW) ensure(i); }
  }
  let sy = scrollY; addEventListener("scroll", () => { const y = scrollY; if (Math.abs(y - sy) < 6) return; $(".top").classList.toggle("off", active === G && y > sy); sy = y; }, { passive: true });
  let lw = innerWidth; addEventListener("resize", () => { if (small && innerWidth === lw) return measure(); lw = innerWidth; resize(); });
  new ResizeObserver(measure).observe($("#main"));
  /* glisser pour tourner, cliquer sur une carte pour l'amener devant puis la lire */
  const cv = $("#scene"), ray = new THREE.Raycaster(); let d0 = null, d1 = null;
  const under = ev => { ray.setFromCamera(new THREE.Vector2(ev.clientX / innerWidth * 2 - 1, 1 - ev.clientY / innerHeight * 2), cam); const t = ray.intersectObjects(planes.filter(m => m.visible))[0]; return t ? planes.indexOf(t.object) : -1; };
  cv.addEventListener("pointerdown", ev => { if (active !== C) { d1 = active > 0 && active <= NW ? [ev.clientX, ev.clientY] : null; return; } d0 = { x: ev.clientX, y: ev.clientY, o: car.rot + car.h * step * (NC - 1), m: 0 }; cv.setPointerCapture(ev.pointerId); });
  cv.addEventListener("pointermove", ev => { if (!d0) { cv.style.cursor = active === C ? "grab" : active > 0 && active <= NW && under(ev) >= 0 ? "pointer" : ""; return; } const dx = ev.clientX - d0.x; if (Math.abs(dx) > 6) { d0.m = 1; car.drag = 1; cv.style.cursor = "grabbing"; car.off = d0.o + dx / innerWidth * (small ? 5 : 3.4); } });
  const drop = ev => { if (d1) { const near = Math.hypot(ev.clientX - d1[0], ev.clientY - d1[1]) < 8; d1 = null; if (near && ev.type === "pointerup") { const i = under(ev); if (i >= 0) play(i); } } if (!d0) return; const tap = !d0.m && ev.type === "pointerup"; d0 = null; car.drag = 0; if (!tap) return; const i = under(ev); if (i < 0) return; if (i === car.front) play(i); else { let n = i - car.front; if (n > NC / 2) n -= NC; if (n < -NC / 2) n += NC; car.off -= n * step; } };
  cv.addEventListener("pointerup", drop); cv.addEventListener("pointercancel", drop);
  if (!small) addEventListener("pointermove", ev => { ms.tx = ev.clientX / innerWidth * 2 - 1; ms.ty = ev.clientY / innerHeight * 2 - 1; U.uMouse.value.set(ms.tx, -ms.ty); });
  document.addEventListener("visibilitychange", () => { last = performance.now(); });
  resize(); pos = scrollY; requestAnimationFrame(frame);
  body.dataset.pret = 1;
}
