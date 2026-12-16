(() => {
'use strict';
/* first 20 = final petal languages, in the order the petals open; last 12 only appear in the mix */
const LANGS = [
['English','I love you'],['Nepali','म तिमीलाई माया गर्छु'],['Hindi','मुझे तुमसे प्यार है'],['Spanish','Te amo'],['French',"Je t'aime"],
['Japanese','愛してる'],['Mandarin','我爱你'],['Korean','사랑해'],['Arabic','أحبك'],['Russian','Я тебя люблю'],
['Greek',"Σ' αγαπώ"],['Thai','ฉันรักเธอ'],['Bengali','আমি তোমাকে ভালোবাসি'],['Tamil','நான் உன்னை காதலிக்கிறேன்'],['Hebrew','אני אוהב אותך'],
['Turkish','Seni seviyorum'],['Swahili','Nakupenda'],['Georgian','მიყვარხარ'],['Armenian','Ես քեզ սիրում եմ'],['Italian','Ti amo'],
['German','Ich liebe dich'],['Portuguese','Eu te amo'],['Vietnamese','Anh yêu em'],['Persian','دوستت دارم'],['Urdu','مجھے تم سے محبت ہے'],
['Amharic','እወድሃለሁ'],['Khmer','ខ្ញុំស្រលាញ់អ្នក'],['Telugu','నేను నిన్ను ప్రేమిస్తున్నాను'],['Hawaiian','Aloha au iā ʻoe'],['Welsh',"Rwy'n dy garu di"],
['Finnish','Minä rakastan sinua'],['Yoruba','Mo nifẹ rẹ']
];
const NPET = 20, NPH = LANGS.length; // 32 phrases in the atlas
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (x,a,b) => Math.min(Math.max(x,a),b);
const ss = (a,b,x) => { x = clamp((x-a)/(b-a),0,1); return x*x*(3-2*x); };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function famFor(name, t){
  if (/[ऀ-ॿ]/.test(t)) return 'Noto Sans Devanagari';
  if (/[ঀ-৿]/.test(t)) return 'Noto Sans Bengali';
  if (/[਀-੿]/.test(t)) return 'Noto Sans Gurmukhi';
  if (/[઀-૿]/.test(t)) return 'Noto Sans Gujarati';
  if (/[஀-௿]/.test(t)) return 'Noto Sans Tamil';
  if (/[ఀ-౿]/.test(t)) return 'Noto Sans Telugu';
  if (/[ಀ-೿]/.test(t)) return 'Noto Sans Kannada';
  if (/[ഀ-ൿ]/.test(t)) return 'Noto Sans Malayalam';
  if (/[඀-෿]/.test(t)) return 'Noto Sans Sinhala';
  if (/[฀-๿]/.test(t)) return 'Noto Sans Thai';
  if (/[຀-໿]/.test(t)) return 'Noto Sans Lao';
  if (/[က-႟]/.test(t)) return 'Noto Sans Myanmar';
  if (/[Ⴀ-ჿ]/.test(t)) return 'Noto Sans Georgian';
  if (/[ሀ-፿]/.test(t)) return 'Noto Sans Ethiopic';
  if (/[ក-៿]/.test(t)) return 'Noto Sans Khmer';
  if (/[֐-׿]/.test(t)) return 'Noto Sans Hebrew';
  if (/[؀-ۿ]/.test(t)) return 'Noto Sans Arabic';
  if (/[԰-֏]/.test(t)) return 'Noto Sans Armenian';
  if (/[぀-ヿ]/.test(t)) return 'Noto Sans JP';
  if (/[가-힯]/.test(t)) return 'Noto Sans KR';
  if (/[一-鿿]/.test(t)) return name === 'Cantonese' ? 'Noto Sans TC' : 'Noto Sans SC';
  return 'Noto Serif';
}
const FAMS = LANGS.map(([n,t]) => famFor(n,t));

async function loadFonts(){
  const groups = {};
  LANGS.forEach(([n,t],i) => { const f = FAMS[i]; (groups[f] = groups[f] || new Set(' ')); for (const ch of t) groups[f].add(ch); });
  const jobs = Object.entries(groups).map(([fam,set]) => new Promise(res => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + fam.replace(/ /g,'+') + ':wght@500&display=block&text=' + encodeURIComponent([...set].join(''));
    l.onload = () => res(1); l.onerror = () => res(0);
    document.head.appendChild(l);
  }));
  await Promise.race([Promise.all(jobs), sleep(4500)]);
  const loads = Object.entries(groups).map(([fam,set]) => document.fonts.load('500 40px "' + fam + '"', [...set].join('')).catch(() => {}));
  await Promise.race([Promise.all(loads), sleep(3000)]);
}

/* ---- tiny matrix helpers (column-major) ---- */
const M = {
  persp(fov, asp, n, f){ const t = 1/Math.tan(fov/2); return new Float32Array([t/asp,0,0,0, 0,t,0,0, 0,0,(f+n)/(n-f),-1, 0,0,2*f*n/(n-f),0]); },
  look(e, c, up){
    let z = [e[0]-c[0], e[1]-c[1], e[2]-c[2]]; let l = Math.hypot(...z); z = z.map(v => v/l);
    let x = [up[1]*z[2]-up[2]*z[1], up[2]*z[0]-up[0]*z[2], up[0]*z[1]-up[1]*z[0]]; l = Math.hypot(...x); x = x.map(v => v/l);
    const y = [z[1]*x[2]-z[2]*x[1], z[2]*x[0]-z[0]*x[2], z[0]*x[1]-z[1]*x[0]];
    const d = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    return new Float32Array([x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -d(x,e),-d(y,e),-d(z,e),1]);
  },
  mul(a, b){ const o = new Float32Array(16); for (let c=0;c<4;c++) for (let r=0;r<4;r++){ let s=0; for (let k=0;k<4;k++) s += a[k*4+r]*b[c*4+k]; o[c*4+r]=s; } return o; }
};

/* ---------------- shaders ---------------- */
// Every rose part (petal, sepal, leaf) is a row of 5 RGBA32F texels in uPart:
// A: phi, r0, y0, ring | B: L, W, tOpen, shape | C: bud a0,k,cup,twist | D: bloom a0,k,cup,ripple | E: xoff, language, formDelay, -
const COMMON = `
uniform sampler2D uPart; uniform float uTime; uniform vec3 uHead;
vec4 A,B,C,D,E; float gA0,gK,gCup,gRip,gWm,gTw,gShape,gSF;
void loadPart(int p){
  A=texelFetch(uPart,ivec2(0,p),0); B=texelFetch(uPart,ivec2(1,p),0); C=texelFetch(uPart,ivec2(2,p),0);
  D=texelFetch(uPart,ivec2(3,p),0); E=texelFetch(uPart,ivec2(4,p),0);
  gShape=B.w;
  float x=clamp((uTime-B.z)/2.4,0.,1.); gSF=x*x*(3.-2.*x);
  gA0=mix(C.x,D.x,gSF)+.03*sin(uTime*.9+A.x*2.)*gSF; gK=mix(C.y,D.y,gSF); gCup=mix(C.z,D.z,gSF);
  gRip=D.w*gSF; bool pet=gShape<.5; gWm=pet?mix(.64,1.,gSF):1.; gTw=pet?C.w*(1.-gSF):0.;
}
float wprof(float v){
  v=clamp(v,0.,1.);
  if(gShape<.5){ float s=max(sin(3.14159265*pow(v,1.35)),0.); return pow(s,.45)*(.25+.75*smoothstep(0.,.5,v)); }
  if(gShape<1.5){ return pow(1.-v,.85)*smoothstep(0.,.1,v); }
  float s=max(sin(3.14159265*pow(v,.8)),0.); return pow(s,.85);
}
vec3 surf(vec2 uv,float wmin){
  float u=uv.x, v=clamp(uv.y,0.,1.);
  float w=max(wprof(v),wmin)*B.y*gWm;
  float x=u*w;
  float th=gA0+gK*v, Ls=B.x, pr, py;
  if(abs(gK)<1e-3){ pr=Ls*sin(gA0)*v; py=Ls*cos(gA0)*v; }
  else { pr=Ls*(cos(gA0)-cos(th))/gK; py=Ls*(sin(th)-sin(gA0))/gK; }
  vec2 nrm=vec2(cos(th),-sin(th));
  float off=-gCup*x*x + gRip*.07*pow(abs(u),2.5)*pow(v,1.5)*sin(v*8.+u*3.+A.x*5.);
  float rr=A.y+pr+nrm.x*off, up=A.z+py+nrm.y*off, ang=A.x+gTw*v;
  vec3 R=vec3(cos(ang),0.,sin(ang)), T=vec3(sin(ang),0.,-cos(ang));
  return R*rr+T*x+vec3(0.,up,0.);
}`;

const VS_BACK = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec2 aUV;
uniform mat4 uVP;
${COMMON}
out vec3 vW; out vec3 vN; out vec2 vUV; flat out float vF0; flat out float vShape;
void main(){
  loadPart(gl_InstanceID);
  vec3 P=surf(aUV,0.); vec3 off = gShape<1.5 ? uHead : vec3(E.x,0.,0.);
  bool top=aUV.y>.96; float e=.03;
  vec3 p0=surf(aUV,.05), pu=surf(aUV+vec2(e,0.),.05), pv=surf(vec2(aUV.x,aUV.y+(top?-e:e)),.05);
  vec3 n=cross(pu-p0,pv-p0); if(top) n=-n;
  vN=length(n)>1e-9?normalize(n):vec3(0.,1.,0.);
  vW=P+off; vUV=aUV; vF0=E.z; vShape=gShape;
  gl_Position=uVP*vec4(vW,1.);
}`;
const FS_BACK = `#version 300 es
precision highp float;
in vec3 vW; in vec3 vN; in vec2 vUV; flat in float vF0; flat in float vShape;
uniform vec3 uCam; uniform float uTime; out vec4 o;
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
void main(){
  float pr=clamp((uTime-vF0)/1.8,0.,1.);
  if(h3(floor(vW*34.))>pr) discard;
  vec3 N=normalize(vN), V=normalize(uCam-vW);
  bool inside=dot(N,V)<0.; if(inside) N=-N;
  float d=dot(N,normalize(vec3(.5,.9,.6)))*.5+.5, rim=pow(1.-max(dot(N,V),0.),2.5);
  vec3 col;
  if(vShape<.5){
    col=(inside?vec3(.28,.05,.16):vec3(.21,.045,.14))*(.35+.9*d*d);
    col+=vec3(1.,.22,.52)*rim*.5*(inside?.7:1.);
    col+=vec3(1.,.3,.6)*(smoothstep(.86,1.,abs(vUV.x))*.18+smoothstep(.93,1.,vUV.y)*.15);
  } else col=vec3(.03,.11,.06)*(.4+d)+vec3(.2,.9,.5)*rim*.25;
  o=vec4(col,1.);
}`;

const STEM_R = `float stemR(float s){ return .055*(1.-.25*s)+.11*sin(clamp((s-.93)/.07,0.,1.)*1.5707963); }`;
const VS_STEMB = `#version 300 es
precision highp float;
layout(location=0) in vec2 aSA;
uniform mat4 uVP; uniform float uH;
out vec3 vN; out vec3 vW; out float vS;
${STEM_R}
void main(){
  float s=aSA.x; vec3 c=vec3(.3*sin(1.5707963*s),uH*s,0.);
  float r=stemR(s)*(1.-smoothstep(.985,1.,s)); vec3 d=vec3(cos(aSA.y),0.,sin(aSA.y));
  vW=c+d*r; vN=d; vS=s; gl_Position=uVP*vec4(vW,1.);
}`;
const FS_STEMB = `#version 300 es
precision highp float;
in vec3 vN; in vec3 vW; in float vS; uniform vec3 uCam; uniform float uTime; out vec4 o;
void main(){
  if(vS>(uTime-.2)/2.6) discard;
  vec3 N=normalize(vN), V=normalize(uCam-vW);
  float d=dot(N,normalize(vec3(.5,.9,.6)))*.5+.5, rim=pow(1.-max(dot(N,V),0.),2.5);
  o=vec4(vec3(.03,.11,.06)*(.4+d)+vec3(.2,.9,.5)*rim*.25,1.);
}`;

const VS_WORD = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec2 aC;
layout(location=1) in vec4 iW0; // part (99 = stem), u, v, side
layout(location=2) in vec4 iW1; // halfW, halfH, seed, delay
uniform mat4 uVP; uniform vec3 uCam; uniform float uFocus, uH;
${COMMON}
${STEM_R}
out vec2 vTex; out vec3 vCol; out float vAl;
float hs(float x){ return fract(sin(x*127.1)*43758.5453); }
void main(){
  float side=iW0.w, seed=iW1.z, hw=iW1.x, hh=iW1.y, v=iW0.z, fin=-1., tOpen=1e9, rn=.5, mint=0.;
  bool stem=iW0.x>90.;
  vec3 P,T,N;
  if(stem){
    float s=iW0.y, a=iW0.z*6.2831853; v=s;
    vec3 d=vec3(cos(a),0.,sin(a));
    P=vec3(.3*sin(1.5707963*s),uH*s,0.)+d*(stemR(s)+.006); N=d; T=vec3(0.,1.,0.); mint=1.;
  } else {
    loadPart(int(iW0.x+.5));
    vec2 uv=iW0.yz;
    P=surf(uv,0.); vec3 pu=surf(uv+vec2(.03,0.),0.)-P, pv=surf(uv+vec2(0.,.03),0.)-P;
    P+= gShape<1.5 ? uHead : vec3(E.x,0.,0.);
    T=normalize(pu); N=normalize(cross(pu,pv));
    hw*=gWm; fin=E.y; tOpen=B.z; rn=A.w/4.; mint=gShape>.5?1.:0.;
  }
  vec3 Bv=cross(N,T);
  float f=clamp((uTime-iW1.w)/1.7,0.,1.), e=1.-pow(1.-f,3.);
  vec3 st=vec3(0.,1.6,0.)+(vec3(hs(seed*1.3),hs(seed*2.7),hs(seed*3.9))*2.-1.)*vec3(5.,3.6,5.);
  st+=vec3(sin(uTime*.5+seed*40.),cos(uTime*.4+seed*30.),sin(uTime*.45+seed*20.))*.22;
  vec3 pos=mix(st,P,e);
  float sw=(1.-e)*(1.-e)*(2.5+seed*3.), cs=cos(sw), sn=sin(sw);
  pos.xz=mat2(cs,sn,-sn,cs)*pos.xz;
  float sp=(1.-e)*(seed*8.-4.);
  vec3 Tr=T*cos(sp)+Bv*sin(sp), Br=Bv*cos(sp)-T*sin(sp);
  bool cull=false;
  if(f>.999){ if(side*dot(N,uCam-P)<0.) cull=true; } else if(side<0.) cull=true;
  float cx=aC.x*(side>0.?1.:-1.);
  vec3 Wp=pos+N*side*.006*e+Tr*cx*hw+Br*aC.y*hh;
  gl_Position=cull?vec4(2.,2.,2.,1.):uVP*vec4(Wp,1.);
  // which phrase: a slow mix of all languages, then a scramble, then the petal's own language
  float id=floor(fract(seed*91.7+floor(uTime*.2+seed*5.)*.37)*${NPH}.);
  float tRes=fin>=0.?tOpen+1.3+seed*1.6:1e9, res=0.;
  if(uTime>tRes-.9){
    if(uTime<tRes) id=floor(fract(sin(floor(uTime*16.)+seed*50.)*43758.5453)*${NPH}.);
    else { id=fin; res=exp(-(uTime-tRes)*2.2); }
  }
  vTex=vec2(aC.x*.5+.5,(id+.5-aC.y*.5)/${NPH}.);
  vec3 V=normalize(uCam-P);
  float lit=.55+.45*(dot(N*side,normalize(vec3(.5,.9,.6)))*.5+.5);
  float rim=pow(1.-abs(dot(N,V)),2.);
  float ao=stem?1.:mix(.45,1.,smoothstep(0.,.5,v))*mix(.8,1.,rn);
  vec3 base=mint>.5?vec3(.62,.98,.72):mix(vec3(1.,.5,.76),vec3(1.,.93,.97),hs(seed*5.1)*.7+rn*.25);
  float fl=exp(-pow((f-.93)*10.,2.));
  float foc=(!stem&&abs(iW0.x-uFocus)<.5)?1.:0.;
  float fm=uFocus<0.?1.:mix(.4,1.8,foc);
  vCol=base*(lit*ao+rim*.6)*fm+vec3(1.,.8,.9)*(fl*.9+res*1.1);
  vAl=.28+.72*e;
}`;
const FS_WORD = `#version 300 es
precision highp float;
in vec2 vTex; in vec3 vCol; in float vAl; uniform sampler2D uAtlas; out vec4 o;
void main(){
  float a=texture(uAtlas,vTex).a, g=textureLod(uAtlas,vTex,2.2).a;
  float al=clamp(a+g*.35,0.,1.)*vAl;
  if(al<.01) discard;
  o=vec4(vCol*al,al);
}`;
const VS_FLOOR = `#version 300 es
precision highp float;
layout(location=0) in vec2 aP; uniform mat4 uVP; out vec2 vP;
void main(){ vP = aP; gl_Position = uVP*vec4(aP.x,0.,aP.y,1.); }`;
const FS_FLOOR = `#version 300 es
precision highp float;
in vec2 vP; uniform float uTime; out vec4 o;
void main(){
  float r = length(vP)/6.;
  float a = pow(max(1.-r,0.),2.2)*.38;
  float ring = pow(max(0.,sin(r*38. - uTime*.8)),12.)*.12*max(1.-r,0.);
  vec3 c = vec3(1.,.3,.6)*(a+ring);
  o = vec4(c, a+ring);
}`;

const VS_PART = `#version 300 es
precision highp float;
layout(location=0) in vec4 aS;
uniform mat4 uVP; uniform float uTime, uPx;
out float vA; out float vH;
void main(){
  float sp = .15 + aS.w*.25;
  float y = mod(aS.y*7. + uTime*sp, 7.);
  vec3 p = vec3((aS.x-.5)*9. + sin(uTime*.4+aS.w*20.)*.25, y-.3, (aS.z-.5)*9. + cos(uTime*.35+aS.x*20.)*.25);
  vec4 c = uVP*vec4(p,1.);
  gl_Position = c;
  gl_PointSize = uPx*(.6+aS.w*1.6)*(7./c.w);
  vA = smoothstep(0.,.6,y)*smoothstep(7.,5.,y)*(.4+.6*aS.w);
  vH = aS.x;
}`;
const FS_PART = `#version 300 es
precision highp float;
in float vA; in float vH; out vec4 o;
void main(){
  float d = length(gl_PointCoord-.5)*2.;
  float a = pow(max(1.-d,0.),2.)*vA;
  vec3 c = mix(vec3(1.,.45,.75), vec3(1.,.9,.95), vH);
  o = vec4(c*a, a);
}`;

/* ---------------- GL setup ---------------- */
const canvas = $('#gl');
const gl = canvas.getContext('webgl2', {antialias:true, alpha:true, premultipliedAlpha:true, powerPreference:'high-performance'});
if (!gl){ $('#loader').innerHTML = '<p>This page needs WebGL 2. Try a recent Chrome, Safari or Firefox.</p>'; return; }
if (!gl.getExtension('EXT_color_buffer_float')) { /* only needed for rendering to float; sampling works without */ }

function prog(vs, fs){
  const mk = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
  const c = {}; p.u = n => c[n] || (c[n] = gl.getUniformLocation(p, n)); return p;
}
const pBack = prog(VS_BACK, FS_BACK), pStemB = prog(VS_STEMB, FS_STEMB), pWord = prog(VS_WORD, FS_WORD), pFloor = prog(VS_FLOOR, FS_FLOOR), pPart = prog(VS_PART, FS_PART);

function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a>>>15, 1|a); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14) >>> 0) / 4294967296; }; }
const rnd = mulberry(23);
const radial = (L,a0,k,v) => Math.abs(k) < 1e-4 ? L*Math.sin(a0)*v : L*(Math.cos(a0)-Math.cos(a0+k*v))/k;
function solveK(L,a0,r0,target){ let lo=-2.8, hi=-0.02; for (let i=0;i<50;i++){ const m=(lo+hi)/2; if (r0+radial(L,a0,m,1)-target > 0) hi=m; else lo=m; } return (lo+hi)/2; }
const wprofJS = (shape, v) => {
  v = clamp(v,0,1);
  if (shape === 0){ const s = Math.max(Math.sin(Math.PI*Math.pow(v,1.35)),0); return Math.pow(s,.45)*(.25+.75*ss(0,.5,v)); }
  if (shape === 1) return Math.pow(1-v,.85)*ss(0,.1,v);
  return Math.pow(Math.max(Math.sin(Math.PI*Math.pow(v,.8)),0),.85);
};

/* ---------------- the rose, as data ---------------- */
const H = 2.6, T_BLOOM = 10.5, STEP = .7;      // stem height, bloom start, seconds between petals opening
const T_RESOLVED = T_BLOOM + (NPET-1)*STEP + 2.9 + 1.6;
const HW = .165, HH = .033;                     // half size of one word sprite (5:1)
const RINGS = [
  {n:2,L:.80,W:.24,r0:.035,F:[.05,-.35,5.0],rip:0,  tipR:.012,a0B:.08},
  {n:3,L:.98,W:.32,r0:.060,F:[.22,-.55,3.0],rip:.1, tipR:.020,a0B:.12},
  {n:4,L:1.15,W:.40,r0:.085,F:[.45,-.30,2.0],rip:.3,tipR:.030,a0B:.17},
  {n:5,L:1.30,W:.47,r0:.110,F:[.75,.10,1.5],rip:.6, tipR:.040,a0B:.22},
  {n:6,L:1.42,W:.52,r0:.135,F:[.98,.42,1.1],rip:1.0,tipR:.050,a0B:.27}
];
const parts = []; // {A,B,C,D,E, L,W,shape, d0 (word delay base), minDelay}
let pi = 0;
RINGS.forEach((R,ri) => {
  for (let j=0;j<R.n;j++){
    const i = pi++, k = NPET-1-i;                       // k = opening order, outer petals first
    const phi = ri*.95 + j*2*Math.PI/R.n + (rnd()-.5)*.18;
    const L = R.L*(.95+rnd()*.1), W = R.W*(.94+rnd()*.12);
    const r0 = R.r0 + (j%2 ? .012 : -.004);
    const a0B = R.a0B + (rnd()-.5)*.04, kB = solveK(L,a0B,r0,R.tipR);
    const rm = r0 + radial(L,a0B,kB,.5), cupB = clamp(.5/Math.max(rm,.07)*.9, 1, 5.5);
    const F = [R.F[0]+(rnd()-.5)*.1, R.F[1]+(rnd()-.5)*.06, R.F[2]];
    parts.push({A:[phi,r0,.03,ri],B:[L,W,T_BLOOM+k*STEP,0],C:[a0B,kB,cupB,.25+.45*(1-ri/4)],D:[F[0],F[1],F[2],R.rip],E:[0,k,0,0],L,W,shape:0,ring:ri,k});
  }
});
for (let j=0;j<5;j++) parts.push({A:[j*2*Math.PI/5+.3,.10,-.02,4],B:[.85,.12,T_BLOOM-.3+j*.08,1],C:[.3,.3,.4,0],D:[2.0,.3,.4,0],E:[0,-1,0,0],L:.85,W:.12,shape:1,ring:4,j});
[[.36,.5],[.55,3.9]].forEach(([s,phi],j) => parts.push({A:[phi,.05,H*s,4],B:[1.2,.34,1e9,2],C:[1.0,.5,.6,0],D:[1.0,.5,.6,0],E:[.3*Math.sin(Math.PI/2*s),-1,0,0],L:1.2,W:.34,shape:2,ring:4,j}));
const NPARTS = parts.length;

/* words: part, u, v, side | halfW, halfH, seed, delay */
const words = [];
parts.forEach((P,pidx) => {
  let minD = 1e9;
  for (let v=.09; v<=.96; v += 2*HH/P.L){
    const width = 2*P.W*wprofJS(P.shape,v)*.92;
    if (width < .12) continue;
    const n = Math.max(1, Math.round(width/(2*HW))), hw = Math.min(HW, width/n/2);
    for (let c=0;c<n;c++){
      const u = n === 1 ? 0 : ((c+.5)/n*2-1)*.92, seed = rnd();
      const d = P.shape === 0 ? 3.6 + P.ring*.55 + v*.6 + rnd()*.5
              : P.shape === 1 ? 3.2 + P.j*.08 + v*.5 + rnd()*.3
              : 1.0 + P.j*.5 + v*.8 + rnd()*.3;
      minD = Math.min(minD, d);
      words.push(pidx,u,v,1, hw,HH,seed,d, pidx,u,v,-1, hw,HH,seed,d);
    }
  }
  P.E[2] = minD + .8;
});
for (let s=.02; s<.93; s += 2*HW/H){            // stem: words run up the stem, five around
  for (let a=0;a<5;a++){ const seed = rnd(); words.push(99,s,(a+.5)/5,1, HW,HH,seed,.2+s*2.6+rnd()*.35); }
}
const nWords = words.length/8 - 0;               // counting stride below
const wordCount = words.length/8;

/* part texture */
const pdata = new Float32Array(5*4*NPARTS);
parts.forEach((P,i) => ['A','B','C','D','E'].forEach((key,x) => pdata.set(P[key], (i*5+x)*4)));
const partTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, partTex);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,5,NPARTS,0,gl.RGBA,gl.FLOAT,pdata);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);

/* backing surface grid (instanced per part) */
const NU = 24, NV = 32, gv = [], gi = [];
for (let j=0;j<=NV;j++) for (let i=0;i<=NU;i++) gv.push(-1+2*i/NU, j/NV);
for (let j=0;j<NV;j++) for (let i=0;i<NU;i++){ const a=j*(NU+1)+i, b=a+1, c=a+NU+1, d=c+1; gi.push(a,b,c,b,d,c); }
const vaoBack = gl.createVertexArray(); gl.bindVertexArray(vaoBack);
let bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,bf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(gv),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
bf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(gi),gl.STATIC_DRAW);

/* stem tube */
const NS = 64, NA = 12, sv = [], si = [];
for (let s=0;s<=NS;s++) for (let a=0;a<NA;a++) sv.push(s/NS, a/NA*Math.PI*2);
for (let s=0;s<NS;s++) for (let a=0;a<NA;a++){ const a0=s*NA+a, a1=s*NA+(a+1)%NA, b0=(s+1)*NA+a, b1=(s+1)*NA+(a+1)%NA; si.push(a0,a1,b0,a1,b1,b0); }
const vaoStem = gl.createVertexArray(); gl.bindVertexArray(vaoStem);
bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,bf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(sv),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
bf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(si),gl.STATIC_DRAW);

/* word quads */
const vaoWord = gl.createVertexArray(); gl.bindVertexArray(vaoWord);
bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,bf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,bf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(words),gl.STATIC_DRAW);
gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,0); gl.vertexAttribDivisor(1,1);
gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2,4,gl.FLOAT,false,32,16); gl.vertexAttribDivisor(2,1);
bf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,1,3,2]),gl.STATIC_DRAW);

/* floor + dust */
const vaoFloor = gl.createVertexArray(); gl.bindVertexArray(vaoFloor);
bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,bf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-6,-6,6,-6,-6,6,6,6]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const NP = 250, pd = new Float32Array(NP*4), prn = mulberry(5); for (let i=0;i<pd.length;i++) pd[i] = prn();
const vaoDust = gl.createVertexArray(); gl.bindVertexArray(vaoDust);
bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,bf); gl.bufferData(gl.ARRAY_BUFFER,pd,gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
gl.bindVertexArray(null);

/* ---------------- phrase atlas: one row per phrase ---------------- */
const AW = 320, AH = 64;
let atlas = null;
function buildAtlas(){
  const cv = document.createElement('canvas'); cv.width = AW; cv.height = AH*NPH;
  const ctx = cv.getContext('2d'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
  LANGS.forEach(([n,t],i) => {
    const font = s => '500 ' + s + 'px "' + FAMS[i] + '", "Noto Serif", serif';
    let size = 40; ctx.font = font(size);
    const w = ctx.measureText(t).width; if (w > 300) size = Math.max(13, size*300/w);
    ctx.font = font(size); ctx.direction = /[֐-ۿ]/.test(t) ? 'rtl' : 'ltr';
    ctx.fillText(t, AW/2, i*AH + AH/2 + 2);
  });
  atlas = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const an = gl.getExtension('EXT_texture_filter_anisotropic');
  if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
}

/* ---------------- state, camera, UI ---------------- */
const AZ0 = .5, EL0 = .22;
let t = 0, az = AZ0, el = EL0, zoom = 1, userEl = false, dragging = false, ready = false;
let auto = !reduceMotion, focus = -1, azTarget = null, lastStage = '';
const dpr0 = Math.min(window.devicePixelRatio || 1, 2);
let W = 0, Hh = 0, dpr = dpr0;
function resize(){
  const w = innerWidth, h = innerHeight;
  dpr = Math.min(dpr0, Math.sqrt(3.2e6/Math.max(1,w*h)));
  canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr); W = w; Hh = h;
}
addEventListener('resize', resize); resize();

const pointers = new Map(); let pinch = 0;
canvas.addEventListener('pointerdown', e => { pointers.set(e.pointerId,{x:e.clientX,y:e.clientY}); canvas.setPointerCapture(e.pointerId); dragging = true; azTarget = null; if (pointers.size === 2){ const [a,b] = [...pointers.values()]; pinch = Math.hypot(a.x-b.x,a.y-b.y); } });
canvas.addEventListener('pointermove', e => {
  const p = pointers.get(e.pointerId); if (!p) return;
  const dx = e.clientX-p.x, dy = e.clientY-p.y; p.x = e.clientX; p.y = e.clientY;
  if (pointers.size === 1){ az -= dx*.006; el = clamp(el + dy*.004, -.3, 1.4); userEl = true; }
  else if (pointers.size === 2){ const [a,b] = [...pointers.values()]; const d = Math.hypot(a.x-b.x,a.y-b.y); if (pinch) zoom = clamp(zoom*pinch/d, .3, 2.2); pinch = d; }
});
const endPtr = e => { pointers.delete(e.pointerId); if (!pointers.size) dragging = false; pinch = 0; };
canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', endPtr);
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom*Math.exp(e.deltaY*.001), .3, 2.2); }, {passive:false});

const autoBtn = $('#auto');
autoBtn.setAttribute('aria-pressed', String(auto));
autoBtn.addEventListener('click', () => { auto = !auto; autoBtn.setAttribute('aria-pressed', String(auto)); });
$('#reset').addEventListener('click', () => { az = AZ0; el = EL0; zoom = 1; userEl = false; azTarget = null; setFocus(-1); });
$('#replay').addEventListener('click', () => { t = 0; setFocus(-1); lastStage = ''; chipEls.forEach(c => c.classList.remove('on')); $('#langs').classList.remove('show'); });
window.rose = { seek: s => { t = s; }, get t(){ return t; }, words: wordCount, parts: NPARTS };

/* language chips: one per petal, in the order the petals open */
const chipsBox = $('#langs'), chipEls = [];
for (let k=0;k<NPET;k++){
  const b = document.createElement('button'); b.type = 'button'; b.textContent = LANGS[k][0]; b.setAttribute('aria-pressed','false');
  b.addEventListener('click', () => setFocus(focus === k ? -1 : k));
  chipsBox.appendChild(b); chipEls.push(b);
}
const partOfLang = k => parts.findIndex(P => P.shape === 0 && P.k === k);
function setFocus(k){
  focus = k;
  chipEls.forEach((c,i) => c.setAttribute('aria-pressed', String(i === k)));
  const cap = $('#cap');
  if (k < 0){ cap.classList.add('off'); azTarget = null; return; }
  const P = parts[partOfLang(k)];
  $('#clang').textContent = LANGS[k][0];
  const ph = $('#cphrase'); ph.textContent = LANGS[k][1]; ph.style.fontFamily = '"' + FAMS[k] + '", "Noto Serif", serif';
  ph.dir = /[֐-ۿ]/.test(LANGS[k][1]) ? 'rtl' : 'ltr';
  cap.classList.remove('off');
  azTarget = Math.PI/2 - P.A[0];                     // swing the camera round to face that petal
}
function stageText(){
  if (t < 3.4) return 'Words gather into a stem';
  if (t < T_BLOOM) return 'A closed bud forms';
  const open = clamp(Math.floor((t - T_BLOOM)/STEP) + 1, 0, NPET);
  if (t < T_RESOLVED) return 'Petals open one by one: ' + open + ' of ' + NPET;
  return 'Free view: drag to orbit, scroll to zoom, tap a language';
}
const angDiff = (a,b) => Math.atan2(Math.sin(a-b), Math.cos(a-b));

/* ---------------- frame ---------------- */
let last = 0;
function frame(now){
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (now - last)/1000 || 0); last = now;
  if (!ready) return;
  t += dt;
  const st = stageText(); if (st !== lastStage){ lastStage = st; $('#stage').textContent = st; }
  if (t > T_BLOOM) chipsBox.classList.add('show');
  chipEls.forEach((c,k) => c.classList.toggle('on', t > T_BLOOM + k*STEP + 1.3 + 1.6));

  const a1 = ss(6, 10.5, t), a2 = ss(T_BLOOM, T_BLOOM + 14, t);
  const ty = 1.85 + (2.75-1.85)*a1 - .1*a2, asp = W/Hh;
  const dist = (8.6 + (5-8.6)*a1 + .8*a2) * zoom * (asp < 1 ? Math.pow(1/asp,.6) : 1);
  if (azTarget !== null && !dragging) az += angDiff(azTarget, az)*Math.min(1, dt*3);
  else if (auto && !dragging && focus < 0) az += dt*.16;
  if (!userEl) el += (.2 + .3*a2 - el)*Math.min(1, dt*1.5);
  const head = [.3, H, 0], tg = [.15, ty, 0];
  const eye = [tg[0] + dist*Math.cos(el)*Math.sin(az), tg[1] + dist*Math.sin(el), dist*Math.cos(el)*Math.cos(az)];
  const vp = M.mul(M.persp(.62, asp, .1, 60), M.look(eye, tg, [0,1,0]));

  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.CULL_FACE);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, partTex);

  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(pFloor); gl.uniformMatrix4fv(pFloor.u('uVP'), false, vp); gl.uniform1f(pFloor.u('uTime'), t);
  gl.bindVertexArray(vaoFloor); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
  gl.useProgram(pStemB); gl.uniformMatrix4fv(pStemB.u('uVP'), false, vp); gl.uniform3fv(pStemB.u('uCam'), eye);
  gl.uniform1f(pStemB.u('uTime'), t); gl.uniform1f(pStemB.u('uH'), H);
  gl.bindVertexArray(vaoStem); gl.drawElements(gl.TRIANGLES, si.length, gl.UNSIGNED_SHORT, 0);

  gl.useProgram(pBack); gl.uniformMatrix4fv(pBack.u('uVP'), false, vp); gl.uniform3fv(pBack.u('uCam'), eye);
  gl.uniform3fv(pBack.u('uHead'), head); gl.uniform1f(pBack.u('uTime'), t); gl.uniform1i(pBack.u('uPart'), 1);
  gl.bindVertexArray(vaoBack); gl.drawElementsInstanced(gl.TRIANGLES, gi.length, gl.UNSIGNED_SHORT, 0, NPARTS);

  gl.enable(gl.BLEND); gl.depthMask(false);
  gl.useProgram(pWord); gl.uniformMatrix4fv(pWord.u('uVP'), false, vp); gl.uniform3fv(pWord.u('uCam'), eye);
  gl.uniform3fv(pWord.u('uHead'), head); gl.uniform1f(pWord.u('uTime'), t); gl.uniform1f(pWord.u('uH'), H);
  gl.uniform1f(pWord.u('uFocus'), focus < 0 ? -1 : partOfLang(focus));
  gl.uniform1i(pWord.u('uPart'), 1); gl.uniform1i(pWord.u('uAtlas'), 0);
  gl.bindVertexArray(vaoWord); gl.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0, wordCount);

  gl.useProgram(pPart); gl.uniformMatrix4fv(pPart.u('uVP'), false, vp);
  gl.uniform1f(pPart.u('uTime'), reduceMotion ? t*.3 : t); gl.uniform1f(pPart.u('uPx'), 5*dpr);
  gl.bindVertexArray(vaoDust); gl.drawArrays(gl.POINTS, 0, NP);
  gl.depthMask(true);
}

(async () => {
  await loadFonts();
  buildAtlas();
  ready = true;
  $('#loader').classList.add('done');
})();
requestAnimationFrame(frame);
})();
