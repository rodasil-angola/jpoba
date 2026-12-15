// Monta o protótipo estático da JPOBA a partir das secções modulares.
// Uso: node build.mjs
//   src/sections/<pagina>/NN-nome.html -> secções autocontidas (coláveis num bloco HTML do WordPress)
//   site/                              -> protótipo navegável
//   wp-blocks/<pagina>/NN-nome.html    -> as mesmas secções com as macros expandidas
import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const SRC = path.join(ROOT, "src");
const OUT = path.join(ROOT, "site");
const WP = path.join(ROOT, "wp-blocks");
const SITE = "https://jpoba.ao";

const pages = JSON.parse(fs.readFileSync(path.join(SRC, "pages.json"), "utf8"));
const dados = JSON.parse(fs.readFileSync(path.join(SRC, "produtos.json"), "utf8"));
const PRECOS = JSON.parse(fs.readFileSync(path.join(SRC, "opcoes.json"), "utf8")).mostrar_precos; // false: nenhum preço sai para o site
const read = (p) => fs.readFileSync(path.join(SRC, p), "utf8");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const kz = (n) => (n == null ? "Sob consulta" : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."));
const porId = Object.fromEntries(dados.produtos.map((p) => [p.id, p]));

const ICONS = {
  seta: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" stroke-width="2"/></svg>',
  lupa: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" stroke="currentColor" stroke-width="2"/><path d="m13 13 5.5 5.5" stroke="currentColor" stroke-width="2"/></svg>',
  fechar: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m2 2 12 12M14 2 2 14" stroke="currentColor" stroke-width="2"/></svg>',
  mail: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2" y="4" width="16" height="12" stroke="currentColor" stroke-width="2"/><path d="m2.5 5 7.5 6 7.5-6" stroke="currentColor" stroke-width="2"/></svg>',
  whats: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z"/></svg>',
};

const cartao = (p) =>
  `<article class="rd-prod" data-rd-produto data-cat="${p.categoria}">` +
  `<div class="rd-prod__img"><img src="${esc(p.imagem)}" alt="${esc(p.nome)}" width="480" height="480" loading="lazy" decoding="async"></div>` +
  `<h3 class="rd-prod__nome">${esc(p.nome)}</h3>` +
  (PRECOS ? `<p class="rd-prod__preco"><b>${kz(p.preco_kz)}</b>${p.preco_kz != null ? " Kz" : ""}</p>` : "") +
  `<div class="rd-prod__acao"><span class="rd-qtd"><button type="button" data-rd-q-d="-1" aria-label="Menos">−</button><input type="number" min="1" max="9999" value="1" inputmode="numeric" data-rd-q aria-label="Quantidade de ${esc(p.nome)}"><button type="button" data-rd-q-d="1" aria-label="Mais">+</button></span>` +
  `<button type="button" class="rd-prod__add" data-rd-add="${esc(p.id)}"><span data-rd-rotulo>Adicionar</span></button></div></article>`;

// Destaques da página inicial: um a dois por categoria, escolhidos à mão
const DESTAQUES_IDS = (fs.existsSync(path.join(SRC, "destaques.json")) ? JSON.parse(read("destaques.json")) : null)
  || dados.categorias.map((c) => dados.produtos.find((p) => p.categoria === c.id).id).concat(dados.produtos[10].id);
// Órbita do heliponto: 8 artigos à volta do círculo
const ORBITA_IDS = DESTAQUES_IDS.slice(0, 8);

function orbita() {
  const n = ORBITA_IDS.length, r = 31.5; // raio em % do quadrado
  return ORBITA_IDS.map((id, i) => {
    const p = porId[id]; if (!p) return "";
    const a = (i / n) * 2 * Math.PI - Math.PI / 2;
    const x = (50 + r * Math.cos(a)).toFixed(2), y = (50 + r * Math.sin(a)).toFixed(2);
    return `<div class="rd-orbita__item" style="--x:${x}%;--y:${y}%"><div><button type="button" class="rd-orbita__btn" data-rd-add="${esc(p.id)}" aria-label="Juntar à cotação: ${esc(p.nome)}${PRECOS ? `, ${kz(p.preco_kz)} Kz` : ""}"><img src="${esc(p.imagem)}" alt="" width="480" height="480"${i > 3 ? ' loading="lazy"' : ""}><span class="rd-orbita__dica">${esc(p.nome)}${PRECOS ? ` · ${kz(p.preco_kz)} Kz` : ""}</span></button></div></div>`;
  }).join("");
}
const categorias = () => dados.categorias.map((c) => `<a href="catalogo.html#${c.id}"><b>${String(c.total).padStart(2, "0")}</b><span>${esc(c.nome)}</span></a>`).join("");

function macros(html) {
  return html
    .replace(/\{\{SE_PRECOS\}\}([\s\S]*?)\{\{\/SE_PRECOS\}\}/g, (_, t) => (PRECOS ? t : ""))
    .replace(/\{\{ICON (\w+)\}\}/g, (_, n) => ICONS[n] || "")
    .replace(/\{\{ORBITA\}\}/g, orbita)
    .replace(/\{\{CATEGORIAS\}\}/g, categorias)
    .replace(/\{\{DESTAQUES\}\}/g, () => DESTAQUES_IDS.map((id) => porId[id] && cartao(porId[id])).join(""))
    .replace(/\{\{YEAR\}\}/g, String(new Date().getFullYear()));
}

const VERSAO = Date.now().toString(36); // evita cache antigo no navegador
fs.mkdirSync(path.join(OUT, "assets/css"), { recursive: true });
fs.mkdirSync(path.join(OUT, "assets/js"), { recursive: true });
fs.cpSync(path.join(SRC, "assets/img"), path.join(OUT, "assets/img"), { recursive: true });
fs.cpSync(path.join(SRC, "assets/produtos"), path.join(OUT, "assets/produtos"), { recursive: true });
fs.copyFileSync(path.join(SRC, "tokens.css"), path.join(OUT, "assets/css/tokens.css"));
fs.copyFileSync(path.join(SRC, "base.css"), path.join(OUT, "assets/css/base.css"));
fs.copyFileSync(path.join(SRC, "main.js"), path.join(OUT, "assets/js/main.js"));
// Dados do catálogo num ficheiro JS: funciona também aberto em file:// (sem fetch)
const slim = { categorias: dados.categorias, produtos: dados.produtos.map(({ id, nome, categoria, preco_kz, unidade, imagem }) => ({ id, nome, categoria, preco_kz: PRECOS ? preco_kz : null, unidade, imagem })) };
fs.writeFileSync(path.join(OUT, "assets/js/produtos.js"), `window.RD_PRECOS=${PRECOS};window.RD_PRODUTOS=${JSON.stringify(slim)};\n`);

const head = read("partials/head.html");
const header = macros(read("partials/header.html"));
const footer = macros(read("partials/footer.html"));
const manifest = { gerado: new Date().toISOString(), global: ["src/tokens.css", "src/base.css", "src/main.js", "src/partials/header.html", "src/partials/footer.html", "site/assets/js/produtos.js"], paginas: [] };

for (const p of pages) {
  const dir = path.join(SRC, "sections", p.slug);
  if (!fs.existsSync(dir)) { console.warn(`(sem secções: ${p.slug})`); continue; }
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".html")).sort();
  const sections = files.map((f) => macros(fs.readFileSync(path.join(dir, f), "utf8")));
  fs.mkdirSync(path.join(WP, p.slug), { recursive: true });
  files.forEach((f, i) => fs.writeFileSync(path.join(WP, p.slug, f), sections[i]));

  const h = head.replaceAll("{{TITLE}}", esc(p.title)).replaceAll("{{DESC}}", esc(p.description))
    .replaceAll("{{FILE}}", p.file === "index.html" ? "" : p.file).replaceAll("{{SITE}}", SITE).replaceAll("{{SLUG}}", p.slug);
  const hd = header.replace(`data-page="${p.slug}" `, `data-page="${p.slug}" aria-current="page" `);
  const doc = `${h}${hd}<main id="conteudo">\n${sections.join("\n")}\n</main>\n${footer}<script src="assets/js/produtos.js"></script>\n<script src="assets/js/main.js" defer></script>\n</body>\n</html>\n`;
  fs.writeFileSync(path.join(OUT, p.file), doc.replace(/(assets\/(?:css|js)\/[\w-]+\.(?:css|js))"/g, `$1?v=${VERSAO}"`));
  manifest.paginas.push({ pagina: p.slug, ficheiro: p.file, titulo: p.title, ordem: files.map((f) => ({ arquivo: `src/sections/${p.slug}/${f}`, tipo: "estatica" })) });
}
fs.writeFileSync(path.join(ROOT, "manifest.json"), JSON.stringify(manifest, null, 2));
const kb = (d) => Math.round(fs.readdirSync(d, { recursive: true }).reduce((s, f) => { const st = fs.statSync(path.join(d, f)); return s + (st.isFile() ? st.size : 0); }, 0) / 1024);
console.log(`site/ pronto: ${manifest.paginas.length} páginas, ${dados.produtos.length} produtos, ${kb(OUT)} KB no total`);
