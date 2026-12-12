// Gera produtos.json a partir do raw.json extraído do catálogo PDF do cliente.
import fs from "node:fs";
const raw = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const cat = {
  4: ["botas", "Botas de segurança"],
  5: ["capacetes", "Capacetes e viseiras"],
  6: ["respiratoria", "Máscaras e proteção respiratória"],
  7: ["fatos", "Fatos de trabalho e descartáveis"],
  8: ["luvas", "Luvas, máscaras de pó e coletes"],
  9: ["altura-audicao", "Óculos, abafadores e cintas"],
  10: ["ferramentas", "Materiais e ferramentas"],
};
const nome = {
  "Bota coverguard": "Bota Coverguard", "Bota Dulomp": "Bota Dunlop", "Bota Jalatte": "Bota Jallatte",
  "Bota Safetboy": "Bota Safety Boy", "Capacete VISER": "Capacete com viseira", "Suporte VISER": "Suporte de viseira",
  "Filtro VISER": "Arco de viseira", "Pelicula VISER": "Película de viseira",
  "Mascara Rs. Sundstrom": "Máscara respiratória Sundström", "Mascara Rs. 3M Bombeiro": "Máscara respiratória 3M (bombeiro)",
  "Mascara Rs. Drage": "Máscara respiratória Dräger", "Mascara Rs. 3M": "Máscara respiratória 3M",
  "Respiratorio de Pintura 3M": "Respiratório de pintura 3M", "Respiratorio 3M": "Respiratório 3M",
  "Fato Macacão Redwing": "Fato-macaco Red Wing", "Fato Macacão F.R.C": "Fato-macaco ignífugo (FRC)",
  "Fato Divisor Redwing": "Fato de duas peças Red Wing", "Fato Divisor DeltaPluis": "Fato de duas peças Delta Plus",
  "Fato Diviso Redwing azul escuro": "Fato de duas peças Red Wing azul-escuro", "Fato Decapgem": "Fato de decapagem",
  "Fato Dv. TYVEK": "Fato descartável Tyvek", "Fato Dv. Nodanger": "Fato descartável Nodanger",
  "Mascara 3m": "Máscara de pó 3M", "Mascara Nodanger c": "Máscara de pó Nodanger",
  "Luvas nutriais caixa": "Luvas nitrílicas (caixa)", "Luvas burrachas": "Luvas de borracha",
  "Protetor do pé": "Protetor de calçado (cobre-sapatos)", "Luvas imp. Portwest": "Luvas anti-impacto Portwest",
  "Luvas mec. Deltpluis": "Luvas de mecânico Delta Plus", "Luvas sol. cabed": "Luvas de soldador (cano alto)",
  "Luvas portwest": "Luvas de pele Portwest", "Luvas imp. Kong": "Luvas anti-impacto Kong",
  "Pelicula 3M": "Película de viseira 3M", "Colete azul escuro": "Colete azul-escuro com refletores",
  "Coletes refletor": "Colete refletor", "Oculos de Seg.": "Óculos de segurança", "Oculos marit. seg": "Óculos de proteção (ampla visão)",
  "Oculos de Impacto": "Óculos anti-impacto", "Abafador honey": "Abafador Honeywell", "Abafador 3M": "Abafador 3M",
  "Tapa orelha": "Tampões auditivos", "Corda de ferramt": "Corda de retenção de ferramentas",
  "Sintas de carg 3t": "Cinta de carga 3 t", "Sintas de carg 2t": "Cinta de carga 2 t", "Sintas de carg 5t": "Cinta de carga 5 t",
  "Sintas Andam": "Arnês de segurança (andaimes)", "fita Adsiva": "Fita adesiva de pintura", "Fita Adsiva 3M": "Fita adesiva 3M",
  "Fita Sinalizador": "Fita de sinalização", "Filtro Blanket": "Filtro de manta (blanket)", "Bico de pistola Grapo": "Bico de pistola Graco",
  "Cabeça de pistola Grapo": "Porta-bico de pistola Graco", "MBX 11mm": "Escova MBX 11 mm", "MBX 23mm": "Escova MBX 23 mm",
  "Maquina NEEDLE": "Martelo de agulhas (needle scaler)", "Maquina Peneumat": "Rebarbadora pneumática",
  "Chave de Andam": "Chave de andaime", "Colete salva-vida work": "Colete salva-vidas de trabalho", "Colete salva-vida": "Colete salva-vidas",
  "Avental soldador": "Avental de soldador", "Manga soldador": "Mangas de soldador", "Bata dos pés soldador": "Polainas de soldador",
};
// Nomes repetidos no PDF que são modelos diferentes: [1ª ocorrência, 2ª ocorrência]
const variantes = {
  "Bota Redwing": ["Bota Red Wing com atacadores", "Bota Red Wing de calçar (cano alto)"],
  "Capacete VISER": ["Viseira com arnês (amarela)", "Viseira com arnês (azul)"],
  "Mascara Rs. Sundstrom": ["Máscara facial completa (filtro frontal)", "Máscara facial completa Sundström (filtros laterais)"],
  "Respiratorio 3M": ["Meia-máscara 3M com filtros", "Meia-máscara 3M série 6000 (kit)"],
  "Luvas burrachas": ["Luvas de PVC vermelhas", "Luvas nitrílicas de cano longo"],
  "Abafador 3M": ["Abafador 3M de arco", "Abafador 3M para capacete"],
};
const vistos = {};
// Correções de preço com gralha evidente no PDF (confirmar com o cliente)
const precoFix = { "Tapa orelha": 9000 };
const slugify = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const used = new Set();
const out = raw.map(r => {
  const occ = vistos[r.nome_pdf] = (vistos[r.nome_pdf] ?? -1) + 1;
  const n = variantes[r.nome_pdf]?.[occ] ?? nome[r.nome_pdf] ?? r.nome_pdf;
  let preco = null, unidade = null;
  if (r.preco_pdf) { const m = r.preco_pdf.match(/([\d.]+),(\d\d)/); if (m) preco = Number(m[1].replace(/\./g, "")); if (/un/i.test(r.preco_pdf)) unidade = "unidade"; }
  if (r.nome_pdf in precoFix) preco = precoFix[r.nome_pdf];
  let id = slugify(n), k = 2; while (used.has(id)) id = slugify(n) + "-" + k++; used.add(id);
  return { id, nome: n, categoria: cat[r.pagina][0], preco_kz: preco, unidade, imagem: r.imagem.replace("img/", "img/"), nome_original: r.nome_pdf };
});
const cats = Object.values(cat).map(([id, nome]) => ({ id, nome, total: out.filter(p => p.categoria === id).length }));
fs.writeFileSync("produtos.json", JSON.stringify({ moeda: "Kz", atualizado: "2026-12-12", categorias: cats, produtos: out }, null, 1));
console.log(out.length, "produtos;", cats.map(c => c.nome + ":" + c.total).join(" | "));
console.log("sem preço:", out.filter(p => p.preco_kz == null).map(p => p.nome));
console.log("duplicados:", out.filter(p => /-\d$/.test(p.id)).map(p => p.id));
