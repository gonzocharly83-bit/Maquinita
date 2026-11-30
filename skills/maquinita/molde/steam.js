// ================= Sala de vapor: caldera, máquina horizontal, volante, regulador y árbol de transmisión =================
function steamHouse({ zS = 0, shaftTo = -3.2, HS = 1.55, xA = -12.0, bear = null, deckR = 5 } = {}) {
  const S0 = Shaft(V3(xA, HS, zS), V3(shaftTo, HS, zS), 0.085, 1),
    CR = 0.32,
    RL = 1.35,
    GL = 2.02,
    EC = 0.06,
    LV = 1.55;
  const bed = new THREE.Group();
  bed.position.set(xA, 0, zS);
  bed.rotation.y = Math.PI / 2;
  scene.add(bed);
  bed.updateMatrixWorld(true);
  const W = (x, y, z) => bed.localToWorld(V3(x, y, z));
  // Fundación partida (deja el foso del volante) y bancada de fundición.
  mesh(new THREE.BoxGeometry(4.5, 0.5, 1.45), MAT.concrete, bed).position.set(1.35, 0.25, -0.03);
  mesh(new THREE.BoxGeometry(2.2, 0.5, 0.75), MAT.concrete, bed).position.set(0.2, 0.25, 1.6);
  mesh(new THREE.BoxGeometry(4.2, 0.12, 0.9), M.cast, bed).position.set(1.45, 0.56, -0.16);
  for (const x of [-0.5, 0.6, 1.9, 3.2])
    for (const z of [-0.55, 0.22]) mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 6), M.steel, bed, false).position.set(x, 0.65, z);
  bearing(S0, 0.32, 0.5);
  bearing(S0, 1.55, 0.5);
  // Cigüeñal: plato con muñón y contrapeso; volante pesado; excéntrica de la distribución.
  mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.1, 32).rotateX(Math.PI / 2).translate(0, 0, 0.0), M.cast, S0.g);
  mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.3, 14).rotateX(Math.PI / 2).translate(CR, 0, -0.14), M.steel, S0.g);
  mesh(new THREE.BoxGeometry(0.3, 0.5, 0.11).translate(-0.24, 0, 0.0), M.cast, S0.g);
  {
    const { geo } = wheelGeo(1.3, 0.24, 6, false);
    geo.translate(0, 0, 0.95);
    mesh(geo, M.cast, S0.g);
    for (const dz of [-0.125, 0.125]) mesh(new THREE.TorusGeometry(1.3, 0.035, 8, 64).translate(0, 0, 0.95 + dz), M.bronze, S0.g);
    mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.4, 20).rotateX(Math.PI / 2).translate(0, 0, 0.95), M.cast, S0.g);
  }
  mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.07, 20).rotateX(Math.PI / 2).translate(EC * Math.cos(1.9), EC * Math.sin(1.9), 0.6), M.bronze, S0.g);
  // Cilindro forrado en madera con zunchos, tapas con espárragos, guías de la cruceta y caja de válvula.
  const CX = 2.57;
  mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.0, 28).rotateZ(Math.PI / 2), M.wood, bed).position.set(CX, HS, -0.16);
  for (const x of [-0.42, -0.14, 0.14, 0.42])
    mesh(new THREE.TorusGeometry(0.365, 0.016, 6, 28).rotateY(Math.PI / 2), M.bronze, bed, false).position.set(CX + x, HS, -0.16);
  for (const s of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.08, 28).rotateZ(Math.PI / 2), M.cast, bed).position.set(CX + s * 0.54, HS, -0.16);
    for (let k = 0; k < 10; k++) {
      const t = (k * Math.PI) / 5;
      mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.06, 6).rotateZ(Math.PI / 2), M.steel, bed, false).position.set(
        CX + s * 0.6,
        HS + 0.37 * Math.cos(t),
        -0.16 + 0.37 * Math.sin(t),
      );
    }
  }
  mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 14).rotateZ(Math.PI / 2), M.bronze, bed).position.set(GL - 0.02, HS, -0.16);
  for (const x of [CX - 0.3, CX + 0.3]) mesh(new THREE.BoxGeometry(0.16, HS - 0.95, 0.6), M.cast, bed).position.set(x, 0.62 + (HS - 0.95) / 2, -0.16);
  for (const sy of [-1, 1]) mesh(new THREE.BoxGeometry(1.0, 0.05, 0.14), M.steel, bed).position.set(1.36, HS + sy * 0.135, -0.16);
  for (const x of [0.9, 1.82]) mesh(new THREE.BoxGeometry(0.08, HS - 0.5, 0.2), M.cast, bed).position.set(x, 0.62 + (HS - 0.72) / 2, -0.16);
  mesh(new THREE.BoxGeometry(0.85, 0.4, 0.52), M.cast, bed).position.set(CX, HS, 0.47);
  for (const x of [-0.36, 0.36])
    for (const y of [-0.15, 0.15])
      mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.05, 6).rotateX(Math.PI / 2), M.steel, bed, false).position.set(CX + x, HS + y, 0.74);
  mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.16, 10), M.bronze, bed, false).position.set(CX, HS + 0.48, -0.16);
  // Piezas que se mueven: biela, cruceta, vástago, barra de excéntrica.
  const conRod = Rod(0.05, M.steel, 0.036),
    pistonRod = Rod(0.036),
    eccRod = Rod(0.022),
    valveRod = Rod(0.02);
  const cross = dynm(mesh(new THREE.BoxGeometry(0.2, 0.2, 0.16), M.cast)),
    strap = dynm(mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 20).rotateY(Math.PI / 2), M.cast));
  // Regulador de bolas, movido por linterna y corona desde el cigüeñal.
  const lan = lanternOn(S0, 1.88, 0.085, 6, 0.2),
    GX = xA + 1.88,
    GZ = zS - 0.11,
    G = Shaft(V3(GX, HS + 0.2, GZ), V3(GX, HS + 1.4, GZ), 0.028, 1),
    gf = faceGearOn(G, 0.13, 0.2, 10, -1, M.bronze);
  driveFace(lan, gf, 1);
  post(V3(GX, 0.5, GZ - 0.42), V3(GX, HS + 1.05, GZ - 0.42), 0.05, M.cast);
  for (const y of [HS + 0.42, HS + 1.0]) {
    bar(V3(GX, y, GZ - 0.42), V3(GX, y, GZ), 0.05, M.cast);
    mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 12), M.bronze).position.set(GX, y, GZ);
  }
  const gTop = V3(GX, HS + 1.4, GZ),
    LA = 0.36,
    balls = [0, 1].map(() => ({ ball: dynm(mesh(new THREE.SphereGeometry(0.085, 16, 12), M.bronze)), arm: Rod(0.014), link: Rod(0.011) })),
    sleeve = dynm(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 12), M.bronze));
  mesh(new THREE.SphereGeometry(0.045, 12, 8), M.bronze).position.copy(gTop);
  // Escape con bocanadas y caño de vapor vivo desde la caldera.
  const exTop = W(3.45, 6.6, -0.16);
  copperPipe([W(CX, HS - 0.4, -0.16), W(CX + 0.1, 0.72, -0.16), W(3.2, 0.72, -0.16), W(3.45, 1.2, -0.16), W(3.45, 6.5, -0.16)], 0.085, M.cast, 1.4);
  mesh(new THREE.CylinderGeometry(0.16, 0.09, 0.3, 14, 1, true), M.cast).position.copy(exTop).y -= 0.05;
  // Caldera horizontal en su obra de ladrillo, con hogar encendido, domo, válvula de seguridad, nivel y chimenea hasta el techo.
  const xB = xA - 3.4,
    z1 = zS + 0.3,
    z0 = zS - 4.7,
    zc = (z0 + z1) / 2,
    BY = 1.95;
  mesh(new THREE.BoxGeometry(2.8, 1.5, z1 - z0 + 0.3), M.brick).position.set(xB, 0.75, zc);
  mesh(new THREE.CylinderGeometry(1.05, 1.05, z1 - z0, 40).rotateX(Math.PI / 2), M.cast).position.set(xB, BY, zc);
  for (let z = z0 + 0.1; z <= z1 + 0.01; z += (z1 - z0 - 0.2) / 6) {
    mesh(new THREE.TorusGeometry(1.06, 0.03, 6, 48), M.dark, scene, false).position.set(xB, BY, z);
  }
  for (const z of [z0, z1]) mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.07, 40).rotateX(Math.PI / 2), M.dark).position.set(xB, BY, z);
  for (let k = 0; k < 20; k++) {
    const t = (k * Math.PI) / 10;
    mesh(new THREE.SphereGeometry(0.03, 8, 6), M.steel, scene, false).position.set(xB + 0.98 * Math.cos(t), BY + 0.98 * Math.sin(t), z1 + 0.045);
  }
  const zf = z1 + 0.16;
  mesh(new THREE.BoxGeometry(1.1, 0.95, 0.1), M.cast).position.set(xB, 0.72, zf);
  mesh(new THREE.PlaneGeometry(0.72, 0.5), new THREE.MeshBasicMaterial({ color: 0x050302 }), scene, false).position.set(xB, 0.8, zf + 0.052);
  const coals = [];
  {
    const r = rnd(521);
    for (let k = 0; k < 16; k++) {
      const c = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.07 + r() * 0.06, 0),
        new THREE.MeshBasicMaterial({ color: 0xff5a14, toneMapped: false }),
      );
      c.position.set(xB + (r() - 0.5) * 0.6, 0.62 + r() * 0.16, zf - 0.04 + r() * 0.06);
      c.userData.keep = true;
      scene.add(c);
      coals.push({ c, ph: r() * 6 });
    }
  }
  for (const s of [-1, 1]) {
    const door = mesh(new THREE.BoxGeometry(0.38, 0.56, 0.035), M.cast);
    door.position.set(xB + s * 0.52, 0.8, zf + 0.2);
    door.rotation.y = s * 1.05;
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 8), M.steel).position.set(xB + s * 0.37, 0.8, zf + 0.06);
  }
  mesh(new THREE.PlaneGeometry(0.72, 0.16), new THREE.MeshBasicMaterial({ color: 0x030201 }), scene, false).position.set(xB, 0.33, zf + 0.052);
  const fire = new THREE.PointLight(0xff7a2a, 1.5, 10, 2);
  fire.position.set(xB, 0.85, zf + 0.9);
  scene.add(fire);
  mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.55, 24), M.cast).position.set(xB, BY + 1.2, zc + 0.6);
  mesh(new THREE.SphereGeometry(0.36, 24, 12, 0, 6.3, 0, 1.57), M.bronze).position.set(xB, BY + 1.47, zc + 0.6);
  const safety = V3(xB, BY + 1.5, zc - 1.2);
  mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.4, 12), M.bronze).position.copy(safety).y -= 0.25;
  bar(safety.clone().add(V3(0, -0.05, -0.1)), safety.clone().add(V3(0, -0.02, 0.75)), 0.035, M.steel);
  mesh(new THREE.SphereGeometry(0.1, 12, 8), M.cast)
    .position.copy(safety)
    .add(V3(0, -0.14, 0.72));
  mesh(new THREE.BoxGeometry(1.7, 1.7, 0.9), M.cast).position.set(xB, BY + 0.25, z0 - 0.45);
  mesh(new THREE.CylinderGeometry(0.42, 0.56, 21, 24), M.cast).position.set(xB, BY + 1.1 + 10.5, z0 - 0.5);
  for (let y = 5; y < 22; y += 3)
    mesh(new THREE.TorusGeometry(0.5 - (y - 3) * 0.006, 0.035, 6, 24).rotateX(Math.PI / 2), M.dark, scene, false).position.set(xB, y, z0 - 0.5);
  mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.66, 10), GLASS, scene, false).position.set(xB + 0.62, BY + 0.2, z1 + 0.1);
  mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.36, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.75, 1.3), toneMapped: false }),
    scene,
    false,
  ).position.set(xB + 0.62, BY + 0.05, z1 + 0.1);
  for (const y of [-0.14, 0.54]) mesh(new THREE.BoxGeometry(0.1, 0.07, 0.14), M.bronze).position.set(xB + 0.62, BY + y, z1 + 0.07);
  gauge(
    V3(xB - 0.45, BY + 0.45, z1 + 0.16),
    V3(xB - 0.45, BY + 0.6, z1 + 9),
    0.26,
    (S) => -0.6 - 0.9 * S.spd + (S.calm ? 0 : Math.sin(S.clock * 5) * 0.02),
  );
  const chest = W(CX, HS + 0.22, 0.47),
    domeTop = V3(xB, BY + 1.85, zc + 0.6);
  copperPipe(
    [
      domeTop,
      domeTop.clone().add(V3(0, 0.7, 0)),
      V3(xB + 1.6, BY + 2.6, zc + 0.5),
      V3(chest.x, BY + 2.4, chest.z),
      chest.clone().add(V3(0, 1.0, 0)),
      chest,
    ],
    0.1,
    M.copper,
    0.9,
  );
  handwheel(chest.clone().add(V3(0.2, 1.25, 0)), V3(1, 0, 0), 0.2);
  {
    const r = rnd(533),
      pile = V3(xB + 0.3, 0, z1 + 2.2);
    for (let k = 0; k < 70; k++) {
      const a = r() * 6.3,
        d = Math.abs(r() + r() - 1) * 1.3,
        c = mesh(new THREE.DodecahedronGeometry(0.1 + r() * 0.13, 0), M.coal);
      c.position.set(pile.x + d * Math.cos(a), 0.08 + (1.3 - d) * 0.42 * r(), pile.z + d * 0.8 * Math.sin(a));
      c.rotation.set(r() * 3, r() * 3, 0);
    }
    bar(pile.clone().add(V3(1.2, 0, 0.3)), pile.clone().add(V3(1.5, 1.25, -0.5)), 0.035, M.wood);
    const blade = mesh(new THREE.BoxGeometry(0.26, 0.34, 0.02), M.steel);
    blade.position.copy(pile).add(V3(1.17, 0.14, 0.38));
    blade.rotation.x = -0.6;
  }
  // Cojinetes del árbol hasta la máquina.
  const list =
    bear ||
    (() => {
      const out = [],
        n = Math.max(1, Math.ceil((S0.len - 3.2) / 2.5));
      for (let k = 1; k <= n; k++) out.push(2.5 + ((S0.len - 2.95) * k) / n);
      return out;
    })();
  list.forEach((z) => bearing(S0, z, S0.at(z).x > -deckR ? 0.62 : 0));
  collarOn(S0, 2.3);
  let lastSign = 1,
    gam = 0.38,
    psi = 0;
  tickers.push((dt, S) => {
    const cs = Math.cos(TH),
      sn = Math.sin(TH),
      O = S0.at(-0.16),
      P = O.clone()
        .addScaledVector(S0.e1, CR * cs)
        .addScaledVector(S0.e2, CR * sn),
      reach = CR * cs + Math.sqrt(RL * RL - CR * CR * sn * sn),
      X = O.clone().addScaledVector(S0.e1, reach);
    setRod(conRod, P, X);
    cross.position.copy(X);
    setRod(pistonRod, X, O.clone().addScaledVector(S0.e1, GL));
    const E0 = S0.at(0.6),
      ea = TH + 1.9,
      E = E0.clone()
        .addScaledVector(S0.e1, EC * Math.cos(ea))
        .addScaledVector(S0.e2, EC * Math.sin(ea)),
      V = E0.clone().addScaledVector(S0.e1, LV + EC * Math.cos(ea));
    setRod(eccRod, E, V);
    strap.position.copy(E);
    setRod(valveRod, V, E0.clone().addScaledVector(S0.e1, 2.16));
    gam += (0.36 + 0.62 * S.spd - gam) * (1 - Math.exp(-dt / 0.5));
    psi = G.rec.k * TH;
    balls.forEach((b, i) => {
      const s = i ? -1 : 1,
        q = gTop.clone().add(V3(s * LA * Math.sin(gam) * Math.cos(psi), -LA * Math.cos(gam), s * LA * Math.sin(gam) * Math.sin(psi)));
      b.ball.position.copy(q);
      setRod(b.arm, gTop, q);
      const sl = gTop.clone().add(V3(0, -LA * Math.cos(gam) * 1.75, 0));
      setRod(b.link, q, sl);
      sleeve.position.copy(sl);
    });
    const sg = sn >= 0 ? 1 : -1;
    if (sg !== lastSign) {
      lastSign = sg;
      if (S.live && S.spd > 0.2) puff(exTop, true);
    }
    const heat = S.calm ? 1 : 0.85 + 0.15 * Math.sin(S.clock * 7.3) * Math.sin(S.clock * 3.1);
    fire.intensity = 1.5 * heat;
    coals.forEach(({ c, ph }) => {
      const v = heat * (0.75 + 0.25 * Math.sin(S.clock * 3 + ph));
      c.material.color.setRGB(3.0 * v, 0.9 * v * v, 0.2 * v * v);
    });
    if (!S.calm && !S.running && Math.random() < dt * 0.6) puff(safety, false);
  });
  return { S0, HS, zS, xA, xB, exTop, safety, bedW: W };
}
