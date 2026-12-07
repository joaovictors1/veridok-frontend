import type { ServiceKey } from "@/types/domain";

export type RequestedService = ServiceKey | "guidance";

/** Every landing photograph lives here; replacing an image = saving a new file at the same path. */
export const IMAGES = {
  heroPlate: "/images/landing/hero-plate.webp",
  stroke: "/images/landing/stroke-macro.webp",
  examA: "/images/landing/exam-a.webp",
  examB: "/images/landing/exam-b.webp",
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
  "A triagem avalia o material e diz se falta algo.",
  "Você acompanha cada etapa na área do cliente.",
] as const;

export const SERVICE_OPTIONS: ReadonlyArray<readonly [RequestedService | "", string]> = [
  ["", "Selecione um serviço"],
  ...LANDING_SERVICES.map((s) => [s.key, s.title] as const),
  ["guidance", "Preciso de orientação sobre o serviço"],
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
  { href: "#como-funciona", label: "Como funciona" },
  { href: "#duvidas", label: "Dúvidas" },
] as const;
