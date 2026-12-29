import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  search: "Pesquisar por fornecedor, e-mail, número ou valor",
  page: "Página",
  noMatches: "Nenhum comprovante corresponde à pesquisa.",
  taxPending:
    "O valor do imposto do fornecedor é desconhecido. Confirme o valor no documento antes de registrar o recebimento ou fazer o lançamento desta conta.",
  confirmTax: "Confirmar imposto do fornecedor",
  confirmTaxHint:
    "Informe zero apenas se o documento do fornecedor confirmar que não houve imposto.",
  title: "Contas de fornecedores por e-mail",
  description:
    "Revise faturas e recibos e abra as contas de fornecedores vinculadas.",
  tag: "Faturas por e-mail",
  company: "Empresa",
  selectCompany: "Selecione uma empresa",
  empty: "Nenhum recibo para revisar.",
  vendor: "Fornecedor",
  reference: "Número do documento",
  date: "Data do documento",
  currency: "Moeda",
  gross: "Valor bruto",
  tax: "Valor do imposto",
  ready: "Pronto para registrar",
  review: "Precisa de revisão",
  posted: "Conta vinculada",
  missingFields: "Não foi possível identificar todos os campos obrigatórios",
  conflictingDocuments:
    "Os dados do documento divergem de outro documento ou conta.",
  unsupportedContent: "Anexo incompleto ou incompatível",
  aiReviewRequested: "Revisão assistida solicitada",
  evidence: "Ver comprovante",
  file: "Arquivo",
  approve: "Salvar rascunho da conta",
  approveTitle: "Revisar recibo",
  manual:
    "Consulte o anexo e informe o número do documento do fornecedor, a data, a moeda e os totais.",
  openBill: "Abrir conta",
  createBill: "Registrar conta",
  back: "Voltar",
  syncTitle: "Ler caixa de e-mail de fornecedores",
  syncDescription:
    "Examine a pasta configurada e crie rascunhos de contas a partir de documentos completos e confiáveis.",
  previewScan: "Conferir prévia da caixa de e-mail",
  applyScan: "Examinar e salvar rascunhos",
  newDraftCount: "Possíveis novos rascunhos",
  existingCount: "Já vinculados ou registrados",
  dryRun: "Só visualizar a prévia",
  limit: "Limite de mensagens",
  scanned: "Examinados",
  readyCount: "Possíveis rascunhos",
  linkedCount: "Contas vinculadas",
  reviewCount: "Precisam de revisão",
  persisted: "Salvos",
  skipped: "Ignorados",
  flagged: "Sinalizados",
  attachmentDescription:
    "Baixe a fatura ou o recibo original do fornecedor anexado ao e-mail revisado.",
  attachmentTitle: "Baixar comprovante",
  download: "Baixar",
  errors: {
    disabled: "A caixa de e-mail de contas está desativada nesta sessão.",
    configuration: "Confira a caixa de e-mail e os vínculos com fornecedores.",
    read: "Não foi possível concluir a solicitação à caixa de e-mail.",
    forbidden: "Você não tem acesso aos comprovantes desta empresa.",
    fields: "Preencha os campos que faltam no documento.",
    conflict: "O recibo mudou ou conflita com uma conta de fornecedor.",
    conflictReasons: {
      billDeleted: "A fatura criada a partir deste recibo foi eliminada.",
      taxMismatch:
        "O imposto confirmado difere do imposto da fatura registada.",
      noBillYet:
        "Este recibo ainda não tem fatura. Aprove-o primeiro e depois confirme o imposto.",
      needsReview:
        "Este recibo precisa de revisão antes de se tornar uma fatura.",
    },
  },
  success: {
    title: "Solicitação à caixa de e-mail concluída",
    description: "Você já pode revisar o resultado.",
  },
  billDescription: "Fatura do fornecedor recebida por e-mail",
  fileIndex: "Número do arquivo",
  reasonsTitle: "Por que o e-mail não foi lido",
  noticesTitle: "Vale conferir",
  blocked: "A leitura de faturas por e-mail está bloqueada. {{reasons}}",
  reasons: {
    notProduction: "A caixa só é lida no servidor de produção.",
    intakeDisabled:
      "A leitura de faturas por e-mail está desligada neste servidor (THEA_MAIL_BILLS_ENABLED).",
    mailboxMissing:
      "Faltam os dados de acesso à caixa (THEA_MAIL_ADDRESS, THEA_MAIL_HOST, THEA_MAIL_PASSWORD).",
    actorMissing:
      "Nenhum usuário foi definido para ler o e-mail (THEA_MAIL_BILLS_ACTOR).",
    actorMismatch: "A leitura roda com um usuário definido, e não é você.",
    noBindings:
      "Nenhum fornecedor tem remetente de e-mail ainda. Adicione na página do fornecedor.",
    noCostBindings:
      "Nenhum fornecedor de serviços tem remetente com tipo de documento de custo.",
    noAutoDraft:
      "As execuções agendadas só leem remetentes com rascunho automático. Nenhum está assim.",
    invalidBindings:
      "Alguns remetentes foram ignorados: fornecedor inativo, conta inadequada ou ajustes de rascunho automático incompletos.",
    loginFailed: "Não foi possível entrar na caixa.",
    folderMissing:
      "A pasta de faturas não existe na caixa (THEA_MAIL_BILLS_FOLDER).",
    searchFailed: "A busca na caixa falhou.",
    readFailed: "A leitura da caixa parou por um erro.",
    previewOnly:
      "As execuções agendadas só mostram prévia até o salvamento sem supervisão ser ligado (THEA_MAIL_BILLS_UNATTENDED_APPLY).",
  },
};
