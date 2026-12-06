import { THREE, stage, hero, ink, toon, gold, skyDome, canvasTex, sfx } from "./core.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

const KEY = "darshan.kids.arrow.stage";
const unlocked = () => { try { return Math.max(1, +localStorage.getItem(KEY) || 1); } catch (e) { return 1; } };
const unlock = n => { try { if (n > unlocked()) localStorage.setItem(KEY, n); } catch (e) {} };
const rnd = (a, b) => a + Math.random() * (b - a);

function tree(h, col){ const t = new THREE.Group(); const tr = ink(new THREE.CylinderGeometry(.25, .4, h * .45, 7), toon(0x5d4037), .03, t); tr.position.y = h * .22;
  for (let i = 0; i < 3; i++){ const c = ink(new THREE.ConeGeometry(h * (.32 - i * .07), h * .38, 8), toon(col || 0x2e7d32), .04, t); c.position.y = h * (.45 + i * .17); } return t; }
function bushTree(){ const t = new THREE.Group(); const tr = ink(new THREE.CylinderGeometry(.5, .8, 9, 8), toon(0x6d4c41), .04, t); tr.position.y = 4.5;
  [[0, 10, 0, 3.4], [2.4, 9, 1, 2.4], [-2.2, 9.4, -.6, 2.6], [.6, 11.6, -1, 2.2]].forEach(([x, y, z, r]) => { const c = ink(new THREE.SphereGeometry(r, 14, 10), toon(0x3a8a3a), .05, t); c.position.set(x, y, z); }); return t; }
const STAGES = [
  { n: 1, name: "The Bird’s Eye", blurb: "Droṇa’s test: see nothing but the eye.", mood: "calm" },
  { n: 2, name: "Draupadī’s Svayaṃvara", blurb: "String the great bow, then aim by the reflection.", mood: "night" },
  { n: 3, name: "The Hunter on the Mountain", blurb: "Stop the charging boar Mūka.", mood: "battle" },
];

export function runArrow(box, hooks){
  const st = stage(box, { fog: [0xcfe3f0, 60, 220], bloom: .4, skyCol: 0xeaf4ff, groundCol: 0x405a30, hemi: 1.15, sunI: 2.3, exposure: 1, fov: 50 });
  const { scene, cam, sparks } = st;
  scene.add(cam);
  let sky = null; const groups = [new THREE.Group(), new THREE.Group(), new THREE.Group()]; groups.forEach(g => { g.visible = false; scene.add(g); });
  /* ---------- people ---------- */
  const arjuna = hero({ skin: 0xc68a5e, cloth: 0xfff3e0, sash: 0x1565c0, crown: true, armor: 0x8d6e63 });
  const droṇa = hero({ skin: 0xc49a76, cloth: 0xfafafa, sash: 0xff8f00, crown: false, hair: 0xe0e0e0, moustache: true, scale: 1.05 });
  { const b = ink(new THREE.ConeGeometry(.22, .5, 10), toon(0xf0f0f0), .02, droṇa.head); b.position.set(0, -.12, .2); b.rotation.x = Math.PI; }
  const brothers = [0x8d6e63, 0x5d4037, 0x1565c0, 0x6a1b9a].map((c, i) => hero({ skin: 0xc68a5e, cloth: [0xfff8e1, 0xffcc80, 0xb3e5fc, 0xe1bee7][i], sash: c, crown: true, scale: [1.05, 1.25, .95, .95][i] }));
  const draupadi = hero({ skin: 0x8a5a3a, cloth: 0xd81b60, sash: 0xffc107, crown: true, scale: .95 });
  { const gar = new THREE.Mesh(new THREE.TorusGeometry(.28, .06, 8, 24), toon(0xffa000, { emissive: 0x4a2a00 })); gar.position.set(0, .45, .25); draupadi.hold.R.add(gar); }
  const shiva = hero({ skin: 0x7fa6c9, cloth: 0xd4a04a, sash: 0x5d4037, crown: false, hair: 0x3e2723, scale: 1.2 });
  { const m = new THREE.Mesh(new THREE.TorusGeometry(.12, .03, 6, 14, Math.PI), toon(0xfff3c0, { emissive: 0x806020 })); m.position.set(0, .55, .2); m.rotation.z = Math.PI / 2; shiva.head.add(m); }
  /* ---------- the bow you hold ---------- */
  const fp = new THREE.Group(); cam.add(fp); fp.position.set(.62, -.3, -1.0); fp.rotation.set(0, .05, .2);
  const bowArc = new THREE.Mesh(new THREE.TorusGeometry(.6, .022, 8, 40, Math.PI * .8), toon(0x6d3b16)); bowArc.rotation.z = Math.PI / 2 + Math.PI * .1; bowArc.position.x = -.45; fp.add(bowArc);
  [-1, 1].forEach(s => { const g = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), gold(.6)); const a = Math.PI / 2 + Math.PI * .1 + (s > 0 ? Math.PI * .8 : 0); g.position.set(-.45 + Math.cos(a) * .6, Math.sin(a) * .6, 0); fp.add(g); });
  const tipA = new THREE.Vector3(-.45 + Math.cos(Math.PI * .6) * .6, Math.sin(Math.PI * .6) * .6, 0), tipB = new THREE.Vector3(-.45 + Math.cos(Math.PI * 1.4) * .6, Math.sin(Math.PI * 1.4) * .6, 0);
  const strG = new THREE.BufferGeometry().setFromPoints([tipA, new THREE.Vector3(tipA.x, 0, 0), tipB]); const str = new THREE.Line(strG, new THREE.LineBasicMaterial({ color: 0xfff8e0 })); fp.add(str);
  const nock = new THREE.Group(); fp.add(nock); { const sh = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1.0, 6), toon(0xd7b98e)); sh.rotation.x = Math.PI / 2; sh.position.z = -.45; nock.add(sh); const tp = new THREE.Mesh(new THREE.ConeGeometry(.03, .1, 8), toon(0xcfd8dc, { emissive: 0x30383c })); tp.rotation.x = -Math.PI / 2; tp.position.z = -.98; nock.add(tp);
    const fe = new THREE.Mesh(new THREE.BoxGeometry(.06, .002, .12), toon(0xc62828)); fe.position.z = .0; nock.add(fe); }
  const SX = tipA.x; const setDraw = k => { const p = strG.attributes.position; p.setXYZ(1, SX, 0, .3 * k); p.needsUpdate = true; nock.position.set(SX, 0, .3 * k - .05); nock.visible = k > .05; };
  fp.visible = false;
  /* aim reticle */
  const aimEl = document.createElement("div"); aimEl.className = "k3-aim"; aimEl.innerHTML = "<i></i>"; st.el.appendChild(aimEl); aimEl.hidden = true;
  /* ---------- stage 1: the forest of Droṇa's ashram ---------- */
  const G1 = groups[0]; let bird, birdEye, branch;
  { const gr = new THREE.Mesh(new THREE.CircleGeometry(200, 48).rotateX(-Math.PI / 2), toon(0x6a9a46)); gr.receiveShadow = true; G1.add(gr);
    for (let i = 0; i < 46; i++){ const t = tree(rnd(8, 15), [0x2e7d32, 0x33691e, 0x1b5e20][i % 3]); const a = rnd(0, 6.28), r = rnd(30, 90); t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 20); G1.add(t); }
    const tt = bushTree(); tt.position.set(0, 0, -30); G1.add(tt);
    branch = new THREE.Group(); branch.position.set(3.4, 7.4, -27.5); G1.add(branch); const br = ink(new THREE.CylinderGeometry(.12, .2, 3.4, 6), toon(0x6d4c41), .02, branch); br.rotation.z = 1.25; br.position.set(-.3, -.2, 0); for (let i = 0; i < 6; i++){ const lf = ink(new THREE.SphereGeometry(.35, 8, 6), toon(0x3a8a3a), .02, branch); lf.position.set(-1.6 + i * .35, .25 + (i % 2) * .2, (i % 3 - 1) * .3); }
    bird = new THREE.Group(); bird.position.set(1.1, .2, 0); branch.add(bird);
    const bb = ink(new THREE.SphereGeometry(.42, 16, 12), toon(0x8d6e63), .02, bird); bb.scale.set(1.3, .9, .9);
    const bh = ink(new THREE.SphereGeometry(.26, 14, 10), toon(0xa1887f), .02, bird); bh.position.set(.45, .3, 0);
    const beak = ink(new THREE.ConeGeometry(.07, .22, 8), toon(0xffb300), .015, bird); beak.position.set(.72, .28, 0); beak.rotation.z = -Math.PI / 2;
    const tail = ink(new THREE.ConeGeometry(.18, .5, 6), toon(0x6d4c41), .02, bird); tail.position.set(-.6, .1, 0); tail.rotation.z = Math.PI / 2;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.085, .025, 6, 16), new THREE.MeshBasicMaterial({ color: 0xfff1a0, toneMapped: false })); ring.position.set(.58, .36, .2); bird.add(ring);
    birdEye = new THREE.Mesh(new THREE.SphereGeometry(.065, 10, 8), toon(0x111111)); birdEye.position.set(.58, .36, .22); bird.add(birdEye);
    droṇa.root.position.set(-2.4, 0, -1.5); droṇa.root.rotation.y = -.6; G1.add(droṇa.root);
    brothers.forEach((b, i) => { b.root.position.set(-4.5 - i * 1.3, 0, -.2 + i * .6); b.root.rotation.y = -.9; G1.add(b.root); });
  }
  /* ---------- stage 2: the svayaṃvara hall ---------- */
  const G2 = groups[1]; let wheel, fishEye, mirror;
  const BOWL = new THREE.Vector3(0, .95, -1.3);
  { const marble = canvasTex(256, 256, (x, w) => { for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++){ x.fillStyle = (r + c) % 2 ? "#e9dcc6" : "#b9a07a"; x.fillRect(c * 32, r * 32, 32, 32); } }); marble.wrapS = marble.wrapT = THREE.RepeatWrapping; marble.repeat.set(14, 14);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(30, 48).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ map: marble })); fl.receiveShadow = true; G2.add(fl);
    for (let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2; const p = ink(new THREE.CylinderGeometry(.5, .6, 10, 12), toon(0xd7a84a, { emissive: 0x2a1800 }), .04, G2); p.position.set(Math.cos(a) * 16, 5, Math.sin(a) * 16 - 6);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffb64a, toneMapped: false })); lamp.position.set(p.position.x * .94, 6.5, p.position.z * .94 - .3); G2.add(lamp); }
    const canopy = ink(new THREE.TorusGeometry(16, .5, 6, 48), toon(0xb71c1c), .05, G2); canopy.rotation.x = Math.PI / 2; canopy.position.set(0, 10, -6);
    [[-1, 0x4a148c], [1, 0x0d47a1]].forEach(([s, c]) => { for (let i = 0; i < 6; i++){ const k = hero({ skin: [0xc68a5e, 0xb07a50, 0xd29b70][i % 3], cloth: c, sash: 0xffc107, crown: true, moustache: true, scale: .95 }); k.root.position.set(s * (7 + (i % 2) * 2), 0, -9 + i * 1.6); k.root.rotation.y = -s * 1.3; k.pose("idle", i); G2.add(k.root); k.root.userData.k = k; } });
    draupadi.root.position.set(3.4, 0, -4.5); draupadi.root.rotation.y = -.7; G2.add(draupadi.root);
    const pole = ink(new THREE.CylinderGeometry(.12, .16, 13.5, 8), toon(0x6d4c41), .03, G2); pole.position.set(0, 6.75, -19);
    wheel = new THREE.Group(); wheel.position.set(0, 13.6, -19); G2.add(wheel);
    const rim = ink(new THREE.TorusGeometry(1.7, .09, 8, 36), gold(.6), .03, wheel); rim.rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++){ const sp = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 3.4, 5), toon(0x8d6e63)); sp.rotation.z = Math.PI / 2; sp.rotation.y = i * Math.PI / 8; wheel.add(sp); }
    const fish = new THREE.Group(); fish.position.set(1.7, .15, 0); fish.rotation.y = Math.PI / 2; wheel.add(fish);
    const fb = ink(new THREE.SphereGeometry(.5, 16, 12), toon(0xffa726, { emissive: 0x4a2000 }), .03, fish); fb.scale.set(1.5, .7, .45);
    const ft = ink(new THREE.ConeGeometry(.35, .5, 4), toon(0xff7043), .02, fish); ft.position.x = -.85; ft.rotation.z = Math.PI / 2;
    const ering = new THREE.Mesh(new THREE.TorusGeometry(.12, .035, 6, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); ering.position.set(.45, .06, 0); ering.rotation.x = Math.PI / 2; fish.add(ering);
    fishEye = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), toon(0x111111)); fishEye.position.set(.45, .06, 0); fish.add(fishEye);
    const bowl = ink(new THREE.CylinderGeometry(1.75, 1.3, .9, 32, 1, true), gold(.5), .03, G2); bowl.position.set(BOWL.x, .45, BOWL.z); bowl.children[0].material = bowl.children[0].material.clone(); bowl.children[0].material.side = THREE.DoubleSide;
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.75, .07, 8, 40), gold(.8)); lip.rotation.x = Math.PI / 2; lip.position.set(BOWL.x, .92, BOWL.z); G2.add(lip);
    mirror = new Reflector(new THREE.CircleGeometry(1.7, 48), { clipBias: .003, textureWidth: st.mobile ? 512 : 1024, textureHeight: st.mobile ? 512 : 1024, color: 0x9ab0b8 }); mirror.rotation.x = -Math.PI / 2; mirror.position.copy(BOWL); G2.add(mirror);
    const tint = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2a6a8a, transparent: true, opacity: .18, depthWrite: false })); tint.position.copy(BOWL).add(new THREE.Vector3(0, .005, 0)); G2.add(tint);
  }
  /* ---------- stage 3: the mountain forest at dusk ---------- */
  const G3 = groups[2]; let boar = null;
  { const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), toon(0x5a6a3a)); gr.receiveShadow = true; G3.add(gr);
    for (let i = 0; i < 70; i++){ const t = tree(rnd(9, 18), [0x1b5e20, 0x2e5d32, 0x33402a][i % 3]); const x = (i % 2 ? 1 : -1) * rnd(8, 60), z = rnd(-120, 10); t.position.set(x, 0, z); G3.add(t); }
    for (let i = 0; i < 6; i++){ const mh = rnd(50, 80), mr = rnd(30, 50); const m = ink(new THREE.ConeGeometry(mr, mh, 8), toon(0x4a5a6a), .1, G3); m.position.set(rnd(-150, 150), mh / 2 - 2, rnd(-260, -180)); const s = ink(new THREE.ConeGeometry(mr * .3, mh * .3, 8), toon(0xf0f4ff), .06, G3); s.position.set(m.position.x, mh - 2 - mh * .15, m.position.z); }
    for (let i = 0; i < 14; i++){ const r = ink(new THREE.DodecahedronGeometry(rnd(.8, 2), 0), toon(0x7a7a70), .04, G3); r.position.set((i % 2 ? 1 : -1) * rnd(4, 9), .4, rnd(-70, -8)); }
    boar = new THREE.Group(); G3.add(boar);
    const bd = ink(new THREE.SphereGeometry(1.1, 18, 14), toon(0x3e2a22), .05, boar); bd.scale.set(.9, .85, 1.5); bd.position.y = 1.3;
    const mane = ink(new THREE.ConeGeometry(.5, 1.8, 6), toon(0x1e120c), .03, boar); mane.position.set(0, 2.2, 0); mane.rotation.x = Math.PI / 2;
    const hd = ink(new THREE.SphereGeometry(.7, 16, 12), toon(0x4e342e), .04, boar); hd.position.set(0, 1.25, 1.55); hd.scale.set(1, .9, 1.1);
    const sn = ink(new THREE.CylinderGeometry(.3, .35, .4, 12), toon(0x8d6e63), .03, boar); sn.rotation.x = Math.PI / 2; sn.position.set(0, 1.05, 2.25);
    [-1, 1].forEach(s => { const tk = ink(new THREE.ConeGeometry(.09, .55, 8), toon(0xfff8e1), .02, boar); tk.position.set(s * .3, 1.0, 2.1); tk.rotation.set(-.6, 0, s * .6);
      const e = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3030, toneMapped: false })); e.position.set(s * .3, 1.5, 2.05); boar.add(e);
      [-1, 1].forEach(f => { const lg = ink(new THREE.CylinderGeometry(.16, .12, .9, 8), toon(0x2a1a14), .03, boar); lg.position.set(s * .5, .45, f * .8); lg.userData.leg = f * s; }); });
    shiva.root.position.set(6, 0, -14); shiva.root.rotation.y = -.5; G3.add(shiva.root); shiva.root.visible = false;
  }
  /* ---------- state ---------- */
  const S = { mode: "menu", n: 1, ax: 0, ay: 0, arrows: 0, hits: 0, score: 0, lives: 3, flying: [], draw: 0, ready: false, wave: 0, boarHp: 0, boarZ: -80, need: 0, sway: 0, str: 0, strT: 0 };
  const ray = new THREE.Raycaster();
  /* aiming with mouse, touch drag or keys */
  let drag = null;
  const pm = e => { if (S.mode !== "aim") return; const r = st.el.getBoundingClientRect();
    if (e.pointerType === "mouse"){ S.ax = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); S.ay = Math.max(-1, Math.min(1, -((e.clientY - r.top) / r.height * 2 - 1))); }
    else if (drag){ S.ax = Math.max(-1, Math.min(1, S.ax + (e.clientX - drag.x) / r.width * 2.2)); S.ay = Math.max(-1, Math.min(1, S.ay - (e.clientY - drag.y) / r.height * 2.2)); drag = { x: e.clientX, y: e.clientY }; } };
  const pdn = e => { drag = { x: e.clientX, y: e.clientY }; }, pup = () => { drag = null; };
  st.el.addEventListener("pointermove", pm); st.el.addEventListener("pointerdown", pdn); st.el.addEventListener("pointerup", pup);
  st.onInput(ev => {
    if (S.mode === "string" && (ev.type === "tap" || ev.d === "A" || ev.d === "U")){ S.str = Math.min(1, S.str + .085); sfx("tick"); if (S.str >= 1) strung(); return; }
    if (S.mode !== "aim") return;
    if (ev.type === "tap" || ev.d === "A") shoot();
  });
  const toast = (who, text, ms) => st.prompt(`<small>${who}</small>${text}`, "story", ms || 3600);
  const hud = () => st.hud(`<span class="k3-chip">🏹 ${S.arrows}</span><span class="k3-chip">⭐ ${S.score}</span>${S.n === 3 ? `<span class="k3-chip">${"❤".repeat(Math.max(0, S.lives))}<span class=k3-dim>${"❤".repeat(3 - Math.max(0, S.lives))}</span></span><span class="k3-chip">Charge ${S.wave} of 3</span>` : `<span class="k3-chip">Eye hits ${S.hits} of ${S.need}</span>`}`);
  /* ---------- shooting ---------- */
  function aimNDC(){ return { x: S.ax + Math.sin(st.t * 1.3) * S.sway + Math.sin(st.t * 2.9) * S.sway * .45, y: S.ay + Math.sin(st.t * 1.7 + 1) * S.sway * .8 }; }
  function shoot(){
    if (S.arrows <= 0 || S.draw < .95) return; S.arrows--; S.draw = 0; sfx("whoosh"); hud();
    const a = aimNDC(); ray.setFromCamera(new THREE.Vector2(a.x, a.y), cam); let o = ray.ray.origin.clone(), d = ray.ray.direction.clone();
    if (S.n === 2){ /* bounce the line of sight off the water to find where the arrow must go */
      if (d.y >= 0) return miss("Look into the water to aim!"); const t = (BOWL.y - o.y) / d.y, P = o.clone().addScaledVector(d, t);
      if (P.distanceTo(BOWL) > 1.7) return miss("That’s outside the bowl. Aim inside the water!"); o = P; d = new THREE.Vector3(d.x, -d.y, d.z); }
    const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.2, 6), toon(0xd7b98e)); sh.rotation.x = Math.PI / 2; g.add(sh); const tp = new THREE.Mesh(new THREE.ConeGeometry(.06, .2, 8), new THREE.MeshBasicMaterial({ color: 0xfff0b0, toneMapped: false })); tp.rotation.x = Math.PI / 2; tp.position.z = .7; g.add(tp);
    g.position.copy(o).addScaledVector(d, S.n === 2 ? 0 : 1.2); g.lookAt(g.position.clone().add(d)); scene.add(g); S.flying.push({ g, d, prev: g.position.clone(), t: 0 });
  }
  function miss(msg){ st.prompt(msg, "bad", 1300); sfx("tick"); checkOut(); }
  const segDist = (c, a, b) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, c.clone().sub(a).dot(ab) / (ab.lengthSq() || 1))); return c.distanceTo(a.clone().addScaledVector(ab, t)); };
  function targets(){ const w = v => v.getWorldPosition(new THREE.Vector3());
    if (S.n === 1) return [{ c: w(birdEye), r: .22, eye: 1 }, { c: w(bird), r: .7 }];
    if (S.n === 2) return [{ c: w(fishEye), r: .45, eye: 1 }, { c: fishEye.parent.getWorldPosition(new THREE.Vector3()), r: .8 }];
    return S.boarHp > 0 ? [{ c: boar.localToWorld(new THREE.Vector3(0, 1.3, 1.6)), r: .75, eye: 1 }, { c: boar.localToWorld(new THREE.Vector3(0, 1.3, 0)), r: 1.3 }] : [];
  }
  function landed(f, tg){
    scene.remove(f.g); const p = f.g.position.clone();
    if (!tg){ sparks.emit(p, 0xdcc8a0, 8, 2, .5, .8, -4); if (S.n < 3) st.prompt(["So close!", "Steady your hand…", "Breathe, then release."][Math.floor(Math.random() * 3)], "bad", 900); return checkOut(); }
    if (S.n < 3){ if (tg.eye){ S.hits++; S.score += 100 + S.arrows * 10; sfx("win"); st.shake = .3; sparks.emit(tg.c, 0xffe08a, 80, 7, 1.1, 1.4, -3); st.prompt(S.n === 1 ? "Right in the eye! 🎯" : "The fish’s eye is pierced! 🎯", "gold", 1500); if (S.n === 1){ S.sway += .012; branchSpeed += .35; } }
      else { S.score += 20; sfx("clash"); sparks.emit(tg.c, 0xffd0a0, 25, 4, .7, 1, -4); st.prompt("Hit, but not the eye! +20", "", 1000); } }
    else { S.boarHp -= tg.eye ? 2 : 1; S.score += tg.eye ? 60 : 30; sfx("hit"); st.shake = .3; sparks.emit(tg.c, 0xffb070, 50, 6, .8, 1.2, -5); st.prompt(tg.eye ? "Head shot! +60" : "Hit! +30", "gold", 800);
      if (S.boarHp <= 0){ sfx("boom"); sparks.emit(boar.position.clone().setY(1.2), 0xffe0a0, 120, 10, 1.2, 1.6, -4); boar.visible = false; S.score += 100; setTimeout(nextWave, 1400); } }
    hud(); checkOut();
  }
  function checkOut(){ setTimeout(() => { if (S.mode !== "aim" || S.flying.length) return;
    if (S.n === 1 && S.hits >= S.need) return end(true);
    if (S.n === 2 && S.hits >= S.need) return end(true);
    if (S.n < 3 && S.arrows <= 0) return end(false, S.n === 1 ? "Out of arrows. Droṇa says: ‘Look again, and see only the eye.’" : "Out of arrows. Try again!");
    if (S.n === 3 && S.arrows <= 0 && S.boarHp > 0) return end(false, "Out of arrows!"); }, 600); }
  /* ---------- frame ---------- */
  let branchSpeed = 1;
  st.loop((dt, t) => {
    if (bird && groups[0].visible){ branch.rotation.z = Math.sin(t * branchSpeed) * .05 * branchSpeed; branch.rotation.x = Math.sin(t * branchSpeed * .7) * .03 * branchSpeed; droṇa.pose("idle", t); brothers.forEach((b, i) => b.pose("idle", t + i)); }
    if (groups[1].visible){ wheel.rotation.y += dt * (.9 + S.hits * .2 + (S.n === 2 ? (5 - S.arrows) * .08 : 0)); draupadi.pose("idle", t); G2.children.forEach(c => c.userData.k && c.userData.k.pose("idle", t + c.position.x)); }
    if (groups[2].visible && boar.visible && S.mode === "aim"){ S.boarZ += dt * (6 + S.wave * 2.2); boar.position.set(Math.sin(S.boarZ * .12 + S.wave) * (3 + S.wave), 0, S.boarZ); boar.rotation.y = Math.cos(S.boarZ * .12 + S.wave) * .25;
      boar.children.forEach(c => { if (c.userData.leg) c.rotation.x = Math.sin(t * 18) * .6 * c.userData.leg; }); if (Math.random() < dt * 20) sparks.emit(boar.position.clone().setY(.2), 0x9a8a6a, 2, 1.5, .6, 1.4, -2);
      if (S.boarZ > -3){ S.lives--; st.shake = 1; sfx("hit"); st.prompt("Mūka charges past you!", "bad", 1300); boar.visible = false; hud(); if (S.lives <= 0) end(false, "Mūka was too fast this time."); else setTimeout(() => startWave(S.wave), 1300); } }
    if (S.mode === "aim"){
      if (st.held.L) S.ax -= dt * 1.1; if (st.held.R) S.ax += dt * 1.1; if (st.held.U) S.ay += dt * 1.1; if (st.held.D) S.ay -= dt * 1.1;
      S.ax = Math.max(-1, Math.min(1, S.ax)); S.ay = Math.max(-1, Math.min(1, S.ay));
      if (S.arrows > 0) S.draw = Math.min(1, S.draw + dt * 1.8); setDraw(S.draw);
      const a = aimNDC(); aimEl.style.left = ((a.x + 1) / 2 * 100) + "%"; aimEl.style.top = ((1 - a.y) / 2 * 100) + "%"; aimEl.classList.toggle("ready", S.draw >= .95 && S.arrows > 0);
      fp.rotation.y = .05 - a.x * .12; fp.rotation.x = a.y * .1;
    }
    for (let i = S.flying.length - 1; i >= 0; i--){ const f = S.flying[i]; f.t += dt; f.prev.copy(f.g.position); f.g.position.addScaledVector(f.d, dt * 70);
      if (Math.random() < .7) sparks.emit(f.g.position, 0xfff0c0, 1, .2, .3, .5, 0);
      const tg = targets().find(x => segDist(x.c, f.prev, f.g.position) < x.r);
      if (tg || f.t > 1.6){ S.flying.splice(i, 1); landed(f, tg); } }
    if (S.mode === "string"){ S.str = Math.max(0, S.str - dt * .12); S.strT -= dt; const m = st.el.querySelector(".k3-meter b"); if (m) m.style.width = (S.str * 100) + "%"; const tt = st.el.querySelector(".k3-meter em"); if (tt) tt.textContent = `String the bow! ${Math.max(0, Math.ceil(S.strT))}s`;
      fp.rotation.z = .2 + Math.sin(t * 30) * S.str * .03; if (S.strT <= 0) end(false, "The great bow wins this time. Tap faster!"); }
  });
  /* ---------- flow ---------- */
  function show(n){ groups.forEach((g, i) => g.visible = i === n - 1); if (sky) scene.remove(sky);
    const SK = [{ top: 0x4f8fd8, mid: 0xcfe6ff, bot: 0xcfe3f0, sun: new THREE.Vector3(.4, .5, -1), sunSize: 900 }, { top: 0x0a1030, mid: 0x3a2a5a, bot: 0x1a1430, sun: new THREE.Vector3(-.3, .35, -1), sunCol: 0xe8eeff, sunSize: 2400 }, { top: 0x2a2450, mid: 0xe07a4a, bot: 0x4a3a3a, sun: new THREE.Vector3(.2, .08, -1), sunCol: 0xffa060, sunSize: 400 }][n - 1];
    sky = skyDome(scene, SK); const F = [[0xcfe3f0, 60, 220], [0x241a3a, 40, 120], [0xb0705a, 40, 200]][n - 1]; scene.fog.color.setHex(F[0]); scene.fog.near = F[1]; scene.fog.far = F[2];
    const L = [[0xeaf4ff, 0x405a30, 1.15, 0xfff0d0, 2.3], [0xffd8a0, 0x302020, 1.0, 0xffc890, 1.4], [0xffc0a0, 0x303a28, 1.0, 0xffa070, 2.0]][n - 1]; st.hemi.color.setHex(L[0]); st.hemi.groundColor.setHex(L[1]); st.hemi.intensity = L[2]; st.sun.color.setHex(L[3]); st.sun.intensity = L[4];
    st.sun.position.set(20, 40, 10); st.sun.target.position.set(0, 0, -10); }
  function menu(){ S.mode = "menu"; st.music(null); st.hud(""); aimEl.hidden = true; fp.visible = false; show(1); cam.position.set(6, 5, 10); st.look.set(0, 6, -28); cam.lookAt(st.look);
    const u = unlocked();
    st.overlay(`<div class="k3-title"><p class="k3-dev" lang="sa">अर्जुन का लक्ष्य</p><h2>Arjuna’s Aim</h2><p>Three stages from the life of the greatest archer of the Mahābhārata.</p>
      <div class="k3-stages">${STAGES.map(s => `<button type="button" class="k3-stage" data-st="${s.n}" ${s.n > u ? "disabled" : ""}><b>${s.n}</b><span><strong>${s.name}</strong><small>${s.n > u ? "🔒 Finish stage " + (s.n - 1) + " to open" : s.blurb}</small></span></button>`).join("")}</div>
      <p class="k3-keys">${st.mobile ? "Drag to aim · tap to shoot when the sight glows" : "Move the mouse (or arrow keys) to aim · click or Space to shoot"}</p></div>`, e => { const b = e.target.closest("[data-st]"); if (b && !b.disabled) begin(+b.dataset.st); }); }
  async function begin(n){
    st.overlay(null); sfx("page"); S.n = n; show(n); st.music(STAGES[n - 1].mood); fp.visible = false; aimEl.hidden = true; st.hud("");
    Object.assign(S, { mode: "story", ax: 0, ay: 0, hits: 0, score: 0, lives: 3, flying: [], draw: 0, wave: 0, str: 0 }); branchSpeed = 1;
    if (n === 1){ arjuna.root.position.set(.6, 0, 0); arjuna.root.rotation.y = Math.PI; G1.add(arjuna.root);
      await st.story([
        { who: "Narrator", text: "In the forest school of Droṇa, the Kuru princes are learning archery. One morning their teacher sets a wooden bird high in a tree.", cam: [7, 4, 9], look: [3, 7, -27], dur: 3.5 },
        { who: "Droṇa", text: "‘Yudhiṣṭhira, what do you see?’ ‘The tree, the bird, my brothers and you, teacher.’ ‘Step back.’ Bhīma, Nakula and Sahadeva answer the same.", cam: [-1, 2.2, 3], look: [-2.4, 1.8, -1.5], dur: 3 },
        { who: "Arjuna", text: "‘I see only the eye of the bird.’ Now prove it! Aim at the shining ring round the eye, wait for the bow to draw, and release.", cam: [1.4, 2.1, 2.2], look: [.6, 1.9, 0], dur: 3 } ]);
      G1.remove(arjuna.root); Object.assign(S, { arrows: 6, need: 3, sway: .018 }); cam.position.set(0, 1.7, 0); cam.fov = 26; cam.updateProjectionMatrix(); st.look.set(4.5, 7.9, -27.5); cam.lookAt(st.look); S.ax = 0; S.ay = 0; }
    if (n === 2){ arjuna.root.position.set(0, 0, 1.5); arjuna.root.rotation.y = Math.PI; G2.add(arjuna.root);
      await st.story([
        { who: "Narrator", text: "King Drupada of Pāñcāla holds a svayaṃvara for his daughter Draupadī. High above the hall a golden fish spins on a wheel.", cam: [8, 5, 10], look: [0, 10, -12], dur: 3.5 },
        { who: "Drupada", text: "‘Whoever strings this great bow and pierces the fish’s eye, looking only at its reflection in the water, will win Draupadī’s hand.’", cam: [7, 2.8, -1], look: [3.4, 1.6, -4.5], dur: 3 },
        { who: "Narrator", text: "King after king fails even to string the bow. Then a young brāhmaṇa steps forward. It is Arjuna in disguise!", cam: [1.5, 2.3, 4.5], look: [0, 1.9, 1.5], dur: 3 } ]);
      G2.remove(arjuna.root); cam.position.set(0, 1.7, 2.6); cam.fov = 50; cam.updateProjectionMatrix(); st.look.set(0, 1.2, -1.3); cam.lookAt(st.look);
      S.mode = "string"; S.str = 0; S.strT = 7; fp.visible = true; setDraw(0); nock.visible = false;
      st.overlay(`<div class="k3-meter"><em>String the bow!</em><span><b></b></span><small>${st.mobile ? "Tap fast!" : "Tap Space fast (or click)!"}</small></div>`); st.el.querySelector(".k3-ov").style.background = "none"; st.el.querySelector(".k3-ov").style.pointerEvents = "none"; return; }
    if (n === 3){ shiva.root.visible = false; boar.visible = false; arjuna.root.position.set(0, 0, 0); arjuna.root.rotation.y = Math.PI; G3.add(arjuna.root);
      await st.story([
        { who: "Narrator", text: "Years later, in exile, Arjuna prays in the high Himālaya for divine weapons. Suddenly the demon Mūka, in the form of a huge wild boar, charges at him!", cam: [6, 3, 7], look: [0, 1.8, -10], dur: 3.5 },
        { who: "Narrator", text: "Stop Mūka before he reaches you: two hits on the body, or one on the head. Three charges, each one faster.", cam: [1.2, 2.2, 2.6], look: [0, 1.6, -20], dur: 3 } ]);
      G3.remove(arjuna.root); cam.position.set(0, 1.8, 0); cam.fov = 55; cam.updateProjectionMatrix(); st.look.set(0, 1.4, -20); cam.lookAt(st.look); Object.assign(S, { arrows: 14, sway: .012 }); startWave(1); }
    go();
  }
  function go(){ if (!st.alive) return; S.mode = "aim"; fp.visible = true; aimEl.hidden = false; S.draw = 0; hud(); st.prompt(st.mobile ? "Drag to aim · tap to shoot" : "Aim with the mouse · click or Space to shoot", "", 2200); }
  function strung(){ S.mode = "story"; st.overlay(null); sfx("power"); st.prompt("The bow is strung! The hall falls silent.", "gold", 1800);
    setTimeout(() => { Object.assign(S, { arrows: 5, need: 1, sway: .008 }); cam.position.set(0, 2.6, .9); st.look.set(0, .95, -1.3); cam.lookAt(st.look); toast("Arjuna", "looks down into the water. Aim at the fish’s eye in the reflection!", 3200); go(); }, 1500); }
  function startWave(w){ S.wave = w; S.boarHp = 2; S.boarZ = -85; boar.visible = true; boar.position.set(0, 0, -85); hud(); sfx("boom"); st.prompt(`Charge ${w}: here comes Mūka!`, "bad", 1500); }
  function nextWave(){ if (S.mode !== "aim") return; if (S.wave >= 3) return end(true); startWave(S.wave + 1); }
  async function end(won, why){
    if (S.mode === "end") return; S.mode = "end"; aimEl.hidden = true; fp.visible = false; st.overlay(null); st.hud(""); const score = S.score + (won ? 500 + S.arrows * 40 + (S.n === 3 ? S.lives * 150 : 0) : 0);
    if (won){ sfx("win"); if (S.n < 3) unlock(S.n + 1); cam.fov = 50; cam.updateProjectionMatrix();
      const out = S.n === 1 ? [
        { who: "Droṇa", text: "‘You alone saw only the eye. One day you will be the finest archer in the world.’ Stage 2, Draupadī’s Svayaṃvara, is now open!", cam: [2, 2.2, 3], look: [-2.4, 1.8, -1.5], dur: 3, on: () => { arjuna.root.position.set(.6, 0, 0); G1.add(arjuna.root); } } ]
      : S.n === 2 ? [
        { who: "Narrator", text: "The arrow flies up through the spinning wheel and pierces the fish’s eye! The hall gasps.", cam: [4, 6, 6], look: [0, 12, -19], dur: 3 },
        { who: "Narrator", text: "Draupadī walks forward and places the garland round Arjuna’s neck. Stage 3, The Hunter on the Mountain, is now open!", cam: [4, 2.5, 3], look: [2, 1.6, -2], dur: 3, on: () => { arjuna.root.position.set(1.2, 0, -2.2); arjuna.root.rotation.y = -1.2; G2.add(arjuna.root); draupadi.root.position.set(2.6, 0, -2.8); draupadi.root.rotation.y = 1.9; } } ]
      : [
        { who: "Narrator", text: "Arjuna’s arrow and a hunter’s arrow strike Mūka at the same moment. ‘He was mine!’ says the hunter. They quarrel, then fight, and Arjuna cannot win.", cam: [7, 3, 5], look: [3, 1.8, -10], dur: 3.5, on: () => { shiva.root.visible = true; shiva.root.position.set(4, 0, -9); arjuna.root.position.set(1, 0, -7); arjuna.root.rotation.y = 1.2; G3.add(arjuna.root); } },
        { who: "Śiva", text: "The hunter shines with light: it is Śiva himself! ‘Your courage pleases me, Arjuna.’ He gives Arjuna the mighty Pāśupata weapon. You have finished all three stages!", cam: [5, 2.6, -3], look: [4, 2.2, -9], dur: 3.5, on: () => { sparks.emit(new THREE.Vector3(4, 2, -9), 0xbfe0ff, 120, 6, 2, 1.6, 1); sfx("conch"); } } ];
      await st.story(out); }
    else if (why) st.prompt(why, "bad", 2600);
    st.music(null); if (!st.alive) return;
    const best = hooks.done(score), next = won && S.n < 3 ? S.n + 1 : 0, cur = S.n;
    st.overlay(`<div class="k3-title k3-res"><p class="k3-dev">Stage ${cur}: ${STAGES[cur - 1].name}</p><h2>${won ? (cur === 3 ? "Gāṇḍīva-dhārī Arjuna!" : "Stage complete!") : "An archer practises every day"}</h2><p class="k3-big">${score}</p><p>${cur < 3 ? `Eye hits: ${S.hits}` : `Charges stopped: ${won ? 3 : Math.max(0, S.wave - 1)} of 3`} · arrows left: ${S.arrows}</p><p>Best: <strong>${best}</strong></p>
      ${next ? `<button type="button" class="k3-go" data-nx="${next}">▶ Stage ${next}: ${STAGES[next - 1].name}</button><br>` : ""}<button type="button" class="k3-go k3-alt" data-nx="${cur}">↻ ${won ? "Play again" : "Try again"}</button> <button type="button" class="k3-go k3-alt" data-nx="menu">All stages</button><p><a class="k3-link" href="${hooks.story}">Read the story</a></p></div>`,
      e => { const b = e.target.closest("[data-nx]"); if (!b) return; [arjuna.root].forEach(r => r.parent && r.parent.remove(r)); if (b.dataset.nx === "menu") menu(); else begin(+b.dataset.nx); });
  }
  const _d = st.dispose; st.dispose = () => { st.el.removeEventListener("pointermove", pm); _d(); };
  menu();
  return st;
}
