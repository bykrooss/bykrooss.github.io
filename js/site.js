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
const night = [0, ...CH.map(() => 1), 1, 0, 1];
const C = NW + 1, K = NW + 2; /* carrousel, katana */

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
/* le trajet est joué par la boucle 3D : la page et l'image avancent ensemble, sans décalage */
let trip = null;
const lieu = k => { const c = chapters[k]; return c.getBoundingClientRect().top + scrollY + (k === C ? 4 : Math.max(0, c.offsetHeight - vh) * .3); };
function goTo(k) {
  k = Math.min(k, chapters.length - 1); const b = Math.round(lieu(k));
  if (!document.body.dataset.pret || calm) return scrollTo(0, b);
  trip = { k, a: pos, b, p: 0, T: 1.7 };
}
/* un vrai glissement du doigt ou la molette reprend la main ; un simple appui, non */
for (const n of ["wheel", "touchmove", "keydown"]) addEventListener(n, () => { trip = null; }, { passive: true });
$("#go").onclick = e => { e.preventDefault(); goTo(1); };
$("#down").onclick = () => goTo((trip ? trip.k : Math.floor(where(scrollY).s + .5)) + 1);

/* ---------- lecteur ---------- */
const dlg = $("#player"), box = $("#box");
function play(i) {
  const w = CREATIONS[i], v = document.createElement("video"); Object.assign(v, { src: w.video, controls: true, autoplay: true, playsInline: true, poster: w.image });
  $("#pt").textContent = w.titre; $("#note").textContent = w.detail; box.replaceChildren(v);
  v.addEventListener("error", () => {
    const im = Object.assign(new Image(), { src: w.image, alt: w.titre });
    box.replaceChildren(im); $("#note").textContent = "La vidéo n'a pas pu se charger. Vérifie ta connexion et réessaie.";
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
function setActive(i) { if (i === active) return; active = i; chapters.forEach((c, k) => c.classList.toggle("on", k === i)); $("#down").classList.toggle("show", i > 0 && i < chapters.length - 1); if (i < 0) $("#down").classList.toggle("show", scrollY > innerHeight && scrollY < document.documentElement.scrollHeight - innerHeight * 1.6); const id = i > 0 && i <= NW ? "videos" : chapters[Math.max(0, i)].id; navs.forEach(a => a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); }

start().catch(e => { console.error(e); fallback(); });
function fallback() { /* sans 3D : les images restent visibles */
  $("#scene").remove(); $("#galerie").remove(); chapters.forEach((c, i) => { c.classList.add("on"); c.style.height = "auto"; if (i > 0 && i <= NW) c.firstChild.prepend(Object.assign(new Image(), { src: CREATIONS[CH[i - 1][0]].image, alt: CREATIONS[CH[i - 1][0]].titre, style: "max-width:90vw;margin-bottom:20px" })); });
}

async function start() {
  measure(); setActive(where(scrollY).s | 0);
  const small = matchMedia("(pointer:coarse)").matches || innerWidth < 760, N = small ? 56000 : 130000;
  const renderer = new THREE.WebGLRenderer({ canvas: $("#scene"), antialias: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; /* on travaille directement en couleurs d'écran */
  const [imgs] = await Promise.all([Promise.all(CREATIONS.map(async c => (c.boucle && await load(c.image.replace(".jpg", "-1.jpg"))) || load(c.image))) /* première image de l'aperçu : le démarrage de la vidéo ne se voit pas */, ...[["40px Boku", "衝撃編集"], ["40px Pinceau", "K"]].map(a => document.fonts.load(...a).catch(() => {}))]);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1, 60);
  const shapes = [F.titre(N, innerWidth < innerHeight * .95)];
  const blank = document.createElement("canvas"); blank.width = 16; blank.height = 9;
  const pics = imgs.map(i => i || blank);
  /* place de chaque image dans son chapitre, dans une boîte de largeur 1 */
  const slot = pics.map(() => ({ x: 0, y: 0, z: 0, w: 1 })), boxA = CH.map(c => {
    const m = c.length, gap = .045, w = (1 - gap * (m - 1)) / m; let hh = 0;
    c.forEach((i, k) => { const h = w * pics[i].height / pics[i].width, y = m > 1 ? (k % 2 ? -.028 : .028) : 0; slot[i] = { x: m > 1 ? -.5 + w / 2 + k * (w + gap) : 0, y, z: m > 1 ? (k % 2 ? .07 : -.03) : 0, w }; hh = Math.max(hh, h + Math.abs(y) * 2); });
    return 1 / hh; });
  CH.forEach(() => shapes.push(false)); /* les vidéos sont de vraies images, sans points */
  shapes.push(null, null, null); /* construites juste après, quand le premier écran est affiché */
  const late = [() => shapes[C] = F.jardin(N), () => shapes[K] = F.katana(N, pics), () => shapes[K + 1] = F.torii(N)];
  const ensure = i => { if (shapes[i] === null) late[i - NW - 1](); return shapes[i]; };

  /* --- l'encre : un seul nuage qui devient tout --- */
  const U = { uT: { value: 0 }, A: { value: new THREE.Matrix4() }, sA: { value: 1 }, uInk: { value: new THREE.Color() }, uPx: { value: 1 }, uMax: { value: 30 }, uMouse: { value: new THREE.Vector2(9, 9) }, uAsp: { value: 1 }, uCut: { value: 0 } };
  /* la coupe : les deux moitiés du nom glissent le long de la diagonale */
  const COUPE = `uniform float uCut; vec3 coupe(vec3 p){ if(uCut!=0.&&p.z>-.6){ vec2 d=normalize(vec2(1.,.42)); float s=sign(dot(p.xy,vec2(-d.y,d.x))); p.xy+=d*s*uCut+vec2(-d.y,d.x)*s*abs(uCut)*.22; } return p; }`;
  const geo = new THREE.BufferGeometry();
  const R = new Float32Array(N * 4); for (let i = 0; i < R.length; i++) R[i] = Math.random();
  geo.setAttribute("aR", new THREE.BufferAttribute(R, 4));
  const ink = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: COUPE + `
    attribute vec3 aN; attribute vec4 aC,aR; uniform float uT,sA,uPx,uMax,uAsp; uniform mat4 A; uniform vec3 uInk; uniform vec2 uMouse; varying vec3 vC;
    float face(vec3 n,mat4 m,vec3 w){ if(n.x>5.)return 1.; vec3 q=normalize(mat3(m)*n); return smoothstep(-.02,.12,dot(q,normalize(cameraPosition-w))); }
    void main(){
      vec3 p=(A*vec4(coupe(position),1.)).xyz; vec4 v=viewMatrix*vec4(p,1.); vec4 c=projectionMatrix*v;
      vec2 s=(c.xy/c.w-uMouse)*vec2(uAsp,1.); float k=exp(-dot(s,s)*26.); v.xy+=normalize(s+1e-4)*k*.16; v.z+=k*.5*aR.z; c=projectionMatrix*v;
      float sz=aC.w*sA*face(aN,A,p); vC=aC.x<0.?uInk:aC.rgb;
      gl_Position=c; vec4 cz=projectionMatrix*(v+vec4(0.,0.,.03*sA,0.)); gl_Position.z=cz.z/cz.w*c.w; gl_PointSize=min(uMax,sz*2.*uPx/max(.2,-v.z)+.9)*step(.3,-v.z); if(sz<.0012)gl_Position=vec4(9.);
    }`, alphaToCoverage: true, fragmentShader: `varying vec3 vC; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=clamp((1.-r)/max(fwidth(r),1e-3)+.5,0.,1.); if(a<.02)discard; gl_FragColor=vec4(vC,a); }` }));
  ink.frustumCulled = false; scene.add(ink);
  const occ = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ colorWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, uniforms: { uCut: U.uCut }, vertexShader: COUPE + `void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(coupe(position),1.); }`, fragmentShader: `void main(){ gl_FragColor=vec4(1.); }` })); occ.renderOrder = -1; occ.matrixAutoUpdate = false; occ.frustumCulled = false; scene.add(occ);

  const warm = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial()); warm.geometry.setDrawRange(0, 0); warm.frustumCulled = false; scene.add(warm);

  /* --- pétales autour, pour sentir l'espace --- */
  const dn = small ? 130 : 300, dp = new Float32Array(dn * 3), dr = new Float32Array(dn); for (let i = 0; i < dn; i++) { const a = Math.random() * 6.3, r = 1.6 + Math.random() * 6; dp.set([Math.cos(a) * r, Math.sin(a) * r * .7, Math.random() * 20], i * 3); dr[i] = Math.pow(Math.random(), 5); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3)); dg.setAttribute("r", new THREE.BufferAttribute(dr, 1)); const DU = { uZ: { value: 0 }, uInk: U.uInk, uPx: U.uPx };
  DU.uT = U.uT;
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ uniforms: DU, vertexShader: `attribute float r; uniform float uZ,uPx,uT; varying float a; void main(){ vec3 p=position; float q=p.z*7.; p.z=mod(p.z+uZ,20.)-13.; p.y=mod(p.y-uT*(.12+.1*fract(q))+5.,10.)-5.; p.x+=.35*sin(uT*.6+q); a=q+uT*(.5+fract(q*3.)); vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=min(70.,((.03+.07*r))*uPx/max(.3,-v.z)); }`, fragmentShader: `uniform vec3 uInk; varying float a; void main(){ vec2 p=gl_PointCoord-.5; float c=cos(a),s=sin(a); p=mat2(c,s,-s,c)*p; p.x*=1.25+.9*abs(sin(a*.7)); float y=p.y+.5; float w=.36*sqrt(clamp(y,0.,1.))*sqrt(clamp(1.06-y,0.,1.))*1.7; if(abs(p.x)>w||(y>.86&&abs(p.x)<(y-.86)*.6))discard; gl_FragColor=vec4(uInk,1.); }` })); dust.frustumCulled = false; scene.add(dust);

  /* --- l'image nette qui se révèle comme une tache d'encre --- */
  const noise = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);} float fb(vec2 p){return n(p)*.55+n(p*2.3)*.28+n(p*5.1)*.17;}`;
  const planes = pics.map((im, i) => {
    const tex = new THREE.Texture(im); tex.needsUpdate = true; tex.colorSpace = THREE.NoColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const as = im.width / im.height, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / as, 24, 14), new THREE.ShaderMaterial({ side: 2, uniforms: { t: { value: tex }, a: { value: 0 }, dim: { value: 1 }, as: { value: as }, tm: small ? { value: 0 } : U.uT }, vertexShader: `varying vec2 u; uniform float tm; void main(){u=uv;vec3 p=position;p.z+=.012*sin(p.x*7.+tm*.9)+.004;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: noise + `varying vec2 u; uniform sampler2D t; uniform float a,as,dim; void main(){ vec2 g=gl_FrontFacing?u:vec2(1.-u.x,u.y); vec2 q=u*vec2(as,1.); float k=fb(q*4.+3.); if(k>a*1.25-.1)discard; vec2 e=min(u,1.-u)*vec2(as,1.); float r=(fb(q*13.)-.3)*.035+n(q*vec2(90.,90.))*.004; float d=min(e.x,e.y)-r, o=clamp(d/max(fwidth(d),1e-4)+.5,0.,1.); if(o<.02)discard; gl_FragColor=vec4(texture2D(t,g).rgb*dim*(gl_FrontFacing?1.:.45),o); }`, alphaToCoverage: true }));
    m.visible = false; m.userData = { as, w: CREATIONS[i] }; scene.add(m); return m;
  });
  /* --- les lettres de l'accueil, pleines quand tout est en place : une moitié de chaque côté de la coupe --- */
  const nomT = new THREE.CanvasTexture(shapes[0].nom.toile); nomT.anisotropy = 4; const NU = { t: { value: nomT }, a: { value: 1 }, uCut: U.uCut, uInk: U.uInk };
  const lettres = [-1, 1].map(cote => { const { l, h, z } = shapes[0].nom, m = new THREE.Mesh(new THREE.PlaneGeometry(l, h).translate(0, 0, z), new THREE.ShaderMaterial({ side: 2, uniforms: { ...NU, cote: { value: cote } }, vertexShader: `uniform float uCut,cote; varying vec2 u,q; void main(){ u=uv; q=position.xy; vec3 p=position; vec2 d=normalize(vec2(1.,.42)); p.xy+=d*cote*uCut+vec2(-d.y,d.x)*cote*abs(uCut)*.22; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`, fragmentShader: noise + `uniform sampler2D t; uniform float a,cote; uniform vec3 uInk; varying vec2 u,q; void main(){ if(dot(q,vec2(-.42,1.))*cote<0.||texture2D(t,u).a<.5||fb(q*3.5+4.)>a*1.25-.1)discard; gl_FragColor=vec4(uInk,1.); }` })); m.matrixAutoUpdate = false; m.frustumCulled = false; scene.add(m); return m; });
  /* extrait animé, si le fichier est présent */
  const wantLoop = (m, jouer = true) => { const u = m.userData; if (u.tried || calm || !u.w.boucle) return; u.tried = 1; const v = document.createElement("video"); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "auto", src: u.w.boucle }); v.addEventListener("playing", () => { const t = new THREE.VideoTexture(v); t.colorSpace = THREE.NoColorSpace; m.material.uniforms.t.value = t; }, { once: true }); u.v = v; if (jouer) v.play().catch(() => {}); };

  /* --- le tirage final : papier, trame, impact frames, coupe --- */
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4 }), rt2 = rt.clone(); /* la page qui part et celle qui arrive */
  const kj = document.createElement("canvas"); kj.width = 1024; kj.height = 512; { const x = kj.getContext("2d"); x.fillStyle = "#fff"; x.font = "470px Boku"; x.textAlign = "center"; x.fillText("撃", 256, 425); x.fillText("斬", 768, 425); }
  const P = { t: { value: rt.texture }, kj: { value: new THREE.CanvasTexture(kj) }, paper: { value: new THREE.Color() }, ink: { value: new THREE.Color() }, acc: { value: new THREE.Color() }, k: { value: 9 }, kind: { value: 0 }, seed: { value: 0 }, asp: { value: 1 }, c: { value: new THREE.Vector2(.5, .5) }, px: { value: 1 }, t2: { value: rt2.texture }, paper2: { value: new THREE.Color() }, ink2: { value: new THREE.Color() }, ouv: { value: 0 }, fil: { value: 0 }, pente: { value: 1 }, trait: { value: 0 }, sy: { value: .5 }, sh: { value: new THREE.Vector2() } };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, uniforms: P, vertexShader: `varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: noise + `
    varying vec2 u; uniform sampler2D t,t2,kj; uniform vec3 paper,ink,paper2,ink2,acc; uniform float k,kind,seed,asp,px,ouv,fil,pente,trait,sy; uniform vec2 c,sh;
    float lines(vec2 p,float inner,float dens){ float a=atan(p.y,p.x),r=length(p); float q=n(vec2(a*34.,seed))*.6+n(vec2(a*91.,seed+7.))*.4; float w=n(vec2(a*17.+40.,seed*3.)); return step(1.-dens,q)*smoothstep(inner+w*.3,inner+w*.3+.02,r)*step((1.-dens)+.10/(r*7.+.2),q); }
    float glyph(vec2 p,float s,float off){ vec2 g=p/s+.5; if(g.x<0.||g.x>1.||g.y<0.||g.y>1.)return 0.; return texture2D(kj,vec2((g.x+off)*.5,g.y)).a; }
    void main(){
      vec2 v=u+sh; vec2 dir=normalize(vec2(1.,.42)), pr=(u-vec2(.5,.52))*vec2(asp,1.); float side=dot(pr,vec2(-dir.y,dir.x));
      /* passage d'une page à l'autre : la page est tranchée, ses deux moitiés s'écartent, la suivante est derrière */
      vec3 pa=paper, ik=ink, s; vec2 dd=normalize(vec2(1.,.42*pente)), nn=vec2(-dd.y,dd.x), qq=(u-.5)*vec2(asp,1.); float sd=dot(qq,nn), bord=1.;
      if(ouv>0.){ float sg=sign(sd), e=abs(sd)-ouv+(fb(vec2(dot(qq,dd)*7.,3.))-.5)*.018*min(1.,ouv*30.); vec2 w=v-sg*(nn*ouv+dd*ouv*.3)/vec2(asp,1.), b=min(w,1.-w)*vec2(asp,1.); e=min(e,min(b.x+.012,b.y+.012)); bord=e; if(e>0.) s=texture2D(t,clamp(w,0.,1.)).rgb; else { s=texture2D(t2,v).rgb; pa=paper2; ik=ink2; } }
      else s=texture2D(t,v).rgb;
      vec3 col=s; float dif=distance(s,pa);
      /* trame de points dans le coin du papier */
      if(dif<.02){ vec2 g=mat2(.7071,.7071,-.7071,.7071)*(u*vec2(asp,1.)*px/9.); float tone=smoothstep(.62,1.5,length((u-vec2(.12,.95))*vec2(asp*.62,1.)))*.5; float d=length(fract(g)-.5); col=mix(pa,ik,(1.-smoothstep(tone-.06,tone+.06,d))*step(.03,tone)*mix(.5,.2,step(.5,ik.r))); }
      vec2 p=(u-c)*vec2(asp,1.);
      if(ouv>0.){ if(bord<=0.) col=mix(col,vec3(0.),.45*(1.-smoothstep(0.,.09,-bord))); else if(bord<.008) col=ink; }
      if(fil>.001){ float al=dot(qq,dd)/(asp*.62+.1); float w=(1.-al*al)*.011*fil+.0008; if(al<-1.+fil*2.1&&abs(al)<1.&&abs(sd)<w)col=mix(acc,vec3(1.),step(abs(sd),w*.5)); }
      /* trait de sabre de l'accueil */
      if(trait>.001){ vec2 q=(u-vec2(.5,sy))*vec2(asp,1.); float al=dot(q,dir)/(asp*.6), ac=abs(dot(q,vec2(-dir.y,dir.x))); float w=(1.-al*al)*.02*(1.-smoothstep(.45,1.,trait))+.0006; if(al<-1.+trait*4.&&abs(al)<1.&&ac<w)col=mix(vec3(.9,.06,.08),vec3(1.),step(ac,w*.45)); }
      if(k<6.){
        if(kind<.5){ float l=lines(p,.42+k*.09,.34-k*.05); col=mix(col,k<1.?ink:acc,l*step(k,4.)); }
        else {
          float sil=step(.16,dif), L=lines(p,k<3.?.2:.36+.1*(k-3.),k<3.?.52:.42-.09*(k-3.)), of=step(1.5,kind), sl=0.;
          if(of>.5){ sl=step(abs(side)+.006*n(vec2(dot(pr,dir)*30.,seed)),.05*(1.-abs(dot(pr,dir))/(asp*.62))); }
          float G=glyph(pr,k<2.?.92:1.02,of);
          if(k<1.) col=mix(ik,pa,max(max(sil,L),sl));
          else if(k<2.){ col=mix(acc,vec3(.02),max(L,sil*.0)); col=mix(col,vec3(.98),max(G,sl)); }
          else if(k<3.){ col=mix(vec3(.02),vec3(.98),max(L,sl)); col=mix(col,acc,G); }
          else col=mix(col,ik,L*step(k,5.));
        }
      }
      col+=(h(u*vec2(913.,717.)+seed)-.5)*.018; gl_FragColor=vec4(col,1.);
    }` }));
  const post = new THREE.Scene(); post.add(quad); const pc = new THREE.Camera();

  /* --- mise en page 3D selon l'écran --- */
  let vw = 1, H = 1, dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.75), asp = 1;
  const Z = 8.4;
  const resize = () => { const w = innerWidth, h = $("#scene").clientHeight || innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); rt.setSize(w * dpr, h * dpr); rt2.setSize(w * dpr, h * dpr); asp = w / h; cam.aspect = asp; cam.updateProjectionMatrix(); H = 2 * Z * Math.tan(cam.fov * Math.PI / 360); vw = H * asp; U.uPx.value = h * dpr / (2 * Math.tan(cam.fov * Math.PI / 360)); U.uMax.value = (small ? 13 : 26) * dpr; U.uAsp.value = P.asp.value = asp; P.px.value = h * 1; measure(); };
  const e = new THREE.Euler(), q = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), ms = { x: 0, y: 0, tx: 0, ty: 0 };
  /* matrice d'une étape : i = étape, h = avancée de la pause (0..1) */
  function layout(i, h, t, out) {
    if (small && i !== C) h = .42; /* sur téléphone le décor est déjà posé quand il arrive : il ne tourne plus pendant la pause */
    const tall = asp < .95, sway = calm || small ? 0 : 1; /* au repos sur téléphone, rien ne flotte */ let x = 0, y = 0, z = 0, s = 1, rx = 0, ry = 0, rz = 0;
    const m = h - .5;
    if (i === 0) { s = tall ? Math.min(vw / 5.7, H / 7) : Math.min(vw / 7.4, H / 5.1); x = 0; y = tall ? H * .1 : H * .12; rx = .05; ry = -.2 + h * .4 + ms.x * .3 + Math.sin(t * .4) * .06 * sway; y += Math.sin(t * .8) * .03 * sway; }
    else if (i <= NW) { const a = boxA[i - 1]; s = tall ? Math.min(vw * .9, H * .46 * a) : Math.min(vw * .58, H * .74 * a); x = tall ? 0 : vw * .135; y = tall ? H * .14 : H * .01; const f = i % 2 ? 1 : -1; ry = f * (-.3 + h * .34); rx = f * .05 * (1 - 2 * h); rz = f * -.02; }
    else if (i === C) { s = tall ? vw / 4.6 : Math.min(vw / 6.8, H / 4.3); y = tall ? H * .16 : H * .245; rx = .12; ry = car.rot; z = -1.5 * s; }
    else if (i === K) { s = tall ? Math.min(vw / 6.4, H / 15) : Math.min(vw / 11, H / 5.6); x = tall ? -vw * .03 : vw * .27; y = tall ? H * .33 : -H * .02; rz = .5; ry = -.25 + m * .6; rx = .15 + Math.sin(t * .5) * .04 * sway; if (asp < 1.35 && !tall) { y = H * .24; s *= .8; x = vw * .05; } }
    else { s = tall ? Math.min(vw / 4, H * .4 / 3.9) : Math.min(vw / 7.6, H / 4.75); x = tall ? 0 : vw * .21; y = tall ? H * .225 : H * .045; ry = -.5 + h * .42 + Math.sin(t * .3) * .05 * sway; rx = .07; }
    if (i !== C) ry += ms.x * .16; rx += ms.y * .1;
    out.compose(v1.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), v2.setScalar(s)); return s;
  }
  /* coup de sabre : tout seul de temps en temps, ou au clic sur l'accueil */
  let clock = 0, sabre = 1e9; const frappe = d => { if (!calm) sabre = clock + d; };
  frappe(1.1); $("#scene").addEventListener("click", () => { if (active === 0 && clock - sabre > .5) frappe(0); });
  let ia = -1, chaud = 0, va = -1, de = 0;
  /* chaque forme garde sa mémoire graphique : changer de chapitre ne recopie plus rien */
  const packs = [], pack = i => packs[i] ||= (b => [[3, 0], [3, 3], [4, 6]].map(([n, o]) => new THREE.InterleavedBufferAttribute(b, n, o)))(new THREE.InterleavedBuffer(ensure(i), 10));
  const bind = i => { if (i === ia) return; ia = i; const p = pack(i); geo.setAttribute("position", p[0]); geo.setAttribute("aN", p[1]); geo.setAttribute("aC", p[2]); };
  /* prépare une page (un chapitre) et la dessine */
  function page(i, h, cible, dz) {
    const sh = ensure(i), n = night[i]; scene.background = paper[n]; U.uInk.value.copy(inkC[n]); U.sA.value = layout(i, h, clock, U.A.value);
    ink.visible = !!sh; if (sh) bind(i); occ.visible = !!(sh && sh.occ); if (occ.visible) { occ.geometry = sh.occ; occ.matrix.copy(U.A.value); occ.matrixWorldNeedsUpdate = true; }
    const c = clock - sabre; U.uCut.value = c < .07 || c > 2.6 || i !== 0 ? 0 : .27 * (c < .17 ? smooth((c - .07) / .1) : 1 - smooth((c - 1.55) / .9));
    lettres.forEach(m => { m.visible = i === 0; if (i === 0) { m.matrix.copy(U.A.value); m.matrixWorldNeedsUpdate = true; } });
    planes.forEach((m, j) => { const ring = i === C, sl = slot[j]; m.visible = ring || !!CH[i - 1]?.includes(j); if (!m.visible) return; m.matrixAutoUpdate = false; m.material.uniforms.a.value = 1;
      if (ring) { const rel = j * step + car.rot, to = NC < 7 ? rel - .42 * Math.sin(rel) : rel, th = to - car.rot /* peu de cartes : on rapproche les voisines du devant */, cw = Math.min(2.05, 1.3 * m.userData.as); q.setFromAxisAngle(v2.set(0, 1, 0), th); m.matrix.compose(v1.set(Math.sin(th) * 2.3, 0, Math.cos(th) * 2.3), q, v2.setScalar(cw)).premultiply(U.A.value); m.material.uniforms.dim.value = .3 + .7 * smooth((Math.cos(to) + .6) / 1.5); }
      else { m.matrix.compose(v1.set(sl.x, sl.y, sl.z), q.identity(), v2.setScalar(sl.w)).premultiply(U.A.value); m.material.uniforms.dim.value = 1; } m.matrixWorldNeedsUpdate = true; });
    cam.position.set(ms.x * .25, -ms.y * .15, Z + dz); renderer.setRenderTarget(cible); renderer.render(scene, cam);
  }

  /* --- impacts --- */
  let pol = -1, hitT = -9e9, lastBig = -9e9, side = -1;
  /* image d'impact, seulement quand on passe du papier à la nuit : fixe, sans secousse ni clignotement du menu */
  function hit(kind, color, now) { if (!fx || !kind || now - lastBig < 1100) return; lastBig = hitT = now; P.kind.value = kind; P.acc.value.set(color); P.seed.value = 7 + Math.floor(now) % 60; }
  const paper = [new THREE.Color("#f3f4f2"), new THREE.Color("#050505")], inkC = [new THREE.Color("#080808"), new THREE.Color("#f6f7f5")];

  let last = performance.now(), slow = 0, frames = 0, running = true;
  function frame(now) {
    if (!running) return; requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000), raw = now - last; last = now; clock += dt;
    if (trip) { trip.p = Math.min(1, trip.p + Math.min(dt, .034) / trip.T); const e = trip.p, q = e * e * e * (e * (e * 6 - 15) + 10); pos = trip.a + (trip.b - trip.a) * q; scrollTo(0, Math.round(pos)); if (e >= 1) trip = null; }
    else pos += (scrollY - pos) * (calm ? 1 : 1 - Math.exp(-dt * 6.5)); if (!trip && Math.abs(scrollY - pos) < .6) pos = scrollY;
    ms.x += (ms.tx - ms.x) * .07; ms.y += (ms.ty - ms.y) * .07;
    const w = where(pos), a = Math.min(Math.floor(w.s), chapters.length - 1), f = w.s - a, b = Math.min(a + 1, chapters.length - 1);
    if (a !== va) { de = a >= va ? 0 : 1; va = a; } if (f === 0) de = 0;
    /* av : avancée du passage dans le sens où l'on défile, de = 1 quand on remonte */
    const av = f === 0 ? 0 : de ? 1 - f : f, part = de ? b : a, vers = de ? a : b;
    setActive(Math.abs(where(scrollY).s - Math.round(w.s)) > .45 ? -1 : f < (trip ? .02 : .1) ? a : f > (trip ? .995 : .93) ? b : -1); /* le texte n'apparaît qu'une fois la page posée */
    const near = f === 0 ? a : Math.abs(av - .13) < .03 && (side === a || side === b) ? side : av < .13 ? part : vers, first = side < 0;
    if (near !== side) { const up = Math.max(near, side), dn = Math.min(near, side); side = near; const p = night[near];
      if (!first) { const col = near >= 1 && near <= NW ? CREATIONS[CH[near - 1][0]].couleur : "#e8202a"; if (Math.abs(up - dn) > 1 || p !== pol) hit(up === K && dn === C ? 2 : p !== pol ? 1 : 0, col, now); else if (near <= NW && near) hit(0, col, now); }
      pol = p; }
    root.classList.toggle("night", !!night[av > .5 ? vers : f === 0 ? a : part]);
    P.paper.value.copy(paper[night[part]]); P.ink.value.copy(inkC[night[part]]); P.paper2.value.copy(paper[night[vers]]); P.ink2.value.copy(inkC[night[vers]]);
    /* carrousel : la molette et la souris font tourner l'anneau, qui se cale sur la carte la plus proche */
    car.h = a === C ? (f > 0 ? 1 : w.h) : b === C ? 0 : car.h; const tot = car.off - car.h * step * (NC - 1); car.rot += ((car.drag ? tot : Math.round(tot / step) * step) - car.rot) * (1 - Math.exp(-dt * (car.drag ? 18 : 7)));
    if (a === C || b === C) showFront(((Math.round(-car.rot / step) % NC) + NC) % NC);
    U.uT.value = clock; { const c = clock - sabre; P.trait.value = f === 0 && a === 0 && c > 0 && c < .34 ? c / .34 : 0; if (c > 7) frappe(0); }
    if (f === 0 && !trip && CH[a] && frames % 20 === 0) CH[a].forEach(i => wantLoop(planes[i], false));
    planes.forEach((m, i) => { const k = CH.findIndex(c => c.includes(i)) + 1, vu = a === C || k === a || (f > 0 && (b === C || k === b)); if (vu) wantLoop(m); const v = m.userData.v; if (v) { if (vu && v.paused) v.play().catch(() => {}); else if (!vu && !v.paused) v.pause(); } });
    DU.uZ.value = (a + smooth(f)) * 9 + clock * .12;
    const o = clamp((av - .13) / .8); P.ouv.value = f === 0 ? 0 : o * o * (2.2 - 1.2 * o) * .95; P.fil.value = av > 0 && o < .25 ? smooth(clamp((av - .03) / .1)) : 0; P.pente.value = a % 2 ? -1 : 1;
    /* temps d'animation par images tenues, comme en animation */
    const el = now - hitT, st = el < 65 ? 0 : el < 150 ? 1 : el < 240 ? 2 : 9; P.k.value = P.kind.value > .5 ? st : 9;
    if (el > 260 && f > 0) P.acc.value.set(b >= 1 && b <= NW ? CREATIONS[CH[b - 1][0]].couleur : "#e8202a"); /* couleur de la lame ; plus aucune secousse */
    /* une seule page au repos, deux pendant le passage : celle qui arrive avance depuis le fond */
    if (f > 0 && o > 0) page(vers, vers === a ? 1 : 0, rt2, 2.6 * (1 - o) * (1 - o));
    page(part, f === 0 ? w.h : part === a ? 1 : 0, rt, -1.1 * o);
    v1.setFromMatrixPosition(U.A.value); if (part === 0) P.sy.value = .5 + v1.y / H; P.c.value.set(.5 + v1.x / vw, .5 + v1.y / H); renderer.setRenderTarget(null); renderer.render(post, pc);
    /* appareil lent : on allège tout seul */
    if (++frames > 30 && !document.hidden) { slow = slow * .95 + raw * .05; if (slow > 45 && frames > 90 && !trip && f === 0) { frames = 0; slow = 16; if (dpr > 1.35) { dpr = 1.35; resize(); } else if (geo.drawRange.count > N * .5) geo.setDrawRange(0, Math.floor(N * .5)); } }
    if (late.length && frames > 4 && f === 0 && !trip) { const i = NW + 1 + [0, 1, 2].findIndex(j => !shapes[NW + 1 + j]); if (i > NW) ensure(i);
      /* puis chaque forme est envoyée à la carte graphique en avance, à l'arrêt, une à la fois */
      else if (chaud < shapes.length && shapes[chaud] === false) chaud++; else if (chaud < shapes.length) { const p = pack(chaud++); warm.geometry.setAttribute("position", p[0]); warm.geometry.setAttribute("aN", p[1]); } }
  }
  let sy = scrollY; addEventListener("scroll", () => { const y = scrollY; if (Math.abs(y - sy) < 6) return; sy = y; }, { passive: true });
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
