# Brief de UX — o fluxo do caso, da triagem à entrega

Gerado por `/impeccable shape` em 06/12/2026. Estado: **decisões em aberto respondidas pelo dono em 06/12/2026**. Nada de código de produto foi escrito; a seção 8 traz o plano de UI e um wireframe.

Escopo pedido: as quatro superfícies (detalhe do caso, lista de casos, fila de pedidos, área do cliente), no nível **estrutura + ação principal de cada etapa**. As ações secundárias ficam para depois.

## 1. Tarefa e público

- **Atendimento / Admin** (perfis `support`, `owner`): fazem a triagem, cobram material e pagamento, designam o perito e mantêm os casos andando. Usam o painel o dia inteiro, alternando entre muitos casos.
- **Perito** (perfil `expert`): assume o caso no exame e na emissão do laudo. Trabalha em poucos casos por vez, com atenção longa em cada um.
- **Cliente** (advogado, escritório ou pessoa física): acompanha o próprio caso, envia complementos e recebe o laudo. Entra de vez em quando e quer saber, em segundos, em que pé está e se precisa fazer algo.
- **Modo:** Operate nas três superfícies do admin; Operate leve na área do cliente.
- **Divisão por etapa:** triagem e pagamento são do atendimento; exame e laudo são do perito. O caso muda de dono no ponto "Pago → Em exame".

## 2. Resultado e prova

- **Sucesso:** qualquer pessoa da equipe abre um caso e sabe em 3 segundos em que etapa ele está, de quem é a vez, há quanto tempo está parado e qual é a próxima ação.
- **Verdade própria da Veridok:** o caso é uma cadeia de custódia. Toda ação de etapa vira um evento no "Registro de custódia", com quem, quando e o quê. É isso que um gerenciador genérico de tarefas não tem.
- **Evidência real disponível:** nenhuma. Nomes, casos, valores e laudos continuam fictícios, com a faixa de protótipo visível (PRODUCT.md).

## 3. Direção escolhida

- **Autoridade visual:** o sistema existente ("A Bancada de Exame", DESIGN.md). Nenhum mundo visual novo; esta é uma extensão.
- **Tese de estrutura:** *uma ação por etapa*. Cada superfície responde "qual é a próxima coisa a fazer aqui?" com um único botão principal, e o resto vira informação ou ação secundária.
- **Momento focal:** o **trilho de ação** no detalhe do caso: um bloco fixo que mostra a etapa atual, de quem é a vez, há quanto tempo e o botão da próxima ação. Ele muda conforme a etapa e o perfil de quem está olhando.

## 4. Escopo por superfície

### A. Detalhe do caso → bancada de trabalho (F35, F22)
- **Topo:** ID, serviço, status e, à direita, o **trilho de ação**.
- **Ação principal por etapa** (só aparece para o perfil que pode executá-la):

  | Etapa | De quem é a vez | Ação principal |
  |---|---|---|
  | Triagem | Atendimento | **Aceitar e cobrar** (gera o pagamento) ou **Pedir complemento** |
  | Material insuficiente | Cliente | Nenhuma ação da equipe; mostra "aguardando o cliente há N dias" e **Lembrar cliente** |
  | Pago, aguardando exame | Atendimento | **Designar perito** |
  | Em exame | Perito | **Registrar exame e emitir laudo** |
  | Entregue | — | **Ver laudo**; o trilho vira um resumo da entrega |

- **Quem não pode agir** vê o mesmo trilho com o motivo em texto visível ("Ação do perito designado: Dra. …"), nunca um botão desabilitado com tooltip (F23).
- **Corpo:** a ordem atual (Andamento, Dados, Bancada de exame, Arquivos, Custódia), mas a Bancada de exame sobe para logo abaixo do trilho na etapa "Em exame".
- **Custódia:** toda ação do trilho grava um evento no registro de custódia do caso.

### B. Lista de casos → triagem (F14, F31)
- **Colunas:** ID, cliente, serviço, **etapa**, **de quem é a vez**, **na etapa há**, ação. CPF/CNPJ e IP saem da lista e ficam no detalhe.
- **Ordem padrão:** casos parados há mais tempo primeiro, dentro de "minha vez" primeiro.
- **Filtro rápido no topo:** "Minha vez" / "Todos". Para o perito, "Minha vez" = casos designados a ele em exame.
- **Celular (abaixo de ~56rem):** cada caso vira uma linha de lista com ID, cliente, pílula de etapa e "há N dias". Sem tabela rolando de lado.

### C. Fila de pedidos de alteração → um de cada vez (F8)
- **Layout:** lista à esquerda (tipo, cliente, há quanto tempo) e o pedido em foco à direita, com toda a evidência (antes → depois, motivo, anexo, aviso de laudos).
- **Ação principal:** **Aprovar e ir para o próximo**. Recusar continua em vermelho de contorno. Um único botão azul na tela.
- **Celular:** só a lista; tocar abre o pedido em tela cheia com "Próximo" no rodapé.

### D. Área do cliente → "em que pé está e o que eu faço"
- **Painel do cliente:** o caso mais recente no topo, com a etapa em linguagem do cliente e **uma frase de próxima ação**: "Nada a fazer: o perito está examinando" ou "Envie o complemento pedido até …".
- **Ação principal:** só quando é a vez do cliente (**Enviar complemento**, **Pagar**). Fora disso, nenhum botão azul.
- **Mantém:** registro de integridade de cada envio, pedidos de alteração, avisos de protótipo.

## 5. Estados e faixas realistas

- **Volume:** 0 a ~200 casos ativos; 0 a ~20 pedidos pendentes; 1 a ~30 arquivos por caso.
- **Estados:**
  - lista vazia, com orientação;
  - "minha vez" vazia ("Nada esperando por você");
  - caso sem perito;
  - caso parado há mais de N dias, com destaque;
  - ação bloqueada por perfil (motivo visível);
  - divergência de custódia no caso (alerta já existente no topo);
  - erro de ação (mensagem do store dentro do trilho).
- **Textos longos:** nomes de escritório com 60+ caracteres, CNPJ e números de processo não podem quebrar o trilho nem a linha da lista.

## 6. Interação e layout

- **Hierarquia:** trilho de ação > status > dados > histórico.
- **Feedback:** toda ação de etapa termina com toast que nomeia o caso e a nova etapa, e o trilho atualiza sem recarregar.
- **Confirmação:** só para ações que mexem em dinheiro ou encerram o caso (aceitar e cobrar, emitir laudo). As demais são diretas, com o evento de custódia como registro.
- **Teclado:** na fila de pedidos, setas mudam o pedido em foco e Enter abre a decisão.
- **Movimento:** nenhuma animação de entrada nova; a troca de etapa no trilho usa a transição de layout já existente.

## 7. Restrições e decisões em aberto

**Restrições**
- Next 16, CSS Modules, tokens de `src/styles/tokens.css`, componentes de `src/components/ui`.
- Dados continuam no store em memória; faixa de protótipo visível; pt-BR; `prefers-reduced-motion` respeitado.
- Permissões continuam as de `src/lib/permissions.ts` (`report.issue` para o perito, `finance.operate` para cobrar etc.).

**Decisões tomadas pelo dono (06/12/2026)**
1. **Ações de etapa no store:** sim, como ações simuladas. Novos métodos no store mudam a etapa e gravam um evento no registro de custódia; os dados continuam fictícios.
2. **Etapa "Revisão":** sai da linha do tempo do cliente, que passa a ter 6 etapas. O modelo de dados não muda.
3. **Caso parado:** destacar quando está na mesma etapa há **3 dias úteis** ou mais.
4. **Designar perito:** Admin **e** atendimento podem designar. Isso pede uma permissão de designação para o perfil `support` (ou o uso de `view.cases` + uma nova `case.assign`), a definir na implementação sem mudar os perfis existentes.

## 8. Plano de UI

Tudo dentro de "A Bancada de Exame" (DESIGN.md): fundo `--surface`, painéis brancos, um único botão azul por tela, Spectral para títulos e números, Plex Mono para IDs, prazos e hashes. Nenhuma superfície escura nova: o único momento escuro do detalhe do caso continua sendo a Bancada de exame (DocumentViewer). Wireframe visual: [2026-12-06-ui-fluxo-de-casos.html](2026-12-06-ui-fluxo-de-casos.html).

### 8.1 Inventário de componentes

| Peça | Situação | Onde | Observação |
|---|---|---|---|
| `ActionRail` | **novo** | `features/admin/components/action-rail.tsx` | Painel claro com etapa, vez, idade, ação principal, ação secundária e motivo de bloqueio. Lê o caso e o perfil; não tem estado próprio além do erro da última ação. |
| `StageAge` | **novo** | `components/shared/stage-age.tsx` + `businessDaysSince()` em `lib/format.ts` | Texto mono "há 4 dias úteis"; com 3+ dias úteis vira pílula âmbar "Parado · 4 d.u.". Usado no trilho, na lista e na fila. |
| `SegmentedFilter` | **novo** | `components/ui/segmented-filter.tsx` | Grupo de botões com `aria-pressed` e contagem: "Minha vez 4" / "Todos 23". Altura `--control-height-sm`. |
| `RequestQueue` | **novo** (refatora `change-requests-view`) | `features/admin/components/request-queue.tsx` | Mestre-detalhe; reaproveita `AttachmentPreview`, `DeliveredReportsNote` e o `ConfirmDialog` com `acknowledge`. |
| `NextActionCard` | **novo** | `features/client/components/next-action-card.tsx` | O caso que pede algo do cliente (ou o mais recente) com a frase de próxima ação. |
| `Panel`, `StatusPill`, `Button`, `Avatar`, `Select`, `Alert`, `DataTable`, `EmptyState`, `Timeline`, `ConfirmDialog`, `CaseTrack` | reuso | `components/ui`, `features/client/components` | Sem variações novas. `CaseTrack` passa a ler 6 etapas. |

### 8.2 Detalhe do caso (admin)

**Layout em telas largas (≥ 62.5rem):** duas colunas, `minmax(0, 1fr) 20rem`, gap `1.5rem`.
- Coluna principal: Andamento → Dados do caso → Bancada de exame → Arquivos → Registro de custódia (na etapa "Em exame", a Bancada sobe para o primeiro lugar).
- Coluna direita: `ActionRail` **fixo** (`position: sticky; top: calc(topbar + 1rem)`), para a ação ficar à mão enquanto se lê o caso.
- O alerta vermelho de divergência continua acima das duas colunas, ocupando a largura toda.
- O cabeçalho perde os botões ("Ver laudo" vai para o trilho); fica só a pílula de status.

**Abaixo de 62.5rem:** uma coluna; o trilho vem logo depois do cabeçalho, não fixo. **Abaixo de 40rem:** o botão principal ocupa a largura toda.

**Anatomia do trilho (de cima para baixo):**
1. Rótulo mono "PRÓXIMA AÇÃO" + "Etapa 3 de 6" à direita (graphite).
2. Nome da etapa em Spectral, `--title-panel`: "Pago, aguardando perito".
3. Linha "Vez de" com `Avatar sm` + nome ou equipe ("Atendimento", "Cliente", "Dra. Helena Prado").
4. `StageAge`: "Nesta etapa há 4 dias úteis" ou a pílula âmbar "Parado · 4 d.u.".
5. Área de ação (separada por linha `--line-soft`):
   - **Triagem:** primário "Aceitar e cobrar R$ 1.800" + outline "Pedir complemento".
   - **Insuficiente:** outline "Lembrar cliente" (sem azul: a vez é do cliente) + "Último lembrete: nunca" / "ontem".
   - **Pago:** `Select` de peritos (rótulo visível "Perito") + primário "Designar perito".
   - **Em exame:** primário "Registrar exame e emitir laudo" (só para o perito designado).
   - **Entregue:** o trilho vira resumo — "Laudo L-0142 · entregue em 02/12 · hash a3f9…" + outline "Ver laudo".
6. **Bloqueado por perfil:** no lugar dos botões, um parágrafo graphite com ícone `Lock` (lucide, 16px): "Esta etapa é do perito designado: Dra. Helena Prado." Nada de botão desabilitado.
7. **Erro:** texto `--red-ink` com `role="alert"` logo abaixo dos botões, com a mensagem do store.
8. Rodapé pequeno: "Cada ação entra no registro de custódia" com âncora para `#custodia`.

**Confirmações:** "Aceitar e cobrar" abre o `ConfirmDialog` no mesmo formato do pagamento no financeiro (valor em Spectral grande, cliente, serviço, urgência). "Emitir laudo" usa `acknowledge`: "Conferi o exame e o laudo pode ser entregue ao cliente." As demais ações são diretas, com toast: "Caso C-1042 agora em exame com Dra. Helena Prado."

**Transição:** a troca de etapa só troca o conteúdo do trilho; a altura anima com a transição de layout existente e nada entra deslizando. Com `prefers-reduced-motion`, a troca é instantânea.

### 8.3 Lista de casos

- **Topo do painel "Casos":** `SegmentedFilter` (Minha vez / Todos) à esquerda; busca e filtro de serviço à direita, na mesma `FilterBar`. O `Select` de status sai, porque a coluna Etapa e o funil já cobrem isso.
- **Funil "Casos por etapa":** continua acima. Cada segmento vira um botão que filtra a tabela pela etapa (`aria-pressed`), com um "Limpar" quando há filtro ativo.
- **Colunas (≥ 56rem):** Caso (mono) · Solicitante (nome em cima, serviço em graphite embaixo) · Etapa (pílula) · Vez de · Na etapa há (`StageAge`, alinhado à direita) · "Abrir".
- **Ordem:** parados primeiro, depois a maior idade na etapa. O subtítulo diz isso: "Parados primeiro; depois, há mais tempo na etapa."
- **Celular (< 56rem):** a tabela vira uma lista de linhas inteiras clicáveis em três linhas: `C-1042` + idade à direita / nome do cliente / pílula da etapa + "vez de Atendimento".
- **Vazio em "Minha vez":** `EmptyState` curto, "Nada esperando por você.", com o botão outline "Ver todos os casos".
- Casos parados **não** ganham faixa lateral nem fundo colorido na linha: o destaque é só a pílula âmbar.

### 8.4 Fila de pedidos de alteração

- **≥ 62.5rem:** um único `Panel` dividido em `22rem | 1fr`, com divisória `--fiber`.
  - **Lista:** botões de linha inteira com o tipo (mono, caixa alta), o cliente e a idade à direita. O item ativo tem fundo `--blue-light`, texto `--ink` e `aria-current="true"`. ↑/↓ mudam o foco e Enter abre a decisão.
  - **Detalhe:** cabeçalho com tipo, cliente e "pedido há 2 dias"; "Antes → Depois" em duas colunas (antes em graphite, depois em ink, ambos mono quando o campo é documento); o motivo em bloco citado; `AttachmentPreview`; `DeliveredReportsNote`.
  - **Barra de decisão** no pé do detalhe, fixa dentro do painel: "2 de 5" à esquerda, depois "Recusar" (outline vermelho) e "Aprovar e ir para o próximo" (primário).
- **Fila zerada:** o detalhe mostra o `EmptyState` com ilustração: "Nenhum pedido esperando decisão."
- **< 62.5rem:** só a lista. Tocar abre o detalhe no lugar dela, com "← Pedidos" no topo e a barra de decisão fixa no rodapé da tela (`position: sticky; bottom: 0`, fundo `--paper`, sombra `--shadow-raised`).

### 8.5 Área do cliente

- **`NextActionCard` substitui a fileira de três `StatCard`.** Escolha do caso: o primeiro que pede algo do cliente; se nenhum pede, o mais recente.
  - Linha 1: `C-1042 · Grafotécnico` (mono) + pílula da etapa.
  - Frase grande em Spectral (`--title-page`): "O perito está examinando seus documentos." / "Precisamos de mais material para continuar."
  - `CaseTrack` compacto com **6 etapas** (Cadastro, Formulário, Envio, Triagem, Exame, Entrega).
  - Linha de próxima ação: "Nada a fazer agora. Avisamos quando o laudo sair." ou "Envie o complemento pedido até 12/12." + **primário** "Enviar complemento".
- **Os números saem dos cards** e viram uma linha discreta de links abaixo: "3 casos em andamento · 1 laudo disponível".
- **Bloco "Enviar um novo caso"** (navy, já existente): mantém. O botão continua `light` sobre o navy, e o único azul da tela é o do `NextActionCard` quando é a vez do cliente.
- "Seus arquivos" (custódia) e "Casos recentes" continuam como estão.

### 8.6 Textos de etapa

| Status interno | Equipe vê | Cliente vê | Vez de |
|---|---|---|---|
| `triage` | Triagem | Em análise inicial | Atendimento |
| `insufficient` | Material insuficiente | Precisamos de mais material | Cliente |
| `paid` | Pago, aguardando perito | Pagamento confirmado | Atendimento |
| `examination` | Em exame | Em exame pelo perito | Perito designado |
| `delivered` | Entregue | Laudo disponível | — |

### 8.7 Acessibilidade e responsividade

- O trilho é um `<aside aria-labelledby>` com o título "Próxima ação", e cada ação é um `<button>` de verdade.
- A idade de "parado" nunca depende só da cor: o texto diz "Parado".
- A lista da fila de pedidos usa botões com `aria-current`, e não `listbox`, para não exigir o modo de formulário do leitor de tela.
- Alvos de toque ≥ 44px (`--control-height`) no celular.
- Pontos de quebra: 40rem, 56.25rem e 62.5rem, os mesmos do DESIGN.md.

## 9. Direção B (alternativa): o caso como peça de evidência

Wireframe: [2026-12-06-ui-fluxo-de-casos-b.html](2026-12-06-ui-fluxo-de-casos-b.html). Usa os mesmos tokens, as três fontes e a regra de um azul por tela; muda a composição, que passa a vir do ofício da perícia em vez do padrão de painel administrativo.

**Escolha do dono (06/12/2026): mistura, já construída.**
- **Direção A:** detalhe do caso (trilho de ação) e lista de casos.
- **Direção B:** pedidos (triagem rápida) e área do cliente (carta do caso).
- **Barra lateral:** vira um trilho de ícones por padrão, com o botão "Expandir menu" (a preferência fica salva), animações de hover e o escudo do logo redesenhado a partir da marca.
- **Pagamento pelo cliente:** fica como texto, porque a área do cliente não tem fluxo de pagamento.

- **Dossiê (detalhe do caso):**
  - O cabeçalho vira uma etiqueta de evidência, com canhoto picotado e o ID grande em Spectral leve.
  - Um carimbo inclinado mostra a etapa.
  - A linha do tempo é o traço de caneta do CaseTrack, e a próxima ação aparece num balão preso ao ponto atual, com uma barra de idade que marca o limite de 3 dias úteis.
  - O registro de custódia vira uma cadeia de elos de hash, com o próximo elo vazio.
- **Mesa de triagem (lista de casos):**
  - O título é a contagem: "4 esperam *você*."
  - As colunas são por "de quem é a vez", e a do seu perfil fica elevada.
  - A idade aparece como um traço de tinta que esquenta para âmbar.
  - A tabela da direção A continua como vista "Lista" e é a padrão no celular.
- **Triagem rápida (pedidos):**
  - Os pedidos vêm em baralho, com uma barra de progresso da sessão.
  - Antes → depois com só os caracteres alterados destacados.
  - O anexo abre num quadro escuro com lupa.
  - Atalhos J/K/A/R, e o `acknowledge` dos pedidos de identidade continua.
- **Carta do caso (cliente):**
  - A situação aparece numa frase de 52px, assinada pela equipe.
  - Um selo circular de integridade mostra "12/12 idênticos ao envio".
  - O traço de caneta atravessa a tela.
  - O bloco da próxima ação é o único com azul e some quando não é a vez do cliente.
- **Custo extra em relação à A:**
  - Médio no detalhe, na lista e nos pedidos (SVG da linha no admin, posição do balão, vista de quadro, diff por caractere, lupa e teclado).
  - Baixo no cliente.
- **Mistura possível:** B no cliente e nos pedidos, e A na lista de casos.

## Fora do escopo (anti-objetivos)

- Backend, autenticação ou pagamento reais.
- Redesenho visual: nada de mundo novo, cores novas ou tela escura nova (Earned Dark Rule).
- Ações secundárias completas (reatribuir, cancelar caso, reembolso, reabrir laudo).
- Painéis de métricas novos.
