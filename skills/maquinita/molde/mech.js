// ================= Mecánica: árboles, cojinetes, poleas, correas y engranajes que de verdad se mueven unos a otros =================
// TH es el ángulo del cigüeñal de la máquina de vapor. Todo lo que gira es una fracción fija de TH.
let TH = 0;
const spins = [],
  belts = [];
const DG = (parent) => {
  const g = new THREE.Group();
  g.userData.dyn = true;
  (parent || scene).add(g);
  return g;
};
const dynm = (m) => {
  m.userData.dyn = true;
  return m;
};
M.steel = metal(metalMap("#8d9399", "rgba(18,20,24,.08)", "rgba(255,255,255,.06)", "rgba(120,70,30,.05)", 67), 0xffffff, 0.42);
M.cast = metal(metalMap("#2c2a2e", "rgba(6,6,8,.10)", "rgba(120,116,130,.05)", "rgba(110,60,30,.10)", 71), 0xffffff, 0.85, 0.85);
function wheelGeo(radius, thick, spokes = 4, teeth = true, hole = 0) {
  const n = Math.max(8, Math.round((2 * Math.PI * radius) / PITCH)),
    shape = new THREE.Shape(),
    w = (2 * Math.PI) / n;
  if (teeth)
    for (let i = 0; i < n; i++) {
      const a = i * w;
      [
        [radius - TOOTH, 0.2],
        [radius, 0.33],
        [radius, 0.67],
        [radius - TOOTH, 0.8],
      ].forEach(([r, f], k) => shape[i || k ? "lineTo" : "moveTo"](r * Math.cos(a + f * w), r * Math.sin(a + f * w)));
    }
  else shape.absarc(0, 0, radius, 0, Math.PI * 2, false);
  shape.closePath();
  const rimIn = radius - (teeth ? TOOTH : 0) - Math.max(0.06, radius * 0.13);
  if (hole > 0) {
    const h = new THREE.Path();
    h.absarc(0, 0, hole, 0, Math.PI * 2, true);
    shape.holes.push(h);
  } else if (radius > 0.3 && spokes > 0) {
    const inner = Math.max(0.1, radius * 0.26),
      gap = 0.1 / rimIn;
    for (let k = 0; k < spokes; k++) {
      const a0 = (k * 2 * Math.PI) / spokes + gap,
        a1 = ((k + 1) * 2 * Math.PI) / spokes - gap,
        h = new THREE.Path();
      h.absarc(0, 0, rimIn, a0, a1, false);
      h.absarc(0, 0, inner, a1 - gap * 0.6, a0 + gap * 0.6, true);
      h.closePath();
      shape.holes.push(h);
    }
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thick,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 1,
    curveSegments: 18,
  });
  geo.translate(0, 0, -thick / 2);
  return { geo, n };
}
// Un árbol entre dos puntos. Su eje es el Z local; gira k veces por vuelta de cigüeñal.
function Shaft(a, b, r = 0.08, k = 1, hidden = false) {
  const dir = b.clone().sub(a),
    len = dir.length();
  dir.normalize();
  const outer = new THREE.Group();
  outer.position.copy(a);
  outer.quaternion.setFromUnitVectors(V3(0, 0, 1), dir);
  scene.add(outer);
  outer.updateMatrixWorld(true);
  const g = DG(outer);
  if (!hidden) {
    mesh(new THREE.CylinderGeometry(r, r, len, 18).rotateX(Math.PI / 2).translate(0, 0, len / 2), M.steel, g);
    mesh(new THREE.BoxGeometry(r * 0.55, r * 0.4, len * 0.985).translate(0, r * 0.95, len / 2), M.cast, g, false);
  }
  const rec = { o: g, ax: "z", k, ph: 0 };
  spins.push(rec);
  const e1 = V3(1, 0, 0).applyQuaternion(outer.quaternion),
    e2 = V3(0, 1, 0).applyQuaternion(outer.quaternion);
  return { g, outer, a, b, dir, len, r, rec, e1, e2, at: (z) => a.clone().addScaledVector(dir, z) };
}
function collarOn(S, z, mat = M.cast) {
  mesh(new THREE.CylinderGeometry(S.r * 1.7, S.r * 1.7, 0.09, 16).rotateX(Math.PI / 2).translate(0, 0, z), mat, S.g);
  mesh(new THREE.BoxGeometry(0.035, 0.05, 0.035).translate(0, S.r * 1.75, z), M.steel, S.g, false);
}
// Cojinete de pie sobre pedestal de fundición (para árboles horizontales). floorY es dónde apoya.
function bearing(S, z, floorY = 0) {
  const o = S.outer,
    h = o.localToWorld(V3(0, 0, z)).y - floorY,
    r = S.r;
  mesh(new THREE.CylinderGeometry(r * 2.1, r * 2.1, 0.26, 16).rotateX(Math.PI / 2).translate(0, 0, z), M.cast, o);
  mesh(new THREE.BoxGeometry(r * 6.4, r * 1.3, 0.22).translate(0, -r * 2.2, z), M.cast, o);
  for (const sx of [-1, 1]) mesh(new THREE.CylinderGeometry(0.03, 0.03, r * 2.4, 6).translate(sx * r * 2.5, -r * 1.3, z), M.steel, o, false);
  mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.1, 8).translate(0, r * 2.5, z), M.bronze, o, false);
  if (h > r * 4) {
    const top = -r * 2.85,
      bot = -h;
    for (const sx of [-1, 1]) {
      const leg = mesh(new THREE.BoxGeometry(0.1, top - bot + 0.02, 0.18), M.cast, o);
      leg.position.set(sx * (r * 2.2 + (top - bot) * 0.11), (top + bot) / 2, z);
      leg.rotation.z = sx * 0.2;
    }
    mesh(new THREE.BoxGeometry(r * 5 + (top - bot) * 0.5, 0.07, 0.34).translate(0, bot + 0.035, z), M.cast, o);
    if (top - bot > 0.7) mesh(new THREE.BoxGeometry(r * 4 + (top - bot) * 0.22, 0.07, 0.14).translate(0, (top + bot) / 2, z), M.cast, o);
  }
}
function pulleyOn(S, z, R, w = 0.22, mat = M.cast) {
  const { geo } = wheelGeo(R, w * 0.5, R > 0.3 ? 5 : 0, false);
  geo.translate(0, 0, z);
  mesh(geo, mat, S.g);
  mesh(new THREE.CylinderGeometry(R, R, w, 36, 1, true).rotateX(Math.PI / 2).translate(0, 0, z), mat, S.g).material = mat;
  mesh(new THREE.CylinderGeometry(S.r * 2, S.r * 2, w * 1.25, 14).rotateX(Math.PI / 2).translate(0, 0, z), M.cast, S.g);
  return { S, z, R, w, c: S.at(z) };
}
const beltTex = canvasTex(256, (g, n) => {
  g.fillStyle = "#2a1d14";
  g.fillRect(0, 0, n, n);
  const r = rnd(401);
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(${60 + r() * 50},${38 + r() * 30},${20 + r() * 16},.25)`;
    g.fillRect(r() * n, r() * n, 6 + r() * 40, 2 + r() * 3);
  }
  for (let x = 0; x < n; x += 64) {
    g.fillStyle = "rgba(190,150,100,.55)";
    for (let y = 24; y < n; y += 40) g.fillRect(x + 4, y, 10, 5);
  }
  g.fillStyle = "rgba(0,0,0,.45)";
  g.fillRect(0, 0, n, 14);
  g.fillRect(0, n - 14, n, 14);
  g.fillStyle = "rgba(220,190,140,.8)";
  g.fillRect(118, 20, 6, n - 40);
  g.fillRect(130, 20, 6, n - 40);
});
// Correa abierta entre dos poleas de ejes paralelos. Fija la velocidad del árbol conducido.
function belt(pA, pB) {
  const S = pA.S,
    d = pB.c.clone().sub(pA.c),
    dx = d.dot(S.e1),
    dy = d.dot(S.e2),
    dist = Math.hypot(dx, dy),
    beta = Math.atan2(dy, dx),
    gam = Math.acos((pA.R - pB.R) / dist);
  const pts = [],
    add = (cx, cy, R, a) => pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
  for (let i = 0; i <= 24; i++) add(0, 0, pA.R + 0.012, beta + gam + ((2 * Math.PI - 2 * gam) * i) / 24);
  for (let i = 0; i <= 16; i++) add(dx, dy, pB.R + 0.012, beta - gam + (2 * gam * i) / 16);
  pts.push(pts[0]);
  const w = Math.min(pA.w, pB.w) * 0.8,
    pos = [],
    uv = [],
    idx = [];
  let s = 0;
  pts.forEach(([x, y], i) => {
    if (i) s += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
    for (const sg of [-1, 1]) {
      const q = pA.c
        .clone()
        .addScaledVector(S.e1, x)
        .addScaledVector(S.e2, y)
        .addScaledVector(S.dir, (sg * w) / 2);
      pos.push(q.x, q.y, q.z);
      uv.push(s / 1.6, sg > 0 ? 1 : 0);
    }
    if (i) {
      const k = (i - 1) * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const tex = beltTex.clone();
  tex.needsUpdate = true;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.2, color: 0xb0a090 }),
  );
  m.castShadow = true;
  m.receiveShadow = true;
  m.userData.keep = true;
  scene.add(m);
  pB.S.rec.k = ((pA.S.rec.k * pA.R) / pB.R) * (pA.S.dir.dot(pB.S.dir) > 0 ? 1 : -1);
  belts.push({ tex, rec: pA.S.rec, R: pA.R });
}
function gearOn(S, z, R, mat = M.bronze, spokes = 4, thick = 0.12) {
  const { geo, n } = wheelGeo(R, thick, spokes);
  geo.translate(0, 0, z);
  mesh(geo, mat, S.g);
  mesh(
    new THREE.CylinderGeometry(Math.max(0.07, R * 0.17), Math.max(0.08, R * 0.2), thick + 0.1, 16).rotateX(Math.PI / 2).translate(0, 0, z),
    M.cast,
    S.g,
  );
  return { S, z, R, n, c: S.at(z) };
}
const meshDist = (RA, RB) => RA + RB - TOOTH * 0.8;
// Engrane recto exterior: fija relación y fase del conducido para que los dientes calcen.
function drive(gA, gB) {
  const d = gB.c.clone().sub(gA.c),
    al = Math.atan2(d.dot(gA.S.e2), d.dot(gA.S.e1));
  gB.al = al;
  gB.from = gA;
  gB.S.rec.k = (-gA.S.rec.k * gA.n) / gB.n;
  gB.S.rec.ph = al + Math.PI + Math.PI / gB.n - ((gA.S.rec.ph - al) * gA.n) / gB.n;
}
// Para pares movidos a mano (no por el cigüeñal): recalcula la fase del conducido, o la del motor si se fijó la del conducido.
const syncGear = (gB) => {
  const gA = gB.from;
  gB.S.rec.ph = gB.al + Math.PI + Math.PI / gB.n - ((gA.S.rec.ph - gB.al) * gA.n) / gB.n;
};
const backGear = (gB) => {
  const gA = gB.from;
  gA.S.rec.ph = gB.al - ((gB.S.rec.ph - gB.al - Math.PI - Math.PI / gB.n) * gB.n) / gA.n;
};
// Corona de clavijas y linterna: el par en ángulo recto de los molinos antiguos.
function faceGearOn(S, z, R, n, side = 1, mat = M.wood) {
  mesh(new THREE.CylinderGeometry(R, R, 0.12, 40).rotateX(Math.PI / 2).translate(0, 0, z), mat, S.g);
  mesh(new THREE.TorusGeometry(R, 0.035, 8, 40).translate(0, 0, z), M.cast, S.g);
  mesh(new THREE.CylinderGeometry(R * 0.28, R * 0.32, 0.22, 16).rotateX(Math.PI / 2).translate(0, 0, z), M.cast, S.g);
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8)
        .rotateX(Math.PI / 2)
        .translate((R - 0.09) * Math.cos(a), (R - 0.09) * Math.sin(a), z + side * 0.15),
      M.bronze,
      S.g,
    );
  }
  return { S, z, R, n, side };
}
function lanternOn(S, z, R, n, len = 0.3) {
  for (const s of [-1, 1])
    mesh(new THREE.CylinderGeometry(R + 0.06, R + 0.06, 0.05, 20).rotateX(Math.PI / 2).translate(0, 0, z + (s * len) / 2), M.cast, S.g);
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    mesh(new THREE.CylinderGeometry(0.032, 0.032, len, 8).rotateX(Math.PI / 2).translate(R * Math.cos(a), R * Math.sin(a), z), M.bronze, S.g);
  }
  return { S, z, R, n };
}
const driveFace = (lan, face, sign = 1) => {
  face.S.rec.k = (sign * lan.S.rec.k * lan.n) / face.n;
};
// Varilla que une dos puntos móviles: se recoloca en cada cuadro.
function Rod(r, mat = M.steel, r2) {
  const m = mesh(new THREE.CylinderGeometry(r2 ?? r, r, 1, 12), mat);
  dynm(m);
  return m;
}
const _up = V3(0, 1, 0);
function setRod(m, A, B) {
  const d = B.clone().sub(A),
    len = d.length() || 1e-6;
  m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(_up, d.multiplyScalar(1 / len));
  m.scale.set(1, len, 1);
}
function updateMech() {
  for (const s of spins) s.o.rotation[s.ax] = s.k * TH + s.ph;
  for (const b of belts) b.tex.offset.x = -((b.rec.k * TH + b.rec.ph) * b.R) / 1.6;
}
// Unifica toda la geometría quieta por material: de miles de piezas sueltas a unas pocas mallas.
function bake() {
  scene.updateMatrixWorld(true);
  const buckets = new Map(),
    kill = [];
  const isDyn = (o) => {
    for (let q = o; q; q = q.parent) if (q.userData.dyn || q.userData.keep || q.visible === false) return true;
    return false;
  };
  scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || isDyn(o)) return;
    const key = o.material.uuid + "|" + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + "|" + o.renderOrder;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(o);
  });
  let before = 0,
    after = 0;
  buckets.forEach((list) => {
    if (list.length < 2) return;
    before += list.length;
    const geos = list.map((o) => {
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      if (!g.attributes.normal) g.computeVertexNormals();
      if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
      g.clearGroups();
      return g;
    });
    const merged = THREE.BufferGeometryUtils.mergeBufferGeometries(geos, false);
    if (!merged) return;
    const m = new THREE.Mesh(merged, list[0].material);
    m.castShadow = list[0].castShadow;
    m.receiveShadow = list[0].receiveShadow;
    m.renderOrder = list[0].renderOrder;
    m.userData.keep = true;
    scene.add(m);
    after++;
    list.forEach((o) => {
      o.parent.remove(o);
      o.geometry.dispose();
    });
    geos.forEach((g) => g.dispose());
  });
  return [before, after];
}
