// ================= Piezas comunes: camino de la unidad, carteles, lámparas, relojes =================
const waypoints = [],
  tags = [],
  pipeFlag = [],
  dwellAt = [],
  tickers = [];
const push = (p, tag, pipe = false, dwell = 0) => {
  waypoints.push(p);
  tags.push(tag);
  pipeFlag.push(pipe);
  dwellAt.push(dwell);
};
const pol = (r, a, y = 0) => V3(r * Math.cos(a), y, r * Math.sin(a));
const DEG = Math.PI / 180;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => {
  v = clamp01(v);
  return v * v * (3 - 2 * v);
};
function sign(text, pos, toward, w = 1.1, tilt = 0) {
  const g = new THREE.Group();
  g.position.copy(pos);
  g.lookAt(toward);
  g.rotateX(tilt);
  scene.add(g);
  mesh(new THREE.BoxGeometry(w, w * 0.43, 0.04), M.dark, g);
  const pl = mesh(new THREE.PlaneGeometry(w * 0.97, w * 0.41), plaque(text), g, false);
  pl.position.z = 0.023;
  return g;
}
function post(from, to, r = 0.07, mat = M.dark) {
  const st = strut(from, to, r, mat, scene, r * 0.8);
  mesh(new THREE.CylinderGeometry(r * 2.2, r * 2.6, 0.1, 12), M.cast).position.copy(from).y += 0.05;
  return st;
}
function bulb(top, col = 0xffa040, lightOn = false) {
  mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.14, 14), M.dark).position.copy(top).y += 0.05;
  const c = new THREE.Color(col),
    fil = new THREE.Mesh(
      new THREE.TorusGeometry(0.05, 0.012, 6, 14),
      new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(3.2), toneMapped: false }),
    );
  fil.position.copy(top).y += 0.28;
  fil.userData.keep = true;
  scene.add(fil);
  mesh(new THREE.SphereGeometry(0.19, 20, 14).scale(1, 1.25, 1), GLASS, scene, false).position.copy(top).y += 0.3;
  const light = lightOn ? new THREE.PointLight(col, 0.55, 8, 2) : null;
  if (light) {
    light.position.copy(fil.position);
    scene.add(light);
  }
  const it = { fil, light, c, power: 1 };
  tickers.push((dt, S) => {
    const f = (S.calm ? 1 : 0.9 + 0.1 * Math.sin(S.clock * 37 + top.x) * Math.sin(S.clock * 13)) * it.power;
    fil.material.color.copy(c).multiplyScalar(0.04 + 3.1 * f);
    if (light) light.intensity = 0.55 * f;
  });
  return it;
}
function lampPost(foot, h = 1.0, col = 0xffa040, lightOn = false) {
  const top = foot.clone().add(V3(0, h, 0));
  strut(foot, top, 0.045, M.bronze);
  mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.08, 12), M.cast).position.copy(foot).y += 0.04;
  return bulb(top, col, lightOn);
}
function gauge(pos, toward, size = 0.4, fn) {
  const d = new THREE.Group();
  d.position.copy(pos);
  d.lookAt(toward);
  scene.add(d);
  mesh(new THREE.CylinderGeometry(size, size * 1.04, 0.2, 40).rotateX(Math.PI / 2), M.dark, d).position.z = -0.1;
  mesh(new THREE.TorusGeometry(size, 0.05, 12, 44), M.bronze, d);
  mesh(new THREE.CircleGeometry(size - 0.03, 44), DIALMAT, d, false).position.z = 0.005;
  const needle = DG(d);
  needle.position.z = 0.03;
  mesh(new THREE.BoxGeometry(0.026, size * 0.86, 0.012).translate(0, size * 0.3, 0), M.cast, needle, false);
  mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 12).rotateX(Math.PI / 2), M.copper, needle, false);
  mesh(new THREE.CircleGeometry(size - 0.03, 44), GLASS, d, false).position.z = 0.06;
  tickers.push((dt, S) => {
    needle.rotation.z = fn ? fn(S) : 0.9 - 1.5 * S.spd + (S.live ? Math.sin(S.clock * 9 + pos.y) * 0.03 : 0);
  });
  return d;
}
const DIALMAT = new THREE.MeshStandardMaterial({ color: 0xb4aa98, map: dialFace, roughness: 0.8, metalness: 0, envMapIntensity: 0.3 });
function copperPipe(points, r = 0.07, mat = M.copper, every = 0.8) {
  const c = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.25),
    len = c.getLength();
  mesh(new THREE.TubeGeometry(c, Math.round(len * 10) + 8, r, 12, false), mat);
  const n = Math.max(1, Math.round(len / every));
  for (let k = 0; k <= n; k++) {
    const fl = mesh(new THREE.TorusGeometry(r * 1.15, r * 0.42, 8, 16), M.bronze);
    fl.position.copy(c.getPointAt(k / n));
    fl.quaternion.setFromUnitVectors(V3(0, 0, 1), c.getTangentAt(k / n));
  }
  return c;
}
function pedestal(center, r, h, mat = M.bronze, baseY = 0.62) {
  mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.34, h, 20), M.dark).position.set(center.x, baseY + h / 2, center.z);
  mesh(new THREE.CylinderGeometry(r * 0.4, r * 0.46, 0.08, 20), M.cast).position.set(center.x, baseY + 0.04, center.z);
  mesh(new THREE.CylinderGeometry(r, r * 0.92, 0.16, 48), mat).position.set(center.x, baseY + h + 0.08, center.z);
  mesh(new THREE.TorusGeometry(r, 0.05, 10, 48).rotateX(Math.PI / 2), M.copper).position.set(center.x, baseY + h + 0.16, center.z);
  for (let k = 0; k < 10; k++) {
    const t = (k * Math.PI) / 5;
    mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 6), M.cast).position.set(
      center.x + (r - 0.1) * Math.cos(t),
      baseY + h + 0.18,
      center.z + (r - 0.1) * Math.sin(t),
    );
  }
  return baseY + h + 0.16;
}
function handwheel(pos, axis, R = 0.24, parent) {
  const g = DG(parent);
  g.position.copy(pos);
  g.quaternion.setFromUnitVectors(V3(0, 0, 1), axis.clone().normalize());
  mesh(new THREE.TorusGeometry(R, R * 0.13, 10, 28), M.cast, g);
  for (let k = 0; k < 4; k++) {
    const sp = mesh(new THREE.BoxGeometry(R * 2, R * 0.13, R * 0.1), M.cast, g);
    sp.rotation.z = (k * Math.PI) / 4;
  }
  mesh(new THREE.CylinderGeometry(R * 0.2, R * 0.2, R * 0.5, 10).rotateX(Math.PI / 2), M.bronze, g);
  return g;
}
const brickTex = canvasTex(
  512,
  (g, n) => {
    const r = rnd(201);
    g.fillStyle = "#2a1712";
    g.fillRect(0, 0, n, n);
    for (let row = 0; row < 16; row++)
      for (let col = -1; col < 8; col++) {
        const x = col * 64 + (row % 2 ? 32 : 0),
          y = row * 32;
        g.fillStyle = `rgb(${96 + r() * 50},${44 + r() * 22},${30 + r() * 14})`;
        g.fillRect(x + 2, y + 2, 60, 28);
        g.fillStyle = "rgba(20,10,6,.25)";
        for (let k = 0; k < 5; k++) g.fillRect(x + 2 + r() * 54, y + 2 + r() * 24, 3 + r() * 8, 2 + r() * 4);
      }
  },
  1,
);
brickTex.repeat.set(3, 2);
M.brick = new THREE.MeshStandardMaterial({
  color: 0x8e837c,
  map: brickTex,
  bumpMap: brickTex,
  bumpScale: 0.04,
  roughness: 0.9,
  metalness: 0,
  envMapIntensity: 0.15,
});
M.coal = new THREE.MeshStandardMaterial({ color: C(0x16161a), roughness: 0.55, metalness: 0.3, envMapIntensity: 0.5, flatShading: true });
M.ceramic = new THREE.MeshStandardMaterial({ color: C(0xa39c8e), roughness: 0.35, metalness: 0, envMapIntensity: 0.6 });
M.marble = new THREE.MeshStandardMaterial({ color: C(0xb9b6ae), roughness: 0.4, metalness: 0, envMapIntensity: 0.5 });
M.rubber = new THREE.MeshStandardMaterial({ color: C(0x0c0c0e), roughness: 0.8, metalness: 0.1, envMapIntensity: 0.3 });
// Escalera con pasamanos y pasarela: dan la escala humana.
function stairs(from, to, width = 0.8) {
  const d = to.clone().sub(from),
    run = Math.hypot(d.x, d.z),
    n = Math.max(2, Math.round(d.y / 0.19)),
    yaw = Math.atan2(d.x, d.z),
    g = new THREE.Group();
  g.position.copy(from);
  g.rotation.y = yaw;
  scene.add(g);
  for (const sx of [-1, 1]) {
    bar(V3((sx * width) / 2, 0, 0), V3((sx * width) / 2, d.y, run), 0.05, M.cast, g, true, 0.18);
    bar(V3((sx * width) / 2, 1.0, 0), V3((sx * width) / 2, d.y + 1.0, run), 0.035, M.steel, g);
    for (let k = 0; k <= 3; k++)
      bar(V3((sx * width) / 2, (d.y * k) / 3, (run * k) / 3), V3((sx * width) / 2, (d.y * k) / 3 + 1.0, (run * k) / 3), 0.03, M.steel, g);
  }
  for (let k = 1; k <= n; k++) mesh(new THREE.BoxGeometry(width, 0.03, 0.24), M.cast, g).position.set(0, (d.y * k) / n, (run * (k - 0.5)) / n);
  return g;
}
function railing(pts, h = 1.0) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i],
      b = pts[i + 1];
    bar(a.clone().add(V3(0, h, 0)), b.clone().add(V3(0, h, 0)), 0.035, M.steel);
    bar(a.clone().add(V3(0, h * 0.5, 0)), b.clone().add(V3(0, h * 0.5, 0)), 0.025, M.steel);
    bar(a, a.clone().add(V3(0, h, 0)), 0.03, M.steel);
  }
  const l = pts[pts.length - 1];
  bar(l, l.clone().add(V3(0, h, 0)), 0.03, M.steel);
}

// Chispas calientes (de golpe de martillo), aparte de las eléctricas.
const hotMat = new THREE.LineBasicMaterial({ color: new THREE.Color(5, 2.4, 0.6), toneMapped: false });
function makeArc(mat) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(14 * 3), 3));
  const l = new THREE.Line(geo, mat);
  l.frustumCulled = false;
  l.visible = false;
  scene.add(l);
  return l;
}

// Lamparita de estación: apagada antes, encendida cuando la unidad está en esa etapa, tenue cuando ya pasó.
function stageLamp(foot, k, h = 0.9) {
  const it = lampPost(foot, h, 0xffa040, false);
  tickers.push((dt, S) => {
    it.power = S.stage === k ? 1 : S.stage > k || S.done > 0 ? 0.28 : 0.04;
  });
  return it;
}
