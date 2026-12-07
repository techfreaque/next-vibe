import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Demonstração dos Fluxos de Caixa",
  titleShort: "Fluxo de Caixa",
  description:
    "Demonstração dos fluxos de caixa pelo método indireto reconciliando o saldo inicial e final de caixa a partir dos lançamentos contabilizados.",
  companyId: {
    label: "Empresa",
    description:
      "Empresa para a qual calcular a demonstração dos fluxos de caixa",
    placeholder: "Selecione uma empresa",
  },
  from: {
    label: "Data inicial",
    description: "Primeiro dia do período do relatório",
    placeholder: "AAAA-MM-DD",
  },
  to: {
    label: "Data final",
    description: "Último dia do período do relatório",
    placeholder: "AAAA-MM-DD",
  },
  currency: {
    label: "Moeda",
    placeholder: "Automática",
  },
  response: {
    company: "Empresa",
    currency: "Moeda",
    from: "Data inicial",
    to: "Data final",
    accountId: "ID da conta",
    code: "Código",
    name: "Conta",
    subtype: "Subtipo",
    amount: "Efeito no caixa",
    openingBalance: "Saldo inicial",
    closingBalance: "Saldo final",
    openingCash: "Caixa e equivalentes iniciais",
    closingCash: "Caixa e equivalentes finais",
    netChangeInCash: "Variação líquida de caixa",
    netIncome: "Lucro / (prejuízo) líquido",
    totalRevenue: "Receita total",
    totalExpenses: "Despesas totais",
    operatingNonCash: "Ajustes sem efeito de caixa",
    totalNonCashAdjustments: "Total de ajustes sem efeito de caixa",
    operatingWorkingCapital: "Variações no capital de giro",
    totalWorkingCapitalChanges: "Total de variações no capital de giro",
    operatingCashFlow: "Caixa líquido das atividades operacionais",
    investing: "Atividades de investimento",
    investingCashFlow: "Caixa líquido das atividades de investimento",
    financing: "Atividades de financiamento",
    financingCashFlow: "Caixa líquido das atividades de financiamento",
    unclassified: "Movimentos patrimoniais não classificados",
    unclassifiedCashFlow: "Total de movimentos não classificados",
    cashSummary: "Detalhamento de caixa e equivalentes",
    computedClosingCash: "Caixa final calculado",
    difference: "Diferença de reconciliação",
    reconciles: "Reconciliado",
  },
  widget: {
    selectCompany:
      "Selecione uma empresa para visualizar sua demonstração dos fluxos de caixa.",
    back: "Voltar",
    switchReport: "Trocar relatório",
    navProfitLoss: "Demonstração de Resultados",
    navBalanceSheet: "Balanço Patrimonial",
    navTrialBalance: "Balancete de Verificação",
    navPostingReview: "Revisão de Lançamentos",
    periodRange: "{{from}} a {{to}}",
    reconciled: "Reconciliado",
    reconciledDetail:
      "O caixa inicial somado aos fluxos operacionais, de investimento e de financiamento corresponde exatamente ao caixa final.",
    discrepancy: "Discrepância: {{amount}}",
    discrepancyDetail:
      "O caixa final calculado difere do razão geral em {{amount}}. Verifique os lançamentos na Revisão de Lançamentos.",
    operatingSection: "Atividades operacionais (método indireto)",
    nonCashSubheading: "Ajustes sem caixa (depreciação e amortização)",
    workingCapitalSubheading: "Variações no capital de giro",
    investingSection: "Atividades de investimento",
    financingSection: "Atividades de financiamento",
    unclassifiedSection: "Movimentos patrimoniais não classificados",
    unclassifiedHint:
      "{{count}} conta(s) patrimoniais usam um subtipo genérico e são exibidas aqui para que nada seja omitido da reconciliação.",
    cashSummarySection: "Reconciliação de caixa e equivalentes",
    noMovements: "Sem movimentos nesta seção no período selecionado.",
    noCashAccounts: "Sem saldos de caixa ou banco no período selecionado.",
    colAccount: "Conta",
    colSubtype: "Subtipo",
    colOpening: "Inicial",
    colClosing: "Final",
    colCashEffect: "Efeito no caixa",
    colPeriodChange: "Variação",
    drillHint:
      "Clique em qualquer linha de conta para abrir o razão geral do período.",
    managementNoticeTitle: "Relatório contábil gerencial",
    managementNoticeBody:
      "Demonstração dos fluxos de caixa pelo método indireto calculada a partir de lançamentos contabilizados para análise gerencial. Não é uma declaração legal certificada.",
    downloadCsv: "Baixar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "CSV copiado",
    copyFailed: "Não foi possível copiar o CSV. Tente novamente.",
    sectionCol: "Seção",
    summarySection: "Reconciliação de caixa",
  },
  tags: {
    ledger: "Razão Geral",
    reports: "Relatórios",
    cashFlow: "Fluxo de Caixa",
  },
  errors: {
    unauthorized: {
      title: "Não autorizado",
      description:
        "Autenticação necessária para visualizar a demonstração dos fluxos de caixa.",
    },
    validation: {
      title: "Parâmetros inválidos",
      description:
        "Verifique a empresa selecionada, o intervalo de datas e o filtro de moeda.",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "Você não tem permissão para visualizar os relatórios desta empresa.",
    },
    server: {
      title: "Não foi possível calcular o fluxo de caixa",
      description:
        "Ocorreu um erro inesperado ao calcular a demonstração dos fluxos de caixa.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido.",
    },
    conflict: {
      title: "Moedas mistas no razão geral",
      description:
        "Os lançamentos abrangem várias moedas sem conversão completa para a moeda funcional. Selecione um filtro de moeda específico.",
    },
    network: {
      title: "Erro de rede",
      description:
        "Não foi possível conectar ao servidor. Verifique sua conexão.",
    },
    notFound: {
      title: "Empresa não encontrada",
      description: "A empresa solicitada não foi encontrada.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Existem alterações não salvas.",
    },
  },
  success: {
    title: "Demonstração dos fluxos de caixa pronta",
    description:
      "Demonstração dos fluxos de caixa calculada a partir dos lançamentos contabilizados.",
  },
};
