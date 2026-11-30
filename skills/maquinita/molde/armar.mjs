// armar.mjs: arma una página HTML autosuficiente por cada máquina de maquinas.json que tenga su archivo .js al lado.
// Uso: node armar.mjs [clave]      (sin clave, arma todas)
// Antes, una sola vez, en esta misma carpeta: npm i three@0.147.0
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)),
  T = join(here, "node_modules", "three");
if (!existsSync(T)) {
  console.error("Falta three.js. En esta carpeta: npm i three@0.147.0");
  process.exit(1);
}
const rd = (f) => readFileSync(join(here, f), "utf8");
const lib = (p) => readFileSync(join(T, p), "utf8").replace(/<\/script/gi, "<\\/script");
const libs = [
  "build/three.min.js",
  "examples/js/controls/OrbitControls.js",
  "examples/js/environments/RoomEnvironment.js",
  "examples/js/utils/BufferGeometryUtils.js",
  "examples/js/shaders/CopyShader.js",
  "examples/js/shaders/LuminosityHighPassShader.js",
  "examples/js/postprocessing/EffectComposer.js",
  "examples/js/postprocessing/RenderPass.js",
  "examples/js/postprocessing/ShaderPass.js",
  "examples/js/postprocessing/UnrealBloomPass.js",
]
  .map((p) => `<script>${lib(p)}</script>`)
  .join("\n");
const css = rd("pagina.css");
// Cada módulo queda marcado con una línea //@@ nombre: sirve para recuperar los archivos desde una página ya publicada.
const mark = (f) => `//@@ ${f}\n` + rd(f);
const core = ["core_a.js", "composer.js", "env.js", "mech.js", "common.js", "steam.js", "alch.js", "tesla.js"].map(mark).join("\n");
const M = JSON.parse(rd("maquinas.json")),
  only = process.argv[2];
for (const [key, m] of Object.entries(M)) {
  if (only && only !== key) continue;
  if (!existsSync(join(here, key + ".js"))) {
    console.log("sin archivo:", key + ".js");
    continue;
  }
  const head = `const ETAPAS = ${JSON.stringify(m.etapas)}, ROMANOS = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"], START = ${JSON.stringify(m.start)}, UNIT = ${m.unit}, DURATION = ${m.dur};\n`;
  const script = ("//@@ cabecera\n" + head + core + `\n//@@ ${key}.js\n` + rd(key + ".js") + "\n" + mark("core_b.js")).replace(
    /<\/script/gi,
    "<\\/script",
  );
  const views = (m.views || []).map(([k, t]) => `<button data-act="view-${k}">${t}</button>`).join("");
  const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${m.title}</title>
<style>${css}</style></head><body>
<div class="iso-plate">
  <div class="stage" role="application" aria-label="${m.title} en tres dimensiones. Arrastrá para girar, rueda para acercar, botón derecho o dos dedos para desplazar.">
    <div class="top"><span><b>${m.name}</b> · ${m.sub}</span><span>Arrastrar: girar · Rueda: acercar · Botón derecho: desplazar</span></div>
    <div class="read" data-readout>${m.start}</div>
  </div>
  <div class="bar">
    <button class="go" data-act="start">▶ Arrancar</button><button class="halt" data-act="stop">■ Detener</button><span class="sep"></span>
    <button data-act="prev">◀ Etapa</button><button data-act="next">Etapa ▶</button><span class="sep"></span>
    <button data-act="near">Acercar a la unidad</button><button data-act="home">Vista general</button>${views}<span class="sep"></span>
    <button data-act="quality">Calidad: alta</button>
  </div>
  <div class="note">${m.note}</div>
</div>
${libs}
<script>${script}</script>
</body></html>`;
  writeFileSync(join(here, key + ".html"), html);
  console.log("armada:", key + ".html", (html.length / 1024).toFixed(0), "KB");
}
