# Redesign premium do frontend Veridok — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesenhar a área do cliente, o painel admin e a landing da Veridok num único sistema visual premium (direção "Híbrido" + momentos "Sala de exame"), sem mudar funcionalidades.

**Architecture:** Evoluir o app Next existente de baixo para cima: tokens → kit `src/components/ui` (mesma API pública) → primitivas de movimento → molduras → telas. Cada melhoria no kit vale para os dois painéis. A landing é refeita por último com a skill `design-taste-frontend`, reimplementada em CSS Modules.

**Tech Stack:** Next 16.4.6 (App Router), React 19.3, TypeScript, CSS Modules + `src/styles/tokens.css`, `motion` (animação), `lucide-react` (ícones), `vitest` (testes de funções puras).

**Spec:** `docs/superpowers/specs/2026-11-29-redesign-premium-design.md` — leia antes de qualquer task; as seções 5 e 6 definem o visual.

## Global Constraints

- Branch `redesign/premium`; nunca commitar em `master`; o merge só acontece após revisão do dono via Pull Request.
- Ler `node_modules/next/dist/docs/` antes de usar qualquer API do Next (ver `AGENTS.md`).
- Sem Tailwind, sem shadcn, sem outra lib de UI. Dependências novas permitidas: `motion`, `lucide-react`, `vitest` (dev).
- Cores da marca: `--ink #0b1130`, `--navy #16224f`, `--blue #1553e8`, `--surface #f4f6fb`, `--fiber #e1e6f0`. Sala de exame: gradiente `#1b2b66 → #0d1638 → #080d24`.
- Fontes: Spectral (títulos e números grandes), IBM Plex Sans (texto), IBM Plex Mono (rótulos caixa-alta, IDs `VD-…`, hashes).
- **Nenhum roxo/lavanda** em lugar nenhum (`purple` sai do tipo `Tone`).
- Textos em português do Brasil; avisos de "protótipo / dados fictícios" continuam visíveis (topo dos painéis, login, rodapé da landing).
- `prefers-reduced-motion: reduce` → tudo em repouso e visível no estado final.
- Nada aparece conforme a rolagem (sem reveal-on-scroll), em nenhuma frente.
- Funcionalidade, permissões por perfil, rotas e modelo de dados (`src/types/domain.ts`) inalterados.
- Cada task termina com `npm run lint`, `npm run build`, `npm test` e `npm run smoke` passando.
- Commits com o rodapé `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Movimento reduzido:** com `prefers-reduced-motion: reduce`, entradas em cascata, contagem dos números e traço da linha do tempo aparecem já no estado final (nada invisível, nenhum número em 0). → testes em Task 3 e Task 4.
2. **Valores não numéricos nos indicadores:** `StatCard` recebe `"R$ 1.480"`, `"R$ 2.825"`, `"—"`, `0`; a contagem nunca mostra `NaN` e termina exatamente no texto original. → teste em Task 3.
3. **Estados do caso na linha-traço:** caso com pendência ("Material insuficiente", etapa parada), caso entregue (traço completo, sem ponto "atual") e caso na etapa 1. → teste em Task 4.
4. **Troca de perfil "Ver como":** depois do novo shell, um perfil sem permissão (ex.: Atendimento) não vê itens proibidos no menu e é redirecionado se abrir a URL direto. → verificação em Task 9.
5. **Celular 390px:** menu lateral vira menu em tela cheia, `Esc` fecha e devolve o foco ao botão; tabelas rolam na horizontal dentro do painel, sem rolagem lateral da página. → verificação em Tasks 7 e 9.

---

### Task 1: Base de ferramentas

**Files:**
- Modify: `package.json` (deps + scripts `test`, `smoke`)
- Create: `vitest.config.ts`, `scripts/smoke-routes.mjs`, `src/lib/__tests__/sanity.test.ts`

**Interfaces:**
- Produces: `npm test` (vitest, alias `@` → `src`), `npm run smoke` (build já feito → sobe `next start -p 3100`, faz GET em cada rota, falha se status ≠ 200 ou HTML contém `Application error`).

- [ ] **Step 1:** `npm install`, depois `npm install motion lucide-react` e `npm install -D vitest`.
- [ ] **Step 2:** `vitest.config.ts` com `resolve.alias: { "@": <abs>/src }`, `test.include: ["src/**/*.test.ts"]`, environment `node`. Script `"test": "vitest run"`.
- [ ] **Step 3:** Teste `sanity.test.ts`: `expect(fakeHash("a")).toHaveLength(64)` importando `@/lib/hash`. Rodar `npm test` → PASS (prova o alias).
- [ ] **Step 4:** `scripts/smoke-routes.mjs` com a lista de rotas: `/`, `/client/login`, `/client/register`, `/client/dashboard`, `/client/cases`, `/client/cases/<id do seed>`, `/client/profile`, `/client/requests`, `/admin/login`, `/admin/overview`, `/admin/cases`, `/admin/cases/<id>`, `/admin/users`, `/admin/users/<id>`, `/admin/change-requests`, `/admin/finance`, `/admin/reports`, `/admin/reports/<id>`, `/admin/access-log`, `/admin/integrity`, `/admin/audit-export`, `/admin/team`, `/admin/team/<id>`, `/admin/settings` (ids reais lidos de `src/data/seed.ts`). Mata o servidor ao terminar. Script `"smoke": "node scripts/smoke-routes.mjs"`.
- [ ] **Step 5:** `npm run lint && npm run build && npm test && npm run smoke` → tudo verde no código atual (linha de base).
- [ ] **Step 6:** Commit `chore: add motion, lucide, vitest and route smoke test`.

### Task 2: Tokens e fim do roxo

**Files:**
- Modify: `src/styles/tokens.css`, `src/styles/globals.css`, `src/lib/constants.ts:15,42,50`, `src/components/ui/status-pill.module.css`
- Test: `src/lib/__tests__/constants.test.ts`

**Interfaces:**
- Produces (CSS vars, usadas por todas as tasks seguintes):
  `--radius-card: 14px; --radius-panel: 18px; --radius-button: 8px; --radius-field: 8px;`
  `--shadow-card: 0 1px 2px rgba(11,17,48,.04); --shadow-raised: 0 12px 30px -20px rgba(11,17,48,.35); --shadow-pop` (mantém);
  `--exam-bg: radial-gradient(120% 80% at 80% 0%, #1b2b66 0%, #0d1638 45%, #080d24 100%); --exam-line: rgba(255,255,255,.1); --exam-panel: linear-gradient(180deg, rgba(255,255,255,.07), rgba(255,255,255,.025)); --exam-ink: #e8ecf8; --exam-muted: #8a95b8; --exam-accent: #8fb0ff;`
  `--dur-fast: 160ms; --dur: 320ms; --dur-slow: 700ms; --stagger: 60ms;`
  `--sidebar-w: 248px;`
- Produces: `Tone = "amber" | "blue" | "green" | "red" | "gray"`.

- [ ] **Step 1: Teste que falha** — `constants.test.ts`: percorre todos os mapas `[label, tone]` exportados de `@/lib/constants` e `expect(tone).not.toBe("purple")`; e `expect(STATUS_MAP.examination[1]).toBe("blue")` (use os nomes reais dos mapas das linhas 42 e 50).
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Trocar `"purple"` por `"blue"` nas linhas 42/50, remover `purple` de `Tone`, `--purple*` dos tokens e `.purple` do pill; acrescentar os tokens acima; em `globals.css`: `::selection` azul-claro, foco `outline: 2px solid var(--blue); outline-offset: 2px`, e o bloco global `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; } }`.
- [ ] **Step 4:** `npm test` → PASS; `npm run build` → sem erro de tipo.
- [ ] **Step 5:** Commit `style: new design tokens, drop purple tone`.

### Task 3: Primitivas de movimento

**Files:**
- Create: `src/components/motion/stagger.tsx`, `src/components/motion/count-up.tsx`, `src/components/motion/page-transition.tsx`, `src/components/motion/index.ts`, `src/lib/numeric.ts`
- Test: `src/lib/__tests__/numeric.test.ts`

**Interfaces:**
- Produces:
  - `splitNumeric(value: string | number): { prefix: string; number: number | null; suffix: string; decimals: number; grouping: boolean }` — encontra o primeiro número em formato pt-BR (`1.480`, `2.825,50`, `12`).
  - `formatNumeric(parts: ReturnType<typeof splitNumeric>, n: number): string` — remonta com `toLocaleString("pt-BR")`, mesmas casas decimais.
  - `<Stagger as?="div"|"ul"|"section" className?>` + `<StaggerItem as?>`: filhos entram com opacidade 0→1 e y 8px→0, atraso `index * 60ms`, uma vez, ao montar (nunca por rolagem). Reduced motion: renderiza estático.
  - `<CountUp value={string|number} duration?={900} />`: anima só a parte numérica; texto final idêntico ao `value`; `number === null` → renderiza `value` direto; reduced motion → valor final imediatamente.
  - `<PageTransition>{children}</PageTransition>`: fade + y 6px na troca de `usePathname()`.

- [ ] **Step 1: Testes que falham** (`numeric.test.ts`):
  - `splitNumeric("R$ 1.480")` → `{ prefix: "R$ ", number: 1480, suffix: "", decimals: 0 }`
  - `formatNumeric(splitNumeric("R$ 1.480"), 1480)` → `"R$ 1.480"`
  - `formatNumeric(splitNumeric("R$ 2.825,50"), 2825.5)` → `"R$ 2.825,50"`
  - `splitNumeric("—").number` → `null`; `splitNumeric(0).number` → `0`
  - `formatNumeric(splitNumeric(5), 0)` → `"0"` (nunca `"NaN"`)
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar `numeric.ts`; depois os três componentes com `motion/react` (`useReducedMotion`, `animate`). `CountUp` usa `animate(0, number, { duration })` e `formatNumeric` no `onUpdate`, com `aria-label` = valor final para leitores de tela.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat(motion): stagger, count-up and page transition primitives`.

### Task 4: Linha do tempo em traço de caneta

**Files:**
- Create: `src/lib/stroke-path.ts`
- Modify: `src/features/client/components/case-track.tsx`, `case-track.module.css`
- Test: `src/lib/__tests__/stroke-path.test.ts`

**Interfaces:**
- Consumes: `CASE_STAGES`, `stageOf` de `@/lib/client-case`.
- Produces: `buildStrokePath(opts: { steps: number; reached: number; width: number; height: number; seed?: number }): { done: string; todo: string; point: { x: number; y: number } | null; xs: number[] }` — `xs[i]` é o x do centro da etapa `i` (espaçamento uniforme, margem de meia célula), `done` é uma curva suave ondulada (Bezier, amplitude ≤ 35% da altura, determinística pelo `seed`) de `xs[0]` até `xs[reached-1]`, `todo` o resto; `reached = 0` → `done === ""`; `reached === steps` → `todo === ""` e `point === null`.
- `CaseTrack` mantém a prop `{ record: CaseRecord }`.

- [ ] **Step 1: Testes que falham:** `steps: 7` com `reached: 5` → `point.x === xs[4]`, `done` começa com `M` e `todo` não é vazio; `reached: 7` → `todo === ""`, `point === null`; `reached: 1` → `done` sem segmento curvo (só `M`) e `point.x === xs[0]`; mesma entrada duas vezes → mesma string.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar `buildStrokePath`. Redesenhar `CaseTrack`: SVG `viewBox` com `done` em `--blue` 2px (desenho via `motion.path pathLength 0→1`, 1.4s, `--ease`), `todo` tracejado `--fiber-strong`, ponto na etapa atual (pulso suave); etapa parada ("insufficient") → ponto âmbar com "!"; entregue → traço completo verde-azulado sem ponto. Rótulos das 7 etapas abaixo (atual em azul e semibold). Mantém o `<ol>` com `sr-only` e o texto de resumo. Reduced motion → traço já desenhado.
- [ ] **Step 4:** `npm test` → PASS; `npm run build`.
- [ ] **Step 5:** Commit `feat(client): pen-stroke case timeline`.

### Task 5: Kit — base (botões, formulários, superfícies)

**Files:**
- Modify (TSX + CSS de cada): `src/components/ui/button`, `field`, `form`, `alert`, `avatar`, `panel`, `page-header`, `empty-state`, `logo`
- Create: `src/components/ui/exam-surface.tsx`, `exam-surface.module.css`; export em `index.ts`

**Interfaces:**
- Produces: `<ExamSurface grid?={true} className? as?="div"|"section">` — fundo `--exam-bg`, cor `--exam-ink`, grade 28px mascarada (`grid`), filhos `.examPanel` (classe exportada via `ExamSurface.panelClass` string) com `--exam-panel` e borda `--exam-line`.
- `PageHeader` ganha `eyebrow?: string` (rótulo mono acima do título Spectral); demais APIs inalteradas.
- `Logo` desenha o escudo de `src/app/icon.svg` inline + "Veri" azul / "dok" tinta (variante `dark`: "dok" branco).

- [ ] **Step 1:** Restilizar cada componente pelos tokens da Task 2: botão primário azul com hover que avança (`translateY(-1px)` + sombra) e press (`scale(.98)`), secundário branco com borda `--fiber-strong`, campos 44px com foco azul em anel; painel = cartão branco `--radius-panel` + `--shadow-raised`; page-header com `eyebrow` mono e título Spectral `--title-page`.
- [ ] **Step 2:** Criar `ExamSurface`.
- [ ] **Step 3:** `npm run lint && npm run build && npm run smoke` → verde.
- [ ] **Step 4:** Abrir `/client/profile` e `/admin/settings` (1440px) e conferir botões, campos e painéis no novo estilo sem quebra de layout.
- [ ] **Step 5:** Commit `style(ui): base kit redesign and exam surface`.

### Task 6: Kit — dados e sobreposições

**Files:**
- Modify (TSX + CSS): `src/components/ui/stat-card`, `status-pill`, `data-table`, `tab-nav`, `timeline`, `modal`, `toast`

**Interfaces:**
- Consumes: `CountUp` (Task 3), ícones `lucide-react`.
- `StatCard` ganha `icon?: ReactNode` e `tone?: "blue" | "amber" | "green" | "red"` (cápsula 28px com fundo suave da cor); `value` passa por `<CountUp>`; `highlight` mantém (filete âmbar/vermelho à esquerda). `StatGrid` igual.
- `TabNav`: indicador deslizante com `motion` `layoutId="tab-indicator"`.
- `Modal`/`Toast`: entrada por mola (`type: "spring", stiffness: 420, damping: 34`), `Esc`/foco inalterados.
- `DataTable`: cabeçalho mono 11px caixa-alta, hover de linha `--surface`, container com `overflow-x: auto` dentro do painel.

- [ ] **Step 1:** Implementar as mudanças acima; `StatusPill` só restiliza (pílula 11px, peso 500, cores semânticas sem roxo).
- [ ] **Step 2:** `npm run lint && npm run build && npm test && npm run smoke` → verde.
- [ ] **Step 3:** Conferir `/admin/overview` e `/admin/cases`: números contam ao abrir, "R$ 1.480" termina exato, tabelas sem rolagem lateral da página em 390px.
- [ ] **Step 4:** Commit `style(ui): data display, tabs and overlays redesign`.

### Task 7: Login e cadastro (Sala de exame)

**Files:**
- Modify: `src/components/layout/auth-shell.tsx/.module.css`, `auth-art.tsx/.module.css`, `src/features/auth/components/*.module.css`

**Interfaces:**
- Consumes: `ExamSurface`, `Logo`, `Stagger`.

- [ ] **Step 1:** Painel de arte vira `ExamSurface grid`: logo, rótulo mono, título Spectral grande ("A precisão deixa vestígios." no cliente; "Cadeia de custódia, laudos e equipe em um só painel." no admin), e um traço SVG desenhando uma assinatura fictícia uma vez ao carregar. O aviso de dados fictícios vira linha de aviso no formulário (não legenda sob a arte). Formulário à direita em cartão branco com `Stagger`.
- [ ] **Step 2:** `npm run lint && npm run build && npm run smoke`.
- [ ] **Step 3:** Conferir `/client/login`, `/client/register`, `/admin/login` em 1440 e 390 (em 390 a arte vira faixa superior compacta; nada sobreposto).
- [ ] **Step 4:** Commit `style(auth): exam-room login and register screens`.

### Task 8: Moldura e telas da área do cliente

**Files:**
- Modify: `src/components/layout/client-shell.tsx/.module.css`, `src/features/client/views/*.tsx` + módulos CSS, `src/features/client/components/case-card.*`, `supplement-dialog.tsx`, `change-request-dialogs.tsx`, `src/components/shared/file-list.*`

**Interfaces:**
- Consumes: `PageTransition`, `Stagger`, `StatCard` (`icon`, `tone`), `CaseTrack`, `ExamSurface`, `PageHeader eyebrow`.

- [ ] **Step 1: Shell** — trocar abas do topo por lateral `--navy` de `--sidebar-w` com os 4 itens (ícones Lucide `LayoutDashboard`, `FolderOpen`, `UserRound`, `ListChecks`), item ativo com fundo translúcido + filete `#6f97ff`, badge de pedidos mantido; usuário, "Ajuda" e "Sair" no topo do conteúdo; aviso de protótipo mantido no topo; em ≤ 900px botão de menu abre a lateral em tela cheia (`Esc` fecha e devolve foco, `aria-expanded`); conteúdo em `<PageTransition>`.
- [ ] **Step 2: Painel** — eyebrow `PAINEL DO CLIENTE`, "Olá, {primeiro nome}." em Spectral, 3 `StatCard` com ícones (`Search` azul, `AlertCircle` âmbar, `FileCheck2` azul), cartão "Enviar um novo caso" em `--navy`, casos recentes com `CaseTrack`; tudo em `Stagger`.
- [ ] **Step 3: Detalhe do caso** — linha-traço grande no topo; lista de arquivos com hash curto em mono (`806e…c358`) e selo "✓ Registrado"; se o caso está entregue, cartão `ExamSurface` "Laudo disponível" com botão de download em destaque.
- [ ] **Step 4: Casos, Meus dados, Pedidos e diálogos** — aplicar o kit; nenhuma regra muda.
- [ ] **Step 5:** `npm run lint && npm run build && npm test && npm run smoke`.
- [ ] **Step 6:** Conferir no navegador as 5 telas em 1440 e 390, um caso com pendência (envio de complemento funciona), um entregue (download funciona) e o menu do celular (`Esc`, foco).
- [ ] **Step 7:** Commit `feat(client): premium client area`.

### Task 9: Moldura do admin e visão geral

**Files:**
- Modify: `src/components/layout/admin-shell.tsx/.module.css`, `src/features/admin/nav.tsx`, `src/features/admin/views/overview-view.tsx/.module.css`, `src/features/admin/helpers.*`

**Interfaces:**
- `ADMIN_NAV` itens trocam `icon: <path …/>` por componentes Lucide (`icon: LucideIcon`); o shell renderiza `<item.icon size={16} strokeWidth={1.5} />`.

- [ ] **Step 1: Shell** — lateral no mesmo estilo do cliente (grupos com título mono), topo com "Ver como" e usuário, `PageTransition`, menu de celular igual ao do cliente; lógica de permissão e redirecionamento intacta.
- [ ] **Step 2: Visão geral** — faixa superior `ExamSurface grid` com eyebrow, "Bom dia, {nome}." e os 6 indicadores em painéis translúcidos (`CountUp`); abaixo, "Precisa da sua atenção" e "Atividade recente" em cartões claros com `Stagger`.
- [ ] **Step 3:** `npm run lint && npm run build && npm run smoke`.
- [ ] **Step 4:** Conferir "Ver como" em cada perfil (Dono, Perito, Atendimento, Financeiro): itens do menu somem conforme permissão e abrir `/admin/finance` como perfil sem acesso redireciona com aviso; menu de celular em 390.
- [ ] **Step 5:** Commit `feat(admin): premium shell and overview`.

### Task 10: Integridade de arquivos (varredura animada)

**Files:**
- Modify: `src/features/admin/views/integrity-view.tsx` (+ criar `integrity-view.module.css`)

**Interfaces:**
- Consumes: `store.verifyFiles(fileIds: string[]): Promise<IntegrityCheck[]>`, `store.verifying`, `ExamSurface`, `CountUp`.

- [ ] **Step 1:** Resumo em `ExamSurface` (arquivos sob custódia, verificados nesta sessão, divergências). "Verificar todos" chama `verifyFiles`; quando o resultado chega, as linhas exibem o resultado uma a uma (80ms entre linhas): hash pisca do cinza para o azul e termina em "✓ íntegro" verde ou "⚠ divergente" vermelho; a linha em verificação mostra uma barra fina correndo. Reduced motion: todos os resultados de uma vez. Contadores do resumo atualizam com `CountUp`.
- [ ] **Step 2:** `npm run lint && npm run build && npm run smoke`.
- [ ] **Step 3:** Conferir no navegador: varredura completa, contadores corretos, verificar de novo funciona.
- [ ] **Step 4:** Commit `feat(admin): animated integrity scan`.

### Task 11: Demais telas do admin — operação

**Files:**
- Modify: `src/features/admin/views/cases-view.tsx`, `case-detail-view.tsx`, `users-view.tsx`, `user-detail-view.tsx`, `change-requests-view.*`

- [ ] **Step 1:** Aplicar kit e linguagem: `PageHeader eyebrow`, `FilterBar` em cartão, `DataTable` novo, detalhe do caso com `CaseTrack` (reusa o componente do cliente) e a mesma lista de arquivos com hash mono; pedidos de alteração com cartões e ações claras.
- [ ] **Step 2:** `npm run lint && npm run build && npm run smoke`.
- [ ] **Step 3:** Conferir: filtrar casos, abrir um caso, aprovar/recusar um pedido de alteração, abas do detalhe de usuário.
- [ ] **Step 4:** Commit `style(admin): cases, users and change requests`.

### Task 12: Demais telas do admin — registros e equipe

**Files:**
- Modify: `src/features/admin/views/finance-view.*`, `reports-view.tsx`, `report-detail-view.tsx`, `access-log-view.tsx`, `audit-export-view.tsx`, `team-view.tsx`, `member-detail-view.*`, `settings-view.*`

- [ ] **Step 1:** Aplicar kit; financeiro com indicadores `StatCard` + `CountUp`; registro de acessos e auditoria com horários e IDs em mono.
- [ ] **Step 2:** `npm run lint && npm run build && npm run smoke`.
- [ ] **Step 3:** Conferir cada tela em 1440 e 390; exportação de auditoria ainda gera o download.
- [ ] **Step 4:** Commit `style(admin): finance, reports, logs, team and settings`.

### Task 13: Landing com a skill taste

**Files:**
- Modify: `src/features/landing/**` (todas as seções, `content.ts`), `src/app/page.tsx` metadados
- Create: `src/features/landing/components/landing-photo.tsx/.module.css`, `docs/landing-copy.md`, `.taste-skill/` (estado do gate e `waivers.json`)
- Delete: `src/features/landing/components/reveal.*`, `src/features/landing/lib/use-parallax.ts` (após remover usos)

**Interfaces:**
- Produces: `<LandingPhoto src="/images/landing/<nome>.webp" alt ratio="16/9"|"4/5"|"4/3"|"1/1"|"3/2" priority? />` — `next/image` com `fill` e `sizes`; se o arquivo não existir (`onError`), mostra superfície da marca (navy → tinta com textura fina de papel), nunca vazio. Nomes = os de `docs/image-prompts.md` com extensão `.webp`.

- [ ] **Step 0: Imagens do dono** — as 10 imagens já existem em `C:\Users\João Victor\Downloads\images` (~2,5 MB cada; `service-laudo` é PNG). Converter cada uma com ffmpeg para `public/images/landing/<nome>.webp`, largura máxima 2400px (`stroke-macro` e `exam-*` 1600px), `-c:v libwebp -quality 80`, alvo ≤ 400 KB cada; commitar só os `.webp`, nunca os originais. `exam-a`/`exam-b` mantêm exatamente o mesmo tamanho (o comparador depende disso). Atualizar `docs/image-prompts.md` com uma linha: "Trocar uma imagem = gerar de novo, converter para WebP com o mesmo nome."
- [ ] **Step 1:** Seguir a skill (`~/.claude/skills/design-taste-frontend/SKILL.md`) com kind **service**, categoria "perícia grafotécnica e documentoscopia", ação principal "Solicitar análise". Armar o gate com `--start http://localhost:3000/`. Ler `copy.md`, `copy-voice.md`, `system.md`, `layout-v4.md`, `sections.md`.
- [ ] **Step 2:** Escrever toda a copy em `docs/landing-copy.md` e passar no `copy-lint.mjs --kind service`. Preservar fatos: 4 serviços, método em 4 etapas, FAQ, "não garante resultado judicial"; nada inventado.
- [ ] **Step 3:** Rodar os sorteios (hero, nav, rodapé, fechamento, ritmo, botões, momentos) e registrar no topo de `landing-page.tsx` em comentário; paleta via `start.mjs brand` com as cores da marca, fontes Spectral/Plex mantidas. Reimplementar em CSS Modules sobre `tokens.css` (não copiar o kit, não ligar `output: 'export'`).
- [ ] **Step 4:** Reconstruir as seções com `LandingPhoto` nos 10 espaços; remover `Reveal`/parallax; uma seção por tela a 1440×900; entrada do herói uma vez; camada de hover; aviso "Página demonstrativa" numa linha do rodapé.
- [ ] **Step 5:** `npm run lint && npm run build && npm run smoke`; com `npm run dev` rodando, `gate.mjs` até `GATE: PASS` ou `GATE: OPEN` com waivers justificados (aviso demonstrativo, formulário de simulação), no máximo 3 rodadas; `perf.mjs` sem FAIL de peso de imagem.
- [ ] **Step 6:** Commit `feat(landing): taste-skill redesign with image slots`.

### Task 14: Verificação final e Pull Request

- [ ] **Step 1:** `npm run lint && npm run build && npm test && npm run smoke` → verde.
- [ ] **Step 2:** Passar pelas 5 linhas do Review Focus no navegador (incluindo reduced motion via DevTools).
- [ ] **Step 3:** Push de `redesign/premium` e abrir PR para `master` com resumo por frente, prints 1440/390 das telas principais, lista de waivers do gate e lembrete das imagens em `docs/image-prompts.md`. Não fazer merge.
