# Painéis multiárea, revisão auditada e verificação pelo cliente — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Os painéis do cliente e do admin passam a atender as 6 áreas. Os peritos passam a ter áreas. O laudo ganha o conteúdo dos modelos da Veridok, versões e um PDF real com SHA-256 verdadeiro. Um perito da área revisa o laudo com auditoria completa, e o cliente verifica no navegador se um arquivo é autêntico.

**Architecture:**
- A taxonomia sai da landing para `src/lib/areas.ts`.
- Rótulos, títulos e seções por área ficam em `src/lib/area-copy.ts`.
- Duas bibliotecas puras sustentam o hash verdadeiro:
  - `src/lib/sha256.ts`: SHA-256 síncrono;
  - `src/lib/report-pdf.ts`: PDF 1.4 determinístico.
- O seed gera os PDFs das versões semeadas e guarda os bytes em `db.reportPdfs`.
- O `DemoStore` ganha emissão com conteúdo, ciclo de revisão (`startReview` / `saveRevision` / `endReview`), peritos por área e `matchHash`.
- A interface reaproveita um único editor de laudo para emitir e para revisar.

**Tech Stack:** Next 16.4.6 (App Router), React 19.3, CSS Modules, lucide-react, Vitest 5 + Testing Library (happy-dom). Nenhuma dependência nova.

**Spec:** `docs/superpowers/specs/2026-12-17-paineis-multiarea-revisao-design.md`. Ela é a fonte das tabelas de rótulos, seções e conclusões. Não repito as tabelas aqui; copie-as da spec literalmente.

## Global Constraints

- **Sem dependências novas.** Nada de pdf-lib, jsPDF ou bibliotecas de hash.
- **Nenhum dado dos modelos reais** (nomes, processos, partes, números) entra no código ou no seed. Só a estrutura.
- **Rodapé do PDF:** a linha da Veridok fica numa constante só, em `src/lib/report-pdf.ts`:
  `"Veridok · CNPJ 70.121.763/0001-76 · Rua Rio Grande do Sul, 1240 – Sala 04 – Novo Paraíso – Aracaju/SE · (79) 3302-1076"`.
- **Cor de destaque do PDF:** `#1553e8`.
- **Justificativa de revisão:** mínimo de 15 caracteres, depois de `trim()`.
- **Sem commits por tarefa.** O usuário só aceita commit com o OK dele. Ao final, o executor propõe um commit e abre o PR contra `feat/landing-multiarea`.
- **Next 16:** antes de mexer em rotas, leia `node_modules/next/dist/docs` (AGENTS.md).
- **Textos visíveis em português.** Siga os componentes de `src/components/ui` e o DESIGN.md.
- **Prettier:** rode `npx prettier --write` nos arquivos tocados. Os arquivos estão em LF, então não converta para CRLF.

## Review Focus

1. **Caracteres fora do WinAnsi** em texto digitado pelo perito (emoji, setas, aspas tipográficas, "≥"): o PDF continua válido e determinístico. Caracteres sem mapeamento viram `?`. Teste na Task 1.
2. **Revisão que só muda espaços ou quebras de linha:** a comparação usa `trim()` e normaliza `\r\n`, então "nenhuma alteração" é recusado. Teste na Task 5.
3. **Sair da página do laudo com a revisão aberta:** desmontar o editor, cancelar ou fechar registra "Revisão encerrada sem alterações" **uma** vez só. Salvar não registra encerramento. Testes nas Tasks 5 e 6.
4. **Arquivo vazio ou acima de 100 MB na verificação:**
   - Vazio: mostra "não corresponde" com o hash do arquivo vazio.
   - Acima do limite: mostra a mensagem de limite sem calcular.
   - Em nenhum caso a tela trava. Teste na Task 7.
5. **`startReview` chamado duas vezes** (duplo clique ou StrictMode): registra uma única entrada. Teste na Task 5.

---

### Task 1: SHA-256 síncrono e gerador de PDF

**Files:**
- Create: `src/lib/sha256.ts`, `src/lib/report-pdf.ts`
- Modify: `src/lib/download.ts` (acrescentar `downloadBytes`)
- Test: `src/lib/__tests__/sha256.test.ts`, `src/lib/__tests__/report-pdf.test.ts`

**Interfaces:**
- Produces:
  - `sha256(bytes: Uint8Array): string` (hex minúsculo, 64 caracteres)
  - `sha256Text(text: string): string` (UTF-8)
  - `async sha256Async(data: ArrayBuffer): Promise<string>` (usa `crypto.subtle` quando existe; senão, `sha256`)
  - `buildReportPdf(doc: PdfDocument): Uint8Array`
  - `VERIDOK_FOOTER: string`
  - `downloadBytes(fileName: string, bytes: Uint8Array, mime?: string): void`
  - Tipos:
    ```ts
    interface PdfDocument {
      titleLines: [string, string];
      subtitle: string;
      blocks: { number: string; title: string; lines: string[] }[];  // 01, 02, 03 da capa
      sections: { number: string; title: string; body: string }[];
      versionNote?: string;
    }
    ```

- [ ] **Step 1: Escrever os testes que falham**
  - `sha256.test.ts`:
    - `sha256Text("")` = `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`;
    - `sha256Text("abc")` = `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`;
    - para entradas de 0, 55, 56, 64 e 1000 bytes, `sha256(bytes)` é igual ao hex de `crypto.subtle.digest("SHA-256", bytes)` (o webcrypto do Node no ambiente de teste).
  - `report-pdf.test.ts`:
    - `buildReportPdf(doc)` começa com `%PDF-1.4` e termina com `%%EOF\n`;
    - duas chamadas com a mesma entrada dão bytes idênticos;
    - mudar uma letra do corpo muda o hash;
    - o texto "Conclusão" é codificado em WinAnsi (o byte `0xE3` aparece no lugar de "ã");
    - `"📄 ≥ →"` não lança erro e vira `?`;
    - o deslocamento de cada objeto registrado na tabela `xref` aponta para o texto `"<n> 0 obj"`;
    - um corpo com 400 linhas gera mais de uma página (o texto `/Count N` traz N > 1);
    - o rodapé de cada página contém `VERIDOK_FOOTER` e a paginação `"01 / NN"`.

- [ ] **Step 2: Rodar e ver falhar**
  Run: `npx vitest run src/lib/__tests__/sha256.test.ts src/lib/__tests__/report-pdf.test.ts`
  Expected: FAIL, módulos inexistentes.

- [ ] **Step 3: Implementar**
  - **sha256:** algoritmo FIPS 180-4 padrão sobre `Uint32Array`, com `Math.imul` e `>>> 0`.
  - **PDF:**
    - Página A4 (595×842), margens de 56 pt.
    - Fontes `/Helvetica` e `/Helvetica-Bold`, com `/Encoding /WinAnsiEncoding`.
    - Texto em strings literais com `\`, `(` e `)` escapados.
    - Quebra de linha por contagem de caracteres: 92 por linha no corpo de 10 pt e 60 nos títulos de 18 pt.
    - Filete `#1553e8` (`0.082 0.325 0.91 RG`) de 0,8 pt sob cada título de seção.
    - Capa: título em duas linhas (24 pt, negrito), subtítulo, `versionNote` se houver, e os blocos com o número em azul e o título em negrito.
    - Seções numeradas em seguida, com quebra de página automática.
    - Rodapé em 7 pt.
    - Sem `/CreationDate`.
  - **Mapa WinAnsi:**
    - U+00A0–U+00FF vão direto;
    - `– — ‘ ’ “ ” • … €` vão para `0x96 0x97 0x91 0x92 0x93 0x94 0x95 0x85 0x80`;
    - o resto vira `?`.
  - `downloadBytes` segue o padrão de `downloadText`, com mime padrão `application/pdf`.

- [ ] **Step 4: Rodar e ver passar**
  Run: o mesmo comando. Expected: PASS.

---

### Task 2: Taxonomia compartilhada e textos por área

**Files:**
- Create: `src/lib/areas.ts`, `src/lib/area-copy.ts`
- Modify: `src/features/landing/content.ts` (importa e reexporta de `@/lib/areas`; nada visível muda)
- Test: `src/lib/__tests__/area-copy.test.ts`

**Interfaces:**
- Produces, em `areas.ts` (os valores são os que já estão em `content.ts`; mova, não duplique):
  - `AreaKey`, `SpecialtyKey`
  - `AREAS: { key: AreaKey; title: string; specialties: SpecialtyKey[] }[]`
  - `SPECIALTY_TITLES: Record<SpecialtyKey, string>`
  - `areaOf(s: SpecialtyKey): AreaKey`
- Produces, em `area-copy.ts`:
  - `fileTypeLabel(type: FileType, area: AreaKey): string` (tabela da spec §2)
  - `conclusionLabel(c: ReportConclusion, area: AreaKey): string` (tabela da spec §2; o previdenciário segue a spec §3: positive "Benefício viável", negative "Requisitos não atendidos", inconclusive "Depende de documentação")
  - `CONCLUSION_TONE: Record<ReportConclusion, Tone>` (positive green, negative red, inconclusive gray)
  - `documentTitle(service: ServiceKey, specialty: SpecialtyKey): [string, string]`. Exemplos: `["Laudo Pericial", "Grafotécnico"]`, `["Parecer Técnico", "de Documento Digital"]`, `["Relatório de", "Planejamento Previdenciário"]`, `["Quesitos Técnicos", "Médicos"]`. A segunda linha de cada especialidade fica num mapa `SPECIALTY_ADJECTIVE`, a ser escrito pelo executor seguindo esses exemplos.
  - `sectionTemplate(service: ServiceKey, specialty: SpecialtyKey): { key: string; title: string }[]` (tabela da spec §3; `questions` usa Objeto · Quesitos propostos · Justificativa técnica). As `key` são slugs estáveis em ASCII (`preambulo`, `objeto`, `quesitos`, …).
  - `coverLabels(specialty): { conclusion: string; highlights: string }`: "Conclusão" e "Fundamentos principais"; no previdenciário, "Recomendação" e "Pontos principais".
  - `serviceLabel(service: ServiceKey, specialty?: SpecialtyKey): string`: "Laudo pericial · Perícia médica"; sem especialidade, só o serviço.
  - `usesSignatures(specialty: SpecialtyKey): boolean`: verdadeiro só quando `areaOf` é `documentos`.

- [ ] **Step 1: Testes que falham** (`area-copy.test.ts`)
  - `fileTypeLabel("questioned","medica")` = "Prontuário e exames";
  - `conclusionLabel("negative","digital")` = "Evidência adulterada";
  - `documentTitle("challenge","digital")` = `["Parecer Técnico","de Documento Digital"]`;
  - `documentTitle("report","previdenciario")` = `["Relatório de","Planejamento Previdenciário"]`;
  - `sectionTemplate("report","grafotecnica").map(s=>s.title)` igual à lista da spec;
  - `sectionTemplate("questions","medica").length` = 3;
  - toda especialidade tem template não vazio e `key` únicas;
  - `serviceLabel("report","medica")` = "Laudo pericial · Perícia médica";
  - `usesSignatures("civel")` = false.

- [ ] **Step 2:** Run `npx vitest run src/lib/__tests__/area-copy.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implementar**
  - Os dois módulos.
  - Em `src/lib/constants.ts`: `SERVICE_LABELS.report` vira "Laudo pericial", e `FILE_TYPE_LABELS.report` vira "Laudo (PDF)".
  - Mude `ReportConclusion` em `src/types/domain.ts` para `"positive" | "negative" | "inconclusive"` e apague `CONCLUSION_LABELS`/`CONCLUSION_TONE` antigos de `constants.ts`. Os erros de tipo resultantes são resolvidos na Task 3, que é quem migra o seed e os consumidores.

- [ ] **Step 4:** Run `npx vitest run src/lib src/features/landing`. Expected: PASS. `tsc` só fica limpo ao fim da Task 3.

---

### Task 3: Modelo de dados, seed com conteúdo, versões e PDFs reais

**Files:**
- Modify: `src/types/domain.ts`, `src/data/seed.ts`, `src/store/demo-store.ts` (leituras), todos os consumidores apontados pelo `tsc`
- Create: `src/data/report-drafts.ts` (conteúdo fictício por especialidade), `src/lib/report-document.ts`
- Test: `src/store/__tests__/report-versions.test.ts`, `src/lib/__tests__/report-document.test.ts`

**Interfaces:**
- Consumes: Task 1 (`buildReportPdf`, `sha256`), Task 2 (todas as funções de `area-copy`).
- Produces:
  - Tipos em `domain.ts`: `ReportContent`, `ReportVersion`, `ReportChange`, exatamente como na spec §3; `degree?: "inconclusive" | "limited" | "moderate" | "high"`.
  - `ExpertReport` perde `conclusion` e `reportFileId` e ganha `versions: ReportVersion[]`.
  - `CaseRecord.specialty: SpecialtyKey` e `TeamMember.areas: AreaKey[]`.
  - `Database.reportPdfs: Record<string, Uint8Array>`, com chave igual ao `fileId`.
  - `draftContent(service: ServiceKey, specialty: SpecialtyKey): ReportContent`, em `report-drafts.ts` (rascunho usado pelo seed e pelo editor). Cada seção tem 2 a 5 frases plausíveis e fictícias, na linguagem dos modelos.
  - `toPdfDocument(input: { report: ExpertReport; version: ReportVersion; record: CaseRecord; expertLicense: string; previous?: ReportVersion }): PdfDocument`, em `report-document.ts`. Monta o título, o subtítulo, os blocos 01/02/03 (com 02 = processo·juízo, solicitante, perito·registro e material) e as seções numeradas. Quando há `previous`, preenche `versionNote` = `Versão N · substitui a versão N-1 de <data> · justificativa: <texto>`.
  - Store:
    - `currentVersion(report): ReportVersion`
    - `reportConclusion(report): ReportConclusion`
    - `reportFileId(report): string`
    - `reportPdf(fileId): Uint8Array | undefined`
    - `areaOfCase(caseId): AreaKey`

- [ ] **Step 1: Testes que falham**
  - `report-document.test.ts`:
    - para `("report","grafotecnica")`, os títulos das seções do `PdfDocument` saem na ordem do template e numerados `"01"`…`"10"`;
    - com `previous`, `versionNote` contém `"substitui a versão 1"`.
  - `report-versions.test.ts`, com `createSeedDatabase()`:
    - todo caso tem `specialty`, e as 6 áreas têm ao menos um caso entregue com laudo;
    - todo perito (`role` expert) tem ao menos uma área, e cada área tem um perito ativo;
    - o dono tem `["documentos"]`;
    - para cada versão de cada laudo, `sha256(db.reportPdfs[v.fileId])` é igual ao `sha256` do `CaseFile` e o `size` corresponde aos bytes (use `formatBytes`);
    - existe ao menos um laudo com 2 versões, a 2ª com `justification` e `changes` não vazios;
    - nenhum texto do seed contém nomes ou processos dos modelos (`"Roosewelt"`, `"Brito"`, `"0001382"`, `"0040553"`, `"Nu Pagamentos"`).

- [ ] **Step 2:** Run `npx vitest run src/lib/__tests__/report-document.test.ts src/store/__tests__/report-versions.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implementar**
  - **Seed:**
    - Distribua os casos existentes entre as especialidades. Os casos com `signatures` ficam em `documentos`; os outros recebem `amount` fixo.
    - Acrescente casos até que cada área tenha um caso entregue.
    - Os laudos semeados viram `versions: [v1]`, com `draftContent`; um deles ganha a v2, mudando a conclusão e uma seção, com justificativa.
    - Gere os bytes com `buildReportPdf(toPdfDocument(...))`, preencha `sha256`/`currentHash`/`size` do `CaseFile` (`laudo_<id>_v<n>.pdf`) e guarde em `reportPdfs`.
    - O `examinedFileIds` não inclui PDFs de laudo.
  - **Equipe:**
    - Acrescente os peritos que faltam, todos fictícios: um perito médico (CRM) e um de forense digital, como na landing, e mais um para cálculos, contábil e ambiental, se necessário.
    - Dê áreas a todos os peritos.
    - Membros sem `report.issue` ficam com `areas: []`.
  - **Movimentação:** os `formatBytes` vão de `src/features/landing/lib/integrity.ts` para `src/lib/format.ts`; a landing passa a importar de lá.
  - **Consumidores:** troque `report.conclusion` e `report.reportFileId` pelos helpers do store em todos os pontos que o `tsc` apontar, e `CONCLUSION_LABELS[x]` por `conclusionLabel(x, area)`.

- [ ] **Step 4:** Run `npx tsc --noEmit && npx vitest run`. Expected: tsc limpo e suíte verde (atualize os testes antigos que dependem de `authentic` / `CONCLUSION_LABELS`).

---

### Task 4: Peritos por área

**Files:**
- Modify: `src/store/demo-store.ts`, `src/features/admin/components/action-rail.tsx` (diálogo de designação), `src/features/admin/views/team-view.tsx`, `src/features/admin/views/member-detail-view.tsx`, o diálogo de convite
- Test: `src/store/__tests__/expert-areas.test.ts`, `src/features/admin/views/__tests__/member-areas.test.tsx`

**Interfaces:**
- Consumes: `areaOf`, `AREAS` (Task 2); `TeamMember.areas` e `areaOfCase` (Task 3).
- Produces:
  - `experts(area?: AreaKey): TeamMember[]`: filtra por área quando informada.
  - `assignExpert(caseId, memberId)`: recusa com `"Este perito não atende a área <título da área>"`.
  - `setMemberAreas(memberId: string, areas: AreaKey[]): void`: exige `team.manage`; recusa `[]` com `"Um perito precisa atender ao menos uma área"`; registra no log `"Áreas do perito alteradas"` com o detalhe `"<nome> · <antes> → <depois>"` (títulos separados por vírgula).
  - `InviteInput.areas?: AreaKey[]`: obrigatório quando `role === "expert"`, com a mensagem `"Escolha ao menos uma área"`.
  - `canReviewArea(area: AreaKey): boolean`: tem `report.issue` **e** o membro atual atende a área.

- [ ] **Step 1: Testes que falham**
  - Store:
    - `experts("medica")` traz só peritos com `medica`;
    - designar um perito de documentos num caso médico lança o erro exato;
    - `setMemberAreas(id, [])` lança o erro exato;
    - `setMemberAreas(id, ["medica","digital"])` cria uma entrada de log com `"→"`;
    - convidar um perito sem áreas lança erro;
    - o papel `support` chamando `setMemberAreas` lança o erro de permissão.
  - Componente: na ficha do perito, marcar "Forense digital" e salvar mostra a área na lista. Desmarcar todas deixa o botão "Salvar" desabilitado e mostra a dica.

- [ ] **Step 2:** Run `npx vitest run src/store/__tests__/expert-areas.test.ts src/features/admin/views/__tests__/member-areas.test.tsx`. Expected: FAIL.

- [ ] **Step 3: Implementar**
  - O diálogo de designação usa `store.experts(store.areaOfCase(id))`. Se a lista vier vazia, mostra "Nenhum perito ativo atende esta área".
  - A equipe mostra as áreas como etiquetas.
  - A ficha do membro tem caixas de seleção por área, visíveis só para peritos e editáveis só com `team.manage`.

- [ ] **Step 4:** Run o mesmo comando, e depois `npx vitest run`. Expected: PASS.

---

### Task 5: Emissão com conteúdo e ciclo de revisão no store

**Files:**
- Modify: `src/store/demo-store.ts`
- Test: `src/store/__tests__/report-review.test.ts`, mais o ajuste de `case-flow.test.ts`

**Interfaces:**
- Consumes: Tasks 1–4.
- Produces:
  - `issueReport(caseId: string, input: { conclusion: ReportConclusion; content: ReportContent }): ExpertReport`. Gera a v1, o PDF real, o `CaseFile` e as entradas de custódia e log, como hoje.
  - `reviewing: Record<string, { actor: string; startedAt: string }>`.
  - `startReview(reportId: string): void`:
    - exige `canReviewArea`, ou recusa com `"Só um perito da área <título> pode revisar este laudo"`;
    - é idempotente enquanto a revisão está aberta;
    - registra no log `"Revisão de laudo iniciada"` com o detalhe `"<id> · versão <n>"`, e na custódia `"Revisão do laudo <id> iniciada por <ator>"`.
  - `saveRevision(reportId: string, input: { conclusion: ReportConclusion; content: ReportContent; justification: string }): ReportVersion`:
    - exige revisão aberta;
    - exige justificativa com 15 caracteres ou mais (`"A justificativa precisa ter ao menos 15 caracteres"`);
    - exige ao menos uma mudança, comparando com `trim()` e `\r\n`→`\n` (`"Nenhuma alteração em relação à versão <n>"`);
    - calcula as `changes` com os `field`/`label` da spec §3 (`label` como `"Seção 09 · Confronto"`, `"Conclusão"`, `"Fundamento 2"`, `"Frase-título"`, `"Resumo"`, `"Grau"`, `"Números-chave"`);
    - gera a v N+1 com PDF novo e `CaseFile` novo, sem tocar no PDF anterior;
    - registra na custódia `"Laudo <id> revisado — versão <n> por <ator>. Justificativa: <texto>"` e no log uma linha por mudança: ação `"Laudo revisado"`, detalhe `"<id> · v<n> · <label>: <antes curto> → <depois curto>"`, com textos cortados em 60 caracteres e `…`;
    - fecha a revisão sem registrar encerramento.
  - `endReview(reportId: string): void`: se a revisão está aberta, registra `"Revisão encerrada sem alterações"` (`"<id> · versão <n>"`) e fecha. Se não está aberta, não faz nada.
  - `buildManifest`: passa a incluir `versoes` (número, emitidoEm, emitidoPor, conclusão, sha256 do PDF, justificativa, alterações).

- [ ] **Step 1: Testes que falham** (`report-review.test.ts`)
  - **Permissão por área:** como perito de documentos, `startReview` de um laudo médico lança o erro exato.
  - **Abertura idempotente:** `startReview` duas vezes gera 1 entrada de log.
  - **Justificativa curta:** `saveRevision` com `"curta"` lança erro.
  - **Só espaços:** `saveRevision` que muda apenas espaços nas pontas e `\r\n` lança `"Nenhuma alteração…"`.
  - **Salvar uma revisão válida** (muda a conclusão e uma seção):
    - a versão nova é `2`;
    - `changes` tem 2 itens com `before`/`after` corretos;
    - o PDF da v1 continua em `reportPdfs`, com o mesmo hash;
    - o hash da v2 é diferente e bate com `sha256(reportPdfs[v2.fileId])`;
    - o log tem 2 linhas `"Laudo revisado"`;
    - a custódia tem a linha de revisão;
    - nenhuma linha `"Revisão encerrada sem alterações"`.
  - **Encerrar sem salvar:** `endReview` sem salvar registra 1 linha, e um segundo `endReview` não registra nada.
  - **Laudo semeado:** `currentVersion` do laudo semeado com 2 versões é a v2.

- [ ] **Step 2:** Run `npx vitest run src/store/__tests__/report-review.test.ts`. Expected: FAIL.

- [ ] **Step 3:** Implementar. Ajuste `case-flow.test.ts` para a nova assinatura de `issueReport`, usando `draftContent`.

- [ ] **Step 4:** Run `npx vitest run src/store`. Expected: PASS.

---

### Task 6: Admin — editor de laudo, versões e textos multiárea

**Files:**
- Create: `src/features/admin/components/report-editor.tsx` + `.module.css`, `src/features/admin/components/report-versions.tsx` + `.module.css`
- Modify:
  - `action-rail.tsx`: emitir abre o editor;
  - `report-detail-view.tsx`: botão Revisar, painel de versões, download real;
  - `reports-view.tsx`: selo `v2`;
  - `case-detail-view.tsx` (admin), `cases-view.tsx`, `finance-view.tsx`, `settings-view.tsx`, `case-preview.tsx`, `notifications.ts`, `commands.ts`: textos por área.
- Test: `src/features/admin/components/__tests__/report-editor.test.tsx`, `src/features/admin/views/__tests__/report-detail.test.tsx`, `src/features/admin/__tests__/no-grafo-copy.test.ts`

**Interfaces:**
- Consumes: Tasks 2–5.
- Produces:
  - `ReportEditor({ mode: "issue" | "review", service, specialty, initial: { conclusion, content }, onSubmit(value: { conclusion; content; justification? }), onCancel })`.
    - Campos: conclusão (as 3 opções com os rótulos da área), frase-título, resumo, grau (só documentos), números-chave (lista de pares; só cálculos e previdenciário), 3 fundamentos e uma `textarea` por seção do template.
    - No modo `review`, a justificativa é obrigatória. O botão "Salvar nova versão" fica desabilitado enquanto não há mudança ou a justificativa tem menos de 15 caracteres.
    - No modo `issue`, o botão é "Emitir laudo" e mantém a caixa de confirmação atual.
  - `ReportVersions({ report })`: lista as versões da mais nova para a mais antiga. Cada uma mostra número, data, autor, rótulo da conclusão, hash curto com botão de copiar, estado "Vigente" ou "Substituída em <data>", justificativa, a lista de `changes` com antes e depois empilhados e o botão "Baixar PDF".

- [ ] **Step 1: Testes que falham**
  - **Editor:**
    - no modo `review`, o botão começa desabilitado;
    - depois de editar a seção "Confronto" e escrever 15 caracteres de justificativa, ele habilita;
    - `onSubmit` recebe o conteúdo com a seção alterada;
    - para `specialty="medica"`, as seções são as da spec e não há campo "Grau".
  - **Detalhe do laudo:**
    - como perito da área, clicar "Revisar laudo" cria a entrada `"Revisão de laudo iniciada"`;
    - desmontar a página com a revisão aberta registra `"Revisão encerrada sem alterações"` uma vez;
    - salvar mostra "Versão 2 · Vigente" e "Versão 1 · Substituída em";
    - como perito de outra área, o botão não aparece;
    - "Baixar PDF" chama `downloadBytes` com `laudo_<id>_v2.pdf` (mock de `@/lib/download`) e registra o download.
  - **`no-grafo-copy.test.ts`:** renderiza a ficha de um caso médico, a lista de casos e o detalhe financeiro do pagamento desse caso, e espera que o texto não contenha `/grafot|escrita|Autêntica|Peça questionada/i`.

- [ ] **Step 2:** Run `npx vitest run src/features/admin`. Expected: FAIL.

- [ ] **Step 3: Implementar**
  - **Revisar laudo:** o botão aparece com `store.canReviewArea(area)`. O clique chama `startReview` e abre o editor. Cancelar ou fechar chama `endReview`, e o efeito de limpeza do componente também chama `endReview`. O store já é idempotente, então salvar e depois desmontar não registra nada a mais.
  - **Textos multiárea:**
    - a detalhe de quantidade usa `usesSignatures` (escritas) ou o título da especialidade;
    - o valor fora de documentos mostra "sob orçamento" onde hoje aparece a tabela;
    - a tabela de preços em Configurações se chama "Documentos (por escrita)";
    - a dica do diálogo de emissão fica literalmente: "Uma revisão gera nova versão; a anterior fica guardada."

- [ ] **Step 4:** Run `npx vitest run src/features/admin && npx tsc --noEmit`. Expected: PASS.

---

### Task 7: Cliente — versões, download real, verificação e textos multiárea

**Files:**
- Create: `src/features/client/components/verify-panel.tsx` + `.module.css`
- Modify:
  - `src/store/demo-store.ts`: `matchHash`, e `sendSupplement` com hash real;
  - `src/features/client/components/supplement-dialog.tsx`: calcula o hash antes de enviar;
  - `case-letter.tsx`, `case-card.tsx`, `views/case-detail-view.tsx`, `views/dashboard-view.tsx`, `src/lib/client-case.ts`, `src/components/layout/client-shell.tsx`, `src/features/client/commands.ts`.
- Test: `src/store/__tests__/match-hash.test.ts`, `src/features/client/components/__tests__/verify-panel.test.tsx`, e o ajuste de `supplement-dialog.test.tsx`

**Interfaces:**
- Consumes: Tasks 1, 3 e 5 (`sha256Async`, `reportPdf`, versões).
- Produces:
  - `type HashMatch`:
    - `{ kind: "currentReport"; reportId; version; caseId; issuedAt; expert }`
    - `{ kind: "supersededReport"; reportId; version; caseId; supersededAt; currentVersion }`
    - `{ kind: "caseFile"; fileId; caseId; name; receivedAt }`
    - `{ kind: "foreignReport" }`
    - `{ kind: "none" }`
  - `matchHash(hash: string, userId: string): HashMatch`:
    - procura primeiro nas versões de laudo de todos os laudos (se o caso não é do `userId`, devolve `foreignReport`);
    - depois nos arquivos dos casos do `userId` (os PDFs de laudo já entram no passo anterior);
    - senão, `none`.
  - `sendSupplement(caseId: string, fileName: string, sha256?: string, sizeBytes?: number)`: usa o hash real quando recebe.
  - `VerifyPanel({ userId, contextCaseId?: string })`:
    - Entrada: um campo de arquivo rotulado "Escolher arquivo para verificar", que também aceita arrastar e soltar. Acima de `MAX_FILE_BYTES` (100 MB, `src/features/landing/lib/integrity.ts` → mova para `src/lib/sha256.ts`), mostra "Arquivos acima de 100 MB não podem ser verificados aqui." sem calcular.
    - Durante o cálculo, mostra "Calculando…".
    - Resultados, com cabeçalho literal:
      - "Laudo autêntico — versão vigente"
      - "Laudo autêntico, mas substituído"
      - "Arquivo íntegro"
      - "Emitido pela Veridok, mas não pertence aos seus casos"
      - "Não corresponde a nenhum laudo ou arquivo registrado"
    - Cada resultado tem detalhes, com o hash calculado sempre visível. Quando o caso encontrado é diferente de `contextCaseId`, o texto cita o caso.
    - O resultado fica num `aria-live="polite"`.
    - Escolher o mesmo arquivo de novo recalcula, porque o `value` do campo é limpo após a leitura.

- [ ] **Step 1: Testes que falham**
  - **`match-hash`, para cada caso:**
    - os bytes da versão vigente de um laudo do cliente demo dão `currentReport`;
    - a v1 do laudo revisado (o laudo revisado precisa ser do cliente demo; ajuste o seed na Task 3 se não for) dá `supersededReport` com `currentVersion: 2`;
    - o PDF de laudo de outro cliente dá `foreignReport`;
    - um complemento enviado com hash real dá `caseFile`;
    - um complemento de outro cliente dá `none`;
    - um hash aleatório dá `none`.
  - **`verify-panel`, com upload via `userEvent.upload`:**
    - o arquivo com os bytes da versão vigente mostra o cabeçalho de laudo vigente;
    - um arquivo vazio mostra "Não corresponde…" e o hash `e3b0c442…`;
    - um arquivo de 101 MB (use `Object.defineProperty(file, "size", { value: 101 * 1024 * 1024 })`) mostra a mensagem de limite;
    - enviar o mesmo arquivo duas vezes calcula duas vezes.
  - **Página do caso** (no teste do painel ou num teste da view): o laudo revisado mostra "Laudo revisado em", "versão 2 vigente" e "A versão anterior continua registrada."

- [ ] **Step 2:** Run `npx vitest run src/store/__tests__/match-hash.test.ts src/features/client`. Expected: FAIL.

- [ ] **Step 3: Implementar**
  - **Página do caso:**
    - o painel do laudo lista as versões;
    - "Baixar laudo (PDF)" baixa os bytes da vigente com `downloadBytes`, e as anteriores ficam com "Baixar versão N";
    - o painel "Verificar autenticidade" usa `contextCaseId`.
  - **Painel inicial:** ganha o atalho "Verificar um laudo", que abre o `VerifyPanel` sem caso de contexto (modal ou seção; a escolha é do executor).
  - **Cartões:** o cartão do caso ganha o selo "Laudo revisado" quando há mais de uma versão.
  - **Linha do tempo do cliente:** `clientTimeline` deixa passar a linha "Laudo … revisado — versão N" como "Laudo revisado — versão N vigente" e esconde as linhas internas de início e encerramento de revisão.
  - **Textos:** `caseDetail` usa a especialidade fora de documentos, e o cabeçalho, os comandos e as notificações do cliente ficam sem "grafotécnico".

- [ ] **Step 4:** Run `npx vitest run && npx tsc --noEmit && npx eslint src`. Expected: tudo verde.

---

### Task 8: Verificação final

- [ ] **Step 1:** Run `npx prettier --write` nos arquivos tocados, depois `npx tsc --noEmit`, `npx eslint src` e `npx vitest run`. Expected: tudo limpo e verde.
- [ ] **Step 2:** Run `npm run build` e `npm run smoke`. Expected: build ok e todas as rotas 200.
- [ ] **Step 3: Navegador** (preview "veridok-dev")
  - Como perito de documentos:
    - abrir um laudo de documentos, revisar a seção "Confronto" com justificativa e salvar;
    - conferir o painel de versões e o registro de acessos ("Revisão de laudo iniciada" e "Laudo revisado").
  - Como cliente:
    - na página do caso, baixar o laudo vigente;
    - no painel de verificação, enviar o arquivo baixado (`mcp__Claude_Browser__file_upload`) e ver "versão vigente";
    - enviar a v1 e ver "substituído";
    - enviar um arquivo qualquer e ver "não corresponde".
  - Abrir o PDF baixado no navegador e conferir a capa (01/02/03), as seções, o rodapé e os acentos.
  - Conferir também em 375 px.
- [ ] **Step 4:** Propor o commit ao usuário e, com o OK, abrir o PR contra `feat/landing-multiarea`.
