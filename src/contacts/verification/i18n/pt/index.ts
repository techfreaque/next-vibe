import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    compliance: "conformidade",
    contacts: "contatos",
    verification: "verificação",
  },
  enums: {
    checkKind: {
      vies: "Número de IVA da UE (VIES)",
      vatRegistration: "Situação no IVA",
      bankAccount: "Conta bancária publicada",
      legalEntity: "Registro de empresas",
      financialStatements: "Demonstrações financeiras depositadas",
      taxDebtor: "Lista de devedores fiscais",
      insolvency: "Registro de insolvências",
    },
    status: {
      verified: "Verificado",
      notRegistered: "Sem registro",
      warning: "Alerta",
      unavailable: "Verificação indisponível",
      notConfigured: "Indisponível para este país",
      missingIdentifier: "Falta o identificador",
    },
    provider: {
      euVies: "VIES (UE)",
      czAdis: "Registro de IVA tcheco (ADIS)",
      czAres: "Registro de empresas tcheco (ARES)",
      czIsir: "Registro de insolvências tcheco (ISIR)",
      skRpo: "Registro de pessoas jurídicas eslovaco (RPO)",
      skRuz: "Registro de demonstrações financeiras eslovaco (RÚZ)",
      skFsDebtors: "Lista de devedores fiscais eslovaca (Receita)",
      none: "Sem fonte",
    },
    notConfiguredReason: {
      country:
        "Ainda não há registro público gratuito conectado para este país.",
      keyRequired:
        "O registro exige uma chave de acesso cadastrada, que não está configurada.",
      noFreeSource:
        "Este país não tem registro público gratuito para esta verificação.",
    },
  },
  fields: {
    companyId: "Empresa",
    partnerId: "Contato",
    checkKinds: "Verificações",
    checkKind: "Verificação",
    status: "Resultado",
    provider: "Registro",
    subject: "Identificador consultado",
    checkedAt: "Consultado em",
    sourceDate: "Dados do registro de",
    partnerName: "Contato",
    country: "País",
    results: "Resultados",
    checked: "Verificações feitas",
    stored: "Resultados salvos",
    vendorsOnly: "Só fornecedores",
    olderThanDays: "Verificar de novo resultados com mais de (dias)",
    limit: "Contatos por rodada",
    partnersChecked: "Contatos verificados",
    partnersRemaining: "Contatos pendentes",
    onlyLatest: "Só o último resultado",
    stale: "Precisa verificar de novo",
    total: "Total",
    items: "Resultados da verificação",
    warnings: "Alertas",
    finding: "Ocorrência",
  },
  placeholders: {
    olderThanDays: "30",
    limit: "20",
  },
  details: {
    registryName: "Nome no registro",
    registryAddress: "Endereço no registro",
    registeredSince: "Registrada desde",
    terminatedOn: "Encerrada em",
    legalForm: "Natureza jurídica",
    nameMatches: "O nome confere com o contato",
    unreliablePayer: "Contribuinte de IVA não confiável",
    publishedIbans: "Contas bancárias publicadas",
    partnerIban: "Conta bancária do contato",
    debtAmount: "Dívida fiscal listada",
    lastStatementPeriodEnd: "Últimas demonstrações do exercício encerrado em",
    lastStatementFiledOn: "Depositadas em",
    statementCount: "Demonstrações depositadas",
    proceedings: "Processos de insolvência",
    activeProceedings: "Processos em aberto",
    consultationNumber: "Número de consulta VIES",
    errorCode: "Resposta do registro",
    unreadableResponse:
      "Não conseguimos ler a resposta do registro. Verifique este contato novamente.",
    attribution: "Fonte e licença",
    notConfiguredReason: "Por que a verificação não rodou",
    yes: "Sim",
    no: "Não",
    none: "Nenhuma",
  },
  warnings: {
    unpublishedIban:
      "A conta bancária deste contato não está na lista publicada. Se pagar nela, você pode responder pelo IVA do fornecedor.",
    unreliablePayer:
      "O fisco classifica este fornecedor como contribuinte de IVA não confiável.",
    terminated: "Segundo o registro, esta empresa foi encerrada.",
    debtorListed: "Este contato está na lista publicada de devedores fiscais.",
    activeInsolvency:
      "O registro de insolvências mostra um processo em aberto.",
    noRecentStatement:
      "Nenhuma demonstração financeira depositada nos últimos dois anos.",
    nameMismatch:
      "O nome no registro é diferente do nome do contato. Confira se é a empresa certa.",
  },
  check: {
    title: "Verificar um contato em registros públicos",
    titleShort: "Verificar contato",
    description:
      "Confere um cliente ou fornecedor nos registros públicos gratuitos do país dele: número de IVA da UE, situação no IVA, contas publicadas, registro de empresas, demonstrações depositadas, devedores fiscais e insolvência. Cada resultado fica salvo com a data.",
    success: "Contato verificado",
    action: "Rodar verificações",
    empty: "Nenhuma verificação feita ainda.",
  },
  list: {
    title: "Verificação de contatos em registros",
    titleShort: "Resultados da verificação",
    description:
      "Últimos resultados dos registros públicos para seus clientes e fornecedores, com alertas primeiro.",
    success: "Resultados carregados",
    empty: "Nenhum contato verificado ainda",
    emptyHint:
      "Verifique um cliente ou fornecedor nos registros públicos do país dele.",
    recheckAction: "Verificar fornecedores de novo",
    verifyAction: "Verificar um contato",
  },
  record: {
    title: "Contato nos registros",
    description: "A última resposta de cada registro público.",
    openContact: "Abrir contato",
    checkAgain: "Verificar de novo",
  },
  recheck: {
    title: "Verificar fornecedores de novo em registros públicos",
    titleShort: "Verificar fornecedores de novo",
    description:
      "Roda de novo as verificações dos contatos cujo último resultado falta ou passou do limite. Faça antes de cada lote de pagamentos.",
    success: "Nova verificação concluída",
    action: "Verificar agora",
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira os campos e tente de novo.",
    },
    unauthorized: {
      title: "Sem login",
      description: "Entre na sua conta para verificar contatos.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem permissão para os contatos desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Contato não encontrado.",
    },
    conflict: {
      title: "Conflito",
      description:
        "Os dados mudaram nesse meio-tempo. Recarregue e tente de novo.",
    },
    network: {
      title: "Erro de rede",
      description: "O servidor não responde. Tente de novo.",
    },
    server: {
      title: "Erro no servidor",
      description: "A verificação falhou de forma inesperada.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte as alterações antes de sair.",
    },
    partnerNotFound: "Contato não encontrado nesta empresa.",
  },
};
