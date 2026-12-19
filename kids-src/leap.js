import { THREE, stage, hero, gada, ink, toon, gold, skyDome, ocean, puffTex, canvasTex, sfx } from "./core.js";

const LANES = [-3.4, 0, 3.4], HTS = [2.3, 6.6];
const KEY = "darshan.kids.leap.stage";
const unlocked = () => { try { return Math.max(1, +localStorage.getItem(KEY) || 1); } catch (e) { return 1; } };
const unlock = n => { try { if (n > unlocked()) localStorage.setItem(KEY, n); } catch (e) {} };
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- shared models ---------- */
const rockM = () => toon(0x7b5a43), grassM = () => toon(0x4f7a3a);
function mkRock(){ const g = new THREE.Group(); let y = 0; for (let i = 0; i < 4; i++){ const r = 1.7 - i * .25; const m = ink(new THREE.DodecahedronGeometry(r, 0), rockM(), .05, g); m.position.set(rnd(-.25, .25), y + r * .7, rnd(-.25, .25)); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); y += r * 1.25; }
  const top = ink(new THREE.ConeGeometry(.7, 1.6, 6), grassM(), .04, g); top.position.y = y + .4;
  const foam = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.6, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6, depthWrite: false })); foam.position.y = .3; g.add(foam); return g; }
function mkWave(n){ const g = new THREE.Group(); const w = n * 3.4 + 1.2; const b = ink(new THREE.CylinderGeometry(2.4, 2.4, w, 18, 1, true, 0, Math.PI * 1.15), toon(0x2a8cb5, { emissive: 0x062a40 }), .04, g); b.rotation.z = Math.PI / 2; b.rotation.x = -.3; b.position.y = 1.2;
  const c = ink(new THREE.CapsuleGeometry(.45, w - .9, 4, 10), toon(0xf4fbff, { emissive: 0x405060 }), .03, g); c.rotation.z = Math.PI / 2; c.position.set(0, 3.5, .6); g.userData.bob = c; return g; }
function mkStorm(n, col){ const g = new THREE.Group(); const w = n * 3.4; for (let i = 0; i < n * 4; i++){ const r = rnd(1.1, 2); const m = ink(new THREE.SphereGeometry(r, 14, 10), toon(i % 2 ? (col || 0x4a4d6e) : 0x2e3050), .05, g); m.position.set(rnd(-w / 2, w / 2), rnd(-.7, .7), rnd(-.8, .8)); }
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 4.4, 5), new THREE.MeshBasicMaterial({ color: 0xfff6a0, toneMapped: false })); bolt.position.set(0, -2.6, 0); bolt.rotation.z = .25; g.add(bolt); g.userData.flash = bolt; return g; }
const GOLDB = () => gold(1.0);
function mkTower(){ const g = new THREE.Group(); const h = rnd(9, 13); const b = ink(new THREE.CylinderGeometry(1.1, 1.5, h, 8), toon(0xc9962e, { emissive: 0x3a2400 }), .05, g); b.position.y = h / 2;
  for (let i = 1; i < 4; i++){ const r = new THREE.Mesh(new THREE.TorusGeometry(1.3 - i * .05, .12, 6, 16), GOLDB()); r.rotation.x = Math.PI / 2; r.position.y = h * i / 4; g.add(r); }
  const dome = ink(new THREE.SphereGeometry(1.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), GOLDB(), .05, g); dome.position.y = h; const sp = ink(new THREE.ConeGeometry(.35, 2, 8), GOLDB(), .03, g); sp.position.y = h + 2;
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .8), toon(0xb71c1c, { side: THREE.DoubleSide })); flag.position.set(.7, h + 2.6, 0); g.add(flag);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffb040, toneMapped: false })); lamp.position.set(0, h * .7, 1.3); g.add(lamp); return g; }
function mkGuard(n){ const g = new THREE.Group(); const w = n * 3.4; for (let i = 0; i < n; i++){ const r = hero({ skin: 0x5b6f8a, cloth: 0x3d1f4a, sash: 0xb71c1c, crown: false, helmet: 0x2a2a2a, scale: 1.25, moustache: true }); r.root.position.set(-w / 2 + 1.7 + i * 3.4, 0, 0); r.pose("ready", i); g.add(r.root);
    const sp = ink(new THREE.CylinderGeometry(.04, .04, 3.4, 5), toon(0x5d4037), .015); sp.position.y = .4; r.hold.R.add(sp); const tip = new THREE.Mesh(new THREE.ConeGeometry(.1, .35, 6), toon(0xdde3ea)); tip.position.y = 2.2; sp.add(tip); }
  const wall = ink(new THREE.BoxGeometry(w + 1, 1.2, 1.4), toon(0x8a6a3a), .05, g); wall.position.y = -.6; return g; }
function mkLanterns(n){ const g = new THREE.Group(); const w = n * 3.4 + 1; const rope = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, w, 5), toon(0x3e2723)); rope.rotation.z = Math.PI / 2; g.add(rope);
  for (let i = 0; i < n * 3; i++){ const x = -w / 2 + .6 + i * (w - 1.2) / (n * 3 - 1); const l = ink(new THREE.CylinderGeometry(.45, .3, 1.1, 8), toon(0xd84315, { emissive: 0x7a1c00 }), .03, g); l.position.set(x, -.9, 0);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(.25, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc060, toneMapped: false })); glow.position.set(x, -.9, 0); g.add(glow); }
  [-1, 1].forEach(s => { const p = ink(new THREE.CylinderGeometry(.12, .12, 9, 6), toon(0x4e342e), .03, g); p.position.set(s * w / 2, -3.6, 0); }); return g; }
function mkPalace(){ const g = new THREE.Group(); const b = ink(new THREE.BoxGeometry(3, 2.6, 3.2), toon(0xd7a84a, { emissive: 0x2a1800 }), .05, g); b.position.y = 1.3;
  const roof = ink(new THREE.ConeGeometry(2.3, 1.8, 4), toon(0x9c2b1b), .05, g); roof.position.y = 3.5; roof.rotation.y = Math.PI / 4; const k = ink(new THREE.SphereGeometry(.35, 10, 8), GOLDB(), .03, g); k.position.y = 4.5;
  for (let i = -1; i <= 1; i++){ const w = new THREE.Mesh(new THREE.PlaneGeometry(.5, .8), new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false })); w.position.set(i * .9, 1.4, 1.62); g.add(w); } return g; }
function mkArrows(n){ const g = new THREE.Group(); const w = n * 3.4; for (let i = 0; i < n * 6; i++){ const a = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.4, 5), toon(0x6d4c41)); sh.rotation.x = Math.PI / 2; a.add(sh);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.09, .3, 6), new THREE.MeshBasicMaterial({ color: 0xff7a2a, toneMapped: false })); tip.rotation.x = Math.PI / 2; tip.position.z = .8; a.add(tip); a.position.set(rnd(-w / 2, w / 2), rnd(-1.2, 1.2), rnd(-1, 1)); a.rotation.y = Math.PI; g.add(a); } g.userData.spin = true; return g; }
function mkPeak(){ const g = new THREE.Group(); const h = rnd(9, 14); const m = ink(new THREE.ConeGeometry(2.1, h, 7), toon(0x6f7d8c), .05, g); m.position.y = h / 2; const s = ink(new THREE.ConeGeometry(1.15, h * .42, 7), toon(0xf4f8ff, { emissive: 0x303a48 }), .04, g); s.position.y = h * .79; return g; }
function mkDrift(n){ const g = new THREE.Group(); const w = n * 3.4; for (let i = 0; i < n * 5; i++){ const r = rnd(1, 1.8); const m = ink(new THREE.SphereGeometry(r, 12, 10), toon(0xeef4ff, { emissive: 0x2a3340 }), .04, g); m.position.set(rnd(-w / 2, w / 2), rnd(0, 2.4), rnd(-1, 1)); } return g; }
function mkHerbMountain(){ const g = new THREE.Group(); ink(new THREE.ConeGeometry(1.3, 1.8, 8), toon(0x6f7d8c), .03, g); const s = ink(new THREE.ConeGeometry(.6, .7, 8), toon(0xf4f8ff), .02, g); s.position.y = .62;
  for (let i = 0; i < 9; i++){ const h = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), new THREE.MeshBasicMaterial({ color: [0x7dff9a, 0xffe36b, 0x9fd8ff][i % 3], toneMapped: false })); const a = i * .7; h.position.set(Math.cos(a) * .9, -.4 + (i % 3) * .25, Math.sin(a) * .9); g.add(h); }
  /* held mountain is see-through so Hanumān stays visible behind it */
  g.traverse(o => { if (o.isMesh){ o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .32; o.material.depthWrite = false; } });
  return g; }
/* bosses */
function mkSurasa(){ const g = new THREE.Group(), sk = toon(0x2f8f4a), bel = toon(0xd9d070), M = toon(0x7a0f1c, { emissive: 0x3a0008 });
  for (let i = 0; i < 9; i++){ const s = ink(new THREE.SphereGeometry(2.3 - i * .08, 18, 14), i % 2 ? sk : toon(0x267a3e), .06, g); s.position.set(Math.sin(i * .9) * 6, 1 + i * .55 - (i > 5 ? (i - 5) * 1.4 : 0), 6 + i * 3.2); }
  const head = new THREE.Group(); head.position.set(0, 7.2, 0); g.add(head);
  const up = ink(new THREE.SphereGeometry(4.2, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), sk, .07, head); up.scale.set(1.6, .7, 1.3); up.rotation.x = -.35;
  const lo = ink(new THREE.SphereGeometry(4.0, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bel, .07, head); lo.scale.set(1.55, .6, 1.25); lo.rotation.x = .35;
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(3.6, 20, 14), M); mouth.scale.set(1.45, .35, .4); mouth.position.z = 2.2; head.add(mouth);
  [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(.7, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffe14d, toneMapped: false })); e.position.set(s * 3.2, 2.2, 3.6); head.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(.32, 10, 8), toon(0x111111)); p.scale.set(.4, 1, 1); p.position.set(s * 3.2, 2.2, 4.2); head.add(p);
    const f = ink(new THREE.ConeGeometry(.35, 1.6, 8), toon(0xffffff), .03, head); f.position.set(s * 2.4, -.4, 4.6); f.rotation.x = Math.PI; });
  const hood = ink(new THREE.SphereGeometry(5.5, 20, 12), toon(0x1f6e38), .07, g); hood.scale.set(1.5, 1.3, .25); hood.position.set(0, 8.5, -2.5);
  g.userData.anim = (o, t) => { const open = Math.min(1, Math.max(0, (o.z + 90) / 70)); up.rotation.x = -.35 - open * .5; lo.rotation.x = .35 + open * .45; mouth.scale.y = .35 + open * 1.4; g.position.y = -2 + Math.sin(t * 1.5) * .6; head.rotation.y = Math.sin(t * .8) * .1; }; return g; }
function mkDemon(o){ const g = new THREE.Group(), sk = toon(o.skin), M = toon(0x5a0010, { emissive: 0x2a0008 });
  const head = ink(new THREE.SphereGeometry(4.5, 22, 16), sk, .07, g); head.scale.set(1.3, 1.1, 1); head.position.y = -1;
  [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(.7, 12, 10), new THREE.MeshBasicMaterial({ color: o.eye || 0xff2a2a, toneMapped: false })); e.position.set(s * 2, 1.4, 3.6); g.add(e);
    const hr = ink(new THREE.ConeGeometry(.8, 3.5, 8), toon(o.horn || 0x120814), .05, g); hr.position.set(s * 3.4, 3.4, 0); hr.rotation.z = -s * .5;
    const arm = new THREE.Group(); arm.position.set(s * 5.5, -1, 1); g.add(arm); const a1 = ink(new THREE.CapsuleGeometry(.8, 4, 4, 10), sk, .05, arm); a1.position.y = 2.5; arm.rotation.z = -s * .4; g.userData["arm" + s] = arm;
    for (let k = 0; k < 4; k++){ const cl = ink(new THREE.ConeGeometry(.25, 1.4, 6), toon(0xd0c0b0), .03, arm); cl.position.set((k - 1.5) * .45, 5.5, .2); } });
  if (o.crown){ const c = ink(new THREE.CylinderGeometry(2.4, 3, 2.2, 12), gold(.8), .06, g); c.position.y = 4; }
  if (o.beard){ const b = ink(new THREE.ConeGeometry(2.2, 3.2, 10), toon(0xeeeeee), .05, g); b.position.set(0, -4, 2.4); b.rotation.x = Math.PI; }
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(2.4, 18, 12), M); mouth.scale.set(1.4, .5, .5); mouth.position.set(0, -1.2, 4); g.add(mouth);
  g.userData.anim = (ob, t) => { g.position.y = Math.min(o.top || -1, -14 + Math.max(0, ob.z + 200) * .14); const a = Math.sin(t * 3) * .2; g.userData["arm-1"].rotation.x = a; g.userData["arm1"].rotation.x = -a; }; return g; }
function mkMainaka(){ const g = new THREE.Group(); const m = ink(new THREE.ConeGeometry(22, 30, 10, 3), toon(0x6d5a48), .08, g); m.position.y = 15; const p = ink(new THREE.ConeGeometry(7, 9, 10), gold(.9), .06, g); p.position.y = 27;
  for (let i = 0; i < 12; i++){ const t = ink(new THREE.ConeGeometry(1.6, 4, 7), toon(0x3e7a3a), .04, g); const a = i * .52; t.position.set(Math.cos(a) * 14, 9 + (i % 3) * 2, Math.sin(a) * 14); } return g; }
function mkLanka(){ const g = new THREE.Group(); [[-18, 34, 30], [0, 46, 36], [20, 30, 28]].forEach(([x, h, r]) => { const m = ink(new THREE.ConeGeometry(r, h, 10, 2), toon(0x5c6e48), .1, g); m.position.set(x, h / 2 - 4, 0); });
  const city = new THREE.Group(); city.position.y = 20; g.add(city); const GM = gold(1.1);
  for (let i = 0; i < 26; i++){ const a = (i / 26) * Math.PI * 2, rr = 6 + (i % 4) * 3.5, h = rnd(4, 14); const tw = ink(new THREE.BoxGeometry(2.2, h, 2.2), GM, .06, city); tw.position.set(Math.cos(a) * rr, h / 2, Math.sin(a) * rr * .6 + 6);
    const sp = ink(new THREE.ConeGeometry(1.6, 3.5, 4), GM, .05, city); sp.position.set(tw.position.x, h + 1.7, tw.position.z); }
  const wall = ink(new THREE.TorusGeometry(15, .9, 6, 40), GM, .06, city); wall.rotation.x = Math.PI / 2; wall.position.z = 6; wall.scale.y = .6; return g; }
function mkGrove(){ const g = new THREE.Group(); for (let i = 0; i < 14; i++){ const t = new THREE.Group(); const tr = ink(new THREE.CylinderGeometry(.35, .5, 4, 7), toon(0x5d4037), .03, t); tr.position.y = 2;
    const c = ink(new THREE.SphereGeometry(2.4, 12, 10), toon(i % 3 ? 0x2e7d32 : 0x388e3c), .05, t); c.position.y = 5; for (let k = 0; k < 5; k++){ const f = new THREE.Mesh(new THREE.SphereGeometry(.22, 6, 5), new THREE.MeshBasicMaterial({ color: 0xff7043, toneMapped: false })); f.position.set(rnd(-2, 2), 5 + rnd(-1.5, 1.5), rnd(-2, 2)); t.add(f); }
    t.position.set((i % 2 ? 1 : -1) * rnd(6, 26), 0, -i * 6); g.add(t); }
  const sita = hero({ skin: 0xd9a47a, cloth: 0xffe0b2, sash: 0xffb300, crown: false, scale: .9 }); sita.pose("idle", 0); sita.root.position.set(0, 0, -30); g.add(sita.root); g.userData.sita = sita; return g; }

/* ---------- the four stages ---------- */
const STAGES = [
  { n: 1, name: "The Great Leap", blurb: "Cross a hundred yojanas of ocean to Laṅkā.", mood: "calm",
    sky: { top: 0x2c4f9a, mid: 0xf7a26e, bot: 0xf0b48e, sun: [-.25, .16, -1], sunCol: 0xfff1c4, sunSize: 700 }, fog: [0xf0b48e, 90, 330], ground: "ocean", sea: { deep: 0x06284a, shallow: 0x1d6f9a, sky: 0xf2b68e },
    power: "shrink", goal: 100, kit: { block: mkRock, low: mkWave, high: n => mkStorm(n), coin: "rama" }, start: "mahendra",
    intro: [
      { who: "Narrator", text: "Sītā has been carried away to Laṅkā, far across the southern sea. On Mount Mahendra the vānara army stares at the endless waves. Who can leap a hundred yojanas?", cam: [16, 13, 24], look: [0, 8, 4], dur: 4 },
      { who: "Jāmbavān, king of the bears", text: "‘Son of the Wind, you have forgotten your own strength. Remember it, Hanumān!’", cam: [2.5, 11.2, 9.5], look: [0, 10.8, 4], dur: 3 },
      { who: "Narrator", text: "Hanumān remembers. He grows as tall as a mountain, and Mahendra trembles under his feet.", cam: [9, 13, 22], look: [0, 12, 4], dur: 3, grow: true },
      { who: "Hanumān", text: "‘Jai Śrī Rām!’ With Rāma’s name on his lips, he springs into the sky. Help him reach Laṅkā!", cam: [0, 9, 18], look: [0, 9, -20], dur: 2.5 } ],
    beats: [
      { at: 20, toast: ["Mount Maināka", "rises from the sea to offer Hanumān rest. He thanks the mountain but flies on. Catch its golden gift!"], deco: "mainaka", gift: true },
      { at: 46, boss: "surasa", need: "shrink", toast: ["Surasā, mother of serpents", "opens her jaws across the whole sky. Only by becoming tiny can Hanumān slip through. Tap (Space) to SHRINK when she is close!"], win: ["Surasā", "smiles: ‘You are wise as well as strong. Go, and may you succeed!’"] },
      { at: 72, boss: "simhika", need: "high", toast: ["Siṃhikā", "seizes flyers by their shadows on the water. Fly HIGH and strike her with your gada!"], win: ["Narrator", "Siṃhikā sinks beneath the waves. The way to Laṅkā is clear."] },
      { at: 86, lanka: true, toast: ["Laṅkā!", "The golden city glows on Mount Trikūṭa. Almost there!"] } ],
    outro: [
      { who: "Narrator", text: "Golden Laṅkā rises from the sea on the three peaks of Mount Trikūṭa. Hanumān has crossed the ocean!", cam: [22, 16, 18], look: [0, 18, -90], dur: 4, place: [0, 14, -48] },
      { who: "Narrator", text: "He lands softly on Mount Lamba and waits for nightfall. Stage 2, Laṅkā by Moonlight, is now open!", cam: [6, 16, -36], look: [0, 14, -48], dur: 3 } ] },
  { n: 2, name: "Laṅkā by Moonlight", blurb: "Search the golden city at night to find Sītā.", mood: "night",
    sky: { top: 0x050a22, mid: 0x1f2a5c, bot: 0x0d1030, sun: [.3, .35, -1], sunCol: 0xdfe8ff, sunSize: 2600 }, fog: [0x1a2148, 60, 260], ground: "city", stars: true, hemi: [0x8fa8ff, 0x2a1a30, .9], sunL: [0xbfd0ff, 1.2],
    power: "strike", goal: 80, kit: { block: mkTower, low: mkGuard, high: mkLanterns, coin: "lotus" },
    intro: [
      { who: "Narrator", text: "Night falls on Laṅkā. Hanumān shrinks to the size of a cat and slips over the golden walls, looking everywhere for Sītā.", cam: [10, 14, 16], look: [0, 4, -20], dur: 4 },
      { who: "Narrator", text: "Watch out for tall towers, guards on the walls and strings of lanterns. Tap (Space) to strike with your fist. Collect moon-lotuses as you search.", cam: [3, 6, 9], look: [0, 3, -12], dur: 3 } ],
    beats: [
      { at: 12, boss: "lankini", need: "strike", toast: ["Laṅkinī", "the giant guardian of the city, blocks the way! Strike her with your fist (tap or Space) just as she reaches you!"], win: ["Laṅkinī", "‘Brahmā told me that the day a vānara struck me, Laṅkā’s end would be near. Go in!’"] },
      { at: 40, toast: ["Rāvaṇa’s palace", "Hanumān searches the glittering halls and the queens’ chambers. Sītā is not here."] },
      { at: 62, grove: true, toast: ["The Aśoka grove", "A quiet garden of flowering trees glows ahead. Could she be there?"] } ],
    outro: [
      { who: "Narrator", text: "Under a śiṃśapā tree sits Sītā, pale and sad but unbroken. Hanumān sings Rāma’s story softly from the branches, then drops Rāma’s ring into her hands.", cam: [6, 4, -22], look: [0, 1.5, -30], dur: 4, place: [0, 4.5, -27] },
      { who: "Sītā", text: "‘Take my hair jewel to Rāma, so he knows you found me.’ Stage 3, Laṅkā Ablaze, is now open!", cam: [3, 3, -25], look: [0, 1.6, -30], dur: 3 } ] },
  { n: 3, name: "Laṅkā Ablaze", blurb: "Your tail is on fire! Set Rāvaṇa’s palaces alight.", mood: "battle",
    sky: { top: 0x12061a, mid: 0x7a2a22, bot: 0x2a0e12, sun: [0, .1, -1], sunCol: 0xffa050, sunSize: 300 }, fog: [0x4a1a1c, 60, 250], ground: "city", stars: true, hemi: [0xffb080, 0x301010, 1.0], sunL: [0xffa060, 1.8],
    power: "fire", goal: 80, fire: true, kit: { block: mkTower, low: null, high: n => mkArrows(n), coin: "palace" },
    intro: [
      { who: "Narrator", text: "Hanumān wrecks the Aśoka grove to test Rāvaṇa’s strength. Indrajit binds him with the Brahma weapon and drags him before the king.", cam: [8, 6, 12], look: [0, 3, -3], dur: 4 },
      { who: "Rāvaṇa", text: "‘A monkey loves his tail. Set it on fire!’ But Sītā prays to Agni, and the flames cannot hurt Hanumān.", cam: [3, 4, 7], look: [0, 2.5, -3], dur: 3.5 },
      { who: "Narrator", text: "Fly LOW through the palaces to set them alight. Dodge towers and arrows. Tap (Space) for a burst of flame.", cam: [0, 8, 12], look: [0, 3, -20], dur: 3 } ],
    beats: [
      { at: 38, boss: "indrajit", need: "low", toast: ["Indrajit", "the son of Rāvaṇa, hides in the clouds and fires serpent arrows! Fly LOW beneath them!"], win: ["Narrator", "Indrajit’s arrows miss. Hanumān races on, roof to roof."] },
      { at: 66, toast: ["Narrator", "Laṅkā glows like a second sunset. Only Sītā’s grove is spared."] } ],
    outro: [
      { who: "Narrator", text: "Hanumān dips his blazing tail in the sea, bows towards Sītā, and leaps home across the ocean.", cam: [10, 8, 14], look: [0, 4, 0], dur: 4 },
      { who: "Hanumān", text: "‘I have seen Sītā!’ The vānaras dance for joy. Stage 4, Mountain of Herbs, is now open!", cam: [4, 5, 9], look: [0, 4, 0], dur: 3 } ] },
  { n: 4, name: "Mountain of Herbs", blurb: "Bring the healing herbs from the Himālaya before sunrise.", mood: "mystic",
    sky: { top: 0x040818, mid: 0x15204a, bot: 0x0b1028, sun: [.4, .4, -1], sunCol: 0xe8eeff, sunSize: 2600 }, fog: [0x141c3c, 60, 280], ground: "snow", stars: true, hemi: [0x9fb8ff, 0x202840, .95], sunL: [0xcfdcff, 1.3],
    power: "strike", goal: 110, dawn: 115, kit: { block: mkPeak, low: mkDrift, high: n => mkStorm(n, 0x6a7090), coin: "herb" },
    intro: [
      { who: "Narrator", text: "In the great battle, Indrajit’s weapon strikes down Lakṣmaṇa. The healer Suṣeṇa says only the sañjīvanī herb from Mount Droṇagiri can save him.", cam: [8, 6, 12], look: [0, 1, -1], dur: 4 },
      { who: "Suṣeṇa", text: "‘It must be here before the sun rises, or it will be too late.’ Fly north as fast as the wind, Hanumān!", cam: [0, 7, 11], look: [0, 4, -20], dur: 3 } ],
    beats: [
      { at: 26, boss: "kalanemi", need: "strike", toast: ["Kālanemi", "a demon dressed as a holy man, tries to trick Hanumān into stopping. Strike when he comes close!"], win: ["Narrator", "Kālanemi’s disguise falls away and he flees. No time to lose!"] },
      { at: 55, lift: true, toast: ["Droṇagiri", "The herbs hide themselves! So Hanumān lifts the whole mountain and turns back south. It’s heavy: steer early!"] } ],
    outro: [
      { who: "Narrator", text: "Hanumān sets Droṇagiri down before the first ray of dawn. Suṣeṇa finds the herb, and Lakṣmaṇa opens his eyes.", cam: [10, 8, 14], look: [0, 1, -1], dur: 4 },
      { who: "Rāma", text: "‘Hanumān, you are as dear to me as my brother Bharata.’ You have finished all four stages!", cam: [4, 5, 9], look: [0, 3, 0], dur: 3.5 } ] },
];

export function runLeap(box, hooks){
  const st = stage(box, { fog: [0xf0b48e, 90, 330], bloom: .42, shadows: false, skyCol: 0xffe6c8, groundCol: 0x2a5070, hemi: 1.25, sunI: 2.2, exposure: .95 });
  const { scene, cam, sparks } = st;
  let C = STAGES[0], sky = null, ground = null, stars = null, SU = null, gTex = null;
  const H = hero({ monkey: true, skin: 0xD9782A, face: 0xF4C890, cloth: 0xB71C1C, sash: 0xFFB300, crown: true });
  const G = gada(); G.scale.setScalar(.95); G.rotation.x = Math.PI; G.position.y = .05; H.hold.L.add(G);
  const HM = mkHerbMountain(); HM.scale.setScalar(1.3); HM.position.y = .9; HM.visible = false; H.hold.R.add(HM);
  scene.add(H.root);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: puffTex(), color: 0x000000, transparent: true, opacity: .35, depthWrite: false })); scene.add(shadow);
  const world = new THREE.Group(); scene.add(world);
  const clouds = new THREE.Group(); scene.add(clouds);
  for (let i = 0; i < 18; i++){ const g = new THREE.Group(); for (let k = 0; k < 5; k++){ const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: 0xfff0e0, transparent: true, opacity: .55, depthWrite: false, fog: true })); const sc = rnd(14, 30); s.scale.set(sc, sc * .55, 1); s.position.set(rnd(-13, 13), rnd(0, 5), rnd(-4, 4)); g.add(s); }
    g.position.set(rnd(-170, 170), rnd(34, 80), rnd(-420, -40)); clouds.add(g); }
  const coinTex = (txt, a, b, c) => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 54, 6, 64, 64, 64); g.addColorStop(0, a); g.addColorStop(.6, b); g.addColorStop(1, c); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.fillStyle = "#6a1208"; x.font = "700 46px 'Tiro Devanagari Sanskrit','Noto Sans Devanagari',serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 64, 70); });
  const COIN = { rama: coinTex("राम", "#FFF4B0", "#FFC23D", "#C07A10"), lotus: coinTex("ॐ", "#F4F8FF", "#B9C8FF", "#6070C0"), herb: coinTex("✦", "#EFFFF0", "#7DFF9A", "#2E8B57") };
  const coinGeo = new THREE.CircleGeometry(.55, 28), ringGeo = new THREE.TorusGeometry(.58, .07, 8, 28);
  const COINM = {}; const mkCoin = kind => { const g = new THREE.Group(); g.add(new THREE.Mesh(coinGeo, COINM[kind] || (COINM[kind] = new THREE.MeshBasicMaterial({ map: COIN[kind], side: THREE.DoubleSide, toneMapped: false })))); g.add(new THREE.Mesh(ringGeo, gold(1.2))); return g; };
  /* Mount Mahendra */
  const mahendra = new THREE.Group();
  { const mt = ink(new THREE.ConeGeometry(11, 12, 9, 3), rockM(), .05, mahendra); mt.position.y = 4; const cp = ink(new THREE.ConeGeometry(5.5, 4.5, 9), grassM(), .04, mahendra); cp.position.y = 8.6;
    for (let i = 0; i < 7; i++){ const m = hero({ monkey: true, skin: [0x9c6b3c, 0xb07a40, 0x8a5a30][i % 3], face: 0xe8c090, crown: false, cloth: [0x2e7d32, 0x6a1b9a, 0x1565c0][i % 3], scale: .55, ol: .03 }); const a = i / 7 * Math.PI * 1.6 - .5;
      m.root.position.set(Math.cos(a) * 6.4, 6.3, Math.sin(a) * 6.4); m.root.lookAt(0, 6.3, 0); mahendra.add(m.root); m.root.userData.h = m; } }
  /* a court for the story scenes in stages 3 and 4 */
  const court = new THREE.Group(); scene.add(court); court.visible = false;
  { const fl = new THREE.Mesh(new THREE.CircleGeometry(14, 40).rotateX(-Math.PI / 2), toon(0x5a3a28)); fl.position.y = .02; court.add(fl);
    for (let i = 0; i < 10; i++){ const p = ink(new THREE.CylinderGeometry(.45, .55, 7, 10), gold(.5), .04, court); const a = i / 10 * Math.PI * 2; p.position.set(Math.cos(a) * 9, 3.5, Math.sin(a) * 9 - 3); }
    const throne = ink(new THREE.BoxGeometry(3, 3.5, 1.5), gold(.8), .05, court); throne.position.set(0, 1.75, -7);
    const R = hero({ skin: 0x6d6e8a, cloth: 0x4a148c, sash: 0xffc107, armor: 0x311b52, crown: true, moustache: true, scale: 1.6 }); R.root.position.set(0, .6, -6); court.add(R.root); court.userData.r = R;
    const L = hero({ skin: 0x4f7fb0, cloth: 0xffd54f, sash: 0xd32f2f, crown: true, scale: 1.0 }); L.root.rotation.z = Math.PI / 2; L.root.position.set(-1.2, .35, -1); court.add(L.root); court.userData.l = L; }
  function setGround(kind){
    if (ground){ scene.remove(ground); ground = null; }
    if (kind === "ocean"){ ground = ocean({ size: 460, seg: st.mobile ? 110 : 160, deep: C.sea ? C.sea.deep : 0x0a1a3a, shallow: C.sea ? C.sea.shallow : 0x1d4a7a, sky: C.sea ? C.sea.sky : 0x5a6a9a, fog: scene.fog.color.getHex(), fogNear: C.fog[1], fogFar: C.fog[2], sun: new THREE.Vector3(...C.sky.sun), amp: 1 }); SU = ground.userData.u; gTex = null; }
    else { const city = kind === "city"; gTex = canvasTex(256, 256, (x, w) => { if (city){ x.fillStyle = "#3a2a24"; x.fillRect(0, 0, w, w); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++){ x.fillStyle = (r + c) % 2 ? "#6b4a2a" : "#7a5530"; x.fillRect(c * 32 + 2, r * 32 + 2, 28, 28); x.fillStyle = "rgba(255,190,90,.18)"; x.fillRect(c * 32 + 8, r * 32 + 8, 6, 6); } }
        else { x.fillStyle = "#cfdcf0"; x.fillRect(0, 0, w, w); for (let i = 0; i < 500; i++){ x.fillStyle = `rgba(${150 + rnd(0, 60)|0},${170 + rnd(0, 50)|0},${210 + rnd(0, 40)|0},.35)`; x.beginPath(); x.ellipse(rnd(0, w), rnd(0, w), rnd(4, 18), rnd(2, 6), 0, 0, 7); x.fill(); } } });
      gTex.wrapS = gTex.wrapT = THREE.RepeatWrapping; gTex.repeat.set(40, 40); ground = new THREE.Mesh(new THREE.PlaneGeometry(460, 460).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ map: gTex, color: city ? 0xffffff : 0xdfe8ff })); SU = null; }
    ground.frustumCulled = false; scene.add(ground);
  }
  function setStage(c){
    C = c; if (sky) scene.remove(sky); sky = skyDome(scene, Object.assign({}, c.sky, { sun: new THREE.Vector3(...c.sky.sun) }));
    scene.fog.color.setHex(c.fog[0]); scene.fog.near = c.fog[1]; scene.fog.far = c.fog[2];
    const hm = c.hemi || [0xffe6c8, 0x2a5070, 1.25]; st.hemi.color.setHex(hm[0]); st.hemi.groundColor.setHex(hm[1]); st.hemi.intensity = hm[2]; const sl = c.sunL || [0xffe0b0, 2.2]; st.sun.color.setHex(sl[0]); st.sun.intensity = sl[1];
    if (stars){ scene.remove(stars); stars = null; }
    if (c.stars){ const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++){ const a = rnd(0, 6.283), y = rnd(.05, 1), r = Math.sqrt(1 - y * y); p.set([Math.cos(a) * r * 800, y * 800, Math.sin(a) * r * 800], i * 3); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.BufferAttribute(p, 3)); stars = new THREE.Points(gg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: .85 })); scene.add(stars); }
    clouds.children.forEach(g => g.children.forEach(s => s.material.color.setHex(c.stars ? 0x4a5888 : 0xfff0e0)));
    setGround(c.ground);
    while (world.children.length) world.remove(world.children[0]); world.add(mahendra); mahendra.visible = c.start === "mahendra"; mahendra.position.set(0, -1.2, 4);
    HM.visible = false; court.visible = false; H.armR.a.rotation.set(0, 0, 0);
  }
  /* --- state --- */
  const S = { mode: "menu", objs: [] };
  const U = 26;
  const add = (obj, z, data) => { obj.position.z = z; world.add(obj); const o = Object.assign({ obj, z, done: false }, data); S.objs.push(o); return o; };
  const hearts = () => "❤".repeat(Math.max(0, S.hearts)) + "<span class=k3-dim>" + "❤".repeat(Math.max(0, 4 - S.hearts)) + "</span>";
  const PW = { shrink: "Shrink", strike: "Strike", fire: "Flame" };
  const hud = () => st.hud(`<span class="k3-chip">${hearts()}</span><span class="k3-chip">${C.fire ? "🔥 " + S.burned : "🪙 " + S.score}</span><span class="k3-chip k3-prog"><b style="width:${Math.min(100, S.dist / C.goal * 100)}%"></b><em>${C.n}. ${C.name} · ${Math.floor(Math.min(S.dist, C.goal))}/${C.goal}</em></span>${C.dawn ? `<span class="k3-chip">☀ dawn in ${Math.max(0, Math.ceil(C.dawn - S.clock))}s</span>` : ""}<span class="k3-chip ${S.pwCd > 0 ? "k3-dim" : ""}">${PW[C.power]}${S.pwCd > 0 ? " " + Math.ceil(S.pwCd) : " ready"}</span>`);
  function coinRow(l, h, z, n){ const kind = C.kit.coin; if (kind === "palace"){ const o = add(mkPalace(), z, { t: "palace", lanes: [l] }); o.obj.position.x = LANES[l]; return; }
    for (let i = 0; i < (n || 5); i++){ const c = add(mkCoin(kind), z - i * 3.2, { t: "coin", lanes: [l], h }); c.obj.position.set(LANES[l], HTS[h] + .3, z - i * 3.2); } }
  function pattern(){
    const z = -175, r = Math.random(), d = S.dist / C.goal * 100, K = C.kit;
    if (r < .3){ const ls = [Math.floor(Math.random() * 3)]; if (d > 30 && Math.random() < .45) ls.push((ls[0] + 1 + Math.floor(Math.random() * 2)) % 3);
      ls.forEach(l => { const o = add(K.block(), z, { t: "block", lanes: [l] }); o.obj.position.x = LANES[l]; });
      const free = [0, 1, 2].filter(k => !ls.includes(k)); coinRow(free[Math.floor(Math.random() * free.length)], Math.random() < .5 ? 0 : 1, z - 6); }
    else if (r < .55 && K.low){ const n = d > 20 ? 3 : 2, s0 = n === 3 ? 0 : Math.floor(Math.random() * 2); const lanes = [...Array(n)].map((_, i) => s0 + i); const o = add(K.low(n), z, { t: "low", lanes }); o.obj.position.x = (LANES[lanes[0]] + LANES[lanes[n - 1]]) / 2; coinRow(lanes[Math.floor(n / 2)], 1, z); }
    else if (r < .78){ const n = d > 15 ? 3 : 2, s0 = n === 3 ? 0 : Math.floor(Math.random() * 2); const lanes = [...Array(n)].map((_, i) => s0 + i); const o = add(K.high(n), z, { t: "high", lanes }); o.obj.position.set((LANES[lanes[0]] + LANES[lanes[n - 1]]) / 2, HTS[1] + .3, z); coinRow(lanes[0], 0, z - 4); }
    else { const l = Math.floor(Math.random() * 3); coinRow(l, Math.random() < .5 ? 0 : 1, z, 8); if (K.coin === "palace") coinRow((l + 1) % 3, 0, z - 14); }
  }
  st.onInput(ev => { if (S.mode !== "play") return; const d = ev.d || (ev.type === "tap" ? "A" : null);
    const go = f => S.heavy ? setTimeout(f, 300) : f();
    if (d === "L") go(() => { if (S.lane > 0){ S.lane--; S.roll = .5; sfx("whoosh"); } });
    else if (d === "R") go(() => { if (S.lane < 2){ S.lane++; S.roll = -.5; sfx("whoosh"); } });
    else if (d === "U"){ if (S.ht === 0){ S.ht = 1; sfx("whoosh"); } } else if (d === "D"){ if (S.ht === 1){ S.ht = 0; sfx("whoosh"); } }
    else if (d === "A" && S.pwCd <= 0) power(); });
  function power(){ const p = C.power;
    if (p === "shrink"){ S.pw = 2.6; S.pwCd = 6; sfx("shrink"); st.prompt("Hanumān becomes tiny!", "gold", 900); sparks.emit(H.root.position, 0xfff3a0, 40, 5, .8, 1.2, 0); return; }
    S.pw = .8; S.pwCd = p === "fire" ? 2.2 : 2.6; sfx(p === "fire" ? "fire" : "boom"); const col = p === "fire" ? 0xff8a30 : 0xffe08a; sparks.emit(H.root.position.clone().add(new THREE.Vector3(0, 0, -2)), col, 60, 10, .8, 1.6, 0, new THREE.Vector3(0, 0, -14));
    const o = S.objs.find(o => !o.done && (o.t === "block" || o.t === "low" || o.t === "high") && o.lanes.includes(S.lane) && o.z > -26 && o.z < 0 && (o.t !== "low" || S.ht === 0) && (o.t !== "high" || S.ht === 1));
    if (o){ o.done = true; o.obj.visible = false; S.score += 30; sparks.emit(new THREE.Vector3(LANES[S.lane], HTS[S.ht], o.z), col, 70, 9, 1, 1.5, -5); st.prompt(p === "fire" ? "Burnt to ash! +30" : "Smashed! +30", "gold", 700); }
    if (C.fire){ const pal = S.objs.find(o => o.t === "palace" && !o.done && o.z > -30 && o.z < 0 && Math.abs(LANES[o.lanes[0]] - LANES[S.lane]) < 4); if (pal) burn(pal); } }
  function burn(o){ o.done = true; S.burned++; S.score += 50; sfx("fire"); o.obj.userData.fire = 1; o.obj.traverse(x => { if (x.isMesh && x.material.type === "MeshToonMaterial"){ x.material = x.material.clone(); x.material.color.lerp(new THREE.Color(0x3a1a10), .6); x.material.emissive = new THREE.Color(0x5a1800); } }); st.prompt(`Palace ablaze! 🔥 ${S.burned}`, "gold", 700); }
  const toast = (who, text, ms) => st.prompt(`<small>${who}</small>${text}`, "story", ms || 4200);
  const hit = why => { if (S.inv > 0 || S.mode !== "play") return; S.hearts--; S.inv = 1.6; st.shake = .8; sfx("hit"); sparks.emit(H.root.position, 0xbfe9ff, 50, 8, 1, 1.3, -9); st.prompt(why, "bad", 1100); if (S.hearts <= 0) end(false); };
  const BOSS = { surasa: () => mkSurasa(), simhika: () => mkDemon({ skin: 0x2a1838 }), lankini: () => mkDemon({ skin: 0x3a5a3a, eye: 0xffd040, crown: true, top: 1 }), indrajit: () => mkStorm(3, 0x3a2040), kalanemi: () => mkDemon({ skin: 0x8a6a4a, eye: 0xffa040, beard: true, horn: 0x5a3a20, top: 1 }) };
  function runBeat(b){
    if (b.toast) toast(b.toast[0], b.toast[1], b.boss ? 5200 : 4200);
    if (b.deco === "mainaka"){ const m = add(mkMainaka(), -240, { t: "deco", rise: true }); m.obj.position.set(-34, -30, -240); }
    if (b.gift){ const g = add(new THREE.Group(), -205, { t: "gift", lanes: [0], h: 1 }); g.obj.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.9, 2), gold(2))); g.obj.position.set(LANES[0], HTS[1] + .3, -205); }
    if (b.lanka){ const l = add(mkLanka(), -420, { t: "far" }); l.obj.position.set(0, -2, -420); S.far = l; }
    if (b.grove){ const g = add(mkGrove(), -260, { t: "far" }); g.obj.position.set(0, 0, -260); S.far = g; S.grove = g; }
    if (b.boss){ S.boss = true; const o = add(BOSS[b.boss](), -200, { t: "boss", need: b.need, win: b.win, name: b.boss }); o.obj.position.set(0, -14, -200); if (b.boss === "surasa") o.obj.position.y = -2; if (b.boss === "indrajit"){ o.obj.position.y = HTS[1] + .6; o.obj.scale.setScalar(1.4); } }
    if (b.lift){ S.heavy = true; HM.visible = true; sfx("power"); st.shake = .6; setGround("ocean"); }
  }
  st.loop((dt, t) => {
    if (SU) SU.uT.value = t; const sp = S.mode === "play" ? S.speed : 0;
    if (SU) SU.uOff.value.y -= sp * dt; else if (gTex) gTex.offset.y += sp * dt / 11.5;
    if (ground) ground.position.x = cam.position.x;
    clouds.children.forEach(c => { c.position.z += sp * dt * .08; if (c.position.z > 40) c.position.z -= 420; });
    if (mahendra.visible) mahendra.children.forEach(m => { if (m.userData.h) m.userData.h.pose(S.mode === "play" ? "run" : "idle", t * 1.3 + m.position.x); });
    if (court.visible) court.userData.r.pose("idle", t);
    if (S.mode === "play"){
      S.clock += dt; S.speed = Math.min(40, S.speed + dt * .14); S.dist += S.speed * dt / U; S.inv = Math.max(0, S.inv - dt); S.pw = Math.max(0, S.pw - dt); S.pwCd = Math.max(0, S.pwCd - dt);
      S.spawn -= dt; if (S.spawn <= 0 && S.dist < C.goal - 6 && !S.boss){ pattern(); S.spawn = Math.max(.75, 1.35 - S.dist / 200); }
      C.beats.forEach((b, i) => { if (S.dist > b.at && !S.fired[i]){ S.fired[i] = true; runBeat(b); } });
      if (C.dawn){ const k = Math.min(1, S.clock / C.dawn), e = k * k; sky.material.uniforms.mid.value.setHex(0x15204a).lerp(new THREE.Color(0xff9a6a), e); sky.material.uniforms.bot.value.setHex(0x0b1028).lerp(new THREE.Color(0xffb88a), e); scene.fog.color.setHex(0x141c3c).lerp(new THREE.Color(0xd08a70), e);
        if (S.clock >= C.dawn) end(false, "The sun has risen. Hanumān must be faster!"); }
      if (S.dist >= C.goal) end(true);
      for (const o of S.objs){ const mv = o.t === "far" ? sp * dt * .26 : (o.t === "deco" ? sp * dt * .4 : sp * dt); o.z += mv; o.obj.position.z = o.z;
        if (o.t === "coin" || o.t === "gift") o.obj.rotation.y += dt * 3;
        if (o.obj.userData.bob) o.obj.userData.bob.position.y = 3.5 + Math.sin(t * 5) * .15;
        if (o.obj.userData.flash) o.obj.userData.flash.visible = Math.sin(t * 23 + o.z) > .6;
        if (o.obj.userData.spin) o.obj.position.y = HTS[1] + .3 + Math.sin(t * 6 + o.z) * .2;
        if (o.obj.userData.fire && Math.random() < dt * 25) sparks.emit(o.obj.position.clone().add(new THREE.Vector3(rnd(-1.4, 1.4), rnd(2, 4.5), rnd(-1.4, 1.4))), Math.random() < .5 ? 0xff6a20 : 0xffc040, 2, 2, 1.2, 1.6, 3);
        if (o.rise) o.obj.position.y = Math.min(-2, o.obj.position.y + dt * 6);
        if (o.t === "boss" && o.obj.userData.anim) o.obj.userData.anim(o, t);
        if (!o.done && o.z > -1.2 && o.z < 1.6){
          const inLane = o.lanes && o.lanes.includes(S.lane), small = C.power === "shrink" && S.pw > 0;
          if (o.t === "coin" && inLane && o.h === S.ht){ o.done = true; o.obj.visible = false; S.score += 10; sfx("coin"); sparks.emit(o.obj.position, 0xffd54a, 12, 4, .6, 1, 0); }
          if (o.t === "gift" && inLane && o.h === S.ht){ o.done = true; o.obj.visible = false; S.hearts = Math.min(4, S.hearts + 1); S.score += 200; sfx("power"); st.prompt("Maināka’s gift: +1 heart", "gold", 1500); sparks.emit(o.obj.position, 0xffe070, 80, 8, 1.2, 1.6, -2); }
          if (o.t === "palace" && inLane && S.ht === 0) burn(o);
          if (o.t === "block" && inLane && !small){ o.done = true; hit("Crash! Steer round it"); }
          if (o.t === "low" && inLane && S.ht === 0 && !small){ o.done = true; hit("Ouch! Fly high over those"); }
          if (o.t === "high" && inLane && S.ht === 1 && !small){ o.done = true; hit("Ouch! Fly low under those"); }
        }
        if (o.t === "boss" && !o.done && o.z > -2.5){ o.done = true; S.boss = false;
          const ok = o.need === "shrink" ? S.pw > 0 && C.power === "shrink" : o.need === "high" ? S.ht === 1 : o.need === "low" ? S.ht === 0 : S.pw > 0;
          if (ok){ S.score += 300; sfx(o.need === "shrink" ? "power" : "boom"); st.shake = .5; sparks.emit(new THREE.Vector3(LANES[S.lane], 4, -3), 0xffb04a, 110, 12, 1.2, 1.8, -6); if (o.name !== "surasa") o.obj.visible = false; if (o.win) setTimeout(() => toast(o.win[0], o.win[1], 4000), 900); st.prompt("Well done! +300", "gold", 1300); }
          else hit(o.need === "shrink" ? "Surasā’s jaws! Shrink next time" : o.need === "high" ? "Caught! Fly high next time" : o.need === "low" ? "Serpent arrows! Fly low next time" : "Strike just as it reaches you!"); }
      }
      for (let i = S.objs.length - 1; i >= 0; i--){ const o = S.objs[i]; if (o.z > 30 && o.t !== "far"){ world.remove(o.obj); S.objs.splice(i, 1); } }
      if (S.far) S.far.obj.position.z = Math.min(-110, S.far.obj.position.z);
      if (mahendra.visible){ mahendra.position.z += sp * dt; if (mahendra.position.z > 80) mahendra.visible = false; }
      const tx = LANES[S.lane], ty = HTS[S.ht]; S.x += (tx - S.x) * Math.min(1, dt * (S.heavy ? 5 : 11)); S.y += (ty - S.y) * Math.min(1, dt * (S.heavy ? 4.5 : 8)); S.roll *= Math.exp(-dt * 5);
      H.root.position.set(S.x, S.y + Math.sin(t * 2.4) * .18, 0); H.pose("fly", t * 6); H.body.rotation.z = S.roll;
      if (S.heavy){ H.armR.a.rotation.set(-3.0, 0, -.1); H.armR.j.rotation.set(0, 0, 0); }
      else if (C.power !== "shrink" && S.pw > .3) H.armR.a.rotation.set(-2.6, 0, .3);
      const sc = C.power === "shrink" && S.pw > 0 ? .32 : 1; H.root.scale.setScalar(H.root.scale.x + (sc - H.root.scale.x) * Math.min(1, dt * 10));
      H.root.visible = S.inv <= 0 || Math.sin(t * 40) > 0;
      if (C.fire && H.tail){ const tip = H.tail[H.tail.length - 1].getWorldPosition(new THREE.Vector3()); sparks.emit(tip, Math.random() < .5 ? 0xff7a20 : 0xffd040, 2, 1.5, .5, 1.1, 4, new THREE.Vector3(0, 0, 10)); }
      shadow.position.set(S.x, C.ground === "ocean" || S.heavy ? .4 : .05, 0); shadow.scale.setScalar(1.4 - S.y * .09); shadow.material.opacity = .35 - S.y * .025;
      if (Math.random() < dt * 30) sparks.emit(new THREE.Vector3(S.x + rnd(-4, 4), S.y + rnd(-1.5, 3.5), -6), 0xffffff, 1, .1, .5, .35, 0, new THREE.Vector3(0, 0, 60));
      cam.position.x += (S.x * .7 + 1.8 - cam.position.x) * Math.min(1, dt * 4); cam.position.y += (S.y + 1.5 - cam.position.y) * Math.min(1, dt * 4); cam.position.z = 6.4;
      st.look.set(S.x * .6, S.y + .6, -10); cam.lookAt(st.look); cam.fov = 55 + (S.speed - 24) * .45; cam.updateProjectionMatrix();
      if (Math.floor(t * 4) !== S.hb){ S.hb = Math.floor(t * 4); hud(); }
    } else if (S.mode !== "menu"){
      H.pose(S.grow ? "ready" : "idle", t * 2); if (S.grove) S.grove.obj.userData.sita.pose("idle", t);
      if (C.fire && court.visible){ const tip = H.tail[H.tail.length - 1].getWorldPosition(new THREE.Vector3()); sparks.emit(tip, Math.random() < .5 ? 0xff7a20 : 0xffd040, 2, 1.2, .6, 1, 3); }
    }
  });
  function menu(){
    S.mode = "menu"; st.music(null); st.hud(""); setStage(STAGES[0]); H.root.position.set(0, 9.5, 4); H.root.rotation.y = Math.PI * .85; H.root.scale.setScalar(1); H.root.visible = true; cam.position.set(18, 16, 30); st.look.set(0, 8, 4); cam.lookAt(st.look);
    const u = unlocked();
    st.overlay(`<div class="k3-title"><p class="k3-dev" lang="hi">हनुमान की उड़ान</p><h2>Hanumān’s Leap</h2><p>Four stages from the Rāmāyaṇa. Finish each one to open the next.</p>
      <div class="k3-stages">${STAGES.map(s => `<button type="button" class="k3-stage" data-st="${s.n}" ${s.n > u ? "disabled" : ""}><b>${s.n}</b><span><strong>${s.name}</strong><small>${s.n > u ? "🔒 Finish stage " + (s.n - 1) + " to open" : s.blurb}</small></span></button>`).join("")}</div>
      <p class="k3-keys">${st.mobile ? "Swipe ← → to change lane, ↑ ↓ to fly high or low, tap for your power." : "← → change lane · ↑ ↓ fly high or low · Space for your power"}</p></div>`, e => { const b = e.target.closest("[data-st]"); if (b && !b.disabled) begin(+b.dataset.st); });
  }
  async function begin(n){
    const c = STAGES[n - 1]; st.overlay(null); setStage(c); sfx("page");
    S.objs.forEach(o => world.remove(o.obj));
    Object.assign(S, { mode: "intro", objs: [], lane: 1, ht: 0, x: 0, y: HTS[0], speed: 24, dist: 0, score: 0, hearts: 3, inv: 0, pw: 0, pwCd: 0, spawn: 1.5, fired: {}, roll: 0, ended: false, burned: 0, heavy: false, clock: 0, boss: false, far: null, grove: null, grow: false });
    H.root.scale.setScalar(1); H.root.visible = true; st.music(c.mood);
    if (c.start === "mahendra"){ H.root.position.set(0, 9.5, 4); H.root.rotation.y = Math.PI * .85; }
    else if (c.n >= 3){ court.visible = true; court.userData.r.root.visible = c.n === 3; court.userData.l.root.visible = c.n === 4; H.root.position.set(c.n === 3 ? 0 : 1.2, 0, 0); H.root.rotation.y = Math.PI; }
    else { H.root.position.set(0, 3, 0); H.root.rotation.y = Math.PI; }
    cam.position.set(...c.intro[0].cam); st.look.set(...c.intro[0].look); cam.lookAt(st.look);
    await st.story(c.intro.map(s => Object.assign({}, s, { on: s.grow ? () => { S.grow = true; let k = 0; const iv = setInterval(() => { k += .04; H.root.scale.setScalar(1 + Math.min(1, k) * 1.6); if (k >= 1) clearInterval(iv); }, 30); sfx("power"); } : null })));
    if (!st.alive || S.mode !== "intro") return;
    court.visible = false; H.root.scale.setScalar(1); H.root.rotation.y = Math.PI; sfx("whoosh"); sparks.emit(H.root.position.clone(), 0xfff0b0, 50, 8, 1, 1.4, -3);
    S.x = 0; S.y = HTS[0]; S.mode = "play"; hud(); st.prompt(st.mobile ? "Swipe to steer · tap for " + PW[c.power] : "← → ↑ ↓ to steer · Space for " + PW[c.power], "", 2600);
  }
  async function end(won, why){
    if (S.ended) return; S.ended = true; const dist = Math.floor(Math.min(S.dist, C.goal)); const score = S.score + dist * 10 + (won ? 1000 + S.hearts * 250 : 0);
    S.mode = won ? "won" : "over"; S.grow = false;
    if (won){ sfx("win"); if (C.n < 4) unlock(C.n + 1); S.objs.forEach(o => { if (o.t !== "far") o.obj.visible = false; });
      if (C.n === 1 && S.far) S.far.obj.position.set(0, -2, -90);
      if (C.n === 2 && S.grove) S.grove.obj.position.set(0, 0, 0);
      if (C.n >= 3){ court.visible = true; court.userData.r.root.visible = false; court.userData.l.root.visible = C.n === 4; HM.visible = false; H.root.position.set(1.5, 0, 0); H.root.rotation.y = Math.PI; }
      await st.story(C.outro.map(s => Object.assign({}, s, { on: s.place ? () => { H.root.position.set(...s.place); H.root.rotation.y = Math.PI; H.root.scale.setScalar(C.n === 2 ? .6 : 1); } : null })));
    } else if (why) st.prompt(why, "bad", 2400);
    st.music(null); if (!st.alive) return;
    const best = hooks.done(score), next = won && C.n < 4 ? C.n + 1 : 0;
    st.overlay(`<div class="k3-title k3-res"><p class="k3-dev">Stage ${C.n}: ${C.name}</p><h2>${won ? (C.n === 4 ? "Jai Hanumān!" : "Stage complete!") : "Hanumān never gives up"}</h2><p class="k3-big">${score}</p><p>${C.fire ? S.burned + " palaces set alight · " : ""}${dist} of ${C.goal} yojanas${won ? " · bonus for every heart" : ""}</p><p>Best: <strong>${best}</strong></p>
      ${next ? `<button type="button" class="k3-go" data-nx="${next}">▶ Stage ${next}: ${STAGES[next - 1].name}</button><br>` : ""}<button type="button" class="k3-go k3-alt" data-nx="${C.n}">↻ ${won ? "Play again" : "Try again"}</button> <button type="button" class="k3-go k3-alt" data-nx="menu">All stages</button><p><a class="k3-link" href="${hooks.story}">Read the story</a></p></div>`,
      e => { const b = e.target.closest("[data-nx]"); if (!b) return; if (b.dataset.nx === "menu") menu(); else begin(+b.dataset.nx); });
  }
  menu();
  return st;
}
