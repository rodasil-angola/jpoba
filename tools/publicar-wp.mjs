// Publica o site no WordPress (jpoba.ao) em páginas Elementor Canvas, com widgets HTML editáveis.
//   node build.mjs                          primeiro: expande as secções para wp-blocks/
//   node tools/publicar-wp.mjs enviar [pag] cria o que falta e envia as páginas (todas, se omitido)
//   node tools/publicar-wp.mjs inicio       define a nova página inicial
//   node tools/publicar-wp.mjs rascunho     passa as páginas do site antigo a rascunho (não apaga nada)
import fs from "node:fs";
import path from "node:path";
import { rest, enviar as gravar, lerJson, ROOT } from "./wp-api.mjs";

const BASE = "https://jpoba.ao/";
const IDS = path.join(ROOT, "wordpress-paginas.json");
const media = lerJson(path.join(ROOT, "wordpress-media.json"), {});
const pages = lerJson(path.join(ROOT, "src/pages.json"));
const dados = lerJson(path.join(ROOT, "src/produtos.json"));
const PRECOS = lerJson(path.join(ROOT, "src/opcoes.json")).mostrar_precos;
const destaques = lerJson(path.join(ROOT, "src/destaques.json"));
const ler = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const SLUGS = { index: "inicio", catalogo: "catalogo", servicos: "servicos", empresa: "empresa" };
const TITULOS = { index: "Início", catalogo: "Catálogo", servicos: "Serviços", empresa: "Empresa" };
const ANTIGAS = [1769, 1346, 1114, 687, 14];

const faltam = new Set();
const ligar = (h) => h
  .replace(/assets\/(?:img|produtos)\/[\w./-]+\.(?:webp|png|jpe?g|svg)/g, (a) => media[a]?.url || (faltam.add(a), a))
  .replace(/(["'])(index|catalogo|servicos|empresa)\.html/g, (_, q, p) => q + BASE + (p === "index" ? "" : SLUGS[p] + "/"));

// Cabeçalho e rodapé já expandidos: tirados da página estática montada pelo build.mjs
function partes(p) {
  const doc = ler("site/" + p.file);
  const topo = doc.slice(doc.indexOf('<header class="rd-topo"'), doc.indexOf('<main id="conteudo">'));
  const pe = doc.slice(doc.indexOf('<footer class="rd-rodape"'), doc.indexOf('<script src="assets/js/produtos.js'));
  return { topo, pe };
}

// Neutraliza o tema e o Elementor à volta dos blocos
const CSS_WP = `
.elementor-widget-html, .elementor-widget-html > .elementor-widget-container { width: 100%; max-width: none; margin: 0; padding: 0; }
body.rd .e-con { --gap: 0px; --row-gap: 0px; --column-gap: 0px; display: block; padding: 0; max-width: none; width: 100%; }
body.rd { font-weight: 400; text-align: left; }
body.rd > #masthead, body.rd > #colophon, body.rd > #toTop { display: none !important; } /* cabeçalho e rodapé do site antigo (plugin UAE) */
body.rd #wpadminbar { z-index: 99999; }
`;
const SEM_FOTO = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480"><rect width="480" height="480" fill="#fff"/><g fill="none" stroke="#b9b7aa" stroke-width="10"><rect x="140" y="170" width="200" height="140"/><circle cx="240" cy="240" r="42"/><path d="M195 170l15-28h60l15 28"/></g><text x="240" y="365" text-anchor="middle" font-family="Arial" font-size="24" fill="#6b6a62">Foto em breve</text></svg>');
const FONTES = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@600;700&family=Big+Shoulders+Stencil+Display:wght@700;800&display=swap" rel="stylesheet">';

function blocos(p) {
  const { topo, pe } = partes(p);
  const copia = {
    categorias: dados.categorias,
    produtos: dados.produtos.map(({ id, nome, categoria, preco_kz, unidade, imagem }) => ({ id, nome, categoria, preco_kz: PRECOS ? preco_kz : null, unidade, imagem })),
    destaques: dados.produtos.filter((x) => destaques.includes(x.id)).map((x) => x.id),
  };
  const global = `${FONTES}<style>${ler("src/tokens.css")}\n${ler("src/base.css")}\n${CSS_WP}</style>` +
    `<script data-no-optimize="1">(function(){var d=document.documentElement,r=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(/[?&]motion=full/.test(location.search))r=false;d.classList.add(r?'rd-calmo':'rd-motion');document.querySelectorAll('link[id^=kava-],style[id^=kava-]').forEach(function(e){e.disabled=true;e.remove();});document.body.classList.add('rd');document.body.setAttribute('data-pagina','${p.slug}');})();</script>` +
    `<a class="rd-salto" href="#conteudo">Saltar para o conteúdo</a>\n${topo}`;
  const js = `${pe}<script data-no-optimize="1">window.RD_PRECOS=${PRECOS};window.RD_LOJA="${BASE}wp-json/wc/store/v1/";window.RD_SEM_FOTO="data:image/svg+xml,${SEM_FOTO}";window.RD_PRODUTOS=${JSON.stringify(copia).replace(/</g, "\\u003c")};</script>\n<script data-no-optimize="1">${ler("src/main.js")}</script>`;
  const dir = path.join(ROOT, "wp-blocks", p.slug);
  const seccoes = fs.readdirSync(dir).filter((f) => f.endsWith(".html")).sort().map((f) => [f.replace(".html", ""), fs.readFileSync(path.join(dir, f), "utf8")]);
  return { topo: [["Cabeçalho e estilos", global]], meio: seccoes, pe: [["Rodapé, cotação e script", js]] };
}

async function enviarPaginas(so) {
  const ids = lerJson(IDS, {});
  for (const p of pages) {
    if (so && p.slug !== so) continue;
    const b = blocos(p);
    let n = 0;
    const id = (k) => (p.slug.charCodeAt(0).toString(16) + (++n).toString(16).padStart(3, "0") + k).slice(0, 7).padEnd(7, "0");
    const zero = { unit: "px", top: "0", right: "0", bottom: "0", left: "0", isLinked: true };
    const caixa = (titulo, widgets, extra = {}) => ({
      id: id("c"), elType: "container", isInner: false,
      settings: { content_width: "full", padding: zero, flex_gap: { unit: "px", size: 0, column: "0", row: "0" }, _title: titulo, ...extra },
      elements: widgets.map(([t, html]) => ({ id: id("w"), elType: "widget", widgetType: "html", isInner: false, elements: [], settings: { html: ligar(html), _title: t, _margin: zero } })),
    });
    const arvore = [caixa("Cabeçalho", b.topo), caixa("Conteúdo", b.meio, { html_tag: "main", _element_id: "conteudo" }), caixa("Rodapé", b.pe)];
    if (faltam.size) throw new Error("imagens sem endereço na Média: " + [...faltam].join(", "));
    const json = JSON.stringify(arvore);
    if (/\.html["'#]/.test(json.replace(/https?:[^"' ]+/g, ""))) console.warn("aviso: há ligações .html por converter em", p.slug);
    const corpo = { title: TITULOS[p.slug], slug: SLUGS[p.slug], status: "publish", template: "elementor_canvas", excerpt: p.description, meta: { _elementor_edit_mode: "builder", _elementor_data: json } };
    if (!ids[p.slug]) { ids[p.slug] = (await gravar("wp/v2/pages", { ...corpo, meta: undefined, status: "draft" })).id; fs.writeFileSync(IDS, JSON.stringify(ids, null, 2)); }
    const r = await gravar(`wp/v2/pages/${ids[p.slug]}`, corpo);
    const v = await rest(`wp/v2/pages/${ids[p.slug]}?context=edit&_fields=meta,template,link`);
    if (v.meta._elementor_data !== json) throw new Error(p.slug + ": o conteúdo gravado não coincide");
    console.log(p.slug, "→", r.id, v.link, v.template, Math.round(json.length / 1024) + " KB");
  }
  await rest("elementor/v1/cache", { method: "DELETE" });
  console.log("cache do Elementor limpa");
}

async function inicio() {
  const s = await gravar("wp/v2/settings", { show_on_front: "page", page_on_front: lerJson(IDS, {}).index });
  console.log("página inicial:", s.page_on_front);
}
async function rascunho() {
  const { page_on_front } = await rest("wp/v2/settings");
  if (ANTIGAS.includes(page_on_front)) throw new Error("a página inicial ainda é a antiga");
  for (const id of ANTIGAS) { const r = await gravar(`wp/v2/pages/${id}`, { status: "draft" }); console.log(id, r.title.raw, r.status); }
}

const [acao, arg] = process.argv.slice(2);
const acoes = { enviar: () => enviarPaginas(arg), inicio, rascunho };
if (!acoes[acao]) { console.log("ações: " + Object.keys(acoes).join(", ")); process.exit(1); }
acoes[acao]().catch((e) => { console.error("ERRO", e.message); process.exit(1); });
