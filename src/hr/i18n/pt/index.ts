import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Funcionários",
  tags: {
    hr: "RH",
    employee: "funcionários",
    department: "departamentos",
    timeOff: "ausências",
  },
  enums: {
    workWeekday: {
      monday: "Segunda-feira",
      tuesday: "Terça-feira",
      wednesday: "Quarta-feira",
      thursday: "Quinta-feira",
      friday: "Sexta-feira",
      saturday: "Sábado",
      sunday: "Domingo",
    },
    employmentType: {
      fullTime: "Tempo integral",
      partTime: "Meio período",
      contractor: "Prestador de serviço",
      intern: "Estagiário",
    },
    timeOffUnit: {
      days: "Dias",
      hours: "Horas",
    },
    timeOffStatus: {
      draft: "Rascunho",
      submitted: "Aguardando aprovação",
      approved: "Aprovada",
      refused: "Recusada",
      cancelled: "Cancelada",
    },
    statusFilter: {
      active: "Ativos",
      archived: "Arquivados",
      all: "Todos",
    },
    requestScope: {
      all: "Todas as solicitações",
      mine: "Minhas solicitações",
      toApprove: "Para aprovar",
    },
    teamDay: {
      there: "Presente",
      away: "Ausente",
      trip: "Em viagem a trabalho",
      requested: "Ausência pedida",
      holiday: "Feriado",
      free: "Folga",
    },
  },
  defaultTypes: {
    paidLeave: "Férias",
    sickLeave: "Licença médica",
    unpaidLeave: "Licença não remunerada",
  },
  fields: {
    workWeek: {
      label: "Dias habituais de trabalho",
      description:
        "Selecione os dias em que a pessoa costuma trabalhar. Se desmarcar todos, só os turnos com data contarão.",
    },
    extraWorkDays: {
      label: "Turnos extras",
      description: "Adicione as datas de trabalho fora da escala semanal.",
    },
    daysOff: {
      label: "Folgas programadas",
      description:
        "Adicione as datas de folga, inclusive os feriados em que a pessoa não trabalha.",
    },
    companyId: {
      label: "Empresa",
      description: "A empresa a que este registro pertence.",
    },
    search: {
      label: "Buscar",
      description: "Nome, matrícula, cargo ou e-mail.",
      placeholder: "Buscar",
    },
    statusFilter: {
      label: "Status",
      description: "Mostrar registros ativos, arquivados ou todos.",
    },
    page: {
      label: "Página",
      description: "Número da página, a partir de 1.",
    },
    pageSize: {
      label: "Por página",
      description: "Linhas por página (máx. 200).",
    },
    name: {
      label: "Nome",
      description: "Nome completo, como consta no contrato e no holerite.",
      placeholder: "Ana Souza",
    },
    employeeNumber: {
      label: "Matrícula",
      description: "O número interno do funcionário. Único por empresa.",
      placeholder: "E-0001",
    },
    jobTitle: {
      label: "Cargo",
      description: "O que a pessoa faz, por exemplo Líder de estoque.",
      placeholder: "Líder de estoque",
    },
    workEmail: {
      label: "E-mail corporativo",
      description: "Onde os colegas falam com esta pessoa.",
      placeholder: "nome@example.com",
    },
    workPhone: {
      label: "Telefone corporativo",
      description: "Ramal direto ou celular da empresa.",
      placeholder: "+55 11 91234-5678",
    },
    departmentId: {
      label: "Departamento",
      description: "O departamento em que esta pessoa trabalha.",
    },
    departmentFilter: {
      description: "Só pessoas deste departamento.",
    },
    managerId: {
      label: "Gestor",
      description:
        "A quem esta pessoa se reporta. O gestor aprova as ausências dela.",
    },
    employmentType: {
      label: "Tipo de vínculo",
      description:
        "Tempo integral, meio período, prestador de serviço ou estagiário.",
    },
    employmentTypeFilter: {
      description: "Só este tipo de vínculo.",
    },
    weeklyHours: {
      label: "Horas semanais",
      description: "Carga horária semanal prevista no contrato.",
      placeholder: "40",
    },
    startDate: {
      label: "Data de início",
    },
    endDate: {
      label: "Data de término",
    },
    employeeStartDate: {
      description: "Primeiro dia de trabalho.",
    },
    employeeEndDate: {
      description: "Último dia de trabalho, se já souber.",
    },
    archiveEndDate: {
      description: "Último dia de trabalho. Em branco, vale hoje.",
    },
    country: {
      label: "País de trabalho",
      description: "Escolha o país onde a pessoa trabalha.",
      placeholder: "Escolher um país",
    },
    loginEmail: {
      label: "E-mail de acesso",
      description:
        "E-mail de um membro da empresa. Com login, a pessoa pode pedir as próprias ausências.",
      placeholder: "nome@example.com",
    },
    iban: {
      label: "IBAN",
      description: "Conta bancária para reembolso de despesas.",
      placeholder: "DE89 3704 0044 0532 0130 00",
    },
    hourlyCost: {
      label: "Custo por hora",
      description:
        "Custo por hora na moeda da empresa, usado para valorizar as folhas de horas.",
      placeholder: "32.50",
    },
    notes: {
      label: "Anotações privadas",
      description:
        "Visíveis só para proprietários, administradores e contadores.",
      placeholder: "Detalhes do contrato, combinados",
    },
    isActive: {
      label: "Ativo",
    },
    code: {
      label: "Código",
    },
    departmentName: {
      description: "Nome do departamento, por exemplo Estoque.",
      placeholder: "Estoque",
    },
    departmentCode: {
      description: "Código curto para relatórios. Único por empresa.",
      placeholder: "EST",
    },
    parentId: {
      label: "Departamento superior",
      description: "O departamento ao qual este pertence.",
    },
    managerEmployeeId: {
      label: "Chefe do departamento",
      description: "O funcionário que lidera este departamento.",
    },
    createDimension: {
      label: "Custos por departamento nos relatórios",
      description:
        "Cria uma dimensão de departamento correspondente na contabilidade, para lançar custos e despesas nela.",
    },
    typeName: {
      description:
        "Nome que os funcionários veem, por exemplo Dias de treinamento.",
      placeholder: "Dias de treinamento",
    },
    typeCode: {
      description: "Código fixo para exportações, por exemplo TREINAMENTO.",
      placeholder: "TREINAMENTO",
    },
    typeActive: {
      description: "Tipos arquivados não podem mais ser solicitados.",
    },
    unit: {
      label: "Unidade",
      description: "Contado em dias ou em horas.",
    },
    isPaid: {
      label: "Remunerada",
      description: "O funcionário continua recebendo durante esta ausência.",
    },
    requiresApproval: {
      label: "Exige aprovação",
      description:
        "O gestor aprova cada solicitação. Desligado: a solicitação é aprovada assim que enviada.",
    },
    requiresAllocation: {
      label: "Exige direito registrado",
      description:
        "Cada pessoa só pode usar o direito do ano. Desligado: sem limite, como na licença médica.",
    },
    sortOrder: {
      label: "Ordem",
      description: "Números menores aparecem primeiro.",
    },
    employeeId: {
      label: "Funcionário",
      description: "O funcionário.",
    },
    employeeFilter: {
      description: "Só este funcionário.",
    },
    typeId: {
      label: "Tipo de ausência",
      description: "Férias, licença médica ou outro tipo.",
    },
    typeFilter: {
      description: "Só este tipo.",
    },
    year: {
      label: "Ano",
      description: "O ano civil a que o direito se refere.",
    },
    yearFilter: {
      description: "Só este ano civil.",
    },
    balanceYear: {
      description: "Ano civil. Em branco, vale o ano atual.",
    },
    amount: {
      label: "Quantidade",
    },
    allocationAmount: {
      description:
        "Número de dias ou horas. Um valor negativo corrige um registro anterior.",
    },
    note: {
      label: "Observação",
      description: "O motivo, por exemplo saldo do ano passado.",
      placeholder: "Saldo do ano passado",
    },
    requestEmployee: {
      description:
        "Quem vai se ausentar. Sem permissão de administrador: você mesmo.",
    },
    requestStart: {
      description: "Primeiro dia de ausência.",
    },
    requestEnd: {
      description:
        "Último dia de ausência. Deixe em branco para pedir só um dia.",
    },
    hours: {
      label: "Horas",
      description: "Horas de ausência, para tipos contados em horas.",
    },
    reason: {
      label: "Motivo",
      description: "Opcional. Quem aprova vai ver.",
      placeholder: "Férias de verão",
    },
    requestId: {
      label: "Solicitação de ausência",
      description: "A solicitação a alterar.",
    },
    requestStatus: {
      label: "Status",
      description: "Rascunho, aguardando, aprovada, recusada ou cancelada.",
    },
    scope: {
      label: "Mostrar",
      description: "Todas as solicitações, as suas ou as que aguardam você.",
    },
    decisionNote: {
      label: "Recado para o funcionário",
      description: "Aparece para o funcionário junto com a decisão.",
      placeholder: "Bom descanso",
    },
  },
  figures: {
    title: "Números de RH",
    description:
      "Pessoas por departamento e tipo, quem está ausente hoje e quais pedidos aguardam uma decisão.",
    range: "Período",
    peopleByDepartment: "Pessoas por departamento",
    peopleByType: "Pessoas por tipo de contrato",
    absentToday: "Ausentes hoje",
    absentTodayHint: "Pessoas com ausência aprovada para hoje.",
    absentTodayList: "Quem está ausente hoje",
    requestsToApprove: "Ausências a aprovar",
    noDepartment: "Sem departamento",
    ownTeamOnly: "Somente você e as pessoas que você gerencia.",
  },
  response: {
    id: "ID",
    total: "Total",
    currentPage: "Página",
    pageSizeApplied: "Por página",
    pageCount: "Páginas",
    selectedCompanyId: "Empresa",
    canWrite: "Pode editar",
    canSeePrivate: "Vê dados privados",
    hasLogin: "Tem login",
    employee: "Funcionário",
    department: "Departamento",
    type: "Tipo de ausência",
    allocation: "Direito",
    request: "Solicitação de ausência",
    path: "Departamento",
    depth: "Nível",
    employeeCount: "Nº de funcionários",
    dimensionId: "Dimensão contábil",
    directReports: "Liderados diretos",
    daysTakenThisYear: "Dias aprovados neste ano",
    allocated: "Direito",
    taken: "Aprovados",
    pending: "Aguardando",
    remaining: "Restam",
    carriedIn: "Transferido do ano anterior",
    carriedOut: "Transferido para o ano seguinte",
    lastYearLeft: "Restam do ano anterior",
    canSubmit: "Pode enviar",
    canDecide: "Pode decidir",
    canCancel: "Pode cancelar",
    why: "Como chegamos aqui",
    left: "O que resta",
    allowanceEntered: "Direito registrado",
  },
  errors: {
    workCalendarOverlap:
      "A mesma data não pode ser um turno e uma folga. Remova a data de uma das listas.",
    validation: {
      title: "Confira os dados",
      description: "Alguns campos estão faltando ou são inválidos.",
    },
    network: {
      title: "Sem conexão",
      description: "Não foi possível falar com o servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Entre primeiro",
      description: "Entre na sua conta para gerenciar funcionários.",
    },
    forbidden: {
      title: "Sem permissão",
      description: "Seu papel nesta empresa não permite isso.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Este registro não existe ou pertence a outra empresa.",
    },
    server: {
      title: "Erro no servidor",
      description: "Algo falhou do nosso lado. Tente de novo.",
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
      title: "Não é possível agora",
      description: "O registro mudou ou entra em conflito com outro.",
    },
    nameRequired: "Informe um nome.",
    invalidIban: "{{value}} não é um IBAN válido.",
    invalidDates: "A data de término é anterior à de início.",
    unknownDepartment: "Escolha um departamento desta empresa.",
    unknownManager: "Escolha um funcionário desta empresa.",
    unknownType: "Escolha um tipo de ausência desta empresa.",
    managerCycle:
      "Ninguém pode se reportar a si mesmo nem a alguém que se reporta a ele.",
    departmentCycle:
      "Um departamento não pode ficar dentro de si mesmo nem de um dos seus subdepartamentos.",
    duplicateNumber: "A matrícula {{number}} já é de {{name}}.",
    duplicateCode: "O código {{code}} já está em uso.",
    notAMember:
      "{{email}} não é membro desta empresa. Convide a pessoa primeiro e depois vincule o login.",
    loginLinked: "Este login já pertence a {{name}}.",
    managesOthers:
      "{{name}} ainda é gestor de {{names}}. Defina um novo gestor para eles primeiro.",
    departmentInUse:
      "{{name}} ainda tem {{employees}} funcionários ativos e {{children}} subdepartamentos ativos. Mova-os primeiro.",
    employeeInactive: "Este funcionário está arquivado.",
    hoursExceedSpan:
      "{{hours}} horas não cabem em {{days}} dias. Informe no máximo 24 horas por dia.",
    crossYear:
      "Divida esta ausência no fim do ano: um pedido até 31 de dezembro de {{year}} e outro a partir de 1 de janeiro. Cada ano desconta os seus próprios dias.",
    unitInUse:
      "Este tipo já tem direitos ou pedidos, então a unidade não muda. Crie um novo tipo.",
    typeInactive: "Este tipo de ausência está arquivado.",
    hoursRequired: "Informe as horas: este tipo é contado em horas.",
    noWorkingDays:
      "A pessoa não tem dias de trabalho programados nesse período.",
    zeroAmount: "Informe uma quantidade diferente de 0.",
    overlap: "{{name}} já tem ausência de {{start}} a {{end}}.",
    overBalance:
      "Restam só {{remaining}} de {{type}} em {{year}}. Esta solicitação precisa de {{amount}}.",
    notSelfService:
      "Você só pode pedir e alterar as suas próprias ausências. Administradores cuidam das de todos.",
    selfApproval: "Você não pode aprovar nem recusar a sua própria ausência.",
    notApprover:
      "Só o gestor do funcionário ou um administrador da empresa pode decidir esta solicitação.",
    wrongStatus:
      "Esta solicitação está {{status}}. Essa etapa não é possível agora.",
  },
  employeeCreate: {
    title: "Novo funcionário",
    titleShort: "Novo funcionário",
    description:
      "Cadastre uma pessoa que trabalha na empresa. O login é opcional.",
    success: {
      title: "Funcionário cadastrado",
      description: "O funcionário já está no quadro.",
    },
  },
  employeeList: {
    title: "Funcionários",
    titleShort: "Funcionários",
    description: "Todos que trabalham na empresa, por departamento.",
    success: {
      title: "Funcionários carregados",
      description: "O quadro de funcionários está atualizado.",
    },
  },
  employeeGet: {
    title: "Funcionário",
    titleShort: "Funcionário",
    description:
      "Um funcionário com departamento, gestor, liderados diretos e saldo de ausências do ano.",
    success: {
      title: "Funcionário carregado",
      description: "O cadastro do funcionário está atualizado.",
    },
  },
  employeeUpdate: {
    title: "Editar funcionário",
    titleShort: "Editar",
    description: "Altere cargo, departamento, gestor, login ou dados privados.",
    success: {
      title: "Funcionário salvo",
      description: "As alterações foram salvas.",
    },
  },
  employeeArchive: {
    title: "Arquivar funcionário",
    titleShort: "Arquivar",
    description: "Marque quem saiu da empresa. O histórico continua.",
    success: {
      title: "Funcionário arquivado",
      description: "Ele não aparece mais no quadro ativo.",
    },
    widget: {
      consequence:
        "A pessoa sai da lista de funcionários e não pode mais pedir ausência. Pedidos e direitos antigos permanecem.",
    },
  },
  departmentCreate: {
    title: "Novo departamento",
    titleShort: "Novo departamento",
    description: "Crie um departamento, se quiser dentro de outro.",
    success: {
      title: "Departamento criado",
      description: "Agora você pode colocar funcionários nele.",
    },
  },
  departmentList: {
    title: "Departamentos",
    titleShort: "Departamentos",
    description:
      "Como a empresa está organizada, com chefes e número de pessoas.",
    success: {
      title: "Departamentos carregados",
      description: "A estrutura de departamentos está atualizada.",
    },
  },
  departmentUpdate: {
    title: "Editar departamento",
    titleShort: "Editar",
    description: "Renomeie, mova ou troque o chefe de um departamento.",
    success: {
      title: "Departamento salvo",
      description: "As alterações foram salvas.",
    },
  },
  departmentArchive: {
    title: "Arquivar departamento",
    titleShort: "Arquivar",
    description: "Encerre um departamento onde ninguém mais trabalha.",
    success: {
      title: "Departamento arquivado",
      description: "Ele não aparece mais na estrutura ativa.",
    },
    widget: {
      consequence:
        "Só é possível quando não sobra nenhum funcionário ativo nem subdepartamento ativo nele.",
    },
  },
  typeCreate: {
    title: "Novo tipo de ausência",
    titleShort: "Novo tipo",
    description:
      "Crie um tipo de ausência, por exemplo dias de treinamento ou licença parental.",
    success: {
      title: "Tipo de ausência criado",
      description: "Os funcionários já podem solicitá-lo.",
    },
  },
  typeList: {
    title: "Tipos de ausência",
    titleShort: "Tipos de ausência",
    description:
      "As ausências que a sua empresa oferece e as regras de cada uma.",
    success: {
      title: "Tipos de ausência carregados",
      description: "A lista está atualizada.",
    },
  },
  typeUpdate: {
    title: "Editar tipo de ausência",
    titleShort: "Editar",
    description: "Renomeie um tipo, mude as regras ou arquive.",
    success: {
      title: "Tipo de ausência salvo",
      description: "As alterações valem para novas solicitações.",
    },
  },
  allocationCreate: {
    title: "Registrar direito a ausência",
    titleShort: "Registrar direito",
    description: "Quantos dias ou horas a pessoa pode tirar no ano.",
    carry: {
      done: "Transferido de {{year}} para {{next}}: {{amount}}",
      from: "Ano de onde vêm os dias",
      title: "Transferir as férias de {{year}}",
      help: "Os dias saem de {{year}} e contam em {{next}}. Nada conta duas vezes.",
      note: "Transferido de {{year}} para {{next}}",
    },
    success: {
      title: "Direito registrado",
      description: "Os dias já podem ser usados.",
    },
  },
  allocationList: {
    title: "Direito a ausência por ano",
    titleShort: "Direitos",
    description:
      "Os dias ou horas que cada pessoa recebe por ano. Quanto ainda resta está em Saldo de ausências.",
    success: {
      title: "Direitos carregados",
      description: "A lista está atualizada.",
    },
  },
  requestCreate: {
    title: "Solicitar ausência",
    titleShort: "Solicitar ausência",
    description: "Escolha o tipo e as datas. O envio é no próximo passo.",
    success: {
      title: "Rascunho salvo",
      description: "Envie para que o gestor receba.",
    },
  },
  requestList: {
    title: "Ausências",
    titleShort: "Ausências",
    description: "Solicitações por status e no calendário.",
    success: {
      title: "Ausências carregadas",
      description: "A lista está atualizada.",
    },
  },
  requestSubmit: {
    title: "Enviar solicitação",
    titleShort: "Enviar",
    description: "Mande o rascunho para o gestor.",
    success: {
      title: "Solicitação enviada",
      description:
        "Agora o gestor decide. Tipos sem aprovação são aprovados na hora.",
    },
    widget: {
      consequence:
        "Os dias ficam como aguardando e saem do saldo até o gestor decidir.",
    },
  },
  requestApprove: {
    title: "Aprovar solicitação",
    titleShort: "Aprovar",
    description: "Conceda a ausência.",
    success: {
      title: "Solicitação aprovada",
      description: "Os dias saem do direito.",
    },
    widget: {
      approvedFor: "Solicitação de {{name}} aprovada.",
      leftAfter: "Restam depois",
      alsoAway: "Também ausentes nesses dias",
      nobodyAway: "Ninguém",
      consequence: "A ausência fica confirmada e os dias saem do direito.",
    },
  },
  requestRefuse: {
    title: "Recusar solicitação",
    titleShort: "Recusar",
    description: "Recuse a solicitação com um motivo curto.",
    success: {
      title: "Solicitação recusada",
      description: "Os dias voltam para o saldo.",
    },
    widget: {
      consequence:
        "O funcionário vê o seu recado. Os dias voltam para o saldo.",
    },
  },
  requestCancel: {
    title: "Cancelar solicitação",
    titleShort: "Cancelar",
    description: "Retire uma solicitação, mesmo já aprovada.",
    success: {
      title: "Solicitação cancelada",
      description: "Os dias voltam para o saldo.",
    },
    widget: {
      consequence: "Dias aguardando ou aprovados voltam para o saldo.",
    },
  },
  balance: {
    plusLastYear: "{{left}} + {{amount}} de {{year}}",
    search: "Procure pelo nome",
    grants: "Ver direito",
    title: "Saldo de ausências",
    titleShort: "Saldo de ausências",
    description: "Quanto cada pessoa ainda tem e de onde vem o número.",
    success: {
      title: "Carregado",
      description: "Os saldos estão atualizados.",
    },
    why: {
      allowance: "direito a {{amount}}",
      carriedIn: "{{amount}} transferidos de {{year}}",
      carriedOut: "{{amount}} transferidos para {{year}}",
      approved: "{{amount}} aprovados ({{dates}})",
      waiting: "{{amount}} aguardando aprovação ({{dates}})",
      more: "mais {{count}}",
      noAllowance: "O direito de {{year}} ainda não foi registrado.",
      lastYear: "sobraram {{amount}} de {{year}}, ainda não transferidos",
      nothing: "Nada registrado.",
    },
    takeOver: "Transferir {{amount}} de férias de {{year}}",
    left: "{{type}} {{year}}: restam {{remaining}}",
    sentence: "{{type}} {{year}}: agora restam {{remaining}} ({{why}}).",
    after: "Depois desta ausência: {{amount}}.",
    requests: "Ver ausências",
    leftIn: "Restam em {{year}}",
    approvedIn: "Dias aprovados em {{year}}",
    notEntered: "Não registrado",
  },
  workflow: {
    upcoming: "Próximas ausências",
    nextWeek: "Próxima semana",
    recordTimeOff: "Registrar folga",
    recordNow:
      "A folga será registrada ou enviada para aprovação, se necessário.",
    recorded: "Folga registrada",
    recordedMessage:
      "As datas estão aprovadas. Você não precisa fazer mais nada.",
    submitted: "Enviado para aprovação",
    submittedMessage:
      "As datas serão confirmadas assim que o pedido for aprovado.",
    allowanceAdded: "O direito de {{year}} aumentou {{amount}}.",
    grantAndRecord: "Aumentar o direito em {{amount}} e registrar a ausência",
    grantDays: "Registrar direito",
    employeeReady:
      "{{name}} já está na lista de funcionários. Agora você pode registrar os dias de folga da pessoa.",
    saveEmployee: "Salvar funcionário",
  },
  widget: {
    back: "Voltar",
    save: "Salvar",
    saveDraft: "Salvar rascunho",
    edit: "Editar",
    archive: "Arquivar",
    submit: "Enviar",
    approve: "Aprovar",
    refuse: "Recusar",
    cancelRequest: "Cancelar solicitação",
    retry: "Tentar de novo",
    loading: "Carregando",
    yes: "Sim",
    no: "Não",
    active: "Ativo",
    archived: "Arquivado",
    count: "{{shown}} de {{total}}",
    newEmployee: "Novo funcionário",
    newDepartment: "Novo departamento",
    newType: "Novo tipo",
    newAllocation: "Registrar direito",
    newRequest: "Solicitar ausência",
    openEmployee: "Abrir funcionário",
    allDepartments: "Todos os departamentos",
    allTypes: "Todos os tipos",
    allRequests: "Todas as solicitações",
    requestTimeOff: "Solicitar ausência",
    sectionIdentity: "Pessoa",
    sectionWorkCalendar: "Escala de trabalho",
    addCalendarDate: "Adicionar data a {{label}}",
    removeCalendarDate: "Remover {{date}}",
    datedShiftsOnly: "Somente turnos com data",
    sectionWork: "Trabalho",
    sectionPrivate: "Privado",
    sectionMore: "Mais detalhes",
    sectionPay: "Conta bancária, custo e notas (privado)",
    sectionTimeOff: "Ausências {{year}}",
    noLogin: "Sem login",
    remainingOf: "Restam {{remaining}} de {{allocated}}",
    unlimited: "Sem limite",
    headcount: "{{count}} pessoas",
    period: "Período",
    holidaysHint:
      "Só contam os dias em que a pessoa trabalha. Feriados não gastam saldo.",
    noCompany: "Você ainda não é membro de nenhuma empresa.",
    emptyEmployees: "Nenhum funcionário ainda",
    emptyEmployeesHint:
      "Cadastre as pessoas que trabalham com você, com ou sem login.",
    emptyDepartments: "Nenhum departamento ainda",
    emptyDepartmentsHint:
      "Crie departamentos para agrupar funcionários e custos.",
    emptyTypes: "Nenhum tipo de ausência",
    emptyAllocations: "Nenhum direito registrado",
    emptyAllocationsHint:
      "Defina quanto tempo de ausência a pessoa pode tirar no ano.",
    emptyRequests: "Nenhuma solicitação de ausência",
    nothingToApprove: "Nada aguardando a sua aprovação",
    emptyBalances: "Nenhum funcionário ainda",
  },
  holidays: {
    counted: "Isso usa {{amount}}.",
    free: "{{days}}: feriados, não contam.",
    regionUnknown:
      "Feriados do seu estado só contam quando ele consta no endereço da empresa.",
    national:
      "Só conhecemos os feriados nacionais. Registre os regionais como folga na escala.",
    missing:
      "Não há calendário de feriados para este país. Registre-os como folga na escala.",
  },
  team: {
    title: "Quem está trabalhando?",
    description: "Escolha um dia e veja quem trabalha e quem está ausente.",
    success: {
      title: "Carregado",
      description: "A semana está atualizada.",
    },
    summary: "{{day}}: {{parts}}",
    thereOf: "presentes: {{there}} de {{total}}",
    awayCount: "ausentes: {{count}}",
    tripCount: "em viagem a trabalho: {{count}}",
    askedCount: "pedidos sem decisão: {{count}}",
    asked: "Pedido, ainda sem decisão ({{count}})",
    decide: "Decidir os pedidos",
    holiday: "{{day}} é feriado",
    nobodyWorks: "{{day}}: ninguém está escalado",
    day: {
      label: "Dia",
      description: "O dia que você quer ver. Vazio: hoje.",
    },
    week: "A semana inteira",
    previousWeek: "Semana anterior",
    nextWeek: "Próxima semana",
    today: "Hoje",
    away: "Ausentes ({{count}})",
    there: "Presentes ({{count}})",
    off: "Não trabalham nesse dia ({{count}})",
    trip: "Em viagem a trabalho ({{count}})",
    awayUntil: "{{type}} até {{date}}",
    tripUntil: "Viagem a trabalho: {{place}}, até {{date}}",
    askedUntil: "Pediu {{type}} até {{date}}",
    allThere: "{{day}}: todos presentes ({{total}})",
  },
};
