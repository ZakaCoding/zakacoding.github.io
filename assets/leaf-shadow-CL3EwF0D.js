import{c as e,p as t,r as n}from"./preload-helper-fCfCtnPl.js";var r=t(e(),1);function i({paused:e,inView:t,visible:n,reduced:r}){return!e&&t&&n&&!r}function a(e,t=`120px`){let[n,i]=(0,r.useState)(!0);return(0,r.useEffect)(()=>{let n=e.current;if(!n||typeof IntersectionObserver>`u`)return;let r=new IntersectionObserver(e=>i(e.some(e=>e.isIntersecting)),{rootMargin:t});return r.observe(n),()=>r.disconnect()},[e,t]),n}var o=e=>(document.addEventListener(`visibilitychange`,e),()=>document.removeEventListener(`visibilitychange`,e));function s(){return(0,r.useSyncExternalStore)(o,()=>document.visibilityState!==`hidden`,()=>!0)}var c=`(prefers-reduced-motion: reduce)`,l=e=>{if(typeof matchMedia!=`function`)return()=>{};let t=matchMedia(c);return t.addEventListener(`change`,e),()=>t.removeEventListener(`change`,e)};function u(){return(0,r.useSyncExternalStore)(l,()=>typeof matchMedia==`function`&&matchMedia(c).matches,()=>!1)}function d(e,t){let n=a(e),r=s(),o=u();return{live:i({paused:t,inView:n,visible:r,reduced:o}),reduced:o}}var f=`
[data-kn-ill][data-live="false"] *, [data-kn-ill][data-live="false"] *::before, [data-kn-ill][data-live="false"] *::after { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) { [data-kn-ill] *, [data-kn-ill] *::before, [data-kn-ill] *::after { animation: none !important; } }
`,p=n();function m(e=`radial`){switch(e){case`none`:return;case`top`:return`linear-gradient(to bottom, #000 0%, #000 35%, transparent 100%)`;case`bottom`:return`linear-gradient(to top, #000 0%, #000 35%, transparent 100%)`;case`edges`:return`linear-gradient(to right, transparent, #000 14%, #000 86%, transparent), linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent)`;default:return`radial-gradient(ellipse 70% 65% at 50% 45%, #000 35%, transparent 100%)`}}function h(e=`none`){switch(e){case`center`:return`radial-gradient(ellipse 48% 46% at 50% 50%, transparent 62%, #000 100%)`;case`band`:return`linear-gradient(to bottom, #000 0%, #000 18%, transparent 34%, transparent 74%, #000 90%, #000 100%)`;default:return}}function g(e=`radial`,t=`none`){let n=[m(e),h(t)].filter(Boolean);return n.length?n.join(`, `):void 0}function _(e=`radial`,t=`none`){return e===`edges`||e!==`none`&&t!==`none`?`intersect`:void 0}function v(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var y=(...e)=>e.filter(Boolean).join(` `),b=(0,r.forwardRef)(function({name:e,live:t,mask:n=`radial`,focus:r=`none`,css:i,layer:a,className:o,style:s,children:c},l){let u=g(n,r),d=_(n,r);return(0,p.jsxs)(`div`,{ref:l,"data-kn-ill":e,"data-kn-bg":e,"data-live":t,className:y(`kn-frame`,o),style:s,children:[(0,p.jsx)(`style`,{children:`${f}\n${i??``}`}),(0,p.jsx)(`div`,{"aria-hidden":`true`,className:`kn-layer`,style:u?{maskImage:u,WebkitMaskImage:u,maskComposite:d,WebkitMaskComposite:d===`intersect`?`source-in`:void 0}:void 0,children:a}),c]})});function x(e,t){let n=document.createElement(`span`);n.style.color=t,n.style.display=`none`,e.appendChild(n);let r=getComputedStyle(n).color;n.remove();let i=document.createElement(`canvas`);i.width=i.height=1;let a=i.getContext(`2d`,{willReadFrequently:!0});if(!a)return[128,128,128,255];a.fillStyle=r||`rgb(128 128 128)`,a.fillRect(0,0,1,1);let o=a.getImageData(0,0,1,1).data;return[o[0]??0,o[1]??0,o[2]??0,o[3]??0]}function S(e){let t=new MutationObserver(e);t.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`,`style`,`data-theme`]});let n=matchMedia(`(prefers-color-scheme: dark)`);return n.addEventListener(`change`,e),()=>{t.disconnect(),n.removeEventListener(`change`,e)}}function C(e){let t=e.offsetWidth,n=t?e.getBoundingClientRect().width/t:1;return n>0&&Number.isFinite(n)?n:1}function w(e,t,n=2){let r=Math.max(1,Math.round(t.clientWidth)),i=Math.max(1,Math.round(t.clientHeight)),a=Math.min(n,window.devicePixelRatio||1)*C(t),o=Math.round(r*a),s=Math.round(i*a);return e.width!==o&&(e.width=o),e.height!==s&&(e.height=s),e.style.width=`${r}px`,e.style.height=`${i}px`,{w:r,h:i,dpr:a,W:o,H:s}}function T(e,t,n){return Number.isFinite(e)?e<t?t:e>n?n:e:t}function E(e=1){return T(e,0,2)}function D(e=.58){return T(e,.2,1)}function O(e=.55){return T(e,0,1)}function k(e){return+(e===`organic`)}function A(e){return[e[0]/255,e[1]/255,e[2]/255]}function j(e,t,n){let r=T(n,0,1);return[Math.round(e[0]+(t[0]-e[0])*r),Math.round(e[1]+(t[1]-e[1])*r),Math.round(e[2]+(t[2]-e[2])*r)]}function M(e,t=1){return t>=.999?`rgb(${e[0]} ${e[1]} ${e[2]})`:`rgb(${e[0]} ${e[1]} ${e[2]} / ${T(t,0,1).toFixed(3)})`}var N={grass:{litBase:[236,242,178],litHigh:[248,251,208],litMid:[154,204,148],shadeBase:[76,132,96],shadeDeep:[44,92,62],shadeMid:[116,168,122],bloom:[248,252,208],bloomAlpha:.16,shadowAlpha:.98},crayon:{litBase:[247,230,108],litHigh:[252,243,158],litMid:[94,178,72],shadeBase:[18,102,56],shadeDeep:[10,66,36],shadeMid:[56,144,68],bloom:[255,244,170],bloomAlpha:.12,shadowAlpha:.96},pastel:{litBase:[245,242,194],litHigh:[252,249,218],litMid:[168,212,168],shadeBase:[92,142,120],shadeDeep:[56,98,82],shadeMid:[130,178,148],bloom:[252,248,214],bloomAlpha:.14,shadowAlpha:.94},meadow:{litBase:[204,217,132],litHigh:[236,244,172],litMid:[52,118,41],shadeBase:[10,42,16],shadeDeep:[5,24,10],shadeMid:[34,86,32],bloom:[232,242,162],bloomAlpha:.18,shadowAlpha:.98},paper:{litBase:[250,247,239],litHigh:[255,253,248],litMid:[238,234,220],shadeBase:[154,156,142],shadeDeep:[108,112,100],shadeMid:[192,191,178],bloom:[255,248,224],bloomAlpha:.16,shadowAlpha:.94}},P={grass:{litBase:[142,194,134],litHigh:[188,228,168],litMid:[66,114,78],shadeBase:[16,40,26],shadeDeep:[7,22,14],shadeMid:[36,74,50],bloom:[184,230,172],bloomAlpha:.14,shadowAlpha:.98},crayon:{litBase:[212,196,98],litHigh:[236,222,138],litMid:[72,136,62],shadeBase:[14,52,32],shadeDeep:[8,30,18],shadeMid:[42,92,48],bloom:[224,212,136],bloomAlpha:.12,shadowAlpha:.96},pastel:{litBase:[146,182,178],litHigh:[188,218,212],litMid:[78,118,118],shadeBase:[20,34,40],shadeDeep:[10,18,24],shadeMid:[48,76,82],bloom:[188,220,222],bloomAlpha:.12,shadowAlpha:.96},meadow:{litBase:[164,186,104],litHigh:[212,226,144],litMid:[44,96,42],shadeBase:[8,26,14],shadeDeep:[4,14,8],shadeMid:[26,62,28],bloom:[218,226,148],bloomAlpha:.16,shadowAlpha:.98},paper:{litBase:[64,78,98],litHigh:[94,112,138],litMid:[44,54,70],shadeBase:[14,18,26],shadeDeep:[7,10,15],shadeMid:[28,36,48],bloom:[176,204,240],bloomAlpha:.14,shadowAlpha:.96}};function ee(e,t,n,r){let i=t?P[e]:N[e],a=i.litBase,o=i.litHigh,s=i.litMid,c=i.shadeBase,l=i.shadeDeep,u=i.shadeMid,d=i.bloom;return n&&(a=n,o=j(n,[255,255,244],t?.24:.34),s=j(n,c,.2),d=j(n,[255,248,218],.45)),r&&(c=r,l=j(r,[0,0,0],t?.46:.38),u=j(r,a,.3)),{litBase:a,litHigh:o,litMid:s,shadeBase:c,shadeDeep:l,shadeMid:u,bloom:d,bloomAlpha:i.bloomAlpha,shadowAlpha:i.shadowAlpha}}function te(e=-35){let t=(Number.isFinite(e)?e:-35)*Math.PI/180;return[Math.cos(t),Math.sin(t)]}function ne(e,t,n=280){let r=Math.max(1,e),i=Math.max(1,t),a=Math.min(1,n/Math.max(r,i));return{sw:Math.max(48,Math.round(r*a)),sh:Math.max(48,Math.round(i*a)),pad:24}}function re(e=.58,t=13){let n=D(e),r=v(t),i=[],a=[{ax:.96,ay:.04,depth:1,dirX:-.44,dirY:.3,scale:1.12,minDensity:.2},{ax:.8,ay:-.02,depth:0,dirX:-.34,dirY:.36,scale:1.08,minDensity:.2},{ax:.98,ay:.24,depth:0,dirX:-.42,dirY:.22,scale:1.04,minDensity:.2},{ax:.58,ay:.02,depth:2,dirX:-.28,dirY:.36,scale:1.02,minDensity:.2},{ax:.9,ay:.46,depth:0,dirX:-.42,dirY:.2,scale:.96,minDensity:.22},{ax:.7,ay:.26,depth:1,dirX:-.32,dirY:.36,scale:.96,minDensity:.24},{ax:.58,ay:.46,depth:0,dirX:-.26,dirY:.3,scale:.9,minDensity:.28},{ax:.16,ay:.04,depth:2,dirX:.24,dirY:.26,scale:.84,minDensity:.24},{ax:.7,ay:.7,depth:1,dirX:-.28,dirY:.22,scale:.88,minDensity:.34},{ax:.42,ay:.3,depth:1,dirX:-.22,dirY:.24,scale:.84,minDensity:.42},{ax:.34,ay:.52,depth:2,dirX:-.22,dirY:.24,scale:.82,minDensity:.52},{ax:.06,ay:.34,depth:2,dirX:.24,dirY:.18,scale:.78,minDensity:.62},{ax:.86,ay:.76,depth:2,dirX:-.26,dirY:.14,scale:.8,minDensity:.72},{ax:.48,ay:.78,depth:2,dirX:-.22,dirY:.16,scale:.78,minDensity:.8}],o=0;for(let e=0;e<a.length;e++){let t=a[e];if(n<t.minDensity-.04)continue;let s=t.depth===0?.94:t.depth===1?.78:.58,c=(r()-.5)*.04,l=(r()-.5)*.04,u=t.dirX*(.88+r()*.26),d=t.dirY*(.88+r()*.26),f=Math.atan2(d,u),p=[],m=Math.max(3,Math.round((3.4+n*2.2)*t.scale));for(let e=0;e<m;e++){let i=.18+(e+.2+r()*.55)/m*.78,a=f+(e%2==0?1:-1)*(.48+r()*.45),o=(.09+r()*.1)*t.scale*(1.05-i*.28),c=u*i,l=d*i,h=Math.max(4,Math.round((4.5+n*3.5)*t.scale));for(let e=0;e<h;e++){let n=e>=h-3,u=n?.88+r()*.14:.22+e/Math.max(1,h-3)*.62,d=e%2==0?1:-1,f=c+Math.cos(a)*o*u+(r()-.5)*.018,m=l+Math.sin(a)*o*u+(r()-.5)*.018,g=(.044+r()*.038)*t.scale*(n?.88:1),_=.28+r()*.22,v=n?a+(e-(h-2))*.55+(r()-.5)*.28:a+d*(.42+r()*.58)+(r()-.5)*.24;p.push({ox:f,oy:m,len:g,aspect:_,rot:v,curve:(r()-.5)*.46,alpha:(.62+r()*.34)*s,flutterPhase:r()*Math.PI*2,flutterFreq:.9+r()*.65,reach:Math.min(1,i+u*.25)})}}o+=p.length,i.push({ax:t.ax+c,ay:t.ay+l,depth:t.depth,phase:r()*Math.PI*2,freq:.74+r()*.45,amp:(.016+r()*.014)*(t.depth===0?1.12:t.depth===1?.92:.68),rotAmp:(.04+r()*.03)*(t.depth===0?1.1:.82),twigDx:u,twigDy:d,leaves:p})}return{boughs:i,leafCount:o}}function ie(e,t,n,r,i,a,o,s){let c=E(t);if(c===0)return[0,0,0];let l=.35+c*.65,u=.55+c*.55,d=Math.sin(e*.56*u*r+n),f=Math.sin(e*.29*u*r+n*1.73+.9),p=Math.cos(e*.41*u*r+n*1.31),m=d*.68+f*.32;return[(m*o-p*.35*s)*i*l,(m*s+p*.35*o)*i*l,(d*.65+f*.35)*a*l]}function ae(e,t,n,r,i){let a=E(t);if(a===0)return 0;let o=.7+a*.65,s=.45+i*.85,c=Math.sin(e*1.55*o*r+n),l=Math.sin(e*2.45*o*r+n*1.41);return(c*.65+l*.35)*.085*(.4+a*.6)*s}function oe(e,t,n,r=.32){if(n.energy<=.002)return[0,0,0];let i=e-n.x,a=t-n.y,o=i*i+a*a;if(o>=r*r)return[0,0,0];let s=Math.sqrt(o),c=1-s/r,l=c*c*(3-2*c)*n.energy,u=s>1e-4?i/s:0,d=s>1e-4?a/s:0,f=.048*l;return[u*f+n.vx*.025*l,d*f+n.vy*.025*l,(u*.14-d*.08)*l]}function se(e,t,n,r){let i=r-n.startTime;if(i<0||i>2.6||n.strength<=.002)return[0,0,0];let a=e-n.x,o=t-n.y,s=Math.hypot(a,o),c=.03+i*.42,l=.08+i*.07,u=(s-c)/l,d=Math.exp(-u*u)*n.strength*Math.exp(-i*1.15)*T(i/.08,0,1);if(d<=.001)return[0,0,0];let f=s>1e-4?a/s:0,p=s>1e-4?o/s:0,m=.052*d;return[f*m,p*m,(f*.16-p*.1)*d]}function ce(e,t,n){let r=O(e),i=t===0?.65:t===1?.98:1.38;return Math.max(.7,(1.1+r*8.2)*i*n)}var F=165e3,I=6,L=1/120,R={grass:{count:165e3,len:.06,wid:.0017,ang:.12,spread:.56,curve:.22,bend:.022,alpha:.82,soft:.58,tooth:.22,steps:0},crayon:{count:28e3,len:.112,wid:.0084,ang:.82,spread:.38,curve:.1,bend:.01,alpha:.92,soft:.24,tooth:.96,steps:4},pastel:{count:42e3,len:.075,wid:.0112,ang:1.32,spread:.58,curve:.24,bend:.012,alpha:.44,soft:.88,tooth:.54,steps:0},meadow:{count:165e3,len:.06,wid:.0017,ang:.1,spread:.56,curve:.22,bend:.022,alpha:.86,soft:.58,tooth:.14,steps:0}},z=`
float h21(vec2 p) {
  vec2 k = fract(p * vec2(0.1031, 0.11369));
  k += dot(k, k.yx + 33.33);
  return fract((k.x + k.y) * k.x);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x),
    mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

vec2 vnoise2(vec2 p) {
  return vec2(vnoise(p), vnoise(p + vec2(27.3, 13.7))) - 0.5;
}


const float SHADOW_TEX_ASPECT = 768.0 / 576.0;

vec2 coverShadowUv(vec2 uv, float aspect) {
  float a = max(0.2, aspect);
  vec2 s = a < SHADOW_TEX_ASPECT
    ? vec2(a / SHADOW_TEX_ASPECT, 1.0)
    : vec2(1.0, SHADOW_TEX_ASPECT / a);
  return (uv - 0.5) * s + 0.5;
}

const vec2 BREEZE_AXIS = vec2(0.966, 0.258);

float gustEnvelope(vec2 p, float t) {
  float along = dot(p, BREEZE_AXIS);
  float across = dot(p, vec2(-BREEZE_AXIS.y, BREEZE_AXIS.x));
  float frontA = vnoise(vec2(along * 1.45 - t * 0.34, across * 0.78 + t * 0.03));
  float frontB = vnoise(vec2(along * 3.6 - t * 0.92, across * 1.9 - t * 0.05) + 19.0);
  return smoothstep(0.24, 0.84, frontA * 0.72 + frontB * 0.28);
}

vec2 evalClickWave(vec2 uv, vec4 rip, float aspect) {
  float strength = rip.w;
  float age = rip.z;
  if (strength <= 0.001 || age < 0.0 || age > 2.6) return vec2(0.0);
  vec2 delta = (uv - rip.xy) * vec2(aspect, 1.0);
  float dist = length(delta);
  float rad = 0.03 + age * 0.44;
  float wid = 0.085 + age * 0.07;
  float band = (dist - rad) / wid;
  float env = exp(-band * band) * strength * exp(-age * 1.05) * smoothstep(0.0, 0.06, age);
  vec2 dir = dist > 0.0005 ? delta / dist : vec2(0.0);
  return dir * cos(band * 2.1) * env * 1.45;
}

vec2 windVelocity(vec2 worldP, vec2 uv, float t, float windAmp, float aspect, vec4 ptr, vec2 ptrVel, vec4 r0, vec4 r1, vec4 r2) {
  float breath = 0.78 + 0.22 * sin(t * 0.16 + 1.2 * sin(t * 0.06));
  float speed = (0.16 + 0.52 * gustEnvelope(worldP, t)) * breath;
  float veer = (vnoise(worldP * 1.15 + vec2(-t * 0.15, t * 0.05) + 37.0) - 0.5) * 0.72;
  float cv = cos(veer);
  float sv = sin(veer);
  vec2 dir = vec2(BREEZE_AXIS.x * cv - BREEZE_AXIS.y * sv, BREEZE_AXIS.x * sv + BREEZE_AXIS.y * cv);
  vec2 eddy = vnoise2(worldP * 12.5 - BREEZE_AXIS * t * 2.5 + vec2(0.0, t * 0.28))
            + 0.55 * vnoise2(worldP * 27.0 - BREEZE_AXIS * t * 5.2 - vec2(t * 0.45, 0.0));
  vec2 vel = (dir + eddy * 0.48) * speed * windAmp;

  if (ptr.z > 0.002) {
    vec2 dp = (uv - ptr.xy) * vec2(aspect, 1.0);
    float dist = length(dp);
    float fall = smoothstep(0.28, 0.0, dist) * ptr.z;
    vec2 pdir = dist > 0.0005 ? dp / dist : vec2(0.0);
    vel += (pdir * 0.95 + ptrVel * 0.45) * fall;
  }

  vel += evalClickWave(uv, r0, aspect);
  vel += evalClickWave(uv, r1, aspect);
  vel += evalClickWave(uv, r2, aspect);
  return vel;
}

vec2 canopyDrift(vec2 worldP, float t, float windAmp, float aspect, float layerHeight) {
  /* layerHeight: 0.0 = near/lower crisp twigs (livelier flutter), 1.0 = high/upper boughs (slower, broader drift) */
  float gain = (0.58 + 0.42 * windAmp) * min(windAmp * 10.0, 1.0);
  if (gain <= 0.0001) return vec2(0.0);

  vec2 seedOff = mix(vec2(0.0, 0.0), vec2(17.4, 9.2), layerHeight);
  float freqScale = mix(1.0, 0.58, layerHeight);
  float ph = vnoise(worldP * mix(0.82, 0.54, layerHeight) + seedOff) * 4.4;
  float swayWave = sin(t * 0.82 * freqScale + ph)
                 + 0.46 * sin(t * 1.72 * freqScale + ph * 1.62 + layerHeight * 2.1)
                 + 0.22 * sin(t * 2.65 * freqScale + ph * 2.15);
  vec2 swayDir = mix(vec2(1.0, 0.34), vec2(0.88, 0.46), layerHeight);
  vec2 sway = swayDir * swayWave * mix(1.18, 0.74, clamp(worldP.x / max(0.2, aspect), 0.0, 1.0));

  /* Gentle local twig rustle keeps pointed leaf silhouettes crisp and coherent in motion */
  vec2 flutter = vnoise2(worldP * mix(3.1, 1.85, layerHeight) + vec2(t * 0.46, -t * 0.34) * freqScale + seedOff * 1.3)
               + 0.45 * vnoise2(worldP * mix(6.4, 3.6, layerHeight) - vec2(t * 0.72, t * 0.54) * freqScale + seedOff * 2.1);

  float gust = 0.74 + 0.26 * gustEnvelope(worldP + seedOff * 0.12, t);
  float swayAmp = mix(0.017, 0.014, layerHeight);
  float flutterAmp = mix(0.011, 0.006, layerHeight);
  return (sway * swayAmp + flutter * flutterAmp) * gust * gain;
}
`,B=`#version 300 es
precision highp float;
layout(location = 1) in vec2 aRoot;
layout(location = 2) in vec4 aAttr;
layout(location = 3) in vec4 aState;

uniform float uTime;
uniform float uDt;
uniform float uWind;
uniform float uAspect;
uniform vec4 uPointer;
uniform vec2 uPointerVel;
uniform vec4 uRipple0;
uniform vec4 uRipple1;
uniform vec4 uRipple2;

out vec4 vNextState;
${z}

void main() {
  vec2 tip = aState.xy;
  vec2 vel = aState.zw;
  vec2 worldP = vec2(aRoot.x * uAspect, aRoot.y);

  /* Shorter blades oscillate briskly; longer blades sway lazily */
  float omega = 6.28318 * mix(4.3, 2.05, aAttr.z) * (0.86 + 0.28 * aAttr.w);
  vec2 air = windVelocity(worldP, aRoot, uTime, uWind, uAspect, uPointer, uPointerVel, uRipple0, uRipple1, uRipple2);
  vec2 rel = air - vel * 0.032;

  /* Aerodynamic drag + nonlinear cantilever restoring spring + internal damping */
  vec2 acc = 155.0 * rel * length(rel)
           - omega * omega * tip * (1.0 + 1.45 * dot(tip, tip))
           - 0.24 * omega * vel;

  vel += acc * uDt;
  tip += vel * uDt;
  /* Safety clamp to keep physics rock-solid across extreme gusts or tab resumes */
  float mag = length(tip);
  if (mag > 1.8) tip *= 1.8 / mag;
  vNextState = vec4(tip, vel);
}
`,V=`#version 300 es
precision highp float;
out vec4 fragOut;
void main() { fragOut = vec4(0.0); }
`,H=`#version 300 es
precision highp float;
layout(location = 0) in vec2 aStrip;
layout(location = 1) in vec2 aRoot;
layout(location = 2) in vec4 aAttr;
layout(location = 3) in vec4 aState;

uniform sampler2D uShadowTex;
uniform float uTime;
uniform float uWind;
uniform float uAspect;
uniform float uMargin;
uniform float uHeightPx;

uniform float uLen;
uniform float uWid;
uniform float uAng;
uniform float uSpread;
uniform float uCurve;
uniform float uBend;
uniform float uSteps;

uniform vec3 uShade;
uniform vec3 uMid;
uniform vec3 uLit;

uniform vec4 uPointer;
uniform vec2 uPointerVel;
uniform vec4 uRipple0;
uniform vec4 uRipple1;
uniform vec4 uRipple2;

out vec3 vColor;
out vec3 vCoords;
${z}

void main() {
  /* Tapered curved ribbon geometry planted at worldP */
  vec2 rootUv = aRoot;
  vec2 worldP = vec2(rootUv.x * uAspect, rootUv.y);

  float flowAngle = uAng + (aAttr.y - 0.5) * 2.0 * uSpread + (vnoise(worldP * 2.25 + 4.8) - 0.5) * 0.88;
  vec2 dir = vec2(sin(flowAngle), -cos(flowAngle));
  vec2 nrm = vec2(dir.y, -dir.x);

  float s = aStrip.x;
  float sc = s - 0.5;
  float bladeLen = uLen * (0.56 + 0.88 * aAttr.z);
  vec2 pos = worldP + dir * sc * bladeLen + nrm * (aAttr.w - 0.5) * 2.0 * uCurve * bladeLen * (sc * sc * 4.0);

  /* Cantilevered wind deflection with realistic arc-length foreshortening */
  vec2 lean = aState.xy;
  vec2 bent = lean * uBend * 2.35 * (0.56 + 0.88 * aAttr.z) * s * s * (3.0 - s) * 0.5;
  pos += bent - dir * 0.58 * dot(bent, bent) / max(0.001, bladeLen);

  /* Sample shadow at rootUv so each individual blade carries one coherent hue from root to tip */
  vec2 uv = rootUv;
  vec2 sampleWorldP = worldP;

  /* Interactive breeze nudge on overhead leaf shadow */
  vec2 gustShift = vec2(0.0);
  if (uPointer.z > 0.002) {
    vec2 dp = (uv - uPointer.xy) * vec2(uAspect, 1.0);
    float dist = length(dp);
    float f = smoothstep(0.30, 0.0, dist) * uPointer.z;
    vec2 pdir = dist > 0.0005 ? dp / dist : vec2(0.0);
    gustShift += pdir * f * 0.028;
  }
  gustShift += (evalClickWave(uv, uRipple0, uAspect) + evalClickWave(uv, uRipple1, uAspect) + evalClickWave(uv, uRipple2, uAspect)) * 0.018;

  /* Sample two drifting soft optical canopy layers (B channel) so dappled sunlight breathes across grass tufts */
  vec2 d1 = (canopyDrift(sampleWorldP, uTime, uWind, uAspect, 0.0) - gustShift) / vec2(max(0.2, uAspect), 1.0);
  vec2 d2 = (canopyDrift(sampleWorldP, uTime, uWind, uAspect, 1.0) - gustShift * 0.65) / vec2(max(0.2, uAspect), 1.0);
  float sA = textureLod(uShadowTex, clamp(coverShadowUv(uv + d1, uAspect), 0.0, 1.0), 0.0).b;
  float sB = textureLod(uShadowTex, clamp(coverShadowUv(uv + d2, uAspect), 0.0, 1.0), 0.0).b;

  /* Optical canopy aperture breathing: sunlit pools organically open and close as overlapping boughs sway */
  float open = smoothstep(0.25, 0.75, vnoise(sampleWorldP * 3.0 + vec2(uTime * 0.25, uTime * 0.18)));
  float lightVal = mix(min(sA, sB), max(sA, sB), mix(0.30, 0.70, open));
  lightVal *= 1.0 + 0.04 * uWind * sin(uTime * 0.37);
  float L = smoothstep(0.07, 0.76, lightVal);

  /* Individual blade hue/light variation + sunlit sheen when wind bends blades flat */
  L = clamp(L + (aAttr.x - 0.5) * 0.14 + 0.075 * min(length(lean), 1.0) * min(uBend * 48.0, 1.0), 0.0, 1.0);
  if (uSteps > 0.5) {
    L = clamp((floor(L * uSteps + (aAttr.y - 0.5) * 0.48) + 0.5) / uSteps, 0.0, 1.0);
  }
  vec3 tint = L < 0.5 ? mix(uShade, uMid, L * 2.0) : mix(uMid, uLit, L * 2.0 - 1.0);
  vColor = tint * (0.91 + 0.18 * aAttr.z);

  float minWid = 1.35 / max(1.0, uHeightPx);
  float wid = max(uWid * (0.62 + 0.78 * aAttr.x), minWid) * (1.0 - pow(abs(sc * 2.0), 2.4));
  pos += nrm * aStrip.y * wid * 0.5;

  vCoords = vec3(s, aStrip.y, aAttr.w);
  vec2 ndc = (pos + uMargin) / vec2(uAspect + 2.0 * uMargin, 1.0 + 2.0 * uMargin);
  gl_Position = vec4(ndc.x * 2.0 - 1.0, 1.0 - ndc.y * 2.0, 0.0, 1.0);
}
`,U=`#version 300 es
precision highp float;
in vec3 vColor;
in vec3 vCoords;

uniform float uAlpha;
uniform float uSoft;
uniform float uTooth;

out vec4 fragOut;

float h21(vec2 p) {
  vec2 k = fract(p * vec2(0.1031, 0.11369));
  k += dot(k, k.yx + 33.33);
  return fract((k.x + k.y) * k.x);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x),
    mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  float a = uAlpha * smoothstep(1.0, 1.0 - uSoft, abs(vCoords.y));
  /* Cold-press paper tooth & longitudinal dry-brush streaks for crayon/pastel/grass tactile feel */
  float tooth = vnoise(gl_FragCoord.xy * 0.42) * 0.6 + vnoise(gl_FragCoord.xy * 1.12) * 0.4;
  float streak = vnoise(vec2(vCoords.y * 2.5 + vCoords.z * 42.0, vCoords.x * 5.2));
  a *= mix(1.0, smoothstep(0.28, 0.58, tooth * 0.7 + streak * 0.3), uTooth);
  if (a <= 0.004) discard;
  fragOut = vec4(vColor, a);
}
`,W=`#version 300 es
precision highp float;
layout(location = 0) in vec2 aQuad;
out vec2 vUv;
void main() {
  vUv = vec2(aQuad.x * 0.5 + 0.5, 0.5 - aQuad.y * 0.5);
  gl_Position = vec4(aQuad, 0.0, 1.0);
}
`,G=`#version 300 es
precision highp float;
in vec2 vUv;

uniform sampler2D uShadowTex;
uniform vec2 uRes;
uniform float uTime;
uniform float uWind;
uniform float uAspect;
uniform float uEdge;
uniform float uSeed;
uniform float uMode; /* 0 = full paper mode, 1 = bleed undercoat behind strokes */
uniform vec2 uSun;

uniform vec3 uLitBase;
uniform vec3 uLitHigh;
uniform vec3 uLitMid;
uniform vec3 uShadeBase;
uniform vec3 uShadeDeep;
uniform vec3 uShadeMid;
uniform vec3 uBloom;
uniform float uBloomAlpha;
uniform float uShadowAlpha;

uniform vec4 uPointer;
uniform vec2 uPointerVel;
uniform vec4 uRipple0;
uniform vec4 uRipple1;
uniform vec4 uRipple2;

out vec4 fragOut;
${z}

float fbm3(vec2 p) {
  float sum = 0.0;
  float amp = 0.54;
  mat2 m = mat2(0.82, 0.57, -0.57, 0.82);
  for (int i = 0; i < 3; i++) {
    sum += amp * vnoise(p);
    p = m * p * 2.04 + vec2(11.3, 7.1);
    amp *= 0.48;
  }
  return sum;
}

void main() {
  vec2 uv = vUv;
  vec2 worldP = vec2(uv.x * uAspect, uv.y);

  vec2 gustShift = vec2(0.0);
  if (uPointer.z > 0.002) {
    vec2 dp = (uv - uPointer.xy) * vec2(uAspect, 1.0);
    float dist = length(dp);
    float f = smoothstep(0.30, 0.0, dist) * uPointer.z;
    vec2 pdir = dist > 0.0005 ? dp / dist : vec2(0.0);
    gustShift += pdir * f * 0.025;
  }
  gustShift += (evalClickWave(uv, uRipple0, uAspect) + evalClickWave(uv, uRipple1, uAspect) + evalClickWave(uv, uRipple2, uAspect)) * 0.016;

  /* Sample independent near (R) and high (G) canopy lightmap channels for zero-ghosting dappled light */
  vec2 d1 = (canopyDrift(worldP, uTime, uWind, uAspect, 0.0) - gustShift) / vec2(max(0.2, uAspect), 1.0);
  vec2 d2 = (canopyDrift(worldP, uTime, uWind, uAspect, 1.0) - gustShift * 0.65) / vec2(max(0.2, uAspect), 1.0);
  float sNear = texture(uShadowTex, clamp(coverShadowUv(uv + d1, uAspect), 0.0, 1.0)).r;
  float sHigh = texture(uShadowTex, clamp(coverShadowUv(uv + d2, uAspect), 0.0, 1.0)).g;

  float lightVal = sNear * mix(1.0, sHigh, 0.72);
  lightVal *= 1.0 + 0.028 * uWind * sin(uTime * 0.37 + worldP.x * 0.6);
  float L = smoothstep(0.08, 0.86, lightVal);
  float shadow = 1.0 - L;

  if (uMode > 0.5) {
    /* Seamless solid tonal basecoat behind bleed-mode strokes so zero gaps show at edges */
    vec3 under = L < 0.5 ? mix(uShadeBase, uLitMid, L * 2.0) : mix(uLitMid, uLitBase, L * 2.0 - 1.0);
    fragOut = vec4(under, 1.0);
    return;
  }

  float seedOff = mod(uSeed * 1.73, 31.0);
  float sunGrad = clamp(dot(uv - 0.5, vec2(-uSun.x, uSun.y)) * 0.7 + 0.5, 0.0, 1.0);
  float grain = vnoise(worldP * 240.0 + seedOff) * 0.62 + vnoise(worldP * 480.0 + seedOff + 4.7) * 0.38;

  vec3 litPaper = mix(uLitMid, uLitBase, 0.45 + 0.55 * sunGrad);
  litPaper = mix(litPaper, uLitHigh, smoothstep(0.42, 0.88, grain) * 0.42);

  vec3 shadePaper = mix(uShadeMid, uShadeBase, smoothstep(0.18, 0.68, shadow));
  shadePaper = mix(shadePaper, uShadeDeep, smoothstep(0.62, 0.96, shadow));
  shadePaper *= 0.96 + 0.08 * grain;

  vec3 col = mix(litPaper, shadePaper, clamp(shadow * uShadowAlpha, 0.0, 1.0));
  col += uBloom * (L * uBloomAlpha * 0.35);

  float alpha = 1.0;
  if (uEdge > 0.5) {
    /* Handmade deckle cotton paper border for organic swatch mode */
    vec2 pad = vec2(0.058, 0.068);
    vec2 c = abs(uv - 0.5) - (vec2(0.5) - pad);
    float boxDist = max(c.x, c.y);
    float deckle = (fbm3(worldP * 30.0 + seedOff) - 0.45) * 0.011 + (vnoise(worldP * 140.0 + seedOff) - 0.5) * 0.0035;
    float px = 1.4 / max(1.0, min(uRes.x, uRes.y));
    alpha = 1.0 - smoothstep(-px, px, boxDist - deckle);
  }
  fragOut = vec4(clamp(col, 0.0, 1.0), alpha);
}
`;function K(e,t,n,r,i,a,o){let s=1-o,c=s*s*e+2*s*o*n+o*o*i,l=s*s*t+2*s*o*r+o*o*a,u=2*s*(n-e)+2*o*(i-n),d=2*s*(r-t)+2*o*(a-r);return{x:c,y:l,ang:Math.atan2(d,u)}}function q(e,t,n,r,i,a,o,s,c,l){e.strokeStyle=`rgba(0, 0, 0, ${l.toFixed(3)})`,e.lineCap=`round`;let u=K(t,n,r,i,a,o,0);for(let l=1;l<=5;l++){let d=K(t,n,r,i,a,o,l/5);e.lineWidth=s+(c-s)*((l-.5)/5),e.beginPath(),e.moveTo(u.x,u.y),e.lineTo(d.x,d.y),e.stroke(),u=d}}function J(e,t,n,r,i,a,o,s,c,l){e.save(),e.translate(t,n),e.rotate(a),c>.6&&(e.strokeStyle=`rgba(0, 0, 0, ${(l*.72).toFixed(3)})`,e.lineWidth=Math.max(.85,Math.min(1.5,r*.045)),e.lineCap=`round`,e.beginPath(),e.moveTo(0,0),e.lineTo(c+1.2,0),e.stroke()),e.translate(c,0),e.fillStyle=`rgba(0, 0, 0, ${l.toFixed(3)})`;let u=i*o;if(e.beginPath(),e.moveTo(0,0),s===0)e.bezierCurveTo(r*.22,-i*1.02+u,r*.66,-i*.88+u*.55,r,0),e.bezierCurveTo(r*.66,i*.84+u*.45,r*.22,i*.98+u,0,0);else if(s===1){let t=i*.78;e.bezierCurveTo(r*.28,-t+u*.8,r*.72,-t*.68-u*.35,r,0),e.bezierCurveTo(r*.72,t*.72-u*.35,r*.28,t+u*.8,0,0)}else e.bezierCurveTo(r*.16,-i*.95+u*.7,r*.38,-i*1.12+u*.8,r*.56,-i*.76+u*.4),e.bezierCurveTo(r*.72,-i*.86+u*.3,r*.88,-i*.38+u*.15,r,0),e.bezierCurveTo(r*.88,i*.36+u*.15,r*.72,i*.84+u*.3,r*.56,i*.74+u*.4),e.bezierCurveTo(r*.38,i*1.08+u*.8,r*.16,i*.92+u*.7,0,0);e.closePath(),e.fill(),e.restore()}function le(e,t,n,r,i,a,o,s,c,l){let u=1.28+l()*.42;for(let d=0;d<i;d++){let f=i>1?d/(i-1)-.5:0,p=Math.abs(f)<.2,m=r+f*u+(l()-.5)*.18,h=(a+l()*(o-a))*(p?1.12:.76+l()*.24),g=h*(.28+l()*.18),_=l()<.44?0:l()<.72?2:1,v=2.4+l()*3.8,y=Math.abs(f)*10,b=-Math.cos(r)*y+(l()-.5)*3,x=-Math.sin(r)*y+(l()-.5)*3,S=s+l()*(c-s);J(e,t+b,n+x,h,g,m,(l()-.5)*.38,_,v,S)}}function Y(e,t,n,r,i,a,o,s,c,l,u,d,f=1){let p=Math.hypot(a-t,o-n),m=Math.max(3,Math.round(p/17.5*(.76+c*.44)*f)),h=d()>.5?1:-1;for(let f=0;f<m;f++){let p=.12+(f+.15+d()*.55)/m*.8,g=K(t,n,r,i,a,o,Math.min(.95,p)),_=f%2==0?h:-h,v=.82+.26*(1-p*.42),y=(l[0]+d()*(l[1]-l[0]))*s*v,b=y*(.28+d()*.2),x=g.ang+_*(.44+d()*.58)+(d()-.5)*.2,S=d()<.44?0:d()<.74?2:1,C=u[0]+d()*(u[1]-u[0]),w=2.2+d()*4;if(J(e,g.x,g.y,y,b,x,(d()-.5)*.4,S,w,C),d()<.54+c*.24){let t=y*(.7+d()*.28),n=t*(.28+d()*.2),r=g.ang-_*(.48+d()*.62)+(d()-.5)*.24,i=d()<.48?0:d()<.76?2:1,a=u[0]+d()*(u[1]-u[0]);J(e,g.x+(d()-.5)*3,g.y+(d()-.5)*3,t,n,r,(d()-.5)*.36,i,2+d()*3.4,a)}}let g=K(t,n,r,i,a,o,.98),_=3+Math.floor(d()*(1.8+c*1.4));le(e,a,o,g.ang,Math.min(5,_),l[0]*.86*s,l[1]*.94*s,u[0],u[1],d)}function ue(e,t,n,r,i,a,o,s,c,l,u){let d=t+64,f=n+64,p=document.createElement(`canvas`);p.width=d,p.height=f;let m=p.getContext(`2d`);if(!m)return;let h=v(u);for(let u of[1,0]){m.setTransform(1,0,0,1,0,0),m.clearRect(0,0,d,f),m.save(),m.translate(32+t*.5,32+n*.5),m.rotate(r*.45),m.translate(-t*.5,-n*.5);let g=!1;for(let e of a){if(e.subDepth!==u||i<e.minD-.04)continue;g=!0;let r=(e.ax+(h()-.5)*.024)*t,a=(e.ay+(h()-.5)*.024)*n,o=r+e.dx*t*(.94+h()*.14),d=a+e.dy*n*(.94+h()*.14),f=Math.hypot(o-r,d-a),p=-(d-a)/Math.max(1,f),_=(o-r)/Math.max(1,f),v=(r+o)*.5+p*e.arch*f+(h()-.5)*16,y=(a+d)*.5+_*e.arch*f+(h()-.5)*16;q(m,r,a,v,y,o,d,l[0]*e.scale,l[1]*e.scale,Math.min(.96,c[1]*.94)),Y(m,r,a,v,y,o,d,e.scale*.96,i,s,c,h,.72);let b=Math.max(3,Math.round(e.twigs*(.85+i*.3))),x=h()>.5?1:-1;for(let t=0;t<b;t++){let n=.14+(t+.18+h()*.52)/b*.78,u=K(r,a,v,y,o,d,Math.min(.94,n)),f=t%2==0?x:-x,p=u.ang+f*(.42+h()*.44),g=(68+h()*78)*e.scale*(1.08-n*.34),_=u.x+Math.cos(p)*g,S=u.y+Math.sin(p)*g,C=f*(.06+h()*.14)*g,w=(u.x+_)*.5-Math.sin(p)*C,T=(u.y+S)*.5+Math.cos(p)*C;if(q(m,u.x,u.y,w,T,_,S,Math.max(2,l[1]*1.65*e.scale),Math.max(1.1,l[1]*.65),Math.min(.94,c[1]*.88)),Y(m,u.x,u.y,w,T,_,S,e.scale*.94,i,s,c,h,.88),g>84&&h()<.55+i*.25){let t=K(u.x,u.y,w,T,_,S,.42+h()*.18),n=h()>.5?1:-1,r=t.ang+n*(.46+h()*.42),a=(36+h()*34)*e.scale,o=t.x+Math.cos(r)*a,l=t.y+Math.sin(r)*a,d=(t.x+o)*.5-Math.sin(r)*n*a*.1,f=(t.y+l)*.5+Math.cos(r)*n*a*.1;q(m,t.x,t.y,d,f,o,l,1.7,.9,Math.min(.9,c[1]*.82)),Y(m,t.x,t.y,d,f,o,l,e.scale*.84,i,s,c,h,.95)}}}if(m.restore(),!g)continue;e.save();let _=o[u];try{e.filter=_>.15?`blur(${_.toFixed(2)}px)`:`none`}catch{e.filter=`none`}e.drawImage(p,-32,-32),e.restore()}}function de(e,t,n,r){let i=document.createElement(`canvas`);i.width=768,i.height=576;let a=i.getContext(`2d`);if(!a)return i;let o=document.createElement(`canvas`);o.width=768,o.height=576;let s=o.getContext(`2d`),c=document.createElement(`canvas`);c.width=768,c.height=576;let l=c.getContext(`2d`);if(!s||!l)return a.fillStyle=`#ffffff`,a.fillRect(0,0,768,576),i;s.fillStyle=`#ffffff`,s.fillRect(0,0,768,576),l.fillStyle=`#ffffff`,l.fillRect(0,0,768,576);let u=((Number.isFinite(n)?n:-35)+35)*Math.PI/180,d=[{ax:1.06,ay:-.02,dx:-.52,dy:.28,arch:-.1,scale:1.04,minD:.2,twigs:5,subDepth:1},{ax:.88,ay:-.06,dx:-.36,dy:.36,arch:.1,scale:1.02,minD:.2,twigs:4,subDepth:0},{ax:1.07,ay:.2,dx:-.46,dy:.2,arch:.08,scale:1,minD:.2,twigs:5,subDepth:0},{ax:.64,ay:-.06,dx:-.3,dy:.36,arch:-.09,scale:.96,minD:.2,twigs:4,subDepth:1},{ax:1.04,ay:.42,dx:-.46,dy:.22,arch:-.09,scale:.94,minD:.2,twigs:4,subDepth:0},{ax:.78,ay:.22,dx:-.42,dy:.42,arch:.11,scale:.94,minD:.2,twigs:4,subDepth:0},{ax:.5,ay:-.04,dx:-.24,dy:.3,arch:.08,scale:.88,minD:.24,twigs:4,subDepth:1},{ax:.68,ay:.48,dx:-.34,dy:.36,arch:-.08,scale:.88,minD:.26,twigs:4,subDepth:0},{ax:.22,ay:-.06,dx:-.18,dy:.28,arch:.08,scale:.84,minD:.24,twigs:3,subDepth:1},{ax:-.05,ay:.06,dx:.26,dy:.2,arch:-.08,scale:.82,minD:.28,twigs:3,subDepth:0},{ax:.84,ay:.56,dx:-.34,dy:.3,arch:.08,scale:.86,minD:.36,twigs:4,subDepth:0},{ax:.44,ay:.24,dx:-.26,dy:.28,arch:-.08,scale:.84,minD:.44,twigs:3,subDepth:1},{ax:.36,ay:.48,dx:-.24,dy:.26,arch:.07,scale:.82,minD:.58,twigs:3,subDepth:1},{ax:1.04,ay:.64,dx:-.34,dy:.22,arch:-.07,scale:.82,minD:.64,twigs:3,subDepth:1},{ax:-.05,ay:.32,dx:.26,dy:.2,arch:.07,scale:.78,minD:.7,twigs:3,subDepth:0},{ax:.54,ay:.76,dx:-.26,dy:.2,arch:.08,scale:.8,minD:.78,twigs:3,subDepth:0}],f=[{ax:.96,ay:-.07,dx:-.54,dy:.44,arch:.12,scale:1.18,minD:.2,twigs:5,subDepth:1},{ax:1.08,ay:.08,dx:-.58,dy:.36,arch:-.1,scale:1.16,minD:.2,twigs:5,subDepth:0},{ax:.76,ay:-.07,dx:-.4,dy:.48,arch:-.09,scale:1.12,minD:.2,twigs:5,subDepth:1},{ax:.48,ay:-.06,dx:-.28,dy:.38,arch:.1,scale:1.02,minD:.2,twigs:4,subDepth:0},{ax:1.06,ay:.3,dx:-.54,dy:.32,arch:.08,scale:1.06,minD:.2,twigs:5,subDepth:0},{ax:.68,ay:.28,dx:-.34,dy:.46,arch:-.11,scale:1,minD:.22,twigs:4,subDepth:1},{ax:.9,ay:.48,dx:-.42,dy:.3,arch:-.08,scale:.96,minD:.26,twigs:4,subDepth:0},{ax:.14,ay:-.06,dx:.24,dy:.3,arch:-.08,scale:.92,minD:.24,twigs:3,subDepth:1},{ax:.36,ay:.14,dx:-.26,dy:.3,arch:.08,scale:.88,minD:.34,twigs:3,subDepth:0},{ax:.62,ay:.6,dx:-.28,dy:.32,arch:.09,scale:.92,minD:.38,twigs:4,subDepth:1},{ax:1.02,ay:.64,dx:-.38,dy:.24,arch:.08,scale:.88,minD:.54,twigs:3,subDepth:1},{ax:.26,ay:.4,dx:-.22,dy:.28,arch:-.08,scale:.84,minD:.62,twigs:3,subDepth:0},{ax:-.06,ay:.22,dx:.3,dy:.26,arch:.09,scale:.84,minD:.7,twigs:3,subDepth:1},{ax:.44,ay:.72,dx:-.26,dy:.22,arch:-.08,scale:.86,minD:.78,twigs:3,subDepth:0}],p=1+t*2.8,m=3.8+t*7.2;ue(s,768,576,u,e,d,[p*.78,p*1.15],[16,34],[.72,.96],[6.2,1.9],r*7919+131),ue(l,768,576,u,e,f,[m*.88,m*1.18],[24,42],[.42,.72],[7.4,2.4],r*13007+9173);let h=document.createElement(`canvas`);h.width=768,h.height=576;let g=h.getContext(`2d`);if(g){let n=document.createElement(`canvas`);n.width=256,n.height=192;let i=n.getContext(`2d`);if(i){let a=i.createImageData(256,192),o=a.data,s=r*127.1%500+17.3,c=r*311.7%500+43.9,l=(e,t)=>{let n=Math.sin(e*127.1+t*311.7+r*19.19)*43758.5453123;return n-Math.floor(n)},d=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),c=l(n,r),u=l(n+1,r),d=l(n,r+1),f=l(n+1,r+1);return c+(u-c)*o+(d-c)*s+(c-u-d+f)*o*s},f=(e,t,n)=>{let r=0,i=.5,a=1;for(let o=0;o<n;o++){r+=i*d(e*a,t*a);let n=e*.8-t*.6,o=e*.6+t*.8;e=n,t=o,a*=2.04,i*=.5}return r},p=e=>e<0?0:e>1?1:e,m=(e,t,n)=>{let r=p((n-e)/(t-e));return r*r*(3-2*r)},h=Math.cos(u*.45),_=Math.sin(u*.45),v=(e-.55)*.52;for(let e=0;e<192;e++){let t=e/191;for(let n=0;n<256;n++){let r=n/255,i=(r-.5)*h-(t-.5)*_+.5,a=(r-.5)*_+(t-.5)*h+.5,l=(f(i*2.6+s,a*2.6+c,3)-.5)*.42,u=(f(i*2.6+s+11.4,a*2.6+c+7.2,3)-.5)*.42,d=i+l,g=a+u,y=m(-.34,.66,d*.96+(1-g)*.76-.44+(f(d*2.1+3.1,g*2.1+5.7,3)-.5)*.64+v),b=f(d*4.2+s*.3,g*4.2+c*.3,4),x=f((d+.35)*7.4+c*.2,(g-.2)*7.4+s*.2,3),S=b*.62+x*.38,C=i*.93+a*.36,w=-i*.36+a*.93,T=(f(i*2.8+21,a*2.8+9,3)-.5)*.38,E=m(.39,.72,f(C*1.9+T+4,w*6.8+T*1.3+13,3))*(1-r*.32)*(.82-t*.26),D=m(.68,1,t+(b-.5)*.28)*.34,O=y*(.28+1.04*m(.24,.72,S)),k=m(.32,.84,r*.76+(1-t)*.72-.36)*m(.14,.48,S);O=Math.max(O,k*.98),O=Math.max(O,E*(.58+.62*b)),O=Math.min(1,O+D*(1-O*.65));let A=p(1-O),j=Math.round(p(A**.96)*255),M=(e*256+n)*4;o[M]=j,o[M+1]=j,o[M+2]=j,o[M+3]=255}}i.putImageData(a,0,0);let y=Math.round(4+t*6);g.imageSmoothingEnabled=!0,g.imageSmoothingQuality=`high`,g.filter=`blur(${y}px)`,g.drawImage(n,0,0,768,576),g.filter=`none`}}try{let e=s.getImageData(0,0,768,576).data,t=l.getImageData(0,0,768,576).data,n=g?g.getImageData(0,0,768,576).data:t,r=a.createImageData(768,576),i=r.data;for(let r=0;r<1769472;r+=4)i[r]=e[r],i[r+1]=t[r],i[r+2]=n[r],i[r+3]=255;a.putImageData(r,0,0)}catch{a.drawImage(o,0,0)}return i}function X(e,t,n){let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(e.deleteShader(r),null)):null}function Z(e,t,n,r){let i=X(e,e.VERTEX_SHADER,t),a=X(e,e.FRAGMENT_SHADER,n);if(!i||!a)return i&&e.deleteShader(i),a&&e.deleteShader(a),null;let o=e.createProgram();return o?(e.attachShader(o,i),e.attachShader(o,a),r&&e.transformFeedbackVaryings(o,r,e.SEPARATE_ATTRIBS),e.linkProgram(o),e.deleteShader(i),e.deleteShader(a),e.getProgramParameter(o,e.LINK_STATUS)?o:(e.deleteProgram(o),null)):(e.deleteShader(i),e.deleteShader(a),null)}function fe(e){let t=null;try{t=e.getContext(`webgl2`,{alpha:!0,antialias:!0,depth:!1,stencil:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1,powerPreference:`default`})}catch{return null}if(!t)return null;let n=Z(t,B,V,[`vNextState`]),r=Z(t,H,U),i=Z(t,W,G);if(!n||!r||!i)return n&&t.deleteProgram(n),r&&t.deleteProgram(r),i&&t.deleteProgram(i),null;let a=[];for(let e=0;e<=I;e++){let t=e/I;a.push(t,-1,t,1)}let o=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,o),t.bufferData(t.ARRAY_BUFFER,new Float32Array(a),t.STATIC_DRAW);let s=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,s),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW);let c=t.createVertexArray();t.bindVertexArray(c),t.bindBuffer(t.ARRAY_BUFFER,s),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0);let l=t.createBuffer(),u=e=>{let n=v(e*9973+20261203),r=new Float32Array(F*6);for(let e=0;e<F;e++){let t=e*6;r[t]=n(),r[t+1]=n(),r[t+2]=n(),r[t+3]=n(),r[t+4]=n(),r[t+5]=n()}t.bindBuffer(t.ARRAY_BUFFER,l),t.bufferData(t.ARRAY_BUFFER,r,t.STATIC_DRAW)},d=13;u(d);let f=[t.createBuffer(),t.createBuffer()],p=new Float32Array(F*4);for(let e of f)t.bindBuffer(t.ARRAY_BUFFER,e),t.bufferData(t.ARRAY_BUFFER,p,t.DYNAMIC_COPY);let m=(e,n)=>{let r=t.createVertexArray();t.bindVertexArray(r);let i=+!!n;return n&&(t.bindBuffer(t.ARRAY_BUFFER,o),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.vertexAttribDivisor(0,0)),t.bindBuffer(t.ARRAY_BUFFER,l),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,2,t.FLOAT,!1,24,0),t.vertexAttribDivisor(1,i),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,4,t.FLOAT,!1,24,8),t.vertexAttribDivisor(2,i),t.bindBuffer(t.ARRAY_BUFFER,e),t.enableVertexAttribArray(3),t.vertexAttribPointer(3,4,t.FLOAT,!1,0,0),t.vertexAttribDivisor(3,i),r},h=[m(f[0],!1),m(f[1],!1)],g=[m(f[0],!0),m(f[1],!0)];t.bindVertexArray(null),t.bindBuffer(t.ARRAY_BUFFER,null);let _=t.createTexture();t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,_),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);let y=``,b=(e,n,r,i)=>{let a=`${e.toFixed(2)}:${n.toFixed(2)}:${r.toFixed(1)}:${i}`;if(a===y)return;y=a;let o=de(e,n,r,i);t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,_),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,o)},x=e=>t.getUniformLocation(n,e),S={uTime:x(`uTime`),uDt:x(`uDt`),uWind:x(`uWind`),uAspect:x(`uAspect`),uPointer:x(`uPointer`),uPointerVel:x(`uPointerVel`),uRipple0:x(`uRipple0`),uRipple1:x(`uRipple1`),uRipple2:x(`uRipple2`)},C=e=>t.getUniformLocation(r,e),w={uShadowTex:C(`uShadowTex`),uTime:C(`uTime`),uWind:C(`uWind`),uAspect:C(`uAspect`),uMargin:C(`uMargin`),uHeightPx:C(`uHeightPx`),uLen:C(`uLen`),uWid:C(`uWid`),uAng:C(`uAng`),uSpread:C(`uSpread`),uCurve:C(`uCurve`),uBend:C(`uBend`),uSteps:C(`uSteps`),uShade:C(`uShade`),uMid:C(`uMid`),uLit:C(`uLit`),uAlpha:C(`uAlpha`),uSoft:C(`uSoft`),uTooth:C(`uTooth`),uPointer:C(`uPointer`),uPointerVel:C(`uPointerVel`),uRipple0:C(`uRipple0`),uRipple1:C(`uRipple1`),uRipple2:C(`uRipple2`)},T=e=>t.getUniformLocation(i,e),E={uShadowTex:T(`uShadowTex`),uRes:T(`uRes`),uTime:T(`uTime`),uWind:T(`uWind`),uAspect:T(`uAspect`),uEdge:T(`uEdge`),uSeed:T(`uSeed`),uMode:T(`uMode`),uSun:T(`uSun`),uLitBase:T(`uLitBase`),uLitHigh:T(`uLitHigh`),uLitMid:T(`uLitMid`),uShadeBase:T(`uShadeBase`),uShadeDeep:T(`uShadeDeep`),uShadeMid:T(`uShadeMid`),uBloom:T(`uBloom`),uBloomAlpha:T(`uBloomAlpha`),uShadowAlpha:T(`uShadowAlpha`),uPointer:T(`uPointer`),uPointerVel:T(`uPointerVel`),uRipple0:T(`uRipple0`),uRipple1:T(`uRipple1`),uRipple2:T(`uRipple2`)},D=0,O=null,j=!1,M=(e,r,i,a)=>{if(e<=0)return;t.useProgram(n),t.uniform1f(S.uDt,L),t.uniform1f(S.uWind,a),t.uniform1f(S.uAspect,i),t.uniform4f(S.uPointer,r.pointerX,r.pointerY,r.pointerEnergy,0),t.uniform2f(S.uPointerVel,r.pointerVx,r.pointerVy);let[o,s,c]=r.ripples;t.uniform4f(S.uRipple0,o[0],o[1],o[2],o[3]),t.uniform4f(S.uRipple1,s[0],s[1],s[2],s[3]),t.uniform4f(S.uRipple2,c[0],c[1],c[2],c[3]),t.enable(t.RASTERIZER_DISCARD);for(let n=0;n<e;n++){let e=+(D===0);t.uniform1f(S.uTime,O),t.bindVertexArray(h[D]),t.bindBufferBase(t.TRANSFORM_FEEDBACK_BUFFER,0,f[e]),t.beginTransformFeedback(t.POINTS),t.drawArrays(t.POINTS,0,F),t.endTransformFeedback(),t.bindBufferBase(t.TRANSFORM_FEEDBACK_BUFFER,0,null),D=e,O+=L}t.disable(t.RASTERIZER_DISCARD),t.bindVertexArray(null)},N=(e,n,r)=>{let a=e.palette,o=A(a.litBase),s=A(a.litHigh),l=A(a.litMid),u=A(a.shadeBase),d=A(a.shadeDeep),f=A(a.shadeMid),p=A(a.bloom),[m,h,g]=e.ripples;t.useProgram(i),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,_),t.uniform1i(E.uShadowTex,0),t.uniform2f(E.uRes,e.width,e.height),t.uniform1f(E.uTime,e.time),t.uniform1f(E.uWind,e.wind),t.uniform1f(E.uAspect,n),t.uniform1f(E.uEdge,k(e.edge)),t.uniform1f(E.uSeed,e.seed),t.uniform1f(E.uMode,r),t.uniform2f(E.uSun,e.sunX,e.sunY),t.uniform3f(E.uLitBase,o[0],o[1],o[2]),t.uniform3f(E.uLitHigh,s[0],s[1],s[2]),t.uniform3f(E.uLitMid,l[0],l[1],l[2]),t.uniform3f(E.uShadeBase,u[0],u[1],u[2]),t.uniform3f(E.uShadeDeep,d[0],d[1],d[2]),t.uniform3f(E.uShadeMid,f[0],f[1],f[2]),t.uniform3f(E.uBloom,p[0],p[1],p[2]),t.uniform1f(E.uBloomAlpha,a.bloomAlpha),t.uniform1f(E.uShadowAlpha,a.shadowAlpha),t.uniform4f(E.uPointer,e.pointerX,e.pointerY,e.pointerEnergy,0),t.uniform2f(E.uPointerVel,e.pointerVx,e.pointerVy),t.uniform4f(E.uRipple0,m[0],m[1],m[2],m[3]),t.uniform4f(E.uRipple1,h[0],h[1],h[2],h[3]),t.uniform4f(E.uRipple2,g[0],g[1],g[2],g[3]),t.bindVertexArray(c),t.drawArrays(t.TRIANGLES,0,6),t.bindVertexArray(null)};return{kind:`webgl2`,render:e=>{if(j||!t||t.isContextLost()||e.width<=0||e.height<=0)return;e.seed!==d&&(d=e.seed,u(e.seed)),b(e.density,e.softness,e.angle,e.seed);let n=e.width/Math.max(1,e.height);if(t.viewport(0,0,e.width,e.height),t.enable(t.BLEND),t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),e.variant===`paper`){N(e,n,0);return}let i=e.wind>0?e.wind:.35;if(O===null)O=e.time-.35,M(28,e,n,i);else if(e.wind>0){(e.time-O>.45||e.time<O)&&(O=e.time-L);let t=Math.min(6,Math.max(0,Math.floor((e.time-O)/L)));M(t,e,n,e.wind)}e.edge===`bleed`&&N(e,n,1);let a=R[e.variant],o=e.palette,s=A(o.shadeBase),c=A(o.litMid),l=A(o.litBase),[f,p,m]=e.ripples,h=e.edge===`organic`?.072:-.048;t.useProgram(r),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,_),t.uniform1i(w.uShadowTex,0),t.uniform1f(w.uTime,O??e.time),t.uniform1f(w.uWind,e.wind),t.uniform1f(w.uAspect,n),t.uniform1f(w.uMargin,h),t.uniform1f(w.uHeightPx,e.height/(1+2*Math.max(0,h))),t.uniform1f(w.uLen,a.len),t.uniform1f(w.uWid,a.wid),t.uniform1f(w.uAng,a.ang),t.uniform1f(w.uSpread,a.spread),t.uniform1f(w.uCurve,a.curve),t.uniform1f(w.uBend,a.bend),t.uniform1f(w.uSteps,a.steps),t.uniform3f(w.uShade,s[0],s[1],s[2]),t.uniform3f(w.uMid,c[0],c[1],c[2]),t.uniform3f(w.uLit,l[0],l[1],l[2]),t.uniform1f(w.uAlpha,a.alpha),t.uniform1f(w.uSoft,a.soft),t.uniform1f(w.uTooth,a.tooth),t.uniform4f(w.uPointer,e.pointerX,e.pointerY,e.pointerEnergy,0),t.uniform2f(w.uPointerVel,e.pointerVx,e.pointerVy),t.uniform4f(w.uRipple0,f[0],f[1],f[2],f[3]),t.uniform4f(w.uRipple1,p[0],p[1],p[2],p[3]),t.uniform4f(w.uRipple2,m[0],m[1],m[2],m[3]),t.bindVertexArray(g[D]),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,14,a.count),t.bindVertexArray(null)},destroy:()=>{if(!j&&t){j=!0,t.deleteTexture(_),t.deleteBuffer(o),t.deleteBuffer(s),t.deleteBuffer(l);for(let e of f)t.deleteBuffer(e);for(let e of h)t.deleteVertexArray(e);for(let e of g)t.deleteVertexArray(e);t.deleteVertexArray(c),t.deleteProgram(n),t.deleteProgram(r),t.deleteProgram(i)}}}}function Q(e,t){let n=document.createElement(`canvas`);return n.width=Math.max(1,Math.round(e)),n.height=Math.max(1,Math.round(t)),n}function pe(e){return e.closest(`.dark`)?!0:!e.closest(`.light`)&&document.documentElement.classList.contains(`dark`)}function me(e,t,n,r,i,a,o){let s=v(o+(a===`lit`?101:709)),c=a===`lit`?i.litBase:i.shadeBase,l=a===`lit`?i.litHigh:i.shadeMid,u=a===`lit`?i.litMid:i.shadeDeep,d=e.createLinearGradient(0,0,t,n);d.addColorStop(0,M(j(c,l,a===`lit`?.28:.14))),d.addColorStop(.55,M(c)),d.addColorStop(1,M(j(c,u,.3))),e.fillStyle=d,e.fillRect(0,0,t,n);let f=t*n,p=Math.max(.65,Math.min(1.6,Math.sqrt(f)/720));if(r===`paper`){let r=Math.min(4800,Math.max(900,Math.round(f/210)));for(let i=0;i<r;i++){let r=s()*t,i=s()*n,a=(.5+s()*1.2)*p;e.fillStyle=M(s()>.48?l:u,.08+s()*.14),e.fillRect(r,i,a,a)}let i=Math.min(340,Math.max(70,Math.round(f/3200)));e.lineCap=`round`;for(let r=0;r<i;r++){let r=s()*t,i=s()*n,a=(5+s()*14)*p,o=s()*Math.PI*2;e.strokeStyle=M(s()>.5?l:u,.07+s()*.1),e.lineWidth=.65*p,e.beginPath(),e.moveTo(r,i),e.lineTo(r+Math.cos(o)*a,i+Math.sin(o)*a),e.stroke()}return}if(r===`grass`){let r=Math.min(9600,Math.max(2600,Math.round(f/78)));e.lineCap=`round`;for(let i=0;i<r;i++){let r=s()*t,i=s()*n,a=-.4+Math.sin(r*.006+i*.004)*.28+(s()-.5)*.52,o=(9+s()*16)*p,d=Math.sin(a)*o,f=-Math.cos(a)*o,m=(s()-.5)*4.2*p,h=s();e.strokeStyle=M(h<.34?u:h<.72?j(c,l,.45):l,.32+s()*.5),e.lineWidth=(.7+s()*1.1)*p,e.beginPath(),e.moveTo(r,i),e.quadraticCurveTo(r+d*.5+m,i+f*.5,r+d,i+f),e.stroke()}return}if(r===`crayon`){let r=Math.min(5200,Math.max(1300,Math.round(f/160)));e.lineCap=`round`;for(let i=0;i<r;i++){let r=s()*t,a=s()*n,o=i%4==0,d=(o?.54:-.66)+(s()-.5)*.22,f=(11+s()*24)*p;e.strokeStyle=M(s()<.48?u:s()<.8?c:l,(o?.18:.3)+s()*.28),e.lineWidth=(1.3+s()*2.4)*p,e.beginPath(),e.moveTo(r,a),e.lineTo(r+Math.cos(d)*f,a+Math.sin(d)*f),e.stroke()}let i=Math.min(5400,Math.max(1100,Math.round(f/165)));for(let r=0;r<i;r++){let r=s()*t,i=s()*n,a=(.7+s()*1.6)*p;e.fillStyle=M(s()>.35?l:u,.16+s()*.22),e.fillRect(r,i,a,a)}return}if(r===`pastel`){let r=Math.min(130,Math.max(36,Math.round(f/7e3)));for(let i=0;i<r;i++){let r=s()*t,i=s()*n,a=(24+s()*68)*p,o=s()>.48?l:u,c=e.createRadialGradient(r,i,0,r,i,a);c.addColorStop(0,M(o,.26)),c.addColorStop(.65,M(o,.08)),c.addColorStop(1,M(o,0)),e.fillStyle=c,e.beginPath(),e.arc(r,i,a,0,Math.PI*2),e.fill()}let i=Math.min(6200,Math.max(1500,Math.round(f/130)));for(let r=0;r<i;r++){let r=s()*t,i=s()*n,a=(.55+s()*1.45)*p;e.fillStyle=M(s()>.45?l:u,.15+s()*.22),e.beginPath(),e.arc(r,i,a,0,Math.PI*2),e.fill()}return}let m=Math.min(3400,Math.max(900,Math.round(f/220)));e.lineCap=`round`;for(let r=0;r<m;r++){let r=s()*t,i=s()*n,a=-.4+(s()-.5)*.8,o=(7+s()*15)*p;e.strokeStyle=M(s()>.42?l:u,.22+s()*.34),e.lineWidth=(1.2+s()*2.1)*p,e.beginPath(),e.moveTo(r,i),e.lineTo(r+Math.sin(a)*o,i-Math.cos(a)*o),e.stroke()}let h=Math.min(180,Math.max(40,Math.round(f/4200))),g=[[255,232,104],[255,250,230],[244,158,112],[168,200,240]];for(let r=0;r<h;r++){let r=s()*t,i=s()*n,o=g[Math.floor(s()*g.length)],c=(1.2+s()*1.8)*p;e.fillStyle=M(o,a===`lit`?.78:.25),e.beginPath(),e.arc(r,i,c,0,Math.PI*2),e.fill()}}function he(e,t,n,r,i,a,o){e.save(),e.translate(t,n),e.rotate(a);let s=i*o,c=Math.max(1,r*.14);e.translate(c,0),e.beginPath(),e.moveTo(0,0),e.bezierCurveTo(r*.24,-i*1.02+s,r*.68,-i*.86+s*.5,r,0),e.bezierCurveTo(r*.68,i*.84+s*.5,r*.24,i*.98+s,0,0),e.closePath(),e.fill(),e.restore()}function ge(e,t,n,r){let i=Q(e,t),a=i.getContext(`2d`);if(!a)return i;let o=v(r+4129),s=Math.round(e*.036),c=Math.round(t*.048),l=Math.max(1,e-s*2),u=Math.max(1,t-c*2);a.fillStyle=`#000`,a.fillRect(s,c,l,u);let d=n===`paper`?Math.max(4,Math.min(e,t)*.012):Math.max(8,Math.min(e,t)*.028);a.strokeStyle=`#000`,a.lineCap=`round`;let f=(e,t,r,i,s,c,l)=>{for(let u=0;u<e;u++){let f=u/Math.max(1,e-1),p=t+(i-t)*f+(o()-.5)*3,m=r+(s-r)*f+(o()-.5)*3,h=d*(.35+o()*.85),g=(o()-.5)*.65;a.lineWidth=n===`grass`||n===`meadow`?1+o()*1.4:2+o()*2.5,a.beginPath(),a.moveTo(p-c*4,m-l*4),a.lineTo(p+(c+g*l)*h,m+(l-g*c)*h),a.stroke()}},p=Math.min(480,Math.max(120,Math.round(l/2.2))),m=Math.min(340,Math.max(90,Math.round(u/2.2)));return f(p,s,c,s+l,c,0,-1),f(p,s,c+u,s+l,c+u,0,1),f(m,s,c,s,c+u,-1,0),f(m,s+l,c,s+l,c+u,1,0),i}function _e({variant:e=`grass`,edge:t=`bleed`,wind:n=1,density:i=.58,softness:a=.55,angle:o=-35,interactive:s=!0,paused:c=!1,lightColor:l,shadowColor:u,mask:f=`none`,focus:m=`none`,seed:h=13,children:g,className:_,style:v}){let y=(0,r.useRef)(null),C=(0,r.useRef)(null),{live:T,reduced:k}=d(y,c),A=E(n),j=D(i),N=O(a),P=(0,r.useRef)(0),F=(0,r.useRef)({x:.5,y:.5,energy:0,vx:0,vy:0}),I=(0,r.useRef)({x:.5,y:.5,active:!1}),L=(0,r.useRef)([]),R=(0,r.useRef)(null),z=(0,r.useRef)(!1),B=(0,r.useRef)(0);return(0,r.useEffect)(()=>(window.clearTimeout(B.current),()=>{B.current=window.setTimeout(()=>{R.current?.destroy(),R.current=null,z.current=!1},0)}),[]),(0,r.useEffect)(()=>{let n=y.current,r=C.current;if(!n||!r)return;z.current||(z.current=!0,R.current=fe(r));let i=R.current,a=i?null:r.getContext(`2d`);if(!i&&!a)return;let[d,f]=te(o),p=i?null:re(j,h),m=1,g=1,_=1,v=pe(n),b=ee(e,v),E=128,D=96,O=24,B=1,V=1,H=Q(1,1),U=Q(1,1),W=Q(1,1),G=Q(1,1),K=null,q=e=>{if(!e||!e.trim())return null;let[t,r,i]=x(n,e.trim());return[t,r,i]},J=()=>{v=pe(n),b=ee(e,v,q(l),q(u))},le=()=>{if(i)return;let n=Math.min(1,1280/Math.max(m,g,1));B=Math.max(1,Math.round(m*n)),V=Math.max(1,Math.round(g*n)),H=Q(B,V),U=Q(B,V),W=Q(B,V);let r=H.getContext(`2d`),a=U.getContext(`2d`);r&&me(r,B,V,e,b,`lit`,h),a&&me(a,B,V,e,b,`shade`,h),K=t===`organic`?ge(B,V,e,h):null},Y=()=>{let e=w(r,n,2);if(m=e.W,g=e.H,_=e.dpr,!i){let t=ne(e.w,e.h,280);E=t.sw,D=t.sh,O=t.pad,G=Q(E+O*2,D+O*2),le()}},ue=e=>{if(!p)return;let t=G.getContext(`2d`);if(!t)return;let n=G.width,r=G.height;t.setTransform(1,0,0,1,0,0),t.filter=`none`,t.clearRect(0,0,n,r);let i=Math.min(E,D),a=Math.max(.75,Math.min(1.4,Math.max(E,D)/260)),o=F.current,l=L.current,u=-d*.055,m=-f*.055;for(let n of[2,1,0]){let r=ce(N,n,a);try{t.filter=`blur(${r.toFixed(1)}px)`}catch{t.filter=`none`}for(let r=0;r<p.boughs.length;r++){let a=p.boughs[r];if(a.depth!==n)continue;let[h,g,_]=ie(e,A,a.phase,a.freq,a.amp,a.rotAmp,d,f),v=O+(a.ax+u+h)*E,y=O+(a.ay+m+g)*D,b=v+(a.twigDx*Math.cos(_)-a.twigDy*Math.sin(_))*E,x=y+(a.twigDx*Math.sin(_)+a.twigDy*Math.cos(_))*D;t.strokeStyle=`rgb(0 0 0 / ${(n===0?.48:.32).toFixed(2)})`,t.lineWidth=Math.max(1.2,i*(n===0?.015:.01)),t.lineCap=`round`,t.beginPath(),t.moveTo(v,y),t.lineTo(b,x),t.stroke();let S=Math.cos(_),C=Math.sin(_);for(let n=0;n<a.leaves.length;n++){let r=a.leaves[n],d=r.ox*S-r.oy*C,f=r.ox*C+r.oy*S,p=a.ax+u+h+d,v=a.ay+m+g+f,y=0,b=0,x=0;if(s&&!k&&!c){let t=oe(p,v,o);y+=t[0],b+=t[1],x+=t[2];for(let t=0;t<l.length;t++){let n=se(p,v,l[t],e);y+=n[0],b+=n[1],x+=n[2]}}let w=ae(e,A,r.flutterPhase,r.flutterFreq,r.reach),T=O+(p+y)*E,j=O+(v+b)*D,M=r.len*i*1.22,N=M*r.aspect;t.fillStyle=`rgb(0 0 0 / ${r.alpha.toFixed(3)})`,he(t,T,j,M,N,r.rot+_+w+x,r.curve)}}}t.filter=`none`},de=e=>{if(!a||!m||!g)return;ue(e);let n=W.getContext(`2d`);if(n&&(n.setTransform(1,0,0,1,0,0),n.globalCompositeOperation=`source-over`,n.globalAlpha=1,n.clearRect(0,0,B,V),n.drawImage(G,O,O,E,D,0,0,B,V),n.globalCompositeOperation=`source-in`,n.drawImage(U,0,0,B,V),n.globalCompositeOperation=`source-over`),a.setTransform(1,0,0,1,0,0),a.globalCompositeOperation=`source-over`,a.globalAlpha=1,a.clearRect(0,0,m,g),a.drawImage(H,0,0,m,g),a.globalAlpha=b.shadowAlpha,a.drawImage(W,0,0,m,g),b.bloomAlpha>.005){let t=(.5+d*.32+Math.sin(e*.35*A)*.025)*m,n=(.5-f*.32+Math.cos(e*.28*A)*.02)*g,r=Math.max(m,g)*.65,i=a.createRadialGradient(t,n,0,t,n,r);i.addColorStop(0,M(b.bloom,b.bloomAlpha)),i.addColorStop(.55,M(b.bloom,b.bloomAlpha*.35)),i.addColorStop(1,M(b.bloom,0)),a.globalCompositeOperation=`screen`,a.globalAlpha=1,a.fillStyle=i,a.fillRect(0,0,m,g),a.globalCompositeOperation=`source-over`}t===`organic`&&K&&(a.globalCompositeOperation=`destination-in`,a.globalAlpha=1,a.drawImage(K,0,0,m,g),a.globalCompositeOperation=`source-over`)},X=n=>{if(m&&g){if(i){let r=F.current,a=L.current,l=e=>{let t=a[e];if(!t)return[0,0,99,0];let r=n-t.startTime;return r<0||r>2.6?[0,0,99,0]:[t.x,t.y,r,t.strength]};i.render({width:m,height:g,dpr:_,time:n,wind:A,density:j,softness:N,angle:o,sunX:d,sunY:f,seed:h,variant:e,edge:t,dark:v,pointerX:r.x,pointerY:r.y,pointerEnergy:s&&!k&&!c?r.energy:0,pointerVx:r.vx,pointerVy:r.vy,ripples:[l(0),l(1),l(2)],palette:b})}else de(n)}};J(),Y(),X(P.current);let Z=new ResizeObserver(()=>{Y(),X(P.current)});Z.observe(n);let _e=S(()=>{J(),le(),X(P.current)}),ve=e=>{e.preventDefault()},ye=()=>{R.current?.destroy(),R.current=fe(r),X(P.current)};r.addEventListener(`webglcontextlost`,ve),r.addEventListener(`webglcontextrestored`,ye);let be=e=>{if(!s||!T||k||c||e.pointerType===`touch`)return;let t=n.getBoundingClientRect();if(t.width<=0||t.height<=0)return;let r=(e.clientX-t.left)/t.width,i=(e.clientY-t.top)/t.height;I.current={x:r,y:i,active:r>=-.05&&r<=1.05&&i>=-.05&&i<=1.05}},xe=e=>{if(!s||!T||k||c)return;let t=n.getBoundingClientRect();if(t.width<=0||t.height<=0)return;let r=(e.clientX-t.left)/t.width,i=(e.clientY-t.top)/t.height;if(r<0||r>1||i<0||i>1)return;let a=L.current.filter(e=>P.current-e.startTime<2.6);a.push({x:r,y:i,startTime:P.current,strength:1}),a.length>3&&a.shift(),L.current=a},Se=()=>{I.current.active=!1};document.addEventListener(`pointermove`,be,{passive:!0}),document.addEventListener(`pointerdown`,xe,{passive:!0}),n.addEventListener(`pointerleave`,Se,{passive:!0});let Ce=T&&!k&&!c&&A>0,$=0,we=performance.now(),Te=e=>{let t=Math.min(.05,Math.max(.001,(e-we)/1e3));we=e,P.current+=t;let n=F.current,r=I.current,i=1-Math.exp(-t*7.5),a=n.x,o=n.y;n.x+=(r.x-n.x)*i,n.y+=(r.y-n.y)*i,n.vx=(n.x-a)/t,n.vy=(n.y-o)/t;let c=r.active&&s?1:0;n.energy+=(c-n.energy)*(1-Math.exp(-t*(c?6:3.2))),L.current.length>0&&(L.current=L.current.filter(e=>P.current-e.startTime<2.6)),X(P.current),$=requestAnimationFrame(Te)};return Ce&&($=requestAnimationFrame(Te)),()=>{cancelAnimationFrame($),r.removeEventListener(`webglcontextlost`,ve),r.removeEventListener(`webglcontextrestored`,ye),document.removeEventListener(`pointermove`,be),document.removeEventListener(`pointerdown`,xe),n.removeEventListener(`pointerleave`,Se),Z.disconnect(),_e()}},[e,t,A,j,N,o,s,c,l,u,h,T,k]),(0,p.jsx)(b,{ref:y,name:`leaf-shadow`,live:T&&!c&&A>0,mask:f,focus:m,className:_,style:v,layer:(0,p.jsx)(`canvas`,{ref:C,className:`kn-canvas`}),children:g})}export{_e as LeafShadow};