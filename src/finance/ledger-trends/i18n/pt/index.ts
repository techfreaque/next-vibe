import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilidade",
    reports: "Relatórios",
    planning: "Planejamento",
    forecast: "Projeção",
  },
  enums: {
    direction: {
      up: "Em alta",
      down: "Em queda",
      flat: "Estável",
    },
    method: {
      linear: "Linha de tendência",
      seasonal: "Linha de tendência com sazonalidade",
      average: "Média dos últimos meses",
    },
  },
  trend: {
    title: "Evolução de receitas e despesas",
    titleShort: "Evolução",
    description:
      "Mês a mês a partir da sua contabilidade: para onde vão receita, despesas e lucro em relação ao mês anterior e ao ano passado, e quais contas mais mudaram.",
    submit: "Ver evolução",
    success: "Evolução calculada",
    partialMonth:
      "O último mês ainda não terminou. Os valores vão crescer até o fim do mês.",
    summaryTitle: "Tendência",
    perMonth: "mês",
    monthsTitle: "Mês a mês",
    noData: "Nenhum lançamento de receita ou despesa nesses meses.",
    moversTitle: "Maiores variações: últimos 3 meses contra os 3 anteriores",
    noMovers: "Meses insuficientes para comparar, ou nada mudou.",
  },
  forecast: {
    title: "Projeção de receitas e despesas",
    titleShort: "Projeção",
    description:
      "Projeta receita, despesas e lucro dos próximos meses com base no histórico lançado e nas faturas recorrentes, com uma faixa e um teste de quanto o método acertou no passado.",
    submit: "Calcular projeção",
    success: "Projeção calculada",
    draftNote:
      "Projeção estatística a partir dos meses lançados. Não é orçamento nem promessa: use para planejar e depois compare com o realizado.",
    insufficientHistory:
      "Só {{count}} meses com lançamentos. Até chegar a 6, a projeção usa a média dos últimos meses.",
    contractedNote:
      "Em {{count}} meses, as faturas recorrentes já agendadas superam a tendência, então são elas que definem a receita.",
    dimensionNote:
      "Filtrado por dimensão: faturas recorrentes não entram nesta projeção.",
    monthsTitle: "Projeção por mês",
  },
  fields: {
    method: "Método",
    currencyPlaceholder: "Moeda da empresa",
    moreOptions: "Mais opções",
    companyId: "Empresa",
    endMonth: "Último mês",
    endMonthHelp: "Qualquer dia do último mês a exibir. Vazio: mês atual.",
    months: "Quantidade de meses",
    monthsHelp: "De 3 a 36. Padrão 12.",
    currency: "Moeda",
    currencyHelp: "Deixe vazio para usar a moeda da empresa.",
    dimensionId: "Centro de custo ou projeto",
    dimensionHelp:
      "Somente lançamentos atribuídos a esta dimensão, ponderados pela sua participação.",
    historyMonths: "Meses de histórico",
    historyMonthsHelp:
      "De 6 a 60, até o último mês fechado. Padrão 24. Sazonalidade exige 24.",
    horizonMonths: "Meses à frente",
    horizonMonthsHelp: "De 1 a 24. Padrão 6.",
    reportCompanyName: "Empresa",
    reportCurrency: "Moeda",
    fromMonth: "De",
    toMonth: "Até",
    partialLastMonth: "Último mês ainda em andamento",
    revenue: "Receita",
    expenses: "Despesas",
    result: "Lucro",
    monthRows: "Meses",
    movers: "Maiores variações",
    metric: "Indicador",
    direction: "Tendência",
    slopePerMonth: "Variação por mês",
    average: "Média mensal",
    lastMonth: "Último mês",
    monthOverMonth: "vs. mês anterior",
    yearOverYear: "vs. ano passado",
    month: "Mês",
    movingAverage: "Média de 3 meses",
    margin: "Margem",
    code: "Código",
    name: "Conta",
    kind: "Tipo",
    prior: "3 meses anteriores",
    recent: "Últimos 3 meses",
    change: "Variação",
    historyFrom: "Histórico de",
    historyTo: "Histórico até",
    bookedHistoryMonths: "Meses com lançamentos",
    revenueMethod: "Método da receita",
    expensesMethod: "Método das despesas",
    revenueBacktestErrorPercent: "Erro retroativo da receita",
    expensesBacktestErrorPercent: "Erro retroativo das despesas",
    historyAverageRevenue: "Receita média até agora",
    historyAverageExpenses: "Despesa média até agora",
    totalRevenue: "Receita projetada",
    totalExpenses: "Despesas projetadas",
    totalResult: "Lucro projetado",
    contractedFloorMonths: "Meses definidos por faturas recorrentes",
    contractedIncluded: "Faturas recorrentes incluídas",
    forecastMonths: "Meses projetados",
    backtest: "Erro médio nos últimos 3 meses conhecidos (receita / despesas)",
    range: "Faixa provável (80 %)",
    contractedRevenue: "Já agendado",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Alguns valores estão faltando ou são inválidos.",
    },
    network: {
      title: "Problema de conexão",
      description: "A solicitação não chegou ao servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre para usar as ferramentas contábeis.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Seu papel nesta empresa não permite isso.",
    },
    notFound: {
      title: "Não encontrado",
      description: "A empresa ou a dimensão não existe aqui.",
    },
    server: {
      title: "Erro no servidor",
      description: "O cálculo falhou. Tente mais tarde.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo deu errado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Moedas misturadas",
      description:
        "Lançamentos em várias moedas sem valor na moeda da empresa. Escolha uma moeda.",
    },
    selectCompany: "Escolha uma empresa.",
  },
};
