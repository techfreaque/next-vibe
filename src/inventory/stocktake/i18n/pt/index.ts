import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    stocktake: "contagem",
    accounting: "contabilidade",
  },
  status: {
    DRAFT: "Rascunho",
    COUNTING: "Em contagem",
    POSTED: "Contabilizado",
    CANCELLED: "Cancelado",
  },
  list: {
    title: "Sessões de inventário físico",
    titleShort: "Inventário físico",
    description:
      "Gerencie sessões de contagem física, variações entre sistema e contagem e lançamentos contábeis.",
    success: "Sessões de inventário carregadas",
    empty:
      "Nenhuma sessão de inventário foi registrada para esta empresa ainda.",
    pickCompany:
      "Selecione uma empresa para visualizar as sessões de inventário.",
    createAction: "Novo inventário",
    postAction: "Contabilizar variação",
    openJournal: "Abrir lançamento",
    allStatuses: "Todos os status",
    back: "Voltar",
    totalLabel: "Total de sessões",
    postedLabel: "Sessões contabilizadas",
    openLabel: "Sessões abertas",
  },
  create: {
    title: "Criar sessão de inventário",
    titleShort: "Novo inventário",
    description:
      "Capture os saldos de estoque na data, informe as quantidades contadas e visualize as variações.",
    success: "Sessão de inventário criada",
    createdNotice:
      "Sessão {{sessionNumber}} criada com {{lineCount}} linha(s) e variação líquida {{netVariance}}.",
    submitAction: "Criar inventário",
    postNowAction: "Contabilizar variações no estoque e razão",
    backToList: "Todas as sessões",
    sessionSection: "Parâmetros da sessão",
    accountsSection: "Contas contábeis de variação",
    linesSection: "Linhas de contagem",
    addLine: "Adicionar linha",
    removeLine: "Remover",
  },
  post: {
    title: "Contabilizar variações de inventário",
    titleShort: "Contabilizar inventário",
    description:
      "Registre atomicamente os ajustes de estoque, atualize lotes e lance um diário contábil equilibrado.",
    success: "Inventário contabilizado",
    postedNotice:
      "Sessão {{sessionNumber}} contabilizada ({{adjustedLineCount}} ajuste(s), variação líquida {{netVariance}}).",
    replayNotice:
      "Repetição idempotente: resultado contabilizado existente retornado para {{sessionNumber}}.",
    submitAction: "Contabilizar inventário",
    sectionTitle: "Confirmação de contabilização",
    openJournal: "Ver lançamento contábil",
    backToList: "Todas as sessões",
  },
  fields: {
    id: "ID da sessão",
    sessionId: "Sessão de inventário",
    companyId: "Empresa",
    warehouseId: "Depósito",
    warehouseName: "Depósito",
    sessionNumber: "Número da sessão",
    asOfDate: "Na data",
    currency: "Moeda",
    status: "Status",
    inventoryAssetAccountId: "Conta de ativo de estoque",
    varianceAccountId: "Conta de variação de estoque",
    varianceJournalEntryId: "Lançamento de variação",
    varianceJournalEntryNumber: "Lançamento contábil",
    notes: "Observações",
    idempotencyKey: "Chave de idempotência",
    lines: "Linhas de contagem",
    productId: "Produto",
    productName: "Produto",
    binId: "Endereço",
    lotId: "Lote de custo",
    systemQty: "Qtd. sistema",
    countedQty: "Qtd. contada",
    varianceQty: "Variação qtd.",
    unitCostCents: "Custo unitário (centavos)",
    varianceValueCents: "Valor variação (centavos)",
    netVarianceValue: "Variação líquida",
    reason: "Motivo",
    lineCount: "Linhas",
    varianceLineCount: "Linhas com variação",
    adjustedLineCount: "Linhas ajustadas",
    idempotentReplay: "Repetição idempotente",
    postedAt: "Contabilizado em",
    createdAt: "Criado em",
    sessions: "Sessões",
    total: "Total",
    actions: "Ações",
  },
  placeholders: {
    asOfDate: "AAAA-MM-DD",
    notes: "Observações da contagem cíclica ou auditoria física",
    idempotencyKey: "Chave única para evitar contabilizações duplicadas",
    reason: "ex. Unidade danificada, falta, sobra",
  },
  errors: {
    unauthorized: {
      title: "Login obrigatório",
      description: "Faça login para acessar as sessões de inventário.",
    },
    validation: {
      title: "Detalhes de inventário inválidos",
      description:
        "Verifique depósito, data-base, quantidades contadas e contas contábeis.",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "Você não tem permissão para gerenciar o inventário desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Sessão, depósito, produto ou lote não encontrado.",
    },
    conflict: {
      title: "Conflito de inventário",
      description:
        "A sessão não pode ser contabilizada pois já foi contabilizada, cancelada, viola limites de estoque ou está em período fechado.",
    },
    server: {
      title: "Erro do servidor",
      description: "Não foi possível processar o inventário agora.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado durante o inventário.",
    },
    network: {
      title: "Erro de rede",
      description: "Conexão interrompida durante o inventário.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas neste formulário.",
    },
    invalidDate: "Informe uma data-base válida (AAAA-MM-DD).",
    invalidAccount:
      "As contas de ativo e variação devem ser contas ativas e lançáveis desta empresa.",
    missingAccounts:
      "Ambas as contas contábeis são obrigatórias para contabilizar variação diferente de zero.",
    periodClosed:
      "Nenhum período contábil aberto cobre a data-base do inventário.",
    alreadyPosted: "Esta sessão de inventário já foi contabilizada.",
    sessionCancelled:
      "Sessões de inventário canceladas não podem ser contabilizadas.",
    invalidLot: "O lote referenciado não pertence a este depósito e produto.",
    lotUnderflow:
      "O ajuste de variação reduziria o lote vinculado abaixo de zero.",
    insufficientStock:
      "O ajuste violaria a política de estoque negativo do depósito.",
    duplicateIdempotencyKey:
      "Esta chave de idempotência já foi usada por outra sessão.",
    lotCurrencyMismatch:
      "A moeda do lote de custo referenciado não corresponde à moeda da sessão.",
    missingExchangeRate:
      "Nenhuma taxa de câmbio disponível para converter a moeda do inventário para a moeda funcional da empresa.",
    invalidSerialQty:
      "Lotes serializados devem ter quantidade contada igual a 0 ou 1.",
    unbalancedJournal:
      "As linhas contábeis de variação calculadas são inválidas ou desequilibradas.",
  },
};
