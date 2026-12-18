# Landing multiárea — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tirar da landing o foco exclusivo em grafotecnia: o item "Grafotécnica" do cabeçalho vira um menu "Áreas" com sub-itens de todas as especialidades, entram Liquidação de Sentença Cível, Perícia Médica, Forense Digital e Planejamento Previdenciário, e a bancada da luz ("Segure a luz") dá lugar a uma de forense digital; "Escreva e veja" fica.

**Architecture:** A taxonomia passa a ter dois níveis em `content.ts`: 6 **áreas** (famílias, que continuam sendo os 6 cards da constelação do herói) e 10 **especialidades** dentro delas. As 4 novas especialidades entram como sub-itens (2 dentro de "Cálculos judiciais") ou como áreas próprias (Médica, Forense digital), e Grafotécnica + Documentoscopia + Papiloscopia se juntam em "Documentos e identificação", de modo que a constelação, o menu e a lista seguem com 6 blocos. Os 4 serviços (laudo, quesitos, impugnação, contraexame) deixam de ser "grafotécnicos" e passam a valer para qualquer área. O laboratório "Segure a luz" (ExamLab) é substituído por uma bancada de integridade (SHA-256 no navegador), no mesmo lugar e com o mesmo fundo escuro.

**Tech Stack:** Next 16.4 (App Router), React 19.3, CSS Modules, motion, lucide-react, Vitest 5 + Testing Library (happy-dom).

**Spec:** o pedido do usuário de 2026-12-17 (transcrito na seção "Decisões" abaixo, que faz as vezes de spec). Identidade visual: `DESIGN.md` (seção Landing).

## Decisões (spec)

Taxonomia, nesta ordem (é a ordem da constelação, do menu, da lista e do formulário):

| Área (`AreaKey`) | Título | Kicker | Especialidades (`SpecialtyKey` → título) |
|---|---|---|---|
| `calculos` | Cálculos judiciais | Trabalhista, cível e previdenciário | `pjecalc` → Cálculos trabalhistas (PJe-Calc) · `civel` → Liquidação de sentença cível · `previdenciario` → Planejamento previdenciário |
| `documentos` | Documentos e identificação | Grafotécnica, documentoscopia e papiloscopia | `grafotecnica` → Perícia grafotécnica · `documentoscopia` → Documentoscopia · `papiloscopia` → Papiloscopia |
| `medica` | Perícia médica | Saúde e incapacidade | `medica` → Perícia médica |
| `digital` | Forense digital | Arquivos, mensagens e dispositivos | `digital` → Forense digital |
| `contabil` | Perícia contábil | Finanças e contas | `contabil` → Perícia contábil |
| `ambiental` | Perícia ambiental | Meio ambiente | `ambiental` → Perícia ambiental |

Textos fixos (copiar literalmente):

- Área `calculos`.text: "Liquidação de sentença e cálculos no padrão do PJe-Calc, da Justiça cível e do INSS."
- Área `documentos`.text: "Exame de assinaturas, documentos e impressões digitais para apurar autoria e autenticidade."
- Área `medica`.text: "Avaliação de nexo causal, incapacidade e dano corporal em ações cíveis, trabalhistas e previdenciárias."
- Área `digital`.text: "Preservação e exame de evidências digitais: integridade, metadados e autenticidade de arquivos e conversas."
- `contabil` e `ambiental`: textos atuais.
- Especialidade `pjecalc`.text: "Verbas trabalhistas e liquidação no padrão do PJe-Calc." · `civel`: "Atualização monetária, juros e apuração do valor devido na fase de liquidação." · `previdenciario`: "Tempo de contribuição, regras de transição e simulação do benefício." · `grafotecnica`: "Exame comparativo de assinaturas e escritas." · `documentoscopia`: "Suportes, impressões, rasuras e adulterações." · `papiloscopia`: "Confronto de impressões papilares." Áreas de uma especialidade só usam o texto da área.
- Herói, lead: "Cálculos judiciais, perícia médica, forense digital, documentos, contabilidade e meio ambiente em um só lugar, com peritos responsáveis por área e cada caso acompanhado do envio ao laudo."
- Constelação, legenda: `Central de perícias · 6 áreas · 10 especialidades` (números calculados dos dados).
- Seção Áreas, título: "Uma central, seis áreas, dez especialidades." (texto fixo; o teste confere que bate com os dados).
- Serviços, intro: "Quatro formas de apoio técnico, em qualquer área: do exame inicial à revisão de um laudo já apresentado no processo."
- Serviço `report`, título "Laudo pericial", descrição "Exame técnico do material da causa, com os elementos observados e a conclusão fundamentada." (os outros três mantêm título e descrição).
- Audiência `individuals`, texto: "Um serviço avulso para esclarecer uma dúvida sobre um documento, um cálculo ou um laudo."
- Manifesto: título "Onde um olhar vê só um documento, uma conta ou um arquivo, a perícia investiga" com `emphasis="cada detalhe."`; lead "Assinaturas, cálculos, prontuários e arquivos digitais são confrontados com padrões, normas e registros. O laudo apresenta os elementos técnicos observados, dentro do escopo examinado."
- Metadata `description` (`src/app/layout.tsx`): "Veridok, central de perícias em Aracaju/SE: cálculos judiciais (trabalhistas, cíveis e previdenciários), perícia médica, forense digital, grafotécnica, documentoscopia, papiloscopia, perícia contábil e ambiental, com perito responsável por área."

Fica como está (decisão do usuário, 2026-12-17): "Escreva e veja" (TraceBench, o único momento interativo de grafotecnia), a lupa do manifesto (MacroLoupe) e o E-book (é um produto de grafotecnia). Fica fora: painéis `/client` e `/admin` (`src/lib/constants.ts` ainda diz "Laudo pericial grafotécnico" — outra tarefa).

## Global Constraints

- Leia o guia relevante em `node_modules/next/dist/docs/` antes de usar qualquer API do Next (AGENTS.md: esta versão tem breaking changes).
- Trabalhe num branch novo `feat/landing-multiarea` criado a partir de `feat/landing-central-pericias`; ao fim, PR para revisão (nunca direto no `master`).
- Commits: cada task termina num **checkpoint** — proponha o commit com a mensagem sugerida e só faça com o OK do usuário.
- Não tocar nos arquivos não rastreados `Traço Azul Sobre Papel Texturizado.png` e `public/images/landing/hero-plate.png`.
- Nada de cor literal nos componentes da landing: use os tokens (`--ink`, `--navy`, `--blue`, `--paper`, `--fiber`, `--night`, `--beam`, `--uv`…) e `color-mix()` (DESIGN.md).
- Efeitos decorativos são `aria-hidden`; nada pulsa para simular atividade; tudo respeita `useSafeReducedMotion()`.
- Imagens novas são geradas pelo usuário no GPT: escreva os prompts em `docs/image-prompts.md` e envie-os ao usuário; o código já trata imagem ausente (o card esconde a foto via `onError`).
- Copy em português do Brasil, sem rótulo acima de títulos, sem prometer resultado judicial.
- Verificação de cada task: `npm test`, `npx tsc --noEmit` e `npm run lint` sem erros.

## Review Focus

1. **Menu "Áreas" cortado ou preso:** `.header` tem `overflow: hidden`; o painel do menu precisa aparecer inteiro, fechar com Esc (foco volta ao botão), clique fora, clique num link e quando o foco sai do menu — teste em Task 4.
2. **Cabeçalho some com o menu aberto:** rolar com o menu aberto não pode esconder o cabeçalho (`headerMode` → "hidden") e deixar o painel flutuando — o menu reporta `onOpenChange` e o cabeçalho trata como `openRef` — teste em Task 4.
3. **Hash fora de ordem:** digitar rápido dispara vários `digest`; um resultado antigo que chega depois não pode sobrescrever o atual — teste em Task 5.
4. **Navegador sem `crypto.subtle`** (página servida por http num IP da rede, contexto não seguro): a bancada mostra uma mensagem e não quebra — teste em Task 5.
5. **Arquivo grande ou vazio na bancada:** acima de 100 MB recusa com mensagem; arquivo de 0 B mostra o hash do vazio (`e3b0c442…b855`) — teste em Task 5.

---

### Task 1: Taxonomia em dois níveis (`content.ts`) e consumidores mínimos

**Files:**
- Modify: `src/features/landing/content.ts`
- Modify: `src/features/landing/components/area-constellation.tsx` (só `AREA_ICONS`)
- Modify: `src/features/landing/components/area-fx.tsx` (só o switch de chaves)
- Modify: `src/features/landing/components/team.tsx` (só `AREA_TITLE`)
- Modify: `src/features/landing/components/__tests__/audiences.test.tsx`, `.../request-section.test.tsx`
- Test: `src/features/landing/__tests__/content.test.ts` (novo)

**Interfaces:**
- Produces (em `content.ts`):
  - `type AreaKey = "calculos" | "documentos" | "medica" | "digital" | "contabil" | "ambiental"`
  - `type SpecialtyKey = "pjecalc" | "civel" | "previdenciario" | "grafotecnica" | "documentoscopia" | "papiloscopia" | "medica" | "digital" | "contabil" | "ambiental"`
  - `type RequestedService = ServiceKey | "guidance" | SpecialtyKey` (grafotécnica agora é `"grafotecnica"`, não `"report"`)
  - `interface Specialty { key: SpecialtyKey; title: string; text: string }`
  - `interface PracticeArea { key: AreaKey; title; kicker; text; image; position; alt; specialties: Specialty[] }` (sai o campo `request`)
  - `PRACTICE_AREAS: PracticeArea[]` (tabela da spec), `SPECIALTIES: Specialty[]` (= `PRACTICE_AREAS.flatMap(a => a.specialties)`)
  - `areaOf(key: SpecialtyKey): PracticeArea`
  - `TeamMember.areas: SpecialtyKey[]`
  - `SERVICE_GROUPS`: `[{label: null, guidance}, {label: "Serviços", 4 LANDING_SERVICES}, ...uma por área {label: area.title, options: specialties}]`
  - `NAV_LINKS`: `[#servicos "Serviços", #equipe "Equipe", #ebook "E-book", #duvidas "Dúvidas"]` (o menu "Áreas" entra na Task 4)

- [ ] **Step 1: Criar o branch** — `git switch -c feat/landing-multiarea`

- [ ] **Step 2: Escrever o teste que falha** em `src/features/landing/__tests__/content.test.ts`

```ts
import { describe, expect, it } from "vitest";
import { PRACTICE_AREAS, SPECIALTIES, SERVICE_GROUPS, SERVICE_OPTIONS, TEAM, NAV_LINKS, areaOf } from "../content";

describe("taxonomia da landing", () => {
  it("tem seis áreas e dez especialidades, na ordem da spec", () => {
    expect(PRACTICE_AREAS.map((a) => a.key)).toEqual(["calculos", "documentos", "medica", "digital", "contabil", "ambiental"]);
    expect(SPECIALTIES).toHaveLength(10);
    expect(PRACTICE_AREAS[0].specialties.map((s) => s.title)).toEqual([
      "Cálculos trabalhistas (PJe-Calc)", "Liquidação de sentença cível", "Planejamento previdenciário",
    ]);
  });
  it("cada especialidade tem chave única e sabe a sua área", () => {
    expect(new Set(SPECIALTIES.map((s) => s.key)).size).toBe(10);
    expect(areaOf("papiloscopia").key).toBe("documentos");
    expect(areaOf("civel").key).toBe("calculos");
  });
  it("o formulário oferece orientação, os serviços e todas as especialidades, sem valor repetido", () => {
    expect(SERVICE_GROUPS.map((g) => g.label)).toEqual([null, "Serviços", ...PRACTICE_AREAS.map((a) => a.title)]);
    const values = SERVICE_OPTIONS.map(([v]) => v);
    expect(new Set(values).size).toBe(values.length);
    expect(values).toContain("grafotecnica");
  });
  it("nenhum serviço nem link do menu se diz só grafotécnico", () => {
    expect(SERVICE_GROUPS[1].options.map(([, label]) => label)).not.toContain("Laudo pericial grafotécnico");
    expect(NAV_LINKS.map((l) => l.label)).not.toContain("Grafotécnica");
  });
  it("a equipe só cita especialidades que existem", () => {
    const keys = new Set(SPECIALTIES.map((s) => s.key));
    for (const m of TEAM) for (const a of m.areas) expect(keys.has(a)).toBe(true);
  });
});
```

- [ ] **Step 3: Rodar e ver falhar** — `npx vitest run src/features/landing/__tests__/content.test.ts` → FAIL (`SPECIALTIES`/`areaOf` não exportados).

- [ ] **Step 4: Implementar em `content.ts`** os tipos e dados da tabela e dos textos da spec. Imagens: `calculos` reaproveita `area-pjecalc.webp` (posição `58% 70%`), `documentos` reaproveita `area-grafotecnica.webp` (`62% 55%`), `medica` → `/images/landing/area-medica.webp` (`50% 50%`, alt "Estetoscópio e prontuário sobre a mesa, ao lado de exames de imagem."), `digital` → `/images/landing/area-digital.webp` (`50% 50%`, alt "Disco rígido e notebook numa bancada de laboratório, ligados por cabos de cópia forense."). `TEAM`: o perito de cálculos vira "Perito em cálculos judiciais" com `["pjecalc", "civel", "previdenciario"]`; o grafotécnico fica com `["grafotecnica", "documentoscopia"]`; adicione dois `draft` no mesmo molde: "Perito médico" (`registration: "CRM"`, `["medica"]`) e "Perito em forense digital" (`["digital"]`). `LANDING_SERVICES[0]` e `AUDIENCES` conforme a spec.

- [ ] **Step 5: Ajustar os consumidores para compilar** — `AREA_ICONS` com as novas chaves (`calculos: Calculator`, `documentos: Signature`, `medica: Stethoscope`, `digital: HardDrive`, `contabil: ChartNoAxesCombined`, `ambiental: Leaf`); `AreaFx` mapeia `calculos → CalcFx`, `documentos → SignatureFx`, `contabil`, `ambiental` como hoje (médica/digital sem efeito até a Task 3); `AreaCard` e `PracticeAreas` passam a chamar `onSelect(area.specialties[0].key)` no lugar de `area.request` (provisório até a Task 2); `team.tsx` monta `AREA_TITLE` a partir de `SPECIALTIES`.

- [ ] **Step 6: Atualizar os testes existentes** — `audiences.test.tsx`: o botão procurado passa a `/^Laudo pericial/`; `request-section.test.tsx`: os `optgroup` esperados viram `["Serviços", "Cálculos judiciais", "Documentos e identificação", "Perícia médica", "Forense digital", "Perícia contábil", "Perícia ambiental"]`.

- [ ] **Step 7: Verificar** — `npm test` PASS, `npx tsc --noEmit` sem erros, `npm run lint` sem erros.

- [ ] **Step 8: Checkpoint** — propor `feat(landing): two-level taxonomy with ten specialties` e aguardar OK.

---

### Task 2: Seção Áreas com sub-itens e âncoras

**Files:**
- Modify: `src/features/landing/components/practice-areas.tsx`, `practice-areas.module.css`
- Test: `src/features/landing/components/__tests__/practice-areas.test.tsx` (novo)

**Interfaces:**
- Consumes: `PRACTICE_AREAS`, `SPECIALTIES`, `RequestedService` (Task 1).
- Produces: âncoras no DOM — cada área em `<li id="area-{AreaKey}">`, cada especialidade de áreas com mais de uma em um botão `id="especialidade-{SpecialtyKey}"`. A Task 4 linka para elas.

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// @vitest-environment happy-dom
it("lista seis áreas e dá um botão a cada especialidade das áreas compostas", async () => {
  const onSelect = vi.fn();
  render(<PracticeAreas onSelect={onSelect} />);
  expect(document.getElementById("area-medica")).toBeTruthy();
  expect(document.getElementById("especialidade-civel")).toBeTruthy();
  expect(document.getElementById("especialidade-medica")).toBeNull(); // área de uma especialidade só: a linha basta
  await userEvent.click(screen.getByRole("button", { name: /Liquidação de sentença cível/ }));
  expect(onSelect).toHaveBeenCalledWith("civel");
  await userEvent.click(screen.getByRole("button", { name: /Forense digital/ }));
  expect(onSelect).toHaveBeenLastCalledWith("digital");
});
it("o título bate com os números dos dados", () => {
  render(<PracticeAreas onSelect={() => {}} />);
  expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Uma central, seis áreas, dez especialidades.");
});
```

- [ ] **Step 2: Rodar e ver falhar** — `npx vitest run src/features/landing/components/__tests__/practice-areas.test.tsx` → FAIL (âncoras ausentes).

- [ ] **Step 3: Implementar** — título e intro da spec. Cada linha continua numerada com ícone, título, kicker e texto. Área com uma especialidade: a linha inteira é o botão (como hoje), `onSelect(specialties[0].key)`. Área composta: a linha deixa de ser botão (vira `<div>`) e ganha, abaixo do texto, uma fileira de sub-botões (`<ul>` de `<button id="especialidade-…">` com título + seta), cada um com `onSelect(s.key)`. CSS: sub-botões como pílulas finas em `--fiber`, quebrando linha no mobile; `:target` (na `li` ou no sub-botão) destaca com contorno em `--blue` por 1,2 s (sem animação com reduced motion). `scroll-margin-top` igual ao das seções (o pouso dos links do cabeçalho fica a 152px, ver `site-header.tsx`).

- [ ] **Step 4: Verificar** — teste novo PASS; `npm test`, `tsc`, `lint` limpos.

- [ ] **Step 5: Checkpoint** — propor `feat(landing): practice areas with specialty sub-buttons`.

---

### Task 3: Herói, efeitos das áreas novas e copy geral

**Files:**
- Modify: `src/features/landing/components/area-fx.tsx`, `area-fx.module.css`, `area-constellation.tsx`, `hero.tsx`, `manifesto.tsx`, `services.tsx`, `site-footer.tsx`, `src/app/layout.tsx`
- Modify: `docs/image-prompts.md`
- Test: `src/features/landing/components/__tests__/area-fx.test.tsx` (novo)

**Interfaces:**
- Consumes: `AreaKey`, `PRACTICE_AREAS`, `SPECIALTIES` (Task 1).
- Produces: `MedicalFx()` e `DigitalFx()` em `area-fx.tsx`.

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// @vitest-environment happy-dom
it.each(["calculos", "documentos", "medica", "digital", "contabil", "ambiental"] as const)(
  "toda área tem um efeito decorativo (%s)", (area) => {
    const { container } = render(<AreaFx area={area} active />);
    const fx = container.firstElementChild!;
    expect(fx.getAttribute("aria-hidden")).toBe("true");
    expect(fx.childElementCount).toBeGreaterThan(0);
  });
```

- [ ] **Step 2: Rodar e ver falhar** — `medica` e `digital` sem filhos → FAIL.

- [ ] **Step 3: Implementar os efeitos** no mesmo idioma dos atuais (cartão claro sobre a foto, linhas que entram com `--d` escalonado):
  - `MedicalFx`: ficha "Exame pericial · ortopedia" com três linhas que entram em sequência — "Nexo causal" **"presente"**, "Incapacidade" **"parcial · 25%"**, "Data de início" **"03/2024"** — valores fictícios.
  - `DigitalFx`: três linhas de arquivo (`contrato.pdf`, `conversa.txt`, `foto_0412.jpg`) com hash SHA-256 abreviado (`a3f1…9c2e` etc.) e um selo "íntegro" que aparece em cada linha; a terceira linha recebe o selo em `--uv` "alterado" (mostra o que o exame encontra).

- [ ] **Step 4: Constelação e herói** — legenda `Central de perícias · {PRACTICE_AREAS.length} áreas · {SPECIALTIES.length} especialidades`; holofote começa no índice 0 (`useState(0)`), não mais em Documentos; lead do herói pela spec.

- [ ] **Step 5: Copy restante** — Manifesto (título, `emphasis`, lead da spec; a `MacroLoupe` fica), intro de Serviços, rodapé (`#servicos` → "Serviços"), `description` do `layout.tsx`, tudo literal da spec.

- [ ] **Step 6: Prompts das imagens novas** — acrescente em `docs/image-prompts.md`, no formato das entradas existentes (estilo comum, proporção 3:2, 1200×800, `.webp`): `area-medica.webp` (estetoscópio, prontuário fechado sem texto legível e um exame de imagem num negatoscópio, luz fria) e `area-digital.webp` (HD/SSD aberto e notebook numa bancada, cabo de bloqueador de escrita, LED azul `#1553e8` como único destaque). Envie os dois prompts ao usuário.

- [ ] **Step 7: Verificar** — `npm test`, `tsc`, `lint` limpos; `grep -rn "grafot" src/features/landing src/app/layout.tsx` só deve sobrar em: dados da especialidade, `EBOOK`, `exam-lab`, `TEAM` (papel do perito) e testes.

- [ ] **Step 8: Checkpoint** — propor `feat(landing): new area effects and multi-area copy`.

---

### Task 4: Menu "Áreas" no cabeçalho (desktop e celular)

**Files:**
- Create: `src/features/landing/components/areas-menu.tsx`, `areas-menu.module.css`
- Modify: `src/features/landing/components/site-header.tsx`, `site-header.module.css`
- Test: `src/features/landing/components/__tests__/areas-menu.test.tsx` (novo)

**Interfaces:**
- Consumes: `PRACTICE_AREAS` (Task 1); âncoras `#area-{AreaKey}` e `#especialidade-{SpecialtyKey}` (Task 2).
- Produces: `AreasMenu(props: { variant: "bar" | "overlay"; current?: boolean; onOpenChange?: (open: boolean) => void; onNavigate?: () => void })`.

Padrão de **disclosure** (botão com `aria-expanded`/`aria-controls` + painel), não `role="menu"`: são links de navegação.

- [ ] **Step 1: Escrever os testes que falham**

```tsx
// @vitest-environment happy-dom
it("abre o painel com todas as áreas e especialidades", async () => {
  render(<AreasMenu variant="bar" />);
  const button = screen.getByRole("button", { name: "Áreas" });
  expect(button.getAttribute("aria-expanded")).toBe("false");
  await userEvent.click(button);
  expect(button.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByRole("link", { name: "Cálculos judiciais" }).getAttribute("href")).toBe("#area-calculos");
  expect(screen.getByRole("link", { name: "Liquidação de sentença cível" }).getAttribute("href")).toBe("#especialidade-civel");
  expect(screen.getByRole("link", { name: "Perícia médica" }).getAttribute("href")).toBe("#area-medica");
  expect(screen.getByRole("link", { name: "Ver todas as áreas" }).getAttribute("href")).toBe("#areas");
  expect(screen.getAllByRole("link")).toHaveLength(6 + 6 + 1); // 6 áreas + 6 especialidades das 2 áreas compostas + "ver todas"
});
it("fecha com Esc e devolve o foco ao botão", async () => { /* abrir, keyboard("{Escape}"), aria-expanded false, button focado */ });
it("fecha ao clicar fora, ao clicar num link e quando o foco sai do menu", async () => { /* três asserções de aria-expanded false; o clique no link também chama onNavigate */ });
it("avisa o cabeçalho quando abre e fecha", async () => { /* onOpenChange chamado com true e depois false */ });
```

E no teste do cabeçalho (novo `site-header.test.tsx`, mesmo arquivo de testes se preferir): com o menu aberto, um evento de scroll não deixa `data-mode="hidden"` no `<header>`; e o nav principal não tem mais o link "Grafotécnica".

- [ ] **Step 2: Rodar e ver falhar** — módulo `areas-menu` inexistente → FAIL.

- [ ] **Step 3: Implementar `AreasMenu`**
  - `variant="bar"`: botão "Áreas" + `ChevronDown` (gira 180° aberto); painel sob o cabeçalho, grade 3×2 com uma coluna por área — link da área (só o título, para o nome acessível ser exato) com o kicker num `<small>` fora do link, logo abaixo, e, nas áreas compostas, a lista dos links das especialidades; rodapé do painel com "Ver todas as áreas" → `#areas`. Fecha em: Esc (foco volta ao botão), `pointerdown` fora do componente, clique num link (`onNavigate?.()`), `focusout` cujo `relatedTarget` está fora. `data-current` no botão quando `current`.
  - `variant="overlay"` (menu do celular): mesmo botão-disclosure "Áreas", painel em fluxo (sem posição absoluta), áreas empilhadas com as especialidades recuadas.
  - Estilo: o painel segue o modo do cabeçalho (escuro no topo, papel no modo compacto) usando os mesmos tokens de `site-header.module.css`; entra com opacidade + 6px de deslocamento em 200ms, sem movimento com reduced motion.

- [ ] **Step 4: Integrar no cabeçalho** — `AreasMenu variant="bar"` antes dos `NAV_LINKS` no nav desktop, com `current={activeId === "areas"}` e `onOpenChange` alimentando um `menuOpenRef` que, como o `openRef` do menu móvel, força `"visible"` no `useMotionValueEvent`. No overlay, `AreasMenu variant="overlay" onNavigate={() => setOpen(false)}` antes dos outros links. CSS: tirar `overflow: hidden` de `.header` e mover o recorte para um novo `<span className={styles.progressTrack}>` (posição absoluta, `inset: 0`, `border-radius: inherit`, `overflow: hidden`, `pointer-events: none`) que envolve o `.progress`.

- [ ] **Step 5: Verificar** — testes novos PASS; `npm test`, `tsc`, `lint` limpos.

- [ ] **Step 6: Checkpoint** — propor `feat(landing): areas menu in the header`.

---

### Task 5: Bancada de integridade (forense digital) no lugar de "Segure a luz"

**Files:**
- Create: `src/features/landing/lib/integrity.ts`, `src/features/landing/components/integrity-bench.tsx`, `integrity-bench.module.css`
- Delete: `components/exam-lab.tsx`, `exam-lab.module.css`, `components/__tests__/exam-lab.test.tsx`, `lib/raking-light.ts`, `lib/signature-ink.ts`, `data/signature.ts` e seus testes em `lib/__tests__/`, e as entradas `examA`/`examB`/`examPaper` de `IMAGES` (só usados pela ExamLab). Os arquivos de imagem em `public/` ficam.
- Modify: `src/features/landing/landing-page.tsx`, `DESIGN.md` (linha "Landing:" e a regra "The Earned Dark Rule" se citarem a bancada)
- Test: `src/features/landing/lib/__tests__/integrity.test.ts`, `src/features/landing/components/__tests__/integrity-bench.test.tsx`

**Interfaces:**
- Produces (em `lib/integrity.ts`):
  - `sha256Hex(data: string | ArrayBuffer): Promise<string>` — 64 hex minúsculos; string via `TextEncoder`; usa `crypto.subtle.digest("SHA-256", …)`.
  - `canHash(): boolean` — `typeof crypto !== "undefined" && !!crypto.subtle`.
  - `diffMask(a: string, b: string): boolean[]` — `true` onde os caracteres diferem (comprimento de `b`).
  - `formatBytes(n: number): string` — pt-BR, base 1024: `0 → "0 B"`, `1536 → "1,5 KB"`, `5 * 1024 ** 2 → "5 MB"`.
  - `MAX_FILE_BYTES = 100 * 1024 * 1024`.
- Produces: `IntegrityBench()` — `<section id="integridade" aria-labelledby="integrity-title">`.

Copy fixa:
- Título: "Mude uma vírgula. O arquivo vira outro."
- Lead: "A forense digital começa pela integridade. Cada arquivo tem uma impressão matemática, o hash SHA-256: mude uma letra do recibo abaixo e veja a impressão inteira mudar. É o mesmo registro que a Veridok guarda de cada documento enviado."
- Texto de exemplo (`SAMPLE`): "Recibo. Declaro que recebi de Ana Souza a quantia de R$ 12.500,00 (doze mil e quinhentos reais), referente à venda do veículo. Aracaju, 3 de março de 2025."
- Estados do contador: igual → "Idêntico ao original"; diferente → "{n} de 64 caracteres mudaram".
- Arquivo: rótulo "Calcular o hash de um arquivo seu"; nota "O cálculo acontece no seu navegador. O arquivo não é enviado."; acima do limite → "Arquivo acima de 100 MB. Para arquivos grandes, use a área do cliente."; sem `crypto.subtle` → "Este navegador não permite calcular o hash nesta página."

- [ ] **Step 1: Escrever os testes da lib que falham**

```ts
it("calcula SHA-256 conhecido", async () => {
  expect(await sha256Hex("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  expect(await sha256Hex("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
});
it("marca os caracteres diferentes", () => {
  expect(diffMask("abcd", "abzd")).toEqual([false, false, true, false]);
});
it("formata tamanhos em pt-BR", () => {
  expect([formatBytes(0), formatBytes(1536), formatBytes(5 * 1024 ** 2)]).toEqual(["0 B", "1,5 KB", "5 MB"]);
});
```

- [ ] **Step 2: Rodar e ver falhar** — `npx vitest run src/features/landing/lib/__tests__/integrity.test.ts` → FAIL (módulo inexistente).

- [ ] **Step 3: Implementar `lib/integrity.ts`** pelas assinaturas acima; rodar o teste → PASS.

- [ ] **Step 4: Escrever os testes do componente que falham** (happy-dom; se o `crypto` do happy-dom não tiver `subtle`, faça `vi.stubGlobal("crypto", (await import("node:crypto")).webcrypto)` no `beforeEach`)

```tsx
it("começa idêntico ao original e conta os caracteres que mudam", async () => {
  render(<IntegrityBench />);
  expect(await screen.findByText("Idêntico ao original")).toBeTruthy();
  const box = screen.getByRole("textbox", { name: /Recibo/ });
  await userEvent.type(box, "!");
  expect(await screen.findByText(/de 64 caracteres mudaram/)).toBeTruthy();
  expect(document.querySelectorAll("mark").length).toBeGreaterThan(0);
  await userEvent.click(screen.getByRole("button", { name: "Restaurar original" }));
  expect(await screen.findByText("Idêntico ao original")).toBeTruthy();
});
it("ignora um resultado antigo que chega depois do atual", async () => {
  // stub de crypto.subtle.digest com promessas controladas: resolver a 2ª digitação antes da 1ª;
  // o hash exibido é o da 2ª.
});
it("recusa arquivo acima de 100 MB e aceita arquivo vazio", async () => {
  // File com Object.defineProperty(file, "size", { value: MAX_FILE_BYTES + 1 }) → mensagem de limite;
  // new File([], "vazio.txt") → mostra "e3b0c442" e "0 B".
});
it("avisa quando o navegador não calcula hash", () => {
  vi.stubGlobal("crypto", {});
  render(<IntegrityBench />);
  expect(screen.getByText("Este navegador não permite calcular o hash nesta página.")).toBeTruthy();
});
```

- [ ] **Step 5: Rodar e ver falhar** → FAIL (componente inexistente).

- [ ] **Step 6: Implementar `IntegrityBench`** — duas colunas no desktop: à esquerda o `<textarea>` com `SAMPLE` (rótulo visível "Recibo (texto de exemplo)") e o botão "Restaurar original"; à direita dois blocos mono (`IBM Plex Mono`): "Hash do original" (fixo, calculado uma vez) e "Hash atual", este com cada caractere diferente num `<mark>` em `--blue`; contador num `aria-live="polite"`. Embaixo, o `<input type="file">` com o resultado (nome, `formatBytes`, hash). Ordem dos resultados: um contador `seq` num `useRef`, incrementado a cada pedido; só aplique o resultado se `seq` ainda for o mesmo. Recalcular a cada mudança, sem debounce (SHA-256 de poucas centenas de bytes é instantâneo). Fundo escuro, herdando o tratamento da seção da ExamLab (é o laboratório da página): reaproveite o padrão de `.section` de `exam-lab.module.css` antes de apagá-lo.

- [ ] **Step 7: Trocar na página e remover a ExamLab** — em `landing-page.tsx`, `<IntegrityBench />` no lugar de `<ExamLab />`; em `site-header.tsx`, `SECTION_IDS` troca `exame` por `integridade`; apague os arquivos listados acima; atualize `DESIGN.md` ("Segure a luz" (lanterna WebGL) → "Mude uma vírgula" (bancada de integridade), laboratório → bancada de integridade na regra de fundos escuros, e "constelação das seis áreas" → "constelação das seis áreas e dez especialidades").

- [ ] **Step 8: Verificar** — `npm test`, `npx tsc --noEmit`, `npm run lint` limpos.

- [ ] **Step 9: Checkpoint** — propor `feat(landing): integrity bench replaces the trace bench`.

---

### Task 6: Verificação no navegador e PR

**Files:** nenhum novo (correções que surgirem vão na task dona do código).

- [ ] **Step 1: Build e smoke** — `npm run build` sem erros; `npm run smoke` PASS.
- [ ] **Step 2: Navegador** (preview do dev server, 1440×900 e preset mobile): menu "Áreas" abre inteiro, não é cortado pelo cabeçalho nos modos topo e compacto, fecha com Esc/clique fora; link "Liquidação de sentença cível" pousa e destaca o sub-botão; constelação gira pelas 6 áreas com os efeitos novos e cards sem foto (médica/digital) não quebram o layout; "Escreva e veja" continua funcionando; bancada: editar o recibo muda o hash e o contador; arquivo local calcula o hash; console sem erros. Screenshot de cada ponto.
- [ ] **Step 3: Reduced motion** — com `prefers-reduced-motion: reduce`, constelação parada, menu sem animação, sub-botão `:target` sem animação.
- [ ] **Step 4: PR** — com o OK do usuário: push de `feat/landing-multiarea` e PR para revisão com o resumo das 5 tasks e a pendência das imagens `area-medica.webp` e `area-digital.webp`.
