---
name: Veridok
description: Perícia grafotécnica e documentoscopia — um produto só, da landing ao painel, com o rigor de uma bancada de exame.
colors:
  investigation-blue: "#1553e8"
  investigation-blue-deep: "#0e42be"
  investigation-blue-wash: "#e8effd"
  ink: "#0b1130"
  deep-navy: "#16224f"
  paper: "#ffffff"
  paper-2: "#f8f9fc"
  bench-surface: "#f4f6fb"
  canvas: "#eef1f7"
  fiber: "#e1e6f0"
  fiber-strong: "#c9d2e4"
  line-soft: "#edf0f6"
  graphite: "#5a6478"
  verified-green: "#177449"
  verified-green-wash: "#e7f5ee"
  verified-green-ink: "#175e3e"
  caution-amber: "#8a6412"
  caution-amber-wash: "#fdf6e4"
  caution-amber-line: "#d9a93a"
  alert-red: "#b3261e"
  alert-red-wash: "#fdecea"
  alert-red-line: "#f1c4c0"
  neutral-wash: "#eef0f4"
  exam-ink: "#e8ecf8"
  exam-muted: "#9aa5c6"
  exam-accent: "#8fb0ff"
  sidebar-ink: "#aab4d4"
  night: "#070b1f"
  night-floor: "#0b1130"
  night-raised: "#1b2c6b"
  on-night-soft: "#c3cce6"
  beam: "#6f9dff"
  uv: "#7fd6ff"
  uv-bright: "#8ff0ff"
  uv-ink: "#d8f3ff"
  live: "#4ade80"
  flag: "#f3c969"
typography:
  display:
    fontFamily: "Spectral, Georgia, serif"
    fontSize: "clamp(3rem, 12.5cqi, 7.5rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Spectral, Georgia, serif"
    fontSize: "clamp(2rem, 1.5rem + 1.6vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.015em"
  headline-landing:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(2rem, 1.2rem + 3.2vw, 4rem)"
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: "-0.022em"
  title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(1.15rem, 1.1rem + 0.3vw, 1.3rem)"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  stat:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1.35rem + 1vw, 2.25rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.02em"
    fontFeature: "tnum, lnum"
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  body-small:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    letterSpacing: "0.1em"
  label-table:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
  label-small:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    letterSpacing: "0.1em"
rounded:
  button: "8px"
  field: "8px"
  card: "14px"
  panel: "18px"
  pill: "999px"
spacing:
  gutter: "clamp(1.25rem, 0.5rem + 3vw, 2rem)"
  container: "90rem"
  control: "2.75rem"
  control-sm: "2.375rem"
  sidebar: "248px"
  inset-gap: "12px"
components:
  button-primary:
    backgroundColor: "{colors.investigation-blue}"
    textColor: "{colors.paper}"
    rounded: "{rounded.button}"
    padding: "0.5rem 1.125rem"
    height: "{spacing.control}"
  button-primary-hover:
    backgroundColor: "{colors.investigation-blue-deep}"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "0.5rem 1.125rem"
    height: "{spacing.control}"
  button-danger:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.alert-red}"
    rounded: "{rounded.button}"
  button-light:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.deep-navy}"
    rounded: "{rounded.button}"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0.5rem 0.8rem"
    height: "{spacing.control}"
  panel:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.panel}"
    padding: "1.375rem"
  stat-card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.card}"
    padding: "1.125rem 1.25rem 1.25rem"
  status-pill-green:
    backgroundColor: "{colors.verified-green-wash}"
    textColor: "{colors.verified-green-ink}"
    rounded: "{rounded.pill}"
    padding: "0.2rem 0.65rem 0.2rem 0.55rem"
  status-pill-amber:
    backgroundColor: "{colors.caution-amber-wash}"
    textColor: "{colors.caution-amber}"
    rounded: "{rounded.pill}"
  status-pill-blue:
    backgroundColor: "{colors.investigation-blue-wash}"
    textColor: "{colors.investigation-blue-deep}"
    rounded: "{rounded.pill}"
  status-pill-red:
    backgroundColor: "{colors.alert-red-wash}"
    textColor: "{colors.alert-red}"
    rounded: "{rounded.pill}"
  sidebar:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.panel}"
    width: "{spacing.sidebar}"
  nav-item-active:
    backgroundColor: "{colors.investigation-blue-wash}"
    textColor: "{colors.investigation-blue-deep}"
    rounded: "{rounded.pill}"
  table-header:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.graphite}"
    typography: "{typography.label-table}"
---

# Design System: Veridok

## Overview

**Creative North Star: "A Bancada de Exame"**

Tudo na Veridok se lê como um documento sob análise numa bancada bem iluminada. O dia a dia acontece sobre papel claro e frio (`bench-surface` e `paper`), com linhas finas de fibra, títulos em Plex Sans semibold (a serifada fica para os momentos) e metadados em monoespaçada, como anotações de um perito à margem do documento. O azul de investigação marca o ponto que merece atenção e a ação seguinte, e quase nada mais.

Em poucos momentos a luz se apaga e o produto entra na **Sala de exame**: um campo marinho profundo com luz radial, grade milimétrica esmaecida e painéis de vidro escuro. Esses momentos são raros e merecidos: login, cabeçalho da visão geral, integridade de arquivos e laudo entregue. Na landing, a noite marca o começo e o fim da leitura: o herói, o laboratório "Segure a luz", a Solicitação e o rodapé. Nos painéis, o fundo é um `--canvas` cinza-azulado e a sidebar flutua recuada sobre ele. A raridade é o que dá peso a eles.

Os componentes são táteis e confiantes. Botões têm brilho interno, sobem um pixel ao passar o mouse e afundam ao pressionar. Painéis e cartões ficam apoiados na bancada com sombra suave e ganham elevação ao responder ao cursor. A densidade é a de uma ferramenta de trabalho diário: generosa na landing e controlada no painel, onde a equipe passa o dia todo.

**Key Characteristics:**
- Papel claro e frio como superfície padrão; Sala de exame escura só em momentos especiais.
- Duas vozes nos painéis e uma nos momentos: IBM Plex Sans (interface, títulos e números a 600), IBM Plex Mono (rótulos, IDs, hashes, datas) e Spectral só nos momentos. A landing fala a língua dos entregáveis (laudo e e-book): Playfair Display 600 e papel milimetrado.
- Azul de investigação como único acento de ação.
- Componentes táteis: brilho interno, elevação no hover, pressão no clique.
- Canvas + painéis flutuantes: sidebar recuada (papel no claro, marinho no escuro) e item ativo em pílula.
- Marinho profundo para os campos de contraste e para a sidebar no escuro.
- Modo escuro dos painéis mantém os mesmos papéis de cor com valores próprios.

## Colors

Uma paleta fria e controlada, de tinta e papel, com um único azul elétrico de investigação e cores semânticas discretas.

### Primary
- **Azul de Investigação** (investigation-blue): ação principal, links, foco, aba ativa, seleção e o ponto do documento que merece atenção.
- **Azul de Investigação Profundo** (investigation-blue-deep): hover do botão primário e texto sobre a lavagem azul.
- **Lavagem Azul** (investigation-blue-wash): fundo de seleção, de ícones informativos, de pílulas "em exame" e da contagem ativa nas abas.

### Secondary
- **Marinho Profundo** (deep-navy): sidebar no tema escuro (com luz radial azul no canto), grandes campos de contraste na landing e o "dok" da marca.

### Neutral
- **Tinta** (ink): texto principal e títulos.
- **Grafite** (graphite): texto secundário, legendas, rótulos em mono.
- **Papel** (paper): painéis, cartões, campos e botões de contorno.
- **Papel 2** (paper-2): faixas de filtro e superfícies internas.
- **Superfície da Bancada** (bench-surface): fundo da landing.
- **Canvas** (canvas, `--canvas`): fundo atrás dos painéis do admin e da área do cliente; a sidebar e os painéis flutuam sobre ele.
- **Fibra** (fiber) e **Fibra Forte** (fiber-strong): bordas de painéis, divisórias e contorno de campos e botões.
- **Linha Suave** (line-soft): divisórias internas de listas e tabelas.
- **Lavagem Neutra** (neutral-wash): pílulas neutras e contagens inativas.

### Semantic
- **Verde Verificado** (verified-green + wash; o texto das pílulas verdes usa `--green-ink`, #175e3e): arquivo íntegro, caso entregue, sucesso.
- **Âmbar de Atenção** (caution-amber + wash + line): pendência, material insuficiente, aviso de protótipo; a linha âmbar marca cartões que pedem decisão.
- **Vermelho de Alerta** (alert-red + wash + line): erro, divergência de hash, ação destrutiva, badge de contagem urgente.

### Sala de exame
- **Tinta de Exame** (exam-ink), **Exame Esmaecido** (exam-muted) e **Acento de Exame** (exam-accent): texto, legenda e destaque sobre o fundo radial `#1b2b66 → #0d1638 → #080d24`. O acento claro substitui o azul de investigação, que não tem contraste suficiente no escuro.

### Instrumentos da noite (só landing)
Paleta escopada em `.landing` (`landing.module.css`) para os cartões das áreas e seus efeitos de exame. As variações de transparência são `color-mix()` destes tokens, nunca novos literais.
- **Noite** (`--night`, #070b1f): vidro escuro, sombra e piso mais fundo dos cartões.
- **Piso da noite** (`--night-floor`, #0b1130) e **Noite acesa** (`--night-raised`, #1b2c6b): o gradiente do cartão. O piso é fixo, ao contrário de `--ink`, que inverte no tema escuro dos painéis.
- **Sobre a noite** (`--on-night`, #fff) e **Sobre a noite, suave** (`--on-night-soft`, #c3cce6): texto e linhas finas sobre os cartões.
- **Feixe** (`--beam`, #6f9dff): a linha que liga o escudo central ao cartão ativo.
- **UV** (`--uv` #7fd6ff, `--uv-bright` #8ff0ff, `--uv-ink` #d8f3ff): a lâmpada ultravioleta da documentoscopia. É luz de instrumento, não acento de ação.
- **Ao vivo** (`--live`, #4ade80): "análise concluída" e o ponto parado da legenda das áreas, sem pulso.
- **Sinalizado** (`--flag`, #f3c969, com `--amber-line`): a barra do balancete marcada para revisão. É o âmbar semântico de atenção, não ornamento.

### Texto azul (`--blue-ink`)
- Todo texto ou ícone azul sobre superfície (links, contagens ativas, rótulos "em exame") usa `--blue-ink`, nunca `--blue` direto. No claro ele é o próprio azul de investigação (`#1553e8`); no modo escuro vira o acento claro (`#8fb0ff`). `--blue` fica para fundos de botão, foco e barras.

**The One Signal Rule.** O azul de investigação é o único acento de ação. Se dois elementos na mesma tela pedem o clique com o mesmo azul, um deles está errado.

**The Earned Dark Rule.** A Sala de exame aparece só em momentos que a merecem: login, cabeçalho da visão geral, integridade de arquivos e laudo entregue. Na landing, só o herói, o laboratório de exame, a Solicitação e o rodapé. Uma nova tela escura precisa de um motivo desse porte.

**The No-Gold Rule.** Nada de dourado, roxo ou lavanda. O âmbar é semântico (atenção), nunca decorativo; a barra sinalizada do balancete é âmbar porque pede revisão.

## Typography

**Display Font:** Spectral (com Georgia, serif); na landing, Playfair Display 600 (com Georgia, serif)
**Body Font:** IBM Plex Sans (com system-ui, sans-serif)
**Label/Mono Font:** IBM Plex Mono (com ui-monospace, monospace)

**Character:** A serifada dá o tom de publicação técnica e jurídica nos momentos; a Plex Sans mantém a interface, os títulos e os números dos painéis neutros e legíveis; a Plex Mono é a voz do registro: hashes, IDs de caso, datas, contadores e rótulos de seção.

### Hierarchy
- **Display**: título do hero da landing, dimensionado pela coluna de texto para manter a quebra editorial em duas linhas. Uma palavra pode ir em itálico na cor de acento ("nos *detalhes.*"). A Solicitação repete essa escala no fim da página ("começa com *uma pergunta.*").
- **Headline**: títulos de seção da landing, em Playfair Display 600; nos painéis o título de página usa `--title-page` em `--font-title`.
- **Title**: título de painel (`Panel`), em Plex Sans 600, tracking -0.02em.
- **Stat**: números de cartões de indicador, em Plex Sans 600, sempre com algarismos tabulares e alinhados.
- **Label table**: cabeçalhos de tabela em Plex Sans 12px, peso 500, grafite.
- **Body**: texto corrido e interface, 1rem com entrelinha 1.55.
- **Body small**: legendas, subtítulos de painel, rótulos de campo.
- **Label**: rótulos de componente (kickers de sheet, ActionRail, migalhas) em mono, caixa alta, espaçamento 0.1em, cor grafite. Páginas do painel não levam sobretítulo acima do h1: as migalhas e a navegação já dizem onde se está.
- **Label small**: rótulos de grupos de navegação, rótulos de campos de leitura (`dt`) e contadores. É o piso: nenhum texto visível fica abaixo de 0.6875rem (11px), nem nos efeitos decorativos dos cartões.

**The Heading Speaks Rule.** Nenhum rótulo, número de item ou pílula acima de um título, nem na landing nem nos painéis. O título carrega o próprio peso; a navegação já diz onde se está.

**The Moments Rule.** A serifada é a voz dos momentos: a landing (em Playfair Display 600, escopada em `.landing`), login, carta do caso e recibo, laudo, os cabeçalhos escuros da Sala de exame (visão geral e integridade) e o motivo citado na triagem. Nos painéis, títulos de página e de painel e números usam Plex Sans, via `--font-title`, com `--title-weight` 600 e `--title-tracking` -0.02em. Hash, ID de caso e data técnica sempre vão em mono.

**Spectral nunca em negrito.** Vale para a Spectral dos painéis e momentos; a Playfair 600 é só da landing. Da Spectral, só os pesos 300 e 400 estão carregados; a ênfase vem do tamanho e do itálico de verdade. Por isso reverter a decisão D1 leva duas linhas: `--font-title` de volta a `var(--font-serif)` e `--title-weight` a 400.

## Layout

- Container máximo de 90rem, com margem lateral fluida (`gutter`).
- Pontos de quebra em uso: 30rem, 40rem, 56.25rem e 62.5rem (a partir de 62.5rem a sidebar fica sempre visível).
- Painéis: fundo `--canvas`; sidebar flutuante de 248px recuada em 12px (`--inset-gap`) com raio de painel, em papel no claro e marinho no escuro, recolhível para um trilho de ícones e transformada em menu lateral sobreposto no mobile. Começa sempre aberta; recolhe só por escolha da pessoa, guardada por aba (outra aba não muda esta) e aplicada antes da primeira pintura. Barra superior translúcida com desfoque.
- Controles com altura mínima de 2.75rem (2.375rem na variante pequena), o que garante alvos de toque adequados.
- Grades de cartões em `auto-fit` com mínimo de 13rem (indicadores) e 15rem (campos de leitura).
- Painéis com cabeçalho de 1.125rem × 1.375rem e corpo de 1.375rem, separados por uma linha de fibra.
- A landing alterna seções de pesos diferentes, em vez de repetir blocos iguais; o fundo escuro fica só no herói, no laboratório de exame, na Solicitação e no rodapé. O papel milimetrado (`--grid-light`, 32px; `--grid-dark`, 48px, nas superfícies escuras) fica sob as evidências, como no timbre do laudo.
- O herói e a Solicitação são painéis recuados de 0.5rem com raio de painel; o rodapé repete a moldura. As duas pontas escuras fecham a leitura.
- Visão geral do admin: faixa de `StatCard` (só contagens, sem zeros, cada uma com link e visível só com a permissão) acima da fila de decisões.
- Um aviso de protótipo em faixa âmbar fica no topo dos painéis enquanto os dados forem fictícios.

## Elevation & Depth

Sistema híbrido: superfícies claras ficam apoiadas na bancada com sombras suaves tingidas de tinta, e a elevação aumenta em resposta ao cursor. Na Sala de exame a profundidade vem da luz radial, da grade esmaecida e de painéis de vidro escuro com desfoque.

### Shadow Vocabulary
- **Apoio** (`0 1px 2px rgba(11, 17, 48, 0.04)`): cartões e botões de contorno em repouso.
- **Elevado** (`0 1px 2px rgba(11,17,48,.04), 0 12px 30px -20px rgba(11,17,48,.35)`): painéis em repouso e cartões clicáveis no hover.
- **Pop** (`0 20px 50px rgba(11, 17, 48, 0.3)`): menus, paleta de comandos, modais e toasts.
- **Brilho de ação** (`0 8px 18px -8px rgba(21, 83, 232, 0.6)`): botão primário no hover.

**The Lift On Response Rule.** A elevação responde à interação. Um cartão clicável sobe 2px e ganha a sombra elevada no hover; um cartão estático não muda.

## Shapes

Cantos suavemente arredondados, crescendo com o tamanho da superfície: 8px em botões e campos, 14px em cartões, 18px em painéis e pílulas totalmente arredondadas para status e contadores. Bordas de 1px em fibra delimitam quase tudo. As abas têm cantos de 8px só em cima e um indicador de 2px que desliza entre elas. O símbolo da marca é um escudo com check.

## Components

### Buttons
Táteis e confiantes.
- **Shape:** cantos de 8px, altura mínima de 2.75rem (2.375rem no tamanho pequeno), peso 500.
- **Primary:** fundo azul de investigação, texto branco, brilho interno de 1px no topo e sombra curta.
- **Hover / Focus:** sobe 1px; o primário escurece para o azul profundo e ganha o brilho de ação. Foco com contorno azul de 2px afastado 2px.
- **Active:** volta à posição e encolhe para 98% em 80ms.
- **Outline:** fundo papel, borda fibra forte; no hover a borda vira tinta.
- **Danger:** fundo papel, texto e borda vermelhos; no hover ganha a lavagem vermelha.
- **Light:** branco com texto marinho, para uso sobre a Sala de exame e campos marinhos.
- **Disabled:** opacidade 45%, sem movimento.

### Chips (Status Pill)
- **Style:** pílula totalmente arredondada, texto de 0.75rem e peso 500, com um ponto de 6px na cor do texto.
- **State:** verde (entregue, íntegro), âmbar (pendente), azul (em exame), vermelho (problema), cinza (neutro). No modo escuro a borda some.

### Cards / Containers
- **Panel:** fundo papel, borda fibra, cantos de 18px, sombra elevada; cabeçalho com título em Plex Sans 600 e ações à direita.
- **Stat card:** cantos de 14px, sombra de apoio, ícone em quadrado de 8px com a lavagem da cor semântica, número em Plex Sans 600 tabular. Variante de destaque com a borda inteira na linha âmbar. Os clicáveis sobem 2px no hover.

### Inputs / Fields
- **Style:** fundo papel, borda fibra forte de 1px, cantos de 8px, sombra interna leve, texto de 1rem.
- **Hover:** a borda escurece levemente.
- **Focus:** borda azul com anel de 4px em azul a 14%.
- **Filtros:** faixa em papel 2 acima das tabelas, com campos lado a lado.

### Navigation
- **Sidebar:** superfície flutuante recuada (`--surface-inset`): papel no claro; marinho com luz radial azul no canto superior no escuro. Item ativo em pílula (`--nav-active-bg` e `--nav-active-ink`); badges de contagem em vermelho (azul quando a contagem é informativa, não urgente). O botão de recolher é um quadrado só com ícone ao lado da marca, nunca no pé da lista, onde um clique perdido recolheria o menu. A lista rola por dentro da sidebar; o botão fica sempre visível. No trilho recolhido cada ícone mostra o nome numa dica ao passar o mouse ou focar.
- **Seções do admin:** seis entradas fixas, na ordem Início, Casos, Clientes, Financeiro, Custódia, Equipe. Uma seção com mais de uma página mostra as **abas de seção** acima do conteúdo (ex.: Custódia → Integridade, Acessos, Exportar auditoria). O link da seção leva à primeira página que o perfil pode ver; seções sem nenhuma página permitida somem. As URLs antigas continuam valendo; páginas de detalhe (um caso, um membro) não mostram as abas.
- **Área do cliente:** três entradas (Painel, Meus casos, Meus dados). Meus dados reúne "Dados cadastrais" e "Pedidos de alteração" como abas de seção, com contagem azul dos pedidos que aguardam a pessoa.
- **Abas de seção (`SectionTabs`):** trilho em pílula com uma placa marinho (azul no escuro) que desliza até a aba ativa; contagem em pílula vermelha ou azul (`tone`). Rótulo acessível próprio ("Páginas de Custódia").
- **Tabs internas:** texto grafite, ativo em azul com peso 500, indicador de 2px que desliza entre abas, contador em mono numa pílula.
- **Landing:** cabeçalho flutuante em pílula, com marca à esquerda, navegação no centro e ações à direita.

### Tabelas
- Cabeçalho fixo (sticky) dentro da própria região de rolagem da tabela, rótulos em Plex Sans 12px peso 500, linhas de 56px, hover em `--paper-2`, algarismos tabulares. O texto das pílulas verdes é `--green-ink`.

### Landing
- **Constelação das áreas (herói):** seis cartões fotográficos em volta do escudo, ligados a ele por um feixe; o cartão ativo mostra o efeito de exame da área (planilha do PJe-Calc, luz UV, pontos papilares, amostra de solo, balancete). Os efeitos são ilustração (`aria-hidden`), com valores de exemplo. No mobile os cartões viram uma faixa com rolagem por encaixe.
- **Para quem:** seção de públicos por perfil, sem logos nem depoimentos.
- **Segure a luz:** a lanterna WebGL sobre a assinatura, operável pelo teclado, com alternativa sem WebGL.
- **Escreva e veja:** quadro de escrita que repete o gesto e mostra a velocidade da mão.
- **Solicitação:** o pico da rolagem. A noite do herói volta com o título em escala de herói e o formulário como uma folha de papel (`--shadow-hero`) sobre a bancada escura; "O que acontece depois" e os contatos ficam ao lado.
- **Sem pulso infinito:** nada pulsa para simular atividade; o ponto verde da legenda é parado e o `CaseTrack` usa `idle`.

### Paleta de comandos (Ctrl K)
- Busca páginas, casos, clientes e **ações**. Com a busca vazia mostra as ações disponíveis e depois todas as páginas. Cada palavra digitada precisa casar ("designar 1041").
- **Ações** (ícone de raio): designar perito, aceitar e cobrar, confirmar pagamento, aprovar pedido. Só aparecem para quem tem a permissão; um pedido de identidade sem anexo nunca vira ação.
- Toda ação passa por um **passo de confirmação** no próprio painel (`alertdialog`), com a frase completa do que vai acontecer e o porquê da escolha ("é quem tem menos casos em exame agora"). Enter confirma, Esc volta à lista sem fechar. O resultado aparece num toast.

### Prévia lateral (Sheet)
- Painel que desliza da direita (até 30rem), com foco preso, Esc e botão "Fechar prévia". Esc não fecha a prévia quando há um modal acima dela.
- **Prévia do caso:** fatos do caso, aviso de divergência de arquivos e o trilho de ações (`ActionRail`) para agir sem sair da lista. O rodapé leva ao caso completo com botão de contorno: o azul fica com a ação do trilho.

### Trilho de ações (ActionRail)
- A próxima ação do caso, conforme a etapa e o perfil, em um único botão primário com o motivo em uma linha. Aparece no detalhe e na prévia do caso.

### Notificações
- Sino na barra superior com contagem azul de novidades não vistas e um ponto azul em cada item novo. Lista os eventos de custódia que vêm de outras pessoas (novo caso, complemento, pagamento, atribuição, laudo) e os pedidos de alteração pendentes, do mais novo ao mais antigo. Fechar o painel marca tudo como visto.

### Fluxo do caso
- **Trilho do caso (`CaseTrack`):** seis etapas (triagem, aguardando pagamento, material insuficiente, pago, em exame, entregue) com pontos sobre a linha; a grade de rótulos acompanha o número de etapas.
- **Idade na etapa (`StageAge`):** quantos dias úteis o caso está parado; acima de 3 dias úteis vira alerta âmbar e o caso conta como parado.
- **Filtro segmentado:** pílulas para alternar recortes de lista (ex.: todos, parados, meus) com contagem.
- **Carta e selo do caso:** o cliente lê o caso como uma carta com o selo da etapa, não como uma tabela.
- **Triagem de pedidos:** cartões de pedido de alteração com aprovar e recusar; aprovar fica desabilitado, com a explicação ligada por `aria-describedby`, quando falta o anexo obrigatório. Quem não pode decidir não vê os botões.

### Tabelas vazias
- Quando um filtro zera a tabela, o estado vazio diz isso e oferece "Limpar filtros" (botão de contorno), em vez de esconder a tabela.

### Gráficos
- Barras com o valor de cada mês escrito acima do rótulo, numa linha só, para que o número se leia sem passar o mouse. Valores em dinheiro vão em milhares (2,3) com a unidade no subtítulo ("barras em R$ mil"); contagens vão inteiras.

### Sala de exame (Exam Surface)
A superfície escura dos momentos especiais: fundo radial marinho, grade de 28px esmaecida por máscara radial e painéis de vidro com gradiente branco de 7% a 2,5%, borda branca a 10% e desfoque de 8px. Texto em tinta de exame; legendas em exame esmaecido; destaques em acento de exame.

### Timeline
As etapas do caso que o cliente acompanha: o componente que materializa o princípio de transparência do produto.

### Momentos de encanto
Raros e ligados a fatos reais da custódia; nunca para um clique comum. Todos param sob `prefers-reduced-motion` e nenhum atrasa a tarefa.
- **Hash escrito à tinta (`HashInk`):** os caracteres de um hash assentam da esquerda para a direita, do azul para a cor do texto, como se a leitura passasse pelo arquivo. Leitores de tela recebem o valor uma vez.
- **Laudo entregue:** na primeira vez que o navegador mostra um caso entregue, o selo da carta é carimbado (cai girando, pressiona e a tinta se espalha uma vez) e o SHA-256 do laudo se escreve. Visitas seguintes mostram a carta pronta.
- **Recibo lacrado:** ao enviar um complemento, o diálogo vira um recibo ("Recebido e lacrado às 14:02") com arquivo, caso, hora e o hash completo, em vez de um toast que some.
- **Bancada limpa:** com a fila de decisões vazia, a visão geral diz "Bancada limpa." e mostra o que segue andando sem a pessoa (casos em exame, casos com o cliente, último laudo), escondendo contagens zero.
- **Leitura de integridade:** na verificação manual cada hash se escreve quando sua linha é lida; uma leitura sem divergências deixa o cartão da última verificação verde, com "tudo confere", até a próxima.

### Ícones
- Só ícones Lucide. Ícone dentro de texto usa a classe `.inline-icon` para alinhar à linha. Nada de emoji nem símbolos unicode (✓, ⚠, 🔒) como ícone.

## Do's and Don'ts

### Do:
- **Do** usar o azul de investigação só para a ação principal, o foco e o ponto que pede atenção.
- **Do** escrever hashes, IDs de caso, datas técnicas e rótulos de seção em IBM Plex Mono.
- **Do** usar Plex Sans 600 via `--font-title` para títulos e números dos painéis, com algarismos tabulares nos indicadores; a Spectral fica para os momentos.
- **Do** dar resposta tátil aos controles: brilho interno no primário, subida de 1px no hover e pressão de 98% no clique.
- **Do** reservar a Sala de exame para login, cabeçalho da visão geral, integridade de arquivos e laudo entregue.
- **Do** manter a faixa âmbar de protótipo visível enquanto os dados forem fictícios.
- **Do** manter todo movimento em repouso, sem esconder conteúdo, sob `prefers-reduced-motion`.
- **Do** tocar entradas escalonadas e contadores só na primeira visita a uma rota na aba; ao voltar, a página aparece pronta com os números finais.
- **Do** confirmar toda ação rápida (paleta, prévia) com a frase completa do que vai acontecer.

### Don't:
- **Don't** usar martelos, balanças, colunas gregas, apertos de mão, dourado ou bibliotecas de livros.
- **Don't** usar roxo ou lavanda, nem mesmo em status.
- **Don't** escurecer telas inteiras do painel fora dos momentos da Sala de exame; a equipe usa o admin o dia inteiro.
- **Don't** transformar o painel em um kit genérico de dashboard com cartões iguais, gradientes neon ou vidro em todo bloco.
- **Don't** escrever a marca em caixa alta; "Veri" em azul e "dok" em tinta ou marinho.
- **Don't** usar negrito na Spectral (Spectral nunca em negrito); a ênfase vem do tamanho e do itálico.
- **Don't** usar barras laterais coloridas (`border-left` grossa) para marcar cartões ou avisos.
- **Don't** pôr rótulo, número de item ou pílula acima de um título (The Heading Speaks Rule).
- **Don't** usar cor literal nos componentes da landing; os efeitos usam os instrumentos da noite e `color-mix()`.
- **Don't** usar texto visível abaixo de 11px, nem em ilustrações.
- **Don't** criar uma sétima seção no admin: uma página nova entra como aba de uma seção existente.

## Referências
Um portal SaaS (produto como herói, abas-pílula), um dashboard com canvas e painéis flutuantes e páginas de clientes de SaaS (só o padrão de prova; sem logos nem depoimentos inventados). Parecer completo em `docs/superpowers/specs/2026-12-06-refino-visual-design.md`.
