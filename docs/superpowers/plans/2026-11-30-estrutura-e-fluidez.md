# Estrutura e fluidez — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deixar o Veridok mais sólido por dentro (ferramentas, testes com DOM, moldura única dos painéis) e mais fluido por fora (transições entre páginas, saídas animadas, busca rápida, rolagem suave e revelações na landing), sem mudar funcionalidades nem a identidade visual.

**Architecture:** Primeiro a base: formatação e finais de linha padronizados, ambiente de testes com DOM e tokens de movimento em TypeScript espelhando `tokens.css`. Depois os painéis: uma `PanelShell` única para cliente e admin, saídas animadas com `AnimatePresence`, transições de rota com o `<ViewTransition>` do React 19.3 (morph do caso entre lista e detalhe) e uma paleta de comandos. Por fim a landing: Lenis, cabeçalho que se esconde na rolagem, títulos revelados palavra a palavra, inclinação da lâmina e imagem de compartilhamento.

**Tech Stack:** Next 16.4.6 (App Router), React 19.3 (`ViewTransition`, `addTransitionType`), TypeScript, CSS Modules + `src/styles/tokens.css`, `motion` 14, `lucide-react`, `lenis` 1.3, `vitest` 5 + `happy-dom` 21 + Testing Library.

**Spec:** `docs/superpowers/specs/2026-11-29-redesign-premium-design.md` (linguagem visual nas seções 5, 9 e 10; esta rodada aplica a mesma linguagem e não muda nenhuma decisão de lá). Para as transições, leia também `node_modules/next/dist/docs/01-app/02-guides/view-transitions.md`.

## Global Constraints

- Branch `redesign/fluidez`, criada a partir de `redesign/premium`. O PR #1 continua aberto e sem merge, então o PR desta rodada usa `--base redesign/premium`. Nunca fazer merge.
- Leia `node_modules/next/dist/docs/` antes de usar qualquer API do Next (`AGENTS.md`).
- Identidade inalterada: tokens de `src/styles/tokens.css`, Spectral, IBM Plex Sans e IBM Plex Mono, **nenhum roxo**, textos em pt-BR, avisos de "dados fictícios" mantidos.
- Movimento: animar só `transform`, `opacity`, `clip-path` e `filter`. A única exceção é a largura do menu lateral (`grid-template-columns`). Nenhum `setState` por quadro de rolagem ou de ponteiro: use valores do `motion` ou variáveis CSS.
- Tokens de movimento: `--dur-fast: 160ms`, `--dur: 320ms`, `--dur-slow: 700ms`, `--ease: cubic-bezier(0.16, 1, 0.3, 1)`; mola padrão `{ stiffness: 420, damping: 34 }`, mola suave `{ stiffness: 180, damping: 22, mass: 0.6 }`.
- `prefers-reduced-motion: reduce`: tudo em repouso e visível. Isso inclui Lenis desligado, inclinação e efeito magnético desligados e transições de rota com duração 0.
- Efeitos de ponteiro (spotlight, magnético, inclinação) só com `(hover: hover) and (pointer: fine)`. No toque, nada fica preso.
- Modo escuro: toda superfície nova usa tokens (`--paper`, `--ink`, `--fiber`, `--graphite` etc.). Nada de cor clara fixa.
- Dependências novas permitidas, e só estas: `lenis@^1.3.29`; dev: `happy-dom@^21`, `@testing-library/react@^16.3`, `@testing-library/dom@^10`, `@testing-library/user-event@^14.6`, `@testing-library/jest-dom@^8`.
- A partir da Task 1, formatação com Prettier `printWidth: 120` e finais de linha LF.
- Cada task termina com `npm run lint && npm run build && npm test && npm run smoke` verde. **Pare o `next dev` antes do build**, porque o build com o dev rodando corrompe o cache de SSR do servidor de desenvolvimento.
- Commits com o rodapé `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Voltar/avançar do navegador e navegadores sem View Transitions:** a navegação funciona e o conteúdo aparece mesmo sem animação, em voltar sem tipo e com `document.startViewTransition` ausente. → teste na Task 6.
2. **Telas de toque:** spotlight, magnético e inclinação não ficam presos, e o Lenis não assume a rolagem por toque. → testes nas Tasks 8 e 10.
3. **Só teclado:** `Ctrl+K` e `⌘K` abrem a busca, `Esc` fecha e devolve o foco, e os links do menu recolhido mantêm o nome acessível. → testes nas Tasks 4 e 9.
4. **Movimento reduzido:** o Lenis não é criado e o conteúdo fica visível. → teste na Task 10. O CSS das transições de rota com duração 0 entra na Task 6.
5. **Interações rápidas:** cinco avisos seguidos mostram no máximo os 3 mais recentes, e fechar um diálogo duas vezes não quebra nada. → teste na Task 5.

---

## Mapa de arquivos

| Área | Criar | Modificar |
|---|---|---|
| Ferramentas | `.prettierrc.json`, `.prettierignore`, `.gitattributes`, `vitest.setup.ts`, `src/test/next-mocks.tsx` | `package.json`, `vitest.config.ts`, `.gitignore` |
| Movimento | `src/components/motion/tokens.ts`, `src/app/providers.tsx`, `src/lib/pointer.ts`, `src/components/motion/fine-pointer.ts`, `src/components/motion/spotlight.ts`, `src/components/motion/magnetic.tsx` | componentes de `src/components/motion`, `src/app/layout.tsx` |
| Painéis | `src/components/layout/panel-shell.tsx`, `src/components/layout/shell-sidebar.tsx`, `src/components/layout/use-sidebar-collapse.ts`, `src/components/ui/dialog-presence.tsx`, `src/lib/view-transitions.ts`, `src/lib/command-search.ts`, `src/components/command/command-palette.tsx` (+ `.module.css`), `src/features/{client,admin}/commands.ts` | `client-shell.tsx`, `admin-shell.tsx`, `shell.module.css`, `modal.tsx`, `toast.tsx`, `data-table.tsx`, `page-transition.tsx`, `button.tsx`, `page-header.tsx`, `case-card.tsx`, `case-track.tsx`, 7 chamadores de diálogo, 6 links de lista → detalhe |
| Landing | `src/features/landing/lib/smooth-scroll.ts`, `src/features/landing/lib/header-mode.ts`, `src/features/landing/components/reveal-lines.tsx` (+ `.module.css`), `src/app/opengraph-image.jpg`, `src/app/opengraph-image.alt.txt` | `site-header.*`, `landing-page.tsx`, `hero.tsx`, `hero-lamina.*`, `faq.module.css`, `exam-lab.*`, títulos das seções; remover `lib/use-parallax.ts` |

---

### Task 1: Ferramentas, finais de linha e testes com DOM

**Files:**
- Create: `.prettierrc.json`, `.prettierignore`, `.gitattributes`, `vitest.setup.ts`, `src/test/next-mocks.tsx`, `src/components/ui/__tests__/empty-state.test.tsx`
- Modify: `package.json` (scripts e devDeps), `vitest.config.ts`, `.gitignore`

**Interfaces:**
- Produces: `npm run format` e `npm run format:check`; testes de componente com `// @vitest-environment happy-dom` na 1ª linha; mocks globais de `next/navigation` e `next/link`; helpers `setPathname(path: string): void` e `routerPush` (um `vi.fn`) exportados de `src/test/next-mocks.tsx`. O mock de `Link` renderiza `<a href data-transition-types={transitionTypes?.join(",")}>`.

- [ ] **Step 1:** `npm install -D happy-dom@^21 @testing-library/react@^16.3 @testing-library/dom@^10 @testing-library/user-event@^14.6 @testing-library/jest-dom@^8`.
- [ ] **Step 2: Teste que falha:** `empty-state.test.tsx`, com `// @vitest-environment happy-dom` na 1ª linha. Renderiza `<EmptyState title="Não encontrado">Texto</EmptyState>` e verifica:
  ```tsx
  expect(screen.getByRole("heading", { name: "Não encontrado" })).toBeInTheDocument();
  expect(container.querySelector("svg")).not.toBeNull(); // a ilustração
  ```
  Rode `npm test`: FAIL (`toBeInTheDocument` indefinido, porque ainda não há setup).
- [ ] **Step 3:** `vitest.config.ts`: `include` passa a `["src/**/*.test.{ts,tsx}"]` e ganha `setupFiles: ["./vitest.setup.ts"]`. O `vitest.setup.ts` importa `@testing-library/jest-dom/vitest` e `./src/test/next-mocks`, chama `cleanup()` do RTL em `afterEach` e limpa o `localStorage` se ele existir. Rode `npm test`: PASS.
- [ ] **Step 4:** Criar `.prettierrc.json` com `{ "printWidth": 120, "endOfLine": "lf" }`, `.prettierignore` (`.next`, `node_modules`, `public`, `images`, `*.md`) e `.gitattributes` com `* text=auto eol=lf`. Acrescentar `/images/` ao `.gitignore`, porque é a pasta dos originais (~30 MB) e só os WebP entram no repositório. Scripts: `"format": "prettier --write src scripts vitest.config.ts vitest.setup.ts"` e `"format:check": "prettier --check src scripts"`. Verificação global e commit: `chore: prettier, LF line endings and DOM test environment`.
- [ ] **Step 5:** Normalizar o repositório em **um commit separado**, para que a revisão possa pular esse ruído: `git add --renormalize . && npm run format`. Confira que `git diff -w --stat` está quase vazio, ou seja, só mudaram espaços e quebras de linha. Verificação global e commit: `style: normalize line endings and formatting`.

### Task 2: Base de movimento (tokens e provedor)

**Files:**
- Create: `src/components/motion/tokens.ts`, `src/app/providers.tsx`, `src/components/motion/__tests__/tokens.test.ts`
- Modify: `src/app/layout.tsx` (trocar `<ToastProvider>` por `<Providers>`), `src/components/motion/{stagger,count-up,page-transition}.tsx`, `src/components/layout/{client-shell,admin-shell}.tsx`, `src/components/ui/tab-nav.tsx`, `src/features/client/components/case-track.tsx`

**Interfaces:**
- Produces: `EASE = [0.16, 1, 0.3, 1] as const`; `DUR = { fast: 0.16, base: 0.32, slow: 0.7 } as const` (em segundos); `SPRING = { type: "spring", stiffness: 420, damping: 34 } as const`; `SPRING_SOFT = { type: "spring", stiffness: 180, damping: 22, mass: 0.6 } as const`. Componente `Providers({ children })` = `<MotionConfig reducedMotion="user"><ToastProvider>{children}</ToastProvider></MotionConfig>`.

- [ ] **Step 1: Teste que falha:** `tokens.test.ts` lê `src/styles/tokens.css` com `fs` e compara:
  ```ts
  expect(cssMs("--dur-fast")).toBe(DUR.fast * 1000);
  expect(cssMs("--dur")).toBe(DUR.base * 1000);
  expect(cssMs("--dur-slow")).toBe(DUR.slow * 1000);
  expect(cssVar("--ease")).toBe(`cubic-bezier(${EASE.join(", ")})`);
  ```
  (`cssMs` e `cssVar` são helpers do próprio teste, extraindo o valor do bloco `:root`). FAIL: o módulo não existe.
- [ ] **Step 2:** Criar `tokens.ts` e `providers.tsx`. Trocar os literais `[0.16, 1, 0.3, 1]` e as molas `{ type: "spring", stiffness: 4xx, damping: 3x }` dos arquivos listados por `EASE`, `DUR` e `SPRING` (`grep -rn "0.16, 1, 0.3, 1\|stiffness" src --include=*.tsx`).
- [ ] **Step 3:** `npm test`: PASS. Verificação global. Commit: `refactor(motion): shared motion tokens and MotionConfig provider`.

### Task 3: Pendências técnicas (linha do tempo e integridade)

**Files:**
- Modify: `src/lib/stroke-path.ts`, `src/features/client/components/case-track.tsx`, `src/features/admin/views/integrity-view.tsx`
- Test: `src/lib/__tests__/stroke-path.test.ts` (ampliar), `src/features/admin/views/__tests__/integrity-view.test.tsx`

**Interfaces:**
- Produces: `buildStrokePath(...)` passa a retornar também `ys: number[]` (o y do centro de cada etapa, com a mesma semente). O `CaseTrack` usa `xs` e `ys` diretamente e apaga `nodeYs` e `lastY`.

- [ ] **Step 1: Testes que falham:**
  ```ts
  const r = buildStrokePath({ steps: 7, reached: 5, width: 600, height: 48, seed: 2 });
  expect(r.ys).toHaveLength(7);
  expect(r.ys[4]).toBeCloseTo(r.point!.y);
  ```
  E `integrity-view.test.tsx` (happy-dom, `vi.useFakeTimers()`): renderiza `<ToastProvider><IntegrityView /></ToastProvider>`, clica em "Verificar todos", roda `await vi.advanceTimersByTimeAsync(1000)` (o store conclui), desmonta e verifica `expect(vi.getTimerCount()).toBe(0)`. Hoje o `setTimeout` do aviso sobra.
- [ ] **Step 2:** Implementar `ys`. Na integridade, trocar `files.indexOf(f)` por um `Map<string, number>` (`useMemo`) e guardar o timeout do aviso num `useRef`, limpo no cleanup de um `useEffect`.
- [ ] **Step 3:** `npm test`: PASS. Verificação global. Commit: `refactor: stroke path returns stage ys; integrity clears its timers`.

### Task 4: Moldura única dos painéis e menu recolhível

**Files:**
- Create: `src/components/layout/panel-shell.tsx`, `src/components/layout/shell-sidebar.tsx`, `src/components/layout/use-sidebar-collapse.ts`, `src/components/layout/__tests__/panel-shell.test.tsx`
- Modify: `src/components/layout/{client-shell,admin-shell}.tsx` (viram dados + `<PanelShell>`), `src/components/layout/shell.module.css`

**Interfaces:**
- Produces:
  ```ts
  interface ShellNavItem { key: string; href: string; label: string; icon: LucideIcon; active: boolean;
    badge?: { count: number; label: string; tone: "blue" | "alert" } }
  interface ShellNavGroup { title: string | null; items: ShellNavItem[] }
  interface PanelShellProps { area: "client" | "admin"; notice: string; brand: { href: string; suffix?: string };
    navLabel: string; groups: ShellNavGroup[]; sideFooter: ReactNode; topbar: ReactNode; children: ReactNode }
  function useSidebarCollapse(): { collapsed: boolean; toggle: () => void } // localStorage "veridok-sidebar"
  ```
  A `PanelShell` renderiza o aviso, o `ShellSidebar`, o topo (`ThemeToggle` + `topbar`) e o `<main>` com `PageTransition`. O `ShellSidebar` recebe `collapsed`, o estado do `useMobileMenu` e o `layoutId` `${area}-nav-active`. O `AdminShell` mantém o redirecionamento por permissão.

- [ ] **Step 1: Testes que falham** (`panel-shell.test.tsx`, happy-dom, `setPathname("/client/dashboard")`):
  - menu do celular: clicar em "Menu" coloca o foco em "Fechar menu", o conteúdo ganha `inert`, e `Escape` fecha e devolve o foco a "Menu";
  - recolher: clicar em "Recolher menu" faz `aria-expanded` virar `"false"`, grava `localStorage.getItem("veridok-sidebar") === "collapsed"` e mantém `getByRole("link", { name: "Painel" })` acessível;
  - admin: `demoStore.setRole("support")`, renderizar `AdminShell` e verificar `queryByRole("link", { name: /Financeiro/ })` como `null`. O store é um singleton, então volte com `demoStore.setRole("owner")` no `afterEach`.
- [ ] **Step 2:** Implementar `useSidebarCollapse` (mesmo padrão `useSyncExternalStore` do `use-theme.ts`, servidor `false`), o `ShellSidebar` e a `PanelShell`, e reescrever as duas molduras como dados.
- [ ] **Step 3:** CSS:
  - recolhido em ≥ 62,5rem: `--sidebar-w: 76px`;
  - `.shell` com `transition: grid-template-columns var(--dur) var(--ease)`;
  - rótulos em `sr-only` quando recolhido;
  - dica via `data-tooltip` e `::after`, em `:hover` e `:focus-visible`;
  - o botão de recolher fica no rodapé do menu.
- [ ] **Step 4:** `npm test`: PASS. Conferir no navegador cliente e admin, expandido e recolhido, claro e escuro. Verificação global. Commit: `refactor(shell): single PanelShell with collapsible sidebar`.

### Task 5: Diálogos e avisos com entrada e saída

**Files:**
- Create: `src/components/ui/dialog-presence.tsx`, `src/components/ui/__tests__/dialogs-and-toasts.test.tsx`
- Modify: `src/components/ui/{modal.tsx,modal.module.css,toast.tsx,toast.module.css,index.ts}` e os 7 chamadores: `features/admin/views/{change-requests,member-detail,report-detail,team,user-detail}-view.tsx`, `features/client/components/{change-request-dialogs,supplement-dialog}.tsx`

**Interfaces:**
- Produces: `DialogPresence({ children })` = `<AnimatePresence>{children}</AnimatePresence>`. Os chamadores passam a usar `<DialogPresence>{cond && <Modal key="…" … />}</DialogPresence>`. O `Modal` usa `motion` no fundo (opacidade) e no painel (`opacity`, `y: 10 → 0`, `scale: 0.97 → 1`), com `exit` reverso em `DUR.fast`; as animações CSS antigas saem. Os avisos ganham `layout`, entrada `y: 14` e saída `x: 24, opacity: 0`, barra de tempo de 4,5 s em CSS, botão "Fechar aviso" e no máximo 3 visíveis (`visibleToasts(items, max = 3)`, exportada de `toast.tsx`).

- [ ] **Step 1: Testes que falham:**
  ```tsx
  // 5 avisos "Aviso 1".."Aviso 5" via useToast → só os 3 mais recentes
  expect(screen.queryByText("Aviso 2")).toBeNull();
  expect(screen.getByText("Aviso 5")).toBeInTheDocument();
  await user.click(screen.getAllByRole("button", { name: "Fechar aviso" })[0]);
  await waitFor(() => expect(screen.getAllByRole("button", { name: "Fechar aviso" })).toHaveLength(2));
  ```
  E um `ConfirmDialog` dentro de `DialogPresence` aberto por estado: `Escape` chama `onClose`; um segundo `Escape` logo depois não lança erro; e `await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())`.
- [ ] **Step 2:** Implementar e atualizar os 7 chamadores.
- [ ] **Step 3:** `npm test`: PASS. Conferir no navegador: abrir e fechar o complemento do caso, aprovar um pedido e ver vários avisos. Verificação global. Commit: `feat(ui): animated dialog and toast exits`.

### Task 6: Transições entre páginas (`<ViewTransition>`)

**Files:**
- Create: `src/lib/view-transitions.ts`, `src/lib/__tests__/view-transitions.test.ts`, `src/components/motion/__tests__/page-transition.test.tsx`
- Modify: `src/components/motion/page-transition.tsx`, `src/styles/globals.css`, `src/components/ui/{button,page-header}.tsx`, `src/features/client/components/{case-card,case-track}.tsx`, `src/features/client/views/case-detail-view.tsx`, `src/features/landing/components/client-area-section.tsx`, `src/features/admin/helpers.tsx` e os links de lista → detalhe em `features/admin/views/{cases,reports,team,member-detail,user-detail}-view.tsx`

**Interfaces:**
- Produces: `NAV_FORWARD = "nav-forward"`, `NAV_BACK = "nav-back"`, `caseTitleName(id: string): string` (`"case-title-" + id`) e `caseTrackName(id: string): string` (`"case-track-" + id`). `Button` ganha `transitionTypes?: string[]` (repassado ao `Link`). A `PageHeader` passa `[NAV_BACK]` nos links das migalhas. `CaseCard` ganha `shareTitle?: boolean` (padrão `true`; o detalhe passa `false`) e `CaseTrack` ganha `share?: boolean` (padrão `true`; a prévia da landing passa `false`).

- [ ] **Step 1: Testes que falham:**
  ```ts
  expect(caseTitleName("VD-1042")).toBe("case-title-VD-1042");
  expect(caseTrackName("VD-1042")).toMatch(/^[a-z][a-z0-9-]*$/i);
  ```
  `page-transition.test.tsx` (happy-dom, sem `document.startViewTransition`): renderiza `<PageTransition>conteúdo</PageTransition>`, e `conteúdo` aparece (Review Focus 1). `<Button href="/x" transitionTypes={[NAV_FORWARD]}>` gera o `<a data-transition-types="nav-forward">`.
- [ ] **Step 2:** `PageTransition` = `<ViewTransition key={pathname} enter={map} exit={map} default="none"><div className={className}>{children}</div></ViewTransition>`, com `map = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "section-fade" }`. O `motion` sai desse componente. O guia recomenda o invólucro na página, não no layout. Se no Step 5 a entrada e a saída não acontecerem com o `key={pathname}` no layout, mova o mesmo invólucro para a raiz de cada view e registre a decisão.
- [ ] **Step 3:** Pares que viajam entre páginas (`share="morph" default="none"`): o título do caso no `CaseCard` (lista) ↔ o título da `PageHeader` no detalhe do cliente, e a `CaseTrack` (lista ↔ detalhe). Em `globals.css`:
  - os blocos do guia para `.morph` (400ms, blur no meio), `.nav-forward` e `.nav-back` (deslocamento de 60px);
  - `.section-fade`: opacidade + 8px, `var(--dur)`;
  - `::view-transition { pointer-events: none; }`;
  - o bloco de movimento reduzido do guia, com `animation-duration: 0s !important`.
- [ ] **Step 4:** Passar `transitionTypes={[NAV_FORWARD]}` em todo link de lista → detalhe: `CaseCard` (título e "Ver detalhes"), `CaseLink` e `UserLink` em `helpers.tsx`, e os links de `cases`, `reports`, `team`, `member-detail` e `user-detail`.
- [ ] **Step 5:** `npm test`: PASS. No navegador:
  - painel do cliente → caso → migalha "Meus casos" (o título e o traço viajam; o conteúdo desliza);
  - admin casos → caso → voltar pelo botão do navegador (sem deslize, sem erro).

  Verificação global. Commit: `feat(motion): route view transitions and case morph`.

### Task 7: Tabelas que reagem aos filtros

**Files:**
- Modify: `src/components/ui/data-table.tsx`
- Test: `src/components/ui/__tests__/data-table.test.tsx`

**Interfaces:**
- Consumes: `DUR` (Task 2). Produces: linhas como `motion.tr` com `layout="position"` e `AnimatePresence initial={false}` (entrada e saída por opacidade, `DUR.fast`). A API da `DataTable` não muda.

- [ ] **Step 1: Teste que falha:** renderiza com 3 linhas e re-renderiza com 1. Depois de `waitFor`, só a linha que ficou está no documento. Com 0 linhas aparecem a ilustração e a mensagem vazia.
- [ ] **Step 2:** Implementar.
- [ ] **Step 3:** `npm test`: PASS. No navegador: filtrar casos e usuários; o integridade com 53 linhas continua fluido. Verificação global. Commit: `feat(ui): table rows animate on filter`.

### Task 8: Microinterações de ponteiro (spotlight, magnético)

**Files:**
- Create: `src/lib/pointer.ts`, `src/lib/__tests__/pointer.test.ts`, `src/components/motion/fine-pointer.ts`, `src/components/motion/spotlight.ts`, `src/components/motion/magnetic.tsx`, `src/components/motion/__tests__/fine-pointer.test.tsx`
- Modify: `src/components/motion/index.ts`, `src/styles/globals.css`, `src/components/ui/stat-card.tsx`, `src/features/landing/components/{services,hero,site-header}.tsx`

**Interfaces:**
- Produces (puras, em `src/lib/pointer.ts`, com `rect = { left: number; top: number; width: number; height: number }`):
  - `spotlightPosition(rect, x, y): { x: number; y: number }`, em % de 0 a 100, limitado;
  - `magnetOffset(rect, x, y, strength = 0.25, max = 8): { x: number; y: number }`;
  - `tiltFromPointer(rect, x, y, maxDeg = 6): { rotateX: number; rotateY: number }`;
  - `positionFromPointer(rect, x): number`, em % de 0 a 100, limitado.

  Hooks e componentes:
  - `useFinePointer(): boolean` (`useSyncExternalStore` em `(hover: hover) and (pointer: fine)`, servidor `false`);
  - `useSpotlight<T extends HTMLElement>(): { ref: RefObject<T | null>; onPointerMove: (e: PointerEvent<T>) => void }`, que escreve `--spot-x` e `--spot-y` no elemento, sem estado React;
  - `<Magnetic strength? max?>{child}</Magnetic>` (`motion.span` com `useSpring` `SPRING_SOFT`, inerte sem ponteiro fino ou com movimento reduzido).

  CSS global `[data-spotlight]`: brilho radial de 240px a 12% do `--blue`, visível só em `:hover` dentro de `@media (hover: hover) and (pointer: fine)`.
- [ ] **Step 1: Testes que falham:**
  ```ts
  const rect = { left: 0, top: 0, width: 200, height: 100 };
  expect(spotlightPosition(rect, 50, 25)).toEqual({ x: 25, y: 25 });
  expect(spotlightPosition(rect, -10, 500)).toEqual({ x: 0, y: 100 });
  expect(magnetOffset(rect, 200, 50, 0.25, 8)).toEqual({ x: 8, y: 0 }); // limitado a max
  expect(tiltFromPointer(rect, 100, 50)).toEqual({ rotateX: 0, rotateY: 0 }); // centro
  expect(tiltFromPointer(rect, 200, 0).rotateY).toBe(6);
  expect(positionFromPointer(rect, 250)).toBe(100);
  ```
  `fine-pointer.test.tsx` (happy-dom), com `matchMedia` simulando ponteiro grosso: `useFinePointer()` é `false` e `<Magnetic><button>Ir</button></Magnetic>` não tem `transform` depois de um `pointermove` (Review Focus 2).
- [ ] **Step 2:** Implementar. Aplicar `data-spotlight` + `useSpotlight` no `StatCard` com link e nos cartões de serviço da landing; aplicar `Magnetic` nos dois botões do herói e no "Solicitar análise" do cabeçalho.
- [ ] **Step 3:** `npm test`: PASS. Verificação global. Commit: `feat(motion): spotlight and magnetic pointer effects`.

### Task 9: Busca rápida (Ctrl+K / ⌘K)

**Files:**
- Create: `src/lib/command-search.ts`, `src/lib/__tests__/command-search.test.ts`, `src/components/command/command-palette.tsx`, `src/components/command/command-palette.module.css`, `src/components/command/__tests__/command-palette.test.tsx`, `src/features/client/commands.ts`, `src/features/admin/commands.ts`
- Modify: `src/components/layout/panel-shell.tsx` (nova prop `commands: CommandItem[]` e botão "Buscar" com o atalho no topo), `src/components/layout/{client-shell,admin-shell}.tsx`

**Interfaces:**
- Produces:
  ```ts
  type CommandGroup = "Páginas" | "Casos" | "Usuários" | "Laudos";
  interface CommandItem { id: string; label: string; group: CommandGroup; href: string; keywords?: string[]; hint?: string }
  function normalize(text: string): string                     // minúsculas, sem acentos
  function searchCommands(query: string, items: CommandItem[], limit = 8): CommandItem[]
  function buildClientCommands(store: DemoStore, userId: string): CommandItem[] // páginas + casos do cliente
  function buildAdminCommands(store: DemoStore): CommandItem[]  // páginas permitidas ao perfil + casos + usuários + laudos
  function CommandPalette({ items }: { items: CommandItem[] }): JSX.Element // botão "Buscar" + diálogo; dono do estado aberto/fechado e do atalho global
  ```
  Itens de caso usam `id: "case-" + caseId`, `label` com o serviço e `keywords: [caseId, nome do cliente]`. Ordenação: uma `keyword` igual à busca normalizada (por exemplo "vd-1042") > início de palavra do rótulo > trecho do rótulo ou das `keywords`; estável dentro de cada nível. Consulta vazia devolve os itens do grupo "Páginas" na ordem dada.

  A paleta segue o padrão combobox: `input role="combobox"` com `aria-controls`, `aria-activedescendant` e opções `role="option"` com `aria-selected`. Abre com `Ctrl+K` ou `Meta+K`; setas, `Enter` (`router.push(href)` e fecha) e `Esc` (fecha e devolve o foco). Entrada com `SPRING`.
- [ ] **Step 1: Testes que falham:**
  ```ts
  expect(normalize("Perícia Grafotécnica")).toBe("pericia grafotecnica");
  expect(searchCommands("pericia", items)[0].label).toBe("Laudo pericial grafotécnico");
  expect(searchCommands("vd-1042", items)[0].id).toBe("case-VD-1042");
  expect(searchCommands("", items).every((i) => i.group === "Páginas")).toBe(true);
  ```
  Componente (happy-dom), renderizando `<CommandPalette items={fixture} />` com uma lista fixa que tem a página "Casos" (`/admin/cases`): `Ctrl+K` abre (`getByRole("combobox")` focado); digitar "casos" e `Enter` chamam `routerPush` com `"/admin/cases"`; reabrir com `Meta+K` e `Escape` fecham e devolvem o foco ao elemento anterior (Review Focus 3).
- [ ] **Step 2:** Implementar a busca, a paleta e os construtores, e ligar nas duas molduras.
- [ ] **Step 3:** `npm test`: PASS. Conferir no navegador, nos temas claro e escuro. Verificação global. Commit: `feat(panels): command palette`.

### Task 10: Rolagem da landing (Lenis, cabeçalho e seção ativa)

**Files:**
- Create: `src/features/landing/lib/smooth-scroll.ts`, `src/features/landing/lib/header-mode.ts`, `src/features/landing/lib/__tests__/scroll.test.ts`
- Modify: `package.json` (`lenis`), `src/features/landing/landing-page.tsx`, `src/features/landing/components/{site-header.tsx,site-header.module.css}`, `src/styles/globals.css`

**Interfaces:**
- Produces:
  ```ts
  function createSmoothScroll(opts: { reduce: boolean; finePointer: boolean }): Lenis | null // null se reduce ou !finePointer
  type HeaderMode = "top" | "hidden" | "visible";
  function headerMode(prev: HeaderMode, prevY: number, y: number, threshold = 80): HeaderMode
  function pickActiveSection(sections: { id: string; top: number }[], y: number, offset = 120): string | null
  ```
  Regras de `headerMode`: `y < threshold` → `"top"`; descer mais de 4px → `"hidden"`; subir mais de 4px → `"visible"`; senão mantém `prev`. Com o menu aberto, o cabeçalho nunca se esconde. O Lenis usa `lerp: 0.1` e `anchors: { offset: -72 }`; importe `lenis/dist/lenis.css` e desligue `scroll-behavior: smooth` enquanto `html.lenis` existir.
- [ ] **Step 1: Testes que falham:**
  ```ts
  expect(createSmoothScroll({ reduce: true, finePointer: true })).toBeNull();
  expect(createSmoothScroll({ reduce: false, finePointer: false })).toBeNull();
  expect(headerMode("visible", 400, 460)).toBe("hidden");
  expect(headerMode("hidden", 900, 860)).toBe("visible");
  expect(headerMode("hidden", 900, 902)).toBe("hidden");
  expect(headerMode("hidden", 900, 40)).toBe("top");
  expect(pickActiveSection([{ id: "servicos", top: 900 }, { id: "exame", top: 1800 }], 1700)).toBe("exame");
  ```
- [ ] **Step 2:** Implementar. O cabeçalho usa `useScroll` e `useMotionValueEvent` do `motion` e só atualiza o estado quando o modo muda. Ele ganha:
  - `data-mode`, que dispara o CSS `transform: translateY(-100%)` em `hidden`, com `var(--dur)`;
  - uma linha de progresso de 2px (`scaleX` = `scrollYProgress`);
  - o link da seção ativa com `aria-current="true"` e sublinhado.
- [ ] **Step 3:** `npm test`: PASS. No navegador: rolagem suave na roda do mouse, âncoras do menu com deslocamento do cabeçalho e o cabeçalho escondendo e voltando. Verificação global. Commit: `feat(landing): smooth scroll, smart header and active section`.

### Task 11: Detalhes de movimento da landing

**Files:**
- Create: `src/features/landing/components/reveal-lines.tsx`, `src/features/landing/components/reveal-lines.module.css`, `src/features/landing/components/__tests__/reveal-lines.test.tsx`
- Modify: títulos `h2` de `manifesto`, `services`, `exam-lab`, `method`, `client-area-section`, `faq` e `request-section`; `hero.tsx` e `hero-lamina.{tsx,module.css}`; `faq.module.css`; `exam-lab.{tsx,module.css}`. Delete: `src/features/landing/lib/use-parallax.ts`.

**Interfaces:**
- Consumes: `useInViewOnce` (de `reveal.tsx`), `tiltFromPointer`, `positionFromPointer`, `useFinePointer`, `SPRING_SOFT`, `CountUp`.
- Produces: `<RevealLines as?="h2" className? id?>{text: string}</RevealLines>`. Cada palavra fica num `span` com máscara e sobe 100% com atraso de 40ms por palavra, armado só ao entrar na tela (mesmo princípio do `Reveal`: visível sem JS).
- [ ] **Step 1: Teste que falha** (SSR com `renderToString`, ambiente node):
  ```tsx
  const html = renderToString(<RevealLines>Do primeiro documento à entrega técnica.</RevealLines>);
  expect(textOf(html)).toBe("Do primeiro documento à entrega técnica."); // texto intacto para leitores de tela
  expect(html).not.toMatch(/opacity:\s*0|translateY/); // visível sem JS
  ```
- [ ] **Step 2:** Trocar os títulos das 7 seções por `RevealLines` (o `id` de cada título é mantido).
- [ ] **Step 3:** Herói: a lâmina inclina até 6° seguindo o ponteiro (`useSpring` `SPRING_SOFT`, só com ponteiro fino). A paralaxe passa a usar `useScroll` + `useTransform` (`y: 0 → 40px`), e `use-parallax.ts` sai. Os fatos "4" e "7" usam `CountUp`.
- [ ] **Step 4:** Dúvidas com abertura suave em CSS (melhoria progressiva):
  - `:root { interpolate-size: allow-keywords }` no contexto da landing;
  - `details::details-content { block-size: 0; overflow: clip; transition: block-size var(--dur) var(--ease), content-visibility var(--dur) allow-discrete }`;
  - `details[open]::details-content { block-size: auto }`;
  - o "+" gira 45°.
- [ ] **Step 5:** Exame visual: arrastar no próprio palco move a divisória (`positionFromPointer`, `setPointerCapture`), sincronizado com o `input range`, que continua sendo o controle de teclado.
- [ ] **Step 6:** `npm test`: PASS. Conferir no navegador em 1440px e 375px. Verificação global. Commit: `feat(landing): word reveals, lamina tilt, smooth FAQ and draggable exam`.

### Task 12: Imagem de compartilhamento e metadados

**Files:**
- Create: `src/app/opengraph-image.jpg` (1200×630), `src/app/opengraph-image.alt.txt`
- Modify: `src/app/layout.tsx` (metadata), `scripts/smoke-routes.mjs`

**Interfaces:**
- Produces: `metadataBase: new URL("https://veridok.vercel.app")`, `description` da Veridok e `twitter: { card: "summary_large_image" }`.
- [ ] **Step 1: Smoke que falha:** acrescentar `/opengraph-image.jpg` às rotas e conferir que o HTML de `/` contém `property="og:image"`. Rode `npm run build && npm run smoke`: FAIL.
- [ ] **Step 2:** Gerar a imagem a partir do original e escrever o texto alternativo "Assinatura em tinta azul ampliada por uma lupa — Veridok, perícia grafotécnica e documentoscopia":
  ```powershell
  ffmpeg -i images/hero.jpg -vf "scale=1200:-2,crop=1200:630" -q:v 3 src/app/opengraph-image.jpg
  ```
- [ ] **Step 3:** Verificação global (smoke PASS). Commit: `feat: share image and metadata`.

### Task 13: Verificação final e Pull Request

- [ ] **Step 1:** `npm run format:check && npm run lint && npm run build && npm test && npm run smoke`, tudo verde.
- [ ] **Step 2:** Passar pelos 5 itens do Review Focus no navegador, nos temas claro e escuro e em 1440px e 375px.
- [ ] **Step 3:** `git push -u origin redesign/fluidez` e `gh pr create --base redesign/premium` (gh em `C:\Program Files\GitHub CLI\gh.exe`), com um resumo por frente, o que foi verificado e o que não foi. Não fazer merge.
