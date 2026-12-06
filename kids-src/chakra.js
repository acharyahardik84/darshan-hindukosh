import { THREE, stage, hero, sword, shield, ink, toon, gold, skyDome, puffTex, label, sfx, canvasTex } from "./core.js";

const RINGS = [
  ["Jayadratha", "king of the Sindhus, who holds the gate shut", 0x6a1b9a],
  ["Śalya", "king of Madra", 0x00796b],
  ["Kṛpa", "the teacher of the princes", 0x455a64],
  ["Aśvatthāmā", "Droṇa’s fearless son", 0x283593],
  ["Karṇa", "the great archer", 0xbf360c],
  ["Duryodhana", "eldest of the Kauravas", 0x2e7d32],
  ["Droṇa", "the master who built the Cakravyūha", 0x6d4c41],
];
const RAD = RINGS.map((_, k) => 30 - k * 3.8);
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export function runChakra(box, hooks){
  const st = stage(box, { fog: [0xc06a48, 45, 150], bloom: .65, skyCol: 0xffd0a8, groundCol: 0x5a3020, hemi: 1.0, sunI: 2.6, sunCol: 0xffc290, exposure: 1.05 });
  const { scene, cam, sparks } = st;
  const sunDir = new THREE.Vector3(.7, .14, -.6).normalize();
  skyDome(scene, { top: 0x2b2150, mid: 0xe0703f, bot: 0x7a3d28, sun: sunDir, sunCol: 0xffb070, sunSize: 400 });
  st.sun.position.copy(sunDir).multiplyScalar(60); st.sun.target.position.set(0, 0, 0);
  /* the plain of Kurukṣetra */
  const dirt = canvasTex(256, 256, (x, w) => { x.fillStyle = "#a27c55"; x.fillRect(0, 0, w, w); for (let i = 0; i < 1400; i++){ x.fillStyle = `rgba(${90 + Math.random() * 60},${60 + Math.random() * 40},${30 + Math.random() * 30},${Math.random() * .35})`; x.fillRect(Math.random() * w, Math.random() * w, 2 + Math.random() * 6, 2 + Math.random() * 3); } });
  dirt.wrapS = dirt.wrapT = THREE.RepeatWrapping; dirt.repeat.set(30, 30);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(260, 64).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ map: dirt, color: 0xffffff })); ground.receiveShadow = true; scene.add(ground);
  /* the spiral painted in the dust and the golden heart */
  const heart = new THREE.Group(); scene.add(heart);
  const plat = ink(new THREE.CylinderGeometry(4.2, 4.6, .5, 32), toon(0x8d6e63), .04, heart); plat.position.y = .25;
  for (let i = 0; i < 8; i++){ const p = ink(new THREE.SphereGeometry(1.6, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), gold(.6), .03, heart); p.scale.set(.5, 1.1, 1.3); p.position.set(Math.cos(i * .785) * 2.6, .5, Math.sin(i * .785) * 2.6); p.rotation.y = -i * .785 + Math.PI / 2; p.rotation.z = .5; }
  const heartGlow = new THREE.Mesh(new THREE.CircleGeometry(4, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false })); heartGlow.position.y = .52; heart.add(heartGlow);
  /* banners all round, the distant armies */
  for (let i = 0; i < 40; i++){ const a = i / 40 * Math.PI * 2, R = 48 + (i % 3) * 6; const pole = ink(new THREE.CylinderGeometry(.08, .08, 7, 6), toon(0x4e342e), .02); pole.position.set(Math.cos(a) * R, 3.5, Math.sin(a) * R); scene.add(pole);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.2), toon(i % 2 ? 0xc62828 : 0xf9a825, { side: THREE.DoubleSide })); fl.position.set(pole.position.x, 6.3, pole.position.z); fl.rotation.y = -a; scene.add(fl); }
  /* the seven spinning rings */
  const rings = [], tmp = new THREE.Object3D(), M = new THREE.Matrix4(), P = new THREE.Matrix4();
  const parts = [
    { g: new THREE.CapsuleGeometry(.3, .62, 4, 10), m: c => toon(c), t: [0, 1.05, 0], s: [1.1, 1, .8], ol: .03 },
    { g: new THREE.SphereGeometry(.24, 12, 10), m: () => toon(0xc08a60), t: [0, 1.78, 0], ol: .025 },
    { g: new THREE.SphereGeometry(.27, 12, 8, 0, Math.PI * 2, 0, 1.5), m: () => toon(0xb08030, { emissive: 0x3a2000 }), t: [0, 1.84, 0], ol: .025 },
    { g: new THREE.CylinderGeometry(.46, .46, .07, 18).rotateX(Math.PI / 2), m: c => toon(new THREE.Color(c).offsetHSL(0, 0, .12).getHex()), t: [0, 1.15, .4], ol: .03 },
    { g: new THREE.TorusGeometry(.45, .045, 6, 22), m: () => gold(.4), t: [0, 1.15, .44] },
    { g: new THREE.CylinderGeometry(.03, .03, 3.2, 5), m: () => toon(0x5d4037), t: [.42, 1.6, .15], r: [.08, 0, -.05] },
    { g: new THREE.ConeGeometry(.08, .35, 6), m: () => toon(0xdde3ea, { emissive: 0x303840 }), t: [.5, 3.3, .28], r: [.08, 0, -.05] },
    { g: new THREE.CapsuleGeometry(.11, .5, 3, 6), m: () => toon(0x3e2723), t: [.15, .4, 0], ol: .025 },
    { g: new THREE.CapsuleGeometry(.11, .5, 3, 6), m: () => toon(0x3e2723), t: [-.15, .4, 0], ol: .025 },
  ];
  RINGS.forEach(([name, who, col], k) => {
    const R = RAD[k], grp = new THREE.Group(); scene.add(grp); const gap = 3.6 / R, slots = [];
    const n = Math.floor(Math.PI * 2 * R / 1.12); for (let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; const d = Math.abs(angDiff(a, 0)); if (d < gap / 2 + .05) continue; slots.push(a); }
    parts.forEach(p => { const mat = p.m(col); const im = new THREE.InstancedMesh(p.g, mat, slots.length); im.castShadow = true; const om = p.ol ? new THREE.InstancedMesh(p.g, (() => { const x = new THREE.MeshBasicMaterial({ color: 0x1a0c06, side: THREE.BackSide }); x.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed += normalize(normal) * " + p.ol.toFixed(3) + ";"); }; return x; })(), slots.length) : null;
      slots.forEach((a, i) => { const bob = (i % 3) * .04; tmp.position.set(R * Math.cos(a), bob, R * Math.sin(a)); tmp.rotation.set(0, Math.PI / 2 - a, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); M.copy(tmp.matrix);
        tmp.position.set(...p.t); tmp.rotation.set(...(p.r || [0, 0, 0])); tmp.scale.set(...(p.s || [1, 1, 1])); tmp.updateMatrix(); P.multiplyMatrices(M, tmp.matrix); im.setMatrixAt(i, P); if (om) om.setMatrixAt(i, P); });
      grp.add(im); if (om) grp.add(om); });
    /* the gate: two banners with torches and a glowing gap */
    [-1, 1].forEach(s => { const a = s * (gap / 2 + .06); const pole = ink(new THREE.CylinderGeometry(.1, .12, 6.5, 8), toon(0x3e2723), .025, grp); pole.position.set(R * Math.cos(a), 3.25, R * Math.sin(a));
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1), toon(col, { side: THREE.DoubleSide, emissive: new THREE.Color(col).multiplyScalar(.25) })); fl.position.set(pole.position.x, 5.8, pole.position.z); fl.rotation.y = Math.PI / 2 - a; grp.add(fl); fl.userData.flag = true;
      const fire = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffa030, toneMapped: false })); fire.position.set(pole.position.x, 6.75, pole.position.z); fire.userData.fire = true; grp.add(fire); });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false })); glow.position.set(R, .05, 0); glow.rotation.y = 0; grp.add(glow);
    /* the commander who guards this ring */
    const cmd = hero({ skin: 0xb98160, cloth: col, armor: new THREE.Color(col).multiplyScalar(.55).getHex(), sash: 0xffc107, crown: true, moustache: true, scale: 1.25 });
    const ca = gap / 2 + .32; cmd.root.position.set((R - .2) * Math.cos(ca), 0, (R - .2) * Math.sin(ca)); cmd.root.rotation.y = Math.PI / 2 - ca; grp.add(cmd.root);
    const sw = sword(); sw.rotation.x = -.4; cmd.hold.R.add(sw); const lb = label(name, "#FFE08A", 3.4); lb.position.set(cmd.root.position.x, 3.6, cmd.root.position.z); grp.add(lb);
    rings.push({ grp, R, gap, w: (k % 2 ? -1 : 1) * (.22 + k * .075), name, who, col, cmd });
  });
  /* Abhimanyu */
  const A = hero({ skin: 0xc68a5e, cloth: 0xf2b33d, sash: 0x1565c0, armor: 0x8d5a2b, crown: true });
  const SW = sword(); SW.rotation.set(-1.2, 0, 0); SW.position.y = -.05; A.hold.R.add(SW);
  const SH = shield(0x1565c0); SH.scale.setScalar(.95); SH.position.set(.08, -.2, .18); SH.rotation.y = Math.PI / 2 - .2; A.armL.j.add(SH);
  const WHEEL = new THREE.Group(); { const t = ink(new THREE.TorusGeometry(.75, .09, 8, 30), toon(0x7a4a1e), .02, WHEEL); for (let i = 0; i < 8; i++){ const sp = ink(new THREE.CylinderGeometry(.035, .035, 1.5, 5), toon(0x8d5a2b), .015, WHEEL); sp.rotation.z = i * Math.PI / 8; } const hub = ink(new THREE.CylinderGeometry(.16, .16, .2, 12), gold(.6), .02, WHEEL); hub.rotation.x = Math.PI / 2; }
  WHEEL.visible = false; WHEEL.position.set(.1, -.25, .2); WHEEL.rotation.y = Math.PI / 2 - .2; A.armL.j.add(WHEEL);
  scene.add(A.root);
  const blockFx = new THREE.Mesh(new THREE.SphereGeometry(1.3, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7fd4ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(blockFx);
  /* arrows */
  const arrows = [], arrowGeo = new THREE.CylinderGeometry(.035, .035, 1.4, 5).rotateX(Math.PI / 2), tipGeo = new THREE.ConeGeometry(.09, .3, 6).rotateX(Math.PI / 2), ringGeo = new THREE.RingGeometry(.75, 1.0, 28).rotateX(-Math.PI / 2);
  const shoot = (from, to, T) => { const g = new THREE.Group(); const sh = new THREE.Mesh(arrowGeo, toon(0x6d4c41)); g.add(sh); const tp = new THREE.Mesh(tipGeo, new THREE.MeshBasicMaterial({ color: 0xff7a2a, toneMapped: false })); tp.position.z = .8; g.add(tp); scene.add(g);
    const mk = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: .8, depthWrite: false, toneMapped: false })); mk.position.set(to.x, .06, to.z); scene.add(mk);
    arrows.push({ g, mk, from: from.clone(), to: to.clone(), t: 0, T, prev: from.clone() }); };
  /* state */
  const S = { mode: "intro", k: 0, a: Math.PI * .5, r: RAD[0] + 2.4, hp: 5, score: 0, dash: null, cd: 0, block: 0, bcd: 0, vol: 2.2, fin: 0, ended: false, moving: 0, hb: -1, blocked: 0 };
  const pos = () => new THREE.Vector3(Math.cos(S.a) * S.r, 0, Math.sin(S.a) * S.r);
  const gapA = k => -rings[k].grp.rotation.y;
  const hud = () => { const k = Math.min(S.k, 6); const ring = S.mode === "final" ? `<span class="k3-chip">Last stand ${Math.ceil(S.fin)}s</span>` : `<span class="k3-chip">Ring ${S.k + 1} of 7 · ${RINGS[k][0]}</span>`;
    st.hud(`<span class="k3-chip">${"🛡".repeat(Math.max(0, S.hp))}<span class=k3-dim>${"🛡".repeat(Math.max(0, 5 - S.hp))}</span></span><span class="k3-chip">⚔ ${S.score}</span>${ring}`); };
  const pad = () => st.pad(st.mobile ? `<button type="button" data-hold="L" aria-label="Run left">◀</button><button type="button" data-hold="R" aria-label="Run right">▶</button><span class="sp"></span><button type="button" data-hold="D" class="alt" aria-label="Shield">🛡</button><button type="button" data-hold="U" class="big" aria-label="Charge">⚔</button>` : "");
  const toast = (who, text, ms) => st.prompt(`<small>${who}</small>${text}`, "story", ms || 3600);
  const hurt = msg => { S.hp--; st.shake = 1; sfx("hit"); sparks.emit(A.root.position.clone().setY(1.3), 0xff5030, 40, 7, .7, 1.2, -8); st.prompt(msg, "bad", 1100); if (S.hp <= 0) end(false); };
  const charge = () => {
    if (S.mode !== "play" || S.dash || S.cd > 0) return;
    const ring = rings[S.k], d = angDiff(S.a, gapA(S.k)), ok = Math.abs(d) < ring.gap / 2 - .5 / ring.R;
    const target = S.k < 6 ? RAD[S.k + 1] + 2.4 : 2.6;
    if (ok){ S.dash = { r0: S.r, r1: target, t: 0, T: .55 + (S.r - target) * .02, ring: S.k }; sfx("whoosh"); sfx("clash"); }
    else { S.dash = { r0: S.r, r1: S.r - 1.4, t: 0, T: .32, bounce: true }; S.cd = .7; }
  };
  const block = () => { if (S.bcd > 0 || (S.mode !== "play" && S.mode !== "final")) return; S.block = .75; S.bcd = 1.1; sfx("tick"); };
  st.onInput(ev => { if (S.mode !== "play" && S.mode !== "final") return; const d = ev.d || (ev.type === "tap" ? "A" : null);
    if (d === "U" || d === "A"){ if (S.mode === "final" || (ev.type === "tap" && st.mobile)) block(); else charge(); }
    if (ev.type === "swipe" && d === "U") charge();
    if (d === "D") block(); });
  /* frame */
  st.loop((dt, t) => {
    rings.forEach((g, k) => { if (S.mode !== "intro" || true) g.grp.rotation.y += g.w * dt * (S.mode === "end" ? .3 : 1); g.cmd.pose("ready", t * 2 + k); g.grp.children.forEach(c => { if (c.userData.fire){ c.scale.setScalar(.9 + Math.sin(t * 20 + c.id) * .15); if (Math.random() < dt * 4) sparks.emit(c.getWorldPosition(new THREE.Vector3()), 0xffa040, 1, .6, .7, .7, 2.5); } }); });
    heartGlow.material.opacity = .3 + Math.sin(t * 2) * .12;
    const active = S.mode === "play" || S.mode === "final";
    if (active){
      S.cd = Math.max(0, S.cd - dt); S.bcd = Math.max(0, S.bcd - dt); S.block = Math.max(0, S.block - dt);
      if (st.held.D) block();
      const dir = (st.held.L ? 1 : 0) - (st.held.R ? 1 : 0); S.moving += ((dir ? 1 : 0) - S.moving) * Math.min(1, dt * 10);
      if (!S.dash) S.a += dir * (S.mode === "final" ? 2.4 : 8.5 / S.r) * dt;
      if (S.dash){ const D = S.dash; D.t += dt; const k = Math.min(1, D.t / D.T);
        if (D.bounce){ S.r = D.r0 + (D.r1 - D.r0) * Math.sin(k * Math.PI); if (k > .5 && !D.hit){ D.hit = true; hurt("Blocked by shields! Wait for the gap"); sfx("clash"); } }
        else { S.r = D.r0 + (D.r1 - D.r0) * (1 - Math.pow(1 - k, 2)); const ring = rings[D.ring]; if (Math.abs(S.r - ring.R) < 1.6) S.a += -ring.w * dt;
          if (Math.random() < .6) sparks.emit(A.root.position.clone().setY(1), 0xffd070, 3, 3, .5, .8, 0); }
        if (k >= 1){ const done = !D.bounce; S.dash = null; if (done) passed(D.ring); } }
      /* arrows from the next ring in */
      S.vol -= dt; if (S.vol <= 0 && !S.dash){ const n = S.mode === "final" ? 3 : 1 + Math.floor(S.k / 2); const src = S.mode === "final" ? 9 : (S.k < 6 ? RAD[S.k + 1] : 3);
        for (let i = 0; i < n; i++){ const p = pos(); const lead = i === 0 ? 0 : (Math.random() - .5) * (S.mode === "final" ? 2.2 : .5);
          const ta = S.a + lead + (st.held.L || st.held.R ? (st.held.L ? 1 : -1) * .05 : 0), tr = S.mode === "final" ? 2.6 : S.r; const to = new THREE.Vector3(Math.cos(ta) * tr, 0, Math.sin(ta) * tr);
          const fa = S.mode === "final" ? Math.random() * 7 : ta + (Math.random() - .5) * .4; shoot(new THREE.Vector3(Math.cos(fa) * src, 2.6, Math.sin(fa) * src), to, 1.15 + Math.random() * .25); }
        sfx("tick"); S.vol = S.mode === "final" ? .85 : Math.max(1.0, 2.6 - S.k * .22); }
      if (S.mode === "final"){ S.fin -= dt; if (S.fin <= 0) end(true); }
    }
    /* arrows fly */
    for (let i = arrows.length - 1; i >= 0; i--){ const w = arrows[i]; w.t += dt; const k = Math.min(1, w.t / w.T);
      const p = new THREE.Vector3().lerpVectors(w.from, w.to, k); p.y = w.from.y * (1 - k) + Math.sin(k * Math.PI) * 5 + .2; w.g.position.copy(p); w.g.lookAt(p.clone().add(p.clone().sub(w.prev))); w.prev.copy(p);
      w.mk.material.opacity = .4 + .5 * Math.abs(Math.sin(t * 14)); w.mk.scale.setScalar(1.3 - k * .5);
      if (k >= 1){ const me = pos(); const hitMe = active && me.distanceTo(w.to) < 1.1;
        if (hitMe){ if (S.block > 0){ S.score += 20; S.blocked++; sfx("clash"); sparks.emit(me.clone().setY(1.3), 0x9fe0ff, 24, 6, .5, 1, -4); st.prompt("Blocked! +20", "gold", 600); } else hurt("Arrow hit! Dodge or raise your shield"); }
        else { sparks.emit(w.to.clone().setY(.2), 0xc8a070, 8, 2.5, .5, 1, -5); if (active) S.score += 2; }
        scene.remove(w.g); scene.remove(w.mk); w.mk.material.dispose(); arrows.splice(i, 1); } }
    /* Abhimanyu */
    const me = pos(); A.root.position.copy(me); A.root.rotation.y = Math.PI / 2 - S.a + Math.PI;
    if (S.mode === "intro" || S.mode === "end") A.pose("idle", t * 2);
    else if (S.dash && !S.dash.bounce) A.pose("strike", t, Math.min(1, S.dash.t / .25));
    else if (S.block > 0){ A.pose("ready", t * 2); A.armL.a.rotation.set(-1.45, .5, .2); A.armL.j.rotation.set(-1.4, 0, 0); }
    else if (S.moving > .1) A.pose("run", t * 11, S.moving);
    else A.pose("ready", t * 2);
    if (S.moving > .1 && !S.dash){ const side = (st.held.L ? 1 : -1); A.root.rotation.y += side * -.9 * S.moving; }
    blockFx.position.copy(me); blockFx.material.opacity = S.block > 0 ? .25 + Math.sin(t * 30) * .1 : 0; blockFx.scale.setScalar(S.mode === "final" ? 1.3 : 1);
    st.sun.position.copy(me).add(sunDir.clone().multiplyScalar(50)); st.sun.target.position.copy(me);
    /* camera and the gap guide */
    if (active){ const dv = new THREE.Vector3(Math.cos(S.a), 0, Math.sin(S.a)); const back = S.mode === "final" ? 14 : 10.5, up = S.mode === "final" ? 13 : 8.2;
      const cp = dv.clone().multiplyScalar(S.r + back).setY(up), lk = dv.clone().multiplyScalar(Math.max(0, S.r - 7)).setY(1);
      cam.position.lerp(cp, Math.min(1, dt * 5)); st.look.lerp(lk, Math.min(1, dt * 6)); cam.lookAt(st.look);
      if (S.mode === "play"){ const ring = rings[S.k], d = angDiff(S.a, gapA(S.k)), ok = Math.abs(d) < ring.gap / 2 - .5 / ring.R; const g = st.el.querySelector(".k3-guide") || (() => { const x = document.createElement("div"); x.className = "k3-guide"; st.el.appendChild(x); return x; })();
        g.className = "k3-guide " + (ok ? "go" : d > 0 ? "r" : "l"); g.textContent = ok ? (st.mobile ? "CHARGE! ⚔" : "CHARGE! ↑") : (d > 0 ? "gap ▶" : "◀ gap"); }
      else { const g = st.el.querySelector(".k3-guide"); if (g) g.className = "k3-guide off"; }
      if (Math.floor(t * 4) !== S.hb){ S.hb = Math.floor(t * 4); hud(); } }
  });
  const KEY = "darshan.kids.cakra.ring", reached = () => { try { return Math.min(8, Math.max(1, +localStorage.getItem(KEY) || 1)); } catch (e) { return 1; } }, reach = n => { try { if (n > reached()) localStorage.setItem(KEY, n); } catch (e) {} };
  const LINES = [
    [["Narrator", "Jayadratha holds the outer gate. Śiva once granted him a boon: for one day he could hold back all the Pāṇḍavas except Arjuna. Today is that day."], ["Jayadratha", "‘No one follows you in, boy. You will be alone.’"]],
    [["Narrator", "The first ring breaks! Śalya, king of Madra, guards the second. He is the uncle of the twins Nakula and Sahadeva, yet a promise made him fight for the Kauravas."]],
    [["Narrator", "Kṛpa, teacher of all the princes, guards the third ring. He is one of the seven immortals said to live on even today."], ["Kṛpa", "‘You fight like your father, child.’"]],
    [["Narrator", "Aśvatthāmā, Droṇa’s son, guards the fourth ring. He was born with a shining jewel in his forehead."]],
    [["Narrator", "Karṇa, the greatest archer of the Kauravas, guards the fifth ring. Watch for his arrows! No one knows yet that he is the Pāṇḍavas’ eldest brother."], ["Karṇa", "‘Such courage in one so young!’"]],
    [["Narrator", "Duryodhana, eldest of the Kauravas, guards the sixth ring. Abhimanyu defeats his son Lakṣmaṇa in single combat."]],
    [["Narrator", "The last ring belongs to Droṇa himself, who built the Cakravyūha. Watching Abhimanyu, the old master cannot help admiring him."], ["Droṇa", "‘There is no archer like him, except his father.’"]],
  ];
  async function ringStory(k){ S.mode = "story"; const g = st.el.querySelector(".k3-guide"); if (g) g.className = "k3-guide off"; arrows.forEach(w => { scene.remove(w.g); scene.remove(w.mk); }); arrows.length = 0;
    const c = rings[k].cmd.root.getWorldPosition(new THREE.Vector3()), me = pos(); const cp = me.clone().lerp(c, .5).add(new THREE.Vector3(0, 5, 0)).add(me.clone().normalize().multiplyScalar(7));
    await st.story(LINES[k].map((l, i) => ({ who: l[0], text: l[1], cam: i === 0 ? [cp.x, cp.y, cp.z] : null, look: [c.x, 1.8, c.z], dur: 2 })));
    if (!st.alive || S.ended) return; S.mode = "play"; S.vol = 1.8; hud(); }
  function passed(k){ S.score += 200 * (k + 1); sfx("power"); st.shake = .4; sparks.emit(A.root.position.clone().setY(1.5), RINGS[k][2], 70, 9, 1, 1.4, -4);
    S.k = k + 1; S.r = S.k < 7 ? RAD[S.k] + 2.4 : 2.6; reach(S.k + 1);
    if (S.k >= 7){ final(); return; }
    ringStory(S.k); }
  async function final(){ S.mode = "story"; const g = st.el.querySelector(".k3-guide"); if (g) g.className = "k3-guide off";
    await st.story([{ who: "Narrator", text: "Abhimanyu has broken all seven rings and stands at the heart of the Cakravyūha. Now every warrior turns on him at once, and his sword shatters!", cam: [8, 9, 8], look: [0, 1.5, 0], dur: 2.5, on: () => { SW.visible = false; sparks.emit(new THREE.Vector3(Math.cos(S.a) * 2.6, 1.5, Math.sin(S.a) * 2.6), 0xdde6f0, 50, 8, .8, 1, -6); sfx("clash"); } },
      { who: "Narrator", text: "He lifts a chariot wheel as his shield. Hold out for twenty seconds! Raise the wheel to block the arrows.", cam: [5, 6, 6], look: [0, 1.5, 0], dur: 2, on: () => { SH.visible = false; WHEEL.visible = true; } }]);
    if (!st.alive || S.ended) return; S.mode = "final"; S.fin = 20; S.vol = 1.2; st.prompt(st.mobile ? "Tap or 🛡 to block · ◀ ▶ to move" : "↓ or Space to block · ← → to move", "", 2400); }
  /* the stage menu */
  function menu(){ S.mode = "intro"; st.music(null); st.hud(""); st.pad(""); cam.position.set(0, 70, 55); st.look.set(0, 0, 0); cam.lookAt(st.look);
    const u = reached();
    st.overlay(`<div class="k3-title"><p class="k3-dev" lang="sa">चक्रव्यूह</p><h2>Abhimanyu’s Cakravyūha</h2><p>Eight stages: seven spinning rings, then the last stand at the heart. Every ring you break opens the next stage.</p>
      <div class="k3-stages k3-stages-8">${RINGS.map((r, k) => `<button type="button" class="k3-stage" data-st="${k}" ${k + 1 > u ? "disabled" : ""}><b>${k + 1}</b><span><strong>${r[0]}</strong><small>${k + 1 > u ? "🔒" : "Ring " + (k + 1)}</small></span></button>`).join("")}<button type="button" class="k3-stage" data-st="7" ${u < 8 ? "disabled" : ""}><b>8</b><span><strong>Last stand</strong><small>${u < 8 ? "🔒" : "The heart"}</small></span></button></div>
      <p class="k3-keys">${st.mobile ? "Hold ◀ ▶ to run round the ring · ⚔ to charge through the gap · 🛡 to block arrows" : "← → run round the ring · ↑ charge through the gap · ↓ raise your shield"}</p></div>`, e => { const b = e.target.closest("[data-st]"); if (b && !b.disabled) begin(+b.dataset.st); }); }
  async function begin(k){ st.overlay(null); st.music("battle"); sfx("page");
    Object.assign(S, { mode: "intro", k, a: Math.random() * 6.28, r: k < 7 ? RAD[k] + 2.4 : 2.6, hp: 5, score: 0, dash: null, cd: 0, block: 0, bcd: 0, vol: 2.2, fin: 0, ended: false, moving: 0, blocked: 0 });
    SW.visible = true; SH.visible = true; WHEEL.visible = false;
    if (k === 0){ const me = pos();
      await st.story([
        { who: "Narrator", text: "Day thirteen of the great war at Kurukṣetra. Droṇa has arranged the Kaurava army in the Cakravyūha: seven rings of warriors that wheel and turn like a spinning lotus.", cam: [0, 58, 42], look: [0, 0, 0], dur: 4 },
        { who: "Narrator", text: "Arjuna knows its secret, but he has been drawn far away. Only his son Abhimanyu, just sixteen, knows how to break in. He heard the secret before he was even born.", cam: [me.x * 1.18 + 2, 2.4, me.z * 1.18], look: [me.x, 1.7, me.z], dur: 3.5 },
        { who: "Abhimanyu", text: "‘I will open the way!’ Run round each ring, wait for the gap between the banners, and charge through. Raise your shield against the arrows.", cam: [me.x * 1.4, 8, me.z * 1.4], look: [0, 0, 0], dur: 3 } ]);
      if (!st.alive) return; pad(); return ringStory(0); }
    pad(); if (k >= 7) return final(); return ringStory(k); }
  async function end(won){ if (S.ended) return; S.ended = true; const score = S.score + (won ? 1000 + S.hp * 150 : 0); S.mode = "end"; st.pad(""); const g = st.el.querySelector(".k3-guide"); if (g) g.className = "k3-guide off"; arrows.forEach(w => { scene.remove(w.g); scene.remove(w.mk); }); arrows.length = 0;
    if (won){ sfx("conch"); await st.story([
      { who: "Narrator", text: "Alone, Abhimanyu held off the greatest warriors of the age for a whole day. He knew how to enter the Cakravyūha but not how to leave it, and he fell that evening. Yet no warrior was ever braver.", cam: [10, 12, 10], look: [0, 1, 0], dur: 4 },
      { who: "Narrator", text: "His son Parīkṣit, born after the war, would one day rule as king. And Abhimanyu’s courage is still sung today.", cam: [0, 40, 30], look: [0, 0, 0], dur: 4 }]); }
    st.music(null); if (!st.alive) return; const best = hooks.done(score), k = Math.min(S.k, 7);
    st.overlay(`<div class="k3-title k3-res"><h2>${won ? "Hero of the Cakravyūha!" : "Abhimanyu would charge again"}</h2><p class="k3-big">${score}</p><p>Reached: ${k >= 7 ? "the heart" : "ring " + (k + 1) + " of 7"} · arrows blocked: ${S.blocked}</p><p>Best: <strong>${best}</strong></p>
      ${won ? "" : `<button type="button" class="k3-go" data-nx="${k}">↻ Try ${k >= 7 ? "the last stand" : "ring " + (k + 1)} again</button><br>`}<button type="button" class="k3-go k3-alt" data-nx="0">▶ From the start</button> <button type="button" class="k3-go k3-alt" data-nx="menu">All stages</button><p><a class="k3-link" href="${hooks.story}">Read the story</a></p></div>`,
      e => { const b = e.target.closest("[data-nx]"); if (!b) return; if (b.dataset.nx === "menu") menu(); else begin(+b.dataset.nx); }); }
  menu();
  return st;
}
