# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Advogados e escritórios de advocacia** que precisam de apoio técnico sobre assinaturas e documentos em processos: laudo, quesitos ou impugnação de um laudo adverso.
- **Pessoas físicas** que contratam um serviço avulso para esclarecer uma questão sobre uma assinatura ou um documento.
- **Equipe interna** (perfis `owner`, `expert`, `support`, `finance`), que usa o painel admin o dia inteiro para conduzir casos, laudos, pedidos, finanças e integridade de arquivos.

## Product Purpose

A Veridok faz perícia grafotécnica e documentoscopia. Ela dá apoio técnico para quem precisa esclarecer questões sobre assinaturas e documentos. São três frentes:

- **Landing (`/`):** entrada institucional. Apresenta a empresa, explica os serviços, demonstra o método e leva o visitante a solicitar uma análise ou a acompanhar um caso.
- **Área do cliente (`/client/*`):** acompanhar casos, consultar arquivos e laudos, ver as etapas, enviar complementos e pedir alterações cadastrais.
- **Painel admin (`/admin/*`):** casos, usuários, pedidos de alteração, financeiro, laudos, integridade de arquivos, registro de acessos, exportação de auditoria e equipe.

A Veridok não é escritório de advocacia, não oferece representação judicial e não é um software genérico de gestão jurídica.

## Positioning

A Veridok junta três coisas:

1. **Acompanhamento transparente:** o cliente vê cada etapa do caso online, sem esperar por um PDF no fim.
2. **Integridade e custódia dos arquivos:** cada arquivo recebido tem registro, hash e cadeia de custódia.
3. **Rigor técnico da perícia:** o método é demonstrado, não só afirmado.

## Operating Context

- O fluxo do cliente é: solicitar a análise, enviar os documentos e complementos, acompanhar as etapas e receber o laudo.
- A equipe interna passa o dia no painel admin, por isso o uso diário prolongado não pode cansar.
- Os serviços atuais são quatro: laudo pericial grafotécnico, elaboração de quesitos, impugnação técnica de laudo e impugnação com contraexame. A estrutura deve aceitar novos serviços e tipos de arquivo depois, sem redesenho. Perícia digital ainda não é um serviço.

## Capabilities and Constraints

- Este repositório é o frontend: Next 16.4.6 (App Router), React 19.3, TypeScript, CSS Modules e `src/styles/tokens.css`, sem Tailwind. A API (`veridok-backend`: .NET, PostgreSQL, Stripe) fica em outro repositório.
- A **área do cliente** usa a API: login, cadastro, casos, arquivos e pedidos são reais. O **painel admin** ainda é demonstração, com dados fictícios em um store em memória (`src/data/seed.ts`).
- Todo texto é em português do Brasil.
- Os avisos de "protótipo / dados fictícios" ficam visíveis enquanto os dados forem fictícios.
- As regras de negócio, as permissões por perfil e o modelo de dados (`src/types/domain.ts`) não mudam por causa de trabalho visual.

## Brand Commitments

- O nome se escreve **Veridok**, nunca em caixa alta. Na marca, "Veri" vem em azul e "dok" em tinta/marinho.
- O símbolo é um escudo azul e marinho com um check (o SVG está nas referências em `docs/reference/`).
- As cores, as fontes (Spectral, IBM Plex Sans, IBM Plex Mono) e o mote "a precisão deixa vestígios" vêm da identidade definida em `docs/prompt-landing-page-veridok.md`.
- A comunicação evita a estética jurídica previsível: martelos, balanças, colunas, apertos de mão, dourado e bibliotecas.

## Evidence on Hand

- **Ainda não há prova real:** nome do perito, registro profissional, clientes, casos, depoimentos, preços e números são todos fictícios. Nenhum trabalho futuro pode apresentá-los como informação verificada, nem inventar depoimentos, credenciais, clientes ou estatísticas.
- **Imagens disponíveis:** as fotografias da landing estão em `public/images/landing/` (hero, close, exames, bancada do método, serviços, macro de traço). Os prompts que as geraram estão em `docs/image-prompts.md`.
- **Protótipos originais:** `docs/reference/veridok-cliente.html` e `docs/reference/veridok-admin.html`.

## Product Principles

1. **Mostrar o método, não prometer.** A confiança vem de demonstrar o processo, as etapas e os registros, nunca de afirmações sem prova.
2. **Transparência em cada etapa.** O cliente sempre sabe em que ponto o caso está e o que acontece em seguida.
3. **Integridade visível.** Arquivos, hashes e custódia aparecem como parte do produto, não como detalhe escondido.
4. **Um produto só.** A landing, a área do cliente e o painel admin passam o mesmo nível de cuidado. Quem chega pela landing não pode sentir queda de qualidade ao entrar no painel.
5. **Sóbrio para quem trabalha o dia todo.** No painel, a clareza e o conforto no uso prolongado vêm antes da expressão.

## Accessibility & Inclusion

- O comportamento atual fica preservado: skip link, foco visível, rótulos nos campos e Esc para fechar menus e modais.
- Com `prefers-reduced-motion`, tudo fica em repouso e nenhum conteúdo some.
