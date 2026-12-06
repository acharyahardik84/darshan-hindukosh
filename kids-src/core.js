import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
export { THREE };

export const OPT = { sound: true, voice: true };
try { const o = JSON.parse(localStorage.getItem("darshan.kids.opt") || "{}"); Object.assign(OPT, o); } catch (e) {}
export function saveOpt(){ try { localStorage.setItem("darshan.kids.opt", JSON.stringify(OPT)); } catch (e) {} }

/* ---------- materials ---------- */
let GRAD;
function grad(){ if (GRAD) return GRAD; const d = new Uint8Array([70, 150, 215, 255]); GRAD = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true; return GRAD; }
const MATS = new Map();
export function toon(color, o){ const k = color + JSON.stringify(o || {}); if (MATS.has(k)) return MATS.get(k); const m = new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: grad() }, o || {})); MATS.set(k, m); return m; }
export function gold(glow){ return toon(0xFFC23D, { emissive: 0x8a5200, emissiveIntensity: glow == null ? 0.35 : glow }); }
const OLM = new Map();
export function outlineMat(w){ w = w || 0.022; if (OLM.has(w)) return OLM.get(w); const m = new THREE.MeshBasicMaterial({ color: 0x1a0c06, side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed += normalize(normal) * " + w.toFixed(4) + ";"); };
  m.customProgramCacheKey = () => "ol" + w; OLM.set(w, m); return m; }
/* a mesh with a comic-book ink outline */
export function ink(geo, mat, w, parent){ const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; g.add(m);
  if (w !== 0){ const o = new THREE.Mesh(geo, outlineMat(w)); g.add(o); } g.userData.m = m; if (parent) parent.add(g); return g; }

/* ---------- textures made in code ---------- */
export function canvasTex(w, h, draw){ const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
let PUFF;
export function puffTex(){ return PUFF || (PUFF = canvasTex(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.5, "rgba(255,255,255,.6)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, w, w); })); }
export function label(text, col, size){ const t = canvasTex(512, 96, (x, w, h) => { x.font = "700 54px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = 10; x.strokeStyle = "rgba(20,6,2,.85)"; x.strokeText(text, w / 2, h / 2); x.fillStyle = col || "#FFD36B"; x.fillText(text, w / 2, h / 2); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); const k = size || 3; s.scale.set(k, k * 96 / 512, 1); return s; }

/* ---------- sky dome ---------- */
export function skyDome(scene, o){
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(o.top) }, mid: { value: new THREE.Color(o.mid) }, bot: { value: new THREE.Color(o.bot) }, sun: { value: (o.sun || new THREE.Vector3(0, .2, -1)).clone().normalize() }, sunCol: { value: new THREE.Color(o.sunCol || 0xfff0c0) }, sunSize: { value: o.sunSize || 900 } },
    vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position = p.xyww; }",
    fragmentShader: "uniform vec3 top,mid,bot,sunCol,sun; uniform float sunSize; varying vec3 vD; void main(){ float h = vD.y; vec3 c = h > 0. ? mix(mid, top, pow(clamp(h,0.,1.), .55)) : mix(mid, bot, pow(clamp(-h,0.,1.), .4)); float s = max(dot(normalize(vD), sun), 0.); c += sunCol * (pow(s, sunSize) * 4. + pow(s, 12.) * .35 + pow(s, 3.) * .12); gl_FragColor = vec4(c, 1.); }" });
  const d = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), m); d.renderOrder = -10; d.frustumCulled = false; scene.add(d); return d;
}

/* ---------- animated ocean ---------- */
export function ocean(o){
  const geo = new THREE.PlaneGeometry(o.size || 420, o.size || 420, o.seg || 150, o.seg || 150); geo.rotateX(-Math.PI / 2);
  const u = { uT: { value: 0 }, uOff: { value: new THREE.Vector2() }, uAmp: { value: o.amp || 1 }, uDeep: { value: new THREE.Color(o.deep || 0x0b3d63) }, uShal: { value: new THREE.Color(o.shallow || 0x2f9fc4) }, uSky: { value: new THREE.Color(o.sky || 0xffd2a0) },
    uSun: { value: (o.sun || new THREE.Vector3(0, .3, -1)).clone().normalize() }, uFog: { value: new THREE.Color(o.fog || 0xffc9a0) }, uFN: { value: o.fogNear || 60 }, uFF: { value: o.fogFar || 260 }, uFoam: { value: new THREE.Color(o.foam || 0xffffff) }, uMilk: { value: o.milk || 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u,
    vertexShader: `uniform float uT,uAmp; uniform vec2 uOff; varying vec3 vW; varying vec3 vN; varying float vH;
      float h(vec2 p){ return uAmp*(sin(p.x*.16+uT*1.1)*.55 + sin(p.y*.21+uT*1.35)*.5 + sin((p.x+p.y)*.37+uT*1.9)*.24 + sin((p.x-p.y*.6)*.79+uT*2.6)*.1 + sin((p.y*.9-p.x*.3)*1.6+uT*3.3)*.05); }
      void main(){ vec4 w = modelMatrix * vec4(position,1.); vec2 q = w.xz + uOff; float e = .4; float c = h(q); w.y += c; vH = c / max(uAmp, .01);
        vN = normalize(vec3(h(q-vec2(e,0.))-h(q+vec2(e,0.)), 2.*e, h(q-vec2(0.,e))-h(q+vec2(0.,e)))); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uDeep,uShal,uSky,uSun,uFog,uFoam; uniform float uFN,uFF,uMilk,uT; uniform vec2 uOff; varying vec3 vW; varying vec3 vN; varying float vH;
      void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW); float fr = pow(1. - max(dot(n, v), 0.), 3.);
        vec3 c = mix(uDeep, uShal, clamp(vH*.45+.5, 0., 1.)); c = mix(c, uSky, fr*.38);
        float sp = pow(max(dot(reflect(-uSun, n), v), 0.), 90.); c += vec3(1.,.93,.75) * sp * 1.6;
        vec2 q = vW.xz + uOff; float f = smoothstep(.9, 1.35, vH + sin(q.x*2.1+uT*2.)*.08 + sin(q.y*1.7-uT*1.6)*.08); c = mix(c, uFoam, f*.6);
        c = mix(c, uFoam, uMilk*(.55 + .25*sin(q.x*.4+q.y*.3+uT)));
        float d = length(vW - cameraPosition); c = mix(c, uFog, smoothstep(uFN, uFF, d)); gl_FragColor = vec4(c, 1.); }` });
  const mesh = new THREE.Mesh(geo, m); mesh.receiveShadow = false; mesh.frustumCulled = false; mesh.userData.u = u; return mesh;
}

/* ---------- glowing particles ---------- */
export class Sparks {
  constructor(scene, n){ this.n = n = n || 900; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.c = new Float32Array(n * 3); this.l = new Float32Array(n); this.ml = new Float32Array(n).fill(1); this.s = new Float32Array(n); this.g = new Float32Array(n); this.a = new Float32Array(n); this.i = 0;
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(this.p, 3)); geo.setAttribute("color", new THREE.BufferAttribute(this.c, 3)); geo.setAttribute("aS", new THREE.BufferAttribute(this.s, 1)); geo.setAttribute("aA", new THREE.BufferAttribute(this.a, 1));
    this.geo = geo; const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPR: { value: 1 } },
      vertexShader: "attribute float aS; attribute float aA; varying vec3 vC; varying float vA; uniform float uPR; void main(){ vC = color; vA = aA; vec4 mv = modelViewMatrix * vec4(position,1.); gl_PointSize = aS * uPR * 260. / max(-mv.z, .1); gl_Position = projectionMatrix * mv; }",
      fragmentShader: "varying vec3 vC; varying float vA; void main(){ vec2 d = gl_PointCoord - .5; float r = length(d); if (r > .5) discard; float k = pow(1. - r*2., 1.6); gl_FragColor = vec4(vC * k * 1.6, k * vA); }", vertexColors: true });
    this.pts = new THREE.Points(geo, m); this.pts.frustumCulled = false; this.mat = m; scene.add(this.pts); }
  emit(pos, col, count, speed, life, size, grav, dir){ const c = new THREE.Color(col); for (let k = 0; k < count; k++){ const i = this.i = (this.i + 1) % this.n, j = i * 3;
      let x = Math.random() * 2 - 1, y = Math.random() * 2 - 1, z = Math.random() * 2 - 1; const L = Math.hypot(x, y, z) || 1; const sp = speed * (.35 + Math.random() * .65);
      x = x / L * sp; y = y / L * sp; z = z / L * sp; if (dir){ x += dir.x; y += dir.y; z += dir.z; }
      this.p[j] = pos.x; this.p[j + 1] = pos.y; this.p[j + 2] = pos.z; this.v[j] = x; this.v[j + 1] = y; this.v[j + 2] = z;
      this.c[j] = c.r; this.c[j + 1] = c.g; this.c[j + 2] = c.b; this.l[i] = this.ml[i] = (life || 1) * (.6 + Math.random() * .6); this.s[i] = (size || 1) * (.6 + Math.random() * .8); this.g[i] = grav == null ? -6 : grav; } }
  update(dt){ for (let i = 0; i < this.n; i++){ if (this.l[i] <= 0){ this.a[i] = 0; continue; } const j = i * 3; this.l[i] -= dt; this.v[j + 1] += this.g[i] * dt; const dr = Math.exp(-dt * .9);
      this.v[j] *= dr; this.v[j + 2] *= dr; this.p[j] += this.v[j] * dt; this.p[j + 1] += this.v[j + 1] * dt; this.p[j + 2] += this.v[j + 2] * dt; this.a[i] = Math.max(0, this.l[i] / this.ml[i]); }
    const a = this.geo.attributes; a.position.needsUpdate = a.color.needsUpdate = a.aS.needsUpdate = a.aA.needsUpdate = true; }
}

/* ---------- sound: soft, warm and synthesised (no downloads) ---------- */
const AU = { ac: null, music: null };
function impulse(a, sec, decay){ const n = Math.floor(a.sampleRate * sec), b = a.createBuffer(2, n, a.sampleRate); for (let c = 0; c < 2; c++){ const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); } return b; }
function ac(){
  if (!AU.ac){ try { const a = AU.ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = a.createDynamicsCompressor(); comp.threshold.value = -22; comp.ratio.value = 3; comp.connect(a.destination);
      const tone = a.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 4200; tone.connect(comp);
      AU.master = a.createGain(); AU.master.gain.value = .55; AU.master.connect(tone);
      const rv = a.createConvolver(); rv.buffer = impulse(a, 2.4, 3); const rg = a.createGain(); rg.gain.value = .32; rv.connect(rg); rg.connect(AU.master);
      AU.verb = rv; AU.dry = a.createGain(); AU.dry.connect(AU.master);
    } catch (e) {} }
  if (AU.ac && AU.ac.state === "suspended") AU.ac.resume(); return AU.ac;
}
/* one soft note: sine/triangle with a gentle attack, routed dry + reverb */
function note(f, o){ const a = AU.ac; if (!a) return; o = o || {}; const t = a.currentTime + (o.at || 0), d = o.d || .5, v = o.v || .05, atk = o.atk || .008;
  const osc = a.createOscillator(); osc.type = o.type || "sine"; osc.frequency.setValueAtTime(f, t); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + d * .9);
  if (o.vib){ const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 5.2; lg.gain.value = f * .012; l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + d + .1); }
  const g = a.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + atk); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = o.lp || 3000;
  osc.connect(lp); lp.connect(g); g.connect(AU.dry); const s = a.createGain(); s.gain.value = o.wet == null ? .6 : o.wet; g.connect(s); s.connect(AU.verb); osc.start(t); osc.stop(t + d + .05); }
function hush2(f, o){ const a = AU.ac; if (!a) return; o = o || {}; const t = a.currentTime + (o.at || 0), d = o.d || .3;
  const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = b; const fl = a.createBiquadFilter(); fl.type = o.type || "lowpass"; fl.frequency.setValueAtTime(f, t); if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + d); fl.Q.value = o.q || .7;
  const g = a.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v || .04, t + (o.atk || .04)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(fl); fl.connect(g); g.connect(AU.dry); const w = a.createGain(); w.gain.value = .4; g.connect(w); w.connect(AU.verb); s.start(t); }
/* temple-bell partials, a little inharmonic */
const bell = (f, v, at) => { note(f, { v, d: 1.6, at, wet: .8 }); note(f * 2.76, { v: v * .25, d: .7, at, wet: .8 }); note(f * 5.4, { v: v * .08, d: .3, at }); };
export function sfx(kind){
  if (!OPT.sound) return; if (!ac()) return;
  switch (kind){
    case "coin": bell(1046, .035); bell(1568, .025, .07); break;
    case "coin2": break;
    case "whoosh": hush2(380, { to: 1400, d: .32, v: .035, atk: .08, type: "bandpass", q: .6 }); break;
    case "hit": note(150, { to: 70, d: .35, v: .11, lp: 600, wet: .3 }); hush2(500, { d: .2, v: .03 }); break;
    case "clash": bell(740, .03); note(1180, { d: .25, v: .015 }); break;
    case "boom": note(95, { to: 42, d: .8, v: .13, lp: 400, wet: .5 }); hush2(260, { d: .7, v: .05, atk: .02 }); break;
    case "power": [523, 659, 784, 1046].forEach((f, i) => note(f, { type: "triangle", v: .035, d: .7, at: i * .07, lp: 2200 })); break;
    case "shrink": note(700, { to: 330, d: .45, v: .04, type: "triangle", lp: 1800 }); break;
    case "win": [523, 587, 659, 784, 880, 1046].forEach((f, i) => bell(f, .03, i * .14)); break;
    case "conch": note(233, { d: 2.2, v: .045, atk: .35, vib: 1, lp: 1500, type: "triangle", wet: .8 }); note(466, { d: 2.0, v: .02, atk: .4, vib: 1, lp: 1500 }); break;
    case "tick": note(880, { d: .08, v: .018, lp: 2000, wet: .2 }); break;
    case "fire": hush2(900, { to: 300, d: .6, v: .04, atk: .1, type: "bandpass", q: .5 }); break;
    case "page": hush2(2000, { d: .12, v: .015, type: "highpass" }); break;
    default: note(660, { d: .3, v: .03 });
  }
}
/* calm ambient score: soft drone, a slow raga melody and gentle tabla */
const RAGAS = { calm: [0, 2, 4, 7, 9, 12, 14], battle: [0, 3, 5, 8, 10, 12, 15], night: [0, 2, 3, 7, 9, 12, 14], mystic: [0, 1, 4, 7, 8, 12, 13] };
export function music(on, mood){
  const a = ac(); if (!a) return;
  if (AU.music){ const M = AU.music; AU.music = null; try { M.g.gain.setTargetAtTime(0, a.currentTime, .4); clearInterval(M.iv); setTimeout(() => M.nodes.forEach(n => { try { n.stop(); } catch (e) {} }), 1600); } catch (e) {} }
  if (!on || !OPT.sound) return;
  const g = a.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(.9, a.currentTime, 1.5); g.connect(AU.dry); const gw = a.createGain(); gw.gain.value = .5; g.connect(gw); gw.connect(AU.verb);
  const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 650; lp.connect(g);
  const base = mood === "battle" ? 110 : 130.8, nodes = [];
  [[base / 2, .03, "triangle"], [base * .75, .018, "sine"], [base, .02, "sine"], [base * 1.5, .009, "sine"]].forEach(([f, v, type]) => { const o = a.createOscillator(); o.type = type; o.frequency.value = f; const gg = a.createGain(); gg.gain.value = v;
    const l = a.createOscillator(); l.frequency.value = .07 + Math.random() * .1; const lg = a.createGain(); lg.gain.value = v * .45; l.connect(lg); lg.connect(gg.gain); o.connect(gg); gg.connect(lp); o.start(); l.start(); nodes.push(o, l); });
  const scale = RAGAS[mood] || RAGAS.calm, bpm = mood === "battle" ? 96 : 76; let step = 0, deg = 2;
  const iv = setInterval(() => { if (!AU.music || !OPT.sound || document.hidden) return; const t = a.currentTime, s = step++ % 16;
    /* tabla: "dha" on 0 and 8, "na" on the off-beats, very soft */
    if (s === 0 || s === 8 || (mood === "battle" && (s === 6 || s === 14))){ const o = a.createOscillator(), gg = a.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(70, t + .3); gg.gain.setValueAtTime(.0001, t); gg.gain.linearRampToValueAtTime(.08, t + .01); gg.gain.exponentialRampToValueAtTime(.0001, t + .4); o.connect(gg); gg.connect(g); o.start(t); o.stop(t + .45); }
    if (s % 4 === 2 || (mood === "battle" && s % 4 === 3)){ const o = a.createOscillator(), gg = a.createGain(); o.frequency.value = 520 + (s % 8 === 2 ? 0 : 60); gg.gain.setValueAtTime(.0001, t); gg.gain.linearRampToValueAtTime(.02, t + .005); gg.gain.exponentialRampToValueAtTime(.0001, t + .15); o.connect(gg); gg.connect(g); o.start(t); o.stop(t + .2); }
    /* bansuri-like phrase notes */
    if ((s === 0 || s === 4 || s === 10) && Math.random() < .55){ deg = Math.max(0, Math.min(scale.length - 1, deg + Math.floor(Math.random() * 3) - 1)); const f = base * 2 * Math.pow(2, scale[deg] / 12);
      const o = a.createOscillator(), gg = a.createGain(), l = a.createOscillator(), lg = a.createGain(); o.type = "sine"; o.frequency.value = f; l.frequency.value = 5; lg.gain.value = f * .01; l.connect(lg); lg.connect(o.frequency);
      const d = 60 / bpm * (1 + Math.random() * 1.5); gg.gain.setValueAtTime(.0001, t); gg.gain.linearRampToValueAtTime(.022, t + .12); gg.gain.setTargetAtTime(.0001, t + d * .7, d * .25); o.connect(gg); gg.connect(g); gg.connect(gw); o.start(t); l.start(t); o.stop(t + d + 1); l.stop(t + d + 1); }
  }, 60000 / bpm / 4);
  AU.music = { g, nodes, iv };
}

/* ---------- narration ---------- */
let VOICE;
function pickVoice(){ if (VOICE !== undefined) return VOICE; const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || []; VOICE = vs.find(v => /en[-_]IN/i.test(v.lang)) || vs.find(v => /^en[-_]GB/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null; if (!vs.length) VOICE = undefined; return VOICE; }
export function speak(text){ return new Promise(res => { if (!OPT.voice || !("speechSynthesis" in window)) return res(); try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[‘’]/g, "'")); const v = pickVoice(); if (v){ u.voice = v; u.lang = v.lang; } u.rate = .96; u.pitch = 1; u.onend = u.onerror = () => res(); speechSynthesis.speak(u); setTimeout(res, 14000); } catch (e) { res(); } }); }
export function hush(){ try { if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch (e) {} }

/* ---------- the stage: renderer, bloom, DOM overlay, input ---------- */
export function stage(box, o){
  o = o || {};
  const el = document.createElement("div"); el.className = "k3"; box.appendChild(el);
  el.innerHTML = `<div class="k3-hud"></div><div class="k3-prompt" aria-live="assertive"></div><div class="k3-bars" aria-hidden="true"><i></i><i></i></div><div class="k3-cap" hidden><div class="k3-cap-in"><span class="k3-who"></span><p></p><div class="k3-cap-b"><button type="button" class="k3-skip">Skip story</button><button type="button" class="k3-next">Next ▸</button></div></div></div><div class="k3-ov" hidden></div><div class="k3-pad"></div><div class="k3-tools"><button type="button" data-k3="voice" title="Narration"></button><button type="button" data-k3="sound" title="Sound"></button><button type="button" data-k3="full" title="Full screen">⛶</button></div>`;
  const $ = s => el.querySelector(s);
  const mobile = matchMedia("(pointer:coarse)").matches;
  const r = new THREE.WebGLRenderer({ antialias: !mobile, powerPreference: "high-performance" });
  const PR = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75); r.setPixelRatio(PR);
  r.shadowMap.enabled = o.shadows !== false; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = o.exposure || 1.05;
  el.prepend(r.domElement); r.domElement.className = "k3-cv"; r.domElement.tabIndex = 0;
  const scene = new THREE.Scene(); if (o.fog) scene.fog = new THREE.Fog(o.fog[0], o.fog[1], o.fog[2]);
  const cam = new THREE.PerspectiveCamera(o.fov || 55, 16 / 9, .1, 1500);
  const hemi = new THREE.HemisphereLight(o.skyCol || 0xffe9cc, o.groundCol || 0x4a3020, o.hemi || 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(o.sunCol || 0xffe0b0, o.sunI || 2.4); sun.position.set(20, 40, 20); sun.castShadow = true; sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  const sc = sun.shadow.camera; sc.left = sc.bottom = -30; sc.right = sc.top = 30; sc.near = 1; sc.far = 140; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun); scene.add(sun.target);
  const comp = new EffectComposer(r); comp.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), o.bloom == null ? .5 : o.bloom, .5, .9); comp.addPass(bloom); comp.addPass(new OutputPass());
  const sparks = new Sparks(scene); sparks.mat.uniforms.uPR.value = PR;
  const st = { el, r, scene, cam, sun, hemi, comp, bloom, sparks, mobile, t: 0, frames: [], alive: true, shake: 0, paused: false };
  const fit = () => { const w = el.clientWidth || 800; const asp = (o.aspect && o.aspect(w)) || (w < 640 ? 4 / 5 : 16 / 9); const h = Math.round(w / asp); el.style.height = h + "px"; r.setSize(w, h, false); comp.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(fit); ro.observe(el); fit();
  document.addEventListener("fullscreenchange", fit);
  /* the frame loop */
  let last = performance.now(), raf = 0;
  const tick = now => { if (!st.alive) return; raf = requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000); last = now; if (document.hidden) return; st.t += dt;
    for (const f of st.frames) f(dt, st.t); sparks.update(dt);
    if (st.shake > 0){ st.shake = Math.max(0, st.shake - dt * 2.5); const k = st.shake * st.shake * .6; cam.position.x += (Math.random() - .5) * k; cam.position.y += (Math.random() - .5) * k; }
    comp.render(); };
  raf = requestAnimationFrame(tick);
  st.loop = f => st.frames.push(f);
  /* HUD and prompts */
  st.hud = html => { $(".k3-hud").innerHTML = html; };
  let pT = 0; st.prompt = (text, cls, ms) => { const p = $(".k3-prompt"); p.className = "k3-prompt show " + (cls || ""); p.innerHTML = text; clearTimeout(pT); pT = setTimeout(() => { p.classList.remove("show"); }, ms || 1400); };
  st.overlay = (html, onClick) => { const ov = $(".k3-ov"); if (html == null){ ov.hidden = true; ov.innerHTML = ""; return; } ov.innerHTML = html; ov.hidden = false; ov.onclick = onClick || null; };
  st.pad = html => { $(".k3-pad").innerHTML = html || ""; };
  st.cine = on => el.classList.toggle("cine", !!on);
  /* tools */
  const tools = () => { $('[data-k3="voice"]').textContent = OPT.voice ? "🗣 Voice" : "🗣 Off"; $('[data-k3="sound"]').textContent = OPT.sound ? "♪ Sound" : "♪ Off"; };
  tools();
  el.querySelector(".k3-tools").addEventListener("click", e => { const b = e.target.closest("[data-k3]"); if (!b) return; e.stopPropagation(); const k = b.dataset.k3;
    if (k === "voice"){ OPT.voice = !OPT.voice; if (!OPT.voice) hush(); }
    if (k === "sound"){ OPT.sound = !OPT.sound; music(OPT.sound && st.musicMood, st.musicMood); }
    if (k === "full"){ if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); }
    saveOpt(); tools(); });
  /* input: keys, taps, swipes, held buttons */
  const held = {}; st.held = held; const handlers = []; st.onInput = f => handlers.push(f);
  const fire = ev => { if (st.capWait && (ev.type === "tap" || ev.k === "Space" || ev.k === "Enter")){ st.capWait(); return; } handlers.forEach(f => f(ev)); };
  const KM = { ArrowLeft: "L", KeyA: "L", ArrowRight: "R", KeyD: "R", ArrowUp: "U", KeyW: "U", ArrowDown: "D", KeyS: "D", Space: "A", Enter: "A" };
  const kd = e => { if (!el.isConnected) return; const k = KM[e.code]; if (!k) return; const tag = (document.activeElement && document.activeElement.tagName) || ""; if (/INPUT|TEXTAREA|SELECT/.test(tag)) return; const rect = el.getBoundingClientRect(); if (rect.bottom < 0 || rect.top > innerHeight) return;
    e.preventDefault(); if (e.repeat) return; held[k] = true; fire({ type: "key", k: e.code, d: k }); };
  const ku = e => { const k = KM[e.code]; if (k) held[k] = false; };
  window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
  let sx = 0, sy = 0, stt = 0, sw = false;
  const cv = r.domElement;
  const pd = e => { if (e.target.closest(".k3-tools,.k3-cap-b,.k3-pad button")) return; sx = e.clientX; sy = e.clientY; stt = performance.now(); sw = false; ac(); };
  const pm = e => { if (!stt || sw) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.hypot(dx, dy) > 28){ sw = true; const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "R" : "L") : (dy > 0 ? "D" : "U"); fire({ type: "swipe", d }); } };
  const pu = e => { if (!stt) return; if (!sw && performance.now() - stt < 450) fire({ type: "tap", x: (e.clientX - el.getBoundingClientRect().left) / el.clientWidth }); stt = 0; };
  el.addEventListener("pointerdown", pd); el.addEventListener("pointermove", pm); el.addEventListener("pointerup", pu); el.addEventListener("pointercancel", () => { stt = 0; });
  /* on-screen hold buttons (data-hold="L") */
  const padDown = e => { const b = e.target.closest("[data-hold]"); if (!b) return; e.preventDefault(); e.stopPropagation(); held[b.dataset.hold] = true; b.classList.add("on"); fire({ type: "key", d: b.dataset.hold, k: "pad" }); b.setPointerCapture && b.setPointerCapture(e.pointerId); };
  const padUp = e => { const b = e.target.closest("[data-hold]"); if (!b) return; held[b.dataset.hold] = false; b.classList.remove("on"); };
  const pad = $(".k3-pad"); pad.addEventListener("pointerdown", padDown); pad.addEventListener("pointerup", padUp); pad.addEventListener("pointercancel", padUp); pad.addEventListener("pointerleave", padUp);
  /* story captions: shots = [{who, text, cam:[x,y,z], look:[x,y,z], dur, on}] */
  st.story = async (shots, opts) => {
    opts = opts || {}; const cap = $(".k3-cap"); st.cine(true); cap.hidden = false; let skip = false;
    const skipB = $(".k3-skip"); skipB.onclick = e => { e.stopPropagation(); skip = true; hush(); if (st.capWait) st.capWait(); };
    $(".k3-next").onclick = e => { e.stopPropagation(); if (st.capWait) st.capWait(); };
    for (const s of shots){ if (skip || !st.alive) break;
      if (s.on) s.on();
      if (s.cam) st.camGo(s.cam, s.look, s.dur || 2.5);
      $(".k3-who").textContent = s.who || ""; const p = $(".k3-cap p"); p.textContent = ""; cap.classList.remove("in"); void cap.offsetWidth; cap.classList.add("in");
      let i = 0; const typ = setInterval(() => { i += 2; p.textContent = s.text.slice(0, i); if (i >= s.text.length) clearInterval(typ); }, 18);
      const spoken = speak(s.text);
      await new Promise(res => { let done = false; const fin = () => { if (done) return; done = true; st.capWait = null; clearInterval(typ); p.textContent = s.text; res(); };
        st.capWait = fin; const min = Math.max(2600, s.text.length * 52); const tm = setTimeout(() => spoken.then(() => setTimeout(fin, 700)), min); spoken.then(() => { if (!OPT.voice) return; }); });
      hush(); }
    cap.hidden = true; st.cine(false); st.camStop(); if (opts.after) opts.after();
  };
  /* camera tween for story shots */
  const ct = { on: false }; st.camGo = (pos, look, dur) => { ct.on = true; ct.t = 0; ct.d = dur; ct.p0 = cam.position.clone(); ct.p1 = new THREE.Vector3(...pos); ct.l0 = (st.look || new THREE.Vector3()).clone(); ct.l1 = new THREE.Vector3(...(look || [0, 0, 0])); };
  st.camStop = () => { ct.on = false; }; st.look = new THREE.Vector3();
  st.loop(dt => { if (!ct.on) return; ct.t = Math.min(ct.d, ct.t + dt); const k = ct.t / ct.d, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; cam.position.lerpVectors(ct.p0, ct.p1, e); st.look.lerpVectors(ct.l0, ct.l1, e); cam.lookAt(st.look); });
  st.musicMood = null; st.music = mood => { st.musicMood = mood; music(!!mood, mood); };
  st.dispose = () => { st.alive = false; cancelAnimationFrame(raf); ro.disconnect(); hush(); music(false); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); document.removeEventListener("fullscreenchange", fit);
    scene.traverse(x => { if (x.geometry) x.geometry.dispose(); }); r.dispose(); comp.dispose && comp.dispose(); el.remove(); };
  return st;
}

/* ---------- comic-style heroes built from shapes ---------- */
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
const sph = (r) => new THREE.SphereGeometry(r, 22, 16);
export function hero(o){
  o = Object.assign({ skin: 0xC68A5A, cloth: 0xC9302C, sash: 0xFFB000, crown: true, monkey: false, hair: 0x1a120c, armor: null, scale: 1, ol: .022 }, o);
  const S = toon(o.skin), C = toon(o.cloth), G = gold(), W = o.ol;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const pelvis = new THREE.Group(); pelvis.position.y = 1.0; body.add(pelvis);
  const torso = new THREE.Group(); torso.position.y = .05; pelvis.add(torso);
  const ch = ink(cap(.33, .48), o.armor ? toon(o.armor) : S, W, torso); ch.position.y = .46; ch.scale.set(1.15, 1, .82);
  const belly = ink(sph(.3), S, W, torso); belly.position.set(0, .2, .02); belly.scale.set(1, .8, .85);
  if (o.armor){ const plate = ink(new THREE.CylinderGeometry(.36, .3, .46, 18, 1, true), G, 0, torso); plate.position.y = .5; plate.scale.z = .82; }
  const neck = ink(cap(.1, .1), S, W, torso); neck.position.y = .86;
  const necklace = new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 8, 24), G); necklace.position.set(0, .76, .05); necklace.rotation.x = 1.25; torso.add(necklace);
  const pend = new THREE.Mesh(sph(.06), toon(0xD0203A, { emissive: 0x500010 })); pend.position.set(0, .6, .27); torso.add(pend);
  const sash = new THREE.Mesh(new THREE.TorusGeometry(.38, .045, 8, 30), toon(o.sash)); sash.position.set(0, .42, 0); sash.rotation.set(1.57, .55, 0); sash.scale.set(1.05, .78, 1); torso.add(sash);
  const dh = ink(new THREE.CylinderGeometry(.34, .44, .5, 20), C, W, pelvis); dh.position.y = -.12;
  const belt = new THREE.Mesh(new THREE.TorusGeometry(.35, .045, 8, 26), G); belt.rotation.x = Math.PI / 2; belt.position.y = .12; pelvis.add(belt);
  const flap = ink(new THREE.BoxGeometry(.18, .5, .04), toon(o.sash), W, pelvis); flap.position.set(0, -.2, .4);
  /* head */
  const head = new THREE.Group(); head.position.y = .98; torso.add(head);
  const skull = ink(sph(.29), S, W, head); skull.position.y = .14;
  if (o.monkey){
    const mz = ink(sph(.18), toon(o.face || 0xF0C08A), W, head); mz.position.set(0, .06, .22); mz.scale.set(1.15, .85, .85);
    const nose = new THREE.Mesh(sph(.04), toon(0x3a1a0a)); nose.position.set(0, .12, .38); head.add(nose);
    [-1, 1].forEach(s => { const e = ink(sph(.1), toon(o.face || 0xF0C08A), W, head); e.position.set(s * .3, .16, 0); e.scale.set(.6, 1, .5); });
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(.07, .012, 6, 12, Math.PI), toon(0x3a1a0a)); mouth.position.set(0, .03, .375); mouth.rotation.z = Math.PI; head.add(mouth);
  } else {
    const hair = ink(sph(.3), toon(o.hair), W, head); hair.position.set(0, .19, -.05); hair.scale.set(1.02, .95, 1);
    const nose = new THREE.Mesh(sph(.045), S); nose.position.set(0, .12, .29); head.add(nose);
    [-1, 1].forEach(s => { const e = new THREE.Mesh(sph(.045), G); e.position.set(s * .29, .05, .02); head.add(e); });
    if (o.moustache){ const m = new THREE.Mesh(new THREE.TorusGeometry(.08, .018, 6, 12, Math.PI), toon(o.hair)); m.position.set(0, .06, .28); m.rotation.z = Math.PI; head.add(m); }
  }
  [-1, 1].forEach(s => { const w = new THREE.Mesh(sph(.06), toon(0xffffff)); w.position.set(s * .1, .2, .25); w.scale.z = .5; head.add(w); const p = new THREE.Mesh(sph(.032), toon(0x111111)); p.position.set(s * .1, .2, .28); head.add(p);
    const br = new THREE.Mesh(new THREE.BoxGeometry(.11, .022, .02), toon(0x1a0a05)); br.position.set(s * .1, .29, .27); br.rotation.z = -s * .18; head.add(br); });
  const tilak = new THREE.Mesh(new THREE.BoxGeometry(.03, .08, .01), toon(0xE01020, { emissive: 0x600000 })); tilak.position.set(0, .3, .285); head.add(tilak);
  if (o.crown){ const cr = ink(new THREE.CylinderGeometry(.2, .27, .3, 16), G, W, head); cr.position.y = .43; const sp = ink(new THREE.ConeGeometry(.12, .3, 14), G, W, head); sp.position.y = .7;
    const jw = new THREE.Mesh(sph(.06), toon(0x1E88E5, { emissive: 0x0a3a80 })); jw.position.set(0, .45, .25); head.add(jw); const top = new THREE.Mesh(sph(.05), toon(0xff3050, { emissive: 0x800010 })); top.position.y = .86; head.add(top); }
  if (o.helmet){ const hm = ink(new THREE.SphereGeometry(.31, 18, 12, 0, Math.PI * 2, 0, 1.4), toon(o.helmet), W, head); hm.position.y = .16; }
  /* limbs */
  const limb = (parent, x, y, r1, l1, r2, l2, mat, isArm) => { const a = new THREE.Group(); a.position.set(x, y, 0); parent.add(a);
    const u = ink(cap(r1, l1), mat, W, a); u.position.y = -(l1 / 2 + r1 * .6); const j = new THREE.Group(); j.position.y = -(l1 + r1 * 1.2); a.add(j);
    const lo = ink(cap(r2, l2), isArm ? S : (o.legCol ? toon(o.legCol) : S), W, j); lo.position.y = -(l2 / 2 + r2 * .5);
    const end = new THREE.Group(); end.position.y = -(l2 + r2 * 1.3); j.add(end);
    if (isArm){ ink(sph(r2 * 1.15), S, W, end); const bd = new THREE.Mesh(new THREE.TorusGeometry(r1 * 1.05, .025, 6, 18), G); bd.rotation.x = Math.PI / 2; bd.position.y = -.08; a.add(bd); const bd2 = bd.clone(); bd2.scale.setScalar(.9); bd2.position.y = 0; j.add(bd2); bd2.position.y = -l2 * .8; }
    else { const f = ink(new THREE.BoxGeometry(.17, .09, .3), S, W, end); f.position.z = .07; const ank = new THREE.Mesh(new THREE.TorusGeometry(r2, .02, 6, 16), G); ank.rotation.x = Math.PI / 2; ank.position.y = .08; end.add(ank); }
    return { a, j, end }; };
  const armL = limb(torso, .47, .66, .115, .3, .1, .28, S, true), armR = limb(torso, -.47, .66, .115, .3, .1, .28, S, true);
  const legL = limb(pelvis, .19, -.1, .14, .33, .12, .32, S, false), legR = limb(pelvis, -.19, -.1, .14, .33, .12, .32, S, false);
  /* tail for Hanumān */
  let tail = null; if (o.monkey){ tail = []; let p = new THREE.Group(); p.position.set(0, -.05, -.38); pelvis.add(p); const TM = toon(o.skin); for (let i = 0; i < 9; i++){ const s = ink(cap(.06 - i * .003, .14), TM, W, p); s.position.y = .1; const n = new THREE.Group(); n.position.y = .2; p.add(n); tail.push(p); p = n; } const tip = ink(sph(.08), TM, W, p); }
  root.scale.setScalar(o.scale);
  root.traverse(x => { if (x.isMesh && x.material.type !== "MeshBasicMaterial") x.castShadow = true; });
  const H = { root, body, pelvis, torso, head, armL, armR, legL, legR, tail, hold: { L: armL.end, R: armR.end } };
  H.pose = (mode, t, k) => {
    k = k == null ? 1 : k; const s = Math.sin(t), c = Math.cos(t);
    const set = (g, x, y, z) => { g.rotation.set(x || 0, y || 0, z || 0); };
    body.position.y = 0; body.rotation.set(0, 0, 0); pelvis.rotation.set(0, 0, 0); torso.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0);
    if (mode === "idle"){ torso.rotation.x = s * .03; set(armL.a, 0, 0, .18 + s * .03); set(armR.a, 0, 0, -.18 - s * .03); set(armL.j, -.3); set(armR.j, -.3); set(legL.a); set(legR.a); set(legL.j); set(legR.j); head.rotation.y = Math.sin(t * .4) * .2; }
    else if (mode === "run"){ const a = s * .95 * k; body.position.y = Math.abs(c) * .12 * k; torso.rotation.x = .2; set(legL.a, a); set(legR.a, -a); set(legL.j, Math.max(0, -c) * 1.3 * k + .1); set(legR.j, Math.max(0, c) * 1.3 * k + .1);
      set(armL.a, -a * .8, 0, .12); set(armR.a, a * .8, 0, -.12); set(armL.j, -.9); set(armR.j, -.9); }
    else if (mode === "fly"){ body.rotation.x = -1.25; set(armR.a, -2.9, 0, .1); set(armR.j, -.1); set(armL.a, .3, 0, .5); set(armL.j, -.6); set(legL.a, .15 + s * .08); set(legR.a, .25 - s * .08); set(legL.j, .25); set(legR.j, .5); head.rotation.x = 1.0; }
    else if (mode === "ready"){ torso.rotation.y = -.25; set(armR.a, -1.1, 0, -.3); set(armR.j, -1.2); set(armL.a, -.9, .3, .6); set(armL.j, -1.1); set(legL.a, -.35); set(legR.a, .35); set(legL.j, .4); set(legR.j, .2); body.position.y = -.08 + s * .015; }
    else if (mode === "strike"){ const p = Math.min(1, k); torso.rotation.y = -.25 + p * .9; set(armR.a, -1.1 - p * 1.6, 0, -.3 + p * .9); set(armR.j, -1.2 + p * 1.1); set(armL.a, -.9, .3, .6); set(armL.j, -1.1); set(legL.a, -.5); set(legR.a, .5); set(legL.j, .5); set(legR.j, .2); }
    else if (mode === "bow"){ torso.rotation.y = .5; set(armL.a, -1.55, 0, -.25); set(armL.j, 0); set(armR.a, -1.5, 0, .45); set(armR.j, -2.1 * k); set(legL.a, -.3); set(legR.a, .3); head.rotation.y = -.45; }
    if (tail) tail.forEach((g, i) => { g.rotation.x = (mode === "fly" ? .35 : -.25) + Math.sin(t * 1.6 - i * .55) * .12; g.rotation.z = Math.sin(t * 1.1 - i * .5) * .1; });
  };
  H.pose("idle", 0);
  return H;
}
/* weapons */
export function gada(){ const g = new THREE.Group(), G = gold(.5); const h = ink(new THREE.CylinderGeometry(.045, .055, 1.1, 10), G, .015, g); h.position.y = .1; const b = ink(new THREE.SphereGeometry(.26, 20, 14), G, .02, g); b.position.y = .75;
  for (let i = 0; i < 3; i++){ const r = new THREE.Mesh(new THREE.TorusGeometry(.265, .025, 6, 26), toon(0xB8860B)); r.rotation.x = Math.PI / 2; r.position.y = .63 + i * .12; r.scale.setScalar(1 - Math.abs(i - 1) * .14); g.add(r); }
  const tip = ink(new THREE.ConeGeometry(.09, .2, 12), G, .015, g); tip.position.y = 1.07; return g; }
export function sword(){ const g = new THREE.Group(); const bl = ink(new THREE.BoxGeometry(.08, 1.0, .025), toon(0xDCE6F0, { emissive: 0x30404a }), .012, g); bl.position.y = .65; const tp = ink(new THREE.ConeGeometry(.057, .16, 4), toon(0xDCE6F0), .012, g); tp.position.y = 1.23;
  const gd = ink(new THREE.BoxGeometry(.3, .05, .06), gold(), .012, g); gd.position.y = .14; const hi = ink(new THREE.CylinderGeometry(.03, .03, .22, 8), toon(0x5a2a10), .012, g); return g; }
export function shield(col){ const g = new THREE.Group(); const d = ink(new THREE.CylinderGeometry(.48, .48, .06, 26), toon(col || 0x8B4513), .018, g); d.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.47, .04, 8, 30), gold()); g.add(rim); const boss = ink(new THREE.SphereGeometry(.12, 14, 10), gold(), .015, g); boss.position.z = .04; boss.scale.z = .6;
  for (let i = 0; i < 4; i++){ const s = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), gold()); s.position.set(Math.cos(i * 1.57 + .78) * .3, Math.sin(i * 1.57 + .78) * .3, .04); g.add(s); } return g; }
export function bow(){ const g = new THREE.Group(); const arc = ink(new THREE.TorusGeometry(.9, .04, 8, 30, 2.3), toon(0x7a3b12), .014, g); arc.rotation.z = Math.PI / 2 - 1.15 + Math.PI;
  const tips = [arc]; const str = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 1.65, 4), toon(0xffffff)); str.position.x = -.38; g.add(str); g.userData.str = str; return g; }
