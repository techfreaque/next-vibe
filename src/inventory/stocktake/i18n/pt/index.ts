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
    title: "Inventários",
    titleShort: "Inventários",
    description:
      "Conte o que está mesmo na prateleira e corrija o estoque e a contabilidade.",
    success: "Sessões de inventário carregadas",
    empty: "Ainda não há inventários.",
    pickCompany:
      "Selecione uma empresa para visualizar as sessões de inventário.",
    createAction: "Novo inventário",
    postAction: "Corrigir estoque e contabilidade",
    openJournal: "Abrir lançamento",
    allStatuses: "Todos os status",
    back: "Voltar",
    totalLabel: "Inventários",
    postedLabel: "Sessões contabilizadas",
    openLabel: "Sessões abertas",
  },
  create: {
    title: "Novo inventário",
    titleShort: "Novo inventário",
    description: "Conte um depósito. Os produtos deixados em branco não mudam.",
    success: "Contagem salva",
    createdNotice:
      "{{sessionNumber}}: {{lineCount}} produto(s) contados, valor da diferença {{netVariance}}. O estoque só muda com a correção.",
    submitAction: "Salvar contagem",
    postNowAction: "Corrigir estoque e contabilidade",
    backToList: "Todos os inventários",
    accountsSection: "Data, contas e notas",
    addLine: "Adicionar outro produto",
    removeLine: "Remover",
    countHint: "Digite o que você contou. Deixe em branco o que não contou.",
    allMatch: "Tudo confere",
    summary: "{{count}} de {{total}} produtos contados, diferença {{value}}",
    pickWarehouse: "Escolha um depósito para ver os produtos.",
    noStock:
      "Este depósito ainda não tem estoque. Adicione os produtos encontrados.",
    defaultAccount: "Conta padrão",
    uncountedOnly: "Só produtos por contar",
    noMatchingRows: "Nenhum produto corresponde a estes filtros.",
    searchProducts: "Buscar produto ou SKU",
  },
  post: {
    accountsSection: "Contas",
    title: "Corrigir estoque e contabilidade",
    titleShort: "Corrigir estoque e contabilidade",
    description:
      "O estoque passa para as quantidades contadas e a diferença é contabilizada.",
    success: "Estoque e contabilidade corrigidos",
    postedNotice:
      "{{sessionNumber}}: {{adjustedLineCount}} produto(s) corrigidos, valor da diferença {{netVariance}}.",
    replayNotice:
      "Repetição idempotente: resultado contabilizado existente retornado para {{sessionNumber}}.",
    submitAction: "Corrigir estoque e contabilidade",
    openJournal: "Ver lançamento contábil",
    backToList: "Todos os inventários",
    consequence:
      "O estoque passa para as quantidades contadas e a diferença de valor é contabilizada. Isso não pode ser desfeito.",
  },
  fields: {
    id: "ID da sessão",
    sessionId: "Sessão de inventário",
    companyId: "Empresa",
    warehouseId: "Depósito",
    warehouseName: "Depósito",
    sessionNumber: "Número",
    asOfDate: "Data",
    currency: "Moeda",
    status: "Status",
    inventoryAssetAccountId: "Conta de estoque",
    varianceAccountId: "Conta para a diferença",
    varianceJournalEntryId: "Lançamento de variação",
    varianceJournalEntryNumber: "Lançamento contábil",
    notes: "Observações",
    idempotencyKey: "Chave de idempotência",
    lines: "Linhas de contagem",
    productId: "Produto",
    productName: "Produto",
    binId: "Endereço",
    lotId: "Lote de custo",
    systemQty: "Esperado",
    countedQty: "Contado",
    varianceQty: "Diferença",
    unitCostCents: "Custo unitário (centavos)",
    varianceValueCents: "Valor variação (centavos)",
    netVarianceValue: "Valor da diferença",
    reason: "Motivo",
    lineCount: "Produtos",
    varianceLineCount: "Produtos com diferença",
    adjustedLineCount: "Produtos corrigidos",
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
    currency: "Moeda da empresa",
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
      "A empresa não tem conta de estoque ou de custo das vendas. Escolha as duas contas ou crie-as no plano de contas.",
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
