# jpoba

Redesenho do site da JPOBA (jpoba.ao) com catálogo digital e lista de cotação por WhatsApp ou email. Versão local para aprovação do cliente, antes da migração para o WordPress.

- `site/`: o site pronto a abrir (`site/index.html`).
- `src/`: fonte das secções, estilos, scripts e dados dos produtos.
- `wp-blocks/`: cada secção isolada, pronta a colar num bloco HTML do WordPress.
- `node build.mjs`: gera `site/` e `wp-blocks/` a partir de `src/`.

Teste de fontes (provisório): a barra amarela no topo troca entre as fontes A, B e C. Também se pode abrir com `?fonte=a`, `?fonte=b` ou `?fonte=c` no endereço.

## Mostrar ou ocultar preços

`src/opcoes.json` → `"mostrar_precos": true` ou `false`, depois `node build.mjs` e `node tools/publicar-wp.mjs enviar`. Os preços continuam guardados no WooCommerce e em `src/produtos.json`.
