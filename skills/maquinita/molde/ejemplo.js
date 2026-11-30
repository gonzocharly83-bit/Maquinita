// EJEMPLO, la máquina de muestra: un proceso de cuatro etapas (recibir, trabajar, revisar, entregar).
// Es la plantilla para una máquina nueva: usa cada módulo una vez. Vapor = la noria. Electricidad = el electroimán del sello. Alquimia = el cristal que revisa.

// 1) Cámara de inicio y vistas de los botones.
HOME.pos.set(15.5, 8.8, 19.5);
HOME.target.set(-0.6, 2.7, 0);
const VISTAS = {
  maq: [V3(8.6, 6.0, 10.8), V3(0.3, 2.4, -0.6)],
  vapor: [V3(-6.5, 4.4, 9), V3(-11.5, 1.8, -0.5)],
  alq: [V3(4.0, 4.8, 6.8), V3(8.0, 2.6, -1.2)],
  elec: [V3(-3.0, 4.6, 15), V3(-8, 1.9, 7.4)],
};

// 2) Fundación redonda y sala de vapor. S0 es el árbol que reparte el movimiento; sz(x) pasa de una posición x a la distancia sobre el árbol.
const TOPY = foundation(5.2),
  DR = 5.2,
  ZS = 1.0;
const steam = steamHouse({ zS: ZS, shaftTo: -0.6, bear: [4.6, 6.6, 8.3, 10.5], deckR: DR }),
  S0 = steam.S0,
  HS = steam.HS,
  sz = (x) => x - S0.a.x;

// 3) VAPOR. La noria: correa desde el árbol → contraeje → piñón → corona de la rueda. La unidad viaja en la barquilla del aro.
const WY = 2.9,
  WZ = -1.5,
  WR = 1.5,
  WMID = 0.85,
  WS = Shaft(V3(-2.85, WY, WZ), V3(-1.15, WY, WZ), 0.07, 1);
const gW = gearOn(WS, 0.12, 1.0, M.bronze, 6, 0.12),
  dj = V3(0, HS - WY, ZS - WZ)
    .normalize()
    .multiplyScalar(meshDist(1.0, 0.28)),
  JY = WY + dj.y,
  JZ = WZ + dj.z;
const JS = Shaft(V3(-3.3, JY, JZ), V3(-2.5, JY, JZ), 0.05, 1),
  pL = pulleyOn(S0, sz(-3.1), 0.22, 0.22),
  pJ = pulleyOn(JS, 0.2, 0.62, 0.22);
belt(pL, pJ);
const gJ = gearOn(JS, 0.57, 0.28, M.copper, 0, 0.14);
drive(gJ, gW);
const KW = Math.abs(WS.rec.k);
bearing(WS, 0.32, TOPY);
bearing(WS, 1.4, TOPY);
bearing(JS, 0.39, TOPY);
// Lo que gira va dentro del grupo del eje (WS.g), en sus coordenadas: Z es el eje.
mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 24).rotateX(Math.PI / 2).translate(0, 0, WMID), M.dark, WS.g);
for (const z of [WMID - 0.3, WMID + 0.3]) {
  mesh(new THREE.TorusGeometry(WR, 0.045, 8, 90).translate(0, 0, z), M.cast, WS.g);
  for (let k = 0; k < 8; k++) {
    const sp = mesh(new THREE.BoxGeometry(WR - 0.28, 0.04, 0.035).translate((WR + 0.28) / 2, 0, z), M.cast, WS.g);
    sp.rotation.z = (k * Math.PI) / 4 + 0.39;
  }
}
for (let k = 0; k < 8; k++) {
  const a = (k * Math.PI) / 4;
  mesh(new THREE.BoxGeometry(0.05, 0.05, 0.62).translate(WR, 0, WMID).rotateZ(a), M.bronze, WS.g);
  mesh(
    new THREE.TorusGeometry(0.2, 0.028, 8, 20)
      .rotateY(Math.PI / 2)
      .translate(WR, 0, WMID)
      .rotateZ(a),
    k ? M.cast : M.copper,
    WS.g,
  );
}
const WC = WS.at(WMID),
  onWheel = (th) =>
    WC.clone()
      .addScaledVector(WS.e1, WR * Math.cos(th))
      .addScaledVector(WS.e2, WR * Math.sin(th));
sign("II · TRABAJAR", V3(-2.0, TOPY + 0.42, 0.45), V3(-2.0, TOPY + 2.2, 12), 1.25);
stageLamp(V3(-3.6, TOPY, 0.2), 1, 1.0);

// 4) La tolva de entrada, sobre un trípode. De ahí la unidad cae por un caño hasta la noria.
const HOP = V3(-2.0, 4.5, 2.3);
{
  const prof = [
      [0.16, -0.55],
      [0.2, -0.2],
      [0.62, 0.25],
      [0.7, 0.3],
      [0.56, 0.18],
      [0.24, -0.16],
      [0.2, -0.55],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    fm = M.patina.clone();
  fm.side = THREE.DoubleSide;
  mesh(new THREE.LatheGeometry(prof, 40), fm).position.copy(HOP);
  mesh(new THREE.TorusGeometry(0.68, 0.04, 10, 40).rotateX(Math.PI / 2), M.bronze).position.copy(HOP).y += 0.29;
  for (let k = 0; k < 3; k++) {
    const a = k * 2.094 + 0.6;
    strut(
      V3(HOP.x + 0.85 * Math.cos(a), TOPY, HOP.z + 0.85 * Math.sin(a)),
      HOP.clone().add(V3(0.45 * Math.cos(a), 0.05, 0.45 * Math.sin(a))),
      0.05,
      M.cast,
    );
  }
}
sign("I · RECIBIR", V3(HOP.x + 0.2, TOPY + 0.42, HOP.z + 1.1), V3(HOP.x, TOPY + 2.2, 14), 1.2);
stageLamp(V3(HOP.x + 1.15, TOPY, HOP.z + 0.5), 0, 1.0);

// 5) ALQUIMIA. Donde la máquina revisa hay un cristal: mind(). Se enciende con .want (0 a 1). El conducto lo trae desde la planta.
const PED = V3(1.95, 0, -2.25),
  pedTop = pedestal(PED, 0.5, 0.75, M.bronze),
  TRAY = V3(PED.x, pedTop + 0.24, PED.z);
mesh(new THREE.CylinderGeometry(0.17, 0.1, 0.06, 18), M.copper).position.set(PED.x, pedTop + 0.03, PED.z);
post(V3(PED.x + 0.55, TOPY, PED.z - 0.45), V3(PED.x + 0.55, 2.75, PED.z - 0.45), 0.045, M.cast);
bar(V3(PED.x + 0.55, 2.72, PED.z - 0.45), V3(PED.x, 2.72, PED.z), 0.05, M.cast);
const juez = mind(V3(PED.x, 3.0, PED.z), 0.75, { light: true });
const al = alchemyPlant({ at: V3(8.2, 0, -1.2), face: V3(-1, 0, -0.1), toward: V3(14, 6, 18) });
const cJuez = conduit([al.out, V3(6.6, 4.5, -1.6), V3(4.2, 4.3, -2.0), juez.pos.clone().add(V3(0.34, 0.06, 0))], { posts: false });
sign("III · REVISAR", V3(PED.x + 0.2, TOPY + 0.42, PED.z + 0.95), V3(PED.x + 1, TOPY + 2.2, 12), 1.2);
stageLamp(V3(PED.x - 0.9, TOPY, PED.z + 0.3), 2, 1.0);

// 6) ELECTRICIDAD. El sello cuelga de un electroimán; cuando salta la chispa, cae. Lo que se mueve fuera de un eje va en un grupo DG().
const SE = V3(3.3, TOPY, 0.35),
  SEALP = V3(SE.x, TOPY + 0.7, SE.z);
mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.45, 20), M.wood).position.copy(SE).y += 0.225;
for (const sx of [-0.4, 0.4]) bar(SE.clone().add(V3(sx, 0, 0)), SE.clone().add(V3(sx, 1.85, 0)), 0.07, M.cast);
bar(SE.clone().add(V3(-0.4, 1.85, 0)), SE.clone().add(V3(0.4, 1.85, 0)), 0.1, M.cast, scene, true, 0.16);
mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 20), M.winding).position.copy(SE).y += 1.68;
const sello = DG();
mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 10), M.steel, sello).position.y = 0.26;
mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 20), M.copper, sello);
mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 16), M.cast, sello).position.y = 0.46;
const MAG = SE.clone().add(V3(0.4, 2.1, 0));
insulator(MAG, SE.y + 1.9);
const selloArc = makeArc(sparkMat);
sign("IV · ENTREGAR", V3(SE.x + 1.0, TOPY + 0.42, SE.z + 0.2), V3(13, TOPY + 2.2, 6), 1.25);
stageLamp(V3(SE.x + 0.95, TOPY, SE.z - 0.75), 3, 1.0);
// Canaleta y cuenco de salida: la unidad baja sola.
const BOWL = V3(3.75, TOPY + 0.3, 2.05);
bar(V3(3.36, 1.04, 0.72), V3(3.66, 0.9, 1.72), 0.3, M.bronze, scene, true, 0.03);
{
  const cm = M.copper.clone();
  cm.side = THREE.DoubleSide;
  mesh(new THREE.CylinderGeometry(0.42, 0.24, 0.2, 28, 1, true), cm).position.copy(BOWL);
  mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 28), M.copper).position.copy(BOWL).y -= 0.09;
  post(V3(BOWL.x, TOPY, BOWL.z), BOWL.clone().add(V3(0, -0.1, 0)), 0.06, M.cast);
}
sign("SALIDA", V3(BOWL.x + 0.1, TOPY + 0.42, BOWL.z + 0.75), V3(BOWL.x + 1, TOPY + 2.2, 12), 0.95);
// Dínamo, tablero, botellas y bobina; feed() tiende el cable con sus aisladores hasta donde haga falta.
const tes = teslaPlant({
  S0,
  zOn: sz(-8.6),
  dz: 3.3,
  boardAt: V3(-6.9, 0, 6.0),
  jarsAt: V3(-6.3, 0, 8.6),
  coilAt: V3(-10.8, 0, 9.4),
  coilH: 3.4,
  toward: V3(2, 2, 19),
  targets: () => RODS,
});
const RODS = [V3(-8.9, 3.4, 11.6), V3(-13.2, 3.0, 8.0)];
RODS.forEach((q) => {
  post(V3(q.x, 0, q.z), q.clone().add(V3(0, -0.1, 0)), 0.035, M.copper);
  mesh(new THREE.SphereGeometry(0.08, 12, 8), M.copper).position.copy(q);
});
const E1 = V3(-4.6, 4.3, 6.9),
  E2 = V3(-0.8, 4.5, 6.6),
  E3 = V3(3.2, 4.3, 5.6);
tes.feed([E1, E2, E3, MAG], 0.4, () => 0);
const LAMP = V3(4.3, 4.2, 2.6);
post(V3(LAMP.x, TOPY, LAMP.z), LAMP.clone().add(V3(0, 0.36, 0)), 0.05, M.cast);
arcLamp(LAMP, true);
wire(E3, LAMP.clone().add(V3(0, 0.44, 0)), 0.3);
staticSparks([WC.clone().add(V3(0, WR, 0)), HOP.clone().add(V3(0.68, 0.3, 0)), SE.clone().add(V3(-0.4, 1.9, 0))], 2);
stairs(V3(0.4, 0, 6.45), V3(0.35, TOPY, 5.25), 1.0);
railing([24, 40, 56].map((d) => pol(5.1, d * DEG, TOPY)));

// 7) EL CAMINO. push(punto, etapa, caño, espera): la etapa es el índice de ETAPAS (-1 = antes de empezar); «caño» dibuja solo el caño de vidrio;
//    «espera» es cuánto se queda la unidad en ese punto (en metros equivalentes) mientras la estación trabaja.
const WP = {},
  mark = (n) => {
    WP[n] = waypoints.length;
  };
push(HOP.clone().add(V3(0, 0.25, 0)), -1);
push(HOP.clone().add(V3(0, -0.4, 0)), 0);
push(V3(-2.0, 3.8, 1.6), 0, true);
push(V3(-2.0, 3.35, 0.7), 0, true);
push(V3(-2.0, 3.05, 0.25), 0);
const TH0 = Math.PI,
  TURNS = (Math.PI + 0.35) / (2 * Math.PI),
  NSTEP = 13;
mark("board");
for (let j = 0; j <= NSTEP; j++) push(onWheel(TH0 - (j * TURNS * 2 * Math.PI) / NSTEP), 1);
push(V3(-1.85, 2.24, -3.18), 1);
push(V3(-1.2, 2.1, -3.36), 1, true);
push(V3(0.2, 1.97, -3.2), 1, true);
push(V3(1.25, 1.88, -2.78), 1, true);
push(TRAY.clone().add(V3(-0.28, 0.1, -0.3)), 2);
mark("tray");
push(TRAY, 2, false, 4.0);
push(V3(2.35, 1.72, -1.8), 3);
push(V3(2.75, 1.6, -1.1), 3, true);
push(V3(3.05, 1.47, -0.45), 3, true);
push(V3(3.22, 1.38, 0.02), 3);
mark("seal");
push(SEALP, 3, false, 4.5);
push(V3(3.38, 1.26, 0.8), 3);
push(V3(3.64, 1.12, 1.66), 3);
mark("end");
push(BOWL.clone().add(V3(0, 0.12, 0)), 3, false, 2.2);
// Si un mecanismo lleva a la unidad, revsFor elige las vueltas de la máquina de vapor para que vayan juntos.
const revsFor = (Leq) => Leq / (2 * Math.PI * WR * KW);

// 8) LA ANIMACIÓN. Todo sale de S: S.p (avance 0 a 1), S.f (muestra del camino), S.stage, S.dwell (punto donde espera) y S.u (0 a 1 dentro de la espera).
let synced = false;
tickers.push((dt, S) => {
  if (!synced) {
    synced = true;
    WS.rec.ph = TH0 - WS.rec.k * pOfWp(WP.board) * REVS * 2 * Math.PI;
    backGear(gW);
    updateMech();
  }
  juez.want = S.dwell === WP.tray ? 1 : S.stage > 2 ? 0.15 : 0.05;
  cJuez.want = juez.want;
  const iSeal = sampleOfWp(WP.seal),
    cu = S.dwell === WP.seal ? S.u : S.f > iSeal ? 1 : 0,
    drop = smooth((cu - 0.5) / 0.05) * (1 - smooth((cu - 0.8) / 0.14));
  sello.position.set(SE.x, SE.y + 1.42 - 0.44 * drop, SE.z);
  const chispa = S.dwell === WP.seal && cu > 0.45 && cu < 0.53 && !S.calm;
  selloArc.visible = chispa;
  if (chispa) zap(selloArc, MAG, SE.clone().add(V3(0.1, 1.76, 0)), 0.04);
  if (S.dwell === WP.seal && cu > 0.52) S.lift.y = -0.05 * drop;
});
