// ================= Electricidad: dínamo a correa, tablero, botellas de Leyden, chispero y bobina de Tesla =================
const windTex = canvasTex(256, (g, n) => {
  g.fillStyle = "#b66a3c";
  g.fillRect(0, 0, n, n);
  for (let y = 0; y < n; y += 4) {
    g.fillStyle = y % 8 ? "rgba(60,25,8,.55)" : "rgba(255,190,140,.35)";
    g.fillRect(0, y, n, 2);
  }
});
windTex.repeat.set(1, 6);
M.winding = new THREE.MeshStandardMaterial({ map: windTex, color: 0xc0b0a0, roughness: 0.45, metalness: 0.9, envMapIntensity: 0.8 });
function wire(a, b, sag = 0.25, r = 0.017) {
  const mid = a.clone().lerp(b, 0.5);
  mid.y -= sag;
  mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 14, r, 5, false), M.rubber, scene, false);
}
function insulator(top, baseY = 0) {
  strut(V3(top.x, baseY, top.z), top.clone().add(V3(0, -0.17, 0)), 0.035, M.cast, scene, 0.028);
  if (baseY < 0.1) mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.06, 10), M.cast).position.set(top.x, baseY + 0.03, top.z);
  [
    [0.085, -0.13],
    [0.105, -0.085],
    [0.075, -0.04],
  ].forEach(([r, y]) => (mesh(new THREE.CylinderGeometry(r * 0.75, r, 0.045, 14), M.ceramic).position.copy(top).y += y));
  mesh(new THREE.SphereGeometry(0.03, 8, 6), M.bronze).position.copy(top);
  return top;
}
function wireRun(pts, sag = 0.25, baseY = 0) {
  pts.forEach((q, i) => {
    if (i && i < pts.length - 1) insulator(q, typeof baseY === "function" ? baseY(q) : baseY);
    if (i) wire(pts[i - 1], q, sag);
  });
}
function arcLamp(top, lightOn = false) {
  mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.1, 16), M.cast).position.copy(top).y += 0.38;
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 6), M.rubber, scene, false).position.copy(top).y += s * 0.17 + 0.0;
  const bead = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 10, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 3.0, 4.2), toneMapped: false }),
  );
  bead.position.copy(top);
  bead.userData.keep = true;
  scene.add(bead);
  mesh(new THREE.SphereGeometry(0.22, 18, 12), GLASS, scene, false).position.copy(top);
  const light = lightOn ? new THREE.PointLight(0xbfd4ff, 0, 12, 2) : null;
  if (light) {
    light.position.copy(top);
    scene.add(light);
  }
  tickers.push((dt, S) => {
    const on = S.spd * (S.calm ? 1 : 0.8 + 0.2 * Math.sin(S.clock * 61 + top.x * 7));
    bead.material.color.setRGB(0.1 + 2.3 * on, 0.12 + 2.9 * on, 0.2 + 4.0 * on);
    if (light) light.intensity = 0.9 * on;
  });
}
function teslaPlant({ S0, zOn, dz = 3.2, boardAt, jarsAt, coilAt, coilH = 3.2, toward, targets = () => [] }) {
  const pA = pulleyOn(S0, zOn, 0.44, 0.26),
    px = pA.c.x,
    zD = pA.c.z + dz,
    SY = 0.9;
  const Sd = Shaft(V3(px - 0.14, SY, zD), V3(px + 1.3, SY, zD), 0.05, 1),
    pD = pulleyOn(Sd, 0.14, 0.15, 0.26);
  belt(pA, pD);
  mesh(new THREE.BoxGeometry(2.0, 0.3, 1.25), M.wood).position.set(px + 0.62, 0.15, zD);
  mesh(new THREE.BoxGeometry(1.8, 0.1, 1.05), M.cast).position.set(px + 0.62, 0.35, zD);
  bearing(Sd, 0.36, 0.4);
  bearing(Sd, 1.24, 0.4);
  mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.5, 28).rotateX(Math.PI / 2).translate(0, 0, 0.8), M.winding, Sd.g);
  mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 20).rotateX(Math.PI / 2).translate(0, 0, 1.1), M.copper, Sd.g);
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6;
    mesh(new THREE.BoxGeometry(0.012, 0.012, 0.14).translate(0.101 * Math.cos(a), 0.101 * Math.sin(a), 1.1), M.cast, Sd.g, false);
  }
  const mx = px + 0.8;
  for (const s of [-1, 1]) {
    mesh(new THREE.BoxGeometry(0.52, 0.3, 0.14), M.cast).position.set(mx, SY, zD + s * 0.34);
    mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.25, 14), M.cast).position.set(mx, SY + 0.72, zD + s * 0.36);
    mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.95, 24), M.winding).position.set(mx, SY + 0.72, zD + s * 0.36);
    for (const y of [0.22, 1.22]) mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.05, 24), M.wood).position.set(mx, SY + y, zD + s * 0.36);
  }
  mesh(new THREE.BoxGeometry(0.34, 0.2, 1.1), M.cast).position.set(mx, SY + 1.45, zD);
  const t1 = V3(px + 1.2, SY + 0.32, zD - 0.3),
    t2 = V3(px + 1.2, SY + 0.32, zD + 0.3);
  for (const t of [t1, t2]) {
    mesh(new THREE.BoxGeometry(0.05, 0.3, 0.05), M.bronze).position.copy(t).y -= 0.16;
    mesh(new THREE.SphereGeometry(0.04, 8, 6), M.bronze).position.copy(t);
    mesh(new THREE.BoxGeometry(0.03, 0.03, 0.22), M.cast).position.set(px + 1.1, SY + 0.05, t.z * 0.5 + zD * 0.5);
  }
  const brush = [V3(px + 1.1, SY + 0.1, zD - 0.08), V3(px + 1.1, SY + 0.14, zD + 0.08)];
  // Tablero de mármol con cuchilla y amperímetro.
  const bd = new THREE.Group();
  bd.position.copy(boardAt);
  bd.lookAt(toward.x, boardAt.y, toward.z);
  scene.add(bd);
  bd.updateMatrixWorld(true);
  mesh(new THREE.BoxGeometry(1.2, 1.5, 0.07), M.marble, bd).position.y = 1.55;
  for (const x of [-0.5, 0.5]) mesh(new THREE.BoxGeometry(0.07, 0.85, 0.07), M.cast, bd).position.set(x, 0.42, 0);
  mesh(new THREE.BoxGeometry(1.3, 0.06, 0.4), M.cast, bd).position.y = 0.03;
  for (const y of [1.3, 1.75]) mesh(new THREE.BoxGeometry(0.07, 0.07, 0.1), M.copper, bd).position.set(-0.28, y, 0.08);
  const blade = DG(bd);
  blade.position.set(-0.28, 1.3, 0.11);
  mesh(new THREE.BoxGeometry(0.035, 0.5, 0.03).translate(0, 0.25, 0), M.copper, blade);
  mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 10).rotateX(Math.PI / 2).translate(0, 0.5, 0.07), M.wood, blade);
  for (const x of [0.05, 0.2]) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 10), M.ceramic, bd).position.set(x, 1.15, 0.07);
  const gaugeAt = bd.localToWorld(V3(0.28, 1.85, 0.05));
  gauge(gaugeAt, bd.localToWorld(V3(0.28, 1.85, 9)), 0.2, (S) => 1.1 - 2.0 * S.spd + (S.live ? Math.sin(S.clock * 23) * 0.04 : 0));
  const bIn = bd.localToWorld(V3(-0.28, 2.3, -0.04)),
    bOut = bd.localToWorld(V3(0.3, 2.3, -0.04));
  for (const q of [bIn, bOut]) insulator(q, 0);
  // Botellas de Leyden en su bandeja.
  const jr = new THREE.Group();
  jr.position.copy(jarsAt);
  jr.lookAt(toward.x, jarsAt.y, toward.z);
  scene.add(jr);
  jr.updateMatrixWorld(true);
  mesh(new THREE.BoxGeometry(1.85, 0.5, 0.95), M.wood, jr).position.y = 0.25;
  mesh(new THREE.BoxGeometry(1.95, 0.06, 1.05), M.cast, jr).position.y = 0.53;
  const balls = [];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) {
      const x = -0.63 + i * 0.42,
        z = -0.22 + j * 0.44,
        y = 0.56;
      mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.62, 24, 1, true), GLASS, jr, false).position.set(x, y + 0.31, z);
      mesh(new THREE.CylinderGeometry(0.172, 0.172, 0.34, 24, 1, true), M.bronze, jr).position.set(x, y + 0.18, z);
      mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.36, 20), M.copper, jr, false).position.set(x, y + 0.19, z);
      mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 20), M.wood, jr).position.set(x, y + 0.64, z);
      mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 6), M.bronze, jr, false).position.set(x, y + 0.82, z);
      mesh(new THREE.SphereGeometry(0.05, 12, 8), M.bronze, jr).position.set(x, y + 1.04, z);
      balls.push(V3(x, y + 1.04, z));
    }
  for (const z of [-0.22, 0.22])
    mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.3, 6).rotateZ(Math.PI / 2), M.bronze, jr, false).position.set(0, 1.6, z);
  mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.44, 6).rotateX(Math.PI / 2), M.bronze, jr, false).position.set(0.63, 1.6, 0);
  const jIn = jr.localToWorld(V3(-0.63, 1.6, -0.22)),
    jOut = jr.localToWorld(V3(0.63, 1.6, 0.22));
  // Chispero: dos esferas con el arco que dispara la bobina.
  const gc = jr.localToWorld(V3(1.4, 1.3, 0)),
    gside = V3(0, 0, 1).applyQuaternion(jr.quaternion),
    gap = [-1, 1].map((s) => {
      const b = gc.clone().addScaledVector(gside, s * 0.1),
        p = gc.clone().addScaledVector(gside, s * 0.34);
      insulator(p, 0);
      mesh(new THREE.SphereGeometry(0.06, 14, 10), M.bronze).position.copy(b);
      bar(b, p, 0.022, M.bronze);
      return b;
    });
  // Bobina: primario plano, secundario alto y toroide.
  mesh(new THREE.BoxGeometry(1.9, 0.36, 1.9), M.wood).position.copy(coilAt).y += 0.18;
  for (const [x, z] of [
    [-0.8, -0.8],
    [0.8, -0.8],
    [-0.8, 0.8],
    [0.8, 0.8],
  ])
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 6), M.cast).position.set(coilAt.x + x, 0.39, coilAt.z + z);
  for (let k = 0; k < 7; k++)
    mesh(new THREE.TorusGeometry(0.38 + k * 0.075, 0.032, 8, 44).rotateX(Math.PI / 2), M.copper).position.copy(coilAt).y += 0.46 + k * 0.035;
  mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.22, 20), M.dark).position.copy(coilAt).y += 0.47;
  const sec = M.winding.clone();
  sec.map = windTex.clone();
  sec.map.needsUpdate = true;
  sec.map.repeat.set(1, coilH * 2.4);
  mesh(new THREE.CylinderGeometry(0.26, 0.26, coilH, 28), sec).position.copy(coilAt).y += 0.58 + coilH / 2;
  const TOP = coilAt.clone().add(V3(0, 0.58 + coilH + 0.3, 0));
  mesh(new THREE.TorusGeometry(0.68, 0.24, 20, 52).rotateX(Math.PI / 2), M.bronze).position.copy(TOP);
  mesh(new THREE.SphereGeometry(0.36, 20, 14), M.bronze).position.copy(TOP);
  // Cableado sobre aisladores.
  wire(t1, bIn, 0.35);
  wire(t2, bIn.clone().add(V3(0, -0.12, 0)), 0.45);
  wire(bOut, jIn, 0.3);
  wire(jOut, gap[0], 0.12);
  wire(gap[1], coilAt.clone().add(V3(0, 0.5, 0.5)), 0.3);
  const arcs = [0, 1, 2, 3].map(() => ({ line: newArc(), until: 0, to: TOP.clone(), on: false })),
    gapArc = newArc(),
    brushArc = newArc(),
    light = new THREE.PointLight(0x7fa8ff, 0, 14, 2);
  light.position.copy(TOP);
  scene.add(light);
  tickers.push((dt, S) => {
    blade.rotation.z = S.p > 0.001 || S.running ? 0 : -0.75;
    let flash = 0;
    const live = S.live;
    arcs.forEach((arc) => {
      if (live && S.clock > arc.until) {
        const tg = targets().filter((q) => q.distanceTo(TOP) < 5.2),
          hit = tg.length && zapRnd() < 0.4;
        arc.to = hit
          ? tg[Math.floor(zapRnd() * tg.length)].clone()
          : TOP.clone().add(V3((zapRnd() - 0.5) * 4.4, (zapRnd() - 0.3) * 3.0, (zapRnd() - 0.5) * 4.4));
        arc.on = zapRnd() < 0.7;
        arc.until = S.clock + 0.06 + zapRnd() * 0.34;
      }
      arc.line.visible = live && arc.on;
      if (arc.line.visible) {
        const dir = arc.to.clone().sub(TOP).normalize();
        zap(arc.line, TOP.clone().addScaledVector(dir, 0.8), arc.to, 0.38);
        flash += 0.9;
      }
    });
    light.intensity = flash * (0.6 + zapRnd() * 0.5);
    gapArc.visible = live && Math.sin(S.clock * 53) > -0.3;
    if (gapArc.visible) zap(gapArc, gap[0], gap[1], 0.05);
    brushArc.visible = live && Math.sin(S.clock * 47) > 0.2;
    if (brushArc.visible) zap(brushArc, brush[0], brush[1], 0.06);
  });
  return { TOP, bOut, jOut, pA, feed: (pts, sag = 0.3, baseY = 0) => wireRun([bOut, ...pts], sag, baseY) };
}
// Chispazos de estática sueltos sobre el metal: la máquina es vieja y no los controla del todo.
function staticSparks(anchors, count = 3) {
  const arcs = Array.from({ length: count }, () => ({ line: newArc(), until: 0, on: false, a: V3(0, 0, 0), b: V3(0, 0, 0) }));
  tickers.push((dt, S) =>
    arcs.forEach((arc) => {
      if (S.live && S.clock > arc.until) {
        arc.on = zapRnd() < 0.3;
        arc.a = anchors[Math.floor(zapRnd() * anchors.length)].clone();
        arc.b = arc.a.clone().add(V3((zapRnd() - 0.5) * 0.9, (zapRnd() - 0.5) * 0.9, (zapRnd() - 0.5) * 0.9));
        arc.until = S.clock + 0.05 + zapRnd() * 0.6;
      }
      arc.line.visible = S.live && arc.on;
      if (arc.line.visible) zap(arc.line, arc.a, arc.b, 0.14);
    }),
  );
}
