import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Ativo imobilizado",
    taxPlan: "Depreciação fiscal",
  },
  method: {
    STRAIGHT_LINE: "Linear",
    ACCELERATED: "Acelerada (SK §28)",
  },
  group: {
    GROUP_0: "Grupo 0 (2 anos)",
    GROUP_1: "Grupo 1 (4 anos)",
    GROUP_2: "Grupo 2 (6 anos)",
    GROUP_3: "Grupo 3 (8 anos)",
    GROUP_4: "Grupo 4 (12 anos)",
    GROUP_5: "Grupo 5 (20 anos)",
    GROUP_6: "Grupo 6 (40 anos)",
    CUSTOM: "Vida útil personalizada",
  },
  country: {
    SK: "Eslováquia (Lei 595/2003)",
    DE: "Alemanha (EStG / AfA)",
    AT: "Áustria (EStG)",
    XX: "Linear genérico",
  },
  bookSource: {
    POSTED: "Depreciação contábil lançada",
    BOOK_PLAN: "Plano contábil",
    NONE: "Sem depreciação contábil",
  },
  adjustment: {
    ADD_BACK: "Adição à base fiscal",
    DEDUCTION: "Dedução da base fiscal",
    NEUTRAL: "Sem diferença",
  },
  status: {
    DRAFT_NEEDS_ACCOUNTANT_REVIEW: "Rascunho - requer revisão do contador",
    ACTIVE: "Ativo",
    INTERRUPTED: "Suspenso",
    UNCONFIGURED: "Não configurado",
  },
  fields: {
    companyId: "Empresa",
    assetId: "Ativo imobilizado",
    fiscalYear: "Exercício fiscal",
    countryProfile: "Perfil de país",
    taxGroup: "Grupo fiscal",
    usefulLifeYears: "Vida útil (anos)",
    taxMethod: "Método fiscal",
    taxCostBasisCents: "Base fiscal (centavos)",
    taxStartYear: "Ano inicial",
    taxStartMonth: "Mês inicial (1–12)",
    interruptedYears: "Anos suspensos",
    notes: "Observações",
    verificationStatus: "Status de verificação",
    disclaimer: "Aviso legal",
    reconciliationSummary: "Resumo da conciliação",
    assets: "Ativos",
    schedule: "Cronograma fiscal",
    taxCostBasis: "Base fiscal",
  },
  placeholders: {
    interruptedYears: "Anos separados por vírgula (ex.: 2027, 2028)",
    notes: "Evidência de classificação ou observação do contador",
  },
  list: {
    title: "Depreciação Fiscal e Conciliação Contábil vs. Fiscal",
    titleShort: "Depreciação fiscal",
    description:
      "Cronogramas de depreciação fiscal por país, suspensões legais e conciliação anual.",
    success: "Cronogramas fiscais carregados",
    back: "Voltar",
    configureAction: "Configurar perfil fiscal",
    lifecycleAction: "Lançamentos de ciclo de vida",
    disclaimerTitle: "Aprovação do contador obrigatória",
    reconciliationTitle: "Conciliação anual contábil vs. fiscal",
    scheduleTitle: "Cronograma fiscal ano a ano",
    selectAssetPrompt:
      "Selecione um ativo para inspecionar o cronograma fiscal ano a ano.",
    emptyTitle: "Nenhum ativo imobilizado nesta empresa",
    emptyDescription:
      "Cadastre primeiro os ativos imobilizados e depois configure seus perfis fiscais.",
    noProfileYet: "Perfil fiscal ainda não configurado para este ativo.",
    metrics: {
      totalBook: "Depreciação contábil anual",
      totalTax: "Depreciação fiscal anual",
      netDelta: "Diferença contábil − fiscal",
      configured: "Ativos com plano fiscal",
      allAssets: "Total de ativos: {{count}}",
    },
    columns: {
      asset: "Ativo",
      profile: "Grupo e método",
      bookCharge: "Contábil",
      taxCharge: "Fiscal",
      delta: "Delta C − F",
      adjustment: "Impacto fiscal",
      actions: "Ações",
    },
    scheduleColumns: {
      year: "Ano",
      activeYear: "Ano ativo",
      openingValue: "Valor inicial",
      improvement: "Benfeitoria téc.",
      taxCharge: "Quota fiscal",
      accumulated: "Acumulado",
      closingValue: "Saldo final",
      status: "Status",
    },
  },
  configure: {
    title: "Configurar Perfil de Depreciação Fiscal",
    titleShort: "Perfil fiscal",
    description:
      "Defina grupo fiscal, método, base de custo, início e anos opcionais de suspensão.",
    success: "Perfil fiscal salvo",
    submitAction: "Salvar perfil fiscal",
    viewListAction: "Ver conciliação",
    previewTitle: "Prévia determinística do cronograma",
    savedTitle: "Perfil fiscal salvo",
    interruptedYearsHelp:
      "Anos para suspender separados por vírgula (o Ano 1 não pode ser suspenso).",
  },
  errors: {
    validation: {
      title: "Perfil fiscal inválido",
      description:
        "Verifique perfil de país, grupo, método, início e anos suspensos.",
    },
    unauthorized: {
      title: "Login obrigatório",
      description: "Faça login para consultar ou configurar planos fiscais.",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "É necessário perfil de contador para configurar perfis fiscais.",
    },
    notFound: {
      title: "Ativo não encontrado",
      description: "O ativo selecionado não foi encontrado nesta empresa.",
    },
    conflict: {
      title: "Conflito de configuração",
      description: "Não foi possível atualizar o perfil fiscal.",
    },
    server: {
      title: "Erro no plano fiscal",
      description: "Não foi possível calcular ou salvar o plano fiscal.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível conectar ao servidor. Tente novamente.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas no perfil fiscal.",
    },
    invalidCostBasis: "Informe um valor maior que 0.",
    invalidStartYear: "O ano inicial deve estar entre 1900 e 2999.",
    invalidStartMonth: "O mês inicial deve estar entre 1 e 12.",
    invalidUsefulLife: "A vida útil deve ser um inteiro entre 1 e 100 anos.",
    statutoryLifeMismatch:
      "A vida útil deve corresponder ao grupo fiscal eslovaco.",
    acceleratedNotEligible:
      "A depreciação acelerada é permitida apenas para os grupos eslovacos 2 e 3 (Lei 595/2003 §28).",
    interruptionYearOneForbidden:
      "A depreciação fiscal não pode ser suspensa no primeiro ano.",
    interruptionBeforeStart:
      "Os anos suspensos não podem preceder o ano inicial.",
    invalidInterruptedYear: "Os anos suspensos devem ser anos civis válidos.",
  },
};
