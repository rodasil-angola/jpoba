# JPOBA · sistema visual "Heliponto offshore"

O site funciona como um convés de aterragem: o pedido de cotação "aterra" na placa amarela.

## Cores (src/tokens.css)
- `--rd-conves` #132235: fundo escuro, cor de tinta de convés
- `--rd-marinho` #0B3D72: cor do logo, usada no bloco de fecho
- `--rd-amarelo` #F2C418: só marcações pintadas (círculo, chevrons, placa, botão principal). Nunca brilho nem gradiente
- `--rd-branco` #F4F3EE: letras e linhas pintadas
- `--rd-vermelho` #C8342B: só limites e ações de remover
- `--rd-antepara` #ECEAE3 / `--rd-papel` #FBFAF6: painéis claros para leitura densa (catálogo, destaques, marcas)

## Tipos
- Títulos: Big Shoulders Stencil Display 800, em maiúsculas (letras de stencil do convés)
- Rótulos, botões e navegação: Barlow Condensed 600/700, em maiúsculas, com espaçamento de 0,06–0,08em
- Corpo: Barlow 400–600, 17px. Os números usam algarismos tabulares
- Preços: algarismos stencil dentro de uma caixa de 2px, como a placa de carga máxima

## Formas
- Cantos retos (raio de 2px). Linhas finas de perímetro, e linha amarela de 2–3px por cima das listas
- Faixa de chevrons amarelo/escuro a separar o convés do resto
- Grelhas de produtos com gap de 2px sobre `--rd-linha`, que parecem chapa rebitada
- Proibido: sobretítulos (eyebrows), texto em gradiente, cartões de ícone todos iguais, emojis, sombras duras deslocadas, números de secção

## Componentes
- `.rd-btn` (amarelo), `--linha`, `--whats`, `--escuro`
- `.rd-prod`: cartão de produto com foto em fundo branco, caixa de preço, quantidade e botão "Adicionar" (que passa a "Na lista · N")
- `.rd-placa`: contador fixo da cotação; os números rolam ao mudar
- `.rd-gaveta`: lista da cotação com quantidades, total estimado, dados opcionais e envio por WhatsApp (`wa.me/244947018275`) ou email (`mailto:geral@jpoba.ao`)
- Órbita do heliponto: 8 produtos à volta do H; ao clicar, o artigo junta-se à cotação

## Movimento
`rd-motion` / `rd-calmo` no `<html>`, decidido antes da primeira pintura. Com movimento reduzido só há fades, e `?motion=full` força o movimento completo. O artigo "voa" até à placa (Web Animations API).

## Proveniência das imagens
- Fotos e logos: ficheiros do cliente (pasta `JPOBA/Site`), convertidos para WebP com ffmpeg
- Produtos: extraídos de `produtos.pdf` (PyMuPDF) e normalizados para 480×480 em fundo branco
- Logos de marcas: `JPOBA/Site/logos`, fornecidos pelo cliente
