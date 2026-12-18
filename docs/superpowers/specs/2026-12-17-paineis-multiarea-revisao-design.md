# Painéis multiárea, revisão auditada do laudo e verificação pelo cliente

Data: 2026-12-17 · Branch: `feat/panels-multiarea` (criado a partir de `feat/landing-multiarea`, PR #7)

## Por quê

A landing passou a vender a central inteira (6 áreas, 10 especialidades). Os painéis ainda tratam todo caso como
grafotécnico: o serviço se chama "Laudo pericial grafotécnico", o preço é por "escritas", os arquivos são "peça
questionada / padrão de confronto" e a conclusão é "Autêntica / Não autêntica". Quem contrata uma perícia médica
ou forense digital entra num painel que não fala da perícia dele.

Além disso, o usuário quer duas garantias novas:

- **Revisão sem apagar o passado.** Um perito pode revisar um laudo já emitido. A revisão gera uma nova versão; a
  anterior fica guardada. A auditoria registra quem entrou na revisão, o que alterou (antes → depois) e quando.
- **O cliente prova sozinho que tem o laudo verdadeiro.** O cliente envia o arquivo do laudo e o sistema diz se ele
  é autêntico, se é uma versão substituída ou se não foi emitido pela Veridok.

## Contexto que restringe

- O app é um protótipo sem servidor: tudo vive em `DemoStore` (`src/store/demo-store.ts`), semeado por
  `src/data/seed.ts`, em memória. A auditoria (registro de acessos + custódia do caso) se perde ao recarregar,
  como o resto do painel. Isso continua assim.
- Hoje os hashes são fictícios (`fakeHash` em `src/lib/hash.ts`) e o "Baixar laudo" do cliente só mostra um aviso.
  Sem bytes reais, nenhuma verificação daria "autêntico".
- A taxonomia de áreas está em `src/features/landing/content.ts` (AreaKey, SpecialtyKey, PRACTICE_AREAS,
  SPECIALTIES).

## Objetivos

1. Todo caso tem uma especialidade; painéis do cliente e do admin mostram textos da área do caso.
2. O laudo tem o conteúdo dos modelos da Veridok (capa-resumo e seções por especialidade) e versões.
3. Um perito revisa um laudo emitido; cada entrada, saída e alteração fica na auditoria com autor e horário.
4. O PDF de cada versão é um arquivo real, baixável, cujo SHA-256 verdadeiro é registrado na emissão.
5. O cliente verifica um arquivo (laudo ou arquivo enviado) no navegador, sem enviar o arquivo a lugar nenhum.

## Não objetivos

- Servidor, persistência, assinatura ICP-Brasil real, envio de e-mail ao cliente.
- PDF com imagens, pranchas ou tabelas (o PDF segue a estrutura dos modelos, só com texto).
- Tabela de preços para as áreas novas (fora de documentos o valor é "sob orçamento", fixo no caso).
- Mudanças na landing além de mover a taxonomia para um módulo compartilhado.

## Antiobjetivos (falharia mesmo "funcionando")

- Uma revisão que sobrescreve a versão anterior, ou que muda o laudo sem justificativa registrada.
- Entrar na revisão sem deixar rastro (o registro precisa existir mesmo se o perito sair sem salvar).
- Verificação que diz "autêntico" para um arquivo que não bate byte a byte, ou que revela dados de laudo de outro
  cliente.
- O cliente continuar vendo "grafotécnico", "escritas" ou "Autêntica" num caso de outra área.

## Abordagens consideradas

1. **Arquivo real + SHA-256 síncrono em JS (escolhida).** Gerar o PDF do laudo a partir dos dados da versão, com
   bytes determinísticos, e calcular o SHA-256 com uma implementação pura em TypeScript (síncrona), para que o seed
   e o store registrem o hash verdadeiro no momento da emissão. A verificação do cliente usa o mesmo hash. Custa um
   pequeno gerador de PDF e um SHA-256 de ~60 linhas, sem dependências novas.
2. **Web Crypto assíncrono no store.** Mesmo resultado, mas o seed é síncrono e o store teria de lidar com hashes
   "pendentes" no primeiro render. Mais estados, mais bugs; descartada.
3. **Biblioteca de PDF (pdf-lib, jsPDF).** PDF mais bonito, mas dependência nova e pesada para um protótipo, e o
   hash precisaria ser determinístico apesar de metadados de data. Descartada.
4. **Simular a verificação pelo nome do arquivo.** Não prova nada e contradiz o propósito. Descartada.

O usuário deixou o "como" comigo; as escolhas abaixo marcadas **(decisão minha)** podem ser revistas.

## Desenho

### 1. Taxonomia compartilhada

- Novo `src/lib/areas.ts` com `AreaKey`, `SpecialtyKey`, a lista de áreas (rótulo, especialidades) e `areaOf()`.
  A landing passa a importar daí (sem mudar nada visível).
- `CaseRecord` ganha `specialty: SpecialtyKey`. O seed distribui os casos existentes entre as áreas e acrescenta
  casos novos para que cada área tenha pelo menos um caso entregue com laudo **(decisão minha)**.

### 2. Textos por área

- Serviço: `"Laudo pericial"` (sem "grafotécnico"); onde aparece o serviço, mostrar também a especialidade
  (ex.: "Laudo pericial · Perícia médica").
- `signatures` só vale para a área `documentos`. Fora dela: o detalhe do caso mostra a especialidade, e o valor é o
  `amount` fixo do caso, com o rótulo "sob orçamento" onde hoje aparece a tabela por escritas. A tabela de preços
  em Configurações passa a se chamar "Documentos (por escrita)".
- Tipos de arquivo: as chaves `questioned | standard | test | report | supplement` ficam; o rótulo depende da área:

| Área | questioned | standard | test |
|---|---|---|---|
| documentos | Peça questionada | Padrão de confronto | Peça de teste |
| calculos | Peças do processo | Cálculos de referência | Planilha auxiliar |
| medica | Prontuário e exames | Laudos anteriores | Exame complementar |
| digital | Evidência digital | Arquivo de referência | Cópia de trabalho |
| contabil | Demonstrações e livros | Documentos de suporte | Planilha auxiliar |
| ambiental | Relatórios de campo | Licenças e referências | Amostra complementar |

  `report` = "Laudo (PDF)", `supplement` = "Complemento" em todas.
- Conclusão: `ReportConclusion` passa a `"positive" | "negative" | "inconclusive"` (authentic→positive,
  notAuthentic→negative). Rótulos por área; tom: positive verde, negative vermelho, inconclusive cinza:

| Área | positive | negative |
|---|---|---|
| documentos | Autêntica | Não autêntica |
| calculos | Cálculo confirmado | Valor divergente apurado |
| medica | Nexo causal constatado | Nexo causal não constatado |
| digital | Evidência íntegra | Evidência adulterada |
| contabil | Escrituração confirmada | Divergência contábil apurada |
| ambiental | Dano constatado | Dano não constatado |

  `inconclusive` = "Inconclusivo" em todas.
- Os textos fixos dos painéis que citam grafotecnia (cabeçalho do cliente, notificações, comandos, dicas) passam a
  ser neutros. Uma busca por `grafot|escrita|assinatura` fora da landing não deve achar texto voltado ao usuário em
  casos de outras áreas.

### 2b. Peritos por área (decisão do usuário: sim)

- `TeamMember` ganha `areas: AreaKey[]`. Só faz sentido para quem tem `report.issue`; para os demais papéis fica
  vazio e não aparece.
- O seed dá áreas aos peritos existentes e acrescenta peritos para que toda área tenha ao menos um perito ativo
  (o médico e o de forense digital da landing entram também no admin). O dono atende documentos
  **(decisão minha)**.
- Designação (`assignExpert`): o diálogo lista só os peritos ativos que atendem a área do caso; o store recusa um
  perito fora da área ("Este perito não atende a área Perícia médica").
- Revisão: o store recusa quem não atende a área do caso, mesmo com `report.issue`.
- Equipe (`/admin/team` e a ficha do membro): mostra as áreas de cada perito; o dono pode marcá-las e desmarcá-las,
  com registro no registro de acessos ("Áreas do perito alteradas · antes → depois"). Um perito não pode ficar sem
  área nenhuma.
- Convite de membro com papel perito pede ao menos uma área.

### 3. Laudo com conteúdo e versões

**Fonte:** três modelos reais enviados pelo usuário (laudo grafotécnico, parecer técnico de documento digital,
relatório de planejamento previdenciário). Entra só a estrutura; nenhum dado desses documentos (nomes, processos,
partes) vai para o código ou o seed.

**A gramática comum dos modelos** (vale para todas as áreas):

- **Capa-resumo (página 1):**
  - Título do documento em duas linhas (ex.: "Laudo Pericial / Grafotécnico") e um subtítulo com o objeto, a
    cidade e a data.
  - Três blocos numerados:
    - **01 Conclusão** (no previdenciário, **01 Recomendação**): uma frase-título e um parágrafo curto. Pode ter
      uma escala de grau (documentos: Inconclusivo · Limitado · Moderado · Elevado) ou números-chave em pares
      rótulo/valor (previdenciário e cálculos: tempo de contribuição, valor estimado, valor apurado).
    - **02 Identificação:** processo e juízo (ou cliente), solicitante ou partes, perito ou responsável com
      registro profissional, material ou base examinada.
    - **03 Fundamentos principais** (no previdenciário, **03 Pontos principais**): três itens curtos e numerados,
      cada um remetendo a um item do corpo.
- **Corpo:** seções numeradas (01, 02, …) com subseções (4.1, 4.2).
- **Rodapé de toda página:** "Veridok · CNPJ … · endereço · telefone" e a paginação "01 / 15".

**Tipo de documento por serviço:**

- `report`: "Laudo Pericial".
- `challenge` e `counterExam`: "Parecer Técnico", feito como assistente técnico da parte.
- `questions`: "Quesitos Técnicos".
- Na especialidade `previdenciario` (planejamento), o documento é sempre "Relatório de Planejamento
  Previdenciário".
- A segunda linha do título é a especialidade (ex.: "Grafotécnico", "de Documento Digital", "Médico").

**Seções do corpo por especialidade** (lista fixa no código; o perito preenche o texto de cada uma):

| Especialidade | Seções | Origem |
|---|---|---|
| grafotecnica, documentoscopia, papiloscopia | Preâmbulo · Objeto · Quesitos · Material examinado · Metodologia · Exame · Confronto · Respostas aos quesitos · Limitações · Conclusão | modelo do laudo |
| digital | Preâmbulo · Objeto · Material examinado e cadeia de custódia · Metodologia · Exame · Achados · Respostas aos quesitos · Conclusão · Encerramento | modelo do parecer |
| previdenciario | Diagnóstico · Regras · Valor · Financeiro · Execução · Premissas | modelo do planejamento |
| pjecalc, civel, contabil | Preâmbulo · Objeto · Documentos e parâmetros · Metodologia · Memória de cálculo · Resultado · Respostas aos quesitos · Conclusão | derivado **(decisão minha)** |
| medica | Preâmbulo · Objeto · Quesitos · Histórico e documentos médicos · Exame pericial · Discussão · Respostas aos quesitos · Conclusão | derivado **(decisão minha)** |
| ambiental | Preâmbulo · Objeto · Quesitos · Vistoria e material · Metodologia · Análise · Respostas aos quesitos · Conclusão | derivado **(decisão minha)** |

Quando o serviço é `questions`, o corpo tem só: Objeto · Quesitos propostos · Justificativa técnica.

**Modelo de dados:**

```
ExpertReport { id, caseId, requester, expert, issuedAt, examinedFileIds, versions: ReportVersion[] }
ReportVersion {
  number, issuedAt, issuedBy, fileId,
  conclusion: ReportConclusion,            // tom e rótulo curto nas listas (positive | negative | inconclusive)
  content: ReportContent,
  justification?: string,                  // obrigatório a partir da versão 2
  changes?: { field: string, label: string, before: string, after: string }[]
}
ReportContent {
  headline: string,                        // frase-título do bloco 01
  summary: string,                         // parágrafo do bloco 01
  degree?: "inconclusive" | "limited" | "moderate" | "high",   // só documentos
  keyFigures?: { label: string, value: string }[],             // previdenciário e cálculos
  highlights: [string, string, string],    // bloco 03
  sections: { key: string, title: string, body: string }[]     // na ordem da tabela acima
}
```

- `field` nas alterações é um caminho estável: `conclusion`, `headline`, `summary`, `degree`,
  `keyFigures`, `highlights.0..2` ou `sections.<key>`. `label` é o nome legível usado na auditoria
  ("Seção 09 · Confronto").
- Versão vigente = a última. `conclusion`, `reportFileId` e afins viram leituras da versão vigente (helpers no
  store), para os pontos que já os usam.
- **Emitir laudo** (diálogo de `action-rail.tsx` vira um editor maior):
  - O perito preenche o bloco 01, os três fundamentos e as seções da especialidade.
  - O editor começa preenchido com um rascunho-modelo da especialidade, para a demonstração andar rápido.
  - A dica "Depois de entregue, o laudo não muda" vira "Uma revisão gera nova versão; a anterior fica guardada."
- **Revisão:** usa o mesmo editor.
- **Seed:** traz um conteúdo plausível e fictício por especialidade, com a linguagem dos modelos.

### 4. PDF real e hash verdadeiro

- `src/lib/sha256.ts`: SHA-256 síncrono, puro, sobre `Uint8Array`, devolvendo hex minúsculo. Testado contra
  vetores conhecidos e contra `crypto.subtle`.
- `src/lib/report-pdf.ts`: `buildReportPdf(input) → Uint8Array`, PDF 1.4 válido com fontes Helvetica (normal e
  negrito) e texto em WinAnsi (acentos do português).
  - Segue a gramática acima:
    - capa-resumo com título, subtítulo e os blocos 01/02/03 (na capa, 02 fica abaixo de 01, sem colunas);
    - corpo com as seções numeradas e quebra de linha e de página;
    - rodapé com a linha da Veridok e a paginação "NN / NN";
    - um filete azul (`#1553e8`) sob os títulos de seção.
  - Na versão 2+, a capa traz "Versão N · substitui a versão N-1 de <data> · justificativa: …".
  - Sem imagens e sem tabelas: tabelas dos modelos viram texto corrido nesta fase.
  - Bytes determinísticos: mesma entrada, mesmo arquivo (sem data de geração nos metadados).
- Cada versão tem seu `CaseFile` do tipo `report` (`laudo_<id>_v<n>.pdf`), com `sha256` = hash real dos bytes e
  `size` real. O seed gera os PDFs das versões semeadas na criação do banco.
- Baixar laudo (cliente e admin) baixa os bytes da versão pedida (vigente por padrão) e registra o download.
- Os dados da Veridok no rodapé (CNPJ, endereço, telefone) são os dos modelos e ficam numa constante só.

### 5. Revisão no admin

- Quem pode: um membro com `report.issue` **que atenda a área do caso** (ver "Peritos por área"), não só o perito
  que emitiu. A auditoria identifica quem foi.
- Página do laudo (`/admin/reports/[id]`): botão **Revisar laudo**. Ao clicar:
  1. `store.startReview(reportId)` registra no registro de acessos "Revisão de laudo iniciada · L-… · versão N"
     com autor, papel e horário, e na custódia do caso "Revisão iniciada por X".
  2. Abre o editor (o mesmo da emissão) preenchido com a versão vigente e o campo **Justificativa** (obrigatório,
     mínimo 15 caracteres).
  3. **Salvar nova versão** (`store.saveRevision`) exige ao menos um campo alterado e a justificativa. Cria a
     versão N+1 com `changes` (antes → depois de cada campo alterado), gera o PDF novo e seu hash, mantém o PDF
     anterior, escreve na custódia "Laudo L-… revisado — versão N+1 por X. Justificativa: …" e no registro de
     acessos uma linha por campo alterado ("Laudo revisado · Conclusão: Autêntica → Inconclusivo").
  4. **Cancelar**, fechar o editor ou sair da página sem salvar (`store.endReview`) registra "Revisão encerrada sem
     alterações".
- A página do laudo ganha o painel **Versões e revisões**: cada versão com número, data, autor, conclusão, hash do
  PDF, estado ("vigente" / "substituída em …"), justificativa e o antes/depois de cada campo alterado. Textos
  longos mostram o trecho alterado de forma legível (antes e depois lado a lado ou empilhados; a forma é do
  construtor).
- A lista de laudos mostra a versão vigente ("v2") quando houver revisão.
- O pacote de auditoria (manifesto JSON) passa a incluir todas as versões, com hash, justificativa e alterações.

### 6. Cliente

- Página do caso: o painel do laudo mostra a versão vigente; se houve revisão, um aviso "Laudo revisado em … —
  versão N vigente. A versão anterior continua registrada." com a lista de versões (data, hash, justificativa).
  Baixar laudo baixa a vigente; versões anteriores também podem ser baixadas.
- Novo painel **Verificar autenticidade** na página do caso (e um atalho no painel inicial): o cliente escolhe ou
  arrasta um arquivo; o SHA-256 é calculado no navegador; nada é enviado. Resultados:
  - **Laudo autêntico — versão vigente**: id, versão, data, perito.
  - **Laudo autêntico, mas substituído**: qual versão, substituída em …, qual a vigente.
  - **Arquivo íntegro**: corresponde a um arquivo deste caso, recebido em ….
  - **Emitido pela Veridok, mas não pertence aos seus casos**: sem nenhum outro dado.
  - **Não corresponde a nenhum laudo ou arquivo registrado**: o hash calculado é exibido para conferência.
- Arquivos de complemento enviados pelo cliente passam a registrar o hash real do arquivo escolhido, para que a
  verificação também funcione com eles na mesma sessão. Os arquivos semeados continuam com hash fictício (não há
  bytes para eles), e isso é aceitável.

## Decisões complementares (leitura do construtor)

Todas **(decisão minha)**:

- **Alcance da verificação.** A busca cobre todos os laudos (todas as versões) e todos os arquivos dos casos do
  próprio cliente. Na página do caso A, um arquivo do caso B do mesmo cliente dá "Arquivo íntegro — caso B,
  recebido em …" (ou o resultado de laudo correspondente, citando o caso B). O atalho do painel inicial abre a
  mesma verificação sem caso de contexto e com o mesmo alcance. Um laudo de outro cliente dá "Emitido pela
  Veridok, mas não pertence aos seus casos". Um arquivo enviado por outro cliente dá "Não corresponde", sem pista
  de que a Veridok o guarda.
- **Outros serviços.** Os quatro serviços existem em todas as áreas, e todo caso entregue tem um `ExpertReport`,
  como hoje (com versões, PDF e revisão). A contagem de escritas e o preço da tabela valem só quando a área é
  documentos e o caso tem `signatures`, ou seja, a regra atual restrita à área. Nos demais casos vale o `amount`
  fixo, "sob orçamento".
- **Aviso ao cliente.** A revisão entra na linha do tempo do cliente (texto da custódia filtrado para o cliente:
  "Laudo revisado — versão N vigente"). O cartão do caso no painel inicial e na lista ganha o selo "Laudo revisado".
  O `deliveredAt` não muda. Não há central de notificações nova.
- **PR.** Este branch abre o PR contra `feat/landing-multiarea` (empilhado sobre o PR #7). Depois do merge do #7, o
  PR é redirecionado para `master`.

## O que fica para o construtor

- Forma visual do editor de revisão (modal largo ou seção na página) e do antes/depois, seguindo os componentes de
  `src/components/ui` e o DESIGN.md.
- Textos semeados de fundamentação e quesitos por área.
- Quais casos do seed vão para cada área, desde que cada área tenha ao menos um laudo e exista ao menos um laudo
  semeado já revisado (versão 2) para demonstrar o histórico.

## Verificação

- Testes unitários: sha256 (vetores + igualdade com `crypto.subtle`), PDF determinístico, rótulos por área,
  `startReview / saveRevision / endReview` (registros, versões, permissões, justificativa obrigatória, sem
  alteração recusada), verificação (os cinco resultados).
- Testes de componente para o editor de revisão e o painel de verificação.
- `tsc`, `eslint`, `vitest`, `npm run build`, `npm run smoke`, e conferência no navegador: revisar um laudo como
  perito, baixar a versão nova como cliente e verificá-la (vigente), verificar a versão antiga (substituída) e um
  arquivo qualquer (não corresponde).
