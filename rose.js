(() => {
'use strict';
const LANGS = [
['English','I love you'],['Nepali','म तिमीलाई माया गर्छु'],['Hindi','मुझे तुमसे प्यार है'],['Spanish','Te amo'],['French',"Je t'aime"],
['German','Ich liebe dich'],['Italian','Ti amo'],['Portuguese','Eu te amo'],['Russian','Я тебя люблю'],['Japanese','愛してる'],
['Mandarin','我爱你'],['Korean','사랑해'],['Arabic','أحبك'],['Turkish','Seni seviyorum'],['Greek',"Σ' αγαπώ"],
['Dutch','Ik hou van jou'],['Swedish','Jag älskar dig'],['Norwegian','Jeg elsker deg'],['Danish','Jeg elsker dig'],['Finnish','Minä rakastan sinua'],
['Polish','Kocham cię'],['Czech','Miluji tě'],['Slovak','Ľúbim ťa'],['Hungarian','Szeretlek'],['Romanian','Te iubesc'],
['Bulgarian','Обичам те'],['Serbian','Волим те'],['Croatian','Volim te'],['Slovenian','Ljubim te'],['Ukrainian','Я тебе кохаю'],
['Belarusian','Я цябе кахаю'],['Lithuanian','Aš tave myliu'],['Latvian','Es tevi mīlu'],['Estonian','Ma armastan sind'],['Icelandic','Ég elska þig'],
['Irish','Tá grá agam duit'],['Scottish Gaelic','Tha gaol agam ort'],['Welsh',"Rwy'n dy garu di"],['Breton','Da garout a ran'],['Basque','Maite zaitut'],
['Catalan',"T'estimo"],['Galician','Quérote'],['Maltese','Inħobbok'],['Albanian','Të dua'],['Macedonian','Те сакам'],
['Luxembourgish','Ech hunn dech gär'],['Hebrew','אני אוהב אותך'],['Persian','دوستت دارم'],['Urdu','مجھے تم سے محبت ہے'],['Bengali','আমি তোমাকে ভালোবাসি'],
['Punjabi','ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ'],['Gujarati','હું તને પ્રેમ કરું છું'],['Marathi','मी तुझ्यावर प्रेम करतो'],['Tamil','நான் உன்னை காதலிக்கிறேன்'],['Telugu','నేను నిన్ను ప్రేమిస్తున్నాను'],
['Kannada','ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ'],['Malayalam','ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു'],['Sinhala','මම ඔබට ආදරෙයි'],['Thai','ฉันรักเธอ'],['Vietnamese','Anh yêu em'],
['Khmer','ខ្ញុំស្រលាញ់អ្នក'],['Lao','ຂ້ອຍຮັກເຈົ້າ'],['Burmese','မင်းကို ချစ်တယ်'],['Indonesian','Aku cinta kamu'],['Malay','Saya cintakan awak'],
['Tagalog','Mahal kita'],['Mongolian','Би чамд хайртай'],['Kazakh','Мен сені жақсы көремін'],['Uzbek','Men seni sevaman'],['Azerbaijani','Mən səni sevirəm'],
['Georgian','მიყვარხარ'],['Armenian','Ես քեզ սիրում եմ'],['Kurdish','Ez ji te hez dikim'],['Pashto','زه تا سره مینه کوم'],['Amharic','እወድሃለሁ'],
['Swahili','Nakupenda'],['Zulu','Ngiyakuthanda'],['Xhosa','Ndiyakuthanda'],['Afrikaans','Ek is lief vir jou'],['Yoruba','Mo nifẹ rẹ'],
['Igbo',"A hụrụ m gị n'anya"],['Hausa','Ina son ka'],['Somali','Waan ku jeclahay'],['Shona','Ndinokuda'],['Malagasy','Tiako ianao'],
['Hawaiian','Aloha au iā ʻoe'],['Māori','Aroha ahau ki a koe'],['Samoan','Ou te alofa ia te oe'],['Tongan',"'Oku ou 'ofa 'iate koe"],['Fijian','Au domoni iko'],
['Esperanto','Mi amas vin'],['Latin','Amo te'],['Quechua','Munakuyki'],['Guaraní','Rohayhu'],['Haitian Creole','Mwen renmen ou'],
['Yiddish','איך האב דיך ליב'],['Cantonese','我愛你'],['Sanskrit','अहं त्वां प्रेम करोमि'],['Uyghur','مەن سېنى ياخشى كۆرىمەن'],['Tatar','Мин сине яратам']
];
if (LANGS.length !== 100) console.warn('expected 100 languages, got', LANGS.length);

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
const VS_PETAL = `#version 300 es
precision highp float;
layout(location=0) in vec2 aUV;
layout(location=1) in vec4 iA; // phi, r0, y0, ring
layout(location=2) in vec4 iB; // L, W, delay, layer
layout(location=3) in vec4 iC; // spread pose a0,k,cup, shape(0 petal,1 sepal,2 leaf)
layout(location=4) in vec4 iD; // bud pose a0,k,cup, twist (leaf: x offset)
layout(location=5) in vec4 iE; // bloom pose a0,k,cup, ripple
uniform mat4 uVP; uniform vec3 uHead; uniform float uTime, uBud, uBloom;
out vec3 vW; out vec3 vN; out vec2 vUV; out vec3 vInfo; flat out float vLayer;
vec4 A,B,C,D,E; float gA0,gK,gCup,gRip,gWm,gTw,gG,gShape;
float wprof(float v){
  v = clamp(v,0.,1.);
  if (gShape < .5){ float s = max(sin(3.14159265*pow(v,1.35)),0.); return pow(s,.45)*(.25+.75*smoothstep(0.,.5,v)); }
  if (gShape < 1.5){ return pow(1.-v,.85)*smoothstep(0.,.1,v); }
  float s = max(sin(3.14159265*pow(v,.8)),0.); return pow(s,.85);
}
vec3 surf(vec2 uv, float wmin){
  float u = uv.x, v = clamp(uv.y,0.,1.);
  float w = max(wprof(v), wmin) * B.y * gWm * gG;
  float x = u*w;
  float th = gA0 + gK*v;
  float Ls = B.x*gG, pr, py;
  if (abs(gK) < 1e-3){ pr = Ls*sin(gA0)*v; py = Ls*cos(gA0)*v; }
  else { pr = Ls*(cos(gA0)-cos(th))/gK; py = Ls*(sin(th)-sin(gA0))/gK; }
  vec2 nrm = vec2(cos(th), -sin(th));
  float off = -gCup*x*x;
  off += gRip*.07*pow(abs(u),2.5)*pow(v,1.5)*sin(v*8.+u*3.+A.x*5.)*gG;
  float rr = A.y + pr + nrm.x*off;
  float up = A.z + py + nrm.y*off;
  float ang = A.x + gTw*v;
  vec3 R = vec3(cos(ang),0.,sin(ang)); vec3 T = vec3(sin(ang),0.,-cos(ang));
  return R*rr + T*x + vec3(0.,up,0.);
}
void main(){
  A=iA; B=iB; C=iC; D=iD; E=iE; gShape = C.w;
  float g = clamp((uTime-B.z)/1.7,0.,1.); gG = 1.-pow(1.-g,3.);
  if (gG < .002){ gl_Position = vec4(2.,2.,2.,1.); return; }
  float rn = A.w/4.;
  float sB = clamp((uBud - rn*.38)/.62,0.,1.); sB = sB*sB*(3.-2.*sB);
  float sF = clamp((uBloom - (1.-rn)*.45)/.55,0.,1.); sF = sF*sF*(3.-2.*sF);
  vec3 P = mix(mix(C.xyz,D.xyz,sB),E.xyz,sF);
  gA0 = P.x + .03*sin(uTime*.9 + A.x*2.)*sF; gK = P.y; gCup = P.z;
  gRip = E.w*sF;
  bool petal = gShape < .5;
  gWm = petal ? mix(mix(1.,.64,sB),1.,sF) : 1.;
  gTw = petal ? D.w*sB*(1.-sF) : 0.;
  vec3 p = surf(aUV,0.);
  if (gShape < 1.5) p += uHead; else p += vec3(D.w,0.,0.);
  const float e = .03;
  bool top = aUV.y > .96;
  vec3 p0 = surf(aUV,.05), pu = surf(aUV+vec2(e,0.),.05), pv = surf(vec2(aUV.x, aUV.y + (top?-e:e)),.05);
  vec3 n = cross(pu-p0, pv-p0); if (top) n = -n;
  vN = length(n) > 1e-9 ? normalize(n) : vec3(0.,1.,0.);
  vW = p; vUV = aUV; vInfo = vec3(A.w, gShape, sF); vLayer = B.w;
  gl_Position = uVP*vec4(p,1.);
}`;

const SHADE = `
vec3 shade(vec3 alb, vec3 N, vec3 V, float ao, float spec, float trans){
  vec3 L1=normalize(vec3(.5,.9,.6)), L2=normalize(vec3(-.8,.25,.45)), L3=normalize(vec3(.1,.35,-1.));
  vec3 C1=vec3(1.,.93,.88)*1.05, C2=vec3(.75,.35,1.)*.55, C3=vec3(1.,.45,.7)*.9;
  float d1=dot(N,L1)*.5+.5, d2=dot(N,L2)*.5+.5, d3=dot(N,L3)*.5+.5;
  vec3 diff = C1*d1*d1 + C2*d2*d2 + C3*d3*d3*.6;
  vec3 tr = C1*pow(max(-dot(N,L1),0.),1.5) + C3*pow(max(-dot(N,L3),0.),1.5);
  vec3 H = normalize(L1+V);
  float sp = pow(max(dot(N,H),0.),48.)*.22*spec;
  float rim = pow(1.-max(dot(N,V),0.),3.);
  vec3 c = alb*(vec3(.22,.09,.16)+diff*.8)*ao + alb*tr*trans + vec3(1.,.9,.95)*sp + vec3(1.,.4,.68)*rim*.28*ao;
  return 1.-exp(-c*1.5);
}`;

const FS_PETAL = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec3 vW; in vec3 vN; in vec2 vUV; in vec3 vInfo; flat in float vLayer;
uniform vec3 uCam; uniform sampler2DArray uTex;
out vec4 o;
${SHADE}
void main(){
  vec3 N = normalize(vN), V = normalize(uCam - vW);
  bool inside = dot(N,V) < 0.; if (inside) N = -N;
  float u = vUV.x, v = vUV.y, ring = vInfo.x, shape = vInfo.y, rn = ring/4.;
  vec3 alb; float ao, txt = 0., glow = 0.;
  if (shape < .5){
    vec3 deep = vec3(.80,.08,.34), mid = vec3(1.,.32,.60), light = vec3(1.,.66,.80), pale = vec3(1.,.86,.91);
    alb = mix(pale, mix(mid,deep,(1.-rn)*.55), smoothstep(0.,.35,v));
    alb = mix(alb, light, smoothstep(.78,1.,v)*.55);
    alb = mix(alb, light, smoothstep(.78,1.,abs(u))*.5);
    if (!inside) alb = mix(alb, light, .4);
    float vein = sin(u*38. + sin(v*6.)*1.5)*.5+.5;
    alb *= 1. - .07*smoothstep(.6,1.,vein)*(1.-v*.5);
    float s = inside ? .5-.5*u : .5+.5*u, t = 1.-v;
    txt = texture(uTex, vec3(s,t,vLayer)).a;
    float sh = texture(uTex, vec3(s+.006,t+.005,vLayer)).a;
    glow = textureLod(uTex, vec3(s,t,vLayer), 3.5).a;
    alb = mix(alb, vec3(.42,.02,.18), sh*.35*(1.-txt));
    alb += vec3(1.,.8,.9)*glow*.1;
    alb = mix(alb, vec3(1.,.96,.98), txt*(inside?.95:.82));
    ao = inside ? mix(.35,1.,smoothstep(0.,.7,v))*mix(.75,1.,rn) : mix(.7,1.,smoothstep(0.,.4,v));
    o = vec4(shade(alb,N,V,ao,1.-txt*.8,.6),1.);
  } else {
    vec3 gA = vec3(.10,.30,.15), gB = vec3(.32,.62,.30);
    alb = mix(gA,gB,smoothstep(0.,1.,v)*.8 + (inside?0.:.1));
    alb = mix(alb, vec3(.55,.8,.5), smoothstep(.06,0.,abs(u))*.5);
    alb *= .94 + .06*sin((v*10.+abs(u)*4.)*3.);
    if (shape < 1.5) alb = mix(alb*.9, vec3(.55,.2,.25), smoothstep(.6,1.,v)*.4);
    ao = mix(.5,1.,smoothstep(0.,.4,v));
    o = vec4(shade(alb,N,V,ao,.6,.35),1.);
  }
}`;

const VS_STEM = `#version 300 es
precision highp float;
layout(location=0) in vec2 aSA;
uniform mat4 uVP; uniform float uGrow, uH;
out vec3 vN; out vec3 vW; out float vS;
void main(){
  float s = aSA.x, sp = s*uGrow;
  vec3 c = vec3(.3*sin(1.5707963*sp), uH*sp, 0.);
  float r = .05*(1.-.25*s) + .11*sin(clamp((s-.93)/.07,0.,1.)*1.5707963);
  r *= 1. - smoothstep(.985,1.,s);
  vec3 d = vec3(cos(aSA.y),0.,sin(aSA.y));
  vec3 p = c + d*r;
  vN = d; vW = p; vS = s;
  gl_Position = uVP*vec4(p,1.);
}`;
const FS_STEM = `#version 300 es
precision highp float;
in vec3 vN; in vec3 vW; in float vS; uniform vec3 uCam; out vec4 o;
${SHADE}
void main(){
  vec3 alb = mix(vec3(.08,.24,.12), vec3(.28,.55,.26), smoothstep(0.,1.,vS)*.7 + .1);
  alb = mix(alb, vec3(.45,.2,.22), smoothstep(.0,.25,.12 - vS)*.0);
  o = vec4(shade(alb, normalize(vN), normalize(uCam - vW), mix(.45,1.,smoothstep(0.,.3,vS)), .5, .2), 1.);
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
if (!gl){ $('#loader').innerHTML = '<p>This page needs WebGL 2 to grow the rose. Try a recent Chrome, Safari or Firefox.</p>'; return; }

function prog(vs, fs){
  const mk = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
  const cache = {}; p.u = n => cache[n] || (cache[n] = gl.getUniformLocation(p, n)); return p;
}
const pPetal = prog(VS_PETAL, FS_PETAL), pStem = prog(VS_STEM, FS_STEM), pFloor = prog(VS_FLOOR, FS_FLOOR), pPart = prog(VS_PART, FS_PART);

/* petal grid */
const NU = 30, NV = 40;
const gridV = [];
for (let j=0;j<=NV;j++) for (let i=0;i<=NU;i++) gridV.push(-1 + 2*i/NU, j/NV);
const gridI = [];
for (let j=0;j<NV;j++) for (let i=0;i<NU;i++){ const a = j*(NU+1)+i, b = a+1, c = a+NU+1, d = c+1; gridI.push(a,b,c, b,d,c); }
const vaoPetal = gl.createVertexArray(); gl.bindVertexArray(vaoPetal);
let b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gridV), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(gridI), gl.STATIC_DRAW);

/* rose definition */
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a>>>15, 1|a); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14) >>> 0) / 4294967296; }; }
const rnd = mulberry(11);
const radial = (L,a0,k,v) => Math.abs(k) < 1e-4 ? L*Math.sin(a0)*v : L*(Math.cos(a0)-Math.cos(a0+k*v))/k;
function solveK(L,a0,r0,target){ let lo=-2.8, hi=-0.02; for (let i=0;i<50;i++){ const m=(lo+hi)/2; if (r0+radial(L,a0,m,1)-target > 0) hi=m; else lo=m; } return (lo+hi)/2; }

const H = 2.6;
const RINGS = [
  {n:3,L:.80,W:.22,r0:.035,S:[.55,.10,3.0],F:[.05,-.35,5.0],rip:0,  tipR:.012,a0B:.08},
  {n:4,L:.98,W:.30,r0:.060,S:[.80,.12,2.2],F:[.22,-.55,3.0],rip:.1, tipR:.020,a0B:.12},
  {n:5,L:1.15,W:.38,r0:.085,S:[1.0,.15,1.6],F:[.45,-.30,2.0],rip:.3,tipR:.030,a0B:.17},
  {n:6,L:1.30,W:.45,r0:.110,S:[1.15,.2,1.2],F:[.75,.10,1.5],rip:.6, tipR:.040,a0B:.22},
  {n:7,L:1.42,W:.50,r0:.135,S:[1.3,.25,.9], F:[.98,.42,1.1],rip:1.0,tipR:.050,a0B:.27}
];
const inst = [];
const push = (A,B,C,D,E) => inst.push(...A,...B,...C,...D,...E);
let pi = 0;
RINGS.forEach((R,ri) => {
  for (let j=0;j<R.n;j++){
    const i = pi++;
    const phi = ri*.95 + j*2*Math.PI/R.n + (rnd()-.5)*.18;
    const L = R.L*(.95+rnd()*.1), W = R.W*(.94+rnd()*.12);
    const r0 = R.r0 + (j%2 ? .012 : -.004);
    const a0B = R.a0B + (rnd()-.5)*.04;
    const kB = solveK(L,a0B,r0,R.tipR);
    const rm = r0 + radial(L,a0B,kB,.5);
    const cupB = clamp(.5/Math.max(rm,.07)*.9, 1, 5.5);
    const S = [R.S[0]+(rnd()-.5)*.1, R.S[1], R.S[2]];
    const F = [R.F[0]+(rnd()-.5)*.1, R.F[1]+(rnd()-.5)*.06, R.F[2]];
    push([phi,r0,.03,ri],[L,W,2.3+i*.13,i],[S[0],S[1],S[2],0],[a0B,kB,cupB,.25+.45*(1-ri/4)],[F[0],F[1],F[2],R.rip]);
  }
});
for (let j=0;j<5;j++){ // sepals
  push([j*2*Math.PI/5+.3,.10,-.02,4],[.85,.12,2.0+j*.1,-1],[1.3,.2,.4,1],[.3,.3,.4,0],[2.0,.3,.4,0]);
}
[[.36,.5],[.55,3.9]].forEach(([s,phi],k) => { // leaves
  push([phi,.05,H*s,4],[1.2,.34,.9+k*.5,-1],[1.0,.5,.6,2],[1.0,.5,.6,.3*Math.sin(Math.PI/2*s)],[1.0,.5,.6,0]);
});
const nInst = inst.length/20;
const bi = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bi); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(inst), gl.STATIC_DRAW);
for (let a=0;a<5;a++){ gl.enableVertexAttribArray(1+a); gl.vertexAttribPointer(1+a,4,gl.FLOAT,false,80,a*16); gl.vertexAttribDivisor(1+a,1); }

/* stem */
const NS = 64, NA = 12, stemV = [], stemI = [];
for (let s=0;s<=NS;s++) for (let a=0;a<NA;a++) stemV.push(s/NS, a/NA*Math.PI*2);
for (let s=0;s<NS;s++) for (let a=0;a<NA;a++){ const a0=s*NA+a, a1=s*NA+(a+1)%NA, b0=(s+1)*NA+a, b1=(s+1)*NA+(a+1)%NA; stemI.push(a0,a1,b0, a1,b1,b0); }
const vaoStem = gl.createVertexArray(); gl.bindVertexArray(vaoStem);
b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(stemV), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const ib2 = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib2); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(stemI), gl.STATIC_DRAW);

/* floor */
const vaoFloor = gl.createVertexArray(); gl.bindVertexArray(vaoFloor);
b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-6,-6, 6,-6, -6,6, 6,6]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);

/* particles */
const NP = 450, pd = new Float32Array(NP*4); const pr = mulberry(5);
for (let i=0;i<NP*4;i++) pd[i] = pr();
const vaoPart = gl.createVertexArray(); gl.bindVertexArray(vaoPart);
b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, pd, gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
gl.bindVertexArray(null);

/* ---------------- text atlas: 25 petals x 4 phrases ---------------- */
const TW = 512, TH = 640;
const wpJS = v => { v = clamp(v,0,1); const s = Math.max(Math.sin(Math.PI*Math.pow(v,1.35)),0); return Math.pow(s,.45)*(.25+.75*ss(0,.5,v)); };
function buildAtlas(){
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
  const levels = Math.floor(Math.log2(TH)) + 1;
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, TW, TH, 25);
  const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
  const ctx = cv.getContext('2d');
  const petalDefs = []; // L,W per petal index
  for (let k=0;k<25;k++){ const o = k*20; petalDefs.push([inst[o+4], inst[o+5]]); }
  for (let p=0;p<25;p++){
    const g = 24 - p, ids = [g, g+25, g+50, g+75];
    const [L,W] = petalDefs[p], sx = L/(2.5*W);
    ctx.clearRect(0,0,TW,TH);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    [.27,.43,.59,.75].forEach((v,j) => {
      const id = ids[j], text = LANGS[id][1], fam = FAMS[id];
      const maxW = wpJS(v)*TW*.74;
      let size = 58;
      ctx.font = '500 ' + size + 'px "' + fam + '", "Noto Serif", serif';
      const w = ctx.measureText(text).width*sx;
      if (w > maxW) size = Math.max(13, size*maxW/w);
      ctx.font = '500 ' + size + 'px "' + fam + '", "Noto Serif", serif';
      ctx.direction = /[֐-ۿ]/.test(text) ? 'rtl' : 'ltr';
      ctx.save(); ctx.translate(TW/2, (1-v)*TH); ctx.scale(sx,1); ctx.fillText(text, 0, 0); ctx.restore();
    });
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0,0,p, TW,TH,1, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  }
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const an = gl.getExtension('EXT_texture_filter_anisotropic');
  if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  return tex;
}

/* ---------------- timeline, camera, UI ---------------- */
const T_BUD = 8.2, T_BUD_END = 10.8, T_BLOOM = 12, T_BLOOM_END = 22;
let t = 0, az = .5, el = .22, zoom = 1, userEl = false, dragging = false, ready = false;
let tickIdx = 0, tickClock = 0, tickShown = -1;
const dpr0 = Math.min(window.devicePixelRatio || 1, 2);
let W = 0, Hh = 0, dpr = dpr0;

function resize(){
  const w = innerWidth, h = innerHeight;
  dpr = Math.min(dpr0, Math.sqrt(3.2e6/Math.max(1,w*h)));
  canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr); W = w; Hh = h;
}
addEventListener('resize', resize); resize();

const pointers = new Map(); let pinch = 0;
canvas.addEventListener('pointerdown', e => { pointers.set(e.pointerId,{x:e.clientX,y:e.clientY}); canvas.setPointerCapture(e.pointerId); dragging = true; if (pointers.size === 2){ const [a,b2] = [...pointers.values()]; pinch = Math.hypot(a.x-b2.x,a.y-b2.y); } });
canvas.addEventListener('pointermove', e => {
  const p = pointers.get(e.pointerId); if (!p) return;
  const dx = e.clientX-p.x, dy = e.clientY-p.y; p.x = e.clientX; p.y = e.clientY;
  if (pointers.size === 1){ az -= dx*.006; el = clamp(el + dy*.004, -.15, 1.25); userEl = true; }
  else if (pointers.size === 2){ const [a,b2] = [...pointers.values()]; const d = Math.hypot(a.x-b2.x,a.y-b2.y); if (pinch) zoom = clamp(zoom*pinch/d, .55, 1.8); pinch = d; }
});
const endPtr = e => { pointers.delete(e.pointerId); if (!pointers.size) dragging = false; pinch = 0; };
canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', endPtr);
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom*Math.exp(e.deltaY*.001), .55, 1.8); }, {passive:false});

const chips = [...document.querySelectorAll('[data-seek]')];
function seek(s){ t = s; }
chips.forEach(c => c.addEventListener('click', () => seek(parseFloat(c.dataset.seek))));
$('#replay').addEventListener('click', () => { t = 0; tickIdx = 0; tickClock = 0; tickShown = -1; });
window.rose = { seek, get t(){ return t; } };

function setStage(){
  const s = t < T_BUD ? 0 : t < T_BLOOM ? 1 : 2;
  chips.forEach((c,i) => c.setAttribute('aria-pressed', String(i === s)));
}
function showTick(i){
  const box = $('#tick'); box.classList.add('swap');
  setTimeout(() => {
    $('#n').textContent = i+1; $('#lang').textContent = LANGS[i][0];
    const ph = $('#phrase'); ph.textContent = LANGS[i][1];
    ph.style.fontFamily = '"' + FAMS[i] + '", "Noto Serif", serif';
    ph.dir = /[֐-ۿ]/.test(LANGS[i][1]) ? 'rtl' : 'ltr';
    box.classList.remove('swap');
  }, 230);
}

/* ---------------- frame ---------------- */
let tex = null, last = 0;
function frame(now){
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (now - last)/1000 || 0); last = now;
  if (!ready) return;
  t += dt;
  if (t > 1.5){ tickClock += dt; if (tickClock > 2.6){ tickClock = 0; tickIdx = (tickIdx+1) % 100; } if (tickShown !== tickIdx){ tickShown = tickIdx; showTick(tickIdx); } }
  setStage();

  const sg = 1 - Math.pow(1 - clamp(t/2.2,0,1), 3);
  const head = [.3*Math.sin(Math.PI/2*sg), H*sg, 0];
  const bud = clamp((t-T_BUD)/(T_BUD_END-T_BUD),0,1), bloom = clamp((t-T_BLOOM)/(T_BLOOM_END-T_BLOOM),0,1);

  const a1 = ss(7, 10.5, t), a2 = ss(T_BLOOM, T_BLOOM_END, t);
  const ty = 1.45 + (2.75-1.45)*a1 - .1*a2;
  const asp = W/Hh;
  let dist = (8 + (5 - 8)*a1 + .7*a2) * zoom * (asp < 1 ? Math.pow(1/asp,.6) : 1);
  if (!dragging && !reduceMotion) az += dt*.14;
  if (!userEl) el += (.2 + .3*a2 - el)*Math.min(1, dt*1.5);
  const tg = [head[0]*.5, ty, 0];
  const eye = [tg[0] + dist*Math.cos(el)*Math.sin(az), tg[1] + dist*Math.sin(el), dist*Math.cos(el)*Math.cos(az)];
  const vp = M.mul(M.persp(.62, asp, .1, 60), M.look(eye, tg, [0,1,0]));

  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.CULL_FACE);

  // floor glow
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(pFloor); gl.uniformMatrix4fv(pFloor.u('uVP'), false, vp); gl.uniform1f(pFloor.u('uTime'), t);
  gl.bindVertexArray(vaoFloor); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  // solid parts
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  gl.useProgram(pStem); gl.uniformMatrix4fv(pStem.u('uVP'), false, vp); gl.uniform3fv(pStem.u('uCam'), eye);
  gl.uniform1f(pStem.u('uGrow'), sg); gl.uniform1f(pStem.u('uH'), H);
  gl.bindVertexArray(vaoStem); gl.drawElements(gl.TRIANGLES, stemI.length, gl.UNSIGNED_SHORT, 0);

  gl.useProgram(pPetal); gl.uniformMatrix4fv(pPetal.u('uVP'), false, vp); gl.uniform3fv(pPetal.u('uCam'), eye);
  gl.uniform3fv(pPetal.u('uHead'), head); gl.uniform1f(pPetal.u('uTime'), t);
  gl.uniform1f(pPetal.u('uBud'), bud); gl.uniform1f(pPetal.u('uBloom'), bloom);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.uniform1i(pPetal.u('uTex'), 0);
  gl.bindVertexArray(vaoPetal); gl.drawElementsInstanced(gl.TRIANGLES, gridI.length, gl.UNSIGNED_SHORT, 0, nInst);

  // particles
  gl.enable(gl.BLEND); gl.depthMask(false);
  gl.useProgram(pPart); gl.uniformMatrix4fv(pPart.u('uVP'), false, vp);
  gl.uniform1f(pPart.u('uTime'), reduceMotion ? t*.3 : t); gl.uniform1f(pPart.u('uPx'), 5*dpr);
  gl.bindVertexArray(vaoPart); gl.drawArrays(gl.POINTS, 0, NP);
  gl.depthMask(true);
}

(async () => {
  await loadFonts();
  tex = buildAtlas();
  ready = true;
  $('#loader').classList.add('done');
})();
requestAnimationFrame(frame);
})();
