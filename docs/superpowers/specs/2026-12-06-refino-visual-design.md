# Refino visual Veridok — parecer sobre as referências e direção

**Data:** 2026-12-06 · **Base:** branch `redesign/fluxo-de-casos` (commit 8161751)
**Contexto obrigatório:** `PRODUCT.md`, `DESIGN.md` (as regras de marca e as proibições continuam valendo, salvo onde este documento diz o contrário).

## 1. Diagnóstico do estado atual (visto no navegador, 1440×900, claro e escuro)

O site não é fraco de engenharia (tokens, movimento, acessibilidade e testes estão bem resolvidos). O que passa a impressão de "simplório" é de **composição e voz visual**:

1. **Painéis com cara de documento, não de produto.** Títulos grandes em Spectral (serifada leve) em todo cabeçalho de página, painel e número; cartões brancos iguais com borda de 1px sobre cinza; uma barra lateral marinho pesada colada na borda. Lê-se como "site editorial", não como software de precisão.
2. **Visão geral do admin é só uma lista.** Não há nenhum resumo numérico antes da fila de decisões; a página parece vazia na primeira dobra.
3. **A landing quase não mostra o produto.** A prova principal da Veridok (acompanhamento transparente + custódia com hash) só aparece na 6ª seção, pequena. O herói é uma foto de lupa com **aro dourado** — contradiz a regra "No-Gold" do próprio DESIGN.md.
4. **Ritmo quebrado.** Alternância escuro/claro com áreas vazias: "Como funciona" ocupa uma tela marinho com quatro passos na metade esquerda e a metade direita vazia.
5. **Foto de banco na seção "Solicitar".** Homens de terno em reunião — a estética jurídica previsível que o PRODUCT.md proíbe.
6. **Cabeçalho da landing** é uma barra cheia convencional; as referências usam cabeçalho flutuante e mais leve.
7. Pendências da auditoria de 2026-12-06 (`.impeccable/audit/…`): contraste do texto verde, texto apagado na barra lateral, faixa lateral no Alert, grades de fundo, pulso infinito no herói.

## 2. Parecer sobre as referências

| Referência | O que vale levar | O que não levar |
|---|---|---|
| **Behance — "SaaS Landing Page & Client Portal" (AIHI)** | O produto como herói: a interface real do portal aparece já na primeira dobra. Contenção monocromática com um único acento. Navegação do portal em **abas-pílula**. Linha de **KPIs** com ícone em cápsula no topo do painel. Tipografia sans geométrica, pesos médios, tracking apertado. | Apresentação em tablet sobre fundo preto (é peça de portfólio, não de site). Objeto 3D cromado genérico de "IA". Letreiros fantasmas gigantes. |
| **Dribbble — HR & Payroll Dashboard** | **Canvas + painéis flutuantes**: a barra lateral e o conteúdo são superfícies brancas arredondadas, recuadas sobre um fundo cinza-azulado. Item ativo como pílula preenchida. Tabelas arejadas: linha alta, avatar + texto em duas linhas, status em pílula, hover que destaca a linha. | O verde neon, o foguete "Upgrade Pro", texto cinza minúsculo de baixo contraste. É um template genérico — vale o esqueleto, não a pele. |
| **SaaSPO — páginas de clientes** | Os padrões recorrentes (parede de logos, cartões de caso com métrica, depoimento em destaque) mostram que a prova social organiza a página. | **A Veridok não pode usá-los agora**: o PRODUCT.md proíbe inventar clientes, depoimentos ou números. Traduzimos a ideia em prova **de método** (o produto e o processo à vista) e em uma seção **"Para quem"** por perfil de público, sem logos nem citações. Quando houver clientes reais, esta é a referência para uma página de casos. |

## 3. Direção: "Bancada de Exame, versão produto"

A identidade de marca não muda (azul de investigação, marinho, papel; Spectral + IBM Plex; escudo com check; mote "a precisão deixa vestígios"). Muda a **gramática**:

- **D1 — Duas vozes de título.** A Spectral fica para os **momentos**: landing, telas de login, a carta do caso e o recibo do cliente, laudos. Nos painéis, títulos de página, de painel e números passam a usar **IBM Plex Sans 600, tracking −0,02em**, via um único token `--font-title`. *(Reversível em uma linha: `--font-title: var(--font-serif)`.)* Isto substitui a "Three Voices Rule" do DESIGN.md pela "Moments Rule".
- **D2 — Canvas + painéis flutuantes.** Os painéis (admin e cliente) ganham um fundo `--canvas`; a barra lateral vira uma superfície recuada (12px de margem, raio de painel) — clara no tema claro, marinho no escuro; item ativo em pílula `--blue-light`/`--blue-ink`.
- **D3 — Faixa de status na visão geral do admin.** Quatro contagens que alimentam decisões (divergências de integridade, pagamentos em atraso, casos parados, pedidos de alteração pendentes), cada uma com link para a sua página e visível só para quem tem a permissão correspondente. Uma contagem zero não aparece. Contagens, não tendências — as tendências continuam em Financeiro, Casos e Acessos.
- **D4 — Landing que mostra o produto.** Herói com uma composição de interface real (trilha do caso + arquivo com hash íntegro) sobre uma prancha fotográfica de traço, sem lupa dourada. Cabeçalho flutuante em pílula. Nova seção "Para quem". "Como funciona" com um palco fixo à direita que acompanha o passo ativo. "Solicitar" sem foto de banco: no lugar, "o que acontece depois de enviar".
- **D5 — Ritmo de fundo.** Escuro só no herói, no laboratório de exame (luz rasante) e no rodapé. O resto em papel/superfície. Sem grades de fundo, sem pulso infinito.

## 4. Imagens a gerar (o usuário gera e devolve)

**Imagem 1 — prancha do herói** · arquivo `public/images/landing/hero-plate.webp` · 21:9, 2520×1080, fundo escuro.

> Ultra-macro photograph of a single fictional handwritten signature stroke in deep blue ink (#1553e8) crossing cream cotton paper, lit by low raking light from the right so the paper fibers and the pressure groove of the stroke cast fine shadows. The paper fades into deep navy darkness (#0b1130) toward the left two thirds of the frame, leaving that area almost black and empty for interface overlays. Cool color temperature, no warm tones, no gold, no brass, no magnifying glass, no tools, no hands, no readable text or letters, no logos. Shallow depth of field, crisp focus on the ink edge, subtle film grain, editorial scientific look. Aspect ratio 21:9.

Até a imagem chegar, o herói usa só o campo marinho (a composição de interface funciona sozinha).

## 5. Fora de escopo

- Regras de negócio, permissões, `src/types/domain.ts` e o store não mudam.
- Página de clientes/casos de sucesso (sem prova real ainda).
- Nova família tipográfica ou nova paleta.
