// Inicia Next.js (dev | start) leyendo el puerto del servidor desde .env.local
// (variable FRONTEND_PORT), de modo que no quede escrito en el código ni en package.json.
// Funciona igual en Windows, Linux y macOS.
import { readFileSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const comando = process.argv[2];

if (!["dev", "start"].includes(comando)) {
  console.error('Uso: node scripts/next-con-env.mjs <dev|start>');
  process.exit(1);
}

function leerEnv(archivo) {
  const vars = {};
  if (!existsSync(archivo)) return vars;
  for (const linea of readFileSync(archivo, "utf8").split(/\r?\n/)) {
    const m = linea.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && !linea.trim().startsWith("#")) vars[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return vars;
}

const puerto = process.env.FRONTEND_PORT || leerEnv(path.join(root, ".env.local")).FRONTEND_PORT;
if (!puerto) {
  console.error(
    "Falta FRONTEND_PORT en frontend/.env.local.\n" +
      "Copie .env.example como .env.local y ajuste los valores."
  );
  process.exit(1);
}

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");
const hijo = spawn(process.execPath, [nextBin, comando, "-p", puerto], { cwd: root, stdio: "inherit" });
hijo.on("exit", (codigo) => process.exit(codigo ?? 0));
for (const senal of ["SIGINT", "SIGTERM"]) process.on(senal, () => hijo.kill(senal));
