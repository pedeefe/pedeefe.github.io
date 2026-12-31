// Pedeefe: portada animada. WebGL2 sin librerías. Todo el dibujo es propio y se calcula aquí.
{
const cv = document.getElementById('cielo'), hero = document.getElementById('portada');
const quiet = matchMedia('(prefers-reduced-motion:reduce)');
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });

// ---------- Escenas: cada figura es algo que hace Pedeefe ----------
const EN = document.documentElement.lang === 'en';
const base = hero.dataset.base || '';
const SCENES = EN ? [
  ['Loose pages', 'Organize pages', 'organize.html'], ['A single PDF', 'Merge and compress', 'merge-compress.html'],
  ['Signed', 'Edit and sign', 'edit-sign.html'], ['Locked with a password', 'Add a password', 'password.html'],
  ['Light enough to send', 'Compress', 'merge-compress.html']
] : [
  ['Hojas sueltas', 'Organizar páginas', 'organizar.html'], ['Un solo PDF', 'Juntar y comprimir', 'juntar.html'],
  ['Ya firmado', 'Editar y firmar', 'editar.html'], ['Protegido con contraseña', 'Poner contraseña', 'contrasena.html'],
  ['Ligero para mandarlo', 'Comprimir', 'juntar.html']
];
const $ = i => document.getElementById(i);
let cur = 0, auto = !quiet.matches, playing = !quiet.matches, wait = 0;
const caption = () => {
  $('escena').textContent = SCENES[cur][0];
  $('abrir').textContent = SCENES[cur][1] + ' →';
  $('abrir').href = base + SCENES[cur][2];
};
caption();

if (!gl) { hero.classList.add('sin3d'); }
else {
const small = Math.min(screen.width, innerWidth) < 700;
const N = small ? 30000 : 64000;

// ---------- Figuras ----------
let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
const G = () => (R() + R() + R() - 1.5) * .8;
const pick = a => a[Math.floor(R() * a.length)];
const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const seg = (pts) => { // punto al azar sobre una línea quebrada, parejo por longitud
  const L = []; let T = 0;
  for (let i = 1; i < pts.length; i++) { T += Math.hypot(...pts[i].map((v, k) => v - pts[i - 1][k])); L.push(T); }
  return () => { const r = R() * T, i = L.findIndex(l => l >= r), a = pts[i], b = pts[i + 1], q = (r - (i ? L[i - 1] : 0)) / (L[i] - (i ? L[i - 1] : 0)); return a.map((v, k) => v + (b[k] - v) * q); };
};
const smooth = (p, n = 14) => { // curva suave que pasa por los puntos
  const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    for (let j = 0; j < n; j++) { const t = j / n; o.push(b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } }
  o.push(p[p.length - 1]); return o;
};
// Hoja carta con esquina doblada. Devuelve [x, y, tono, brillo]; tono 0 rojo, .5 rosa, 1 blanco
const W = .85, H = 1.1, F = .36;
const border = seg([[-W, -H], [W, -H], [W, H - F], [W - F, H], [-W, H], [-W, -H]]);
const fold = seg([[W - F, H], [W - F, H - F], [W, H - F]]);
const page = (rows) => {
  const r = R();
  if (r < .34) { const [x, y] = border(); return [x + G() * .012, y + G() * .012, .95, 1.25]; }
  if (r < .40) { const [x, y] = fold(); return [x + G() * .01, y + G() * .01, .8, 1.1]; }
  if (r < .78 && rows.length) { const [y, x0, x1] = pick(rows); const x = x0 + R() * (x1 - x0); if (Math.sin(x * 23 + y * 51) > .72) return [x, y - .5 * R() * .02, .3, .15]; return [x, y + G() * .016, .62, .95]; }
  let x, y; do { x = (R() * 2 - 1) * W; y = (R() * 2 - 1) * H; } while (x - (W - F) + y - (H - F) > F);
  return [x, y, .42, .85];
};
const ROWS = []; for (let i = 0; i < 9; i++) ROWS.push([.62 - i * .17, -.6, i % 4 === 3 ? .1 : i ? .6 : .2]);

const loose = (() => {
  const S = []; for (let i = 0; i < 13; i++) { const a = i * 2.399, r = i ? .95 + (i % 4) * .42 : 0;
    S.push({ c: [Math.cos(a) * r * 1.15, 1.85 + Math.sin(i * 1.9) * 1.0 + (i ? 0 : .1), Math.sin(a) * r * .9], k: i ? .36 + (i * 7 % 5) * .055 : .74, a: (i * 1.7) % 1.6 - .8, b: i ? (i * 2.3) % 2.2 - 1.1 : .35, d: i ? (i * 1.3) % 1.1 - .5 : -.12, w: .25 + (i % 3) * .16 }); }
  const area = S.map(o => Math.pow(o.k, 1.5)), T = area.reduce((a, b) => a + b);
  return () => {
    let r = R() * T, i = 0; while ((r -= area[i]) > 0 && i < S.length - 1) i++;
    const o = S[i]; let [x, y, t, b] = page(ROWS), z = Math.sin(x * 1.5 + y * .9) * o.w; // papel curvado
    [x, y] = rot(x, y, o.d); [x, z] = rot(x, z, o.b); [y, z] = rot(y, z, o.a);
    return [o.c[0] + x * o.k, o.c[1] + y * o.k, o.c[2] + z * o.k, t, b, ...o.c, .34];
  };
})();

const PK = 1.18, PY = 1.88; // tamaño y altura de la hoja principal
const front = (x, y, z, t, b) => [x * PK, PY + y * PK, z * PK, t, b, 0, PY, 0, .1];
const merged = (() => {
  const P = seg(smooth([[-.2, -.52], [-.2, -.1], [-.2, .3], [-.2, .42]]));
  const bowl = () => { const a = R() * 6.2832; return [.06 + Math.cos(a) * .27, .17 + Math.sin(a) * .27]; };
  const rows = [[-.7, -.5, .5], [-.84, -.5, .22], [.78, -.6, .1]];
  return () => {
    const r = R();
    if (r < .24) { const [x, y] = R() < .4 ? P() : bowl(); return front(x + G() * .085, y + G() * .085, .05 + G() * .05, .55 + R() * .45, 2.2); }
    if (r < .62) { const [x, y, t, b] = page(rows); return front(x, y, .04 + .04 * Math.sin(x * 2), t, b); }
    const k = r < .83 ? 1 : 2, [px, py, t, b] = page(k === 1 ? ROWS : []), [x, y] = rot(px, py, .17 * k);
    return front(x - .24 * k, y + .04 * k, -.24 * k, t * .55, b * .75);
  };
})();

const signed = (() => {
  const sig = seg(smooth([[-.62, -.62], [-.5, -.3], [-.36, -.12], [-.33, -.36], [-.46, -.72], [-.28, -.6], [-.16, -.42], [-.13, -.62], [0, -.44], [.04, -.62], [.16, -.44], [.2, -.6], [.36, -.36], [.34, -.62], [.52, -.52], [.66, -.46]]));
  const under = seg(smooth([[-.55, -.82], [0, -.76], [.6, -.84]]));
  const rows = ROWS.slice(0, 5).map(r => [r[0] + .16, r[1], r[2]]);
  const d = [.42, .8, .42]; // dirección de la pluma
  return () => {
    const r = R();
    if (r < .2) { const [x, y] = sig(); return front(x + G() * .018, y + G() * .018, .09, .75 + R() * .25, 2.6); }
    if (r < .23) { const [x, y] = under(); return front(x, y + G() * .01, .08, .3, 1); }
    if (r < .42) { // pluma
      const h = Math.pow(R(), .85) * 1.45, a = (R() < .6 ? Math.floor(R() * 8) : R() * 8) * .7854, w = h < .24 ? .015 + h * .32 : h > 1.36 ? .065 : .092, ring = Math.abs(h - .27) < .02 || Math.abs(h - .98) < .015;
      const u = [Math.cos(a) * w, Math.sin(a) * w];
      return front(.66 + d[0] * h + u[0] * .88, -.44 + d[1] * h - u[0] * .46, .12 + d[2] * h + u[1], ring ? 1 : h < .24 ? .95 : .55, ring ? 2 : 1);
    }
    const [x, y, t, b] = page(rows); return front(x, y, .05 * Math.sin(x * 2), t, b);
  };
})();

const lock = (() => {
  const w = 1.02, h = .8, d = .36, cy = 1.3, rr = .2;
  const round = (x, y) => { const qx = Math.max(Math.abs(x) - (w - rr), 0), qy = Math.max(Math.abs(y) - (h - rr), 0), l = Math.hypot(qx, qy); return l > rr ? [Math.sign(x) * (w - rr + qx * rr / l), Math.sign(y) * (h - rr + qy * rr / l)] : [x, y]; };
  const rim = () => { const a = R() * 2 * (w + h); return round(...(a < w ? [(R() * 2 - 1) * w, R() < .5 ? h : -h] : [R() < .5 ? w : -w, (R() * 2 - 1) * h])); };
  const at = (x, y, z, t, b) => [x, cy + y, z, t, b, 0, 1.9, 0, .1];
  return () => {
    const r = R(), f = R() < .72 ? 1 : -1;
    if (r < .2) { const [x, y] = rim(); return at(x + G() * .015, y + G() * .015, f * d, .95, 1.3); }
    if (r < .3) { const [x, y] = rim(); return at(x, y, (R() * 2 - 1) * d, .4, .7); }
    if (r < .42) { // ojo de la cerradura
      const q = R(); if (q < .55) { const a = R() * 6.2832; return at(Math.cos(a) * .19, .1 + Math.sin(a) * .19, d + .02, 1, 1.9); }
      const y = R(); return at((R() < .5 ? -1 : 1) * (.06 + y * .05), -.08 - y * .32, d + .02, 1, 1.7); }
    if (r < .62) { const row = Math.floor(R() * 8), y = .6 - row * .17, x = (R() * 2 - 1) * .8; if (Math.hypot(x, y + .05) < .42) return at(x * 1.02, y, f * d, .1, .3); return at(x, y + G() * .014, f * d, .3, .9); }
    if (r < .72) return at(...round((R() * 2 - 1) * w, (R() * 2 - 1) * h), f * d, .12, .5);
    // arco
    const q = R(), a = (R() < .6 ? Math.floor(R() * 9) / 9 : R()) * 6.2832, tr = .125; let x, y, nx, ny;
    const Ls = .42, tot = Math.PI * .58 + 2 * Ls, l = q * tot;
    if (l < Ls) { x = -.58; y = l; nx = -1; ny = 0; } else if (l > tot - Ls) { x = .58; y = tot - l; nx = 1; ny = 0; } else { const th = Math.PI - (l - Ls) / .58; nx = Math.cos(th); ny = Math.sin(th); x = nx * .58; y = Ls + ny * .58; }
    return at(x + nx * Math.cos(a) * tr, h + y + ny * Math.cos(a) * tr, Math.sin(a) * tr, .6 + .4 * Math.cos(a), 1.1);
  };
})();

const plane = (() => {
  // nariz, puntas de las alas, cola y quilla
  const n = [1.75, .32, 0], a = [-1.35, .42, 1.12], b = [-1.35, .42, -1.12], m1 = [-1.2, .1, .16], m2 = [-1.2, .1, -.16], k = [-1.0, -.55, 0];
  const tris = [[n, a, m1], [n, a, m1], [n, b, m2], [n, b, m2], [n, m1, k], [n, m2, k]];
  const E = [seg([n, a, m1, n]), seg([n, b, m2, n]), seg([n, k]), seg([m1, k, m2])];
  const at = (p, t, br) => { let [x, y, z] = p; [y, z] = rot(y, z, .5); [x, z] = rot(x, z, .42); [x, y] = rot(x, y, .2); return [x * 1.08, 2.1 + y * 1.08, z * 1.08, t, br, 0, 2.1, 0, .2]; };
  return () => {
    const r = R();
    if (r < .34) return at(E[[0, 0, 0, 1, 1, 1, 2, 3][Math.floor(R() * 8)]]().map(v => v + G() * .012), 1, 1.35);
    if (r < .78) { const [p, q, t] = pick(tris); let u = R(), v = R(); const line = R() < .62; if (line) v = (Math.floor(R() * 9) + .5) / 9; // renglones que van a la nariz
      const f = Math.sqrt(u); return at(p.map((c, i) => c + (q[i] + (t[i] - q[i]) * v - c) * f), line ? .55 : .25, line ? .9 : .5); }
    // estela
    const L = Math.floor(R() * 5), u = Math.pow(R(), 1.5), x = -1.3 - u * 3.6, z = (L - 2) * .5 * (1 + u * .5), sp = u * .16;
    return at([x + G() * .02, .3 - u * .25 + Math.sin(u * 7 + L * 1.4) * .22 * u + G() * sp, z + Math.sin(u * 5 + L) * .2 * u + G() * sp], .5 - u * .5, 1.1 * (1 - u * .8));
  };
})();

// ---------- Sombreadores ----------
const V2 = `#version 300 es
in vec2 q;out vec2 v;void main(){v=q*.5+.5;gl_Position=vec4(q,0,1);}`;
const HEAD = `#version 300 es
precision highp float;
#define T uTime
uniform float uTime;`;
const BG = HEAD + `
uniform vec3 uEye;uniform mat3 uCam;uniform vec2 uShift,uTan;uniform vec4 uRip[4];uniform float uGlow,uYaw;in vec2 v;out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 sky(vec3 d,float fine){
  float y=max(d.y,0.),cy=cos(uYaw),sy=sin(uYaw),ra=atan(d.x*cy-d.z*sy,-d.x*sy-d.z*cy),az=ra-uYaw*.6;
  vec3 c=mix(vec3(.120,.006,.020),vec3(.016,.002,.009),smoothstep(0.,.42,y));
  c+=vec3(.62,.06,.05)*exp(-y*24.)*(.30+.70*exp(-ra*ra*2.2));
  if(fine>0.){float cl=fbm(vec2(az*2.2+T*.012,y*9.-T*.008));
  c+=vec3(.30,.022,.045)*smoothstep(.42,.85,cl)*exp(-y*4.);
  c+=vec3(.16,.008,.045)*smoothstep(.45,.85,fbm(vec2(az*1.3-3.,y*3.+T*.01)))*smoothstep(.05,.5,y);
  vec2 g=vec2(az*34.,d.y*38.),i=floor(g),f=fract(g)-.5;float r=h(i);vec2 k=vec2(h(i+3.1),h(i+9.7))-.5;
    float st=smoothstep(.09,.0,length(f-k*.7))*step(.86,r);c+=vec3(1.,.82,.8)*st*(.35+.65*sin(T*(.6+r*2.)+r*40.)*.5+.3)*smoothstep(.03,.25,y);}
  return c;}
vec2 wave(vec2 p){vec2 g=vec2(0);float a=.5,f=1.1;for(int i=0;i<9;i++){float t=float(i)*1.31+.4;vec2 d=vec2(cos(t*2.),sin(t*2.));float w=dot(p,d)*f+T*(.55+.22*float(i))+n(p*f*.4+float(i))*3.;g+=d*cos(w)*a;f*=1.62;a*=.86;}return g;}
void main(){
  vec3 rd=normalize(uCam*vec3((v*2.-1.-uShift)*uTan,-1.));
  vec3 c;
  if(rd.y>-.0008)c=sky(rd,1.);
  else{
    float t=-uEye.y/rd.y;vec3 p=uEye+rd*t;float far=exp(-t*.045);
    vec2 g=wave(p.xz*1.35)*.115*mix(.25,1.,far);
    for(int i=0;i<4;i++){float age=T-uRip[i].z;if(uRip[i].w>0.&&age<5.){vec2 r=p.xz-uRip[i].xy;float d=length(r)+1e-3,k=d-age*1.5;g+=r/d*cos(k*13.)*exp(-k*k*5.)*exp(-age*.8)*.34;}}
    vec3 nn=normalize(vec3(-g.x,1.,-g.y)),r=reflect(rd,nn);r.y=abs(r.y);
    float fr=.05+.95*pow(1.-max(dot(-rd,nn),0.),4.);
    c=vec3(.012,.001,.006)+sky(r,0.)*fr*.85;
    // la figura alumbra el agua
    float l=max(dot(r.xz,r.xz),1e-4),s=max(dot(-p.xz,r.xz)/l,0.);vec3 q=p+r*s;float d=length(q.xz);
    float lit=exp(-d*d*2.2)*smoothstep(4.3,2.2,q.y)*smoothstep(-.1,.4,q.y);
    c+=vec3(1.,.40,.36)*lit*(.10+1.5*smoothstep(.50,.86,n(vec2(p.x*7.+g.x*9.,p.z*24.-T*.9))*.6+n(vec2(p.x*17.-T*.5,p.z*51.))*.4))*uGlow;
    c+=vec3(.40,.03,.05)*exp(-dot(p.xz,p.xz)*.16)*.22*uGlow;
    c=mix(sky(normalize(vec3(rd.x,.004,rd.z)),0.)*.9,c,clamp(far*1.25,0.,1.));
  }
  vec3 dc=normalize(vec3(0.,1.9,0.)-uEye);float ha=acos(clamp(dot(rd,dc),-1.,1.));
  c+=vec3(.60,.05,.08)*exp(-ha*ha*9.)*.10*uGlow*(rd.y>0.?1.:exp(rd.y*14.));
  o=vec4(c,1);}`;
const PV = HEAD + `
layout(location=0)in vec4 a;layout(location=1)in vec4 ac;layout(location=2)in vec4 b;layout(location=3)in vec4 bc;layout(location=4)in vec2 e;layout(location=5)in float b0;layout(location=6)in float b1;
uniform vec3 uEye;uniform mat3 uCam;uniform vec2 uShift,uTan,uTap;uniform float uU,uMir,uPx,uAsp,uTapT,uGain;out vec4 vc;
vec3 live(vec4 p,vec4 c){vec3 l=p.xyz-c.xyz;float ph=dot(c.xyz,vec3(3.1,1.7,5.3)),f=c.w;
  float r=sin(T*.62+ph)*f,s=sin(T*.47+ph*1.7)*f*.7;
  l.xz=mat2(cos(r),-sin(r),sin(r),cos(r))*l.xz;l.yz=mat2(cos(s),-sin(s),sin(s),cos(s))*l.yz;
  l+=c.xyz;l.y+=sin(T*.8+ph)*.07*(1.+f*1.4);l.z+=sin(l.x*2.+T*1.1+ph)*.03;return l;}
void main(){
  float m=clamp(uU*1.7-e.x*.7,0.,1.);m=m*m*(3.-2.*m);
  vec3 p=mix(live(a,ac),live(b,bc),m);float air=4.*m*(1.-m);
  float an=air*(.5+e.y*1.1);vec2 z=p.xz;p.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*z*(1.+air*.28);
  p+=air*.34*vec3(sin(p.y*3.+e.y*19.),cos(p.x*2.7+e.x*23.)+.4,sin(p.x*3.3+e.y*31.));
  float t=mix(a.w,b.w,m),br=mix(b0,b1,m);
  float loose=step(.93,e.y);if(loose>0.){float k=fract(T*.07+e.x*7.);p+=vec3(sin(e.x*90.+T*.3),1.1+sin(e.x*50.),cos(e.x*70.+T*.2))*k*.75;br*=(1.-k)*smoothstep(0.,.1,k)*1.3;}
  if(uMir>0.){p.y=-p.y;float dp=.02-p.y*.028;p.x+=(sin(p.y*21.+T*2.1)+sin(p.y*47.-T*3.)*.7)*dp+(e.y-.5)*dp*2.;if(p.y>0.)br=0.;}else if(p.y<0.)br=0.;
  vec3 w=(p-uEye)*uCam;float d=-w.z;vec2 s=w.xy/uTan/d+uShift;
  float ag=T-uTapT;if(ag<2.5){vec2 k=(s-uTap)*vec2(uAsp,1.);float l=length(k)+1e-3,q=l-ag*.95;float f=exp(-q*q*34.)*exp(-ag*1.6);s+=k/l*f*.13/vec2(uAsp,1.);br*=1.+f*2.;}
  gl_Position=vec4(s,0.,1.);
  float tw=.72+.5*sin(T*(1.+e.x*3.)+e.y*60.);float big=step(.985,e.x);
  gl_PointSize=clamp((1.5+e.y*1.4+big*5.)*uPx*6.6/d,1.,40.);
  vec3 c=t<.5?mix(vec3(1.,.10,.13),vec3(1.,.42,.44),t*2.):mix(vec3(1.,.42,.44),vec3(1.,.93,.90),t*2.-1.);
  vc=vec4(c*br*tw*uGain*(1.+big*.5)*(1.+air*.35)*smoothstep(11.5,5.,d)*(uMir>0.?.30*exp(p.y*.35):1.),1.);}`;
const PF = `#version 300 es
precision mediump float;in vec4 vc;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;o=vec4(vc.rgb*(exp(-d*4.5)-.011),1.);}`;
const BL = `#version 300 es
precision highp float;uniform sampler2D t;uniform vec2 d;uniform float k;in vec2 v;out vec4 o;void main(){vec3 c=vec3(0);float s=0.;for(int i=-6;i<=6;i++){float w=exp(-float(i*i)/14.);c+=max(texture(t,v+d*float(i)).rgb-k,0.)*w;s+=w;}o=vec4(c/s,1.);}`;
const CO = `#version 300 es
precision highp float;uniform sampler2D t,g;uniform float uTime,uQ;uniform vec2 uRes;uniform vec4 uBox[5];uniform vec2 uGl[5];in vec2 v;out vec4 o;
// vidrio: distancia al borde de cada botón; cerca del borde dobla la escena como un lente
float sd(vec2 p,vec2 h,float r){vec2 k=abs(p)-h+r;return min(max(k.x,k.y),0.)+length(max(k,0.))-r;}
void main(){
  vec2 f=gl_FragCoord.xy,off=vec2(0);float in_=0.,edge=0.,dark=1.,lift=0.;
  for(int i=0;i<5;i++){vec2 h=uBox[i].zw,p=f-uBox[i].xy;if(h.x<1.)continue;float r=uGl[i].x,d=sd(p,h,r);if(d>=0.)continue;
    vec2 n=vec2(sd(p+vec2(1,0),h,r)-sd(p-vec2(1,0),h,r),sd(p+vec2(0,1),h,r)-sd(p-vec2(0,1),h,r));n/=max(length(n),1e-3);
    float bz=min(h.y,20.*uQ),e=clamp(1.+d/bz,0.,1.),k=1.-sqrt(max(1.-e*e,0.)),a=smoothstep(0.,1.5,-d);
    off-=n*k*bz*1.9;in_=max(in_,a);edge=max(edge,k*(.35+.65*abs(dot(n,vec2(-.55,.83)))));
    dark*=mix(1.,uGl[i].y,a);lift+=a*(i==0?.015:.07);}
  vec3 c;
  if(in_>0.){c=vec3(0);float w=0.,ro=fract(sin(dot(f,vec2(12.9898,78.233)))*43758.5453)*6.2832;
    for(int i=0;i<14;i++){float j=float(i),l=sqrt((j+.5)/14.)*7.*uQ;vec2 s=vec2(cos(j*2.4+ro),sin(j*2.4+ro))*l;
      c+=vec3(texture(t,(f+off*1.10+s)/uRes).r,texture(t,(f+off+s)/uRes).g,texture(t,(f+off*.90+s)/uRes).b);w+=1.;}
    c=c/w+texture(g,(f+off)/uRes).rgb*1.15;}
  else c=texture(t,v).rgb+texture(g,v).rgb*1.15;
  c=c*(1.+c*.12)/(1.+c*.62);c*=1.25;c=pow(max(c,0.),vec3(.80));
  c=c*dark+vec3(1.,.90,.90)*(lift+edge*in_*.20);
  vec2 q=v-.5;c*=1.-dot(q,q)*.55;c+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;o=vec4(c,1);}`;

const prog = (v, f) => { const p = gl.createProgram(); for (const [t, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, src); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u }; };

let ok = true, bg, pt, bl, co;
try { bg = prog(V2, BG); pt = prog(PV, PF); bl = prog(V2, BL); co = prog(V2, CO); } catch (err) { console.error(err); ok = false; hero.classList.add('sin3d'); }

if (ok) {
hero.classList.add('con3d');
const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
const quad = gl.createVertexArray(); gl.bindVertexArray(quad); buf(new Float32Array([-1, -1, 3, -1, -1, 3])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
// por partícula y figura: x y z tono · centro xyz y vuelo · brillo
const shapes = [loose, merged, signed, lock, plane].map(f => { const d = new Float32Array(N * 9); for (let i = 0; i < N; i++) { const p = f(); d.set([p[0], p[1], p[2], p[3], p[5], p[6], p[7], p[8], p[4]], i * 9); } return buf(d); });
const sd = new Float32Array(N * 2); for (let i = 0; i < N * 2; i++) sd[i] = Math.random(); const seeds = buf(sd);
const cloud = gl.createVertexArray(); gl.bindVertexArray(cloud); for (let i = 0; i < 7; i++) gl.enableVertexAttribArray(i);
gl.bindBuffer(gl.ARRAY_BUFFER, seeds); gl.vertexAttribPointer(4, 2, gl.FLOAT, false, 0, 0);
const link = (A, B) => { gl.bindVertexArray(cloud); for (const [b, l, c, k] of [[shapes[A], 0, 1, 5], [shapes[B], 2, 3, 6]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(c, 4, gl.FLOAT, false, 36, 16); gl.vertexAttribPointer(k, 1, gl.FLOAT, false, 36, 32); } };
link(0, 0);

const hdr = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
const target = () => ({ t: gl.createTexture(), f: gl.createFramebuffer() });
const fit = (o, w, h) => { o.w = w; o.h = h; gl.bindTexture(gl.TEXTURE_2D, o.t); hdr ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0); };
const A = target(), B = target(), C = target();
let q = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.6), cw = 0, ch = 0, wide = true, room = .4, mid = -.3; // hueco libre entre el texto y los botones (celular)
const size = () => { cw = cv.clientWidth; ch = cv.clientHeight; if (!cw || !ch) return; wide = matchMedia('(min-width:820px),(min-width:560px) and (max-height:500px)').matches; const b = cv.getBoundingClientRect(), y0 = hero.querySelector(wide ? '.top' : '.acciones').getBoundingClientRect().bottom - b.top, y1 = hero.querySelector('.mando').getBoundingClientRect().top - b.top; room = Math.max(y1 - y0, 200) / ch; mid = 1 - (y0 + y1) / ch; const w = cv.width = Math.round(cw * q), h = cv.height = Math.round(ch * q); fit(A, w, h); fit(B, w >> 2, h >> 2); fit(C, w >> 2, h >> 2); if (!raf) draw(); };

// ---------- Cámara y estado ----------
let yaw = -.28, pitch = .06, vy = 0, tyaw = yaw, tp = pitch, u = 1, clock = 3, last = 0, raf = 0, seen = true, glow = 1, tap = [0, 0, -99], slow = 0, frames = 0;
const rip = new Float32Array(16).map((_, i) => i % 4 === 2 ? -99 : 0); let ri = 0;
let view;
const camera = () => {
  const dist = wide ? 7.9 : 8.3, cp = Math.cos(pitch), eye = [Math.sin(yaw) * cp * dist, 1.55 + Math.sin(pitch) * dist, Math.cos(yaw) * cp * dist];
  const f = [-eye[0], 1.72 - eye[1], -eye[2]], l = Math.hypot(...f); f.forEach((_, i) => f[i] /= l);
  const r = [-f[2], 0, f[0]], rl = Math.hypot(...r); r[0] /= rl; r[2] /= rl;
  const up = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const asp = cw / ch, ty = wide ? Math.max(.25 / room, .5 / asp) : Math.max(.2 / room, .265 / asp);
  view = { eye, cam: [...r, ...up, -f[0], -f[1], -f[2]], tan: [ty * asp, ty], shift: [wide ? .42 : 0, mid], asp };
};
// Botones de vidrio: Safari no deja doblar el fondo con CSS, así que el lente se dibuja aquí, justo debajo de cada botón
const GLASS = [['.placa', .5], ['#cambiar', .85], ['#pausa', .85], ['.empezar', .8], ['.lang', .8]].map(([s, d]) => [hero.querySelector(s), d]);
const box = new Float32Array(20), gls = new Float32Array(10);
const glass = () => {
  const o = cv.getBoundingClientRect(), k = A.h / o.height;
  GLASS.forEach(([n, d], i) => { const b = n.getBoundingClientRect(), hx = b.width * k / 2, hy = b.height * k / 2;
    box.set([(b.left - o.left) * k + hx, A.h - (b.top - o.top) * k - hy, hx, hy], i * 4); gls.set([Math.min(hx, hy), d], i * 2); });
  gl.uniform4fv(co.u.uBox, box); gl.uniform2fv(co.u.uGl, gls); gl.uniform2f(co.u.uRes, A.w, A.h); gl.uniform1f(co.u.uQ, k);
};
const draw = () => {
  if (!A.w || gl.isContextLost()) return; camera();
  const cu = o => { gl.uniform1f(o.u.uTime, clock); gl.uniform3fv(o.u.uEye, view.eye); gl.uniformMatrix3fv(o.u.uCam, false, view.cam); gl.uniform2fv(o.u.uShift, view.shift); gl.uniform2fv(o.u.uTan, view.tan); };
  gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, A.f); gl.viewport(0, 0, A.w, A.h);
  gl.useProgram(bg.p); cu(bg); gl.uniform4fv(bg.u.uRip, rip); gl.uniform1f(bg.u.uGlow, glow); gl.uniform1f(bg.u.uYaw, yaw); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(pt.p); cu(pt); gl.bindVertexArray(cloud);
  gl.uniform1f(pt.u.uU, u); gl.uniform1f(pt.u.uPx, A.h / (wide ? 900 : 1150)); gl.uniform1f(pt.u.uAsp, view.asp); gl.uniform2f(pt.u.uTap, tap[0], tap[1]); gl.uniform1f(pt.u.uTapT, tap[2]); gl.uniform1f(pt.u.uGain, small ? 1.5 : 1.3);
  for (const m of [1, 0]) { gl.uniform1f(pt.u.uMir, m); gl.drawArrays(gl.POINTS, 0, m ? N >> 1 : N); }
  gl.disable(gl.BLEND); gl.bindVertexArray(quad); gl.useProgram(bl.p); gl.activeTexture(gl.TEXTURE0); gl.viewport(0, 0, B.w, B.h);
  const pass = (from, to, x, y, k) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.bindTexture(gl.TEXTURE_2D, from.t); gl.uniform2f(bl.u.d, x, y); gl.uniform1f(bl.u.k, k); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  pass(A, B, 1 / B.w, 0, .42); pass(B, C, 0, 1 / B.h, 0); pass(C, B, 2.6 / B.w, 0, 0); pass(B, C, 0, 2.6 / B.h, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, A.w, A.h); gl.useProgram(co.p); glass(); gl.uniform1f(co.u.uTime, clock); gl.uniform1i(co.u.t, 0); gl.uniform1i(co.u.g, 1); gl.bindTexture(gl.TEXTURE_2D, A.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, C.t); gl.activeTexture(gl.TEXTURE0); gl.drawArrays(gl.TRIANGLES, 0, 3);
};
const tick = now => {
  raf = 0; const dt = Math.min((now - last) / 1000 || .016, .05), real = now - last; last = now; clock += dt;
  if (u < 1) u = Math.min(1, u + dt / 2.3);
  glow = 1 + Math.sin(Math.PI * u) * .5;
  if (!held) { tyaw += vy * dt; vy *= Math.exp(-dt * 2.2); }
  const sway = Math.sin(clock * .16) * .16;
  yaw += (tyaw + sway - yaw) * Math.min(1, dt * 5); pitch += (tp - pitch) * Math.min(1, dt * 5);
  if (auto && u === 1 && !held && (wait += dt) > 5.5) go(cur + 1);
  // si el equipo va lento, baja la resolución en vez de trabarse (30 cuadros es normal en modo de ahorro de batería)
  if (++frames > 20) slow += real > 42 && real < 400 ? 1 : slow > 0 ? -.5 : 0;
  if (slow > 24 && q > .7) { q *= .8; slow = 0; size(); }
  draw(); loop();
};
const loop = () => { if (!raf && playing && seen && !document.hidden) raf = requestAnimationFrame(tick); };
const go = i => { const n = (i + SCENES.length) % SCENES.length; link(cur, n); cur = n; u = 0; wait = 0; caption(); if (quiet.matches || !playing) { u = 1; draw(); } };

// ---------- Controles ----------
let held = null;
const mark = () => { const b = $('pausa'); b.setAttribute('aria-pressed', !playing); b.setAttribute('aria-label', EN ? (playing ? 'Pause animation' : 'Play animation') : (playing ? 'Pausar animación' : 'Reproducir animación')); b.classList.toggle('alto', !playing); };
$('cambiar').onclick = () => go(cur + 1);
$('pausa').onclick = () => { playing = !playing; if (playing) auto = true; else if (u < 1) { u = 1; draw(); } mark(); last = performance.now(); loop(); };
mark();
cv.addEventListener('pointerdown', e => { held = { x: e.clientX, y: e.clientY, moved: 0 }; vy = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!held) return; const dx = e.clientX - held.x, dy = e.clientY - held.y; held.x = e.clientX; held.y = e.clientY; held.moved += Math.abs(dx) + Math.abs(dy); tyaw -= dx * .0065; vy = vy * .6 - dx * .045; tp = Math.max(.0, Math.min(.5, tp + dy * .004)); wait = 0; if (!raf) { yaw = tyaw; pitch = tp; draw(); } });
const up = e => { if (!held) return; const h = held; held = null; if (e.type === 'pointerup' && h.moved < 7 && playing) splash(e); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
const splash = e => {
  const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = 1 - (e.clientY - b.top) / b.height * 2; tap = [x, y, clock];
  const c = view.cam, a = (x - view.shift[0]) * view.tan[0], g = (y - view.shift[1]) * view.tan[1], d = [0, 1, 2].map(i => c[i] * a + c[i + 3] * g - c[i + 6]);
  const t = d[1] < -.01 ? -view.eye[1] / d[1] : 0, p = t && t < 30 ? [view.eye[0] + d[0] * t, view.eye[2] + d[2] * t] : [0, 0];
  rip.set([p[0], p[1], clock, 1], ri * 4); ri = (ri + 1) % 4;
};
const ro = new ResizeObserver(size); for (const n of [cv, hero.querySelector('.top'), hero.querySelector('.copia')]) ro.observe(n);
new ResizeObserver(() => { if (!raf) draw(); }).observe(hero.querySelector('.placa'));
new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = performance.now(); loop(); }).observe(cv);
document.addEventListener('visibilitychange', () => { last = performance.now(); loop(); });
cv.addEventListener('webglcontextlost', () => { hero.classList.remove('con3d'); hero.classList.add('sin3d'); });
size(); loop();
}
}
}
