const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const wrap = document.querySelector(".stage");
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
const QUALITY = { test: window.__Q === "test" };
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY.test ? 1 : 1.5));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
wrap.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x100c1c).convertSRGBToLinear();
scene.fog = new THREE.Fog(new THREE.Color(0x100c1c).convertSRGBToLinear(), 28, 60);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
const HOME = { pos: V3(13.5, 9.6, 17.5), target: V3(0, 4.7, 0) };
camera.position.copy(HOME.pos);
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.target.copy(HOME.target);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 1.5;
controls.maxPolarAngle = Math.PI * 0.9;
controls.maxDistance = 90;
controls.screenSpacePanning = true;

// Texturas hechas en el momento: nada se carga de afuera.
function rnd(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
function canvasTex(size, paint, repeat = 1, color = true) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  paint(c.getContext("2d"), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (color) t.encoding = THREE.sRGBEncoding;
  return t;
}
function metalMap(base, darks, lights, verdigris, seed) {
  return canvasTex(
    512,
    (g, n) => {
      const r = rnd(seed);
      g.fillStyle = base;
      g.fillRect(0, 0, n, n);
      const blot = (color, count, lo, hi) => {
        for (let i = 0; i < count; i++) {
          g.fillStyle = color;
          g.beginPath();
          g.ellipse(r() * n, r() * n, lo + r() * hi, lo + r() * hi * 0.6, r() * 3, 0, 7);
          g.fill();
        }
      };
      blot(darks, 900, 2, 26);
      blot(lights, 500, 1, 14);
      blot(verdigris, 70, 3, 22);
      for (let i = 0; i < 260; i++) {
        g.strokeStyle = "rgba(20,10,4,.07)";
        g.lineWidth = 0.6;
        g.beginPath();
        const x = r() * n,
          y = r() * n;
        g.moveTo(x, y);
        g.lineTo(x + (r() - 0.5) * 90, y + (r() - 0.5) * 12);
        g.stroke();
      }
    },
    2,
  );
}
const roughMap = canvasTex(
  512,
  (g, n) => {
    const r = rnd(7);
    g.fillStyle = "#8a8a8a";
    g.fillRect(0, 0, n, n);
    for (let i = 0; i < 2600; i++) {
      const v = 70 + Math.floor(r() * 150);
      g.fillStyle = `rgba(${v},${v},${v},.10)`;
      g.beginPath();
      g.ellipse(r() * n, r() * n, 2 + r() * 22, 2 + r() * 12, r() * 3, 0, 7);
      g.fill();
    }
  },
  2,
  false,
);
const bumpMap = canvasTex(
  512,
  (g, n) => {
    const r = rnd(19);
    g.fillStyle = "#808080";
    g.fillRect(0, 0, n, n);
    for (let i = 0; i < 900; i++) {
      const v = 96 + Math.floor(r() * 64),
        x = r() * n,
        y = r() * n,
        rad = 6 + r() * 20,
        gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(${v},${v},${v},.55)`);
      gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = `rgba(20,20,20,${0.25 + r() * 0.5})`;
      g.beginPath();
      g.arc(r() * n, r() * n, 0.5 + r() * 1.6, 0, 7);
      g.fill();
    }
    for (let i = 0; i < 120; i++) {
      g.strokeStyle = "rgba(30,30,30,.35)";
      g.lineWidth = 0.7;
      g.beginPath();
      const x = r() * n,
        y = r() * n;
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 70, y + (r() - 0.5) * 70);
      g.stroke();
    }
  },
  2,
  false,
);
const metal = (map, color, rough, metalness = 0.9) =>
  new THREE.MeshStandardMaterial({
    map,
    color,
    roughness: rough,
    roughnessMap: roughMap,
    bumpMap,
    bumpScale: 0.004,
    metalness,
    envMapIntensity: 0.7,
  });
const M = {
  bronze: metal(metalMap("#b98f52", "rgba(70,40,14,.07)", "rgba(255,220,150,.06)", "rgba(70,150,128,.10)", 11), 0xc4b8a8, 0.7),
  dark: metal(metalMap("#7a5730", "rgba(30,16,6,.09)", "rgba(210,160,90,.05)", "rgba(60,140,120,.12)", 23), 0xffffff, 0.8),
  copper: metal(metalMap("#b9683f", "rgba(60,22,8,.08)", "rgba(255,190,150,.06)", "rgba(80,170,150,.14)", 37), 0xc2b0a6, 0.68),
  patina: metal(metalMap("#4f9484", "rgba(20,50,44,.10)", "rgba(170,230,215,.07)", "rgba(150,100,50,.10)", 41), 0xffffff, 1.0, 0.55),
  iron: metal(metalMap("#3a363f", "rgba(8,8,10,.10)", "rgba(130,125,140,.05)", "rgba(110,60,30,.08)", 53), 0xffffff, 0.9, 0.9),
  wood: new THREE.MeshStandardMaterial({
    map: canvasTex(
      512,
      (g, n) => {
        const r = rnd(5);
        g.fillStyle = "#4a2f1c";
        g.fillRect(0, 0, n, n);
        for (let i = 0; i < 420; i++) {
          g.strokeStyle = `rgba(${20 + r() * 40},${10 + r() * 20},5,${0.08 + r() * 0.12})`;
          g.lineWidth = 0.5 + r() * 2.5;
          g.beginPath();
          const y = r() * n;
          g.moveTo(0, y);
          g.bezierCurveTo(n * 0.3, y + (r() - 0.5) * 16, n * 0.6, y + (r() - 0.5) * 16, n, y + (r() - 0.5) * 10);
          g.stroke();
        }
      },
      2,
    ),
    roughness: 0.72,
    metalness: 0,
  }),
  paper: new THREE.MeshStandardMaterial({ color: 0xe6d8b4, roughness: 0.9, metalness: 0 }),
  glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(0x2fe6c8).multiplyScalar(2.6), toneMapped: false }),
  gem: new THREE.MeshBasicMaterial({ color: new THREE.Color(0x8f6bff).multiplyScalar(2.2), toneMapped: false }),
};
M.slate = new THREE.MeshStandardMaterial({
  map: canvasTex(512, (g, n) => {
    const r = rnd(61);
    g.fillStyle = "#23262c";
    g.fillRect(0, 0, n, n);
    for (let i = 0; i < 3000; i++) {
      const v = 22 + Math.floor(r() * 40);
      g.fillStyle = `rgba(${v},${v + 4},${v + 8},.14)`;
      g.beginPath();
      g.ellipse(r() * n, r() * n, 1 + r() * 14, 1 + r() * 5, r() * 3, 0, 7);
      g.fill();
    }
    g.translate(n / 2, n / 2);
    g.strokeStyle = "rgba(200,170,110,.5)";
    g.lineWidth = 2;
    for (let k = 0; k < 60; k++) {
      const a = (k * Math.PI) / 30;
      g.beginPath();
      g.moveTo(232 * Math.cos(a), 232 * Math.sin(a));
      g.lineTo((k % 5 ? 222 : 206) * Math.cos(a), (k % 5 ? 222 : 206) * Math.sin(a));
      g.stroke();
    }
  }),
  bumpMap,
  bumpScale: 0.008,
  roughness: 0.7,
  metalness: 0.15,
  envMapIntensity: 0.5,
});
M.slate.map.repeat.set(1, 1);
const GLASS = new THREE.MeshPhysicalMaterial({
  color: 0xeaf6f2,
  transmission: 1,
  thickness: 0.06,
  ior: 1.45,
  roughness: 0.03,
  metalness: 0,
  envMapIntensity: 1.1,
  clearcoat: 1,
  clearcoatRoughness: 0.03,
  specularIntensity: 1,
});
const shadow = (m, cast = true) => {
  m.castShadow = cast;
  m.receiveShadow = true;
  return m;
};
const mesh = (geo, mat, parent, cast = true) => {
  const m = shadow(new THREE.Mesh(geo, mat), cast);
  (parent || scene).add(m);
  return m;
};
function strut(a, b, radius, mat, parent, r2) {
  const d = b.clone().sub(a),
    m = mesh(new THREE.CylinderGeometry(r2 ?? radius, radius, d.length(), 14), mat, parent);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize());
  return m;
}

// Engranajes de placa fina con dientes triangulares y ventanas caladas, como los del mecanismo de Anticitera.
const PITCH = 0.15,
  TOOTH = 0.085;
function gearGeo(radius, thick = 0.11, spokes = 4) {
  const n = Math.max(8, Math.round((2 * Math.PI * radius) / PITCH)),
    shape = new THREE.Shape(),
    w = (2 * Math.PI) / n;
  for (let i = 0; i < n; i++) {
    const a = i * w;
    [
      [radius - TOOTH, 0.2],
      [radius, 0.33],
      [radius, 0.67],
      [radius - TOOTH, 0.8],
    ].forEach(([r, f], k) => shape[i || k ? "lineTo" : "moveTo"](r * Math.cos(a + f * w), r * Math.sin(a + f * w)));
  }
  shape.closePath();
  if (radius > 0.34) {
    const inner = Math.max(0.12, radius * 0.26),
      outer = radius - TOOTH - Math.max(0.06, radius * 0.13),
      gap = 0.11 / outer;
    for (let k = 0; k < spokes; k++) {
      const a0 = (k * 2 * Math.PI) / spokes + gap,
        a1 = ((k + 1) * 2 * Math.PI) / spokes - gap,
        hole = new THREE.Path();
      hole.absarc(0, 0, outer, a0, a1, false);
      hole.absarc(0, 0, inner, a1 - gap * 0.6, a0 + gap * 0.6, true);
      hole.closePath();
      shape.holes.push(hole);
    }
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thick,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 14,
  });
  geo.translate(0, 0, -thick / 2);
  return { geo, n };
}
const gears = [];
// Un engranaje en el plano XY del grupo padre. «from» es el engranaje que lo mueve; el engrane sale exacto.
function addGear(parent, radius, mat, x, y, z, from, spokes = 4) {
  const { geo, n } = gearGeo(radius, 0.11, spokes),
    g = new THREE.Group();
  g.position.set(x, y, z);
  g.userData.dyn = true;
  parent.add(g);
  mesh(geo, mat, g);
  const hubR = Math.max(0.07, radius * 0.17);
  mesh(new THREE.CylinderGeometry(hubR, hubR * 1.15, 0.2, 20).rotateX(Math.PI / 2), M.dark, g);
  mesh(new THREE.CylinderGeometry(hubR * 0.6, hubR * 0.6, 0.27, 6).rotateX(Math.PI / 2), M.iron, g);
  if (radius > 0.55)
    for (let k = 0; k < 6; k++) {
      const t = (k * Math.PI) / 3 + 0.5;
      mesh(new THREE.SphereGeometry(0.03, 8, 6), M.dark, g).position.set(
        (radius - TOOTH - 0.06) * Math.cos(t),
        (radius - TOOTH - 0.06) * Math.sin(t),
        0.062,
      );
    }
  mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.3, 10).rotateX(Math.PI / 2), M.iron, g);
  const item = { g, n, radius, from, alpha: from ? Math.atan2(y - from.g.position.y, x - from.g.position.x) : 0, angle: 0 };
  gears.push(item);
  return item;
}
const meshOf = (a, radius, dirDeg) => {
  const d = a.radius + radius - TOOTH * 0.8,
    r = (dirDeg * Math.PI) / 180;
  return [a.g.position.x + d * Math.cos(r), a.g.position.y + d * Math.sin(r)];
};
function turnGears(phi) {
  for (const g of gears) {
    g.angle = g.from ? g.alpha + Math.PI + Math.PI / g.n - ((g.from.angle - g.alpha) * g.from.n) / g.n : phi * (g.rate || 1);
    g.g.rotation.z = g.angle;
  }
}

function ribbon(points, width, height) {
  const pos = [],
    idx = [],
    up = V3(0, 0, 1);
  points.forEach((p, i) => {
    const t = points[Math.min(points.length - 1, i + 1)]
        .clone()
        .sub(points[Math.max(0, i - 1)])
        .normalize(),
      side = up
        .clone()
        .cross(t)
        .multiplyScalar(width / 2);
    for (const [s, h] of [
      [-1, 0],
      [-1, 1],
      [1, 1],
      [1, 0],
    ])
      pos.push(p.x + side.x * s, p.y + side.y * s, p.z + h * height);
    if (i) {
      const a = (i - 1) * 4,
        b = i * 4;
      for (let k = 0; k < 3; k++) idx.push(a + k, b + k, a + k + 1, b + k, b + k + 1, a + k + 1);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  const flatGeo = geo.toNonIndexed();
  flatGeo.computeVertexNormals();
  const uv = new Float32Array(flatGeo.attributes.position.count * 2);
  for (let i = 0; i < uv.length; i += 2) {
    uv[i] = flatGeo.attributes.position.array[(i / 2) * 3] * 0.4;
    uv[i + 1] = flatGeo.attributes.position.array[(i / 2) * 3 + 1] * 0.4;
  }
  flatGeo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return flatGeo;
}
function plaque(text) {
  const tex = canvasTex(512, (g, n) => {
    g.fillStyle = "#5d4122";
    g.fillRect(0, 0, n, n);
    g.strokeStyle = "#e3bf7a";
    g.lineWidth = 6;
    g.strokeRect(14, 150, n - 28, 212);
    g.lineWidth = 2;
    g.strokeRect(26, 162, n - 52, 188);
    g.fillStyle = "#f0d596";
    g.font = "600 74px Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, n / 2, 260, n - 70);
  });
  tex.repeat.set(1, 0.44);
  tex.offset.set(0, 0.28);
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, metalness: 0.3, envMapIntensity: 0.5 });
}
const dialFace = canvasTex(512, (g, n) => {
  g.fillStyle = "#e7dabb";
  g.fillRect(0, 0, n, n);
  g.translate(n / 2, n / 2);
  const r = rnd(97);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = "rgba(120,90,40,.035)";
    g.beginPath();
    g.arc((r() - 0.5) * n, (r() - 0.5) * n, 4 + r() * 30, 0, 7);
    g.fill();
  }
  g.strokeStyle = "#2a1c0c";
  g.fillStyle = "#2a1c0c";
  g.lineWidth = 5;
  g.beginPath();
  g.arc(0, 0, 236, 0, 7);
  g.stroke();
  g.lineWidth = 2;
  g.beginPath();
  g.arc(0, 0, 196, 0, 7);
  g.stroke();
  for (let i = 0; i < 60; i++) {
    const t = (i * Math.PI) / 30;
    g.lineWidth = i % 5 ? 2 : 6;
    g.beginPath();
    g.moveTo(232 * Math.cos(t), 232 * Math.sin(t));
    g.lineTo((i % 5 ? 214 : 200) * Math.cos(t), (i % 5 ? 214 : 200) * Math.sin(t));
    g.stroke();
  }
  g.font = "600 46px Georgia, serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((t, i) => {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    g.fillText(t, 158 * Math.cos(a), 158 * Math.sin(a));
  });
});
dialFace.repeat.set(1, 1);
const sparkMat = new THREE.LineBasicMaterial({ color: new THREE.Color(0.5, 0.72, 1).multiplyScalar(5), toneMapped: false });
const newArc = () => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(14 * 3), 3));
  const l = new THREE.Line(geo, sparkMat);
  l.frustumCulled = false;
  scene.add(l);
  return l;
};
const zapRnd = rnd(131);
function zap(line, A, B, jitter) {
  const arr = line.geometry.attributes.position.array;
  for (let k = 0; k < 14; k++) {
    const u = k / 13,
      j = k && k < 13 ? jitter : 0;
    arr[k * 3] = A.x + (B.x - A.x) * u + (zapRnd() - 0.5) * j;
    arr[k * 3 + 1] = A.y + (B.y - A.y) * u + (zapRnd() - 0.5) * j;
    arr[k * 3 + 2] = A.z + (B.z - A.z) * u + (zapRnd() - 0.5) * j;
  }
  line.geometry.attributes.position.needsUpdate = true;
}
const puffTex = canvasTex(64, (g, n) => {
  const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  gr.addColorStop(0, "rgba(255,255,255,.55)");
  gr.addColorStop(0.5, "rgba(255,255,255,.18)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, n, n);
});
const puffs = Array.from({ length: 46 }, () => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xd8d2cc, transparent: true, opacity: 0, depthWrite: false }));
  sp.visible = false;
  scene.add(sp);
  return { sp, life: 0, max: 1, v: V3(0, 0, 0) };
});
let puffClock = 0;
function puff(at, strong) {
  const it = puffs.find((q) => q.life <= 0);
  if (!it) return;
  it.life = it.max = strong ? 2.6 : 3.4;
  it.sp.position.copy(at);
  it.v.set((zapRnd() - 0.5) * 0.25, strong ? 1.1 : 0.45, (zapRnd() - 0.5) * 0.25);
  it.sp.visible = true;
  it.size = strong ? 0.35 : 0.25;
}
