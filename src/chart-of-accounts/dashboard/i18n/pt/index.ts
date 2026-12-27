import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  dashboard: {
    title: "Painel contábil",
    titleShort: "Painel",
    description:
      "Veja os saldos em aberto, o caixa, o lucro e o período contábil atual.",
    companyId: {
      label: "Empresa",
      description: "Empresa que você quer consultar no painel",
      placeholder: "Selecione uma empresa",
    },
    response: {
      currentPeriod: "Período atual",
      accountCount: "Contas",
      draftEntryCount: "Rascunhos",
      postedThisMonthCount: "Efetivados neste mês",
      hasSetup: "Configuração",
      currency: "Moeda",
    },
    success: {
      title: "Painel carregado",
      description: "O resumo contábil foi carregado.",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para continuar.",
      },
      validation: {
        title: "Erro de validação",
        description: "Confira os dados informados",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem acesso a esta empresa.",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar o painel.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      conflict: { title: "Conflito", description: "Conflito de dados" },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Empresa não encontrada",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas.",
      },
    },
    widget: {
      noPeriodHint: "Abra um período contábil antes de efetivar lançamentos.",
      zeroMetricsHint:
        "Os valores mudam conforme você emite faturas, aprova contas e efetiva lançamentos.",
      financialOverview: "Resumo financeiro",
      openReceivables: "A receber de clientes",
      approvedPayables: "Contas aprovadas a pagar a fornecedores",
      cashBalance: "Caixa e bancos",
      monthToDateProfit: "Lucro do mês",
      needsAttention: "Requer atenção",
      currentPeriod: "Período atual",
      noPeriod: "Nenhum período aberto",
      createPeriod: "Criar período",
      totalAccounts: "Contas",
      viewAccounts: "Ver",
      draftEntries: "Rascunhos",
      viewDrafts: "Ver",
      postedThisMonth: "Efetivados neste mês",
      configured: "Configurado",
      notSetUp: "Configure sua contabilidade",
      runSetup: "Começar configuração",
      setupHint:
        "Prepare as contas e as configurações fiscais da empresa antes de registrar movimentações.",
      setupAskAdmin:
        "Peça a um administrador da empresa para configurar a contabilidade.",
      setupStatus: "Configuração",
      loading: "Carregando painel…",
      noData: "Nenhum dado contábil disponível.",
      navTitle: "Contabilidade",
      chartOfAccounts: "Plano de contas",
      journalEntries: "Lançamentos contábeis",
      periods: "Períodos",
      balanceSheet: "Balanço patrimonial",
      profitLoss: "Demonstração do resultado",
      trialBalance: "Balancete",
      taxReport: "Relatório fiscal",
      companies: "Empresas",
      invoices: "Faturas",
      bills: "Contas a pagar",
      newInvoice: "Nova fatura",
      newEntry: "Novo lançamento",
      statutoryStatements: "Demonstrações por país (rascunho)",
      vatReturn: "Rascunho da declaração de IVA",
      bank: "Conciliação bancária",
      exchangeRates: "Taxas de câmbio",
      journalExport: "Exportar livro diário",
      postingReview: "Revisão de lançamentos",
      receivablesAging: "Contas a receber por vencimento",
      payablesAging: "Contas a pagar por vencimento",
      supplierEvidence: "Comprovantes de fornecedores",
      dailyTasks: "Rotina e revisão",
      reportsGroup: "Relatórios financeiros",
      setupGroup: "Configuração e exportação",
      reviewPeriods: "Revisão e fechamento",
      cashAsOf: "Saldos contábeis com os lançamentos efetivados até hoje",
      cashLastPosted:
        "Último lançamento efetivado em caixa ou bancos em {{timestamp}}",
      cashCalculatedAt:
        "Cálculo de {{timestamp}}. Ainda não há lançamentos efetivados em caixa ou bancos.",
      openCompanies: "Gerenciar empresas",
      selectCompanyHint:
        "Escolha uma empresa acima para ver os saldos, o período atual e os atalhos da contabilidade.",
      selectCompany:
        "Selecione uma empresa para carregar os registros contábeis.",
    },
  },
  category: "Contabilidade",
  tag: "Painel",
};
