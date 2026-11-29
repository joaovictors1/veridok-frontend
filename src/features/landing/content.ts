import type { ServiceKey } from "@/types/domain";

export type RequestedService = ServiceKey | "guidance";

/** Every landing photograph lives here; replacing an image = saving a new file at the same path. */
export const IMAGES = {
  hero: "/images/landing/hero.webp",
  stroke: "/images/landing/stroke-macro.webp",
  examA: "/images/landing/exam-a.webp",
  examB: "/images/landing/exam-b.webp",
  method: "/images/landing/method-bench.webp",
  close: "/images/landing/close.webp",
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
    description: "Exame comparativo de escritas e assinaturas, com os elementos técnicos observados.",
    image: "/images/landing/service-laudo.webp",
    alt: "Mãos com luvas posicionam um documento sob um microscópio estereoscópico ao lado de uma peça de comparação.",
  },
  {
    key: "questions",
    title: "Elaboração de quesitos",
    description: "Perguntas técnicas que levam o exame aos pontos relevantes do processo.",
    image: "/images/landing/service-quesitos.webp",
    alt: "Mesa com pasta de processo, lista numerada escrita à mão, caneta-tinteiro e óculos de leitura.",
  },
  {
    key: "challenge",
    title: "Impugnação técnica de laudo",
    description: "Análise da metodologia, da fundamentação e das conclusões de um laudo apresentado.",
    image: "/images/landing/service-impugnacao.webp",
    alt: "Páginas de um laudo com anotações em azul, marcadores e uma régua sobre o detalhe de uma assinatura.",
  },
  {
    key: "counterExam",
    title: "Impugnação com contraexame",
    description: "A análise crítica do laudo, com novo exame do material quando ele permitir.",
    image: "/images/landing/service-contraexame.webp",
    alt: "Documento examinado sob luz rasante em laboratório escuro, com lupa e régua de escala ao lado.",
  },
];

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
  { number: "01", title: "Solicitação", text: "Você descreve o contexto e indica o serviço." },
  { number: "02", title: "Triagem", text: "Avaliamos o material e pedimos complementos quando falta algo." },
  { number: "03", title: "Exame", text: "A análise segue o escopo definido na triagem." },
  { number: "04", title: "Entrega", text: "O laudo fica na área do cliente, com o histórico do caso." },
] as const;

export const FAQ_ITEMS = [
  {
    question: "Qual serviço devo solicitar?",
    answer:
      "Descreva o contexto e o objetivo da análise. O serviço depende das questões técnicas e do material disponível.",
  },
  {
    question: "Uma cópia do documento é suficiente?",
    answer:
      "Depende das condições do material e do exame pretendido. A triagem indica limitações ou pede complementos.",
  },
  {
    question: "Qual é o prazo de entrega?",
    answer: "O prazo é definido depois da triagem, conforme o escopo e as condições do material.",
  },
  {
    question: "Como acompanho minha solicitação?",
    answer:
      "Pela área do cliente: etapas, arquivos, pedidos de complemento e o laudo ficam reunidos no seu cadastro.",
  },
  {
    question: "O exame garante um resultado no processo?",
    answer:
      "Não. A perícia apresenta elementos técnicos dentro do escopo examinado e não garante decisão judicial.",
  },
] as const;

export const NAV_LINKS = [
  { href: "#como-funciona", label: "Como funciona" },
  { href: "#area-do-cliente", label: "Área do cliente" },
  { href: "#duvidas", label: "Dúvidas" },
] as const;
