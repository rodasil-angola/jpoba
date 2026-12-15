// Ligação à REST do jpoba.ao. A autenticação é lida de ~/.claude.json; nenhuma senha fica no projeto.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".claude.json"), "utf8")).mcpServers["solucoes-on-offshore-elementor"];
export const REST = cfg.url.replace(/mcp\/.*$/, "");
export async function rest(rota, opts = {}) {
  const r = await fetch(REST + rota, { ...opts, headers: { Authorization: cfg.headers.Authorization, ...(opts.headers || {}) } });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = { texto: t.slice(0, 300) }; }
  if (!r.ok) throw new Error(`${rota} ${r.status}: ${JSON.stringify(j).slice(0, 400)}`);
  return j;
}
export const enviar = (rota, corpo, metodo = "POST") => rest(rota, { method: metodo, headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
export const lerJson = (f, d) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : d);
