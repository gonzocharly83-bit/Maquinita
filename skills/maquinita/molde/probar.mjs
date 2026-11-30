// probar.mjs: abre una página de máquina en Chrome sin cabeza, recorre todo el camino buscando errores y saca capturas.
// Uso: node probar.mjs pagina.html [carpeta] [--rapido]
//   Sin --rapido saca cinco capturas (general, tres junto a la unidad y una desde afuera del galpón): puede tardar unos minutos.
//   Con --rapido hace el recorrido y una sola captura.
// Si no encuentra Chrome ni Chromium, indicar la ruta en la variable CHROME_PATH. Necesita Node 22 o más nuevo.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2),
  rapido = args.includes("--rapido"),
  files = args.filter((a) => !a.startsWith("--"));
if (!files[0]) {
  console.error("Uso: node probar.mjs pagina.html [carpeta] [--rapido]");
  process.exit(2);
}
const page = resolve(files[0]),
  outDir = resolve(files[1] || "capturas");
mkdirSync(outDir, { recursive: true });

function buscarChrome() {
  const c = [
    process.env.CHROME_PATH,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ];
  for (const base of [
    join(homedir(), ".cache/ms-playwright"),
    join(homedir(), "Library/Caches/ms-playwright"),
    join(homedir(), "AppData/Local/ms-playwright"),
  ]) {
    if (!existsSync(base)) continue;
    for (const d of readdirSync(base).sort().reverse())
      for (const sub of ["chrome-linux64/chrome", "chrome-linux/chrome", "chrome-mac/Chromium.app/Contents/MacOS/Chromium", "chrome-win/chrome.exe"])
        c.push(join(base, d, sub));
  }
  return c.filter(Boolean).find((p) => existsSync(p));
}
const bin = buscarChrome();
if (!bin) {
  console.error("No encontré Chrome ni Chromium. Indicá la ruta en CHROME_PATH.");
  process.exit(2);
}
const perfil = mkdtempSync(join(tmpdir(), "maquinita-"));
const chrome = spawn(
  bin,
  [
    "--headless=new",
    ...(process.platform === "linux" ? ["--no-sandbox"] : []),
    "--remote-debugging-port=0",
    `--user-data-dir=${perfil}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--hide-scrollbars",
    "--allow-file-access-from-files",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "about:blank",
  ],
  { stdio: "ignore" },
);
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
const fin = (code) => {
  try {
    chrome.kill("SIGKILL");
  } catch {}
  try {
    rmSync(perfil, { recursive: true, force: true });
  } catch {}
  process.exit(code);
};

let puerto = 0;
for (let k = 0; k < 150 && !puerto; k++) {
  await dormir(100);
  const f = join(perfil, "DevToolsActivePort");
  if (existsSync(f)) puerto = Number(readFileSync(f, "utf8").split("\n")[0]);
}
if (!puerto) {
  console.error("Chrome no arrancó.");
  fin(2);
}
let destino = null;
for (let k = 0; k < 80 && !destino; k++) {
  try {
    destino = (await (await fetch(`http://127.0.0.1:${puerto}/json/list`)).json()).find((t) => t.type === "page");
  } catch {}
  if (!destino) await dormir(100);
}
if (!destino) {
  console.error("Chrome no abrió ninguna pestaña.");
  fin(2);
}
const ws = new WebSocket(destino.webSocketDebuggerUrl);
await new Promise((ok, mal) => {
  ws.onopen = ok;
  ws.onerror = mal;
});
let id = 0;
const espera = new Map(),
  problemas = [];
ws.onmessage = (ev) => {
  const d = JSON.parse(ev.data);
  if (d.id && espera.has(d.id)) {
    const [ok, mal] = espera.get(d.id);
    espera.delete(d.id);
    if (d.error) mal(new Error(d.error.message));
    else ok(d.result);
    return;
  }
  if (d.method === "Runtime.exceptionThrown")
    problemas.push("excepción: " + String(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 500));
  if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error")
    problemas.push(
      "consola: " +
        d.params.args
          .map((a) => a.value ?? a.description ?? "")
          .join(" ")
          .slice(0, 500),
    );
};
const cdp = (method, params = {}) =>
  new Promise((ok, mal) => {
    const n = ++id;
    espera.set(n, [ok, mal]);
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const js = async (expr) => {
  const r = await cdp("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(String(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text));
  return r.result.value;
};
const foto = async (nombre) => {
  await dormir(2500);
  const r = await cdp("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(outDir, nombre), Buffer.from(r.data, "base64"));
  console.log("captura:", join(outDir, nombre));
};

await cdp("Page.enable");
await cdp("Runtime.enable");
await cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false });
await cdp("Page.addScriptToEvaluateOnNewDocument", { source: 'window.__Q = "test";' });
await cdp("Page.navigate", { url: pathToFileURL(page).href });
let lista = false;
for (let k = 0; k < 240 && !lista; k++) {
  await dormir(500);
  try {
    lista = await js("!!(window.__m && window.__m.info)");
  } catch {}
  if (problemas.length && k > 20) break;
}
if (!lista) {
  console.error("La página no llegó a armar la máquina.");
  [...new Set(problemas)].forEach((p) => console.error(" -", p));
  fin(1);
}
console.log("máquina:", await js("JSON.stringify(window.__m.info())"));
await foto("1-general.png");
const pasos = await js(
  "(async () => { const m = window.__m; let n = 0; for (let p = 0; p <= 1.0001; p += 0.04) { m.go(Math.min(1, p)); await new Promise((r) => requestAnimationFrame(() => r())); n++; } m.go(0); return n; })()",
);
console.log("recorrido completo:", pasos, "cuadros");
if (!rapido) {
  let k = 2;
  for (const p of [0.25, 0.6, 0.97]) {
    await js(`window.__m.go(${p})`);
    await dormir(1500);
    await js(
      "(() => { const m = window.__m, u = crystal.position; m.camera.position.set(u.x + 3.2, u.y + 2.0, u.z + 3.8); m.controls.target.copy(u); })()",
    );
    await foto(`${k++}-unidad-${Math.round(p * 100)}.png`);
  }
  await js("(() => { const m = window.__m; m.go(0.5); m.camera.position.set(34, 24, 58); m.controls.target.set(-1, 4, 0); })()");
  await foto("5-desde-afuera.png");
}
if (problemas.length) {
  console.log("PROBLEMAS:");
  [...new Set(problemas)].forEach((p) => console.log(" -", p));
  fin(1);
}
console.log("consola limpia");
fin(0);
