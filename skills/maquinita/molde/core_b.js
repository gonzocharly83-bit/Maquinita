// ================= El viaje de la unidad: camino, esperas, caños de vidrio, hilo, cristal, botones y animación =================
const baked = bake();
camera.position.copy(HOME.pos);
controls.target.copy(HOME.target);
const curve = new THREE.CatmullRomCurve3(waypoints, false, "centripetal");
curve.arcLengthDivisions = 4000;
curve.updateArcLengths();
const SAMPLES = 2400,
  pts = curve.getSpacedPoints(SAMPLES),
  LENGTH = curve.getLength(),
  us = curve.getLengths(4000);
const wpAt = (frac) => {
  let lo = 0,
    hi = us.length - 1;
  const want = frac * LENGTH;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (us[m] < want) lo = m + 1;
    else hi = m;
  }
  return Math.min(tags.length - 1, Math.round((lo / 4000) * (waypoints.length - 1)));
};
const wpOf = Array.from({ length: SAMPLES + 1 }, (_, i) => wpAt(i / SAMPLES)),
  stageOf = wpOf.map((w) => tags[w]);
const sampleOfWp = (w) => Math.min(SAMPLES, (us[Math.round((w / (waypoints.length - 1)) * 4000)] / LENGTH) * SAMPLES);
// Tabla de tiempo: tramos de viaje (largo real) y esperas (largo equivalente).
const segs = [];
let Leq = 0;
{
  const stops = dwellAt
    .map((d, w) => (d > 0 ? { w, i: sampleOfWp(w), d } : null))
    .filter(Boolean)
    .sort((a, b) => a.i - b.i);
  let i0 = 0;
  const travel = (i1) => {
    const len = ((i1 - i0) / SAMPLES) * LENGTH;
    if (len > 1e-6) {
      segs.push({ a: Leq, b: Leq + len, i0, i1, dwell: -1 });
      Leq += len;
    }
    i0 = i1;
  };
  stops.forEach((st) => {
    travel(st.i);
    segs.push({ a: Leq, b: Leq + st.d, i0: st.i, i1: st.i, dwell: st.w });
    Leq += st.d;
  });
  travel(SAMPLES);
}
function where(p) {
  const q = Math.max(0, Math.min(1, p)) * Leq;
  let sg = segs[segs.length - 1];
  for (const s of segs)
    if (q <= s.b) {
      sg = s;
      break;
    }
  const u = (q - sg.a) / (sg.b - sg.a || 1);
  const f0 = sg.i0 + (sg.i1 - sg.i0) * u;
  return { f: typeof warpF === "function" ? warpF(f0) : f0, dwell: sg.dwell, u };
}
function pOfSample(i) {
  for (const s of segs) if (s.dwell < 0 && i >= s.i0 - 1e-6 && i <= s.i1 + 1e-6) return (s.a + ((i - s.i0) / (s.i1 - s.i0 || 1)) * (s.b - s.a)) / Leq;
  return 1;
}
const pOfWp = (w) => pOfSample(sampleOfWp(w));
const stageAtP = (p) => stageOf[Math.round(where(p).f)];
const NST = ETAPAS.length,
  STOPS = [0];
for (let k = 0; k < NST - 1; k++) {
  let a = -1,
    b = -1,
    dw = -1;
  for (let j = 0; j <= 2000; j++) {
    const p = j / 2000,
      w = where(p);
    if (stageOf[Math.round(w.f)] === k) {
      if (a < 0) a = p;
      b = p;
      if (w.dwell >= 0 && dw < 0 && w.u > 0.45) dw = p;
    }
  }
  if (a >= 0) STOPS.push(dw >= 0 ? dw : (a + b) / 2);
}
STOPS.push(1);
const REVS = typeof revsFor === "function" ? revsFor(Leq, LENGTH) : 64;
function glassPipe(i0, i1) {
  const sub = [];
  for (let i = i0; i <= i1; i += 8) sub.push(pts[i]);
  sub.push(pts[i1]);
  if (sub.length < 3) return;
  const c = new THREE.CatmullRomCurve3(sub),
    len = c.getLength();
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(c, Math.max(20, Math.round(len * 14)), 0.2, 16, false), GLASS));
  const count = Math.max(2, Math.round(len / 0.55));
  for (let k = 0; k <= count; k++) {
    const u = k / count,
      end = k === 0 || k === count,
      ring = mesh(new THREE.TorusGeometry(end ? 0.235 : 0.212, end ? 0.05 : 0.026, 10, 28), end ? M.copper : M.bronze);
    ring.position.copy(c.getPointAt(u));
    ring.quaternion.setFromUnitVectors(V3(0, 0, 1), c.getTangentAt(u));
  }
}
{
  let from = -1;
  for (let i = 0; i <= SAMPLES; i++) {
    const on = pipeFlag[wpOf[i]];
    if (on && from < 0) from = i;
    if ((!on || i === SAMPLES) && from >= 0) {
      if (i - from > 30) glassPipe(from + 6, i - 6);
      from = -1;
    }
  }
}
bake();
M.glow.color.copy(new THREE.Color(UNIT.thread).convertSRGBToLinear().multiplyScalar(2.0));
const thread = new THREE.Mesh(new THREE.TubeGeometry(curve, SAMPLES, 0.013, 6, false), M.glow);
thread.geometry.setDrawRange(0, 0);
thread.frustumCulled = false;
scene.add(thread);
const crystal = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.15, 0).scale(1, 1.55, 1),
  new THREE.MeshPhysicalMaterial({
    color: C(UNIT.color),
    emissive: C(UNIT.emissive),
    emissiveIntensity: 1.1,
    roughness: 0.08,
    metalness: 0,
    clearcoat: 1,
    flatShading: true,
  }),
);
scene.add(crystal);
const haloCol = new THREE.Color(UNIT.thread),
  hc = `${Math.round(haloCol.r * 255)},${Math.round(haloCol.g * 255)},${Math.round(haloCol.b * 255)}`;
const halo = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: canvasTex(128, (g, n) => {
      const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
      gr.addColorStop(0, `rgba(${hc},.8)`);
      gr.addColorStop(0.3, `rgba(${hc},.28)`);
      gr.addColorStop(1, `rgba(${hc},0)`);
      g.fillStyle = gr;
      g.fillRect(0, 0, n, n);
    }),
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }),
);
halo.scale.set(1.3, 1.3, 1);
scene.add(halo);
const glowLight = new THREE.PointLight(UNIT.thread, 1.5, 5.5, 2);
scene.add(glowLight);

const readout = document.querySelector("[data-readout]"),
  startBtn = document.querySelector("[data-act=start]"),
  stopBtn = document.querySelector("[data-act=stop]"),
  qBtn = document.querySelector("[data-act=quality]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let p = 0,
  target = null,
  running = false,
  clock = 0,
  last = 0,
  flyCam = null,
  spd = 0,
  light = false;
const SPEED = 1 / DURATION;
function setRunning(on) {
  running = on;
  if (on) {
    target = null;
    if (p >= 1) p = 0;
  }
  startBtn.disabled = on;
  stopBtn.disabled = !on;
}
function label(s) {
  const where_ = p >= 0.999 ? ROMANOS[NST - 1] + " · " + ETAPAS[NST - 1] : s < 0 ? START : ROMANOS[s] + " · " + ETAPAS[s];
  return where_ + (running ? "" : " · detenida");
}
const clampCam = () => {
  const c = camera.position;
  c.x = Math.max(-HALL.X - 34, Math.min(HALL.X + 34, c.x));
  c.z = Math.max(-HALL.Z - 40, Math.min(HALL.Z + 48, c.z));
  c.y = Math.max(0.35, Math.min(52, c.y));
  scene.fog.near = Math.max(30, c.length() - 6);
  scene.fog.far = scene.fog.near + 90;
  SHELLS.forEach((sh) => {
    const h = sh.outside(c);
    if (h !== sh.hidden) {
      sh.hidden = h;
      sh.mats.forEach((m) => {
        m.colorWrite = !h;
        m.depthWrite = !h;
      });
    }
  });
  const t = controls.target;
  t.x = Math.max(-16, Math.min(14, t.x));
  t.z = Math.max(-10, Math.min(10, t.z));
  t.y = Math.max(0.2, Math.min(12, t.y));
};
function frame(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
  last = now;
  clock += dt;
  let moved = 0;
  if (running) {
    const before = p;
    p = Math.min(1, p + dt * SPEED);
    moved = p - before;
    if (p >= 1) setRunning(false);
  } else if (target !== null) {
    const before = p;
    p += (target - p) * (1 - Math.exp(-dt / 0.6));
    if (Math.abs(target - p) < 0.0004) {
      p = target;
      target = null;
    }
    moved = p - before;
  }
  spd += (Math.min(1, Math.abs(moved) / (dt * SPEED)) - spd) * (1 - Math.exp(-dt / 0.6));
  const W = where(p),
    i = Math.min(SAMPLES, Math.round(W.f)),
    i0 = Math.min(SAMPLES, Math.floor(W.f)),
    at = pts[i0].clone().lerp(pts[Math.min(SAMPLES, i0 + 1)], W.f - i0),
    calm = still.matches,
    done = clamp01((p - 0.992) / 0.008);
  TH = p * REVS * 2 * Math.PI;
  updateMech();
  turnGears(TH);
  const S = {
    dt,
    p,
    i,
    f: W.f,
    at,
    dwell: W.dwell,
    u: W.u,
    running,
    calm,
    live: running && !calm,
    clock,
    stage: stageOf[i],
    done,
    spd,
    lift: V3(0, 0, 0),
    hide: 0,
  };
  tickers.forEach((t) => t(dt, S));
  crystal.position.copy(at).add(S.lift);
  crystal.rotation.y = calm ? 0.4 : clock * 0.9;
  crystal.scale.setScalar(1 - S.hide);
  halo.position.copy(crystal.position);
  halo.material.opacity = 1 - S.hide;
  glowLight.position.copy(crystal.position);
  glowLight.intensity = 1.5 * (1 - S.hide);
  {
    const TAIL = typeof HILO === "number" ? HILO : 320,
      from = Math.max(0, i0 - TAIL);
    thread.geometry.setDrawRange(from * 36, (i0 - from) * 36);
  }
  if (!calm) {
    puffs.forEach((q) => {
      if (q.life <= 0) return;
      q.life -= dt;
      const u = 1 - q.life / q.max;
      q.sp.position.addScaledVector(q.v, dt);
      q.v.y *= 1 - dt * 0.5;
      const sc = q.size + u * 1.7;
      q.sp.scale.set(sc, sc, 1);
      q.sp.material.opacity = 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.4);
      if (q.life <= 0) q.sp.visible = false;
    });
    const arr = dustGeo.attributes.position.array;
    for (let k = 0; k < arr.length; k += 3) {
      arr[k + 1] += dt * 0.035;
      arr[k] += dt * 0.012 * Math.sin(clock * 0.3 + k);
      if (arr[k + 1] > 9.8) arr[k + 1] = 0.2;
    }
    dustGeo.attributes.position.needsUpdate = true;
  }
  if (flyCam) {
    flyCam.t = Math.min(1, flyCam.t + dt / 1.0);
    const e = flyCam.t * flyCam.t * (3 - 2 * flyCam.t);
    camera.position.lerpVectors(flyCam.p0, flyCam.p1, e);
    controls.target.lerpVectors(flyCam.t0, flyCam.t1, e);
    if (flyCam.t >= 1) flyCam = null;
  }
  controls.update();
  clampCam();
  const text = label(S.stage);
  if (readout.textContent !== text) readout.textContent = text;
  if (composer) composer.render();
  else renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
function resize() {
  const w = wrap.clientWidth,
    h = wrap.clientHeight;
  renderer.setSize(w, h, false);
  if (composer) {
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
  }
  camera.aspect = w / h;
  camera.fov = w < 560 ? 52 : 38;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(wrap);
resize();
const flyTo = (pos, tgt) => {
  flyCam = { t: 0, p0: camera.position.clone(), p1: pos, t0: controls.target.clone(), t1: tgt };
};
const step = (dir) => {
  setRunning(false);
  const here = target ?? p;
  let k = STOPS.findIndex((s) => s > here + 0.004);
  if (k < 0) k = STOPS.length;
  const to = dir > 0 ? Math.min(STOPS.length - 1, k) : Math.max(0, k - 2 + (STOPS[k - 1] < here - 0.004 ? 1 : 0));
  target = STOPS[to];
};
const VIEWS = typeof VISTAS === "object" ? VISTAS : {};
const acts = {
  start: () => setRunning(true),
  stop: () => setRunning(false),
  prev: () => step(-1),
  next: () => step(1),
  home: () => flyTo(HOME.pos.clone(), HOME.target.clone()),
  near: () => {
    const at = crystal.position.clone(),
      out = at.clone().setY(0);
    if (out.length() < 0.5) out.set(0.6, 0, 0.8);
    out.normalize();
    flyTo(
      at
        .clone()
        .addScaledVector(out, 3.6)
        .add(V3(0, 1.7, 0)),
      at,
    );
  },
  quality: () => {
    light = !light;
    renderer.setPixelRatio(light ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    sun.shadow.mapSize.set(light ? 2048 : 4096, light ? 2048 : 4096);
    if (sun.shadow.map) {
      sun.shadow.map.dispose();
      sun.shadow.map = null;
    }
    GLASS.transmission = light ? 0 : 1;
    GLASS.transparent = light;
    GLASS.opacity = light ? 0.16 : 1;
    GLASS.depthWrite = !light;
    GLASS.needsUpdate = true;
    if (composer && composer.passes[1]) composer.passes[1].enabled = !light;
    qBtn.textContent = light ? "Calidad: liviana" : "Calidad: alta";
    resize();
  },
};
Object.keys(VIEWS).forEach((k) => {
  acts["view-" + k] = () => flyTo(VIEWS[k][0].clone(), VIEWS[k][1].clone());
});
document.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", () => acts[b.dataset.act] && acts[b.dataset.act]()));
addEventListener("keydown", (e) => {
  if (e.target.tagName === "BUTTON") return;
  if (e.key === " ") {
    e.preventDefault();
    setRunning(!running);
  }
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
});
renderer.domElement.addEventListener("pointerdown", () => {
  flyCam = null;
});
setRunning(false);
window.__m = {
  go: (v) => {
    p = v;
  },
  acts,
  camera,
  controls,
  baked,
  info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, Leq, REVS }),
};
requestAnimationFrame(frame);
