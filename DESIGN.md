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
  fiber: "#e1e6f0"
  fiber-strong: "#c9d2e4"
  line-soft: "#edf0f6"
  graphite: "#5a6478"
  verified-green: "#1e8e5a"
  verified-green-wash: "#e7f5ee"
  caution-amber: "#8a6412"
  caution-amber-wash: "#fdf6e4"
  caution-amber-line: "#d9a93a"
  alert-red: "#b3261e"
  alert-red-wash: "#fdecea"
  alert-red-line: "#f1c4c0"
  neutral-wash: "#eef0f4"
  exam-ink: "#e8ecf8"
  exam-muted: "#8a95b8"
  exam-accent: "#8fb0ff"
  sidebar-ink: "#aab4d4"
  sidebar-active: "#6f97ff"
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
  title:
    fontFamily: "Spectral, Georgia, serif"
    fontSize: "clamp(1.15rem, 1.1rem + 0.3vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "-0.005em"
  stat:
    fontFamily: "Spectral, Georgia, serif"
    fontSize: "clamp(1.75rem, 1.35rem + 1vw, 2.25rem)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.01em"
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
    textColor: "{colors.verified-green}"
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
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.sidebar-ink}"
    width: "{spacing.sidebar}"
---

# Design System: Veridok

<!-- impeccable:design-map -->
Name: Veridok
Colors: primary: investigation-blue #1553e8; secondary: deep-navy #16224f; tertiary: exam-ink #e8ecf8; neutral: ink #0b1130; semantic: verified-green #1e8e5a; primary: investigation-blue-deep #0e42be (+20 more in the sidecar)
Fonts: Spectral (display, headline, title, stat); IBM Plex Sans (body, body-small); IBM Plex Mono (label, label-small)
Spacing: gutter clamp(1.25rem, 0.5rem + 3vw, 2rem), container 90rem, control 2.75rem, control-sm 2.375rem, sidebar 248px
Radius: xs 4px, sm 6px, button/field 8px, md 10px, card 14px, panel 18px, pill 999px (tokens only, no raw px)
Titles: display > page > metric > section 1.5rem > panel (tokens --title-*, no loose serif sizes)
North Star: "A Bancada de Exame"
Rules:
- The One Signal Rule. O azul de investigação é o único acento de ação.
- The Earned Dark Rule. A Sala de exame aparece só em momentos que a merecem: login, cabeçalho da visão geral, integridade de arquivos e laudo entregue.
- The No-Gold Rule. Nada de dourado, roxo ou lavanda.
- The Three Voices Rule. Serifada para o que se lê como título ou número, sans para o que se usa, mono para o que se registra.
- The Regular Serif Rule. Spectral 300 nos títulos de display, 400 no resto; ênfase por tamanho e itálico, nunca negrito.
- The Lift On Response Rule. A elevação responde à interação.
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
- Don't usar negrito na Spectral para criar ênfase.
- Don't usar barras laterais coloridas (`border-left` grossa) para marcar cartões ou avisos.
- Don't criar uma sétima seção no admin: uma página nova entra como aba de uma seção existente.
Do:
- Do usar o azul de investigação só para a ação principal, o foco e o ponto que pede atenção.
- Do escrever hashes, IDs de caso, datas técnicas e rótulos de seção em IBM Plex Mono.
- (+7 more)
Full: .impeccable/design-full.md (read a section when you need its detail)
