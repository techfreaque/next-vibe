import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "viagens a trabalho",
    fleet: "carros da empresa",
    tax: "impostos",
  },
  enums: {
    status: {
      requested: "Aguardando aprovação",
      approved: "Aprovada",
      rejected: "Recusada",
      settled: "Acertada",
    },
    transport: {
      companyVehicle: "Carro da empresa",
      privateCar: "Carro próprio",
      publicTransport: "Trem, ônibus ou avião",
      other: "Outro",
    },
    decision: {
      approve: "Aprovar a viagem",
      reject: "Recusar a viagem",
    },
    tripPurpose: {
      business: "A trabalho",
      private: "Particular",
    },
    fuel: {
      petrol: "Gasolina",
      diesel: "Diesel",
      hybrid: "Híbrido",
      plugInHybrid: "Híbrido plug-in",
      electric: "Elétrico",
      gas: "Gás (GLP, GNV)",
    },
    issue: {
      gap: "Km faltando entre dois trajetos",
      overlap: "Dois trajetos com os mesmos km",
    },
  },
  fields: {
    companyId: "Empresa",
    employeeId: "Colaborador em viagem",
    employeeIdHelp: "Deixe em branco para registrar a viagem em seu nome.",
    status: "Status",
    purpose: "Motivo da viagem",
    destination: "Destino",
    destinationCountry: "País de destino",
    destinationCountryHelp: "Código de duas letras, por exemplo DE ou SK.",
    departAt: "Saída",
    returnAt: "Retorno",
    transport: "Meio de transporte",
    vehicleAssetId: "Carro da empresa",
    distanceKm: "Distância (km)",
    breakfasts: "Cafés da manhã fornecidos",
    lunches: "Almoços fornecidos",
    dinners: "Jantares fornecidos",
    mealsHelp:
      "Refeições pagas pela empresa ou pelo anfitrião reduzem a diária.",
    foreignDailyRate: "Diária no exterior",
    foreignDailyRateHelp:
      "Valor de um dia inteiro no país de destino conforme a tabela oficial. Obrigatório em viagens ao exterior.",
    advance: "Adiantamento pago",
    decision: "Decisão",
    note: "Observação",
    perDiemAccountId: "Conta de diárias",
    mileageAccountId: "Conta de reembolso de quilometragem",
    accountHelp: "Deixe em branco e o contador escolhe a conta no lançamento.",
    orderNumber: "Viagem",
    perDiem: "Diárias",
    mileage: "Reembolso por quilometragem (carro próprio)",
    total: "Total",
    netDue: "A pagar ao colaborador",
    expenseReport: "Relatório de despesas",
    days: "Dias",
    day: "Dia",
    hours: "Horas",
    allowance: "Diária",
    mealCut: "Desconto de refeições",
    amount: "Valor",
    profileId: "Regras do país",
    legalBasis: "Base legal",
    currency: "Moeda",
    orders: "Viagens",
    assetId: "Carro do cadastro de ativos",
    plate: "Placa",
    fuel: "Combustível",
    powerKw: "Potência (kW)",
    engineCc: "Cilindrada (cm³)",
    firstRegistration: "Primeiro emplacamento",
    annualTaxBase: "Imposto anual pela tabela de faixas",
    annualTaxBaseHelp:
      "Valor anual para este motor conforme a tabela oficial, antes dos ajustes por idade e combustível.",
    businessUseFrom: "Uso a trabalho desde",
    businessUseTo: "Uso a trabalho até",
    from: "De",
    to: "Para",
    driverEmployeeId: "Motorista",
    travelOrderId: "Ordem de viagem",
    tripDate: "Data",
    odometerStart: "Hodômetro na saída",
    odometerEnd: "Hodômetro na chegada",
    tripPurpose: "Tipo de trajeto",
    route: "Trajeto",
    fuelLitres: "Combustível (litros)",
    fuelCost: "Custo do combustível",
    km: "Km",
    trips: "Trajetos",
    businessKm: "Km a trabalho",
    privateKm: "Km particulares",
    businessShare: "Parcela a trabalho",
    consumption: "Litros por 100 km",
    findings: "Conferência do hodômetro",
    vehicleName: "Carro",
    taxYear: "Ano fiscal",
    advancesPaid: "Antecipações já pagas",
    months: "Meses de uso",
    agePercent: "Ajuste por idade (%)",
    fuelPercent: "Ajuste por combustível (%)",
    exempt: "Isento",
    missingBase: "Falta o valor anual",
    tax: "Imposto",
    totalTax: "Imposto do ano",
    balance: "Saldo a pagar",
    dueDate: "Vencimento",
    frequency: "Antecipações no próximo ano",
    instalments: "Parcelas de antecipação",
    number: "Nº",
    savedAt: "Salvo",
    odometer: "Conta-quilómetros",
  },
  frequency: {
    NONE: "Sem antecipações",
    QUARTERLY: "Trimestral",
    MONTHLY: "Mensal",
  },
  list: {
    title: "Viagens a trabalho",
    titleShort: "Viagens",
    description:
      "Cada viagem a trabalho com aprovação, diárias, quilometragem e acerto de contas.",
    success: "Viagens carregadas",
    empty: "Nenhuma viagem a trabalho ainda.",
  },
  get: {
    openTrip: "Abrir viagem",
    loggedDistance: "Distância no diário de bordo",
    noLoggedDistance: "Ainda não há trajetos registrados",
    companyCarHelp:
      "O carro da empresa não dá direito a reembolso por quilometragem.",
    title: "Viagem a trabalho",
    titleShort: "Viagem",
    description:
      "Uma viagem a trabalho com aprovação, diárias, quilometragem e relatório de despesas.",
    success: "Viagem carregada",
    trip: "A viagem",
    money: "Quanto custa",
    openTraveller: "Abrir a ficha do viajante",
    back: "Voltar",
  },
  create: {
    clock: "{{label}} (horário no formato de 24 horas)",
    title: "Solicitar viagem a trabalho",
    titleShort: "Nova viagem",
    description:
      "Informe para onde e quando. Diárias e quilometragem são estimadas pelas regras do seu país.",
    success: "Viagem solicitada",
    submit: "Pedir aprovação",
    more: "Refeições incluídas e adiantamento",
  },
  decide: {
    title: "Aprovar ou recusar uma viagem",
    titleShort: "Aprovar ou recusar",
    description:
      "Antes da viagem, decide o gestor do colaborador, um sócio ou um administrador. Ninguém aprova a própria viagem.",
    success: "Decisão salva",
    submit: "Salvar decisão",
  },
  settle: {
    title: "Acertar uma viagem a trabalho",
    titleShort: "Acertar",
    description:
      "Informe o horário real de retorno, os km rodados e as refeições. Isso gera o relatório de despesas com diárias e quilometragem; anexe lá os comprovantes de hotel e passagens.",
    success: "Viagem acertada",
    submit: "Acertar a viagem",
    openReport: "Abrir relatório de despesas",
    meals: "Refeições que não pagou",
    accounts: "Contas para a contabilidade",
  },
  vehicle: {
    title: "Cadastrar carro da empresa",
    titleShort: "Carro da empresa",
    description:
      "Informe placa, motor e primeiro emplacamento de um carro do cadastro de ativos. O diário de bordo e o imposto veicular usam esses dados.",
    success: "Carro salvo",
    submit: "Salvar carro",
  },
  logbook: {
    chooseVehicle: "Escolha um carro da empresa",
    noVehicles: "Cadastre primeiro um carro da empresa.",
    periodFrom: "Início do período",
    periodTo: "Fim do período",
    title: "Diário de bordo",
    titleShort: "Diário de bordo",
    description:
      "Cada trajeto de um carro da empresa com leituras do hodômetro, parcela a trabalho e abastecimentos.",
    success: "Diário de bordo carregado",
    show: "Ver diário de bordo",
    empty: "Nenhum trajeto registrado para este carro.",
    noFindings: "As leituras do hodômetro batem.",
    chooseCar: "Escolha um carro da empresa para ver as viagens.",
  },
  trip: {
    chooseDate: "Escolher data",
    noOrder: "Sem viagem de trabalho",
    linkHelp:
      "Para um trajeto de trabalho, escolha uma viagem que corresponda ao veículo, à data e ao condutor. Também pode registar o trajeto a partir da própria viagem.",
    orderIneligible:
      "A viagem de trabalho não corresponde ao trajeto. Confirme o veículo, a data e o condutor.",
    savedWithoutOrder:
      "O trajeto foi guardado no registo sem associação a uma viagem de trabalho.",
    title: "Registrar trajeto",
    titleShort: "Novo trajeto",
    description:
      "Uma linha por trajeto: data, percurso, leituras do hodômetro e combustível. A leitura inicial precisa bater com a final do trajeto anterior.",
    success: "Trajeto registrado",
    submit: "Registrar trajeto",
    finding: "Confira o hodômetro: {{km}} km não batem com o trajeto anterior.",
    fuel: "Combustível comprado nesta viagem",
  },
  motorTax: {
    title: "Imposto sobre veículos",
    titleShort: "Imposto veicular",
    description:
      "Imposto anual dos carros da empresa usados a trabalho, com ajustes por idade e combustível, saldo após antecipações e antecipações do próximo ano.",
    success: "Imposto calculado",
    submit: "Calcular",
    noVehicles: "Nenhum carro da empresa foi usado a trabalho neste ano.",
    missingBase:
      "Alguns carros ainda estão sem o valor anual da tabela de faixas. Informe no cadastro do carro antes de declarar.",
  },
  draft: {
    title: "Rascunho para revisão",
    notice:
      "Valores e regras são um rascunho do perfil do país. Seu contador confere tudo antes de qualquer pagamento ou declaração.",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Alguns campos estão faltando ou são inválidos.",
    },
    network: {
      title: "Problema de conexão",
      description: "A solicitação não chegou ao servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Entre primeiro",
      description: "Entre na sua conta para gerenciar viagens a trabalho.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Seu papel nesta empresa não permite isso.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Esta viagem, carro ou empresa não existe ou não é sua.",
    },
    server: {
      title: "Erro no servidor",
      description: "Algo deu errado do nosso lado. Tente de novo em instantes.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Aconteceu algo inesperado.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Conflito",
      description:
        "O registro mudou nesse meio tempo. Recarregue e tente de novo.",
    },
    notConfigured:
      "As regras de viagem para {{country}} ainda não foram configuradas. Peça ao seu contador para incluí-las no perfil do país.",
    notConfiguredCurrency:
      "As regras de viagem valem só para contabilidades em {{currency}}.",
    motorTaxNotFiled:
      "Neste país as empresas não entregam declaração; o órgão calcula o imposto de cada veículo.",
    noEmployee:
      "Você não tem cadastro de colaborador nesta empresa. Peça ao RH para vincular seu login.",
    employeeInvalid: "Esta pessoa não é um colaborador ativo da empresa.",
    notSelfService:
      "Só sócios, administradores e contadores registram viagens para outras pessoas.",
    returnBeforeDeparture: "O retorno precisa ser depois da saída.",
    foreignRateMissing:
      "Esta é uma viagem ao exterior. Informe a diária de um dia inteiro para {{country}} conforme a tabela oficial.",
    vehicleRequired: "Escolha o carro da empresa para esta viagem.",
    vehicleInvalid: "Este carro não está no cadastro de ativos da empresa.",
    wrongStatus:
      "Esta viagem está com status {{status}} e não pode ser alterada assim.",
    ownTrip: "Ninguém aprova a própria viagem.",
    notApprover:
      "Só o gestor do colaborador, um sócio ou um administrador decide sobre uma viagem.",
    accountInvalid: "Esta conta não existe no plano de contas da empresa.",
    odometerOrder: "A leitura final não pode ser menor que a inicial.",
    vehicleNotRegistered:
      "Cadastre este carro primeiro (placa, motor, primeiro emplacamento).",
    orderInvalid: "Esta ordem de viagem não pertence à empresa.",
  },
};
