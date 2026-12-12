# Briefing · JPOBA – Prestação de Serviços & Comércio, Lda.

- Site atual: jpoba.ao (WordPress + Elementor). MCP: `solucoes-on-offshore-elementor`
- Negócio: fornecimento de EPI, equipamento industrial, ferramentas e lubrificantes, mais serviços técnicos e mão de obra para os sectores petrolífero, industrial, marítimo e da construção civil
- Contactos: WhatsApp/telefone +244 947 018 275 · geral@jpoba.ao · Cazenga, Luanda (Marcos Histórico)
- Pedido do cliente: catálogo digital com pedido por WhatsApp ou email. Implementado como lista de cotação com vários artigos e quantidades
- Preços: mostrados em Kz, com a nota de que o preço final é confirmado na resposta
- Mapa estático vs nativo:
  - Secções HTML: estáticas (`src/sections`)
  - Catálogo no WordPress: WooCommerce sem checkout (a migrar). O protótipo local lê `src/produtos.json`
- Por confirmar com o cliente:
  - "Tapa orelha" com preço lido do PDF como 9.000 Kz
  - "Distribuidor autorizado Shell desde 2010", que não foi usado no site
  - Logo da Dietsmann, que não foi usado
  - A Bota Cofra estava na página das ferramentas do PDF e foi movida para Botas
