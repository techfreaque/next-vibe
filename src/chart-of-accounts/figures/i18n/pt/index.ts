import { translations as creditLiabilities } from "@/finance/credit-liabilities/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilidade",
  },
  get: {
    title: "Números da contabilidade",
    titleShort: "Números",
    description:
      "Saldo de caixa e bancos, lucro e situação dos livros em números para painéis.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa que você quer consultar no painel",
      },
      range: "Período",
      figures: "Só estes números",
    },
    figures: {
      ratioHistory: {
        ratios: "Indicadores",
        amounts: "Valores-base",
        periodKind: "Comparar por",
        periods: "Períodos",
      },
      creditLiabilities: {
        label: creditLiabilities.title,
        description: creditLiabilities.description,
      },
      ledgerTrend: {
        currency: "Moeda",
        dimension: "Centro de custo ou projeto",
        revenue: "Receita",
        expenses: "Despesas",
        result: "Lucro",
        summary: "Tendência",
        monthly: "Mês a mês",
        movers: "Maiores variações: últimos 3 meses contra os 3 anteriores",
      },
      cashBalance: {
        label: "Caixa e bancos",
        description: "Saldo efetivado hoje de todas as contas de caixa e banco",
        lastPosted:
          "Último lançamento efetivado em caixa ou bancos em {{timestamp}}",
      },
      profit: {
        label: "Lucro",
        description:
          "Receitas menos custos dos lançamentos efetivados até hoje",
      },
      income: {
        label: "Receitas",
        description: "Receitas efetivadas até hoje",
      },
      costs: {
        label: "Custos",
        description: "Custos efetivados até hoje",
      },
      topCosts: {
        label: "Para onde foi o dinheiro?",
        description: "Os maiores custos do mês, do mais caro ao mais barato",
        name: "Tipo de custo",
      },
      resultByMonth: {
        label: "Receitas e custos por mês",
        description: "Receitas, custos e lucro efetivados por mês",
      },
      receivablesByAge: {
        customer: "Cliente",
        label: "Faturas em aberto por atraso",
        description: "O que os clientes devem, por dias de atraso",
        age: "Atraso",
        amount: "Valor",
      },
      payablesByAge: {
        approved: "Aprovadas e não pagas",
        received: "Aguardando aprovação",
        disputed: "Em contestação",
        label: "Contas a pagar por atraso",
        description: "Contas aprovadas de fornecedores, por dias de atraso",
      },
      cashIn30Days: {
        label: "Caixa em 30 dias",
        description: "Caixa e banco hoje, mais entradas e saídas previstas",
      },
      forecastDetails: {
        startingCash: "Saldo inicial de caixa",
        horizons: "Previsão de caixa por horizonte",
        buckets: "Fluxos de caixa por intervalo",
        warnings: "Alertas da previsão de caixa",
      },
      cashForecast: {
        label: "Caixa previsto",
        description: "Caixa e banco hoje e em 30, 60 e 90 dias",
        date: "Data",
        cash: "Caixa",
      },
      planAndActual: {
        label: "Plano e realizado",
        description: "Receitas, custos e lucro do orçamento ativo",
      },
      budgetVariance: {
        budget: "Orçamento",
        accounts: "Conta",
        months: "Mês a mês",
        alerts: "Status",
      },
      cashFlow: {
        label: "Fluxo de caixa",
        description:
          "Dinheiro que entrou e saiu por operação, investimento e financiamento",
        operating: "Operação do dia a dia",
        investing: "Investimentos",
        financing: "Financiamento",
        other: "Não classificado",
        change: "Variação do caixa",
      },
      auditFindings: {
        label: "Alertas de auditoria",
        description: "Lançamentos e pagamentos sinalizados que ninguém revisou",
      },
      expensesToApprove: {
        label: "Despesas para aprovar",
        description: "Relatórios de despesas que esperam sua decisão",
        link: "Relatórios de despesas",
      },
      expensesToReimburse: {
        label: "Despesas para reembolsar",
        description: "Relatórios lançados que o funcionário ainda não recebeu",
      },
      debtLeft: {
        label: "Dívida restante",
        description:
          "O que falta pagar de empréstimos e arrendamentos, sem juros",
      },
      nextInstalments: {
        label: "Próximas parcelas",
        description: "A próxima parcela de cada empréstimo e arrendamento",
        loan: "Empréstimo",
        due: "Vencimento",
      },
      financialAnalysis: {
        ebitda: "EBITDA",
        cashConversionCycle: "Ciclo de conversão de caixa (CCC)",
        financialLiquidity: "Liquidez e capital de giro",
        financialProfitability: "Rentabilidade e margens",
        financialDebt: "Dívida e cobertura",
        financialEfficiency: "Eficiência e ciclo de conversão de caixa",
        financialDupont: "Decomposição DuPont ROE de 3 fatores",
        financialVerticalPnl: "Análise vertical — DRE (% da receita)",
        financialVerticalBalance:
          "Análise vertical — Balanço (% do ativo total)",
        financialRisk: "Pontuações preliminares de saúde e risco",
      },
      quickRatio: {
        label: "Liquidez seca",
        description:
          "Caixa e valores a receber frente às dívidas de curto prazo. Abaixo de 1 fica apertado",
      },
      grossMargin: {
        label: "Margem bruta",
        description: "Parte das vendas após o custo dos produtos",
      },
      netMargin: {
        label: "Margem líquida",
        description: "Parte das vendas que fica como lucro",
      },
      equityRatio: {
        label: "Índice de patrimônio",
        description: "Parte dos ativos que é da própria empresa",
      },
      books: {
        label: "Situação dos livros",
        description:
          "O período aberto hoje e os lançamentos ainda não efetivados",
        currentPeriod: "Período atual",
        noPeriod: "Nenhum período aberto",
        noPeriodHint: "Abra um período contábil antes de efetivar lançamentos.",
        reviewPeriods: "Revisão e fechamento",
        drafts: "Lançamentos em rascunho",
      },
      openBankLines: {
        label: "Movimentos bancários em aberto",
        description: "Movimentos ainda não ligados a um lançamento",
      },
      cashDesks: {
        label: "Dinheiro por caixa",
        description: "O que há agora em cada caixa segundo o livro de caixa",
        desk: "Caixa",
      },
      ledgerForecast: {
        historyMonths: "Meses de histórico",
        horizonMonths: "Meses à frente",
        currency: "Moeda",
        dimension: "Centro de custo ou projeto",
        revenue: "Receita projetada",
        expenses: "Despesas projetadas",
        result: "Lucro projetado",
        months: "Projeção por mês",
        history: "Histórico de",
        notes: "Projeção de receitas e despesas",
      },
      resultForecast: {
        label: "Lucro previsto por mês",
        description:
          "Receitas, custos e lucro dos próximos seis meses, com base nos meses lançados",
      },
      breakEven: {
        status: "Estado",
        summary: "Ponto de equilíbrio e margem de contribuição",
        accounts: "Contas do período",
        unitsSold: "Unidades vendidas",
        label: "Vendas para cobrir os custos",
        description: "O que é preciso vender no período antes de haver lucro",
      },
      safetyMargin: {
        label: "Margem de segurança",
        description: "Quanto as vendas podem cair antes de haver prejuízo",
      },
      resultByDimension: {
        label: "Lucro por centro de custo",
        description:
          "Receitas e custos de cada centro, departamento ou projeto",
        name: "Centro de custo",
      },
      openingCash: { label: "Caixa e equivalentes iniciais" },
      closingCash: { label: "Caixa e equivalentes finais" },
      equityIncome: { label: "Lucro / (prejuízo) do período" },
      capitalMovements: { label: "Movimentações de capital (líquido)" },
      dividends: { label: "Dividendos e distribuições" },
      equity: {
        label: "Patrimônio líquido",
        description:
          "O que pertence aos sócios no fim do período, em relação ao início",
      },
      currentRatio: {
        label: "Liquidez corrente",
        description:
          "Ativo de curto prazo, estoque incluído, frente às dívidas de curto prazo",
      },
      debtToEquity: {
        label: "Dívida sobre patrimônio",
        description: "Quanto se deve por unidade de capital próprio",
      },
      daysToCollect: {
        label: "Dias até o cliente pagar",
        description: "Tempo médio da fatura até o recebimento",
      },
      returnOnEquity: {
        label: "Retorno sobre o patrimônio",
        description: "Lucro em relação ao capital dos sócios",
      },
      marginsByMonth: {
        label: "Margens por mês",
        description:
          "Margem bruta, margem líquida e índice de patrimônio dos últimos doze meses",
        month: "Mês",
      },
      postingProblems: {
        label: "Problemas de lançamento",
        description:
          "Documentos sem lançamento e lançamentos que não batem com o documento",
        missingLines: "Linhas de lançamento ausentes",
        invalidLegs: "Linhas de lançamento inválidas",
        invoiceLink: "Vínculos de faturas",
        billLink: "Vínculos de contas a pagar",
      },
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
      title: "Sucesso",
      description: "Os dados do painel foram carregados.",
    },
  },
};
