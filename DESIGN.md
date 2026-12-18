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

<!-- impeccable:design-map -->
Name: Veridok
Colors: primary: investigation-blue #1553e8; secondary: deep-navy #16224f; tertiary: exam-ink #e8ecf8; neutral: ink #0b1130; semantic: verified-green #177449; primary: investigation-blue-deep #0e42be (+20 more in the sidecar)
Fonts: Spectral 300/400 (display, headline: só nos momentos); Playfair Display 600 na landing (escopo .landing, headline-landing); IBM Plex Sans (title, stat via --font-title 600, body, body-small, label-table); IBM Plex Mono (label, label-small)
Spacing: gutter clamp(1.25rem, 0.5rem + 3vw, 2rem), container 90rem, control 2.75rem, control-sm 2.375rem, sidebar 248px
Radius: xs 4px, sm 6px, button/field 8px, md 10px, card 14px, panel 18px, pill 999px (tokens only, no raw px)
Titles: display > page > metric > section 1.5rem > panel (tokens --title-*, no loose sizes); family/weight/tracking via --font-title, --title-weight 600, --title-tracking -0.02em
Shell: --canvas behind panels; floating inset sidebar (--inset-gap 12px, panel radius; paper in light, navy in dark); active nav = pill (--nav-active-bg/--nav-active-ink)
Tables: sticky header in the table's own scroll region, Plex Sans 12px/500, 56px rows, --paper-2 hover; green pill text --green-ink
North Star: "A Bancada de Exame"
Rules:
- The One Signal Rule. O azul de investigação é o único acento de ação.
- The Earned Dark Rule. A Sala de exame aparece só em momentos que a merecem: login, cabeçalho da visão geral, integridade de arquivos e laudo entregue. Na landing: herói, bancada de integridade (forense digital), Solicitação e rodapé.
- The No-Gold Rule. Nada de dourado, roxo ou lavanda. O âmbar é semântico (atenção), nunca decorativo.
- The Moments Rule. A serifada aparece nos momentos: a landing (Playfair Display 600, escopada em .landing), login, carta do caso e recibo, laudo, os cabeçalhos escuros da Sala de exame (visão geral e integridade) e o motivo citado na triagem. Nos painéis, títulos e números usam Plex Sans 600 com tracking −0,02em, via `--font-title`. Spectral nunca em negrito. Reverter D1 leva duas linhas: `--font-title` de volta à serifada e `--title-weight` a 400 (só a Spectral 300/400 está carregada).
- The Lift On Response Rule. A elevação responde à interação.
- The Heading Speaks Rule. Nenhum rótulo, número de item ou pílula acima de um título.
Elevation:
- Apoio: 0 1px 2px rgba(11, 17, 48, 0.04)
- Elevado (--shadow-raised): contato + queda curta + queda longa, em camadas
- Sobreposto (--shadow-overlay): modal, paleta de comandos, notificações
- Hero (--shadow-hero): os blocos da Sala de exame
- Brilho de ação: 0 8px 18px -8px rgba(21, 83, 232, 0.6)
Don't:
- Don't usar martelos, balanças, colunas gregas, apertos de mão, dourado ou bibliotecas de livros.
- Don't usar roxo ou lavanda, nem mesmo em status.
- Don't escurecer telas inteiras do painel fora dos momentos da Sala de exame; a equipe usa o admin o dia inteiro.
- Don't transformar o painel em um kit genérico de dashboard com cartões iguais, gradientes neon ou vidro em todo bloco.
- Don't escrever a marca em caixa alta; "Veri" em azul e "dok" em tinta ou marinho.
- Don't usar negrito na Spectral (Spectral nunca em negrito); a ênfase vem do tamanho e do itálico.
- Don't usar barras laterais coloridas (`border-left` grossa) para marcar cartões ou avisos.
- Don't usar texto visível abaixo de 11px (label-small é o piso), nem em ilustrações.
- Don't usar cor literal nos componentes da landing; os efeitos usam os instrumentos da noite (--night, --beam, --uv…) e color-mix().
- Don't criar uma sétima seção no admin: uma página nova entra como aba de uma seção existente.
Do:
- Do usar o azul de investigação só para a ação principal, o foco e o ponto que pede atenção.
- Do escrever hashes, IDs de caso, datas técnicas e rótulos de seção em IBM Plex Mono.
- (+7 more)
Landing: Playfair Display 600 e papel milimetrado (--grid-light/--grid-dark), como laudo e e-book; cabeçalho flutuante em pílula; cabeçalho com o menu "Áreas" (disclosure, painel de papel com as seis áreas e dez especialidades); herói com a constelação das seis áreas (efeitos de exame aria-hidden, paleta "instrumentos da noite" em landing.module.css); "Para quem" por público; "Mude uma vírgula" (bancada de integridade, SHA-256 no navegador) e "Escreva e veja"; Solicitação como pico: noite do herói, título em escala de herói, formulário como folha de papel sobre a bancada; fundo escuro só no herói, na bancada de integridade, na Solicitação e no rodapé; nada pulsa para simular atividade; sem rótulo acima dos títulos.
Admin overview: faixa de StatCards (só contagens, sem zeros, por permissão) acima da fila de decisões.
Referências: portal SaaS (produto como herói, abas-pílula), dashboard com canvas e painéis flutuantes, páginas de clientes (só o padrão; sem logos nem depoimentos inventados). Detalhe em docs/superpowers/specs/2026-12-06-refino-visual-design.md.
Full: .impeccable/design-full.md (read a section when you need its detail)
