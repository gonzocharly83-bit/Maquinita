// ================= Planta alquímica: dos reactivos que se funden y dan la energía con la que la máquina «piensa» =================
const ALC = { azogue: new THREE.Color(0.1, 0.7, 0.85), azufre: new THREE.Color(1.0, 0.42, 0.03), eter: new THREE.Color(0.5, 0.2, 1.0) };
const conduits = [],
  minds = [],
  tanks = [];
function liquidPipe(points, color, r = 0.085) {
  const c = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.25),
    len = c.getLength(),
    seg = Math.round(len * 10) + 8;
  mesh(new THREE.TubeGeometry(c, seg, r, 12, false), GLASS, scene, false);
  mesh(
    new THREE.TubeGeometry(c, seg, r * 0.58, 8, false),
    new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(0.9), toneMapped: false }),
    scene,
    false,
  );
  const n = Math.max(1, Math.round(len / 0.9));
  for (let k = 0; k <= n; k++) {
    const fl = mesh(new THREE.TorusGeometry(r * 1.12, r * 0.3, 8, 16), M.bronze);
    fl.position.copy(c.getPointAt(k / n));
    fl.quaternion.setFromUnitVectors(V3(0, 0, 1), c.getTangentAt(k / n));
  }
  return c;
}
function alchTank(base, color, label, toward, { r = 0.8, h = 3.2, leg = 2.3, fill = 0.78, metal: met = 0 } = {}) {
  const y0 = base.y + leg;
  for (let k = 0; k < 4; k++) {
    const a = k * 1.571 + 0.785,
      foot = base.clone().add(pol(r + 0.3, a)),
      top = base.clone().add(pol(r * 0.9, a, leg));
    strut(foot, top, 0.075, M.cast, scene, 0.055);
    mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.08, 10), M.cast).position.copy(foot).y += 0.04;
    const a2 = a + 1.571;
    bar(base.clone().add(pol(r + 0.24, a, leg * 0.2)), base.clone().add(pol(r * 0.95, a2, leg * 0.85)), 0.03, M.cast);
  }
  mesh(new THREE.TorusGeometry(r + 0.1, 0.035, 8, 36).rotateX(Math.PI / 2), M.cast).position.copy(base).y += leg * 0.5;
  const dish = [
    [0.1, -0.5],
    [0.16, -0.34],
    [r * 0.6, -0.2],
    [r + 0.03, 0],
    [r + 0.06, 0.12],
    [r + 0.02, 0.12],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  mesh(new THREE.LatheGeometry(dish, 40), M.bronze).position.set(base.x, y0, base.z);
  mesh(new THREE.CylinderGeometry(r, r, h, 44, 1, true), GLASS, scene, false).position.set(base.x, y0 + h / 2 + 0.1, base.z);
  const liq = new THREE.MeshStandardMaterial({
    color: color.clone().multiplyScalar(0.7),
    emissive: color,
    emissiveIntensity: 0.3,
    roughness: 0.25,
    metalness: met,
    envMapIntensity: 0.5,
  });
  mesh(new THREE.CylinderGeometry(r - 0.06, r - 0.06, h * fill, 40), liq, scene, false).position.set(base.x, y0 + 0.1 + (h * fill) / 2, base.z);
  for (const [yy, tube] of [
    [0.1, 0.05],
    [h * 0.5, 0.03],
    [h + 0.1, 0.05],
  ])
    mesh(new THREE.TorusGeometry(r + 0.015, tube, 8, 44).rotateX(Math.PI / 2), M.bronze).position.set(base.x, y0 + yy, base.z);
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3 + 0.3;
    bar(
      V3(base.x + (r + 0.02) * Math.cos(a), y0 + 0.1, base.z + (r + 0.02) * Math.sin(a)),
      V3(base.x + (r + 0.02) * Math.cos(a), y0 + h + 0.1, base.z + (r + 0.02) * Math.sin(a)),
      0.03,
      M.bronze,
    );
  }
  const cap = [
    [r + 0.05, 0],
    [r + 0.06, 0.06],
    [r * 0.75, 0.32],
    [r * 0.3, 0.5],
    [0.14, 0.56],
    [0.14, 0.8],
    [0.2, 0.84],
    [0.01, 0.84],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  mesh(new THREE.LatheGeometry(cap, 40), M.copper).position.set(base.x, y0 + h + 0.1, base.z);
  const dirT = toward.clone().sub(base).setY(0).normalize();
  sign(
    label,
    base
      .clone()
      .add(V3(0, y0 - base.y - 0.75, 0))
      .addScaledVector(dirT, r + 0.34),
    base
      .clone()
      .addScaledVector(dirT, 9)
      .setY(y0 - 0.2),
    1.15,
  );
  const N = 22,
    inst = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 8, 6),
      new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(1.5).addScalar(0.12), toneMapped: false }),
      N,
    ),
    rr = rnd(Math.round(base.x * 91 + base.z * 37 + 977) >>> 0 || 7);
  scene.add(inst);
  const bub = Array.from({ length: N }, () => ({
    a: rr() * 6.3,
    d: Math.sqrt(rr()) * (r - 0.16),
    ph: rr(),
    sp: 0.12 + rr() * 0.2,
    s: 0.025 + rr() * 0.045,
  }));
  const out = V3(base.x, y0 - 0.5, base.z);
  mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 14), M.bronze).position.copy(out).y -= 0.08;
  tanks.push({ inst, bub, x: base.x, z: base.z, y0: y0 + 0.12, hh: h * fill - 0.1, t: 0 });
  return out;
}
function alchReactor(center, r = 0.8) {
  for (let k = 0; k < 3; k++) {
    const a = k * 2.094 + 0.5;
    strut(
      V3(center.x + (r + 0.55) * Math.cos(a), 0, center.z + (r + 0.55) * Math.sin(a)),
      center.clone().add(pol(r + 0.04, a)),
      0.07,
      M.cast,
      scene,
      0.05,
    );
    mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.08, 10), M.cast).position.set(
      center.x + (r + 0.55) * Math.cos(a),
      0.04,
      center.z + (r + 0.55) * Math.sin(a),
    );
  }
  mesh(new THREE.SphereGeometry(r, 40, 28), GLASS, scene, false).position.copy(center);
  mesh(new THREE.TorusGeometry(r + 0.02, 0.07, 10, 48).rotateX(Math.PI / 2), M.bronze).position.copy(center);
  for (let k = 0; k < 2; k++) {
    const t = mesh(new THREE.TorusGeometry(r + 0.015, 0.03, 8, 48), M.bronze);
    t.position.copy(center);
    t.rotation.y = k * 1.571 + 0.4;
  }
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8;
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 6), M.steel, scene, false)
      .position.copy(center)
      .add(pol(r + 0.03, a));
  }
  const uni = { uT: { value: 0 }, uP: { value: 0.2 }, uA: { value: ALC.azogue }, uB: { value: ALC.azufre }, uC: { value: ALC.eter } };
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(r * 0.82, 40, 28),
    new THREE.ShaderMaterial({
      uniforms: uni,
      vertexShader:
        "varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader:
        "varying vec3 vP; varying vec3 vN; uniform float uT; uniform float uP; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; void main(){ vec3 p = normalize(vP); float a = atan(p.z, p.x); float s = sin(a * 3.0 + p.y * 5.0 - uT * 1.6 + 1.5 * sin(p.y * 4.0 + uT)); float m = smoothstep(-0.35, 0.35, s); vec3 col = mix(uA, uB, m) * 0.6; float seam = 1.0 - smoothstep(0.0, 0.3, abs(s)); col = mix(col, uC * 1.5, seam * (0.4 + 0.6 * uP)); float rim = pow(1.0 - abs(vN.z), 2.0); gl_FragColor = vec4(col * (0.6 + 0.8 * uP) + uC * rim * (0.15 + 0.6 * uP), 1.0); }",
    }),
  );
  core.position.copy(center);
  core.userData.keep = true;
  scene.add(core);
  const light = new THREE.PointLight(0xa070ff, 0.9, 11, 2);
  light.position.copy(center);
  scene.add(light);
  const top = center.clone().add(V3(0, r + 0.5, 0));
  mesh(new THREE.CylinderGeometry(0.16, 0.3, 0.42, 16), M.copper).position.copy(center).y += r + 0.2;
  mesh(new THREE.SphereGeometry(0.2, 16, 12), M.bronze).position.copy(top);
  return { center, r, top, uni, light, power: 0.2 };
}
const eterCore = new THREE.MeshBasicMaterial({ color: ALC.eter.clone().multiplyScalar(0.7), toneMapped: false }),
  eterPulse = new THREE.MeshBasicMaterial({ color: ALC.eter.clone().multiplyScalar(2.6), toneMapped: false });
// Conducto de energía alquímica: vidrio, alma tenue y pulsos que viajan según cuánto «piensa» el destino.
function conduit(points, { posts = true, ground = 0 } = {}) {
  const c = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.22),
    len = c.getLength(),
    seg = Math.round(len * 9) + 8;
  mesh(new THREE.TubeGeometry(c, seg, 0.07, 10, false), GLASS, scene, false);
  mesh(new THREE.TubeGeometry(c, seg, 0.02, 6, false), eterCore, scene, false);
  const nr = Math.max(1, Math.round(len / 1.1));
  for (let k = 0; k <= nr; k++) {
    const fl = mesh(new THREE.TorusGeometry(0.085, 0.024, 8, 16), M.bronze);
    const q = c.getPointAt(k / nr);
    fl.position.copy(q);
    fl.quaternion.setFromUnitVectors(V3(0, 0, 1), c.getTangentAt(k / nr));
    if (posts && k && k < nr && k % 2 === 0 && q.y - ground > 0.5) {
      strut(V3(q.x, ground, q.z), q.clone().add(V3(0, -0.09, 0)), 0.045, M.cast, scene, 0.03);
      mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.06, 10), M.cast).position.set(q.x, ground + 0.03, q.z);
    }
  }
  const n = Math.max(3, Math.round(len / 1.2)),
    inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.052, 8, 6), eterPulse, n);
  inst.frustumCulled = false;
  scene.add(inst);
  const it = { c, len, inst, n, want: 0.12, level: 0.12, t: Math.random() };
  conduits.push(it);
  return it;
}
function glyphTex(seed) {
  return canvasTex(512, (g, n) => {
    const r = rnd(seed);
    g.clearRect(0, 0, n, n);
    g.translate(n / 2, n / 2);
    g.strokeStyle = "#fff";
    g.fillStyle = "#fff";
    g.lineCap = "round";
    for (const [rad, w] of [
      [244, 3],
      [232, 1.5],
      [176, 2],
      [96, 2],
    ]) {
      g.lineWidth = w;
      g.beginPath();
      g.arc(0, 0, rad, 0, 7);
      g.stroke();
    }
    for (let i = 0; i < 72; i++) {
      const a = (i * Math.PI) / 36,
        l = i % 6 ? 10 : 24;
      g.lineWidth = i % 6 ? 1.5 : 3;
      g.beginPath();
      g.moveTo(230 * Math.cos(a), 230 * Math.sin(a));
      g.lineTo((230 - l) * Math.cos(a), (230 - l) * Math.sin(a));
      g.stroke();
    }
    const k = 3 + Math.floor(r() * 3) * 2;
    g.lineWidth = 2.5;
    for (const off of [0, Math.PI / k]) {
      g.beginPath();
      for (let i = 0; i <= k; i++) {
        const a = off + (i * 2 * Math.PI) / k - Math.PI / 2;
        g[i ? "lineTo" : "moveTo"](176 * Math.cos(a), 176 * Math.sin(a));
      }
      g.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.2,
        rad = 204;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(rad * Math.cos(a), rad * Math.sin(a), 13, 0, 7);
      g.stroke();
      if (i % 2) {
        g.beginPath();
        g.arc(rad * Math.cos(a), rad * Math.sin(a), 4, 0, 7);
        g.fill();
      } else {
        g.beginPath();
        g.moveTo(rad * Math.cos(a) - 8, rad * Math.sin(a));
        g.lineTo(rad * Math.cos(a) + 8, rad * Math.sin(a));
        g.moveTo(rad * Math.cos(a), rad * Math.sin(a) - 8);
        g.lineTo(rad * Math.cos(a), rad * Math.sin(a) + 8);
        g.stroke();
      }
    }
    g.lineWidth = 4;
    g.beginPath();
    g.arc(0, -8, 30, 0, 7);
    g.stroke();
    g.beginPath();
    g.moveTo(0, 22);
    g.lineTo(0, 66);
    g.moveTo(-18, 46);
    g.lineTo(18, 46);
    g.stroke();
    g.beginPath();
    g.arc(0, -56, 22, 0.25, Math.PI - 0.25);
    g.stroke();
  });
}
const GLYPHS = [glyphTex(601), glyphTex(613), glyphTex(617)];
// Nodo de juicio: cristales en jaula de bronce; encima aparece el círculo de cómputo cuando la máquina piensa ahí.
function mind(pos, s = 1, { glyph = true, light = false } = {}) {
  mesh(new THREE.CylinderGeometry(0.12 * s, 0.2 * s, 0.14 * s, 14), M.bronze).position.copy(pos).y -= 0.36 * s;
  for (let k = 0; k < 3; k++) {
    const t = mesh(new THREE.TorusGeometry(0.34 * s, 0.018 * s, 6, 28), M.bronze);
    t.position.copy(pos);
    t.rotation.set(k === 2 ? Math.PI / 2 : 0, k * 1.571, 0);
  }
  const mat = new THREE.MeshStandardMaterial({
    color: ALC.eter.clone().multiplyScalar(0.45),
    emissive: ALC.eter,
    emissiveIntensity: 0.3,
    roughness: 0.12,
    metalness: 0,
    flatShading: true,
    envMapIntensity: 1.2,
  });
  const g = DG();
  g.position.copy(pos);
  [
    [0, 0, 0, 0.13, 2.2, 0, 0],
    [0.12, -0.06, 0.05, 0.075, 2.0, 0.5, 0.3],
    [-0.1, -0.08, -0.07, 0.065, 1.9, -0.4, -0.5],
  ].forEach(([x, y, z, r, sy, rz, rx]) => {
    const c = mesh(new THREE.OctahedronGeometry(r * s, 0).scale(1, sy, 1), mat, g, false);
    c.position.set(x * s, y * s, z * s);
    c.rotation.set(rx, 0, rz);
  });
  let gl = null;
  if (glyph) {
    gl = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7 * s, 1.7 * s).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        map: GLYPHS[minds.length % 3],
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        color: ALC.eter.clone().multiplyScalar(1.5),
        fog: false,
      }),
    );
    gl.position.copy(pos).y += 0.62 * s;
    gl.userData.keep = true;
    gl.renderOrder = 6;
    scene.add(gl);
  }
  const pl = light ? new THREE.PointLight(0xa070ff, 0, 6, 2) : null;
  if (pl) {
    pl.position.copy(pos);
    scene.add(pl);
  }
  const it = { pos, want: 0, level: 0, mat, g, gl, pl };
  minds.push(it);
  return it;
}
function alchemyPlant({ at, face, toward, labels = true }) {
  const f = face.clone().setY(0).normalize(),
    rg = V3(-f.z, 0, f.x),
    center = at.clone().add(V3(0, 1.75, 0));
  const tA = at.clone().addScaledVector(f, -2.5).addScaledVector(rg, -1.25),
    tB = at.clone().addScaledVector(f, -2.5).addScaledVector(rg, 1.25);
  const oA = alchTank(tA, ALC.azogue, "AZOGUE", toward, { metal: 0.85 }),
    oB = alchTank(tB, ALC.azufre, "AZUFRE", toward, {});
  const reactor = alchReactor(center);
  [
    [oA, -1, ALC.azogue],
    [oB, 1, ALC.azufre],
  ].forEach(([o, s, col]) => {
    const inlet = center
      .clone()
      .addScaledVector(rg, s * 0.5)
      .addScaledVector(f, -0.42)
      .add(V3(0, 0.5, 0));
    liquidPipe(
      [
        o.clone().add(V3(0, -0.1, 0)),
        o
          .clone()
          .add(V3(0, -0.5, 0))
          .addScaledVector(f, 0.5),
        inlet
          .clone()
          .addScaledVector(f, -0.7)
          .add(V3(0, 0.45, 0)),
        inlet,
      ],
      col,
    );
    handwheel(
      o
        .clone()
        .add(V3(0, -0.35, 0))
        .addScaledVector(f, 0.3)
        .addScaledVector(rg, s * 0.2),
      rg.clone().multiplyScalar(s),
      0.16,
    );
  });
  if (labels)
    sign(
      "FUSIÓN",
      at
        .clone()
        .addScaledVector(f, 1.25)
        .add(V3(0, 0.42, 0)),
      at
        .clone()
        .addScaledVector(f, 9)
        .add(V3(0, 1.4, 0)),
      1.0,
    );
  REACTOR = reactor;
  return { reactor, out: reactor.top, f, rg };
}
tickers.push((dt, S) => {
  let demand = 0;
  conduits.forEach((it) => {
    it.level += (it.want - it.level) * (1 - Math.exp(-dt / 0.4));
    demand = Math.max(demand, it.level);
    if (!S.calm) it.t = (it.t + (dt * (0.5 + 1.6 * it.level)) / it.len) % 1;
    const m = new THREE.Matrix4(),
      sc = 0.35 + 0.9 * it.level;
    for (let j = 0; j < it.n; j++) {
      const q = it.c.getPointAt((j / it.n + it.t) % 1);
      m.makeScale(sc, sc, sc);
      m.setPosition(q.x, q.y, q.z);
      it.inst.setMatrixAt(j, m);
    }
    it.inst.instanceMatrix.needsUpdate = true;
  });
  minds.forEach((it, k) => {
    it.level += (it.want - it.level) * (1 - Math.exp(-dt / 0.35));
    it.mat.emissiveIntensity = 0.22 + 2.8 * it.level;
    if (!S.calm) it.g.rotation.y += dt * (0.3 + 1.4 * it.level);
    if (it.gl) {
      it.gl.material.opacity = it.level * 0.95;
      if (!S.calm) it.gl.rotation.y += dt * (0.25 + 0.5 * it.level) * (k % 2 ? 1 : -1);
      it.gl.visible = it.level > 0.01;
    }
    if (it.pl) it.pl.intensity = 1.6 * it.level;
  });
  tanks.forEach((tk) => {
    if (!S.calm) tk.t += dt * (0.35 + 1.0 * S.spd);
    const m = new THREE.Matrix4();
    tk.bub.forEach((b, j) => {
      const u = (b.ph + tk.t * b.sp) % 1;
      m.makeScale(b.s, b.s, b.s);
      m.setPosition(tk.x + b.d * Math.cos(b.a + u * 2), tk.y0 + u * tk.hh, tk.z + b.d * Math.sin(b.a + u * 2));
      tk.inst.setMatrixAt(j, m);
    });
    tk.inst.instanceMatrix.needsUpdate = true;
  });
  if (REACTOR) {
    const r = REACTOR;
    r.power += (Math.max(0.15, demand) - r.power) * (1 - Math.exp(-dt / 0.5));
    r.uni.uP.value = r.power;
    if (!S.calm) r.uni.uT.value += dt * (0.5 + 1.2 * r.power);
    r.light.intensity = 0.5 + 1.5 * r.power;
  }
});
let REACTOR = null;
