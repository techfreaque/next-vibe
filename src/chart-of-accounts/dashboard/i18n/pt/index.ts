import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilidade",
  },
  title: "Painel contábil",
  get: {
    title: "Painel contábil",
    titleShort: "Painel",
    description:
      "Veja os saldos em aberto, o caixa, o lucro e o período contábil atual.",
    companyId: {
      label: "Empresa",
      description: "Empresa que você quer consultar no painel",
    },
    period: "Período",
    selectCompany: {
      title: "Selecione uma empresa para carregar os registros contábeis.",
      message:
        "Escolha uma empresa acima para ver os saldos, o período atual e os atalhos da contabilidade.",
      action: "Gerenciar empresas",
    },
    setup: {
      title: "Configure sua contabilidade",
      message:
        "Prepare as contas e as configurações fiscais da empresa antes de registrar movimentações.",
      askAdmin:
        "Peça a um administrador da empresa para configurar a contabilidade.",
      action: "Começar configuração",
    },
    actions: {
      newExpense: "Anotar uma despesa",
      newEntry: "Novo lançamento",
      createPeriod: "Criar período",
    },
    groups: {
      daily: "Rotina e revisão",
      reports: "Relatórios financeiros",
      setup: "Configuração e exportação",
    },
    links: {
      bills: "Contas a pagar",
      invoices: "Faturas",
      bank: "Conciliação bancária",
      journalEntries: "Lançamentos contábeis",
      postingReview: "Revisão de lançamentos",
      periods: "Períodos",
      supplierEvidence: "Comprovantes de fornecedores",
      profitLoss: "Demonstração do resultado",
      trialBalance: "Balancete",
      balanceSheet: "Balanço patrimonial",
      receivablesAging: "Contas a receber por vencimento",
      payablesAging: "Contas a pagar por vencimento",
      vatReturn: "Rascunho da declaração de IVA",
      taxReport: "Relatório fiscal",
      statutoryStatements: "Demonstrações por país (rascunho)",
      journalExport: "Exportar livro diário",
      chartOfAccounts: "Plano de contas",
      exchangeRates: "Taxas de câmbio",
      companies: "Empresas",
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
      conflict: {
        title: "Conflito",
        description: "Conflito de dados",
      },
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
    success: {
      title: "Painel carregado",
      description: "O resumo contábil foi carregado.",
    },
  },
};
