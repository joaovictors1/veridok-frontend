/**
 * Fictitious draft content for every specialty, in the language of the Veridok report models (only their
 * structure was used — no names, cases or parties). The seed uses it for issued reports, and the issue editor
 * starts from it so the demo moves quickly.
 */
import { conclusionLabel, sectionTemplate } from "@/lib/area-copy";
import { areaOf, type SpecialtyKey } from "@/lib/areas";
import type { ReportConclusion, ReportContent, ServiceKey } from "@/types/domain";

type Bodies = Record<string, string>;

const COMMON: Bodies = {
  preambulo:
    "O perito signatário, nomeado para o exame, apresenta o resultado do trabalho técnico, realizado com os métodos e os registros descritos a seguir.",
  objeto:
    "Verificar, com base no material entregue e nos quesitos formulados, os pontos técnicos controvertidos indicados pela parte solicitante.",
  quesitos:
    "Os quesitos foram recebidos com a solicitação e estão transcritos, na ordem original, na seção de respostas deste documento.",
  respostas:
    "Quesito 1: sim, nos limites do material examinado. Quesito 2: não foram encontrados elementos que sustentem a tese contrária. Quesito 3: prejudicado, por falta de documento original.",
  conclusao:
    "Pelo exame realizado, e nos limites do material disponível, o perito conclui conforme a síntese do bloco 01 deste documento.",
  encerramento:
    "Nada mais havendo a relatar, encerra-se o presente documento, assinado digitalmente, com o registro de integridade de cada arquivo examinado.",
  justificativa:
    "Os quesitos propostos delimitam o objeto da perícia e evitam respostas genéricas, permitindo ao juízo avaliar o método e o alcance das conclusões.",
};

const GROUPS: Record<
  string,
  { bodies: Bodies; headline: string; summary: string; highlights: [string, string, string] }
> = {
  documentos: {
    headline: "Escrita convergente com os padrões",
    summary:
      "A escrita questionada converge com os padrões fornecidos em todos os elementos aferíveis. O grau fica limitado porque o exame foi feito sobre cópia digital e com poucos padrões da mesma época.",
    highlights: [
      "Proporções e inclinação da escrita convergentes com os padrões, sem diferença de estrutura.",
      "Nenhuma sobreposição perfeita com um padrão isolado, o que afasta a hipótese de cópia por transparência.",
      "Pressão e velocidade do traço não podem ser medidas na cópia digital, o que reduz o grau.",
    ],
    bodies: {
      material:
        "Uma peça questionada e cinco padrões naturais de confronto, recebidos em formato digital, com hash SHA-256 registrado no recebimento de cada arquivo.",
      metodologia:
        "Exame grafoscópico comparativo, com análise de elementos de ordem geral e de gênese gráfica, ampliação sem interpolação e sobreposição controlada.",
      exame:
        "A peça questionada apresenta traçado fluente, calibre médio e ataques e remates compatíveis com o hábito gráfico observado nos padrões.",
      confronto:
        "Quadro comparativo de doze elementos: dez convergentes, dois não aferíveis na reprodução e nenhum divergente de natureza estrutural.",
      limitacoes:
        "O documento foi examinado por reprodução digital; o exame do original pode elevar o grau de segurança da conclusão.",
    },
  },
  digital: {
    headline: "Evidência íntegra desde a coleta",
    summary:
      "Os arquivos examinados correspondem, byte a byte, aos registrados na coleta. Não há sinal de edição posterior nos metadados nem na estrutura interna dos arquivos.",
    highlights: [
      "Hash SHA-256 de todos os arquivos idêntico ao registrado na coleta.",
      "Metadados de criação e modificação coerentes com a linha do tempo dos autos.",
      "A autoria das mensagens está fora do objeto: o exame trata da integridade.",
    ],
    bodies: {
      material:
        "Exportação de conversas, 42 imagens e 3 áudios, com cadeia de custódia digital registrada e hash SHA-256 de cada arquivo calculado no recebimento.",
      metodologia:
        "Cálculo de hash, comparação com o registro de coleta, leitura de metadados EXIF e de contêiner, e reconstrução da linha do tempo dos eventos.",
      exame:
        "Os arquivos foram examinados em cópia de trabalho, preservando o original. A estrutura interna não apresenta recompressão nem blocos inseridos.",
      achados:
        "Nenhum arquivo diverge do registro de coleta. Dois arquivos de imagem foram reenviados pelo aplicativo e por isso têm data de modificação posterior, o que é esperado.",
    },
  },
  planejamento: {
    headline: "Aguardar a regra de transição por pontos",
    summary:
      "A regra de transição por pontos dá o melhor valor e é alcançada em dois anos e meio. O reconhecimento de um período insalubre anteciparia a data em cerca de oito meses.",
    highlights: [
      "A regra por pontos supera a por idade em cerca de 7% no valor estimado.",
      "Um período insalubre sem enquadramento pode antecipar a data, se o PPP confirmar a exposição.",
      "Três competências recolhidas com atraso precisam ser validadas antes do pedido.",
    ],
    bodies: {
      diagnostico:
        "O extrato apresenta 31 anos e 2 meses de contribuição, um vínculo sem data de saída e três competências recolhidas com atraso, ainda não validadas.",
      regras:
        "Foram simuladas as regras de transição por idade, por pontos e por pedágio, além da regra permanente, com o enquadramento de atividade especial pendente de PPP.",
      valor:
        "A média considera todos os salários desde julho de 1994, com o descarte das menores contribuições quando a regra permite e o resultado é mais vantajoso.",
      financeiro:
        "As contribuições até a data de pontos somam cerca de R$ 9.400 e se pagam em pouco mais de um ano de benefício, pela diferença em relação à regra por idade.",
      execucao:
        "Solicitar o PPP do período insalubre, validar as competências em atraso e refazer a simulação quando o enquadramento for confirmado.",
      premissas:
        "Valores em moeda de hoje, sem projeção de inflação; legislação vigente na data deste relatório; CNIS consultado na data indicada.",
    },
  },
  calculos: {
    headline: "Valor apurado inferior ao pedido",
    summary:
      "Refeitos os cálculos com os parâmetros fixados na sentença, o valor devido é inferior ao apresentado pela parte autora, pela aplicação de índice de correção diverso do determinado.",
    highlights: [
      "O índice de correção aplicado pela parte autora difere do fixado na sentença.",
      "Os juros foram contados desde a citação, conforme o título judicial.",
      "As parcelas prescritas foram excluídas do cálculo.",
    ],
    bodies: {
      documentos:
        "Sentença, acórdão, planilha da parte autora, fichas financeiras e o índice de correção fixado no título, todos com hash registrado no recebimento.",
      metodologia:
        "Liquidação por cálculos, com correção monetária pelo índice do título, juros desde a citação e exclusão das parcelas alcançadas pela prescrição.",
      memoria:
        "A memória de cálculo apresenta, mês a mês, a base, o índice, o valor corrigido e os juros, permitindo a conferência de cada parcela.",
      resultado:
        "O valor devido na data-base é de R$ 48.312,07, contra R$ 61.904,55 apresentados pela parte autora; a diferença decorre do índice de correção.",
    },
  },
  medica: {
    headline: "Nexo causal constatado",
    summary:
      "Há nexo causal entre a atividade exercida e a lesão descrita, com incapacidade parcial e permanente para a função habitual. O grau foi estimado com base no exame físico e nos exames de imagem.",
    highlights: [
      "Exames de imagem compatíveis com lesão por esforço repetitivo do ombro direito.",
      "Histórico ocupacional com exposição prolongada a movimentos acima da linha do ombro.",
      "Incapacidade parcial e permanente para a função, sem incapacidade para outras atividades.",
    ],
    bodies: {
      historico:
        "Prontuário, atestados e exames de imagem de 2023 a 2026 indicam tratamento contínuo, com afastamentos sucessivos e piora progressiva da amplitude de movimento.",
      exame:
        "Ao exame físico, limitação da elevação e da rotação externa do ombro direito, com testes provocativos positivos e força preservada nos demais grupos musculares.",
      discussao:
        "A natureza da lesão, a cronologia dos sintomas e o histórico ocupacional são coerentes entre si, o que sustenta o nexo causal com a atividade exercida.",
    },
  },
  ambiental: {
    headline: "Dano ambiental constatado",
    summary:
      "A vistoria confirmou supressão de vegetação em área de preservação permanente, com extensão compatível com as imagens de satélite. A recuperação exige projeto técnico e monitoramento.",
    highlights: [
      "Supressão de vegetação nativa em faixa de preservação ao longo do curso d'água.",
      "Imagens de satélite datam a intervenção entre duas campanhas de monitoramento.",
      "Recuperação possível, com projeto técnico e monitoramento por três anos.",
    ],
    bodies: {
      vistoria:
        "Vistoria de campo com registro fotográfico georreferenciado, coleta de coordenadas dos limites da intervenção e análise das licenças apresentadas.",
      metodologia:
        "Comparação de imagens de satélite de datas distintas, medição da área afetada e enquadramento na legislação ambiental vigente.",
      analise:
        "A área suprimida soma 1,8 hectare, dos quais 0,6 hectare em faixa de preservação permanente, sem autorização de supressão nos autos.",
    },
  },
};

const GROUP_OF: Record<SpecialtyKey, keyof typeof GROUPS> = {
  grafotecnica: "documentos",
  documentoscopia: "documentos",
  papiloscopia: "documentos",
  digital: "digital",
  previdenciario: "planejamento",
  pjecalc: "calculos",
  civel: "calculos",
  contabil: "calculos",
  medica: "medica",
  ambiental: "ambiental",
};

const OPINION = {
  headline: "Laudo do perito do juízo com falhas de método",
  summary:
    "O laudo impugnado não descreve o método nem permite conferir as conclusões. Os pontos indicados abaixo justificam o esclarecimento ou a realização de nova perícia.",
  highlights: [
    "O laudo não descreve o método empregado nem os critérios de cada conclusão.",
    "Parte do material indicado como examinado não consta dos autos.",
    "As respostas aos quesitos não enfrentam os pontos técnicos controvertidos.",
  ] as [string, string, string],
};

const QUESTIONS = {
  headline: "Quesitos para a perícia",
  summary:
    "Quesitos formulados para delimitar o objeto da perícia, exigir a descrição do método e permitir a conferência das conclusões.",
  highlights: [
    "Delimitam o objeto e o material a examinar.",
    "Exigem a descrição do método e dos critérios.",
    "Permitem conferir cada conclusão contra o material.",
  ] as [string, string, string],
  quesitos:
    "1. Qual o método empregado e por que é adequado ao objeto? 2. Qual material foi efetivamente examinado? 3. Quais elementos sustentam cada conclusão? 4. Há limitação que reduza o grau de segurança?",
};

const OTHER_SUMMARY: Record<Exclude<ReportConclusion, "positive">, string> = {
  negative:
    "O exame não sustenta a tese apresentada: os elementos técnicos examinados divergem do que se pretendia demonstrar, como detalhado nas seções deste documento.",
  inconclusive:
    "O material disponível não permite uma conclusão segura em nenhum sentido. As limitações e as diligências que podem resolvê-las estão descritas neste documento.",
};

/** Highlights of a report whose result is not the positive one: they follow the conclusion, not the group. */
const OTHER_HIGHLIGHTS: Record<Exclude<ReportConclusion, "positive">, [string, string, string]> = {
  negative: [
    "Divergências de natureza estrutural entre o material questionado e o de referência.",
    "As divergências se repetem e não se explicam por variação natural ou pelas condições do registro.",
    "Os elementos que sustentariam a tese apresentada não foram encontrados no material examinado.",
  ],
  inconclusive: [
    "Os elementos aferíveis no material disponível não bastam para uma conclusão segura.",
    "Parte dos elementos não pôde ser medida nas condições em que o material foi entregue.",
    "As diligências que podem resolver a questão estão indicadas neste documento.",
  ],
};

/** Finding sections (what the exam found) rewritten for a result that is not the positive one. */
const OTHER_FINDINGS: Record<Exclude<ReportConclusion, "positive">, Bodies> = {
  negative: {
    exame:
      "O material questionado apresenta características que não se repetem no material de referência, descritas uma a uma neste documento.",
    confronto:
      "O confronto registra divergências de natureza estrutural, repetidas ao longo do material, que não se explicam por variação natural.",
    achados:
      "Foram encontrados sinais de alteração posterior à coleta, descritos com a localização e a data de cada um.",
    discussao:
      "Os elementos examinados não sustentam a relação alegada; as razões técnicas estão expostas ponto a ponto.",
    analise:
      "A análise não confirma o fato alegado; os parâmetros medidos e os critérios de comparação estão descritos.",
    resultado:
      "O valor apurado diverge do apresentado pela parte; as diferenças estão demonstradas na memória de cálculo.",
    diagnostico:
      "Na data do estudo, os requisitos do benefício pretendido não estão cumpridos; o que falta está descrito por regra.",
    respostas:
      "Quesito 1: não, nos limites do material examinado. Quesito 2: as divergências estão descritas na seção de exame. Quesito 3: prejudicado.",
  },
  inconclusive: {
    exame:
      "O material permitiu aferir parte dos elementos; os que não puderam ser medidos estão indicados com o motivo.",
    confronto:
      "O confronto não reúne elementos suficientes, em número nem em qualidade, para afirmar convergência ou divergência.",
    achados: "Os registros disponíveis não permitem afirmar nem afastar alteração posterior à coleta.",
    discussao: "A documentação disponível não permite firmar nem afastar a relação alegada com segurança técnica.",
    analise: "Os dados disponíveis não permitem concluir; as medições que faltam estão indicadas.",
    resultado: "Não foi possível apurar o valor com segurança; os documentos que faltam estão listados.",
    diagnostico: "O estudo depende de documentos ainda não apresentados; o efeito de cada um está descrito.",
    respostas:
      "Quesito 1: prejudicado, pelas limitações descritas. Quesito 2: prejudicado. Quesito 3: depende da diligência indicada.",
  },
};

export function draftContent(
  service: ServiceKey,
  specialty: SpecialtyKey,
  conclusion: ReportConclusion = "positive",
): ReportContent {
  const group = GROUPS[GROUP_OF[specialty]];
  const bodies: Bodies = {
    ...COMMON,
    ...group.bodies,
    quesitos: service === "questions" ? QUESTIONS.quesitos : COMMON.quesitos,
  };
  const head =
    service === "questions" ? QUESTIONS : service === "report" || specialty === "previdenciario" ? group : OPINION;
  const area = areaOf(specialty);
  const reportLike = service === "report" || specialty === "previdenciario";
  const other = reportLike && conclusion !== "positive" ? conclusion : null;
  const findings = other ? OTHER_FINDINGS[other] : {};
  const sections = sectionTemplate(service, specialty).map((slot) => ({
    key: slot.key,
    title: slot.title,
    body: findings[slot.key] ?? bodies[slot.key] ?? COMMON.conclusao,
  }));
  const content: ReportContent = {
    headline: other ? conclusionLabel(other, area, specialty) : head.headline,
    summary: other ? OTHER_SUMMARY[other] : head.summary,
    highlights: [...(other ? OTHER_HIGHLIGHTS[other] : head.highlights)] as [string, string, string],
    sections,
  };
  if (area === "documentos" && service !== "questions")
    content.degree = conclusion === "inconclusive" ? "inconclusive" : "limited";
  if (specialty === "previdenciario" && service !== "questions") {
    content.keyFigures = [
      { label: "Tempo de contribuição hoje", value: "31 anos e 2 meses" },
      { label: "Regra por idade", value: "R$ 4.106,40" },
      { label: "Regra por pontos", value: "R$ 4.392,15" },
    ];
  } else if (area === "calculos" && service === "report") {
    content.keyFigures = [
      { label: "Valor apurado", value: "R$ 48.312,07" },
      { label: "Valor pedido", value: "R$ 61.904,55" },
    ];
  }
  return content;
}
