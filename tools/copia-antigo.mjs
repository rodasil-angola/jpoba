// Guarda as páginas e definições do site antigo fora do repositório público.
import fs from "node:fs"; import path from "node:path"; import { rest, ROOT } from "./wp-api.mjs";
const dir = path.resolve(ROOT, "../../backup-wp-antigo"); fs.mkdirSync(dir, { recursive: true });
const pags = await rest("wp/v2/pages?context=edit&per_page=100&status=any");
const sets = await rest("wp/v2/settings"); const plug = await rest("wp/v2/plugins");
const f = path.join(dir, `paginas-${new Date().toISOString().slice(0, 10)}.json`);
if (fs.existsSync(f)) throw new Error("já existe: " + f);
fs.writeFileSync(f, JSON.stringify({ sets, plug, pags }, null, 1));
for (const p of pags) console.log(p.id, p.status, p.slug, p.template, Object.keys(p.meta || {}).filter(k => k.includes("elementor")).join(","), (p.meta?._elementor_data || "").length);
console.log({ front: sets.show_on_front, id: sets.page_on_front, title: sets.title, desc: sets.description, icon: sets.site_icon });
console.log(plug.map(p => `${p.plugin}:${p.status}`).join("\n"), "\n", f, fs.statSync(f).size);
