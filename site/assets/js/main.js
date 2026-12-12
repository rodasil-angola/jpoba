/* JPOBA · comportamento global: menu, lista de cotação, catálogo e movimento.
   Sem dependências. Os produtos chegam em window.RD_PRODUTOS (injetado pelo build). */
(function () {
  "use strict";
  var WHATS = "244947018275";
  var EMAIL = "geral@jpoba.ao";
  var CHAVE = "jpoba-cotacao-v1";
  var CHAVE_DADOS = "jpoba-cotacao-dados-v1";
  var doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var calmo = doc.documentElement.classList.contains("rd-calmo");

  var kz = function (n) { return n == null ? "Sob consulta" : n.toLocaleString("pt-PT").replace(/ | /g, ".") + " Kz"; };
  // toLocaleString pt-PT usa espaço como separador de milhares; em Angola escreve-se 95.000
  kz = (function () {
    return function (n) {
      if (n == null) return "Sob consulta";
      var s = String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      return s + " Kz";
    };
  })();

  /* ---------- Menu móvel ---------- */
  var topo = $("[data-rd-topo]"), menu = $("[data-rd-menu]");
  if (topo && menu) {
    menu.addEventListener("click", function () {
      var aberto = topo.toggleAttribute("data-aberto");
      menu.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
    $$(".rd-topo__nav a").forEach(function (a) { a.addEventListener("click", function () { topo.removeAttribute("data-aberto"); menu.setAttribute("aria-expanded", "false"); }); });
  }

  /* ---------- Lista de cotação (localStorage) ---------- */
  var ler = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var gravar = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var lista = ler(CHAVE, []);
  var produtos = window.RD_PRODUTOS ? window.RD_PRODUTOS.produtos : [];
  var porId = {};
  produtos.forEach(function (p) { porId[p.id] = p; });

  var total = function () { return lista.reduce(function (s, i) { return s + i.qtd; }, 0); };
  var valor = function () { return lista.reduce(function (s, i) { return s + (i.preco || 0) * i.qtd; }, 0); };
  var item = function (id) { for (var i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i]; return null; };

  function adicionar(p, qtd, origem) {
    qtd = Math.max(1, Math.min(9999, parseInt(qtd, 10) || 1));
    var it = item(p.id);
    if (it) it.qtd = Math.min(9999, it.qtd + qtd);
    else lista.push({ id: p.id, nome: p.nome, preco: p.preco_kz, unidade: p.unidade || null, img: p.imagem, qtd: qtd });
    gravar(CHAVE, lista);
    voar(origem, function () { atualizar(true); });
  }
  function definir(id, qtd) {
    var it = item(id); if (!it) return;
    qtd = parseInt(qtd, 10);
    if (!qtd || qtd < 1) lista = lista.filter(function (i) { return i.id !== id; });
    else it.qtd = Math.min(9999, qtd);
    gravar(CHAVE, lista); atualizar(false);
  }

  /* ---------- Placa ---------- */
  var placa = $("[data-rd-placa]"), num = $("[data-rd-num]"), placaS = $("[data-rd-placa-s]");
  var ultimo = null;
  function atualizarPlaca(animar) {
    if (!placa) return;
    var n = lista.length;
    placa.hidden = n === 0 && !doc.body.hasAttribute("data-placa-sempre");
    var t = total();
    placaS.textContent = n === 1 ? "1 artigo · " + t + " un." : n + " artigos · " + t + " un.";
    var novo = String(n).padStart(2, "0");
    if (ultimo !== null && ultimo !== novo && animar && !calmo) {
      num.style.transition = "none"; num.style.transform = "translateY(100%)"; num.textContent = novo;
      void num.offsetWidth; num.style.transition = ""; num.style.transform = "";
      placa.classList.remove("is-pouso"); void placa.offsetWidth; placa.classList.add("is-pouso");
    } else num.textContent = novo;
    ultimo = novo;
  }

  /* ---------- Voo do artigo até à placa ---------- */
  function voar(origem, fim) {
    if (!origem || calmo || !placa) { fim(); return; }
    var img = origem.querySelector("img") || (origem.closest("[data-rd-produto]") || origem).querySelector("img");
    if (!img) { fim(); return; }
    placa.hidden = false;
    var a = img.getBoundingClientRect(), b = placa.getBoundingClientRect();
    var v = doc.createElement("div"); v.className = "rd-voo";
    var c = img.cloneNode(); c.removeAttribute("loading"); c.alt = ""; v.appendChild(c);
    var x0 = a.left + a.width / 2 - 36, y0 = a.top + a.height / 2 - 36;
    var x1 = b.left + 20, y1 = b.top + b.height / 2 - 36;
    v.style.left = x0 + "px"; v.style.top = y0 + "px";
    doc.body.appendChild(v);
    var anim = v.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: "translate(" + (x1 - x0) * 0.5 + "px," + ((y1 - y0) * 0.5 - 80) + "px) scale(.8)", opacity: 1, offset: 0.5 },
      { transform: "translate(" + (x1 - x0) + "px," + (y1 - y0) + "px) scale(.35)", opacity: 0.2 }
    ], { duration: 650, easing: "cubic-bezier(.5,0,.2,1)" });
    anim.onfinish = function () { v.remove(); fim(); };
  }

  /* ---------- Gaveta ---------- */
  var gaveta = $("[data-rd-gaveta]"), ul = $("[data-rd-lista]");
  var focoAntes = null;
  function abrir() {
    if (!gaveta) return;
    focoAntes = doc.activeElement;
    gaveta.setAttribute("data-aberta", ""); gaveta.setAttribute("aria-hidden", "false");
    doc.body.style.overflow = "hidden";
    setTimeout(function () { var f = $(".rd-gaveta__fechar", gaveta); f && f.focus(); }, 60);
  }
  function fechar() {
    if (!gaveta) return;
    gaveta.removeAttribute("data-aberta"); gaveta.setAttribute("aria-hidden", "true");
    doc.body.style.overflow = "";
    focoAntes && focoAntes.focus && focoAntes.focus();
  }
  placa && placa.addEventListener("click", abrir);
  $$("[data-rd-abrir-cotacao]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); abrir(); }); });
  $$("[data-rd-fechar]").forEach(function (b) { b.addEventListener("click", fechar); });
  doc.addEventListener("keydown", function (e) {
    if (!gaveta || !gaveta.hasAttribute("data-aberta")) return;
    if (e.key === "Escape") fechar();
    if (e.key === "Tab") {
      var f = $$("a[href], button:not([tabindex='-1']), input, textarea", $(".rd-gaveta__painel", gaveta)).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function desenharLista() {
    if (!ul) return;
    ul.innerHTML = lista.map(function (i) {
      return '<li data-id="' + esc(i.id) + '"><img src="' + esc(i.img) + '" alt="" width="56" height="56" loading="lazy">' +
        '<div><div class="rd-lista__nome">' + esc(i.nome) + '</div><div class="rd-lista__preco">' + kz(i.preco) + (i.preco != null ? " / un." : "") + "</div></div>" +
        '<div class="rd-lista__lado"><span class="rd-qtd"><button type="button" data-d="-1" aria-label="Menos uma unidade de ' + esc(i.nome) + '">−</button>' +
        '<input type="number" min="1" max="9999" inputmode="numeric" value="' + i.qtd + '" aria-label="Quantidade de ' + esc(i.nome) + '">' +
        '<button type="button" data-d="1" aria-label="Mais uma unidade de ' + esc(i.nome) + '">+</button></span>' +
        '<button type="button" class="rd-lista__tirar">Retirar</button></div></li>';
    }).join("");
    var vazia = lista.length === 0;
    $("[data-rd-vazia]").hidden = !vazia;
    $("[data-rd-com-itens]").hidden = vazia;
    $$("[data-rd-enviar]").forEach(function (b) { b.toggleAttribute("disabled", vazia); b.setAttribute("aria-disabled", vazia ? "true" : "false"); });
    var tv = $("[data-rd-total]"); if (tv) tv.textContent = kz(valor());
    ligarEnvio();
  }
  ul && ul.addEventListener("click", function (e) {
    var li = e.target.closest("li"); if (!li) return;
    var id = li.getAttribute("data-id"), it = item(id);
    if (e.target.closest(".rd-lista__tirar")) { definir(id, 0); return; }
    var d = e.target.closest("[data-d]");
    if (d && it) definir(id, it.qtd + parseInt(d.getAttribute("data-d"), 10));
  });
  ul && ul.addEventListener("change", function (e) {
    if (e.target.matches("input")) { var li = e.target.closest("li"); definir(li.getAttribute("data-id"), e.target.value); }
  });

  /* ---------- Mensagem ---------- */
  var dados = ler(CHAVE_DADOS, {});
  $$("[data-rd-dado]").forEach(function (c) {
    if (dados[c.name]) c.value = dados[c.name];
    c.addEventListener("input", function () { dados[c.name] = c.value; gravar(CHAVE_DADOS, dados); ligarEnvio(); });
  });
  function mensagem() {
    var l = ["Olá JPOBA, peço cotação para os seguintes artigos:", ""];
    lista.forEach(function (i) {
      l.push("• " + i.qtd + " × " + i.nome + (i.preco != null ? " (" + kz(i.preco) + "/un.)" : ""));
    });
    l.push("", "Total estimado pelo catálogo: " + kz(valor()));
    if (dados.nome) l.push("Nome: " + dados.nome);
    if (dados.empresa) l.push("Empresa: " + dados.empresa);
    if (dados.entrega) l.push("Entrega: " + dados.entrega);
    if (dados.obs) l.push("Observações: " + dados.obs);
    return l.join("\n");
  }
  function ligarEnvio() {
    var w = $('[data-rd-enviar="whatsapp"]'), m = $('[data-rd-enviar="email"]');
    if (!w || !m) return;
    var t = mensagem();
    w.href = "https://wa.me/" + WHATS + "?text=" + encodeURIComponent(t);
    var assunto = "Pedido de cotação" + (dados.empresa ? " – " + dados.empresa : "");
    m.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(assunto) + "&body=" + encodeURIComponent(t);
  }

  /* ---------- Botões "Adicionar" ---------- */
  function estadoBotao(b) {
    var it = item(b.getAttribute("data-rd-add"));
    var r = b.querySelector("[data-rd-rotulo]");
    if (r) r.textContent = it ? "Na lista · " + it.qtd : "Adicionar";
    b.classList.toggle("is-na-lista", !!it);
  }
  doc.addEventListener("click", function (e) {
    var b = e.target.closest("[data-rd-add]"); if (!b) return;
    var p = porId[b.getAttribute("data-rd-add")]; if (!p) return;
    var card = b.closest("[data-rd-produto]");
    var q = card && card.querySelector("[data-rd-q]");
    adicionar(p, q ? q.value : 1, card || b);
    if (q) q.value = 1;
  });
  doc.addEventListener("click", function (e) {
    var d = e.target.closest("[data-rd-q-d]"); if (!d) return;
    var q = d.closest("[data-rd-produto]").querySelector("[data-rd-q]");
    q.value = Math.max(1, Math.min(9999, (parseInt(q.value, 10) || 1) + parseInt(d.getAttribute("data-rd-q-d"), 10)));
  });

  function atualizar(animar) {
    atualizarPlaca(animar);
    desenharLista();
    $$("[data-rd-add]").forEach(estadoBotao);
  }

  /* ---------- Catálogo ---------- */
  var cat = $("[data-rd-catalogo]");
  if (cat && window.RD_PRODUTOS) {
    var cats = window.RD_PRODUTOS.categorias;
    var grelha = $("[data-rd-grelha]", cat), filtros = $("[data-rd-filtros]", cat), busca = $("[data-rd-busca]", cat), info = $("[data-rd-info]", cat);
    var ativa = "todas";
    var norm = function (s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); };

    filtros.innerHTML = '<button type="button" data-cat="todas" aria-pressed="true"><span>Tudo</span><b>' + produtos.length + "</b></button>" +
      cats.map(function (c) { return '<button type="button" data-cat="' + c.id + '" aria-pressed="false"><span>' + esc(c.nome) + "</span><b>" + String(c.total).padStart(2, "0") + "</b></button>"; }).join("");

    var cartao = function (p) {
      return '<article class="rd-prod" data-rd-produto data-cat="' + p.categoria + '" data-busca="' + esc(norm(p.nome + " " + (p.nome_original || ""))) + '">' +
        '<div class="rd-prod__img"><img src="' + esc(p.imagem) + '" alt="' + esc(p.nome) + '" width="480" height="480" loading="lazy" decoding="async"></div>' +
        '<h3 class="rd-prod__nome">' + esc(p.nome) + "</h3>" +
        '<p class="rd-prod__preco"><b>' + kz(p.preco_kz).replace(" Kz", "") + "</b>" + (p.preco_kz != null ? " Kz" + (p.unidade ? " / unidade" : "") : "") + "</p>" +
        '<div class="rd-prod__acao"><span class="rd-qtd"><button type="button" data-rd-q-d="-1" aria-label="Menos">−</button><input type="number" min="1" max="9999" value="1" inputmode="numeric" data-rd-q aria-label="Quantidade de ' + esc(p.nome) + '"><button type="button" data-rd-q-d="1" aria-label="Mais">+</button></span>' +
        '<button type="button" class="rd-prod__add" data-rd-add="' + esc(p.id) + '"><span data-rd-rotulo>Adicionar</span></button></div></article>';
    };
    grelha.innerHTML = cats.map(function (c) {
      var ps = produtos.filter(function (p) { return p.categoria === c.id; });
      return '<section class="rd-cat" id="' + c.id + '" data-cat-sec="' + c.id + '"><header class="rd-cat__cab"><h2 class="rd-stencil">' + esc(c.nome) + '</h2><span class="rd-rotulo">' + ps.length + ' artigos</span></header><div class="rd-cat__grelha">' + ps.map(cartao).join("") + "</div></section>";
    }).join("") + '<p class="rd-cat__nada" data-rd-nada hidden>Nenhum artigo encontrado. Tente outra palavra, ou peça-nos o artigo diretamente por <a href="https://wa.me/' + WHATS + '" target="_blank" rel="noopener">WhatsApp</a>: fornecemos mais do que está no catálogo.</p>';

    var filtrar = function () {
      var q = norm(busca.value.trim()), n = 0;
      $$(".rd-cat", grelha).forEach(function (sec) {
        var vis = 0;
        $$(".rd-prod", sec).forEach(function (el) {
          var ok = (ativa === "todas" || el.getAttribute("data-cat") === ativa) && (!q || el.getAttribute("data-busca").indexOf(q) > -1);
          el.hidden = !ok; if (ok) vis++;
        });
        sec.hidden = vis === 0; n += vis;
      });
      $("[data-rd-nada]", grelha).hidden = n > 0;
      info.textContent = n === produtos.length ? produtos.length + " artigos" : n + (n === 1 ? " artigo" : " artigos") + " de " + produtos.length;
    };
    filtros.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      ativa = b.getAttribute("data-cat");
      $$("button", filtros).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      filtrar();
      if (history.replaceState) history.replaceState(null, "", ativa === "todas" ? location.pathname : "#" + ativa);
      var alvo = $(".rd-catalogo__lista", cat); if (alvo && alvo.getBoundingClientRect().top < 0) alvo.scrollIntoView({ behavior: calmo ? "auto" : "smooth" });
    });
    busca.addEventListener("input", filtrar);
    var h = location.hash.slice(1);
    var params = new URLSearchParams(location.search);
    if (params.get("q")) busca.value = params.get("q");
    if (h && cats.some(function (c) { return c.id === h; })) { var bt = $('[data-cat="' + h + '"]', filtros); bt && bt.click(); }
    filtrar();
  }

  /* ---------- Pesquisa da página inicial ---------- */
  $$("[data-rd-pesquisa]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      var q = f.querySelector("input").value.trim();
      if (!q) { e.preventDefault(); location.href = "catalogo.html"; }
    });
  });

  /* ---------- Entrada dos elementos ---------- */
  // títulos pintados (fora da grelha do catálogo, que é redesenhada ao filtrar)
  $$("main .rd-stencil").forEach(function (h) { if (/^H[12]$/.test(h.tagName) && !h.closest("[data-rd-grelha]")) h.classList.add("rd-pinta"); });
  // grelhas cujos itens entram em cascata
  $$(".rd-conves__cats, .rd-forn__grelha, .rd-clientes__g, .rd-marcas__logos, .rd-emp__mvv-g, .rd-emp__sect, .rd-mo__lista, .rd-ct__dados, .rd-rodape__grelha").forEach(function (g) {
    g.setAttribute("data-rd-cascata", "");
    Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty("--i", Math.min(i, 12)); });
  });
  // fotografias que abrem como persiana
  $$(".rd-serv__item, .rd-sv__foto, .rd-mo__foto").forEach(function (el) { el.setAttribute("data-rd-foto", ""); });

  var alvos = $$("[data-rd-in], .rd-pinta, [data-rd-cascata], [data-rd-foto]");
  if ("IntersectionObserver" in window && alvos.length) {
    // Um título com clip-path a 100% tem área visível zero e o observador nunca o daria como visível:
    // por isso vigia-se o elemento pai e acende-se o título quando o pai entra no ecrã.
    var mapa = new Map();
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        (mapa.get(en.target) || []).forEach(function (el) { el.classList.add("is-in"); });
        mapa.delete(en.target); io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    alvos.forEach(function (el) {
      var vigia = el.classList.contains("rd-pinta") ? el.parentElement : el;
      if (!mapa.has(vigia)) { mapa.set(vigia, []); io.observe(vigia); }
      mapa.get(vigia).push(el);
    });
  } else alvos.forEach(function (el) { el.classList.add("is-in"); });

  window.addEventListener("storage", function (e) { if (e.key === CHAVE) { lista = ler(CHAVE, []); atualizar(false); } });
  atualizar(false);
})();
