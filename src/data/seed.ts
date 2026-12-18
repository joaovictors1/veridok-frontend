import { PAYMENT_METHOD_LABELS, priceForSignatures } from "@/lib/constants";
import type { AreaKey, SpecialtyKey } from "@/lib/areas";
import { addMinutes, formatBytes, maskIp } from "@/lib/format";
import { diffReport } from "@/lib/report-diff";
import { toPdfDocument } from "@/lib/report-document";
import { buildReportPdf } from "@/lib/report-pdf";
import { sha256 } from "@/lib/sha256";
import { draftContent } from "./report-drafts";
import { fakeHash } from "@/lib/hash";
import type {
  AccessLogEntry,
  CaseFile,
  CaseRecord,
  ChangeRequest,
  ClientUser,
  Database,
  ExpertReport,
  FileType,
  LoginEntry,
  Payment,
  PaymentMethod,
  PaymentStatus,
  ReportConclusion,
  ReportContent,
  ReportVersion,
  ServiceKey,
  TeamMember,
  CaseStatus,
} from "@/types/domain";

/** Demo client used by the client area (matches the prototype's u-001). */
export const DEMO_CLIENT_ID = "u-001";
/** Demo owner used as the initial admin session. */
export const DEMO_OWNER_NAME = "José Barbosa Silva Neto";

const login = (at: string, ip: string): LoginEntry => ({ at, ip });

const MEDICA = "Lívia Andrade Campos";
const DIGITAL = "Tiago Rezende Nunes";
const CALCULOS = "Paulo Vasconcelos Reis";
const AMBIENTAL = "Fernanda Lopes Matos";

const team: TeamMember[] = [
  member(
    "e-01",
    "José Barbosa Silva Neto",
    "jose.neto@veridok.com.br",
    "owner",
    "CONPEJ 00.004.0292",
    "active",
    "2026-11-13T08:52:10",
    ["documentos"],
  ),
  member(
    "e-02",
    "Ana Souza Prado",
    "ana.prado@veridok.com.br",
    "expert",
    "CONPEJ 00.004.0517",
    "active",
    "2026-11-12T17:31:44",
    ["documentos"],
  ),
  member("e-03", "Carla Mendes", "carla.mendes@veridok.com.br", "support", "", "active", "2026-11-13T08:10:02"),
  member("e-04", "Rafael Tavares", "rafael.tavares@veridok.com.br", "finance", "", "active", "2026-11-11T14:05:37"),
  member("e-05", "Bruno Lima Fontes", "bruno.fontes@veridok.com.br", "expert", "CONPEJ 00.004.0688", "invited", null, [
    "documentos",
  ]),
  member("e-06", MEDICA, "livia.campos@veridok.com.br", "expert", "CRM/SE 4.812", "active", "2026-11-12T10:14:09", [
    "medica",
  ]),
  member(
    "e-07",
    DIGITAL,
    "tiago.nunes@veridok.com.br",
    "expert",
    "CONPEJ 00.004.0731",
    "active",
    "2026-11-12T16:02:55",
    ["digital"],
  ),
  member("e-08", CALCULOS, "paulo.reis@veridok.com.br", "expert", "CRC/SE 7.215", "active", "2026-11-11T09:47:21", [
    "calculos",
    "contabil",
  ]),
  member(
    "e-09",
    AMBIENTAL,
    "fernanda.matos@veridok.com.br",
    "expert",
    "CREA/SE 2.744.118",
    "active",
    "2026-11-10T13:30:02",
    ["ambiental"],
  ),
];

function member(
  id: string,
  name: string,
  email: string,
  role: TeamMember["role"],
  license: string,
  status: TeamMember["status"],
  lastAccessAt: string | null,
  areas: AreaKey[] = [],
): TeamMember {
  return { id, name, email, role, license, status, lastAccessAt, extraPermissions: [], removedPermissions: [], areas };
}

function user(p: Omit<ClientUser, "history"> & { history?: ClientUser["history"] }): ClientUser {
  return { history: [], ...p };
}

const users: ClientUser[] = [
  user({
    id: "u-001",
    name: "Marcos A. Teles",
    document: "052.114.398-10",
    documentKind: "CPF",
    qualification: "Advogado(a) — atuando em processo judicial",
    barId: "OAB/SE 8.812",
    phone: "(79) 99812-4410",
    email: "marcos.teles@escritorio.adv.br",
    registeredAt: "2026-02-11",
    status: "active",
    validationDocuments: ["carteira_OAB_frente_verso.pdf"],
    logins: [
      login("2026-11-12T19:02:11", "191.34.112.204"),
      login("2026-11-03T10:45:30", "191.34.112.204"),
      login("2026-09-07T14:10:51", "191.34.112.204"),
    ],
  }),
  user({
    id: "u-002",
    name: "Escritório Ferraz & Lima",
    document: "31.402.887/0001-00",
    documentKind: "CNPJ",
    qualification: "Advogado(a) — atuando em processo judicial",
    barId: "OAB/SE 1.204 (sociedade)",
    phone: "(79) 3211-4580",
    email: "contato@ferrazlima.adv.br",
    registeredAt: "2025-11-28",
    status: "active",
    validationDocuments: ["contrato_social.pdf", "registro_sociedade_OAB.pdf"],
    logins: [login("2026-11-03T09:12:40", "177.21.40.88"), login("2026-10-14T16:20:05", "177.21.40.88")],
  }),
  user({
    id: "u-003",
    name: "Renata Coutinho",
    document: "819.337.205-72",
    documentKind: "CPF",
    qualification: "Parte em processo judicial, sem advogado constituído",
    barId: "",
    phone: "(79) 98140-2290",
    email: "renata.coutinho@email.com.br",
    registeredAt: "2026-09-06",
    status: "active",
    validationDocuments: ["CNH_frente_verso.pdf"],
    logins: [login("2026-11-10T21:14:09", "200.17.88.15"), login("2026-10-28T08:40:12", "200.17.88.15")],
  }),
  user({
    id: "u-004",
    name: "José Everton Bispo",
    document: "044.619.885-51",
    documentKind: "CPF",
    qualification: "Advogado(a) — consulta extrajudicial",
    barId: "OAB/SE 5.390",
    phone: "(79) 99140-2231",
    email: "everton.bispo@adv.br",
    registeredAt: "2026-05-19",
    status: "active",
    validationDocuments: ["carteira_OAB.pdf"],
    logins: [login("2026-11-12T11:30:00", "138.97.10.201")],
  }),
  user({
    id: "u-005",
    name: "Cartório 2º Ofício — Itabaiana",
    document: "13.118.470/0001-40",
    documentKind: "CNPJ",
    qualification: "Empresa — verificação interna de documentos",
    barId: "",
    phone: "(79) 3431-2200",
    email: "segundooficio@cartorioitabaiana.com.br",
    registeredAt: "2026-03-02",
    status: "active",
    validationDocuments: ["ato_delegacao.pdf", "documento_tabeliao.pdf"],
    logins: [login("2026-11-05T15:02:48", "45.170.12.77")],
  }),
  user({
    id: "u-006",
    name: "Cooperativa Agreste Crédito",
    document: "22.905.331/0001-87",
    documentKind: "CNPJ",
    qualification: "Empresa — verificação interna de documentos",
    barId: "",
    phone: "(79) 3302-7781",
    email: "juridico@agrestecredito.coop.br",
    registeredAt: "2026-06-23",
    status: "active",
    validationDocuments: ["estatuto_social.pdf", "ata_eleicao_diretoria.pdf"],
    logins: [login("2026-11-10T09:01:33", "189.45.3.120")],
  }),
  user({
    id: "u-007",
    name: "Patrícia Lemos Andrade",
    document: "371.280.954-03",
    documentKind: "CPF",
    qualification: "Advogado(a) — consulta extrajudicial",
    barId: "OAB/BA 41.277",
    phone: "(71) 99620-1184",
    email: "patricia.andrade@lemosadv.com.br",
    registeredAt: "2026-11-11",
    status: "pendingValidation",
    validationDocuments: ["carteira_OAB_BA.pdf"],
    logins: [login("2026-11-11T18:22:19", "179.191.4.33")],
  }),
  user({
    id: "u-008",
    name: "Helena Duarte Rocha",
    document: "618.044.127-90",
    documentKind: "CPF",
    qualification: "Parte em processo judicial, sem advogado constituído",
    barId: "",
    phone: "(79) 99003-5521",
    email: "helena.rocha@email.com.br",
    registeredAt: "2026-07-30",
    status: "suspended",
    validationDocuments: ["RG_frente_verso.jpg"],
    logins: [login("2026-08-14T12:00:41", "170.80.22.9")],
  }),
];

/** [name, type, size, minutes after sending] */
type RawFile = [string, FileType, string, number];

interface RawRevision {
  issuedAt: string;
  conclusion: ReportConclusion;
  headline: string;
  section: { key: string; body: string };
  justification: string;
}

interface RawCase {
  id: string;
  userId: string;
  service: ServiceKey;
  specialty: SpecialtyKey;
  signatures: number | null;
  urgent: boolean;
  amount?: number;
  sentAt: string;
  ip: string;
  status: CaseStatus;
  expert: string;
  lawsuit: string;
  paymentMethod: PaymentMethod | null;
  files: RawFile[];
  report?: { id: string; issuedAt: string; conclusion: ReportConclusion; revision?: RawRevision };
}

const JOSE = "José Barbosa Silva Neto";
const ANA = "Ana Souza Prado";

const rawCases: RawCase[] = [
  {
    id: "VD-1020",
    userId: "u-001",
    service: "report",
    specialty: "grafotecnica",
    signatures: 1,
    urgent: false,
    sentAt: "2026-08-18T10:04:12",
    ip: "191.34.112.204",
    status: "delivered",
    expert: JOSE,
    lawsuit: "8000419-12.2026.8.25.0001 — 1ª Vara Cível de Aracaju/SE",
    paymentMethod: "pix",
    files: [
      ["nota_promissoria_2024.pdf", "questioned", "1,2 MB", 2],
      ["contrato_locacao_2021.pdf", "standard", "2,6 MB", 4],
      ["rg_copia_autenticada.jpg", "standard", "0,9 MB", 5],
    ],
    report: {
      id: "L-2026-020",
      issuedAt: "2026-08-28T16:40:00",
      conclusion: "inconclusive",
      revision: {
        issuedAt: "2026-09-04T11:20:00",
        conclusion: "negative",
        headline: "Escrita divergente dos padrões",
        section: {
          key: "limitacoes",
          body: "O exame do documento original, entregue depois da primeira versão, permitiu medir a pressão e a velocidade do traço. A limitação da cópia digital deixou de existir.",
        },
        justification: "Exame do documento original, entregue em cartório depois da primeira emissão.",
      },
    },
  },
  {
    id: "VD-1021",
    userId: "u-001",
    service: "report",
    specialty: "previdenciario",
    signatures: null,
    urgent: false,
    amount: 1200,
    sentAt: "2026-08-20T09:12:40",
    ip: "191.34.112.204",
    status: "delivered",
    expert: CALCULOS,
    lawsuit: "",
    paymentMethod: "pix",
    files: [
      ["extrato_previdenciario_2026.pdf", "questioned", "0,8 MB", 2],
      ["carteira_trabalho_digital.pdf", "questioned", "1,1 MB", 3],
      ["ppp_periodo_insalubre.pdf", "standard", "0,6 MB", 5],
    ],
    report: { id: "L-2026-021", issuedAt: "2026-08-30T15:10:00", conclusion: "positive" },
  },
  {
    id: "VD-1025",
    userId: "u-007",
    service: "report",
    specialty: "contabil",
    signatures: null,
    urgent: false,
    amount: 1800,
    sentAt: "2026-08-24T11:02:10",
    ip: "200.98.14.77",
    status: "delivered",
    expert: CALCULOS,
    lawsuit: "8002145-33.2026.8.25.0001 — 3ª Vara Cível de Aracaju/SE",
    paymentMethod: "bankSlip",
    files: [
      ["balancos_2023_2025.pdf", "questioned", "4,2 MB", 3],
      ["livro_razao_2024.xlsx", "questioned", "2,8 MB", 4],
      ["extratos_bancarios.pdf", "standard", "3,6 MB", 6],
    ],
    report: { id: "L-2026-025", issuedAt: "2026-09-10T17:20:00", conclusion: "negative" },
  },
  {
    id: "VD-1029",
    userId: "u-003",
    service: "report",
    specialty: "ambiental",
    signatures: null,
    urgent: false,
    amount: 2400,
    sentAt: "2026-09-01T08:40:00",
    ip: "187.11.92.30",
    status: "delivered",
    expert: AMBIENTAL,
    lawsuit: "8004410-08.2026.8.25.0034 — Vara Única de Itaporanga d'Ajuda/SE",
    paymentMethod: "pix",
    files: [
      ["auto_infracao_2026.pdf", "questioned", "1,3 MB", 2],
      ["imagens_satelite_2024_2026.zip", "questioned", "18,4 MB", 5],
      ["licenca_operacao.pdf", "standard", "0,9 MB", 7],
    ],
    report: { id: "L-2026-029", issuedAt: "2026-09-24T14:00:00", conclusion: "positive" },
  },
  {
    id: "VD-1027",
    userId: "u-004",
    service: "report",
    specialty: "medica",
    signatures: null,
    amount: 650,
    urgent: false,
    sentAt: "2026-08-25T15:31:02",
    ip: "138.97.10.201",
    status: "delivered",
    expert: MEDICA,
    lawsuit: "",
    paymentMethod: "card",
    files: [
      ["prontuario_2023_2026.pdf", "questioned", "1,6 MB", 2],
      ["ressonancia_ombro_direito.pdf", "questioned", "0,7 MB", 3],
      ["atestados_afastamento.pdf", "standard", "3,4 MB", 6],
      ["laudo_ortopedico_2025.pdf", "standard", "2,1 MB", 7],
    ],
    report: { id: "L-2026-027", issuedAt: "2026-09-02T11:15:00", conclusion: "positive" },
  },
  {
    id: "VD-1031",
    userId: "u-006",
    service: "report",
    specialty: "grafotecnica",
    signatures: 1,
    urgent: false,
    sentAt: "2026-09-12T09:20:44",
    ip: "189.45.3.120",
    status: "delivered",
    expert: JOSE,
    lawsuit: "",
    paymentMethod: "pix",
    files: [
      ["cedula_credito_rural.pdf", "questioned", "5,2 MB", 3],
      ["ficha_cadastral_associado.pdf", "standard", "1,1 MB", 5],
      ["declaracao_residencia.pdf", "standard", "0,8 MB", 6],
    ],
    report: { id: "L-2026-031", issuedAt: "2026-09-25T17:05:00", conclusion: "negative" },
  },
  {
    id: "VD-1033",
    userId: "u-002",
    service: "report",
    specialty: "pjecalc",
    signatures: null,
    amount: 1030,
    urgent: false,
    sentAt: "2026-09-16T13:48:20",
    ip: "177.21.40.88",
    status: "delivered",
    expert: CALCULOS,
    lawsuit: "0000512-47.2026.5.20.0001 — 1ª Vara do Trabalho de Aracaju/SE",
    paymentMethod: "bankSlip",
    files: [
      ["sentenca_e_acordao.pdf", "questioned", "6,8 MB", 4],
      ["planilha_reclamante.xlsx", "standard", "4,0 MB", 7],
      ["fichas_financeiras.pdf", "standard", "1,9 MB", 8],
      ["cartoes_ponto_2022_2024.pdf", "test", "2,7 MB", 10],
    ],
    report: { id: "L-2026-033", issuedAt: "2026-10-08T15:22:00", conclusion: "inconclusive" },
  },
  {
    id: "VD-1036",
    userId: "u-006",
    service: "report",
    specialty: "digital",
    signatures: null,
    amount: 975,
    urgent: true,
    sentAt: "2026-09-18T08:05:51",
    ip: "189.45.3.120",
    status: "delivered",
    expert: DIGITAL,
    lawsuit: "",
    paymentMethod: "pix",
    files: [
      ["exportacao_conversa.zip", "questioned", "2,2 MB", 3],
      ["imagens_conversa.zip", "standard", "1,4 MB", 4],
      ["termo_coleta_aparelho.pdf", "standard", "3,1 MB", 5],
    ],
    report: { id: "L-2026-036", issuedAt: "2026-10-21T10:48:00", conclusion: "positive" },
  },
  {
    id: "VD-1038",
    userId: "u-005",
    service: "report",
    specialty: "documentoscopia",
    signatures: 5,
    urgent: false,
    sentAt: "2026-09-05T16:55:09",
    ip: "45.170.12.77",
    status: "delivered",
    expert: JOSE,
    lawsuit: "",
    paymentMethod: "bankSlip",
    files: [
      ["escritura_compra_venda_livro42.pdf", "questioned", "9,6 MB", 5],
      ["ficha_firma_outorgante.jpg", "standard", "1,3 MB", 7],
      ["ficha_firma_outorgado.jpg", "standard", "1,2 MB", 8],
      ["procuracao_livro17.pdf", "standard", "4,4 MB", 9],
    ],
    report: { id: "L-2026-038", issuedAt: "2026-11-04T14:30:00", conclusion: "negative" },
  },
  {
    id: "VD-1039",
    userId: "u-004",
    service: "questions",
    specialty: "medica",
    signatures: null,
    urgent: false,
    amount: 450,
    sentAt: "2026-11-11T09:20:37",
    ip: "138.97.10.201",
    status: "insufficient",
    expert: "",
    lawsuit: "0002210-08.2026.8.25.0034 — Vara Única de Itaporanga/SE",
    paymentMethod: null,
    files: [["peticao_inicial.pdf", "questioned", "1,8 MB", 3]],
  },
  {
    id: "VD-1040",
    userId: "u-003",
    service: "report",
    specialty: "grafotecnica",
    signatures: 1,
    urgent: false,
    sentAt: "2026-11-11T14:03:15",
    ip: "200.17.88.15",
    status: "triage",
    expert: "",
    lawsuit: "",
    paymentMethod: "bankSlip",
    files: [
      ["recibo_aluguel_marco.jpg", "questioned", "0,6 MB", 2],
      ["carteira_trabalho_assinatura.jpg", "standard", "0,9 MB", 4],
    ],
  },
  {
    id: "VD-1041",
    userId: "u-002",
    service: "counterExam",
    specialty: "digital",
    signatures: null,
    urgent: false,
    amount: 850,
    sentAt: "2026-11-12T09:47:28",
    ip: "177.21.40.88",
    status: "paid",
    expert: "",
    lawsuit: "8002918-71.2026.8.25.0001 — 3ª Vara Cível de Aracaju/SE",
    paymentMethod: "pix",
    files: [
      ["laudo_perito_juizo.pdf", "questioned", "7,7 MB", 3],
      ["pranchas_fotograficas.pdf", "questioned", "12,4 MB", 6],
    ],
  },
  {
    id: "VD-1042",
    userId: "u-001",
    service: "report",
    specialty: "grafotecnica",
    signatures: 3,
    urgent: false,
    sentAt: "2026-09-07T14:12:03",
    ip: "191.34.112.204",
    status: "examination",
    expert: JOSE,
    lawsuit: "8001234-55.2026.8.25.0001 — 3ª Vara Cível de Aracaju/SE",
    paymentMethod: "pix",
    files: [
      ["contrato_assinado_pg3.pdf", "questioned", "4,1 MB", 1.63],
      ["procuracao_2022.pdf", "standard", "2,3 MB", 3.1],
      ["ficha_assinatura_banco.jpg", "standard", "1,8 MB", 3.1],
      ["peca_teste_coletada.pdf", "test", "3,0 MB", 4.82],
    ],
  },
  {
    id: "VD-1043",
    userId: "u-005",
    service: "report",
    specialty: "documentoscopia",
    signatures: 4,
    urgent: false,
    sentAt: "2026-11-10T10:12:40",
    ip: "45.170.12.77",
    status: "examination",
    expert: ANA,
    lawsuit: "",
    paymentMethod: "card",
    files: [
      ["testamento_publico_1998.pdf", "questioned", "3,9 MB", 4],
      ["ficha_firma_testador.jpg", "standard", "1,1 MB", 6],
      ["procuracao_1996.pdf", "standard", "2,0 MB", 7],
    ],
  },
  {
    id: "VD-1044",
    userId: "u-002",
    service: "report",
    specialty: "grafotecnica",
    signatures: 2,
    urgent: true,
    sentAt: "2026-11-11T08:22:18",
    ip: "177.21.40.88",
    status: "examination",
    expert: JOSE,
    lawsuit: "8004102-33.2026.8.25.0001 — 7ª Vara Cível de Aracaju/SE",
    paymentMethod: "card",
    files: [
      ["aditivo_contratual.pdf", "questioned", "2,8 MB", 3],
      ["contrato_original_2018.pdf", "standard", "5,1 MB", 5],
      ["peca_teste_representante.pdf", "test", "2,3 MB", 8],
    ],
  },
  {
    id: "VD-1045",
    userId: "u-005",
    service: "report",
    specialty: "papiloscopia",
    signatures: 3,
    urgent: false,
    sentAt: "2026-10-20T11:40:05",
    ip: "45.170.12.77",
    status: "triage",
    expert: "",
    lawsuit: "",
    paymentMethod: "bankSlip",
    files: [
      ["substabelecimento.pdf", "questioned", "1,4 MB", 3],
      ["ficha_firma_advogado.jpg", "standard", "0,8 MB", 5],
    ],
  },
  {
    id: "VD-1046",
    userId: "u-001",
    service: "counterExam",
    specialty: "civel",
    signatures: null,
    urgent: false,
    amount: 850,
    sentAt: "2026-09-05T10:22:47",
    ip: "191.34.112.204",
    status: "insufficient",
    expert: "",
    lawsuit: "8001190-21.2026.8.25.0001 — 2ª Vara Cível de Aracaju/SE",
    paymentMethod: null,
    files: [["laudo_impugnado.pdf", "questioned", "6,3 MB", 4]],
  },
  {
    id: "VD-1047",
    userId: "u-003",
    service: "report",
    specialty: "grafotecnica",
    signatures: 2,
    urgent: false,
    sentAt: "2026-11-10T08:44:30",
    ip: "200.17.88.15",
    status: "examination",
    expert: ANA,
    lawsuit: "0003391-55.2026.8.25.0084 — Juizado Especial Cível de Aracaju/SE",
    paymentMethod: "pix",
    files: [
      ["contrato_emprestimo.pdf", "questioned", "2,5 MB", 3],
      ["rg_e_cpf.jpg", "standard", "0,7 MB", 4],
      ["declaracao_ir_2024.pdf", "standard", "1,9 MB", 6],
    ],
  },
  {
    id: "VD-1048",
    userId: "u-002",
    service: "questions",
    specialty: "previdenciario",
    signatures: null,
    urgent: false,
    amount: 450,
    sentAt: "2026-11-11T10:15:12",
    ip: "177.21.40.88",
    status: "paid",
    expert: "",
    lawsuit: "8004877-90.2026.8.25.0001 — 4ª Vara Cível de Aracaju/SE",
    paymentMethod: "pix",
    files: [["decisao_nomeacao_perito.pdf", "questioned", "0,9 MB", 2]],
  },
  {
    id: "VD-1049",
    userId: "u-006",
    service: "report",
    specialty: "documentoscopia",
    signatures: 1,
    urgent: true,
    sentAt: "2026-11-11T16:05:00",
    ip: "189.45.3.120",
    status: "triage",
    expert: "",
    lawsuit: "",
    paymentMethod: "pix",
    files: [
      ["termo_adesao_consorcio.pdf", "questioned", "1,7 MB", 3],
      ["ficha_cadastral_2023.pdf", "standard", "1,0 MB", 5],
    ],
  },
  {
    id: "VD-1050",
    userId: "u-004",
    service: "report",
    specialty: "grafotecnica",
    signatures: 3,
    urgent: false,
    sentAt: "2026-11-12T11:30:48",
    ip: "138.97.10.201",
    status: "triage",
    expert: "",
    lawsuit: "",
    paymentMethod: "bankSlip",
    files: [
      ["recibos_pagamento_3vias.pdf", "questioned", "2,9 MB", 4],
      ["contrato_honorarios.pdf", "standard", "1,5 MB", 6],
    ],
  },
];

/** Case VD-1042 keeps the exact timestamps shown in the prototypes. */
const FIXED_RECEIVED_AT: Record<string, string[]> = {
  "VD-1042": ["2026-09-07T14:13:41", "2026-09-07T14:15:09", "2026-09-07T14:15:09", "2026-09-07T14:16:52"],
};

const CLIENT_NOTES: Record<string, string> = {
  "VD-1046":
    "A triagem identificou que o laudo impugnado foi enviado sem a memória de cálculo completa. Envie o arquivo complementar para que o exame prossiga — nenhum valor foi cobrado até a complementação.",
};

function buildCasesAndFiles() {
  const reportPdfs: Record<string, Uint8Array> = {};
  const files: CaseFile[] = [];
  const cases: CaseRecord[] = [];
  const reports: ExpertReport[] = [];

  for (const raw of rawCases) {
    const fileIds: string[] = [];
    const addFile = (f: Omit<CaseFile, "sha256" | "currentHash">) => {
      const sha = fakeHash(f.id + f.name);
      files.push({ ...f, sha256: sha, currentHash: sha });
      fileIds.push(f.id);
      return f;
    };
    raw.files.forEach(([name, type, size, minutes], i) => {
      addFile({
        id: `a-${raw.id}-${i + 1}`,
        caseId: raw.id,
        name,
        type,
        size,
        receivedAt: FIXED_RECEIVED_AT[raw.id]?.[i] ?? addMinutes(raw.sentAt, minutes),
      });
    });
    const examined = fileIds.slice();
    const record: CaseRecord = {
      id: raw.id,
      userId: raw.userId,
      service: raw.service,
      specialty: raw.specialty,
      signatures: raw.signatures,
      urgent: raw.urgent,
      amount: raw.amount ?? priceForSignatures(raw.signatures, raw.urgent) ?? 0,
      sentAt: raw.sentAt,
      ip: raw.ip,
      status: raw.status,
      expert: raw.expert,
      lawsuit: raw.lawsuit,
      paymentMethod: raw.paymentMethod,
      fileIds,
      custody: [],
      clientNote: CLIENT_NOTES[raw.id],
      deliveredAt: raw.report?.issuedAt,
    };
    cases.push(record);
    if (raw.report) {
      const report: ExpertReport = {
        id: raw.report.id,
        caseId: raw.id,
        requester: users.find((u) => u.id === raw.userId)!.name,
        expert: raw.expert,
        issuedAt: raw.report.issuedAt,
        examinedFileIds: examined,
        versions: [],
      };
      reports.push(report);
      const license = team.find((m) => m.name === raw.expert)?.license ?? "";
      const addVersion = (version: Omit<ReportVersion, "fileId" | "number">) => {
        const number = report.versions.length + 1;
        const full: ReportVersion = { ...version, number, fileId: `a-${raw.id}-laudo-v${number}` };
        const previous = report.versions.at(-1);
        report.versions.push(full);
        const bytes = buildReportPdf(
          toPdfDocument({ report, version: full, record, expertLicense: license, previous }),
        );
        const sha = sha256(bytes);
        files.push({
          id: full.fileId,
          caseId: raw.id,
          name: `laudo_${report.id}_v${number}.pdf`,
          type: "report",
          size: formatBytes(bytes.length),
          receivedAt: full.issuedAt,
          sha256: sha,
          currentHash: sha,
        });
        fileIds.push(full.fileId);
        reportPdfs[full.fileId] = bytes;
      };
      const v1 = {
        conclusion: raw.report.conclusion,
        content: draftContent(raw.service, raw.specialty, raw.report.conclusion),
      };
      addVersion({ issuedAt: raw.report.issuedAt, issuedBy: raw.expert, ...v1 });
      const rev = raw.report.revision;
      if (rev) {
        // The reviewed version is written for its own conclusion, then carries the expert's own words.
        const revised = draftContent(raw.service, raw.specialty, rev.conclusion);
        const content: ReportContent = {
          ...revised,
          headline: rev.headline,
          degree: revised.degree ? "moderate" : undefined,
          sections: revised.sections.map((sec) =>
            sec.key === rev.section.key ? { ...sec, body: rev.section.body } : sec,
          ),
        };
        const v2 = { conclusion: rev.conclusion, content };
        addVersion({
          issuedAt: rev.issuedAt,
          issuedBy: raw.expert,
          ...v2,
          justification: rev.justification,
          changes: diffReport(v1, v2, raw.specialty),
        });
      }
    }
  }

  // Demo: one standard of VD-1031 whose current hash diverges from the registered one.
  const diverging = files.find((f) => f.name === "declaracao_residencia.pdf");
  if (diverging) diverging.currentHash = fakeHash("alterado-declaracao");

  const fileById = new Map(files.map((f) => [f.id, f]));
  for (const c of cases) {
    const owner = users.find((u) => u.id === c.userId)!;
    const ip = maskIp(c.ip, 1);
    if (c.id === "VD-1042") {
      c.custody = [
        { at: "2026-09-07T14:12:03", text: `Cadastro do caso — IP ${ip} — ${owner.name}` },
        { at: "2026-09-07T14:13:41", text: `Upload de contrato_assinado_pg3.pdf — hash calculado — IP ${ip}` },
        { at: "2026-09-07T14:15:09", text: `Upload de 2 padrões de confronto — hashes calculados — IP ${ip}` },
        { at: "2026-09-07T14:16:52", text: `Upload de peça de teste — hash calculado — IP ${ip}` },
        { at: "2026-09-07T14:18:00", text: "Pagamento confirmado — Pix — deferimento da triagem" },
        { at: "2026-09-07T15:02:17", text: `Caso atribuído ao perito ${JOSE}` },
        { at: "2026-09-08T09:30:44", text: "Início do exame — acesso aos arquivos-fonte registrado" },
      ];
      continue;
    }
    const events = [{ at: c.sentAt, text: `Cadastro do caso — IP ${ip} — ${owner.name}` }];
    const originals = c.fileIds.map((id) => fileById.get(id)!).filter((f) => f.type !== "report");
    originals.forEach((f) =>
      events.push({ at: f.receivedAt, text: `Upload de ${f.name} — hash SHA-256 calculado — IP ${ip}` }),
    );
    const last = originals.length ? originals[originals.length - 1].receivedAt : c.sentAt;
    if (c.status === "insufficient") {
      events.push({
        at: addMinutes(last, 95),
        text: "Triagem: material insuficiente — cliente notificado; nenhum valor cobrado",
      });
    } else if (c.status === "triage") {
      events.push({ at: addMinutes(last, 3), text: "Caso em triagem — aguardando confirmação do pagamento" });
    } else {
      events.push({
        at: addMinutes(last, 6),
        text: `Pagamento confirmado — ${PAYMENT_METHOD_LABELS[c.paymentMethod!]} — deferimento da triagem`,
      });
      if (c.expert) {
        events.push({ at: addMinutes(last, 50), text: `Caso atribuído ao perito ${c.expert}` });
        events.push({ at: addMinutes(last, 60 * 20), text: "Início do exame — acesso aos arquivos-fonte registrado" });
      }
    }
    const report = reports.find((r) => r.caseId === c.id);
    if (report) {
      events.push({
        at: report.issuedAt,
        text: `Laudo ${report.id} emitido e assinado digitalmente — hash do PDF registrado`,
      });
      report.versions.slice(1).forEach((v) => {
        events.push({
          at: addMinutes(v.issuedAt, -25),
          text: `Revisão do laudo ${report.id} iniciada por ${v.issuedBy}`,
        });
        events.push({
          at: v.issuedAt,
          text: `Laudo ${report.id} revisado — versão ${v.number} por ${v.issuedBy}. Justificativa: ${v.justification}`,
        });
      });
    }
    c.custody = events;
  }
  return { cases, files, reports, reportPdfs };
}

type RawPayment = [
  string,
  string,
  string,
  ServiceKey,
  number | null,
  boolean,
  string,
  PaymentMethod,
  PaymentStatus,
  number?,
];

const rawPayments: RawPayment[] = [
  ["F-301", "VD-0952", "u-002", "report", 2, false, "2026-06-04", "pix", "paid"],
  ["F-302", "VD-0958", "u-005", "report", 5, false, "2026-06-17", "bankSlip", "paid"],
  ["F-303", "VD-0961", "u-004", "report", 1, false, "2026-06-26", "card", "paid"],
  ["F-304", "VD-0974", "u-002", "report", 3, false, "2026-07-03", "pix", "paid"],
  ["F-305", "VD-0979", "u-008", "report", 1, false, "2026-07-11", "pix", "paid"],
  ["F-306", "VD-0985", "u-006", "report", 4, false, "2026-07-22", "card", "paid"],
  ["F-307", "VD-0990", "u-004", "questions", null, false, "2026-07-29", "bankSlip", "paid", 450],
  ["F-308", "VD-1019", "u-002", "report", 6, false, "2026-08-12", "pix", "paid"],
  ["F-309", "VD-1020", "u-001", "report", 1, false, "2026-08-18", "pix", "paid"],
  ["F-310", "VD-1023", "u-008", "report", 1, false, "2026-08-20", "card", "refunded"],
  ["F-311", "VD-1027", "u-004", "report", null, false, "2026-08-25", "card", "paid", 650],
  ["F-312", "VD-1038", "u-005", "report", 5, false, "2026-09-05", "bankSlip", "paid"],
  ["F-313", "VD-1034", "u-008", "report", 2, false, "2026-10-14", "card", "paid"],
  ["F-314", "VD-1040", "u-003", "report", 1, false, "2026-11-11", "bankSlip", "pending"],
  ["F-315", "VD-1041", "u-002", "counterExam", null, false, "2026-11-12", "pix", "paid", 850],
  ["F-316", "VD-1042", "u-001", "report", 3, false, "2026-09-07", "pix", "paid"],
  ["F-317", "VD-1031", "u-006", "report", 1, false, "2026-09-12", "pix", "paid"],
  ["F-318", "VD-1033", "u-002", "report", null, false, "2026-09-17", "bankSlip", "paid", 1030],
  ["F-319", "VD-1036", "u-006", "report", null, true, "2026-09-18", "pix", "paid", 975],
  ["F-320", "VD-1044", "u-002", "report", 2, true, "2026-11-11", "card", "paid"],
  ["F-321", "VD-1045", "u-005", "report", 3, false, "2026-10-20", "bankSlip", "overdue"],
  ["F-322", "VD-1047", "u-003", "report", 2, false, "2026-11-10", "pix", "paid"],
  ["F-323", "VD-1048", "u-002", "questions", null, false, "2026-11-11", "pix", "paid", 450],
  ["F-324", "VD-1043", "u-005", "report", 4, false, "2026-11-10", "card", "paid"],
  ["F-325", "VD-1049", "u-006", "report", 1, true, "2026-11-11", "pix", "pending"],
  ["F-326", "VD-1050", "u-004", "report", 3, false, "2026-11-12", "bankSlip", "pending"],
  ["F-327", "VD-1037", "u-004", "report", 3, false, "2026-10-28", "pix", "paid"],
  ["F-328", "VD-1021", "u-001", "report", null, false, "2026-08-20", "pix", "paid", 1200],
  ["F-329", "VD-1025", "u-007", "report", null, false, "2026-08-24", "bankSlip", "paid", 1800],
  ["F-330", "VD-1029", "u-003", "report", null, false, "2026-09-01", "pix", "paid", 2400],
];

const payments: Payment[] = rawPayments.map(
  ([id, caseId, userId, service, signatures, urgent, date, method, status, fixed]): Payment => ({
    id,
    caseId,
    userId,
    service,
    signatures,
    urgent,
    date,
    method,
    status,
    amount: fixed ?? priceForSignatures(signatures, urgent) ?? 0,
  }),
);

const requests: ChangeRequest[] = [
  {
    id: "P-201",
    userId: "u-001",
    type: "email",
    before: "marcos.teles@escritorio.adv.br",
    after: "marcos@telesadvocacia.adv.br",
    reason: "Saí do escritório anterior; o e-mail antigo será desativado no fim do mês.",
    attachment: null,
    createdAt: "2026-11-12T19:05:40",
    status: "pending",
  },
  {
    id: "P-202",
    userId: "u-003",
    type: "password",
    before: "",
    after: "",
    reason: "Não lembro a senha e a recuperação automática não chegou.",
    attachment: null,
    createdAt: "2026-11-12T21:16:02",
    status: "pending",
  },
  {
    id: "P-203",
    userId: "u-004",
    type: "phone",
    before: "(79) 99140-2231",
    after: "(79) 98877-0012",
    reason: "Troquei de número.",
    attachment: null,
    createdAt: "2026-11-11T10:02:55",
    status: "pending",
  },
  {
    id: "P-204",
    userId: "u-006",
    type: "name",
    before: "Cooperativa Agreste Crédito",
    after: "Cooperativa Agreste Crédito e Investimento",
    reason: "Alteração da razão social aprovada em assembleia.",
    attachment: "ata_assembleia_razao_social.pdf",
    createdAt: "2026-11-10T09:12:18",
    status: "pending",
  },
  {
    id: "P-205",
    userId: "u-007",
    type: "qualification",
    before: "Advogado(a) — consulta extrajudicial",
    after: "Advogado(a) — atuando em processo judicial",
    reason: "Fui constituída nos autos e vou juntar o laudo ao processo.",
    attachment: null,
    createdAt: "2026-11-12T08:40:31",
    status: "pending",
  },
  {
    id: "P-198",
    userId: "u-005",
    type: "phone",
    before: "(79) 3431-1100",
    after: "(79) 3431-2200",
    reason: "Novo PABX do cartório.",
    attachment: null,
    createdAt: "2026-10-02T13:20:00",
    status: "completed",
    decidedBy: "Carla Mendes",
    decidedAt: "2026-10-02T15:41:09",
  },
  {
    id: "P-196",
    userId: "u-008",
    type: "email",
    before: "helena.rocha@email.com.br",
    after: "h.rocha.adv@email.com",
    reason: "Novo e-mail.",
    attachment: null,
    createdAt: "2026-08-14T12:05:10",
    status: "refused",
    decidedBy: JOSE,
    decidedAt: "2026-08-15T09:30:22",
    refusalReason:
      "Pedido feito a partir de acesso não reconhecido; titular não confirmou a identidade pelo telefone cadastrado.",
  },
  // Client-area demo history (already decided)
  {
    id: "P-174",
    userId: "u-001",
    type: "phone",
    before: "(79) 3214-0099",
    after: "(79) 99812-4410",
    reason: "Prefiro contato pelo celular com WhatsApp.",
    attachment: null,
    createdAt: "2026-05-06T09:14:00",
    status: "completed",
    decidedBy: "Carla Mendes",
    decidedAt: "2026-05-06T11:02:00",
  },
];

const accessLog: AccessLogEntry[] = [
  {
    at: "2026-08-15T09:30:22",
    actor: JOSE,
    role: "owner",
    action: "Pedido recusado",
    detail: "P-196 · E-mail (login) · Helena Duarte Rocha",
    ip: "10.0.**.12",
  },
  {
    at: "2026-08-15T09:33:40",
    actor: JOSE,
    role: "owner",
    action: "Conta suspensa",
    detail: "Helena Duarte Rocha",
    ip: "10.0.**.12",
  },
  {
    at: "2026-09-08T09:30:44",
    actor: JOSE,
    role: "owner",
    action: "Acesso a arquivo-fonte",
    detail: "VD-1042 · 4 arquivos",
    ip: "10.0.**.12",
  },
  {
    at: "2026-10-02T15:41:09",
    actor: "Carla Mendes",
    role: "support",
    action: "Pedido aprovado",
    detail: "P-198 · Telefone · Cartório 2º Ofício — Itabaiana",
    ip: "10.0.**.31",
  },
  {
    at: "2026-10-21T10:48:00",
    actor: ANA,
    role: "expert",
    action: "Laudo emitido",
    detail: "L-2026-036 · VD-1036",
    ip: "10.0.**.27",
  },
  {
    at: "2026-11-04T14:30:00",
    actor: JOSE,
    role: "owner",
    action: "Laudo emitido",
    detail: "L-2026-038 · VD-1038",
    ip: "10.0.**.12",
  },
  {
    at: "2026-11-10T15:20:11",
    actor: "Rafael Tavares",
    role: "finance",
    action: "Pagamento confirmado",
    detail: "F-324 · VD-1043 · Cartão de crédito",
    ip: "10.0.**.44",
  },
  {
    at: "2026-11-12T09:40:02",
    actor: "Carla Mendes",
    role: "support",
    action: "Download de original",
    detail: "termo_adesao_consorcio.pdf · VD-1049",
    ip: "10.0.**.31",
  },
  { at: "2026-11-12T17:31:44", actor: ANA, role: "expert", action: "Login no painel", detail: "—", ip: "10.0.**.27" },
  {
    at: "2026-11-13T08:10:02",
    actor: "Carla Mendes",
    role: "support",
    action: "Login no painel",
    detail: "—",
    ip: "10.0.**.31",
  },
  { at: "2026-11-13T08:52:10", actor: JOSE, role: "owner", action: "Login no painel", detail: "—", ip: "10.0.**.12" },
];

export function createSeedDatabase(): Database {
  const { cases, files, reports, reportPdfs } = buildCasesAndFiles();

  const byId = (id: string) => users.find((u) => u.id === id)!;
  byId("u-005").history.push({
    at: "2026-10-02T15:41:09",
    field: "Telefone",
    before: "(79) 3431-1100",
    after: "(79) 3431-2200",
    requestId: "P-198",
    decidedBy: "Carla Mendes",
    result: "Aprovado",
    reason: "Novo PABX do cartório.",
  });
  byId("u-008").history.push(
    {
      at: "2026-08-15T09:30:22",
      field: "E-mail (login)",
      before: "helena.rocha@email.com.br",
      after: "h.rocha.adv@email.com",
      requestId: "P-196",
      decidedBy: JOSE,
      result: "Recusado",
      reason: "Titular não confirmou a identidade pelo telefone cadastrado.",
    },
    {
      at: "2026-08-15T09:33:40",
      field: "Situação da conta",
      before: "Ativo",
      after: "Suspenso",
      requestId: "—",
      decidedBy: JOSE,
      result: "Aplicado",
      reason: "Tentativa de alteração de login sem confirmação do titular.",
    },
  );

  return { ...structuredClone({ team, users, cases, files, reports, payments, requests, accessLog }), reportPdfs };
}
