import type { ServiceKey } from "@/types/domain";

/** The six practice areas of the "central de perícias"; each one groups one or more specialties. */
export type AreaKey = "calculos" | "documentos" | "medica" | "digital" | "contabil" | "ambiental";

/** The ten specialties a visitor can request; areas with a single specialty share its key. */
export type SpecialtyKey =
  | "pjecalc"
  | "civel"
  | "previdenciario"
  | "grafotecnica"
  | "documentoscopia"
  | "papiloscopia"
  | "medica"
  | "digital"
  | "contabil"
  | "ambiental";

export type RequestedService = ServiceKey | "guidance" | SpecialtyKey;

/** Every landing photograph lives here; replacing an image = saving a new file at the same path. */
export const IMAGES = {
  stroke: "/images/landing/stroke-macro.webp",
} as const;

export interface LandingService {
  key: ServiceKey;
  title: string;
  /** A short line of examples from different areas, always visible on the card. */
  scope: string;
  description: string;
  image: string;
  alt: string;
}

export const LANDING_SERVICES: LandingService[] = [
  {
    key: "report",
    title: "Laudo pericial",
    scope: "Cálculo · prontuário · arquivo digital · assinatura",
    description:
      "Exame técnico do material da causa, na área que ele pede, com os elementos observados e a conclusão fundamentada.",
    image: "/images/landing/service-laudo.webp",
    alt: "Perito folheia um laudo encadernado, cercado por calculadora, planilha, raio-X, pen drive lacrado e lupa.",
  },
  {
    key: "questions",
    title: "Elaboração de quesitos",
    scope: "Para o perito do juízo, em qualquer área",
    description:
      "Perguntas técnicas que levam o perito a responder o que importa: do critério de um cálculo ao nexo de uma lesão.",
    image: "/images/landing/service-quesitos.webp",
    alt: "Mesa com pasta de processo, lista numerada escrita à mão, caneta-tinteiro e óculos de leitura.",
  },
  {
    key: "challenge",
    title: "Impugnação técnica de laudo",
    scope: "Método, cálculos e conclusões",
    description:
      "Análise crítica de um laudo já juntado: a metodologia, os números, a fundamentação e o que as conclusões não sustentam.",
    image: "/images/landing/service-impugnacao.webp",
    alt: "Páginas de um laudo com gráfico e tabela, números circulados em azul, marcadores e uma régua.",
  },
  {
    key: "counterExam",
    title: "Impugnação com contraexame",
    scope: "Recálculo, reavaliação, novo confronto",
    description:
      "A impugnação acompanhada de um novo exame do material, conforme a área: refazer o cálculo, reavaliar o quadro ou repetir o confronto.",
    image: "/images/landing/service-contraexame.webp",
    alt: "Mãos comparam duas versões de um laudo com gráficos, diante de um notebook com planilha e uma calculadora.",
  },
];

export interface Specialty {
  key: SpecialtyKey;
  title: string;
  /** One line under the title; areas with a single specialty show the area's own text instead. */
  text: string;
}

export interface PracticeArea {
  key: AreaKey;
  title: string;
  kicker: string;
  text: string;
  /** Save the generated image at this path (webp, ~1200×800) and the card picks it up. */
  image: string;
  /** object-position that keeps the subject in the (near-square) hero card. */
  position: string;
  alt: string;
  specialties: Specialty[];
}

export const PRACTICE_AREAS: PracticeArea[] = [
  {
    key: "calculos",
    title: "Cálculos judiciais",
    kicker: "Trabalhista, cível e previdenciário",
    text: "Liquidação de sentença e cálculos no padrão do PJe-Calc, da Justiça cível e do INSS.",
    image: "/images/landing/area-pjecalc.webp",
    position: "58% 70%",
    alt: "Planilha de cálculo trabalhista aberta ao lado de uma calculadora e de uma folha de ponto.",
    specialties: [
      {
        key: "pjecalc",
        title: "Cálculos trabalhistas (PJe-Calc)",
        text: "Verbas trabalhistas e liquidação no padrão do PJe-Calc.",
      },
      {
        key: "civel",
        title: "Liquidação de sentença cível",
        text: "Atualização monetária, juros e apuração do valor devido na fase de liquidação.",
      },
      {
        key: "previdenciario",
        title: "Planejamento previdenciário",
        text: "Tempo de contribuição, regras de transição e simulação do benefício.",
      },
    ],
  },
  {
    key: "documentos",
    title: "Documentos e identificação",
    kicker: "Grafotécnica, documentoscopia e papiloscopia",
    text: "Exame de assinaturas, documentos e impressões digitais para apurar autoria e autenticidade.",
    image: "/images/landing/area-grafotecnica.webp",
    position: "62% 55%",
    alt: "Assinatura a tinta azul observada de perto sob uma lupa.",
    specialties: [
      { key: "grafotecnica", title: "Perícia grafotécnica", text: "Exame comparativo de assinaturas e escritas." },
      { key: "documentoscopia", title: "Documentoscopia", text: "Suportes, impressões, rasuras e adulterações." },
      { key: "papiloscopia", title: "Papiloscopia", text: "Confronto de impressões papilares." },
    ],
  },
  {
    key: "medica",
    title: "Perícia médica",
    kicker: "Saúde e incapacidade",
    text: "Avaliação de nexo causal, incapacidade e dano corporal em ações cíveis, trabalhistas e previdenciárias.",
    image: "/images/landing/area-medica.webp",
    position: "50% 50%",
    alt: "Estetoscópio sobre a pasta de um prontuário, com o raio-X de um joelho no negatoscópio ao fundo.",
    specialties: [{ key: "medica", title: "Perícia médica", text: "" }],
  },
  {
    key: "digital",
    title: "Forense digital",
    kicker: "Arquivos, mensagens e dispositivos",
    text: "Preservação e exame de evidências digitais: integridade, metadados e autenticidade de arquivos e conversas.",
    image: "/images/landing/area-digital.webp",
    position: "50% 50%",
    alt: "Disco rígido aberto ligado a um bloqueador de escrita, com um saco de evidência e um notebook fechado ao fundo.",
    specialties: [{ key: "digital", title: "Forense digital", text: "" }],
  },
  {
    key: "contabil",
    title: "Perícia contábil",
    kicker: "Finanças e contas",
    text: "Apuração de haveres, revisão de contratos e análise de demonstrações financeiras.",
    image: "/images/landing/area-contabil.webp",
    position: "42% 55%",
    alt: "Livros contábeis e extratos sobre a mesa, com marcações a lápis.",
    specialties: [{ key: "contabil", title: "Perícia contábil", text: "" }],
  },
  {
    key: "ambiental",
    title: "Perícia ambiental",
    kicker: "Meio ambiente",
    text: "Avaliação técnica de danos, passivos e conformidade ambiental.",
    image: "/images/landing/area-ambiental.webp",
    position: "55% 58%",
    alt: "Técnico coleta amostra de solo em área de vegetação.",
    specialties: [{ key: "ambiental", title: "Perícia ambiental", text: "" }],
  },
];

export const SPECIALTIES: Specialty[] = PRACTICE_AREAS.flatMap((a) => a.specialties);

/** The area a specialty belongs to. */
export function areaOf(key: SpecialtyKey): PracticeArea {
  const area = PRACTICE_AREAS.find((a) => a.specialties.some((s) => s.key === key));
  if (!area) throw new Error(`Especialidade sem área: ${key}`);
  return area;
}

export const EBOOK = {
  collection: "Coleção Veridok · Formação pericial",
  title: "Perícia Grafotécnica",
  titleTail: "da teoria ao laudo",
  subtitle: "Guia prático e didático do perito",
  author: "José Barbosa Silva Neto",
  authorRole: "Escritor e organizador",
  edition: "1ª edição · 2026",
  summary:
    "Fundamentos, método, fraudes documentais, exercícios em cada lição, modelos de laudo, parecer, impugnação e quesitos — e a legislação que rege o perito do juízo e o assistente técnico.",
  stats: [
    { value: "17", label: "lições" },
    { value: "7", label: "partes" },
    { value: "8", label: "modelos e anexos" },
    { value: "142", label: "páginas" },
  ],
  /** The seven parts, in the book's own words (Sumário, p. 7). */
  parts: [
    { number: "I", title: "Fundamentos", text: "A escrita como gesto, as Leis da Escrita e o vocabulário técnico." },
    {
      number: "II",
      title: "Os elementos de análise",
      text: "Qualidade do traçado, elementos genéticos e variação natural.",
    },
    { number: "III", title: "O material de exame", text: "Documento questionado, padrões e colheita." },
    { number: "IV", title: "As fraudes", text: "Falsificações com e sem imitação, assinatura autêntica e disfarce." },
    { number: "V", title: "O método", text: "O método grafotécnico passo a passo, tecnologia e IA." },
    { number: "VI", title: "O perito em juízo", text: "Laudo, quesitos, impugnação, ética e carreira." },
    { number: "VII", title: "Modelos e legislação", text: "Laudo, parecer, impugnação, petições e termo de colheita." },
  ],
  quote: { text: "O grafismo é individual e inconfundível.", source: "Del Picchia (2005)" },
  /** Save the cover at this path to replace the drawn cover. */
  cover: "/images/landing/ebook-capa.webp",
  href: "https://payfast.greenn.com.br/hj57p3b?utm_source=site&utm_medium=landing&utm_content=ebook",
} as const;

export interface TeamMember {
  name: string;
  role: string;
  /** Professional registration, e.g. "CRC-SP 000000/O". */
  registration?: string;
  areas: SpecialtyKey[];
  bio: string;
  /** Short CV lines shown under "Ver currículo". */
  cv: string[];
  /** Square photo, e.g. /images/team/nome.webp. Without it the card shows the initials. */
  photo?: string;
  /** Optional link to the full CV (Lattes, LinkedIn). */
  cvLink?: string;
  /** True while the profile still carries placeholder text: the card says so instead of passing for real. */
  draft?: boolean;
}

// TODO(conteúdo): substituir pelos dados reais de cada profissional e remover `draft`.
export const TEAM: TeamMember[] = [
  {
    name: "Nome do(a) perito(a)",
    role: "Perito grafotécnico e documentoscópico",
    areas: ["grafotecnica", "documentoscopia"],
    bio: "Resumo de duas linhas sobre a trajetória, a formação e a experiência em perícias.",
    cv: ["Formação acadêmica", "Especializações e cursos", "Atuação como assistente técnico / perito judicial"],
    draft: true,
  },
  {
    name: "Nome do(a) perito(a)",
    role: "Perito em cálculos judiciais",
    areas: ["pjecalc", "civel", "previdenciario"],
    bio: "Resumo de duas linhas sobre a trajetória, a formação e a experiência em perícias.",
    cv: ["Formação acadêmica", "Especializações e cursos", "Atuação como assistente técnico / perito judicial"],
    draft: true,
  },
  {
    name: "Nome do(a) perito(a)",
    role: "Perito contábil",
    registration: "CRC",
    areas: ["contabil"],
    bio: "Resumo de duas linhas sobre a trajetória, a formação e a experiência em perícias.",
    cv: ["Formação acadêmica", "Especializações e cursos", "Atuação como assistente técnico / perito judicial"],
    draft: true,
  },
  {
    name: "Nome do(a) perito(a)",
    role: "Perito papiloscopista",
    areas: ["papiloscopia"],
    bio: "Resumo de duas linhas sobre a trajetória, a formação e a experiência em perícias.",
    cv: ["Formação acadêmica", "Especializações e cursos", "Atuação como assistente técnico / perito judicial"],
    draft: true,
  },
  {
    name: "Nome do(a) perito(a)",
    role: "Perito ambiental",
    registration: "CREA",
    areas: ["ambiental"],
    bio: "Resumo de duas linhas sobre a trajetória, a formação e a experiência em perícias.",
    cv: ["Formação acadêmica", "Especializações e cursos", "Atuação como assistente técnico / perito judicial"],
    draft: true,
  },
  {
    name: "Nome do(a) perito(a)",
    role: "Perito médico",
    registration: "CRM",
    areas: ["medica"],
    bio: "Resumo de duas linhas sobre a trajetória, a formação e a experiência em perícias.",
    cv: ["Formação acadêmica", "Especializações e cursos", "Atuação como assistente técnico / perito judicial"],
    draft: true,
  },
  {
    name: "Nome do(a) perito(a)",
    role: "Perito em forense digital",
    areas: ["digital"],
    bio: "Resumo de duas linhas sobre a trajetória, a formação e a experiência em perícias.",
    cv: ["Formação acadêmica", "Especializações e cursos", "Atuação como assistente técnico / perito judicial"],
    draft: true,
  },
];

export interface Audience {
  key: "lawyers" | "firms" | "individuals";
  title: string;
  text: string;
  services: ServiceKey[];
}

export const AUDIENCES: Audience[] = [
  {
    key: "lawyers",
    title: "Advogados",
    text: "Apoio técnico para formular quesitos, avaliar um laudo adverso ou instruir a petição com um exame.",
    services: ["questions", "challenge", "counterExam"],
  },
  {
    key: "firms",
    title: "Escritórios",
    text: "Vários casos acompanhados em uma só área, com arquivos registrados e etapas visíveis para a equipe.",
    services: ["report", "challenge"],
  },
  {
    key: "individuals",
    title: "Pessoas físicas",
    text: "Um serviço avulso para esclarecer uma dúvida sobre um documento, um cálculo ou um laudo.",
    services: ["report"],
  },
];

export const NEXT_STEPS = [
  "Você recebe a confirmação da solicitação.",
  "Você envia os documentos pela área do cliente, e cada arquivo recebe registro de integridade (hash).",
  "A triagem avalia o material e diz se falta algo.",
  "Você acompanha cada etapa na área do cliente.",
] as const;

/**
 * Contact channels. The WhatsApp number is PROVISIONAL (given by the client, 2026-12-15): swap it here only.
 * The prefilled message stays neutral: never put case or personal data in the wa.me URL.
 */
const WHATSAPP_NUMBER = "5579998727065";
export const CONTACT = {
  whatsapp: {
    label: "(79) 99872-7065",
    href: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Olá, gostaria de falar sobre uma perícia.")}`,
  },
  phone: { label: "(79) 3302-1078", href: "tel:+557933021078" },
  email: { label: "veridok@outlook.com.br", href: "mailto:veridok@outlook.com.br" },
  hours: "Segunda a sexta, em horário comercial",
} as const;

export const RETURN_OPTIONS = [
  ["whatsapp", "WhatsApp"],
  ["phone", "Ligação"],
  ["email", "E-mail"],
] as const;

/** The service select: "not sure yet" first, then the four services, then one group per area. */
export const SERVICE_GROUPS: ReadonlyArray<{
  label: string | null;
  options: ReadonlyArray<readonly [RequestedService, string]>;
}> = [
  { label: null, options: [["guidance", "Ainda não sei / preciso de orientação"]] },
  { label: "Serviços", options: LANDING_SERVICES.map((s) => [s.key, s.title] as const) },
  ...PRACTICE_AREAS.map((a) => ({
    label: a.title,
    options: a.specialties.map((s) => [s.key, s.title] as const),
  })),
];

export const SERVICE_OPTIONS: ReadonlyArray<readonly [RequestedService | "", string]> = [
  ["", "Selecione um serviço"],
  ...SERVICE_GROUPS.flatMap((g) => g.options),
];

export const PROFILE_OPTIONS: ReadonlyArray<readonly [string, string]> = [
  ["", "Selecione seu perfil"],
  ["lawyer", "Advogado(a)"],
  ["firm", "Escritório"],
  ["individual", "Pessoa física"],
  ["organization", "Empresa ou instituição"],
];

export const METHOD_STEPS = [
  { number: "01", title: "Solicitação", text: "Informe o contexto e o serviço de interesse." },
  { number: "02", title: "Triagem", text: "O material é avaliado quanto à adequação e à necessidade de complementos." },
  { number: "03", title: "Exame", text: "A análise técnica considera o material disponível e o escopo definido." },
  { number: "04", title: "Entrega", text: "O resultado do trabalho é apresentado conforme o serviço contratado." },
] as const;

export const FAQ_ITEMS = [
  {
    question: "Qual serviço devo solicitar?",
    answer:
      "Descreva o contexto e o objetivo da análise. A definição do serviço depende das questões técnicas e do material disponível.",
  },
  {
    question: "Uma cópia do documento é suficiente?",
    answer:
      "A adequação depende das condições do material e do exame pretendido. A triagem poderá indicar limitações ou solicitar complementos.",
  },
  {
    question: "Qual é o prazo de entrega?",
    answer: "O prazo é definido após a avaliação do material, considerando o escopo e as condições do trabalho.",
  },
  {
    question: "Como acompanho minha solicitação?",
    answer:
      "A área do cliente foi concebida para reunir etapas, arquivos e informações do caso. Nesta versão, os painéis são demonstrativos.",
  },
  {
    question: "O exame garante um resultado no processo?",
    answer:
      "Não. O trabalho pericial apresenta elementos técnicos dentro do escopo examinado e não garante decisão ou resultado judicial.",
  },
] as const;

export const NAV_LINKS = [
  { href: "#servicos", label: "Serviços" },
  { href: "#equipe", label: "Equipe" },
  { href: "#ebook", label: "E-book" },
  { href: "#duvidas", label: "Dúvidas" },
] as const;
