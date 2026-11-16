# Veridok — landing page editorial de perícia para a advocacia

Você é um diretor de arte digital e desenvolvedor front-end sênior, especializado em experiências institucionais de alto padrão. Crie uma landing page memorável para a **Veridok**, em um único arquivo **`veridok.html`**, com HTML, CSS e JavaScript puros, sem framework, bundler ou etapa de build.

A referência conceitual é uma landing page editorial como a Baseline Tennis Club: composição ousada, hero imersivo, tipografia monumental, alternância entre superfícies claras e escuras, revelações por máscara, profundidade e movimento refinado. **Reinterprete essa qualidade para a Veridok.** A identidade, as imagens, a narrativa e todas as interações devem pertencer ao universo da perícia documental e da advocacia brasileira.

Entregue o HTML completo e funcional. Não entregue apenas uma descrição, wireframe ou fragmentos de código.

## 1. Contexto real e papel da página

O projeto existente está em:

`C:\Users\alyso\source\repos\alysonsz\veridok-frontend`

Ele contém dois protótipos:

- `veridok-cliente.html`: área do cliente para acompanhar casos, consultar arquivos e laudos, visualizar etapas, enviar complementos e solicitar alterações cadastrais.
- `veridok-admin.html`: painel interno para casos, usuários, pedidos, financeiro, laudos, integridade de arquivos, registros de custódia e equipe.

A nova landing page é a **entrada institucional anterior a essas áreas**. Ela apresenta a empresa, explica os serviços, demonstra o método e conduz à solicitação de análise ou ao acompanhamento de um caso.

**Posicionamento:** Veridok — perícia grafotécnica e documentoscopia. Apoio técnico para advogados, escritórios e pessoas que precisam esclarecer questões sobre assinaturas e documentos. Não apresente a marca como um escritório de advocacia que oferece representação judicial, nem como um software genérico de gestão jurídica.

Os quatro serviços presentes no projeto são:

1. Laudo pericial grafotécnico.
2. Elaboração de quesitos.
3. Impugnação técnica de laudo.
4. Impugnação com contraexame.

Os arquivos atuais têm avisos explícitos de protótipo e dados fictícios. Não transforme nomes de pessoas, registros profissionais, casos, contatos, datas, preços ou números desses mocks em informações institucionais verificadas.

Se os arquivos estiverem disponíveis no ambiente de execução, leia-os antes de implementar. Preserve os dois HTMLs existentes; crie apenas a página institucional solicitada.

## 2. Direção criativa: “a precisão deixa vestígios”

A experiência deve transmitir **rigor técnico, clareza, discrição e atenção ao detalhe**. Combine a elegância de uma publicação jurídica com a precisão visual de uma bancada de análise documental.

Use como linguagem visual:

- Papel claro com textura extremamente sutil, linhas finas, margens editoriais e números de seção.
- Ampliações de traços manuscritos, sobreposição de assinaturas e pequenas marcações de exame.
- Azul elétrico como sinal de ação e ponto de investigação.
- Marinho profundo em grandes campos de contraste.
- Títulos em serifada expressiva, interface em sans-serif e metadados em monoespaçada.
- Composições assimétricas, espaços generosos e detalhes que recompensem a observação.

Evite a estética jurídica previsível: martelos, balanças, colunas gregas, apertos de mão, dourado, fotografias genéricas de executivos e bibliotecas de livros. Evite também o aspecto de dashboard SaaS com uma sequência de cartões iguais, gradientes roxos, efeitos neon e glassmorphism em todos os blocos.

O protagonista visual é o **documento sob análise**. A página precisa ter personalidade mesmo sem fotografia externa.

## 3. Identidade visual obrigatória

Preserve a base visual dos HTMLs existentes:

```css
:root {
  --tinta: #0B1130;
  --marinho: #16224F;
  --azul: #1553E8;
  --azul-claro: #E8EFFD;
  --papel: #FFFFFF;
  --fundo: #F4F6FB;
  --fibra: #E1E6F0;
  --grafite: #5A6478;
  --verde: #1E8E5A;
  --verde-fundo: #E7F5EE;
  --radius-panel: 1.5rem;
  --radius-card: 0.75rem;
  --radius-button: 0.375rem;
}
```

Fontes do Google Fonts, com `display=swap`:

- **Spectral**, pesos 400 e 600: marca e grandes títulos editoriais.
- **IBM Plex Sans**, pesos 400, 500, 600 e 700: corpo, navegação, botões e formulários.
- **IBM Plex Mono**, pesos 400 e 500: índices, legendas técnicas, identificadores e anotações.

Use `Spectral, Georgia, serif`, `IBM Plex Sans, system-ui, sans-serif` e `IBM Plex Mono, monospace` como fallbacks.

Mantenha a grafia **Veridok**, sem transformar o logotipo em uma palavra inteiramente maiúscula. Na marca sobre fundo claro, “Veri” em azul e “dok” em marinho. Sobre fundo escuro, adapte o contraste.

Reutilize o símbolo existente em SVG inline:

```html
<svg width="26" height="30" viewBox="0 0 26 30" aria-hidden="true">
  <path d="M13 1 25 5v11c0 7-5 11.5-12 13C6 27.5 1 23 1 16V5z" fill="#1553E8"/>
  <path d="M13 1 25 5v11c0 7-5 11.5-12 13z" fill="#16224F"/>
  <path d="M7 15.5l4.5 4.5L22 6.5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

## 4. Estrutura e ritmo visual

Ordem da página:

**Cabeçalho + hero → Manifesto visual → Serviços → Exame interativo → Método → Área do cliente → FAQ → Solicitação → Rodapé.**

Não dê o mesmo peso visual a todas as seções. Alterne uma abertura dramática, um manifesto com respiro, uma lista editorial, uma demonstração visual ampla e blocos mais objetivos de conversão.

### 4.1 Cabeçalho

Posicionado sobre o hero, com marca à esquerda, navegação no centro e ações à direita.

Links: **Serviços**, **Como funciona**, **Dúvidas**.

Ações:

- **Área do cliente** → `veridok-cliente.html#painel`.
- **Solicitar análise** → `#solicitar`.

No mobile, mantenha a marca e um botão de menu de duas linhas. O menu abre um overlay marinho com os mesmos destinos e tipografia generosa. Use `aria-expanded`, `aria-controls`, fechamento por Escape, contenção de foco e devolução do foco ao botão ao fechar.

Ao rolar, o cabeçalho pode se tornar compacto e opaco. Preserve contraste e não cubra o conteúdo das âncoras.

### 4.2 Hero — impacto e compreensão imediata

Um painel marinho imersivo, com bordas de até `1.5rem`, dentro de uma moldura externa de `0.5rem` no mobile e `0.75rem` no desktop. Altura mínima aproximada de `min(52rem, 100svh)`, com crescimento livre se o conteúdo exigir.

Desktop: grade assimétrica. Texto ocupa aproximadamente 55%; a composição documental ocupa o restante, podendo avançar visualmente para o centro sem prejudicar a leitura.

**Eyebrow:** “PERÍCIA GRAFOTÉCNICA E DOCUMENTOSCOPIA”.

**H1, com quebras editoriais:**

> A verdade está
> nos detalhes.

“detalhes.” pode ter tratamento em itálico Spectral. Fonte fluida entre aproximadamente `3.25rem` e `7.5rem`, entrelinha de `0.98–1.05`, sem cortar acentos ou descendentes.

**Texto:**

“Análise técnica de assinaturas e documentos para dar clareza às questões que importam no seu caso.”

**CTA principal:** “Solicitar análise” → `#solicitar`.

**CTA secundário:** “Conhecer os serviços” → `#servicos`.

**Linha de apoio:** “Apoio técnico para advogados e escritórios.”

**Composição visual exclusiva:** crie uma folha off-white com traços manuscritos fictícios em SVG, uma segunda camada translúcida de comparação, um recorte ampliado e três marcadores finos em azul. Um círculo de ampliação deve revelar a textura visual de um traço, sem sugerir um resultado pericial real.

Legendas pequenas: “TRAÇO”, “RITMO”, “CONTINUIDADE”. Rótulo permanente e legível: “Ilustração de exame documental”.

A folha pode ter inclinação de aproximadamente `-5deg`, com a ampliação em `4deg`, sombras suaves e profundidade controlada. Um movimento inicial de inspeção pode durar até 1.5 segundo e ocorrer uma única vez. Não use scanner infinito.

Na base do hero, uma linha editorial discreta: “Observe o documento. Entenda o contexto. Conheça o método.” Acrescente um indicador de rolagem acessível, sem competir com os CTAs.

### 4.3 Manifesto — autoridade pelo método

Fundo branco, muito respiro. Pequeno índice monoespaçado “01 / O OLHAR TÉCNICO”.

**Título:** “Onde um olhar vê uma assinatura, a perícia investiga os detalhes.”

**Texto:** “A análise documental exige comparação, contexto e fundamentação. A Veridok apresenta uma abordagem técnica para examinar o material e comunicar suas conclusões com clareza.”

Use ao fundo duas linhas de palavras monumentais em baixo contraste: **TRAÇO / CONTEXTO / MÉTODO / CLAREZA**. Elas são decorativas, não podem prejudicar o texto principal e devem ser `aria-hidden`.

Ao centro ou à direita, um recorte de documento em papel com anotação azul. Não use retratos de profissionais fictícios, carrossel de equipe, selos inventados ou contadores de clientes.

### 4.4 Serviços — lista editorial numerada

Seção `id="servicos"`, superfície `--fundo`.

**Eyebrow:** “APOIO À ATUAÇÃO JURÍDICA”.

**Título:** “Precisão técnica em diferentes momentos do caso.”

Quatro linhas amplas separadas por hairlines. Cada linha tem número monoespaçado, nome, descrição e seta diagonal. No desktop, descrições se alinham em uma coluna própria; no mobile, ficam abaixo do nome.

1. **Laudo pericial grafotécnico** — “Exame comparativo de escritas e assinaturas, com apresentação dos elementos técnicos observados.”
2. **Elaboração de quesitos** — “Formulação de perguntas técnicas para orientar o esclarecimento dos pontos relevantes da perícia.”
3. **Impugnação técnica de laudo** — “Análise crítica da metodologia, da fundamentação e das conclusões apresentadas em um laudo.”
4. **Impugnação com contraexame** — “Avaliação técnica acompanhada de novo exame do material disponibilizado, conforme sua adequação.”

Ao acionar uma linha, vá a `#solicitar` e selecione o serviço correspondente no formulário. Toda a linha deve funcionar como um único controle acessível, sem links ou botões aninhados.

Hover: fundo clareia sutilmente e seta desloca `4–6px`. Não aumente a altura da linha durante a interação.

### 4.5 Exame interativo — o momento memorável

Seção `id="exame"`, fundo branco. Composição em duas colunas, com texto curto à esquerda e uma prancha ampla à direita.

**Título:** “Um traço. Muitas perguntas.”

**Texto:** “Forma, ritmo e continuidade são aspectos que podem integrar uma análise. A interpretação depende do conjunto do material e das condições de exame.”

Monte uma comparação visual em SVG inline com dois traçados fictícios, identificados como “Peça ilustrativa A” e “Peça ilustrativa B”. Inclua um controle deslizante real para revelar uma camada sobre a outra e um botão “Ampliar detalhe” que alterna um recorte visual.

O slider deve funcionar por toque, mouse e teclado, usando `input type="range"` com rótulo. Não dependa de hover para explicar a demonstração. Mantenha os traçados sobrepostos e recortados dentro da mesma área para que a comparação faça sentido.

**Legenda fixa:** “Demonstração visual. Não representa exame, laudo ou conclusão de autenticidade.”

Não exiba porcentagem de autenticidade, resultado automático, classificação de fraude ou qualquer suposta análise de IA.

### 4.6 Método — sequência clara

Seção `id="como-funciona"`, marinho, texto claro. Substitua a faixa de estatísticas da referência por etapas concretas.

**Título:** “Do primeiro documento à entrega técnica.”

Quatro etapas em linha no desktop e em trilha vertical no mobile:

- **01 / Solicitação:** “Informe o contexto e o serviço de interesse.”
- **02 / Triagem:** “O material é avaliado quanto à adequação e à necessidade de complementos.”
- **03 / Exame:** “A análise técnica considera o material disponível e o escopo definido.”
- **04 / Entrega:** “O resultado do trabalho é apresentado conforme o serviço contratado.”

Use números grandes em outline ou em azul claro, com texto de bom contraste. As linhas da trilha podem se revelar progressivamente quando a seção entrar em tela.

Nota discreta: “Escopo, prazo e condições são definidos após a avaliação do material.” Não invente prazo fixo, aprovação garantida ou êxito judicial.

### 4.7 Área do cliente — continuidade com o produto existente

Fundo claro; texto de um lado e uma prévia de interface do outro.

**Título:** “Seu caso, com mais clareza em cada etapa.”

**Texto:** “Uma área dedicada para acompanhar o andamento, consultar documentos e organizar as informações relacionadas à sua solicitação.”

Três pontos de apoio: “Etapas do caso”, “Arquivos e laudos”, “Solicitações de complemento”.

**CTA:** “Acessar área do cliente” → `veridok-cliente.html#painel`.

Crie a prévia com HTML/CSS, aproveitando a identidade da interface existente: barra da marca, trilha de etapas, lista de documentos e selo de status. Sem screenshot remoto e sem incorporar a página inteira em iframe.

Identifique a prévia como **“Prévia ilustrativa da área do cliente”**. Use “Caso demonstrativo” e nomes de arquivo genéricos, sem CPF, processo, nome de cliente ou laudo real.

Quando apresentar conceitos de custódia e integridade, explique o propósito de registrar arquivos e histórico. Não anuncie certificação ICP-Brasil, armazenamento inviolável, proteção absoluta ou conformidade legal auditada a partir de recursos apenas simulados nos protótipos.

### 4.8 Perguntas frequentes

Seção `id="duvidas"`. Título: **“Antes de começar.”**

Use cinco accordions acessíveis, preferencialmente `details` e `summary`, com divisórias finas e ícone de mais que muda ao abrir:

1. **“Qual serviço devo solicitar?”** — “Descreva o contexto e o objetivo da análise. A definição do serviço depende das questões técnicas e do material disponível.”
2. **“Uma cópia do documento é suficiente?”** — “A adequação depende das condições do material e do exame pretendido. A triagem poderá indicar limitações ou solicitar complementos.”
3. **“Qual é o prazo de entrega?”** — “O prazo é definido após a avaliação do material, considerando o escopo e as condições do trabalho.”
4. **“Como acompanho minha solicitação?”** — “A área do cliente foi concebida para reunir etapas, arquivos e informações do caso. Nesta versão, os painéis são demonstrativos.”
5. **“O exame garante um resultado no processo?”** — “Não. O trabalho pericial apresenta elementos técnicos dentro do escopo examinado e não garante decisão ou resultado judicial.”

Não transforme esta seção em orientação jurídica personalizada.

### 4.9 Solicitação — conversão com transparência

Seção `id="solicitar"`, painel claro com uma lateral marinho, título editorial e formulário integrado. Prefira esta seção visível a esconder a ação principal em um modal.

**Eyebrow:** “COMECE PELO CONTEXTO”.

**Título:** “O próximo passo começa com uma pergunta.”

**Texto:** “Conte o que precisa esclarecer e indique o serviço de interesse.”

Campos com labels visíveis:

- Nome: obrigatório, `autocomplete="name"`.
- E-mail: obrigatório, `type="email"`, `autocomplete="email"`.
- Perfil: “Advogado(a)”, “Escritório”, “Pessoa física”, “Empresa ou instituição”.
- Serviço: os quatro serviços listados e “Preciso de orientação sobre o serviço”.
- Contexto: textarea, com orientação “Descreva o objetivo de forma geral. Não inclua dados sensíveis nesta demonstração.”

Botão: **“Simular solicitação”**.

Aviso visível antes do envio: **“Formulário demonstrativo: as informações não serão enviadas nem armazenadas.”**

Valide os campos no navegador e apresente erros associados aos inputs. O submit deve apenas atualizar a interface local; sem API, e-mail, WhatsApp, upload, armazenamento local ou requisição de envio.

Estado temporário “Preparando demonstração…” seguido de:

**“Demonstração concluída”**

“Nenhuma solicitação foi enviada. Esta interface mostra como poderá funcionar o primeiro contato com a Veridok.”

Inclua “Voltar ao formulário”. Não use a mensagem “Nossa equipe entrará em contato” em um fluxo que não transmite dados.

### 4.10 Rodapé

Painel marinho com marca, descrição “Perícia grafotécnica e documentoscopia” e frase curta: “Clareza para questões que exigem um olhar técnico.”

Navegação: Serviços, Como funciona, Dúvidas, Solicitar análise e Área do cliente.

Inclua **“Acesso interno”** → `veridok-admin.html` como link discreto, separado dos CTAs comerciais. Não sugira que ocultar o link constitui autenticação; o destino atual é um protótipo interno.

Copyright: “© 2026 Veridok.” Aviso conciso: “Página demonstrativa. As áreas vinculadas utilizam dados fictícios.”

Não invente telefone, endereço, e-mail, redes sociais ou páginas de termos. Se essas informações não estiverem confirmadas, omita-as. Nenhum link deve apontar para `#` sem destino funcional.

## 5. Motion design e interações

Use movimento para revelar hierarquia e detalhes. A sensação deve ser precisa e tranquila.

- Título do hero: revelação por linha com máscara, `translateY(110%) → 0`, duração de `900ms`, stagger de `100ms`, easing `cubic-bezier(.16,1,.3,1)`.
- Texto e CTAs: fade com deslocamento vertical de `16–24px`, duração de `600–800ms`.
- Elementos no scroll: `IntersectionObserver`, animação uma única vez; stagger máximo de `100ms` entre itens.
- Parallax apenas na prancha decorativa do hero, amplitude máxima de `24px` e execução somente enquanto estiver visível.
- Botões e setas: transições de `180–250ms`, deslocamento discreto e sem alterar o layout.
- Nenhum carrossel automático é necessário. Não invente depoimentos para reproduzir a estrutura da referência.
- Não inclua loader artificial que atrase o acesso. A abertura editorial deve acontecer sobre a própria página, com conteúdo e ações disponíveis imediatamente.

Use uma pequena função spring em JavaScript apenas se necessária para os detalhes decorativos. Se implementada, limite `dt` para evitar instabilidade ao retornar de outra aba e interrompa o loop quando os valores estabilizarem.

Lenis é opcional e é a única biblioteca JavaScript permitida. Se utilizado, carregue por import dinâmico com tratamento de falha; o scroll nativo precisa funcionar se o CDN estiver indisponível. Pause-o enquanto o menu estiver aberto e retome ao fechar. Não bloqueie o zoom, o teclado ou a navegação nativa.

Em `prefers-reduced-motion: reduce`, desative parallax, springs, animações de entrada e smooth scroll. Todo conteúdo deve aparecer imediatamente. Interações de hover só em `(hover: hover) and (pointer: fine)`.

## 6. Responsividade e acessibilidade

Não copie a escala global em `vw` do prompt Baseline. Mantenha `html { font-size: 100%; }` e use `clamp()` em títulos e espaçamentos. O texto de corpo deve permanecer confortável, aproximadamente `1–1.125rem`, com entrelinha de `1.5–1.65`.

- Container máximo de aproximadamente `90rem`.
- Padding horizontal fluido entre `1.25rem` e `4rem`.
- Seções com espaçamento vertical entre `4rem` e `8rem`, ajustado ao ritmo da composição.
- Breakpoints indicativos: `640px`, `900px` e `1200px`.
- Mobile: uma coluna, hero com texto antes da prancha, títulos sem cortes e formulário em largura total.
- A composição documental deve simplificar no mobile; não reduza todo o desktop até ficar ilegível.
- Sem rolagem horizontal, inclusive em `360px` e com zoom de 200%.
- Alvos de interação de pelo menos `44 × 44px`.
- Link “Pular para o conteúdo”, landmarks semânticos, apenas um H1 e hierarquia de títulos coerente.
- Foco visível, contraste WCAG AA e rótulos que não dependam apenas de cor.
- SVGs decorativos com `aria-hidden`; a prancha significativa deve ter descrição acessível.
- Texto nunca deve permanecer oculto se JavaScript falhar. Só habilite estados iniciais de animação depois de configurar sua execução com sucesso.
- Não use cursor personalizado, áudio automático ou efeitos que acompanhem permanentemente o ponteiro.

## 7. Implementação e assets

Todos os estilos e scripts devem ficar dentro de `veridok.html`. Toda a arte documental deve ser criada em SVG inline e CSS. Os traçados precisam ter curvas orgânicas, variações visuais e detalhes suficientes para parecer uma composição de direção de arte, não um ícone ampliado.

Não utilize imagens de tênis nem URLs de assets da Baseline. Não use imagens externas aleatórias, placeholders quebrados, recursos locais inexistentes ou uma fotografia que não corresponda ao tema.

Google Fonts e, opcionalmente, Lenis são as únicas dependências externas. O HTML deve continuar legível e operável sem elas. Não use bibliotecas de ícones: desenhe os poucos ícones necessários em SVG inline.

Centralize tokens de cor, espaçamento e motion no CSS. Organize o código por seções e evite handlers inline. Use `textContent` para inserir valores digitados pelo usuário e não injete esses valores como HTML.

Metadados: `lang="pt-BR"`, charset UTF-8, viewport, título **“Veridok — Perícia grafotécnica e documentoscopia”** e description coerente. Não invente domínio canônico, avaliações estruturadas ou dados empresariais.

Preserve os contratos de navegação que já aparecem na área do cliente:

- O site institucional se chama `veridok.html`.
- A seção de solicitação é `#solicitar`.
- Uma URL como `veridok.html?cliente=1&nome=...#solicitar` deve continuar abrindo a seção normalmente. Ignore os parâmetros para fins de autenticação e não use o nome da URL como prova de identidade.
- Links para os dois painéis devem usar os nomes de arquivo existentes.

## 8. Critérios de qualidade e entrega

Antes de finalizar, verifique:

1. A primeira dobra comunica perícia documental para a advocacia e contém uma composição visual própria e marcante.
2. Há continuidade real com a marca, paleta e fontes dos painéis existentes.
3. A página não apresenta dados dos mocks como prova de reputação, resultados, credenciais ou capacidade de produção.
4. Todos os links internos, o menu, o slider, os accordions, a seleção de serviço e o formulário demonstrativo funcionam.
5. O formulário não envia nem armazena informações e seu feedback explica isso corretamente.
6. A página funciona em `360px`, `768px`, `1440px` e `1920px`, sem cortes, sobreposições indevidas ou texto ilegível.
7. Teclado, foco, Escape no menu, zoom de 200% e preferência de movimento reduzido são respeitados.
8. Falhas de fonte ou de biblioteca não deixam a página vazia ou travada.
9. Não há assets ausentes, links vazios, erros de JavaScript ou botões decorativos sem ação.
10. O resultado tem ritmo editorial e acabamento visual consistente, com detalhes bem resolvidos em todas as seções.

**Resultado esperado:** uma landing page que pareça desenhada especificamente para a Veridok — técnica, elegante e contemporânea — com o impacto visual da referência reinterpretado por meio de papel, traços, ampliação e clareza. Entregue o código completo do arquivo `veridok.html`.
