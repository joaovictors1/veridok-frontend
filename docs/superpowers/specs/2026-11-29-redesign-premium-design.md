# Redesign premium do frontend Veridok — design

Data: 29/11/2026 · Branch: `redesign/premium` (sai de `master`, volta por revisão do dono antes do merge)

## 1. Intenção e porquê

A Veridok vende rigor técnico (perícia grafotécnica e documentoscopia) a advogados, escritórios,
empresas e pessoas físicas. A landing já transmite cuidado editorial; a **área do cliente** e o
**painel admin** parecem básicos, sem o mesmo nível. Como o painel é onde o cliente passa mais tempo
e onde a equipe trabalha o dia todo, a queda de qualidade ali enfraquece a confiança que a landing
cria. O dono quer que o produto inteiro passe a impressão de **site mais caro e robusto**:
animações fluidas, visual sofisticado, sóbrio e moderno, boas imagens e bons ícones.

Escopo: **somente frontend**. O backend descrito na proposta comercial (VM, PostgreSQL, Stripe)
não entra; os dados continuam fictícios no store em memória (`src/store/demo-store.ts`).

## 2. Objetivos, não-objetivos, anti-objetivos

**Objetivos**
- Redesenhar visualmente a área do cliente (`/client/*`) e o painel admin (`/admin/*`), todas as
  telas existentes, até ficarem no nível da landing ou acima.
- Refinar a landing (`/`) com a skill `design-taste-frontend` nas cores da marca, trocando as
  ilustrações por espaços para imagens que o dono vai gerar no GPT.
- Um único sistema visual para as três frentes.

**Não-objetivos**
- Funcionalidades novas, telas novas, backend, autenticação real, pagamentos reais.
- Mudar regras de negócio, permissões por perfil ou o modelo de dados (`src/types/domain.ts`).
- Perícia digital como serviço: ficam os 4 serviços grafotécnicos atuais; a estrutura não deve
  impedir acrescentar serviços e tipos de arquivo depois, sem redesenho.

**Anti-objetivos** (falha mesmo que "funcione")
- Cara de painel genérico/template (shadcn padrão, dashboards de kit).
- Animação chamativa ou que atrapalhe o uso diário; algo piscando sem motivo.
- Efeitos escuros em toda parte cansando quem usa o admin o dia todo.
- Regressão: tela, fluxo, permissão ou acessibilidade que funcionava e deixou de funcionar.

## 3. Restrições

- Stack atual: Next 16.4.6 (App Router, Turbopack), React 19.3, TypeScript, **CSS Modules +
  `src/styles/tokens.css`**, sem Tailwind. Ler `node_modules/next/dist/docs/` antes de usar APIs do
  Next (ver `AGENTS.md`: esta versão tem mudanças).
- Identidade da landing mantida: azul-marinho `--navy #16224f`, tinta `--ink #0b1130`, azul
  `--blue #1553e8`; Spectral (títulos), IBM Plex Sans (texto), IBM Plex Mono (rótulos/IDs/hashes).
  Logo: escudo azul com check + "Veri" azul / "dok" tinta.
- Todo texto em português do Brasil. Avisos de "protótipo / dados fictícios" continuam visíveis.
- `prefers-reduced-motion`: tudo em repouso e nada escondido.
- Acessibilidade atual (skip link, foco visível, rótulos, Esc fecha menus) preservada.
- Sem roxo/lavanda no design (regra da skill taste): o status hoje roxo muda de cor.

## 4. Abordagens consideradas

1. **Evoluir o que existe (escolhida pelo dono).** Mesmo projeto e mesmo sistema de estilos;
   redesenho de baixo para cima: tokens → 17 componentes de `src/components/ui` → as duas molduras
   (`client-shell`, `admin-shell`, `auth-shell`) → cada tela. Duas dependências pequenas: `motion`
   (animações de layout, transições, contagem, traço) e `lucide-react` (ícones finos). Como os
   componentes são compartilhados, cada melhoria vale para os dois painéis; telas e dados atuais
   seguem funcionando.
2. **Tailwind + shadcn/ui.** Muitos componentes prontos, mas reescreve praticamente todo o CSS e
   puxa para o visual genérico que é anti-objetivo. Descartada.
3. **Refazer os painéis do zero.** Joga fora telas e regras de permissão funcionando, sem ganho
   visual que a 1 não dê. Descartada.

## 5. Direção visual (decidida com o dono via mockups)

**"Híbrido" (base do dia a dia) com toques de "Sala de exame" (momentos especiais).**

### 5.1 Base — Híbrido
```
┌──────────┬──────────────────────────────────────────┐
│ ▣ Veridok│ PAINEL DO CLIENTE                        │
│          │ Olá, Marcos.                             │
│ ⌂ Painel │ [🔍 2 casos] [⚠ 1 pendência] [✓ 1 laudo]  │
│ ▤ Casos  │ ┌ VD-1042 · Laudo grafotécnico ─ Em exame ┐
│ ◯ Dados  │ │ ～～～～～～●┈┈┈┈┈┈┈┈                 │
│ ≡ Pedidos│ └ Cadastro … Exame … Entrega ────────────┘
└──────────┴──────────────────────────────────────────┘
```
- **Navegação lateral azul-marinho** (`--navy`) nos dois painéis; item ativo com fundo
  translúcido e filete azul claro à esquerda. Hoje a área do cliente usa abas no topo: passa a ter
  a mesma lateral (4 itens), colapsando para menu em tela cheia no celular.
- **Conteúdo em fundo claro frio** (`--surface #f4f6fb`), cartões brancos, borda fina `--fiber`,
  sombra leve e longa (`0 12px 30px -20px rgba(11,17,48,.35)`), raio de cartão ~14px.
- **Títulos de página em Spectral** grande (saudação "Olá, Marcos." / "Bom dia, José.");
  **rótulos em Plex Mono caixa-alta** com espaçamento (ex.: `PAINEL DO CLIENTE`, `VD-1042`);
  números grandes dos indicadores em Spectral.
- **Ícones Lucide** traço 1.5, dentro de cápsulas 28px com fundo suave da cor semântica
  (azul-claro, âmbar, verde, vermelho).
- **Linha do tempo do caso** (`components/ui/timeline`, `features/client/components/case-track`):
  desenhada como **traço de caneta** (curva SVG) até a etapa atual, que se desenha ao carregar;
  trecho futuro tracejado cinza; ponto na etapa atual. Rótulos das 7 etapas abaixo. Fallback
  estático no reduced-motion.
- **Status (pills):** "Em exame" deixa de ser roxo → azul (`--blue-light`/`--blue`); demais
  mantêm a lógica semântica (verde concluído, âmbar pendência, vermelho atraso/divergência,
  cinza neutro).
- Tabelas (`data-table`): cabeçalho em mono pequeno, linhas com hover suave, códigos/hashes em mono,
  ações discretas aparecendo no hover (sempre acessíveis por teclado).

### 5.2 Momentos especiais — Sala de exame
Fundo escuro com brilho azul radial (`#1b2b66 → #0d1638 → #080d24`), grade fina sutil mascarada,
painéis translúcidos com borda clara 10%. Usado **só** em:
- **Telas de login/cadastro** (cliente e admin): o painel de arte (`auth-art`) vira a sala escura.
- **Cabeçalho da visão geral do admin** (faixa superior com a saudação e os indicadores).
- **Integridade de arquivos** (`/admin/integrity`): o bloco de resumo é escuro; "Verificar todos"
  dispara uma varredura animada linha a linha (código do arquivo "conferido", ✓ verde ou ⚠
  vermelho), usando a verificação que o store já faz.
- **Laudo entregue** (cliente): o caso concluído / laudo disponível ganha um cartão escuro de
  destaque com o botão de download.

### 5.3 Movimento
- Entrada em cascata suave dos blocos ao abrir cada página (uma vez, ~60ms entre itens,
  ease `--ease`). **Nada aparece conforme a rolagem** (regra da skill taste).
- Transição curta entre páginas dos painéis (fade + 6px).
- Números dos indicadores contam até o valor ao carregar.
- Indicador de aba/navegação desliza entre itens (layout animation).
- Hover: cartão clicável sobe 2px, botões avançam e "afundam" ao clicar, sublinhados se desenham.
- Modais e toasts com entrada por mola suave.
- Tudo desligado com `prefers-reduced-motion`.

## 6. Escopo por frente

### 6.1 Base visual (primeiro)
- `src/styles/tokens.css`: nova escala de sombras, raios (cartão ~14px, painel ~18px, botão 8px),
  cores do modo escuro "sala de exame", tokens de movimento (durações), remoção do roxo.
- `src/styles/globals.css`: ajustes de base (foco, seleção, rolagem).
- Os 17 componentes de `src/components/ui` redesenhados no novo sistema, mesma API pública
  (props) sempre que possível, para não mexer nas telas à toa.
- `Logo`: usa o escudo real (o mesmo de `src/app/icon.svg`).

### 6.2 Área do cliente
Telas: login, cadastro, painel, casos, detalhe do caso, dados (perfil), pedidos. Nova moldura com
lateral; painel com saudação, 3 indicadores com ícone, cartão "Enviar um novo caso", casos
recentes com a linha-traço; detalhe do caso com linha do tempo grande, arquivos (com código de
verificação em mono e selo "registrado"), laudos e complementos.

### 6.3 Painel admin
Telas: login, visão geral, casos (+detalhe), usuários (+detalhe e abas), pedidos de alteração,
financeiro, laudos (+detalhe), registro de acessos, integridade, exportar auditoria, equipe
(+detalhe), configurações. Mesma linguagem do cliente com densidade maior (tabelas), seletor
"Ver como" e permissões por perfil intactos.

### 6.4 Landing
Refinada com a skill `design-taste-frontend`, tipo **service**, cores da marca via
`start.mjs brand` (não sortear paleta), mantendo Spectral/Plex. Dentro das regras da skill:
fundos de cor sólida, uma entrada no herói, 1–2 "momentos" sorteados pela skill, camada de
hover, sem efeitos/gradientes/brilhos e sem revelar conteúdo na rolagem (o componente
`Reveal` sai da landing). Conteúdo e seções atuais preservados (herói, olhar técnico, serviços,
exame visual, método, área do cliente, dúvidas, formulário), ajustados ao que a skill pedir
(uma seção por tela etc.).
- **Imagens (decisão do dono):** fotos geradas pelo dono no GPT a partir de
  `docs/image-prompts.md` (10 imagens, cada uma com caminho em `public/images/landing/…`,
  proporção e prompt). **Sem fotos de banco de imagens.** A landing é a última etapa; usa as
  imagens que já estiverem na pasta. Espaço cuja imagem ainda não chegou mostra um fundo
  bem acabado nas cores da marca (nunca vazio) e conta como pendência do gate até a imagem chegar.
  Os componentes leem a imagem pelo caminho fixo: trocar = salvar o arquivo.
- **Textos (decisão do dono):** liberado ajustar os textos da landing pelas regras da skill
  (títulos, fato concreto na primeira tela, seções juntadas/divididas). As mudanças são revistas
  pelo dono no Pull Request. Os 4 serviços, o método em 4 etapas, o FAQ e os avisos de que o exame
  não garante resultado judicial continuam com o mesmo conteúdo factual; nada é inventado
  (números, clientes, depoimentos, registros profissionais).
- O gate da skill roda contra o servidor de desenvolvimento (`--start http://localhost:3000/`).

**Como a skill se encaixa (decisões do construtor, marcadas como tal):**
- **Alcance:** as regras da skill valem **só para `/`**. Painéis e telas de login seguem a seção 5
  (contagem, traço, cascata e "Sala de exame" são permitidos lá). A "Sala de exame" nunca entra
  na landing.
- **Kit vs. sistema próprio:** os resultados sorteados pela skill (herói, navegação, rodapé, estilo
  de botão, momentos) são **reimplementados em CSS Modules sobre `tokens.css`**; o kit da skill
  (`starter.html`, `system.css/js`) não é copiado para o app e **não** se liga o `output: 'export'`.
  Paleta e fontes da marca prevalecem sobre o sorteio (Spectral não está na biblioteca da skill:
  fica a Spectral). Isso mantém um sistema só.
- **Gate:** meta é `GATE: PASS`; itens exigidos pela marca/escopo que o gate reprove (aviso
  "Página demonstrativa", formulário de simulação) recebem waiver documentado em
  `.taste-skill/waivers.json`. `GATE: OPEN` com waivers justificados é aceitável para o commit.
- **Avisos de dados fictícios:** continuam no topo dos painéis, nas telas de login (como linha de
  aviso, não como legenda sob a arte) e numa linha do rodapé da landing.

## 7. Entrega

- Commits por etapa na branch `redesign/premium`: base visual → área do cliente → admin → landing.
- `npm run build` e `npm run lint` passando ao fim de cada etapa.
- Verificação visual de cada tela no navegador (desktop 1440 e celular 390).
- Ao fim: push da branch e Pull Request para `master` para o dono revisar; **nada é juntado
  sem a revisão dele**.
- `.superpowers/` (mockups do brainstorming) no `.gitignore`.

## 8. Deixado para quem constrói

- Detalhes finos de espaçamento, tamanhos e curvas de animação dentro das diretrizes acima.
- Qual mecanismo de transição de página usar (Motion vs. View Transitions do Next 16), conforme
  o que funcionar melhor com o App Router desta versão.
- Pequenos ajustes de API dos componentes `ui` quando o redesenho exigir, atualizando as telas
  que os usam.

## 9. Revisão de direção da landing (29/11/2026, após a primeira entrega)

O dono avaliou a landing feita sob as regras "service" da skill taste (fundos lisos, sem herói
escuro, sem efeitos, uma seção por tela) como **pior e mais simples** que a anterior. Nova direção,
aprovada em mockup: **a landing anterior volta como base e é elevada**. Herói azul-marinho editorial
com a foto do dono como "lâmina de exame" (anotações desenhadas, etiquetas Traço/Pressão/Ritmo,
cartões de vidro, régua, granulação e grade); "01 / O olhar técnico" com a macro do traço e uma
lente de aumento real (×3); "02 / Serviços" em fundo escuro com quatro cartões de foto; "03 / Exame
visual" com o comparador de luz comum × luz rasante; método, área do cliente, dúvidas e formulário
da versão anterior. As regras de contenção da skill taste deixam de valer para a landing.

## 10. Painéis um nível acima (29/11/2026)

Direção aprovada em mockup: **"Dossiê vivo" (claro, com dados) + botão de modo escuro**. Gráficos
SVG próprios (`src/components/charts`: tendência, barras, anel, funil, mapa de atividade) com dados
reais do store; indicadores com variação (▲▼) e mini-gráfico; visão geral do admin com faturamento de
6 meses, funil de casos, laudos por mês, anel de integridade, arquivos recentes com miniatura e mapa de
acessos; painel do cliente com "Seus arquivos" (anel + miniaturas). Modo escuro nos painéis
(`data-theme="dark"` em `<html>` enquanto um painel está aberto), lembrado no navegador e aplicado antes
da primeira pintura; a landing não muda de tema.
