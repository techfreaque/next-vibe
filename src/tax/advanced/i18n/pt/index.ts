import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "impostos",
    vat: "IVA",
    advances: "antecipações de imposto",
  },
  kind: {
    MOVABLE: "Bem móvel (máquina, veículo, equipamento)",
    IMMOVABLE: "Edifício ou terreno",
  },
  frequency: {
    NONE: "Sem antecipações",
    QUARTERLY: "Trimestral",
    MONTHLY: "Mensal",
  },
  fields: {
    companyId: "Empresa",
    taxYear: "Ano fiscal",
    baseYear: "Ano-base",
    baseYearHelp:
      "Ano do último imposto apurado em que as antecipações se baseiam. Normalmente o ano anterior.",
    baseTax: "Imposto do ano-base",
    baseTaxHelp:
      "Imposto de renda apurado no ano-base, antes de abater as antecipações pagas.",
    taxableSupplies: "Faturamento tributado",
    exemptSupplies: "Faturamento isento sem direito a crédito",
    provisionalPercent: "Coeficiente usado durante o ano (%)",
    provisionalPercentHelp:
      "A parte dedutível aplicada nas suas declarações deste ano, normalmente o coeficiente final do ano passado.",
    mixedInputVat: "IVA sobre custos de uso misto",
    kind: "Tipo de bem",
    acquisitionYear: "Ano do primeiro uso",
    initialInputVat: "IVA pago na compra",
    initialDeductionPercent: "Parte deduzida na compra (%)",
    adjustmentYear: "Ano a verificar",
    currentDeductionPercent: "Parte dedutível nesse ano (%)",
    profileId: "Regras do país",
    legalBasis: "Base legal",
    currency: "Moeda",
    frequency: "Ritmo de pagamento",
    upliftPercent: "Acréscimo (%)",
    annualAdvance: "Antecipações do ano",
    instalments: "Calendário de pagamentos",
    number: "N.º",
    dueDate: "Vencimento",
    amount: "Valor",
    rawPercent: "Parte exata (%)",
    finalPercent: "Coeficiente final (%)",
    provisionalDeduction: "Deduzido durante o ano",
    finalDeduction: "Dedutível no ano",
    adjustment: "Regularização",
    periodYears: "Período de regularização (anos)",
    yearNumber: "Ano do período",
    annualShare: "IVA por ano",
    changePoints: "Variação (pontos percentuais)",
    calculatedAdjustment: "Regularização calculada",
    belowMateriality: "Abaixo do limite de valores pequenos",
    remainingYears: "Anos ainda a verificar",
    year: "Ano",
  },
  advances: {
    title: "Calendário de antecipações de imposto",
    titleShort: "Antecipações de imposto",
    description:
      "A partir do imposto do ano passado, calcula com que frequência, quanto e até quando você antecipa o imposto de renda.",
    success: "Calendário calculado",
    calculate: "Calcular calendário",
    noAdvances:
      "Nenhuma antecipação devida: o imposto fica abaixo do limite de antecipação.",
  },
  coefficient: {
    title: "Coeficiente de dedução do IVA",
    titleShort: "Coeficiente de IVA",
    description:
      "Divide o IVA de custos usados em vendas tributadas e isentas e mostra a regularização de fim de ano.",
    success: "Coeficiente calculado",
    calculate: "Calcular coeficiente",
    deductMore: "Deduza mais {{amount}} de IVA na última declaração do ano.",
    payBack: "Devolva {{amount}} de IVA na última declaração do ano.",
    noChange: "Nenhuma regularização de fim de ano.",
  },
  capitalGoods: {
    asset: "Ativo imobilizado",
    assetHelp: "O ano de entrada em operação vem do cadastro de bens.",
    openAsset: "Abrir bem",
    removeAsset: "Limpar seleção",
    title: "Regularização do IVA de bens de investimento",
    titleShort: "IVA de bens de investimento",
    description:
      "Verifica se o IVA deduzido de máquina, veículo ou edifício precisa ser regularizado porque o uso tributado mudou.",
    success: "Regularização calculada",
    calculate: "Calcular regularização",
    outsidePeriod:
      "{{year}} está fora do período de regularização. Nada a regularizar neste ano.",
    belowMateriality:
      "A regularização de {{amount}} fica abaixo do limite de valores pequenos e não é lançada.",
    deductMore: "Deduza mais {{amount}} de IVA em {{year}}.",
    payBack: "Devolva {{amount}} de IVA em {{year}}.",
    noChange: "Uso inalterado. Nada a regularizar em {{year}}.",
  },
  draft: {
    title: "Rascunho para o seu contador",
    notice:
      "Estes números seguem regras em rascunho para o seu país. Peça ao seu contador que os confira antes de declarar ou pagar.",
  },
  errors: {
    assetNotFound: "O bem não foi encontrado no cadastro desta empresa.",
    assetFirstUseRequired:
      "Registre a data de entrada em operação para usar o bem no cálculo.",
    firstUseYearRequired: "Informe o ano do primeiro uso ou selecione um bem.",
    validation: {
      title: "Dados inválidos",
      description: "Confira os campos e tente novamente.",
    },
    unauthorized: {
      title: "Sessão não iniciada",
      description: "Entre para usar os cálculos fiscais.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem acesso aos cálculos fiscais desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Empresa não encontrada.",
    },
    conflict: {
      title: "Conflito",
      description:
        "Os dados mudaram nesse meio-tempo. Recarregue e tente novamente.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível acessar o servidor. Tente novamente.",
    },
    server: {
      title: "Erro do servidor",
      description: "O cálculo falhou de forma inesperada.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte as alterações antes de sair.",
    },
    notConfigured:
      "Estes cálculos fiscais ainda não estão configurados para o país desta empresa.",
    notConfiguredCurrency:
      "Estes cálculos fiscais só servem para empresas com contabilidade em {{currency}}.",
    noSupplies: "Informe faturamento tributado ou isento acima de zero.",
    baseYearAfterTaxYear: "O ano-base precisa ser anterior ao ano fiscal.",
  },
};
