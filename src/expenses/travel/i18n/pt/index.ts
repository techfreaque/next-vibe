import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "viagens a trabalho",
    fleet: "carros da empresa",
    tax: "impostos",
  },
  enums: {
    status: {
      withdrawn: "Retirada",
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
      order: "Dois trajetos estão na ordem errada",
    },
    tripChange: {
      corrected: "Corrigido",
      cancelled: "Cancelado",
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
    assetId: "Carro da lista de bens da empresa",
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
    travelOrderId: "Viagem a trabalho",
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
    occasion: "Cliente ou motivo",
  },
  frequency: {
    NONE: "Sem antecipações",
    QUARTERLY: "Trimestral",
    MONTHLY: "Mensal",
  },
  list: {
    search: "Buscar por lugar, pessoa ou número da viagem",
    from: "Em viagem a partir de",
    to: "Em viagem até",
    title: "Viagens a trabalho",
    titleShort: "Viagens",
    description:
      "Cada viagem a trabalho com aprovação, diárias, quilometragem e acerto de contas.",
    success: "Viagens carregadas",
    empty: "Nenhuma viagem a trabalho ainda.",
  },
  get: {
    waitsFor: "Aguardando a aprovação de {{names}}",
    noApprover:
      "Ninguém mais nesta empresa pode aprovar a viagem ainda. Adicione um proprietário ou administrador, ou defina o gestor de quem viaja.",
    howPaid:
      'Depois da viagem, clique em "Acertar". Diárias e recibos são enviados juntos e pagos.',
    approvers: "Pode aprovar",
    decidedBy: "Decidido por",
    decidedOn: "Decidido em",
    approvedBy: "Aprovada por {{name}} em {{date}}",
    rejectedBy: "Recusada por {{name}} em {{date}}",
    addReceipt: "Adicionar recibo",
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
    back: "Voltar",
    meals: "Refeições incluídas",
    mealCounts:
      "Café da manhã: {{breakfasts}}, almoço: {{lunches}}, jantar: {{dinners}}",
    onTheWay: "No caminho",
  },
  create: {
    time: "Hora",
    needDateAndTime: "Escolha uma data e informe a hora.",
    needDate: "Escolha uma data.",
    needTime: "Informe a hora, por exemplo 08:30.",
    badTime: "Isso não é uma hora. Escreva assim: 08:30.",
    clock: "{{label}} (horário no formato de 24 horas)",
    title: "Solicitar viagem a trabalho",
    titleShort: "Nova viagem",
    description: "Diga para onde e quando. Logo abaixo você vê quanto volta.",
    success: "Viagem solicitada",
    submit: "Pedir aprovação",
    more: "Refeições incluídas e adiantamento",
    forMe: "Eu",
  },
  update: {
    title: "Alterar a viagem a trabalho",
    titleShort: "Alterar",
    description:
      "Corrija as datas, o lugar ou o meio de transporte. Depois a viagem precisa de nova aprovação.",
    success: "Viagem alterada",
    submit: "Salvar e pedir aprovação",
  },
  withdraw: {
    receiptsStay:
      "Os recibos salvos ficam como rascunho nas suas despesas. Se você pagou algo mesmo assim, envie por lá.",
    title: "Retirar a viagem a trabalho",
    titleShort: "Retirar",
    description:
      "A viagem não vai mais acontecer. Ela continua na lista como retirada.",
    success: "Viagem retirada",
    submit: "Retirar a viagem",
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
      "Confira o que aconteceu de fato: retorno, km e refeições. A soma abaixo muda na hora.",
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
    check: "Algo aqui ainda não bate",
    gapText:
      "Faltam {{km}} km entre os trajetos de {{first}} e {{second}} (de {{from}} a {{to}} km).",
    overlapText:
      "Os trajetos de {{first}} e {{second}} contam os mesmos km, de {{from}} a {{to}}.",
    showMore: "Mostrar mais {{count}}",
    chooseVehicle: "Escolha um carro da empresa",
    noVehicles: "Cadastre primeiro um carro da empresa.",
    periodFrom: "Início do período",
    periodTo: "Fim do período",
    title: "Diário de bordo",
    titleShort: "Diário de bordo",
    description:
      "Cada trajeto de um carro da empresa com as leituras. Escolha um carro, registre um trajeto ou abra um para corrigir.",
    success: "Diário de bordo carregado",
    show: "Ver diário de bordo",
    emptyCar: "Ainda não há trajetos deste carro.",
    empty: "Não há trajetos deste carro neste período.",
    noFindings: "As leituras do hodômetro batem.",
    chooseCar: "Escolha um carro",
    orderText:
      "No hodômetro, o trajeto de {{second}} vem depois do de {{first}} (em {{to}} km), mas a data é anterior. Uma data ou leitura está errada.",
    enterMissing: "Registrar o trajeto que falta",
    nothingFound: "Nenhum trajeto corresponde à busca.",
    search: "Buscar por lugar, cliente, motorista ou data",
    driveCount: "Trajetos: {{count}}",
    lastReading: "Última leitura",
    noReading: "Nada registrado ainda",
    noFuel: "Nenhum abastecimento registrado",
    noDriver: "Motorista não informado",
    cancelled: "Cancelado",
    corrected: "corrigido",
    downloadCsv: "Baixar para Excel",
    copyCsv: "Copiar como tabela",
    copiedCsv: "Copiado",
    copyFailed: "Não foi possível copiar. Tente de novo.",
  },
  trip: {
    routeHelp: "De onde para onde, por exemplo São Paulo - Santos - São Paulo.",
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
      "Comece pela data. A leitura certa para esse dia aparece sozinha, também para um trajeto da semana passada.",
    success: "Trajeto salvo",
    submit: "Salvar trajeto",
    fuel: "Abastecimento neste trajeto",
    occasionHelp:
      "Quem você visitou ou para que foi o trajeto, por exemplo: Silva Ltda., conserto.",
    readNone:
      "Este carro ainda não tem trajetos. Leia os dois números no hodômetro.",
    readFirst:
      "Não há trajeto antes deste dia. O seguinte começa em {{km}} km ({{date}}), então este termina ali no máximo. Informe o que o hodômetro marcava na saída.",
    readClash:
      "As leituras antes e depois deste dia não batem: {{beforeKm}} km em {{before}}, mas {{afterKm}} km em {{after}}. Informe o que o hodômetro marcava e depois corrija o trajeto errado.",
    readBefore: "Antes o carro estava com {{km}} km ({{date}}).",
    readAfter: "O trajeto seguinte começa em {{km}} km ({{date}}).",
    distance: "Seu trajeto: {{km}} km.",
    fitBefore: "Em {{date}} o carro já estava com {{km}} km",
    fitAfter: "Em {{date}} o carro estava só com {{km}} km",
    fitHelp:
      "O trajeto não combina com esse dia. Confira a data e as leituras, ou use a leitura certa.",
    useStart: "Começar em {{km}} km",
    useEnd: "Terminar em {{km}} km",
    saveAnyway: "As leituras estão certas, salvar assim",
    saveAnywayHelp:
      "Vale, por exemplo, se o hodômetro foi trocado. O diário continua mostrando a diferença.",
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
    vehicleHasDrives:
      "Já há trajetos com este carro no diário de bordo. O carro desta viagem não pode mais ser trocado.",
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
    orderInvalid: "Esta viagem a trabalho não é da empresa.",
    driveCancelled: "Este trajeto já está cancelado.",
    notYourDrive:
      "Só o motorista, quem registrou e a contabilidade podem alterar.",
    nothingChanged: "Nada mudou ainda. Altere um dado primeiro.",
    driveBefore:
      "Em {{date}} o carro já estava com {{km}} km. Confira a data e a leitura inicial, ou confirme que as leituras estão certas.",
    driveAfter:
      "Em {{date}} o carro estava só com {{km}} km. Confira a data e a leitura final, ou confirme que as leituras estão certas.",
  },
  drive: {
    title: "Trajeto",
    titleShort: "Trajeto",
    description:
      "Um trajeto do diário com as leituras, o que não bate e cada alteração.",
    success: "Trajeto carregado",
    openOn: "Abrir o trajeto de {{date}}",
    enteredBy: "Registrado por",
    enteredOn: "Registrado em",
    history: "Histórico",
    enteredEvent: "Registrado por {{name}}",
    correctedEvent: "Corrigido por {{name}}",
    cancelledEvent: "Cancelado por {{name}}",
    because: "Motivo: {{reason}}",
    nothing: "Não informado",
    unknownPerson: "uma conta excluída",
    cancelledTitle: "Este trajeto está cancelado",
    cancelledHelp:
      "Continua no diário para a Receita, mas não entra mais em nenhum total.",
  },
  driveUpdate: {
    title: "Corrigir trajeto",
    titleShort: "Corrigir",
    description:
      "Altere o que está errado e diga por quê. Os dados antigos continuam visíveis no histórico.",
    success: "Trajeto corrigido",
    submit: "Salvar correção",
    reason: "Por que você está alterando?",
    reasonHelp:
      "A Receita quer ver isso, por exemplo: erro de digitação na leitura final.",
  },
  driveCancel: {
    title: "Cancelar trajeto",
    titleShort: "Cancelar trajeto",
    description:
      "Para um trajeto que não aconteceu ou foi registrado duas vezes. Ele fica no diário como cancelado e não conta mais.",
    success: "Trajeto cancelado",
    submit: "Cancelar este trajeto",
    reason: "Por que você está cancelando?",
    reasonHelp: "Por exemplo: registrado duas vezes.",
  },
  payback: {
    column: "A reembolsar",
    you: "Você recebe {{amount}} de volta",
    person: "{{name}} recebe {{amount}} de volta",
    someone: "Esta viagem dá {{amount}} de reembolso",
    nothing: "Por enquanto, nada a reembolsar por esta viagem",
    giveBack: "{{amount}} do adiantamento voltam para a empresa",
    cancelled: "Esta viagem não vai acontecer, então nada será pago",
    day: "Diária de {{day}}",
    hours: "{{hours}} h em viagem",
    tooShort: "curto demais para uma diária",
    mealCut: "{{allowance}} menos {{cut}} por refeições já pagas",
    perKm: "{{km}} km a {{rate}} cada",
    receiptOf: "Recibo de {{day}}",
    companyPaid: "pago pela empresa, não entra na soma",
    advance: "Adiantamento já pago",
    sum: "Total a reembolsar",
    owed: "Volta para a empresa",
    waiting: "Informe saída e retorno e veja aqui quanto volta.",
    receiptsLater:
      "Hotel, passagens e táxi entram à parte. Você adiciona os recibos na página da viagem.",
    receiptHint:
      "Pagou hotel, passagem ou táxi? Adicione o recibo e ele entra na soma.",
    basis:
      "Calculado conforme: {{basis}}. Peça ao contador para conferir os valores antes de pagar.",
  },
  next: {
    draftTitle: "Falta um passo: enviar",
    draftHelp:
      "Abra o relatório e envie. Depois da aprovação, o dinheiro é pago.",
    submitted: "Enviado. Aguardando aprovação",
    approved: "Aprovado. Agora vem o pagamento",
    paid: "O dinheiro já foi pago",
  },
};
