import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "diario",
    voucher: "documento-interno",
  },
  list: {
    title: "Documentos internos",
    titleShort: "Documentos internos",
    description:
      "Consulte documentos contabilísticos internos numerados e os respetivos lançamentos no diário.",
    success: "Documentos internos carregados",
    empty: "Ainda não foram lançados documentos internos para esta empresa.",
    createAction: "Novo documento interno",
    openJournal: "Abrir lançamento no diário",
    allTypes: "Todos os tipos",
    allStatuses: "Todos os estados",
    previous: "Anterior",
    next: "Seguinte",
    back: "Voltar",
    pickCompany: "Selecione uma empresa para ver os documentos internos.",
    totalLabel: "Total de documentos",
    postedLabel: "Documentos lançados",
  },
  create: {
    title: "Lançar documento interno",
    titleShort: "Novo documento",
    description:
      "Crie e lance imediatamente um documento interno numerado e equilibrado a partir de um modelo ou manualmente.",
    success: "Documento interno lançado",
    replayNotice:
      "Repetição idempotente: documento existente {{voucherNumber}} devolvido.",
    postedNotice:
      "Documento {{voucherNumber}} lançado e associado ao lançamento {{entryNumber}}.",
    submitAction: "Lançar documento interno",
    templateSection: "Modelo opcional",
    selectTemplate: "Selecionar modelo contabilístico",
    noTemplate: "Entrada manual (sem modelo)",
    loadTemplate: "Carregar linhas do modelo",
    voucherSection: "Detalhes do documento",
    linesSection: "Linhas contabilísticas equilibradas",
    previewSection: "Pré-visualização do saldo",
    addLine: "Adicionar linha",
    removeLine: "Remover",
    totalDebit: "Total débito",
    totalCredit: "Total crédito",
    balanced: "Equilibrado",
    unbalanced: "Desequilibrado ({{diff}})",
    openJournal: "Ver lançamento no diário",
    backToList: "Todos os documentos internos",
    readOnlyNotice:
      "Tem apenas acesso de leitura à contabilidade desta empresa.",
    debitSide: "Débito",
    creditSide: "Crédito",
    selectAccount: "Selecionar conta",
  },
  voucherType: {
    GENERAL: "Geral",
    ACCRUAL: "Acréscimo",
    DEFERRAL: "Diferimento",
    PROVISION: "Provisão",
    ESTIMATED_ITEM: "Item estimado",
    ADJUSTMENT: "Ajuste",
  },
  voucherStatus: {
    POSTED: "Lançado",
    REVERSED: "Estornado",
  },
  fields: {
    companyId: "Empresa",
    voucherId: "ID do documento",
    templateId: "Modelo contabilístico",
    voucherType: "Tipo de documento",
    accountingDate: "Data contabilística",
    currency: "Moeda",
    description: "Descrição",
    evidenceReference: "Referência comprovativa",
    memo: "Nota",
    idempotencyKey: "Chave de idempotência",
    lines: "Linhas contabilísticas",
    accountId: "Conta",
    accountCode: "Código da conta",
    accountName: "Nome da conta",
    side: "Lado",
    amount: "Montante",
    lineDescription: "Descrição da linha",
    voucherNumber: "Número do documento",
    journalEntryId: "ID do lançamento",
    journalEntryNumber: "Lançamento no diário",
    periodId: "Período contabilístico",
    status: "Estado",
    total: "Total",
    page: "Página",
    pageSize: "Tamanho da página",
    totalDebit: "Total débito",
    totalCredit: "Total crédito",
    createdAt: "Criado em",
    idempotentReplay: "Repetição idempotente",
    vouchers: "Documentos internos",
  },
  placeholders: {
    evidenceReference: "ex. DOC-2026-014 / Nota n.º 12",
    description: "Descreva o ajuste contabilístico ou o documento interno",
    memo: "Nota interna de auditoria opcional",
    idempotencyKey: "Chave única opcional para evitar lançamentos duplicados",
    lineDescription: "Nota da linha",
  },
  errors: {
    unauthorized: {
      title: "Autenticação necessária",
      description: "Inicie sessão para aceder aos documentos internos.",
    },
    validation: {
      title: "Dados do documento inválidos",
      description: "Verifique os campos, as contas e os valores equilibrados.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Não tem permissão para realizar esta ação nesta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description:
        "O documento ou modelo solicitado não foi encontrado para esta empresa.",
    },
    conflict: {
      title: "Conflito de lançamento",
      description: "Não é possível lançar num período fechado ou bloqueado.",
    },
    server: {
      title: "Erro do servidor",
      description:
        "Não foi possível processar o documento interno neste momento.",
    },
    unknown: {
      title: "Erro inesperado",
      description:
        "Ocorreu um erro inesperado ao processar o documento interno.",
    },
    network: {
      title: "Erro de rede",
      description: "A ligação foi interrompida durante o processamento.",
    },
    unsavedChanges: {
      title: "Alterações por guardar",
      description: "Tem alterações por guardar neste formulário.",
    },
    periodClosed:
      "Nenhum período contabilístico aberto abrange a data contabilística selecionada.",
    invalidDate: "Introduza uma data de calendário válida (AAAA-MM-DD).",
    invalidEvidence:
      "Forneça uma referência comprovativa entre 1 e 200 caracteres.",
    missingDescription:
      "Forneça uma descrição ou escolha um modelo com descrição predefinida.",
    missingLines:
      "Forneça pelo menos duas linhas equilibradas ou escolha um modelo guardado.",
    unbalancedLines:
      "Os totais de débito e crédito têm de ser estritamente iguais e positivos.",
    invalidAccount:
      "Cada linha deve referenciar uma conta ativa e movimentável desta empresa.",
    currencyMismatch:
      "Todas as linhas devem utilizar a moeda contabilística da empresa.",
    templateNotFound:
      "O modelo contabilístico selecionado não foi encontrado para esta empresa.",
  },
};
