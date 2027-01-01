import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "impostos",
    vat: "IVA",
    oss: "OSS",
    withholding: "retenção na fonte",
  },
  enums: {
    scheme: {
      union: "Regime da União (OSS)",
      nonUnion: "Regime extra-União (OSS)",
      import: "Regime de importação (IOSS)",
    },
    incomeType: {
      dividends: "Dividendos",
      interest: "Juros",
      royalties: "Royalties e licenças",
      services: "Serviços de não residentes",
      other: "Outros rendimentos",
    },
    direction: {
      withheld: "Nós retivemos o imposto",
      suffered: "Retiveram imposto de nós",
    },
    basis: {
      statutory: "Alíquota legal",
      treaty: "Alíquota do tratado",
      exempt: "Isento",
      manual: "Alíquota informada manualmente",
    },
    status: {
      open: "Em aberto",
      remitted: "Recolhido ao fisco",
      credited: "Compensado na nossa declaração",
      cancelled: "Cancelado",
    },
    exclusion: {
      domestic: "Venda interna",
      b2b: "Cliente empresa com número de IVA",
      outsideScheme: "Fora deste regime",
      notTaxed: "Sem IVA",
      noCountry: "País do cliente não informado",
    },
  },
  fields: {
    companyId: "Empresa",
    scheme: "Regime",
    period: "Período",
    periodHelp:
      "Trimestre, ex. 2026-Q3. Regime de importação: mês, ex. 2026-10.",
    country: "Estado-membro",
    rate: "Alíquota de IVA",
    standardRate: "Alíquota padrão no país",
    documents: "Documentos",
    net: "Base de cálculo",
    vat: "IVA",
    rows: "Vendas",
    corrections: "Correções de períodos anteriores",
    correctedPeriod: "Corrige",
    excluded: "Não incluído",
    threshold: "Limite da UE",
    thresholdExceeded: "Acima do limite de EUR 10.000",
    csv: "Exportar (CSV)",
    legalBasis: "Base legal",
    totalVat: "IVA devido",
    direction: "Tipo",
    counterparty: "Beneficiário ou pagador",
    payeeName: "Quem você pagou ou quem pagou você",
    counterpartyCountry: "País de residência",
    counterpartyCountryHelp:
      "Onde a outra parte tem residência fiscal, por exemplo US ou CZ.",
    incomeType: "Tipo de rendimento",
    paymentDate: "Data do pagamento",
    currency: "Moeda",
    gross: "Valor bruto",
    treatyRatePercent: "Alíquota do tratado (%)",
    treatyRateHelp:
      "Somente com certificado de residência fiscal válido do beneficiário.",
    exempt: "Isento (diretiva da UE ou decisão)",
    nonCooperative: "Beneficiário em jurisdição não cooperativa",
    manualRatePercent: "Alíquota retida (%)",
    manualRateHelp:
      "Para imposto retido de você, ou quando seu país não tem alíquota legal para esse rendimento.",
    certificateRef: "Referência do certificado ou da decisão",
    sourceDocumentId: "Conta ou fatura",
    basis: "Fundamento",
    appliedRate: "Alíquota",
    withheld: "Imposto retido",
    netPaid: "Valor pago",
    dueDate: "Vencimento",
    status: "Status",
    settledOn: "Pago ou compensado em",
    settlementRef: "Referência do pagamento ou da declaração",
    correctsRecordId: "Lançamento a corrigir",
    correctsRecordIdHelp: "O lançamento errado que este substitui.",
    correctionReason: "O que estava errado?",
    correctionReasonHelp:
      "Fica junto ao lançamento para que o motivo apareça em uma verificação.",
    year: "Ano",
    records: "Registros",
    toRemit: "A recolher ao fisco",
    remitted: "Recolhido ao fisco",
    creditable: "Imposto retido de nós, compensável",
    profileId: "Regras do país",
  },
  oss: {
    title: "Declaração OSS e IOSS",
    titleShort: "OSS / IOSS",
    description:
      "IVA sobre vendas a consumidores em outros países da UE, por país e alíquota, com correções de períodos anteriores e um CSV para a declaração.",
    success: "Valores OSS prontos",
    currentPeriod: "Período atual",
    openCustomers: "Abrir clientes",
    missingCountry:
      "Em {{count}} vendas falta o país do cliente. Preencha nesses clientes, ou pode faltar IVA aqui.",
    noSupplies:
      "Nenhuma venda a consumidores em outros países da UE neste período.",
    rateMismatch:
      "A alíquota difere da padrão. Confira se cabe uma alíquota reduzida.",
  },
  withholdingList: {
    title: "Registro de retenções na fonte",
    titleShort: "Retenção na fonte",
    description:
      "Imposto retido em pagamentos ao exterior que você ainda precisa recolher, e imposto retido de você que pode compensar.",
    success: "Registro carregado",
    empty: "Nenhuma retenção registrada ainda.",
    emptyHint:
      "Imposto retido em pagamentos ao exterior. Registre um pagamento e veja a alíquota, o imposto e o vencimento.",
    add: "Registrar pagamento",
  },
  withholdingGet: {
    title: "Registro de retenção",
    titleShort: "Registro",
    description:
      "Um pagamento com o imposto retido, o vencimento e se já foi quitado.",
    success: "Registro carregado",
    markPaid: "Marcar como pago",
    markCredited: "Marcar como compensado",
    markOffset: "Marcar como compensado",
    correct: "Corrigir",
    reverse: "Cancelar lançamento",
    reversedOn: "Cancelado em {{date}}",
    counterEntry: "Estorno",
    counterEntryHelp:
      "Reverte um lançamento já quitado. O fisco deve esse valor a você ou o compensa.",
    openCounterEntry: "Abrir o estorno",
    originalEntry: "Abrir o lançamento original",
    replacedEntry: "Abrir o lançamento substituído",
    correctedEntry: "Abrir o lançamento corrigido",
  },
  withholdingCreate: {
    title: "Registrar retenção na fonte",
    titleShort: "Registrar",
    description:
      "Informe o pagamento. A alíquota vem das regras do seu país, de um tratado contra a bitributação ou de uma isenção; o imposto e o vencimento são calculados para você.",
    success: "Retenção registrada",
    submit: "Registrar",
  },
  withholdingCorrect: {
    title: "Corrigir o lançamento",
    description:
      "Mude o que estava errado e salve. O lançamento antigo continua visível como cancelado. Se o imposto já foi recolhido ou compensado, um estorno o reverte e só a diferença fica em aberto.",
    submit: "Salvar correção",
  },
  withholdingReverse: {
    title: "Cancelar este lançamento",
    titleShort: "Cancelar",
    description:
      "Se o imposto ainda está em aberto, o lançamento é marcado como cancelado. Se já foi recolhido ou compensado, o lançamento permanece e um estorno reverte o valor. Nada é apagado.",
    success: "Lançamento cancelado",
    submit: "Cancelar lançamento",
  },
  withholdingRemit: {
    title: "Marcar como recolhido ou compensado",
    titleShort: "Quitar",
    description:
      "Registre quando o imposto retido chegou ao fisco, ou em qual declaração você compensou o imposto retido de você.",
    success: "Registro quitado",
    submit: "Salvar",
  },
  draft: {
    title: "Rascunho para o seu contador",
    notice:
      "Alíquotas e regras são um rascunho. Peça ao seu contador para conferir antes de declarar ou pagar.",
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira os campos e tente de novo.",
    },
    unauthorized: {
      title: "Você não está conectado",
      description: "Entre para usar os registros fiscais.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Sua função nesta empresa não permite isso.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Empresa ou registro não encontrado.",
    },
    conflict: {
      title: "Conflito",
      description:
        "Os dados mudaram nesse meio-tempo. Recarregue e tente de novo.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível acessar o servidor. Tente de novo.",
    },
    server: {
      title: "Erro no servidor",
      description: "Algo deu errado do nosso lado. Tente de novo em instantes.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte as alterações antes de sair.",
    },
    noCountry: "Defina primeiro o país da empresa.",
    periodFormat:
      "Use um trimestre como 2026-Q3, ou um mês como 2026-10 no regime de importação.",
    schemeNotApplicable:
      "Este regime não se aplica a uma empresa estabelecida em {{country}}.",
    tooMany: "Documentos demais neste período. Escolha um período menor.",
    noRate:
      "Não há alíquota legal para esse rendimento em {{country}}. Informe a alíquota retida.",
    treatyAboveStatutory:
      "A alíquota do tratado não pode superar a alíquota legal.",
    certificateRequired:
      "Alíquota de tratado ou isenção exige a referência do certificado de residência fiscal ou da decisão.",
    manualRateRequired: "Informe a alíquota que o pagador reteve de você.",
    notConfigured:
      "As regras de retenção para {{country}} ainda não foram configuradas. Informe a alíquota retida manualmente.",
    alreadySettled: "Este registro já foi quitado.",
    reasonRequired: "Informe o que estava errado no lançamento antigo.",
    alreadyReversed: "Este lançamento já foi cancelado ou é um estorno.",
  },
};
