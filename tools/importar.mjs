// Importação inicial: imagens -> Biblioteca de Média, categorias e produtos -> WooCommerce. Pode repetir-se sem duplicar.
// ATENÇÃO: depois da entrega, os produtos são geridos no painel do WordPress. Só cria o que falta; não altera o que existe.
import fs from "node:fs"; import path from "node:path"; import { rest, enviar, lerJson, ROOT } from "./wp-api.mjs";
const MAPA = path.join(ROOT, "wordpress-media.json"); const mapa = lerJson(MAPA, {});
const dados = lerJson(path.join(ROOT, "src/produtos.json")); const destaques = lerJson(path.join(ROOT, "src/destaques.json"));
const nomes = Object.fromEntries(dados.produtos.map((p) => [p.imagem, p.nome]));
for (const id of [1846, 1847, 1848, 1849]) await enviar(`wp/v2/pages/${id}`, { status: "draft" }); // páginas automáticas do WooCommerce
const ficheiros = [];
(function andar(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const c = path.join(d, f.name); f.isDirectory() ? andar(c) : ficheiros.push(c); } })(path.join(ROOT, "src/assets"));
const fila = ficheiros.map((f) => [f, "assets/" + path.relative(path.join(ROOT, "src/assets"), f).replace(/\\/g, "/")]).filter(([, r]) => !mapa[r]);
async function operario() {
  for (let x; (x = fila.shift()); ) {
    const [f, rel] = x, ext = path.extname(f).slice(1).toLowerCase();
    const m = await rest("wp/v2/media", { method: "POST", body: fs.readFileSync(f), headers: { "Content-Type": ext === "png" ? "image/png" : ext === "svg" ? "image/svg+xml" : ext === "webp" ? "image/webp" : "image/jpeg", "Content-Disposition": `attachment; filename="jpoba-${path.basename(f)}"` } });
    await enviar(`wp/v2/media/${m.id}`, { title: nomes[rel] || "JPOBA " + path.basename(f, path.extname(f)), alt_text: nomes[rel] || "" });
    mapa[rel] = { id: m.id, url: m.source_url }; fs.writeFileSync(MAPA, JSON.stringify(mapa, null, 1));
  }
}
await Promise.all([operario(), operario(), operario()]);
console.log("imagens:", Object.keys(mapa).length, "/", ficheiros.length);
const cats = Object.fromEntries((await rest("wc/v3/products/categories?per_page=100")).map((c) => [c.slug, c.id]));
for (const [i, c] of dados.categorias.entries()) if (!cats[c.id]) cats[c.id] = (await enviar("wc/v3/products/categories", { name: c.nome, slug: c.id, menu_order: i + 1 })).id;
const ha = new Set((await rest("wc/v3/products?per_page=100&status=any")).map((p) => p.sku));
const novos = dados.produtos.map((p, i) => ({ name: p.nome, slug: p.id, sku: p.id, type: "simple", status: "publish", regular_price: p.preco_kz == null ? "" : String(p.preco_kz), featured: destaques.includes(p.id), menu_order: i + 1, categories: [{ id: cats[p.categoria] }], images: [{ id: mapa[p.imagem].id }] })).filter((p) => !ha.has(p.sku));
for (let i = 0; i < novos.length; i += 20) {
  const r = await enviar("wc/v3/products/batch", { create: novos.slice(i, i + 20) });
  for (const x of r.create) if (x.error) console.log("ERRO", JSON.stringify(x.error));
}
const fim = await rest("wc/v3/products?per_page=100");
console.log("produtos:", fim.length, "destaques:", fim.filter((p) => p.featured).length, "sem imagem:", fim.filter((p) => !p.images.length).length);
