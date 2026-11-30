// ================= El galpón: nave industrial antigua, con sol entrando por los ventanales =================
const C = (hex) => new THREE.Color(hex).convertSRGBToLinear();
const HALL = { X: 32, Z: 22, eave: 15.5, ridge: 20, sill: 2.6, head: 13.6 };
const SUN = V3(-1, -0.25, -0.18).normalize();
scene.background = C(0x0c0f14);
scene.fog = new THREE.Fog(C(0x1a222c), 30, 120);
const hallG = new THREE.Group();
scene.add(hallG);
// Cáscara del galpón (paredes, hastiales, faldones): cada parte se une en pocas mallas y se deja de dibujar cuando la cámara queda del lado de afuera,
// así se puede alejar la vista sin que la pared frene. Sigue dando sombra aunque no se dibuje.
const SHELLS = [];
let shellList = null;
const hmesh = (geo, mat, cast = true) => {
  const m = mesh(geo, mat, hallG, cast);
  if (shellList) shellList.push(m);
  return m;
};
function shell(outside, build) {
  shellList = [];
  build();
  const list = shellList;
  shellList = null;
  const buckets = new Map(),
    mats = [];
  list.forEach((o) => {
    const key = o.material.uuid + "|" + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(o);
  });
  buckets.forEach((ms) => {
    const geos = ms.map((o) => {
      o.updateMatrix();
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(o.matrix);
      for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
      g.clearGroups();
      return g;
    });
    const mat = ms[0].material.clone(),
      m = new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(geos, false), mat);
    m.castShadow = ms[0].castShadow;
    m.receiveShadow = ms[0].receiveShadow;
    m.userData.keep = true;
    hallG.add(m);
    mats.push(mat);
    ms.forEach((o) => {
      hallG.remove(o);
      o.geometry.dispose();
    });
    geos.forEach((g) => g.dispose());
  });
  SHELLS.push({ outside, mats, hidden: false });
}
function bar(a, b, w, mat, parent, cast = true, d = w) {
  const v = b.clone().sub(a),
    m = mesh(new THREE.BoxGeometry(w, v.length(), d), mat, parent || scene, cast);
  m.position.copy(a).addScaledVector(v, 0.5);
  m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.clone().normalize());
  return m;
}
function blotches(g, n, r, count, alpha, lo = 20, hi = 60, sx = 70, sy = 36) {
  for (let i = 0; i < count; i++) {
    const v = lo + r() * hi;
    g.fillStyle = `rgba(${v},${v},${v + 4},${alpha})`;
    g.beginPath();
    g.ellipse(r() * n, r() * n, 4 + r() * sx, 3 + r() * sy, r() * 3, 0, 7);
    g.fill();
  }
}
const floorTex = canvasTex(2048, (g, n) => {
  const r = rnd(301);
  g.fillStyle = "#67635d";
  g.fillRect(0, 0, n, n);
  for (let x = 0; x < n; x += 256)
    for (let y = 0; y < n; y += 256) {
      const v = r() > 0.5 ? 255 : 0;
      g.fillStyle = `rgba(${v},${v},${v},${0.015 + r() * 0.05})`;
      g.fillRect(x, y, 256, 256);
    }
  blotches(g, n, r, 2600, 0.05);
  blotches(g, n, r, 1400, 0.035, 150, 70, 50, 30);
  g.strokeStyle = "rgba(16,14,12,.85)";
  g.lineWidth = 3;
  for (let k = 0; k <= n; k += 256) {
    g.beginPath();
    g.moveTo(k, 0);
    g.lineTo(k, n);
    g.moveTo(0, k);
    g.lineTo(n, k);
    g.stroke();
  }
  for (let i = 0; i < 30; i++) {
    g.strokeStyle = `rgba(12,10,9,${0.35 + r() * 0.4})`;
    g.lineWidth = 0.8 + r() * 1.8;
    g.beginPath();
    let x = r() * n,
      y = r() * n;
    g.moveTo(x, y);
    for (let k = 0; k < 9 + r() * 10; k++) {
      x += (r() - 0.5) * 90;
      y += (r() - 0.3) * 70;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  for (let i = 0; i < 46; i++) {
    const x = r() * n,
      y = r() * n,
      rad = 20 + r() * 120,
      gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(8,7,6,.5)");
    gr.addColorStop(1, "rgba(8,7,6,0)");
    g.fillStyle = gr;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
});
floorTex.repeat.set(4, 2.75);
const wallTex = canvasTex(1024, (g, n) => {
  const r = rnd(307);
  g.fillStyle = "#5d5c58";
  g.fillRect(0, 0, n, n);
  blotches(g, n, r, 1800, 0.06);
  blotches(g, n, r, 700, 0.04, 150, 70);
  for (let i = 0; i < 90; i++) {
    const x = r() * n,
      y = r() * n * 0.6,
      len = 60 + r() * 380,
      gr = g.createLinearGradient(0, y, 0, y + len);
    gr.addColorStop(0, "rgba(14,12,10,.32)");
    gr.addColorStop(1, "rgba(14,12,10,0)");
    g.fillStyle = gr;
    g.fillRect(x, y, 3 + r() * 14, len);
  }
  g.strokeStyle = "rgba(20,18,16,.35)";
  g.lineWidth = 2;
  for (let y = 0; y < n; y += 128) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(n, y);
    g.stroke();
  }
});
const roofTex = canvasTex(256, (g, n) => {
  g.fillStyle = "#17191c";
  g.fillRect(0, 0, n, n);
  for (let x = 0; x < n; x += 16) {
    const gr = g.createLinearGradient(x, 0, x + 16, 0);
    gr.addColorStop(0, "rgba(0,0,0,.5)");
    gr.addColorStop(0.5, "rgba(90,96,104,.35)");
    gr.addColorStop(1, "rgba(0,0,0,.5)");
    g.fillStyle = gr;
    g.fillRect(x, 0, 16, n);
  }
  const r = rnd(311);
  blotches(g, n, r, 140, 0.12, 60, 50, 30, 16);
});
roofTex.repeat.set(40, 6);
function paneTex(seed, cols, rows, dark) {
  return canvasTex(512, (g, n) => {
    const r = rnd(seed),
      cw = n / cols,
      ch = n / rows;
    g.fillStyle = "#000";
    g.fillRect(0, 0, n, n);
    for (let c = 0; c < cols; c++)
      for (let q = 0; q < rows; q++) {
        const roll = r(),
          v = roll < dark ? 10 + r() * 30 : 185 + r() * 70,
          tint = r();
        g.fillStyle = roll < dark ? `rgb(${v},${v + 4},${v + 10})` : `rgb(${v},${v - tint * 14},${v - tint * 34})`;
        g.fillRect(c * cw + 2, q * ch + 2, cw - 4, ch - 4);
        const gr = g.createRadialGradient((c + 0.5) * cw, (q + 0.5) * ch, cw * 0.15, (c + 0.5) * cw, (q + 0.5) * ch, cw * 0.8);
        gr.addColorStop(0, "rgba(0,0,0,0)");
        gr.addColorStop(1, "rgba(20,14,8,.5)");
        g.fillStyle = gr;
        g.fillRect(c * cw, q * ch, cw, ch);
      }
    const gr = g.createLinearGradient(0, 0, 0, n);
    gr.addColorStop(0, "rgba(0,0,0,0)");
    gr.addColorStop(0.65, "rgba(0,0,0,0)");
    gr.addColorStop(1, "rgba(18,12,6,.55)");
    g.fillStyle = gr;
    g.fillRect(0, 0, n, n);
  });
}
const MAT = {
  floor: new THREE.MeshStandardMaterial({
    map: floorTex,
    bumpMap: floorTex,
    bumpScale: 0.035,
    roughness: 0.8,
    metalness: 0,
    envMapIntensity: 0.35,
    color: 0xa6a29c,
  }),
  wall: new THREE.MeshStandardMaterial({
    map: wallTex,
    bumpMap: wallTex,
    bumpScale: 0.04,
    roughness: 0.95,
    metalness: 0,
    envMapIntensity: 0.12,
    color: 0x9a9894,
  }),
  roof: new THREE.MeshStandardMaterial({
    map: roofTex,
    roughness: 0.9,
    metalness: 0.3,
    envMapIntensity: 0.1,
    side: THREE.DoubleSide,
    shadowSide: THREE.DoubleSide,
  }),
  steel: new THREE.MeshStandardMaterial({ color: C(0x23262b), roughness: 0.75, metalness: 0.7, envMapIntensity: 0.35 }),
  frame: new THREE.MeshStandardMaterial({ color: C(0x101214), roughness: 0.8, metalness: 0.5, envMapIntensity: 0.2 }),
  concrete: new THREE.MeshStandardMaterial({
    map: wallTex,
    bumpMap: wallTex,
    bumpScale: 0.03,
    roughness: 0.92,
    metalness: 0,
    envMapIntensity: 0.15,
    color: 0xb6b2aa,
  }),
  paneSun: new THREE.MeshBasicMaterial({
    map: paneTex(331, 5, 11, 0.04),
    color: new THREE.Color(3.3, 2.5, 1.65),
    toneMapped: false,
    side: THREE.DoubleSide,
    fog: false,
  }),
  paneSky: new THREE.MeshBasicMaterial({
    map: paneTex(337, 5, 11, 0.06),
    color: new THREE.Color(0.4, 0.54, 0.7),
    toneMapped: false,
    side: THREE.DoubleSide,
    fog: false,
  }),
  skylight: new THREE.MeshBasicMaterial({
    map: paneTex(347, 24, 2, 0.1),
    color: new THREE.Color(0.8, 0.98, 1.2),
    toneMapped: false,
    side: THREE.DoubleSide,
    fog: false,
  }),
};
MAT.wall.map = wallTex.clone();
MAT.wall.map.needsUpdate = true;
MAT.wall.map.repeat.set(6, 2);
MAT.wall.bumpMap = MAT.wall.map;
// Piso.
{
  const f = hmesh(new THREE.PlaneGeometry(HALL.X * 2, HALL.Z * 2).rotateX(-Math.PI / 2), MAT.floor, false);
  f.receiveShadow = true;
  const gs = new THREE.Shape();
  gs.moveTo(-320, -320);
  gs.lineTo(320, -320);
  gs.lineTo(320, 320);
  gs.lineTo(-320, 320);
  gs.closePath();
  const gh = new THREE.Path();
  gh.moveTo(-HALL.X, -HALL.Z);
  gh.lineTo(-HALL.X, HALL.Z);
  gh.lineTo(HALL.X, HALL.Z);
  gh.lineTo(HALL.X, -HALL.Z);
  gh.closePath();
  gs.holes.push(gh);
  const out = new THREE.Mesh(new THREE.ShapeGeometry(gs).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C(0x06080b) }));
  out.position.y = -0.02;
  out.userData.keep = true;
  hallG.add(out);
}
// Muros con ventanales de hierro. «along» es el eje por el que corre el muro.
function wall(along, fixed, half, centers, winW, paneMat, sunSide) {
  const out = fixed > 0 ? 1 : -1,
    P = (u, y, d = 0) => (along === "z" ? V3(fixed + d * out, y, u) : V3(u, y, fixed + d * out));
  const box = (u0, u1, y0, y1, depth, mat, cast = true) => {
    const m = hmesh(along === "z" ? new THREE.BoxGeometry(depth, y1 - y0, u1 - u0) : new THREE.BoxGeometry(u1 - u0, y1 - y0, depth), mat, cast);
    m.position.copy(P((u0 + u1) / 2, (y0 + y1) / 2, depth / 2));
    return m;
  };
  box(-half, half, 0, HALL.sill, 0.9, MAT.wall);
  box(-half, half, HALL.head, HALL.eave, 0.9, MAT.wall);
  box(-half, half, HALL.sill - 0.12, HALL.sill, 1.3, MAT.concrete).position.add(P(0, 0, -0.4).sub(P(0, 0, 0)));
  const cs = [...centers].sort((a, b) => a - b);
  let edge = -half;
  cs.forEach((c) => {
    if (c - winW / 2 > edge + 0.01) box(edge, c - winW / 2, HALL.sill, HALL.head, 0.8, MAT.wall);
    edge = c + winW / 2;
  });
  if (edge < half - 0.01) box(edge, half, HALL.sill, HALL.head, 0.8, MAT.wall);
  const cols = 5,
    rows = 11,
    H = HALL.head - HALL.sill;
  cs.forEach((c) => {
    const pane = hmesh(new THREE.PlaneGeometry(winW, H), paneMat, false);
    pane.receiveShadow = false;
    pane.position.copy(P(c, HALL.sill + H / 2, 0.42));
    if (along === "z") pane.rotation.y = Math.PI / 2;
    for (let k = 0; k <= cols; k++) {
      const u = c - winW / 2 + (k * winW) / cols,
        w = k % cols ? 0.07 : 0.14;
      box(u - w / 2, u + w / 2, HALL.sill, HALL.head, 0.12, MAT.frame, sunSide).position.copy(P(u, HALL.sill + H / 2, 0.3));
    }
    for (let q = 0; q <= rows; q++) {
      const y = HALL.sill + (q * H) / rows,
        w = q % rows ? 0.07 : 0.14;
      box(c - winW / 2, c + winW / 2, y - w / 2, y + w / 2, 0.12, MAT.frame, sunSide).position.copy(P(c, y, 0.3));
    }
  });
}
const SUNWIN = [-13.14, -6.86, -0.58, 5.7, 11.98, 18.26],
  WINW = 4.7;
shell(
  (c) => c.x > HALL.X - 1.3,
  () => wall("z", HALL.X, HALL.Z, SUNWIN, WINW, MAT.paneSun, true),
);
shell(
  (c) => c.x < -HALL.X + 1.3,
  () => wall("z", -HALL.X, HALL.Z, [-15.7, -9.42, -3.14, 3.14, 9.42, 15.7], WINW, MAT.paneSky, false),
);
shell(
  (c) => c.z < -HALL.Z + 1.3,
  () => wall("x", -HALL.Z, HALL.X, [-28.8, -22.4, -16, -9.6, -3.2, 3.2, 9.6, 22.4, 28.8], WINW, MAT.paneSky, false),
);
shell(
  (c) => c.z > HALL.Z - 1.3,
  () => wall("x", HALL.Z, HALL.X, [-28.8, -22.4, -16, -9.6, -3.2, 3.2, 9.6, 16, 22.4, 28.8], WINW, MAT.paneSky, false),
);
// Hastiales y techo a dos aguas, con lucernario en la cumbrera.
for (const sx of [-1, 1])
  shell(
    (c) => sx * c.x > HALL.X - 1.3,
    () => {
      const sh = new THREE.Shape();
      sh.moveTo(-HALL.Z - 0.9, 0);
      sh.lineTo(HALL.Z + 0.9, 0);
      sh.lineTo(0, HALL.ridge - HALL.eave + 0.2);
      sh.closePath();
      const m = hmesh(new THREE.ShapeGeometry(sh), MAT.roof);
      m.rotation.y = Math.PI / 2;
      m.position.set(sx * (HALL.X + 0.45), HALL.eave, 0);
    },
  );
const slope = Math.atan2(HALL.ridge - HALL.eave, HALL.Z),
  slopeLen = Math.hypot(HALL.Z + 1, HALL.ridge - HALL.eave) + 0.6;
for (const sz of [-1, 1])
  shell(
    (c) => HALL.Z * (c.y - HALL.eave) + sz * (HALL.ridge - HALL.eave) * (c.z - sz * HALL.Z) > -24,
    () => {
      const m = hmesh(new THREE.PlaneGeometry(HALL.X * 2 + 2, slopeLen).rotateX(-Math.PI / 2), MAT.roof);
      m.position.set(0, (HALL.eave + HALL.ridge) / 2 + 0.1, (sz * HALL.Z) / 2);
      m.rotation.x = sz * slope;
      const sk = hmesh(new THREE.PlaneGeometry(HALL.X * 2 - 10, 2.4).rotateX(-Math.PI / 2), MAT.skylight, false);
      sk.receiveShadow = false;
      sk.position.set(0, HALL.ridge - 0.62, sz * 2.3);
      sk.rotation.x = sz * slope;
      for (let j = 0; j < 5; j++) {
        const z = (sz * (HALL.Z * (j + 0.6))) / 5.2,
          y = HALL.eave + (HALL.ridge - HALL.eave) * (1 - Math.abs(z) / HALL.Z) - 0.12;
        bar(V3(-HALL.X, y, z), V3(HALL.X, y, z), 0.16, MAT.steel, hallG, false);
      }
    },
  );
// Cerchas, columnas y puente grúa.
for (let x = -28; x <= 28.01; x += 8) {
  const top = (z) => HALL.eave + (HALL.ridge - 0.35 - HALL.eave) * (1 - Math.abs(z) / HALL.Z);
  bar(V3(x, HALL.eave, -HALL.Z + 0.3), V3(x, HALL.eave, HALL.Z - 0.3), 0.24, MAT.steel, hallG, false);
  for (const sz of [-1, 1]) {
    bar(V3(x, HALL.eave + 0.05, sz * (HALL.Z - 0.3)), V3(x, top(0), 0), 0.22, MAT.steel, hallG, false);
    for (let k = 1; k <= 3; k++) {
      const z = (sz * k * HALL.Z) / 4,
        zp = (sz * (k - 1) * HALL.Z) / 4;
      bar(V3(x, HALL.eave, z), V3(x, top(z), z), 0.12, MAT.steel, hallG, false);
      bar(V3(x, HALL.eave, z), V3(x, top(zp), zp), 0.1, MAT.steel, hallG, false);
    }
    const col = hmesh(new THREE.BoxGeometry(0.42, HALL.eave, 0.3), MAT.steel, false);
    col.position.set(x, HALL.eave / 2, sz * (HALL.Z - 0.2));
    hmesh(new THREE.BoxGeometry(0.7, 0.06, 0.6), MAT.steel, false).position.set(x, 0.03, sz * (HALL.Z - 0.3));
    hmesh(new THREE.BoxGeometry(0.5, 0.5, 1.3), MAT.steel, false).position.set(x, 12.0, sz * (HALL.Z - 0.85));
  }
  bar(V3(x, HALL.eave, 0), V3(x, top(0), 0), 0.14, MAT.steel, hallG, false);
}
for (const sz of [-1, 1])
  bar(V3(-HALL.X + 0.5, 12.45, sz * (HALL.Z - 1.4)), V3(HALL.X - 0.5, 12.45, sz * (HALL.Z - 1.4)), 0.36, MAT.steel, hallG, false);
{
  const xc = -21;
  for (const dx of [-0.9, 0.9]) {
    const gdr = hmesh(new THREE.BoxGeometry(0.45, 1.0, (HALL.Z - 1.4) * 2 + 0.6), MAT.steel, false);
    gdr.position.set(xc + dx, 13.2, 0);
  }
  for (const sz of [-1, 1]) hmesh(new THREE.BoxGeometry(3.2, 0.55, 0.6), MAT.steel, false).position.set(xc, 12.9, sz * (HALL.Z - 1.4));
  hmesh(new THREE.BoxGeometry(2.2, 0.6, 1.8), MAT.frame, false).position.set(xc, 13.95, 9);
  bar(V3(xc, 13.6, 9), V3(xc, 9.1, 9), 0.05, MAT.frame, hallG, false);
  hmesh(new THREE.BoxGeometry(0.5, 0.7, 0.3), MAT.frame, false).position.set(xc, 8.8, 9);
  const hook = hmesh(new THREE.TorusGeometry(0.22, 0.05, 8, 20, 4.4), MAT.frame, false);
  hook.position.set(xc, 8.2, 9);
  hook.rotation.z = 2.3;
}
// Portón corredizo, puerta, cañerías de pared, cajones y barriles: dan escala.
{
  const zb = -HALL.Z + 0.08;
  hmesh(new THREE.BoxGeometry(6.0, 5.6, 0.14), MAT.frame, false).position.set(16, 2.8, zb);
  for (let k = 0; k < 7; k++) hmesh(new THREE.BoxGeometry(6.0, 0.08, 0.2), MAT.steel, false).position.set(16, 0.5 + k * 0.8, zb + 0.03);
  hmesh(new THREE.BoxGeometry(13, 0.16, 0.2), MAT.steel, false).position.set(16, 5.75, zb + 0.06);
  hmesh(new THREE.BoxGeometry(1.1, 2.2, 0.1), MAT.frame, false).position.set(-24, 1.1, zb);
  const dl = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 12, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.6, 0.7), toneMapped: false }),
  );
  dl.position.set(-24, 2.75, zb + 0.25);
  hallG.add(dl);
  for (const [y, r, m] of [
    [4.4, 0.13, "copper"],
    [4.85, 0.09, "iron"],
    [5.2, 0.07, "dark"],
  ]) {
    const p = hmesh(new THREE.CylinderGeometry(r, r, HALL.X * 2 - 2, 12).rotateZ(Math.PI / 2), M[m], false);
    p.position.set(0, y, zb + 0.35);
  }
  for (let x = -30; x <= 30; x += 4) hmesh(new THREE.BoxGeometry(0.08, 1.1, 0.4), MAT.steel, false).position.set(x, 4.8, zb + 0.2);
  const rb = rnd(353);
  [
    [-25, 14, 1.2],
    [-23.6, 14.3, 0.9],
    [-25.2, 15.6, 1.0],
    [-24.6, 14.4, 0.8, 1.2],
    [-22.2, 15.4, 1.1],
    [24.5, 15.5, 1.3],
    [26, 14.2, 1.0],
    [25, 15.3, 0.9, 1.3],
  ].forEach(([x, z, s, y0]) => {
    const c = hmesh(new THREE.BoxGeometry(s, s, s), M.wood);
    c.position.set(x, (y0 || 0) + s / 2, z);
    c.rotation.y = rb() * 0.6;
  });
  [
    [23, -15],
    [24.1, -15.4],
    [23.5, -16.3],
    [25.3, -15.9],
    [-27, -3],
  ].forEach(([x, z]) => {
    hmesh(new THREE.CylinderGeometry(0.42, 0.38, 1.1, 18), M.wood).position.set(x, 0.55, z);
    for (const y of [0.2, 0.9]) hmesh(new THREE.TorusGeometry(0.42, 0.025, 6, 20).rotateX(Math.PI / 2), M.iron, false).position.set(x, y, z);
  });
}
// Lámparas colgantes.
[
  [-13, 9],
  [3, 10.5],
  [17, 9],
  [-13, -11],
  [3, -12.5],
  [17, -11],
].forEach(([x, z]) => {
  const y = 10.6;
  bar(V3(x, 15.5, z), V3(x, y + 0.5, z), 0.03, MAT.frame, hallG, false);
  hmesh(new THREE.ConeGeometry(0.55, 0.42, 20, 1, true), MAT.frame, false).position.set(x, y + 0.3, z);
  const d = new THREE.Mesh(
    new THREE.CircleGeometry(0.34, 20).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.55, 0.85), toneMapped: false }),
  );
  d.position.set(x, y + 0.16, z);
  hallG.add(d);
});
// Luz: sol bajo por la derecha, cielo frío de relleno y rebote cálido del piso.
const sun = new THREE.DirectionalLight(0xffd0a0, 3.3);
sun.position.copy(SUN).multiplyScalar(-75);
sun.castShadow = true;
sun.shadow.mapSize.set(QUALITY.test ? 2048 : 4096, QUALITY.test ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 21, bottom: -17, near: 8, far: 150 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.05;
scene.add(sun);
scene.add(sun.target);
scene.add(new THREE.HemisphereLight(0x8fb0d8, 0x2a1d12, 0.42));
const skyFill = new THREE.DirectionalLight(0x9db8dc, 0.6);
skyFill.position.set(-6, 30, 10);
scene.add(skyFill);
const bounce = new THREE.PointLight(0xffb878, 0.85, 46, 1.6);
bounce.position.set(11, 0.8, 1.5);
scene.add(bounce);
// Reflejos: el metal refleja el propio galpón (ventanales, lucernario), no una sala genérica.
{
  hallG.position.y = -4.5;
  hallG.updateMatrixWorld(true);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(90, 24, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.46, 0.5, 0.57), side: THREE.BackSide, fog: false }),
  );
  scene.add(dome);
  const warm = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 36),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.62, 0.36), side: THREE.DoubleSide, fog: false }),
  );
  warm.rotation.x = -Math.PI / 2;
  warm.position.set(8, -4.3, 0);
  scene.add(warm);
  const fogKeep = scene.fog;
  scene.fog = null;
  scene.environment = pmrem.fromScene(scene, 0.03, 0.5, 300).texture;
  scene.fog = fogKeep;
  scene.remove(dome);
  scene.remove(warm);
  hallG.position.y = 0;
  hallG.updateMatrixWorld(true);
}
// Haces de sol: un prisma de luz por cada ventanal, que se apaga hacia el piso.
const shaftMat = new THREE.MeshBasicMaterial({
  vertexColors: true,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  side: THREE.DoubleSide,
  fog: false,
  color: new THREE.Color(1.0, 0.72, 0.42).multiplyScalar(0.05),
});
{
  const pos = [],
    col = [],
    d = SUN.clone().multiplyScalar(1 / -SUN.y);
  SUNWIN.forEach((zc) => {
    const A = [
        [zc - WINW / 2 + 0.2, HALL.sill + 0.3],
        [zc + WINW / 2 - 0.2, HALL.sill + 0.3],
        [zc + WINW / 2 - 0.2, HALL.head - 0.3],
        [zc - WINW / 2 + 0.2, HALL.head - 0.3],
      ].map(([z, y]) => V3(HALL.X - 0.5, y, z)),
      B = A.map((q) => q.clone().addScaledVector(d, q.y));
    for (let k = 0; k < 4; k++) {
      const a0 = A[k],
        a1 = A[(k + 1) % 4],
        b0 = B[k],
        b1 = B[(k + 1) % 4];
      for (const [q, c] of [
        [a0, 1],
        [a1, 1],
        [b1, 0.12],
        [a0, 1],
        [b1, 0.12],
        [b0, 0.12],
      ]) {
        pos.push(q.x, q.y, q.z);
        col.push(c, c, c);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, shaftMat);
  m.userData.keep = true;
  m.renderOrder = 5;
  m.frustumCulled = false;
  scene.add(m);
}
// Polvo flotando dentro de los haces.
const inShaft = (q) => {
  const s = (HALL.X - 0.5 - q.x) / -SUN.x,
    y = q.y - SUN.y * s,
    z = q.z - SUN.z * s;
  return y > HALL.sill + 0.3 && y < HALL.head - 0.3 && SUNWIN.some((zc) => Math.abs(z - zc) < WINW / 2 - 0.2);
};
const DUST = 900,
  dustPos = new Float32Array(DUST * 3),
  dustSeed = rnd(71);
for (let i = 0, guard = 0; i < DUST && guard < 60000; guard++) {
  const q = V3(-16 + dustSeed() * 46, 0.2 + dustSeed() * 9.5, -16 + dustSeed() * 34);
  if (!inShaft(q)) continue;
  dustPos[i * 3] = q.x;
  dustPos[i * 3 + 1] = q.y;
  dustPos[i * 3 + 2] = q.z;
  i++;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
const dust = new THREE.Points(
  dustGeo,
  new THREE.PointsMaterial({
    map: canvasTex(32, (g, n) => {
      const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, n, n);
    }),
    color: new THREE.Color(1.5, 1.2, 0.85),
    size: 0.045,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  }),
);
dust.frustumCulled = false;
scene.add(dust);
// Fundación de máquina: zócalo de hormigón, bancada de hierro y cubierta de bronce.
function foundation(r) {
  mesh(new THREE.CylinderGeometry(r + 0.95, r + 1.05, 0.22, 12), MAT.concrete).position.y = 0.11;
  mesh(new THREE.CylinderGeometry(r + 0.45, r + 0.62, 0.3, 12), M.wood).position.y = 0.36;
  mesh(new THREE.CylinderGeometry(r + 0.66, r + 0.7, 0.07, 12), M.copper).position.y = 0.255;
  mesh(new THREE.CylinderGeometry(r, r + 0.07, 0.12, 96), M.bronze).position.y = 0.56;
  mesh(new THREE.TorusGeometry(r + 0.3, 0.045, 10, 80).rotateX(Math.PI / 2), M.dark).position.y = 0.5;
  for (let i = 0; i < 24; i++) {
    const t = (i * Math.PI) / 12 + 0.13;
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.07, 6), M.iron).position.set((r + 0.24) * Math.cos(t), 0.53, (r + 0.24) * Math.sin(t));
  }
  for (const rr of [r - 0.3, r * 0.62])
    mesh(new THREE.TorusGeometry(rr, 0.012, 6, 120).rotateX(Math.PI / 2), M.dark, scene, false).position.y = 0.625;
  return 0.62;
}
