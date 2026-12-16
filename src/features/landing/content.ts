import type { ServiceKey } from "@/types/domain";

/** The practice areas of the "central de perícias"; grafotécnica keeps its four detailed services. */
export type AreaKey = "pjecalc" | "grafotecnica" | "documentoscopia" | "papiloscopia" | "ambiental" | "contabil";

export type RequestedService = ServiceKey | "guidance" | Exclude<AreaKey, "grafotecnica">;

/** Every landing photograph lives here; replacing an image = saving a new file at the same path. */
export const IMAGES = {
  stroke: "/images/landing/stroke-macro.webp",
  examA: "/images/landing/exam-a.webp",
  examB: "/images/landing/exam-b.webp",
  /** exam-a with the ink removed: the blank sheet the signature is written on */
  examPaper: "/images/landing/exam-paper.webp",
} as const;

export interface LandingService {
  key: ServiceKey;
  title: string;
  description: string;
  image: string;
  alt: string;
}

export const LANDING_SERVICES: LandingService[] = [
  {
    key: "report",
    title: "Laudo pericial grafotécnico",
    description: "Exame comparativo de escritas e assinaturas, com apresentação dos elementos técnicos observados.",
    image: "/images/landing/service-laudo.webp",
    alt: "Mãos com luvas posicionam um documento sob um microscópio estereoscópico ao lado de uma peça de comparação.",
  },
  {
    key: "questions",
    title: "Elaboração de quesitos",
    description: "Formulação de perguntas técnicas para orientar o esclarecimento dos pontos relevantes da perícia.",
    image: "/images/landing/service-quesitos.webp",
    alt: "Mesa com pasta de processo, lista numerada escrita à mão, caneta-tinteiro e óculos de leitura.",
  },
  {
    key: "challenge",
    title: "Impugnação técnica de laudo",
    description: "Análise crítica da metodologia, da fundamentação e das conclusões apresentadas em um laudo.",
    image: "/images/landing/service-impugnacao.webp",
    alt: "Páginas de um laudo com anotações em azul, marcadores e uma régua sobre o detalhe de uma assinatura.",
  },
  {
    key: "counterExam",
    title: "Impugnação com contraexame",
    description: "Avaliação técnica acompanhada de novo exame do material disponibilizado, conforme sua adequação.",
    image: "/images/landing/service-contraexame.webp",
    alt: "Documento examinado sob luz rasante em laboratório escuro, com lupa e régua de escala ao lado.",
  },
];

export interface PracticeArea {
  key: AreaKey;
  /** What the request form preselects when the card is chosen. */
  request: RequestedService;
  title: string;
  kicker: string;
  text: string;
  /** Save the generated image at this path (webp, ~1200×800) and the card picks it up. */
  image: string;
  /** object-position that keeps the subject in the (near-square) hero card. */
  position: string;
  alt: string;
}

export const PRACTICE_AREAS: PracticeArea[] = [
  {
    key: "pjecalc",
    request: "pjecalc",
    title: "Cálculos trabalhistas",
    kicker: "PJe-Calc",
    text: "Liquidação de sentença e cálculos de verbas trabalhistas no padrão do PJe-Calc.",
    image: "/images/landing/area-pjecalc.webp",
    position: "58% 70%",
    alt: "Planilha de cálculo trabalhista aberta ao lado de uma calculadora e de uma folha de ponto.",
  },
  {
    key: "grafotecnica",
    request: "report",
    title: "Perícia grafotécnica",
    kicker: "Assinaturas e escritas",
    text: "Exame comparativo de assinaturas e escritas para apurar autoria e autenticidade.",
    image: "/images/landing/area-grafotecnica.webp",
    position: "62% 55%",
    alt: "Assinatura a tinta azul observada de perto sob uma lupa.",
  },
  {
    key: "documentoscopia",
    request: "documentoscopia",
    title: "Documentoscopia",
    kicker: "Documentos",
    text: "Análise de suportes, impressões, rasuras e adulterações em documentos.",
    image: "/images/landing/area-documentoscopia.webp",
    position: "62% 50%",
    alt: "Documento examinado sob luz ultravioleta revelando elementos de segurança.",
  },
  {
    key: "papiloscopia",
    request: "papiloscopia",
    title: "Papiloscopia",
    kicker: "Impressões digitais",
    text: "Confronto de impressões papilares para identificação de pessoas.",
    image: "/images/landing/area-papiloscopia.webp",
    position: "48% 55%",
    alt: "Impressão digital ampliada sobre papel, com régua de escala ao lado.",
  },
  {
    key: "ambiental",
    request: "ambiental",
    title: "Perícia ambiental",
    kicker: "Meio ambiente",
    text: "Avaliação técnica de danos, passivos e conformidade ambiental.",
    image: "/images/landing/area-ambiental.webp",
    position: "55% 58%",
    alt: "Técnico coleta amostra de solo em área de vegetação.",
  },
  {
    key: "contabil",
    request: "contabil",
    title: "Perícia contábil",
    kicker: "Finanças e contas",
    text: "Apuração de haveres, revisão de contratos e análise de demonstrações financeiras.",
    image: "/images/landing/area-contabil.webp",
    position: "42% 55%",
    alt: "Livros contábeis e extratos sobre a mesa, com marcações a lápis.",
  },
];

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
  areas: AreaKey[];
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
    role: "Perito em cálculos trabalhistas",
    areas: ["pjecalc"],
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
    text: "Um serviço avulso para esclarecer uma dúvida sobre uma assinatura ou um documento.",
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

/** The service select, grouped so people who don't know the taxonomy start from "not sure yet". */
export const SERVICE_GROUPS: ReadonlyArray<{
  label: string | null;
  options: ReadonlyArray<readonly [RequestedService, string]>;
}> = [
  { label: null, options: [["guidance", "Ainda não sei / preciso de orientação"]] },
  { label: "Perícia grafotécnica", options: LANDING_SERVICES.map((s) => [s.key, s.title] as const) },
  {
    label: "Outras áreas periciais",
    options: PRACTICE_AREAS.filter((a) => a.key !== "grafotecnica").map(
      (a) => [a.request, a.key === "pjecalc" ? `${a.title} (PJe-Calc)` : a.title] as const,
    ),
  },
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
  { href: "#areas", label: "Áreas" },
  { href: "#servicos", label: "Grafotécnica" },
  { href: "#equipe", label: "Equipe" },
  { href: "#ebook", label: "E-book" },
  { href: "#duvidas", label: "Dúvidas" },
] as const;
