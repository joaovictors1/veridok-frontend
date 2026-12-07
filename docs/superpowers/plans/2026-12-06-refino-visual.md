# Refino visual Veridok — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar à landing, à área do cliente e ao painel admin uma gramática visual de produto moderno (canvas + painéis flutuantes, títulos sans nos painéis, produto à vista na landing) sem mudar a identidade da marca nem as regras de negócio.

**Architecture:** Tudo passa por tokens em `src/styles/tokens.css` e pelos CSS Modules existentes; componentes novos só onde há conteúdo novo (prova de produto no herói, seção "Para quem", palco do método, faixa de status). Lógica nova fica em funções puras testadas (`pickActiveStep`, `overviewCounts`).

**Tech Stack:** Next 16.4.6 (App Router — leia `node_modules/next/dist/docs/` antes de mexer em rotas/imagens), React 19.3, TypeScript, CSS Modules, `motion`, `lucide-react`, Vitest + Testing Library (happy-dom).

**Spec:** `docs/superpowers/specs/2026-12-06-refino-visual-design.md` (parecer + decisões D1–D5). Leia também `PRODUCT.md` e `DESIGN.md`.

## Global Constraints

- Trabalhar na branch `redesign/refino-visual`, criada a partir de `redesign/fluxo-de-casos`; entregar por PR para revisão, nunca direto na `master`.
- Todo texto em português do Brasil. A marca se escreve "Veridok" ("Veri" azul, "dok" tinta/marinho), nunca em caixa alta.
- Proibido inventar clientes, logos, depoimentos, números, prazos ou credenciais. Avisos de protótipo/dados fictícios continuam visíveis.
- Nada de dourado, latão, roxo ou lavanda; nada de martelo, balança, colunas, aperto de mão, bibliotecas.
- Nenhuma cor literal nova em CSS de componente: só `var(--token)`. Raios só pelos tokens `--radius-*`.
- Sem `border-left` grosso como marcador de cartão/aviso.
- `prefers-reduced-motion`: tudo em repouso, nenhum conteúdo escondido.
- Não mudar `src/types/domain.ts`, `src/lib/permissions.ts`, `src/store/*` nem regras de negócio.
- Fontes continuam Spectral, IBM Plex Sans, IBM Plex Mono. Spectral nunca em negrito.
- Ao fim de cada task: `npm run lint` e `npm test` verdes.

## Review Focus

1. **Perfil sem permissão ou sem pendências na visão geral** — um `expert` sem casos não pode ver contagens "0" nem cartões de seções que não acessa (o teste "Bancada limpa" já exige ausência de `/^0 /`). Coberto na Task 7.
2. **Tema escuro** — a barra lateral recuada, o canvas e a faixa de status precisam de valores em `:root[data-theme="dark"]`; nenhum token novo pode existir só no claro. Coberto na Task 1 (teste de tokens).
3. **Rolagem rápida / salto por âncora em "Como funciona"** — com todas as razões de interseção zeradas, o palco mantém o último passo em vez de voltar ao primeiro. Coberto na Task 5 (`pickActiveStep`).
4. **Celular (390px) e 320px** — cabeçalho em pílula, palco do método e faixa de status não podem estourar a largura; o palco do método some abaixo de 900px e cada passo mostra seu próprio estado. Coberto nas verificações das Tasks 3, 5 e 7.
5. **Imagem do herói ainda não entregue** — sem `hero-plate.webp`, o herói não pode mostrar ícone de imagem quebrada nem a foto antiga com lupa dourada. Coberto na Task 4 (`HeroProof` com `plate` opcional).

---

### Task 1: Tokens da nova gramática (canvas, voz de título, superfícies)

**Files:**
- Modify: `src/styles/tokens.css` (`:root` e `:root[data-theme="dark"]`)
- Create: `src/styles/__tests__/tokens.test.ts`

**Interfaces:**
- Produces (CSS custom properties, presentes nos dois temas):
  - `--canvas` — fundo dos painéis. Claro `#eef1f7`; escuro `#070b20`.
  - `--surface-inset` — superfície da barra lateral recuada. Claro `var(--paper)`; escuro `var(--navy)`.
  - `--nav-active-bg` — claro `var(--blue-light)`; escuro `rgba(111, 151, 255, 0.14)`.
  - `--nav-active-ink` — claro `var(--blue-dark)`; escuro `#c7d6ff`.
  - `--font-title: var(--font-sans)` (só em `:root`; herdado no escuro).
  - `--title-weight: 600`, `--title-tracking: -0.02em` (só em `:root`).
  - `--inset-gap: 12px` (só em `:root`).

- [ ] **Step 1: Write the failing test** em `src/styles/__tests__/tokens.test.ts`

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles/tokens.css", "utf8");
const block = (selector: string) => {
  const start = css.indexOf(`${selector} {`);
  return css.slice(start, css.indexOf("\n}", start));
};

describe("design tokens", () => {
  it.each(["--canvas", "--surface-inset", "--nav-active-bg", "--nav-active-ink"])("%s exists in both themes", (t) => {
    expect(block(":root")).toContain(`${t}:`);
    expect(block(':root[data-theme="dark"]')).toContain(`${t}:`);
  });
  it("titles default to the sans voice", () => {
    expect(block(":root")).toMatch(/--font-title:\s*var\(--font-sans\)/);
    expect(block(":root")).toMatch(/--title-weight:\s*600/);
  });
  it("ships no gold or purple", () => {
    expect(css).not.toMatch(/#(d4af37|c9a227|b8860b|ffd700|8b5cf6|a78bfa)/i);
  });
});
```

- [ ] **Step 2: Run it** — `npx vitest run src/styles/__tests__/tokens.test.ts` → FAIL (tokens ausentes).
- [ ] **Step 3: Add the tokens** listados em Interfaces, com um comentário de uma linha por grupo.
- [ ] **Step 4: Run it** → PASS. `npm test` → tudo verde.
- [ ] **Step 5: Commit** — `git commit -m "feat(tokens): canvas, inset surface and the sans title voice"`

---

### Task 2: Painéis — canvas + barra lateral flutuante + títulos sans

**Files:**
- Modify: `src/components/layout/shell.module.css` (shell, sidebar, item ativo, topbar, group title, side foot, badgeAlert)
- Modify: `src/components/layout/admin-shell.module.css` se repetir cor de sidebar
- Modify (troca `var(--font-serif)` → `var(--font-title)` + `font-weight: var(--title-weight)` + `letter-spacing: var(--title-tracking)` nos títulos/números): `src/components/ui/page-header.module.css`, `panel.module.css`, `stat-card.module.css`, `modal.module.css`, `sheet.module.css`, `empty-state.module.css`, `src/components/charts/charts.module.css`, `src/components/command/command-palette.module.css`, `src/components/layout/notification-bell.module.css`, `src/components/shared/custody-summary.module.css`, `document-viewer.module.css`, `src/features/admin/components/*.module.css`, `src/features/admin/views/*.module.css`, `src/features/client/views/dashboard-view.module.css`
- **Não tocar** (Spectral é momento): `src/features/landing/**`, `auth-shell.module.css`, `auth-form.module.css`, `case-letter.module.css`, `supplement-receipt.module.css`, o bloco de herói escuro (`ExamSurface`) da visão geral.
- Modify: `DESIGN.md` — trocar "The Three Voices Rule" e "The Regular Serif Rule" por **"The Moments Rule. A Spectral aparece nos momentos (landing, login, carta do caso, recibo, laudo); nos painéis, títulos e números usam Plex Sans 600 com tracking −0,02em, via `--font-title`."**; atualizar `sidebar` em `components` para `{colors.paper}` no claro.

**Interfaces:**
- Consumes: tokens da Task 1.
- Produces: shell com `.shell { background: var(--canvas) }`; sidebar com `margin: var(--inset-gap)`, `border-radius: var(--radius-panel)`, `background: var(--surface-inset)`, `border: 1px solid var(--fiber)`, altura `calc(100dvh - 2 * var(--inset-gap))`, `position: sticky`; item ativo `background: var(--nav-active-bg); color: var(--nav-active-ink); border-radius: var(--radius-pill)`. Comportamento colapsado/mobile (`use-sidebar-collapse`, `use-mobile-menu`) inalterado.

- [ ] **Step 1: Baseline** — `npx vitest run src/components/layout` → PASS (registrar).
- [ ] **Step 2: Implement** o shell e a barra lateral (claro: papel com texto `--ink`/`--graphite`; escuro: `--surface-inset` marinho com `--sidebar-ink`). Corrige de quebra os achados P1 da auditoria: texto do grupo e rodapé ≥ 4,5:1 e ≥ 12px; `.badgeAlert` com fundo `var(--red)` (#b3261e, 6,5:1 com branco).
- [ ] **Step 3: Implement** a troca para `--font-title` nos arquivos listados.
- [ ] **Step 4: Verify the serif boundary**

Run: `rg -l "font-serif" src --glob "*.css"`
Expected: só `src/styles/tokens.css`, `src/features/landing/**`, `auth-shell`, `auth-form`, `case-letter`, `supplement-receipt` e, se o herói da visão geral usar, `overview-view.module.css` (apenas na regra do herói escuro).

- [ ] **Step 5: Verify in the browser** — `preview_start veridok-dev`; capturas de `/admin/overview`, `/admin/cases`, `/client/dashboard` em 1440×900 nos temas claro e escuro e em 390×844 com o menu aberto. Aceite: barra lateral recuada com 12px de canvas em volta; item ativo em pílula; nenhum título de painel em serifada; menu móvel abre/fecha e Esc fecha.
- [ ] **Step 6:** `npm run lint && npm test` → verde.
- [ ] **Step 7: Commit** — `git commit -m "feat(shell): canvas with a floating sidebar; sans titles in the panels"`

---

### Task 3: Landing — cabeçalho flutuante em pílula

**Files:**
- Modify: `src/features/landing/components/site-header.module.css`
- Test: `src/features/landing/lib/__tests__/scroll.test.ts` (existente, não muda)

**Interfaces:**
- Consumes: `header-mode.ts` (sem mudança de comportamento: esconder/mostrar, nunca esconder com foco ou movimento reduzido).
- Produces: cabeçalho `position: fixed; top: var(--inset-gap); left/right: var(--gutter)`, `max-width: 72rem; margin-inline: auto`, `border-radius: var(--radius-pill)`, fundo translúcido (`color-mix(in srgb, var(--ink) 72%, transparent)` sobre o herói; `color-mix(in srgb, var(--paper) 82%, transparent)` nas seções claras) com `backdrop-filter: blur(14px) saturate(140%)` e borda 1px `rgba(255,255,255,.08)` / `var(--fiber)`.

- [ ] **Step 1:** `npx vitest run src/features/landing` → PASS (baseline).
- [ ] **Step 2: Implement** os estilos.
- [ ] **Step 3: Verify in the browser** — 1440: pílula centrada, links legíveis sobre o herói e sobre seções claras (contraste ≥ 4,5:1); 390 e 320: logo + botão de menu cabem, sem rolagem horizontal (`document.documentElement.scrollWidth === innerWidth`).
- [ ] **Step 4:** `npm run lint && npm test` → verde.
- [ ] **Step 5: Commit** — `git commit -m "feat(landing): floating pill header"`

---

### Task 4: Landing — herói com prova de produto

**Files:**
- Create: `src/features/landing/components/hero-proof.tsx`, `hero-proof.module.css`
- Create: `src/features/landing/components/__tests__/hero-proof.test.tsx`
- Modify: `src/features/landing/components/hero.tsx` (substituir `<HeroLamina />` por `<HeroProof plate={IMAGES.heroPlate} />` dentro do mesmo invólucro de inclinação; manter `HeroLamina` só se ela for o invólucro de tilt — se for a foto, removê-la e o seu CSS)
- Modify: `src/features/landing/content.ts` — `IMAGES.heroPlate: "/images/landing/hero-plate.webp"`; remover `IMAGES.hero` se não restar uso (o OG image não depende dele).
- Modify: `src/features/landing/components/hero.module.css` — remover grade de fundo e o pulso infinito (auditoria P3).
- Modify: `docs/image-prompts.md` — acrescentar a seção "Prancha do herói" com o prompt da spec §4.

**Interfaces:**
- Consumes: `CaseTrack` de `@/features/client/components/case-track` (`{ record, size?, share? }`), `useSafeReducedMotion`.
- Produces: `export function HeroProof({ plate }: { plate?: string }): JSX.Element`
  - Raiz `role="img"` com `aria-label="Prévia ilustrativa da área do cliente: caso demonstrativo VD-1042 em exame, com arquivo registrado e íntegro."`; filhos `aria-hidden`.
  - Camadas: (1) prancha fotográfica `plate` como `background-image` só se `plate` vier e a imagem carregar (pré-carregar com `new Image()`; em erro, não aplica); (2) cartão "Caso VD-1042 · Em exame · etapa 5 de 6" com `<CaseTrack record={{ id: "VD-1042", status: "examination" } as CaseRecord} size="sm" share={false} />`; (3) linha de arquivo `documento_questionado.pdf` · `806e…c358` (mono) · "íntegro" (pílula verde com `--green-ink`); (4) rótulo "Prévia ilustrativa · dados fictícios" em mono.
  - Entrada: cartões sobem em sequência (60ms de intervalo, `--ease`); com movimento reduzido, sem animação.

- [ ] **Step 1: Write the failing test**

```tsx
// @vitest-environment happy-dom
it("describes the demo case as an image and labels it fictional", () => {
  render(<HeroProof />);
  const img = screen.getByRole("img", { name: /Prévia ilustrativa da área do cliente/ });
  expect(img).toHaveTextContent("VD-1042");
  expect(img).toHaveTextContent("íntegro");
  expect(img).toHaveTextContent(/dados fictícios/);
});
it("draws no photo layer without a plate", () => {
  const { container } = render(<HeroProof />);
  expect(container.querySelector("[data-plate]")).toBeNull();
  expect(container.querySelector("img")).toBeNull();
});
```

- [ ] **Step 2:** `npx vitest run src/features/landing/components/__tests__/hero-proof.test.tsx` → FAIL.
- [ ] **Step 3: Implement** `HeroProof` e a troca no `hero.tsx`.
- [ ] **Step 4:** teste → PASS; `npm test` → verde.
- [ ] **Step 5: Verify in the browser** — 1440: texto à esquerda, composição à direita, sem foto de lupa; 390: composição abaixo do texto, sem estouro. Sem `hero-plate.webp` no disco: nenhum 404 em `read_network_requests` além do pré-carregamento tratado (se o pré-carregamento gerar 404 no console, condicionar a camada a um `HEAD` bem-sucedido ou aceitar o 404 silencioso — não pode haver ícone quebrado).
- [ ] **Step 6: Commit** — `git commit -m "feat(landing): hero shows the client area instead of a gold loupe"`

---

### Task 5: Landing — "Como funciona" com palco fixo

**Files:**
- Create: `src/features/landing/lib/active-step.ts`, `src/features/landing/lib/__tests__/active-step.test.ts`
- Modify: `src/features/landing/components/method.tsx`, `method.module.css`

**Interfaces:**
- Produces: `export function pickActiveStep(ratios: readonly number[], previous: number): number` — índice da maior razão de interseção; empate → menor índice; todas ≤ 0 → `previous`.
- Method: duas colunas ≥ 900px; à direita, um palco `position: sticky; top: 20vh` com um cartão de caso que mostra `CaseTrack` no passo correspondente (Solicitação → `triage`, Triagem → `triage`, Exame → `examination`, Entrega → `delivered`) e a legenda do passo. Passos observados por um `IntersectionObserver` (`threshold: [0, .25, .5, .75, 1]`, `rootMargin: "-30% 0px -40% 0px"`). Abaixo de 900px o palco não existe e cada passo traz seu próprio mini-`CaseTrack`. Seção passa a fundo claro (`--paper`), conforme D5.

- [ ] **Step 1: Write the failing test**

```ts
import { pickActiveStep } from "../active-step";
it("picks the most visible step", () => expect(pickActiveStep([0.1, 0.8, 0.3, 0], 0)).toBe(1));
it("breaks ties toward the earlier step", () => expect(pickActiveStep([0.5, 0.5, 0, 0], 3)).toBe(0));
it("keeps the previous step when nothing is visible", () => expect(pickActiveStep([0, 0, 0, 0], 2)).toBe(2));
```

- [ ] **Step 2:** `npx vitest run src/features/landing/lib/__tests__/active-step.test.ts` → FAIL.
- [ ] **Step 3: Implement** `pickActiveStep` e o palco.
- [ ] **Step 4:** teste → PASS; `npm test` → verde.
- [ ] **Step 5: Verify in the browser** — 1440: ao rolar, o palco troca de etapa sem pular; clicar na âncora "Como funciona" do cabeçalho cai no passo 1 com o palco em "Solicitação"; 390: sem palco, quatro passos com mini-trilha; movimento reduzido: troca instantânea.
- [ ] **Step 6: Commit** — `git commit -m "feat(landing): method steps drive a sticky case stage"`

---

### Task 6: Landing — "Para quem", "Solicitar" sem foto de banco e ritmo de fundos

**Files:**
- Create: `src/features/landing/components/audiences.tsx`, `audiences.module.css`, `__tests__/audiences.test.tsx`
- Modify: `src/features/landing/content.ts` (`AUDIENCES`), `landing-page.tsx` (inserir `<Audiences />` entre `<Manifesto />` e `<Services />`)
- Modify: `src/features/landing/components/request-section.tsx`, `request-section.module.css` (remover `IMAGES.close` e a faixa lateral; remover `IMAGES.close` de `content.ts`)
- Modify: `client-area-section.module.css` (remover a faixa lateral — auditoria P2) e fundos de seção conforme D5.

**Interfaces:**
- Produces: `export interface Audience { key: "lawyers" | "firms" | "individuals"; title: string; text: string; services: ServiceKey[] }` e `export const AUDIENCES: Audience[]` com este texto exato:
  - `lawyers` — "Advogados" — "Apoio técnico para formular quesitos, avaliar um laudo adverso ou instruir a petição com um exame." — `["questions", "challenge", "counterExam"]`
  - `firms` — "Escritórios" — "Vários casos acompanhados em uma só área, com arquivos registrados e etapas visíveis para a equipe." — `["report", "challenge"]`
  - `individuals` — "Pessoas físicas" — "Um serviço avulso para esclarecer uma dúvida sobre uma assinatura ou um documento." — `["report"]`
- `export function Audiences({ onSelect }: { onSelect: (key: ServiceKey) => void }): JSX.Element` — título "Para quem é a Veridok"; três cartões com ícone lucide (`Scale` é proibido; usar `FileSearch`, `Building`, `User`), título, texto e a lista dos serviços (títulos de `LANDING_SERVICES`) como botões que chamam `onSelect(key)` (mesmo fluxo de `Services`). Sem logos, sem depoimentos, sem números.
- Request: a coluna esquerda vira painel marinho com o título atual e a lista ordenada "O que acontece depois": 1 "Você recebe a confirmação da solicitação." 2 "A triagem avalia o material e diz se falta algo." 3 "Você acompanha cada etapa na área do cliente." Sem `<img>`.

- [ ] **Step 1: Write the failing tests**

```tsx
it("shows three audiences without testimonials or logos", () => {
  render(<Audiences onSelect={() => {}} />);
  expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Advogados", "Escritórios", "Pessoas físicas"]);
  expect(screen.queryByRole("img")).toBeNull();
  expect(document.querySelector("blockquote")).toBeNull();
});
it("selects a service from an audience card", async () => {
  const onSelect = vi.fn();
  render(<Audiences onSelect={onSelect} />);
  await userEvent.click(within(screen.getByRole("article", { name: "Pessoas físicas" })).getByRole("button", { name: /Laudo pericial grafotécnico/ }));
  expect(onSelect).toHaveBeenCalledWith("report");
});
```

e em `__tests__/request-section.test.tsx`: renderizar `RequestSection` com `service=""`, `onServiceChange={() => {}}`, `serviceFieldRef={{ current: null }}` e afirmar `container.querySelector("img") === null` e três `listitem` em `getByRole("list", { name: "O que acontece depois" })`.

- [ ] **Step 2:** `npx vitest run src/features/landing` → FAIL.
- [ ] **Step 3: Implement** `Audiences` (cada cartão `<article aria-labelledby>`), a troca no `landing-page.tsx` passando `selectService`, o painel "O que acontece depois" e os fundos (escuro só em herói, `ExamLab` e rodapé).
- [ ] **Step 4:** `npm test` → verde.
- [ ] **Step 5: Verify in the browser** — rolar a landing inteira em 1440 e 390: nenhuma seção com metade vazia, nenhuma foto de pessoas de terno, sequência de fundos escuro → claro … → escuro (exame) → claro … → escuro (rodapé). Rodar o checker do taste-skill (`design-taste-frontend`, gate de consistência) e corrigir o que ele marcar como `section-gaps`, `empty-area`, `photo-repeat`.
- [ ] **Step 6: Commit** — `git commit -m "feat(landing): audiences section, request without stock photo, calmer section rhythm"`

---

### Task 7: Admin — faixa de status na visão geral

**Files:**
- Create: `src/features/admin/overview-counts.ts`, `src/features/admin/__tests__/overview-counts.test.ts`
- Modify: `src/features/admin/views/overview-view.tsx`, `overview-view.module.css`
- Modify: `src/features/admin/views/__tests__/overview-view.test.tsx`

**Interfaces:**
- Consumes: `DemoStore` (`can`, `divergentFiles()`, `db.payments`, `db.requests`), `visibleCases` de `../helpers`, `isStalled` de `@/lib/case-flow`.
- Produces:

```ts
export interface OverviewCount { key: "divergent" | "overdue" | "stalled" | "requests"; label: string; value: number; href: string; tone: "red" | "amber" | "blue" }
export function overviewCounts(store: DemoStore): OverviewCount[]
```

  Ordem e regras: `divergent` ("Divergências de integridade", `/admin/integrity`, red, exige `view.custody`); `overdue` ("Pagamentos em atraso", `/admin/finance`, red, `view.finance`); `stalled` ("Casos parados", `/admin/cases`, amber, `view.cases`, conta `visibleCases(store).filter(c => isStalled(c))`); `requests` ("Pedidos de alteração", `/admin/change-requests/pending`, blue, `view.requests`). Itens com `value === 0` ou sem permissão não entram.
- Overview: entre o herói e a "Fila de decisões", `StatGrid` com um `StatCard` por item (`value`, `label`, `href`, `tone`, ícone lucide: `ShieldExclamationPoint`, `Receipt`, `Timer`, `UserPen`); sem `trend`/`spark`. Lista vazia → nada renderizado.

- [ ] **Step 1: Write the failing tests**

```ts
it("counts match the queue sources for the owner", () => {
  demoStore.setRole("owner");
  const byKey = Object.fromEntries(overviewCounts(demoStore).map((c) => [c.key, c.value]));
  expect(byKey.divergent).toBe(demoStore.divergentFiles().length);
  expect(byKey.overdue).toBe(demoStore.db.payments.filter((p) => p.status === "overdue").length);
});
it("hides what the profile cannot see", () => {
  demoStore.setRole("finance");
  expect(overviewCounts(demoStore).map((c) => c.key)).toEqual(["overdue"]);
});
it("never lists a zero", () => {
  expect(overviewCounts(demoStore).every((c) => c.value > 0)).toBe(true);
});
```

  e em `overview-view.test.tsx` (owner): `screen.getByRole("link", { name: /Pagamentos em atraso/ })` tem `href="/admin/finance"`. O teste "Bancada limpa" existente continua passando sem alteração.
- [ ] **Step 2:** `npx vitest run src/features/admin` → FAIL.
- [ ] **Step 3: Implement** `overviewCounts` e a faixa.
- [ ] **Step 4:** `npm test` → verde (restaurar `setRole("owner")` no `afterEach`).
- [ ] **Step 5: Verify in the browser** — owner, support, finance, expert em 1440 e 390: a faixa cabe (4 → 2 colunas → 1), sem "0", links levam às páginas.
- [ ] **Step 6: Commit** — `git commit -m "feat(admin): status strip above the decision queue"`

---

### Task 8: Tabelas e cartões do cliente no novo padrão

**Files:**
- Modify: `src/components/ui/data-table.module.css`, `src/components/ui/status-pill.module.css`
- Modify: `src/features/client/views/dashboard-view.tsx`, `dashboard-view.module.css`

**Interfaces:**
- DataTable (só CSS): cabeçalho `position: sticky; top: 0` com fundo `var(--paper)` e rótulos em Plex Sans 12px 500 `var(--graphite)` (sai a mono caixa-alta); linhas com altura mínima 56px, `:hover` com `background: var(--paper-2)`; separadores `var(--line-soft)`.
- StatusPill: texto verde com `var(--green-ink)` e ponto `var(--green)` (auditoria P1, ≥ 4,5:1).
- Dashboard do cliente: os cartões "N casos em andamento" e "N laudo disponível" passam a `StatCard` com ícone (`FolderOpen`, `FileCheck`) e `href` para `/client/cases`; o cartão "Enviar um novo caso" fica como está.

- [ ] **Step 1:** `npx vitest run src/components/ui src/features/client` → PASS (baseline).
- [ ] **Step 2: Implement.**
- [ ] **Step 3: Verify contrast** — no navegador, `getComputedStyle` da pílula "Pago" e de um rótulo de cabeçalho: razão ≥ 4,5:1 nos dois temas.
- [ ] **Step 4: Verify in the browser** — `/admin/cases`, `/admin/users`, `/admin/finance`, `/client/dashboard` em 1440/390: cabeçalho fixo ao rolar a tabela, hover visível, sem estouro horizontal fora do contêiner de rolagem da tabela.
- [ ] **Step 5:** `npm run lint && npm test` → verde.
- [ ] **Step 6: Commit** — `git commit -m "feat(ui): airier tables, readable green pills, client stat cards"`

---

### Task 9: Fechamento — documentação de design e portões

**Files:**
- Modify: `DESIGN.md`, `.impeccable/design.json`, `.impeccable/design-full.md` (via agente `impeccable-documenter`, derivando do que foi entregue)

- [ ] **Step 1:** `npm run lint && npm test && npm run build && npm run smoke` → todos verdes; smoke: 27 rotas 200.
- [ ] **Step 2:** auditoria `impeccable` (audit) no projeto → sem P0/P1; registrar a nota (a anterior era 14/20).
- [ ] **Step 3:** revisão `impeccable-finish-reviewer` contra a spec → aplicar correções materiais.
- [ ] **Step 4:** `impeccable-documenter` atualiza `DESIGN.md` e o sidecar (Moments Rule, canvas, barra recuada, faixa de status, novos tokens).
- [ ] **Step 5:** capturas finais (landing completa, `/client/dashboard`, `/admin/overview`, `/admin/cases`) em 1440 claro/escuro e 390 para o PR.
- [ ] **Step 6: Commit** — `git commit -m "docs(design): record the product grammar"` e abrir PR `redesign/refino-visual` → base `redesign/fluxo-de-casos` (ou `master`, se a anterior já tiver sido mesclada) com as capturas.
