import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    periodKind: {
      year: "Anos",
      quarter: "Trimestres",
      month: "Meses",
    },
    direction: {
      improving: "Melhorando",
      worsening: "Piorando",
      stable: "Estável",
      unknown: "Pouco histórico",
    },
  },
  tags: {
    ratios: "indicadores financeiros",
    reports: "relatórios",
  },
  ratios: {
    currentRatio: "Liquidez corrente",
    quickRatio: "Liquidez seca",
    cashRatio: "Liquidez imediata",
    grossMargin: "Margem bruta",
    operatingMargin: "Margem operacional",
    netMargin: "Margem líquida",
    roa: "Retorno sobre ativos (ROA)",
    roe: "Retorno sobre patrimônio líquido (ROE)",
    debtRatio: "Endividamento geral",
    equityRatio: "Participação do patrimônio líquido",
    debtToEquity: "Dívida sobre patrimônio líquido",
    interestCoverage: "Cobertura de juros",
    assetTurnover: "Giro do ativo",
    dso: "Prazo médio de recebimento (DSO)",
    dpo: "Prazo médio de pagamento (DPO)",
    dio: "Prazo médio de estocagem (DIO)",
  },
  amounts: {
    revenue: "Receita",
    netProfit: "Lucro líquido",
    totalAssets: "Ativo total",
    totalEquity: "Patrimônio líquido",
    cash: "Caixa e bancos",
  },
  history: {
    title: "Histórico de indicadores",
    titleShort: "Histórico de indicadores",
    description:
      "Seus principais indicadores financeiros por ano, trimestre ou mês, lado a lado: variação sobre o período anterior, média e tendência. Períodos salvos mostram o que foi reportado na época.",
    success: "Histórico de indicadores carregado",
    show: "Comparar",
    saveSnapshot: "Salvar períodos fechados",
    toDate: "(até hoje)",
    savedValue: "salvo: {{value}}",
    empty: "Nenhum lançamento nesses períodos",
    emptyMessage: "Escolha mais períodos ou um tipo de período mais longo.",
    formulaTitle: "Fórmulas, versão {{version}}",
    disclaimer:
      "Os indicadores saem direto dos lançamentos contábeis, com as mesmas fórmulas da análise financeira. São números gerenciais, não demonstrações auditadas.",
    errors: {
      mixedCurrencies:
        "A contabilidade mistura moedas sem valores na moeda da empresa, então os indicadores não podem ser comparados.",
    },
  },
  snapshot: {
    title: "Salvar indicadores",
    titleShort: "Salvar",
    description:
      "Congela os indicadores de cada período fechado junto com a versão de fórmulas usada. Lançamentos feitos depois nesses períodos aparecem como diferença.",
    success: "Indicadores salvos",
    submit: "Salvar",
    result: "Salvos: {{saved}}. Já salvos antes: {{kept}}.",
    errors: {
      nothingComplete:
        "Ainda não há período fechado com lançamentos para salvar.",
    },
  },
  fields: {
    companyId: "Empresa",
    periodKind: "Comparar por",
    periods: "Períodos",
    periodsHint: "Quantos períodos mostrar, incluindo o atual (de 2 a 12).",
    currency: "Moeda",
    formulaVersion: "Versão das fórmulas",
    columns: "Períodos",
    ratios: "Indicadores",
    amounts: "Valores-base",
    ratio: "Indicador",
    amount: "Valor",
    change: "Variação sobre o período anterior",
    average: "Média",
    trend: "Tendência",
    overwrite: "Substituir valores salvos",
    overwriteHint: "Grava os números atuais por cima dos salvos antes.",
    saved: "Salvos",
    kept: "Mantidos",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Alguns campos estão faltando ou são inválidos.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível falar com o servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre na sua conta para continuar.",
    },
    forbidden: {
      title: "Sem acesso",
      description:
        "Para salvar indicadores, você precisa de permissão de contador, administrador ou proprietário nesta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Esta empresa não existe.",
    },
    server: {
      title: "Algo deu errado",
      description: "Não foi possível calcular os indicadores. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Aconteceu algo inesperado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações que ainda não foram salvas.",
    },
    conflict: {
      title: "Não é possível agora",
      description: "Os dados mudaram. Recarregue e tente de novo.",
    },
  },
};
