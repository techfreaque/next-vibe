import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    revenue: "Faturado em projetos",
    margin: "Margem dos projetos",
    cost: "Custo de pessoal em projetos",
    amountToInvoice: "Trabalho de projetos a faturar",
  },
  category: "Projetos",
  tags: {
    projects: "Projetos",
    project: "Projeto",
    task: "Tarefas",
    timesheet: "Apontamento de horas",
    invoicing: "Faturamento",
  },
  enums: {
    planClash: {
      off: "Ausente",
      holiday: "Feriado",
      notScheduled: "Sem escala",
      trip: "Em viagem a trabalho",
      doubleBooked: "Marcado duas vezes",
    },
    projectStatus: {
      active: "Ativo",
      onHold: "Pausado",
      done: "Concluído",
      cancelled: "Cancelado",
    },
    billingMode: {
      nonBillable: "Não faturável",
      timeAndMaterials: "Por hora",
      fixedPrice: "Preço fechado",
    },
    taskStatus: {
      backlog: "Mais tarde",
      todo: "A fazer",
      inProgress: "Em andamento",
      review: "A verificar",
      waitingDeploy: "Falta entregar",
      waitingDecision: "Aguardando decisão",
      done: "Concluída",
      cancelled: "Cancelada",
    },
    activityKind: {
      created: "Criação",
      comment: "Comentário",
      status: "Mudança de etapa",
      updated: "Edição",
    },
    inbox: {
      overdue: "Em atraso",
      all: "Todas as tarefas",
      newFromPeople: "Novidades da equipe",
      open: "Tarefas abertas",
    },
    taskPriority: {
      normal: "Normal",
      high: "Alta",
      urgent: "Urgente",
    },
    scope: {
      all: "Todos",
      mine: "Meus",
    },
    period: {
      all: "Todo o período",
      thisWeek: "Esta semana",
      lastWeek: "Semana passada",
      thisMonth: "Este mês",
    },
    billingState: {
      toInvoice: "A faturar",
      invoiced: "Faturado",
      nonBillable: "Não faturável",
    },
    invoiceGrouping: {
      perTask: "Uma linha por tarefa",
      perEmployee: "Uma linha por colaborador",
    },
    invoiceMode: {
      hours: "Horas apontadas",
      milestone: "Etapa de preço fechado",
    },
  },
  plan: {
    week: {
      title: "Plano semanal",
      description: "Quem trabalha onde, dia a dia.",
      success: {
        title: "Carregado",
        description: "O plano está em dia.",
      },
    },
    add: {
      title: "Planejar serviço",
      description:
        "Coloque uma ou várias pessoas em um projeto, por um ou vários dias.",
      submit: "Planejar",
      success: {
        title: "Serviço planejado",
        description: "Ele está no plano semanal.",
      },
    },
    update: {
      title: "Alterar serviço",
      description: "Mova para outro dia, horário ou pessoa.",
      success: {
        title: "Serviço alterado",
        description: "O plano semanal mostra os novos dados.",
      },
    },
    delete: {
      title: "Remover serviço",
      description:
        "Tira esta pessoa do serviço nesse dia. As horas apontadas ficam.",
      success: {
        title: "Serviço removido",
        description: "Ele não está mais no plano semanal.",
      },
    },
    copy: {
      title: "Copiar semana",
      description: "Leve os serviços de uma semana para outra, dia a dia.",
      submit: "Copiar semana",
      submitMove: "Mover semana",
      success: {
        title: "Semana pronta",
        description: "Os serviços estão na outra semana.",
      },
    },
    fields: {
      startTime:
        "Quando o trabalho começa. Vazio: o último horário deste projeto ou, se não houver, o horário habitual da pessoa.",
      endTime: "Quando termina. Vazio: como no início.",
      project: "Para qual projeto é o trabalho.",
      task: "Uma tarefa desse projeto, se ajudar.",
      person: "Quem faz o serviço.",
      assignmentId: "Serviço planejado",
      week: {
        label: "Semana",
        description: "Qualquer dia da semana. Sem escolha: esta semana.",
      },
      date: {
        label: "Dia",
        description: "O dia do serviço.",
      },
      fromDate: {
        label: "De",
        description: "O primeiro dia do trabalho.",
      },
      toDate: {
        label: "Até",
        description:
          "O último dia. Vazio: um só dia. Dias sem escala e feriados no meio ficam de fora.",
      },
      note: {
        label: "Observação",
        description:
          "O que a pessoa precisa saber, por exemplo sobre a chave ou o material.",
      },
      people: {
        label: "Quem",
        description: "Escolha pelo menos uma pessoa.",
      },
      fromWeek: {
        label: "Da semana",
        description: "Qualquer dia da semana de origem.",
      },
      toWeek: {
        label: "Para a semana",
        description: "Qualquer dia da semana de destino.",
      },
      move: {
        label: "Mover em vez de copiar",
        description: "Os serviços saem da semana antiga.",
      },
    },
    response: {
      skipped: "Dias deixados de fora",
      clashCount: "Serviços com conflito",
      people: "Pessoas",
      assignments: "Serviços",
      alreadyPlanned: "Já planejados",
      copied: "Serviços copiados",
    },
    widget: {
      timesHint:
        "Sem horários, valem os últimos deste projeto ou, se não houver, os habituais da pessoa.",
      nothingPlanned: "Nada foi planejado",
      planFor: "Planejar um serviço para {{name}} em {{day}}",
      jobs: "Serviços: {{count}}",
      clashes: "Com conflito: {{count}}",
      myWeek: "Minha semana",
      team: "Todos",
      noEmployeeRecord:
        "Seu acesso não está ligado a um funcionário, por isso não há semana própria.",
      noEmployees: "Ainda não há funcionários.",
      loading: "Carregando a semana",
      projectFirst: "Escolha primeiro um projeto.",
      alreadyPlanned: "Já estavam planejados: {{count}}",
      moved: "Movidos: {{count}}",
      copied: "Copiados: {{count}}",
      showWeek: "Ver essa semana",
    },
    errors: {
      range: "O último dia é anterior ao primeiro.",
      rangeTooLong: "No máximo {{days}} dias de uma vez.",
      projectCancelled: "Este projeto foi cancelado.",
      taskOfProject: "Essa tarefa é de outro projeto.",
      employee: "Essa pessoa não é funcionária ativa desta empresa.",
      alreadyPlanned: "Essa pessoa já tem esse serviço nesse horário.",
      sameWeek: "Escolha duas semanas diferentes.",
    },
  },
  fields: {
    startTime: {
      label: "Início",
      description:
        "Quando o trabalho começou. Com início e fim, as horas são calculadas.",
    },
    endTime: {
      label: "Fim",
      description:
        "Quando o trabalho terminou. Um fim antes do início é no dia seguinte.",
    },
    breakMinutes: {
      label: "Pausa (minutos)",
      description: "Pausa não paga entre o início e o fim.",
    },
    companyId: {
      label: "Empresa",
      description: "A empresa a que isto pertence.",
    },
    search: {
      label: "Buscar",
      description: "Busque por nome, código, cliente ou descrição.",
      placeholder: "Buscar",
    },
    scope: {
      label: "De quem",
      description: "Os registros de todos ou só os seus.",
    },
    page: { label: "Página", description: "Número da página." },
    pageSize: { label: "Por página", description: "Linhas por página." },
    projectId: {
      label: "Projeto",
      description: "O projeto.",
    },
    projectFilter: {
      description: "Mostrar só este projeto.",
    },
    employeeId: {
      label: "Colaborador",
    },
    employeeFilter: {
      description: "Mostrar só este colaborador.",
    },
    partnerFilter: {
      description: "Mostrar só os projetos deste cliente.",
    },
    managerFilter: {
      description: "Mostrar só os projetos que esta pessoa gerencia.",
    },
    name: {
      label: "Nome",
      description: "Como o projeto se chama.",
      placeholder: "Novo site",
    },
    code: {
      label: "Código",
      description: "Referência curta, única na empresa.",
      placeholder: "WEB-26",
    },
    partnerId: {
      label: "Cliente",
      description: "Para quem as horas são faturadas.",
    },
    managerEmployeeId: {
      label: "Gerente do projeto",
      description: "O colaborador responsável pelo projeto.",
    },
    billingMode: {
      label: "Cobrança",
      description:
        "Por hora fatura o tempo apontado pelo valor-hora. Preço fechado fatura por etapas. Não faturável deixa o tempo só para controle interno.",
    },
    hourlyRate: {
      label: "Valor-hora",
      description: "Preço de venda por hora, sem impostos.",
      placeholder: "90",
    },
    currency: {
      label: "Moeda",
      description: "Moeda do valor-hora e das faturas.",
      placeholder: "Moeda da empresa",
    },
    fixedPrice: {
      label: "Preço fechado",
      description: "Valor combinado para o projeto inteiro, sem impostos.",
      placeholder: "12000",
    },
    budgetHours: {
      label: "Orçamento (horas)",
      description: "Horas previstas para o projeto.",
      placeholder: "120",
    },
    startDate: {
      label: "Início",
      description: "Primeiro dia do projeto.",
    },
    endDate: {
      label: "Término",
      description: "Último dia previsto.",
    },
    description: {
      label: "Descrição",
      description: "Escopo e observações para a equipe.",
      placeholder: "O que entra no escopo e o que fica de fora",
    },
    createDimension: {
      label: "Mostrar receitas e custos deste projeto nos relatórios",
      description:
        "Abre um centro de custo do projeto na contabilidade, para ver receitas e custos por projeto.",
    },
    status: {
      label: "Status",
      description: "Em que pé está o projeto.",
    },
    statusFilter: {
      description: "Mostrar só projetos com este status.",
    },
    closeStatus: {
      description:
        "Concluído quando o trabalho foi entregue, cancelado quando parou no meio.",
    },
    title: {
      label: "Tarefa",
      description: "O que precisa ser feito.",
      placeholder: "Criar o layout da página inicial",
    },
    taskId: {
      label: "Tarefa",
      description: "A tarefa.",
    },
    taskDescription: {
      label: "Detalhes",
      description: "Tudo o que o responsável precisa saber.",
      placeholder: "Critérios de aceite, links, observações",
    },
    parentId: {
      label: "Tarefa principal",
      description: "Transforme esta em subtarefa de outra tarefa do projeto.",
    },
    assigneeEmployeeId: {
      label: "Responsável",
      description: "Quem faz o trabalho.",
    },
    priority: {
      label: "Prioridade",
      description: "O quanto a tarefa é urgente.",
    },
    deadline: {
      label: "Prazo",
      description: "Dia em que a tarefa tem que estar pronta.",
    },
    plannedHours: {
      label: "Horas previstas",
      description: "Quantas horas esta tarefa deve levar.",
      placeholder: "8",
    },
    taskStatus: {
      label: "Etapa",
      description: "Coluna do kanban em que a tarefa está.",
    },
    assigneeLabel: {
      label: "Atribuída a (nome)",
      description:
        "Uma pessoa sem cadastro de funcionário, ou um agente como um assistente de IA.",
      placeholder: "ex. Release bot",
    },
    tags: {
      label: "Tags",
      description: "Agrupam tarefas de vários projetos: ERP, SEO, suporte.",
      placeholder: "Adicionar tag",
    },
    links: {
      label: "Links",
      description:
        'Um por linha: uma URL, um commit ou um número de chamado. Dê um nome com "Nome | link".',
      placeholder: "https://",
    },
    agent: {
      label: "Agente",
      description:
        "Nome do agente de IA ou script que faz a alteração. Deixe vazio quando uma pessoa age: só alterações de pessoas aparecem em Novidades de pessoas.",
      placeholder: "ex. Release bot",
    },
    comment: {
      label: "Comentário",
      description:
        "Markdown funciona. Quem acompanha a tarefa vê no histórico.",
      placeholder: "Escreva um comentário",
    },
    inbox: {
      label: "Mostrar",
      description:
        "Tarefas abertas, ou as que uma pessoa criou, alterou ou comentou desde a última resposta de um agente.",
    },
    tagFilter: {
      label: "Tag",
      description: "Só tarefas com esta tag.",
      placeholder: "ERP",
    },
    activitySince: {
      label: "Alteradas desde",
      description:
        "Só tarefas criadas, alteradas ou comentadas depois deste momento.",
    },
    taskStatusFilter: {
      description: "Mostrar só tarefas nesta etapa.",
    },
    moveStatus: {
      description:
        "Coluna para onde a tarefa vai. Concluída registra a hora de término.",
    },
    sortOrder: {
      label: "Posição",
      description: "Posição na coluna, 0 é o topo. Vazio coloca no fim.",
    },
    entryId: {
      label: "Apontamento",
      description: "As horas apontadas.",
    },
    entryProject: {
      description: "Projeto em que as horas foram gastas.",
    },
    entryTask: {
      description: "Tarefa em que as horas foram gastas, se houver.",
    },
    entryEmployee: {
      empty: "Eu",
      description:
        "Quem trabalhou. Vazio significa você. Donos e administradores podem apontar horas para qualquer pessoa.",
    },
    entryDate: {
      label: "Data",
      updateDescription: "Deixe em branco para manter a data registrada.",
      description: "Dia em que o trabalho foi feito. Vazio significa hoje.",
    },
    hours: {
      label: "Horas",
      description:
        "Tempo gasto, por exemplo 1,5 para 90 minutos. No máximo 24 por dia.",
      placeholder: "1,5",
    },
    entryDescription: {
      label: "O que foi feito",
      description:
        "Ao agrupar por tarefa, a atividade dos registros sem tarefa aparece na fatura.",
      placeholder: "Wireframes da página inicial",
    },
    billable: {
      label: "Faturável",
      description: "Cobrar estas horas do cliente.",
    },
    entryRate: {
      label: "Valor-hora específico",
      description:
        "Valor-hora só para estas horas. Vazio usa o valor-hora do projeto.",
      placeholder: "110",
    },
    period: {
      label: "Período",
      description: "Mostrar as horas deste período.",
    },
    billingState: {
      label: "Faturamento",
      description: "A faturar, já faturado ou não faturável.",
    },
    invoiceMode: {
      label: "O que faturar",
      description:
        "Horas apontadas para projetos por hora, uma etapa para projetos de preço fechado.",
    },
    fromDate: { label: "Horas a partir de" },
    upToDate: {
      label: "Horas até",
      description: "Inclui os registros até esta data, inclusive.",
    },
    entryIds: {
      label: "Horas selecionadas",
      description: "Faturar só estes apontamentos.",
    },
    grouping: {
      label: "Linhas da fatura",
      description: "Uma linha por tarefa ou uma linha por colaborador.",
    },
    taxRate: {
      label: "Alíquota de imposto",
      description:
        "Digite a alíquota em porcentagem, por exemplo, 19 para 19%. Em branco, vale a alíquota padrão da empresa.",
      placeholder: "ex.: 19",
    },
    milestoneAmount: {
      label: "Valor",
      description: "Valor desta etapa, sem impostos.",
    },
    milestoneDescription: {
      label: "Etapa",
      description: "O que o cliente paga com esta fatura.",
      placeholder: "Layout aprovado",
    },
  },
  figures: {
    title: "Números dos projetos",
    description:
      "Tarefas, horas, valores a faturar e quanto cada projeto rende.",
    range: "Período",
    overdueTasks: "Tarefas atrasadas",
    invoicedHoursAmount: "Faturado por horas",
    invoicedHoursHint:
      "Valor líquido das linhas de fatura de horas apontadas, incluindo rascunhos.",
    revenueHint:
      "Faturas em aberto e pagas menos notas de crédito, na moeda da empresa.",
    marginHint: "Faturado líquido menos custo de pessoal, na moeda da empresa.",
    byProject: "Projetos em números",
    hoursWithoutCost:
      "{{hours}} h não têm custo conhecido e ficam fora da soma.",
    documentsWithoutRate:
      "Documentos sem taxa de câmbio, fora da soma: {{count}}.",
  },
  response: {
    workingTimeNotes: "Verifique o tempo de trabalho",
    customFilters: "Filtros de campos próprios",
    custom: "Campos próprios",
    customFields: "Definições de campos próprios",
    id: "ID",
    total: "Total",
    currentPage: "Página",
    pageSizeApplied: "Por página",
    pageCount: "Páginas",
    selectedCompanyId: "Empresa",
    canWrite: "Pode editar",
    canInvoice: "Pode faturar",
    canChange: "Pode alterar",
    project: "Projeto",
    task: "Tarefa",
    entry: "Apontamento",
    invoice: "Fatura",
    dimensionId: "Centro de custo",
    hoursLogged: "Horas apontadas",
    billableHours: "Horas faturáveis",
    toInvoiceHours: "Horas a faturar",
    toInvoiceAmount: "A faturar",
    invoicedHours: "Horas faturadas",
    invoicedAmount: "Faturado",
    tasksOpen: "Tarefas abertas",
    tasksTotal: "Tarefas",
    loggedHours: "Apontado",
    completedAt: "Concluída em",
    profitability: "Rentabilidade",
    revenue: "Faturado (líquido)",
    cost: "Custo de pessoal",
    margin: "Margem",
    costUnknownHours: "Horas sem custo",
    invoiceId: "Fatura",
    invoiceNumber: "Nº da fatura",
    invoiceStatus: "Status da fatura",
    invoiceTotal: "Total",
    createdAt: "Criado em",
    entryCount: "Apontamentos",
    lineCount: "Linhas da fatura",
    netAmount: "Líquido",
    taxAmount: "Impostos",
    totalHours: "Total de horas",
    periodStart: "Início do período",
    periodEnd: "Fim do período",
    billedPeriod: "Período faturado",
    activityId: "Comentário",
    statusCounts: "Tarefas por etapa",
    newFromPeople: "Novidades da equipe",
    lastActivityAt: "Última alteração",
    linkTarget: "Link",
    linkLabel: "Nome",
    createdBy: "Criada por",
    updatedAt: "Alterada",
    activityKind: "Tipo",
    fromStatus: "De",
    toStatus: "Para",
    changedFields: "Campos alterados",
    author: "Autor",
    deletedId: "Excluído",
  },
  errors: {
    hoursOrTimes: "Indique as horas, ou o início e o fim.",
    breakWithoutTimes: "Uma pausa precisa de início e fim.",
    startAndEnd: "Indique o início e o fim, ou nenhum.",
    noTimeWorked: "Depois da pausa não sobra tempo trabalhado.",
    hoursDiffer:
      "Início, fim e pausa dão {{hours}} horas, não {{given}}. Altere o horário ou deixe as horas vazias.",
    timesOverlap:
      "Sobrepõe-se ao trabalho de {{date}} das {{start}} às {{end}}.",
    validation: {
      title: "Confira os dados",
      description: "Alguns campos estão vazios ou inválidos.",
    },
    network: {
      title: "Sem conexão",
      description: "Não foi possível falar com o servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Entre primeiro",
      description: "Entre na sua conta para trabalhar com projetos.",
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
      title: "Não dá para fazer isso agora",
      description: "O registro mudou ou entra em conflito com outro.",
    },
    nameRequired: "Dê um nome ao seu projeto.",
    titleRequired: "Informe um título.",
    invalidDates: "A data de término é anterior à de início.",
    unknownPartner: "Escolha um contato desta empresa.",
    unknownEmployee: "Escolha um colaborador desta empresa.",
    unknownProject: "Escolha um projeto desta empresa.",
    unknownTask: "Escolha uma tarefa deste projeto.",
    unknownParentTask: "A tarefa principal tem que ser do mesmo projeto.",
    taskCycle:
      "Uma tarefa não pode ficar dentro dela mesma nem de uma das suas subtarefas.",
    duplicateCode: "O código {{code}} já é usado por {{name}}.",
    hoursToInvoice:
      "Ainda há {{hours}} horas faturáveis sem fatura. Fature essas horas ou marque como não faturáveis antes.",
    noLinkedEmployee:
      "Seu login não está vinculado a um colaborador. Peça a um administrador para vincular em Colaboradores, ou escolha o colaborador.",
    employeeInactive: "{{name}} está arquivado.",
    rateManagersOnly:
      "Só proprietários, administradores e o gerente do projeto podem definir uma taxa por hora nas horas. Deixe em branco para usar a taxa do projeto.",
    projectClosed:
      "{{name}} está encerrado. Reabra o projeto para apontar horas.",
    dayFull:
      "{{date}} já tem {{logged}} horas. Cabem no máximo mais {{left}} nesse dia.",
    entryInvoiced:
      "Estas horas já estão na fatura {{invoice}}. Cancele essa fatura para alterá-las.",
    noPartner: "Defina um cliente no projeto primeiro.",
    notBillable: "Este projeto não é faturável.",
    fixedPriceUseMilestone:
      "Este é um projeto de preço fechado. Fature uma etapa em vez de horas.",
    milestoneNeedsFixedPrice:
      "Etapas são para projetos de preço fechado. Fature as horas apontadas.",
    milestoneRequired: "Informe a etapa e o valor dela.",
    nothingToInvoice: "Não há horas faturáveis pendentes de fatura.",
    selectionNotBillable:
      "Algumas horas selecionadas já foram faturadas, não são faturáveis ou são de outro projeto.",
    noRate: "Defina um valor-hora no projeto ou nas horas primeiro.",
    alreadyInvoiced:
      "Outra pessoa faturou parte destas horas ao mesmo tempo. Seu rascunho foi cancelado. Recarregue a página e tente de novo.",
  },
  projectCreate: {
    title: "Novo projeto",
    titleShort: "Novo projeto",
    description:
      "Dá um nome ao projeto e indica a data de conclusão, se já a souberes.",
    success: {
      title: "Projeto criado",
      description: "Já podes adicionar tarefas a este projeto.",
    },
  },
  projectList: {
    title: "Projetos",
    titleShort: "Projetos",
    description:
      "Todos os projetos com cliente, gerente, horas versus orçamento e o que ainda falta faturar.",
    success: {
      title: "Projetos carregados",
      description: "A lista de projetos está atualizada.",
    },
  },
  projectGet: {
    title: "Projeto",
    titleShort: "Projeto",
    description:
      "Um projeto: tarefas abertas, horas versus orçamento, o que falta faturar e, para donos, administradores e contadores, a margem.",
    success: {
      title: "Projeto carregado",
      description: "O projeto está atualizado.",
    },
  },
  projectUpdate: {
    title: "Editar projeto",
    titleShort: "Editar projeto",
    description: "Altere cliente, gerente, cobrança, orçamento ou datas.",
    success: {
      title: "Projeto salvo",
      description: "As alterações foram salvas.",
    },
  },
  projectArchive: {
    title: "Encerrar projeto",
    titleShort: "Encerrar projeto",
    description:
      "Marque o projeto como concluído ou cancelado. As horas a faturar precisam ser faturadas antes.",
    success: {
      title: "Projeto encerrado",
      description: "Não é mais possível apontar horas nele.",
    },
    widget: {
      consequence:
        "Ninguém consegue apontar horas em um projeto encerrado. Para reabrir, edite o status dele.",
    },
  },
  projectInvoice: {
    title: "Criar rascunho de fatura",
    titleShort: "Rascunho de fatura",
    description:
      "Prepare um rascunho para o cliente com horas do projeto ou uma etapa de preço fechado.",
    success: {
      title: "Rascunho de fatura criado",
      description:
        "O rascunho foi salvo. Abra para conferir valores e itens. As horas ficam reservadas no rascunho até a emissão ou o cancelamento.",
    },
    widget: {
      openDraft: "Abrir rascunho",
      eligibleHours: "Horas que podem entrar neste rascunho",
      sample:
        "Veja os primeiros {{entries}} registros. O total inclui todos os registros que podem ser faturados no período.",
      previewError:
        "Não foi possível carregar as horas. Abra o formulário de novo para tentar novamente.",
      invalidPeriod: "A data final deve ser igual ou posterior à inicial.",
      hoursHint:
        "O rascunho inclui apenas horas que ainda podem ser faturadas. Deixe uma data em branco para remover esse limite.",
      milestoneHint:
        "Cria um rascunho de fatura com uma linha para a etapa. As horas apontadas ficam como estão.",
    },
  },
  taskComment: {
    title: "Comentar tarefa",
    titleShort: "Comentar",
    description:
      "Adiciona um comentário ao histórico da tarefa. Escolha uma etapa para movê-la no mesmo passo.",
    success: {
      title: "Comentário publicado",
      description: "O comentário está no histórico da tarefa.",
    },
  },
  taskCreate: {
    title: "Nova tarefa",
    titleShort: "Nova tarefa",
    description: "Adicione uma tarefa a um projeto.",
    success: {
      title: "Tarefa criada",
      description:
        "Abre a tarefa guardada ou adiciona outra a partir da lista.",
    },
  },
  taskList: {
    title: "Tarefas",
    titleShort: "Tarefas",
    description:
      "Tarefas por etapa num quadro, num calendário por prazo, ou só as suas.",
    success: {
      title: "Tarefas carregadas",
      description: "A lista de tarefas está atualizada.",
    },
  },
  taskGet: {
    title: "Tarefa",
    titleShort: "Tarefa",
    description: "Uma tarefa com responsável, prazo, horas e subtarefas.",
    success: {
      title: "Tarefa carregada",
      description: "A tarefa está atualizada.",
    },
  },
  taskUpdate: {
    expectedUpdatedAt:
      "Use a data e hora da última atualização da tarefa para rejeitar alterações baseadas numa versão anterior.",
    title: "Editar tarefa",
    titleShort: "Editar tarefa",
    description: "Altere título, responsável, prazo ou horas previstas.",
    success: {
      title: "Tarefa salva",
      description: "As alterações foram salvas.",
    },
  },
  taskMove: {
    title: "Mover tarefa",
    titleShort: "Mover",
    description:
      "Leve a tarefa para outra etapa do quadro. Concluída registra quando ela terminou.",
    success: {
      title: "Tarefa movida",
      description: "O quadro foi atualizado.",
    },
  },
  timesheetCreate: {
    title: "Apontar horas",
    titleShort: "Apontar horas",
    description: "Registre as horas trabalhadas em um projeto.",
    success: {
      title: "Horas apontadas",
      description: "Elas entram no orçamento e no faturamento do projeto.",
    },
  },
  timesheetList: {
    title: "Apontamento de horas",
    titleShort: "Horas",
    description:
      "Horas apontadas por projeto e colaborador: desta semana, as suas ou as que faltam faturar.",
    success: {
      title: "Horas carregadas",
      description: "O apontamento de horas está atualizado.",
    },
  },
  timesheetUpdate: {
    title: "Corrigir horas",
    titleShort: "Corrigir horas",
    description:
      "Corrija data, horas ou descrição. Horas já faturadas ficam bloqueadas.",
    success: {
      title: "Horas corrigidas",
      description: "A alteração foi salva.",
    },
  },
  timesheetDelete: {
    title: "Excluir horas",
    titleShort: "Excluir horas",
    description:
      "Remova horas apontadas por engano. Horas já faturadas ficam bloqueadas.",
    success: {
      title: "Horas excluídas",
      description: "Elas não contam mais para o projeto.",
    },
    widget: {
      consequence: "As horas serão removidas de vez.",
    },
  },
  workingTime: {
    breakShort:
      "{{taken}} min de pausa. Com mais de {{over}} h de trabalho são precisos {{required}} min.",
    dayLong: "{{worked}} h de trabalho, mais de {{max}} h num dia.",
    restShort:
      "{{rested}} h de descanso desde o dia anterior, menos de {{required}} h.",
  },
  widget: {
    timesColumn: "Horário",
    times: "{{start}}–{{end}}, {{minutes}} min de pausa",
    overdueProjects: "Projetos em atraso",
    projectDeadline: "Prazo do projeto",
    overdueWork: "Tarefas em atraso",
    minutesLabel: "Minutos",
    minutesHelp: "Indica quantos minutos trabalhaste, por exemplo, 45.",
    minutes: "{{minutes}} min",
    useHours: "Introduzir em horas",
    useMinutes: "Introduzir em minutos",
    finishTask: "Marcar como concluída",
    taskFinished: "A tarefa “{{title}}” foi concluída.",
    taskAdded: "«{{title}}» foi adicionada. Podes escrever a próxima tarefa.",
    timeSaved:
      "O teu tempo foi guardado. Podes voltar à tarefa ou consultar as horas registadas.",
    back: "Voltar",
    save: "Salvar",
    edit: "Editar",
    delete: "Excluir",
    move: "Mover",
    retry: "Tentar de novo",
    loading: "Carregando",
    count: "{{shown}} de {{total}}",
    hours: "{{hours}} h",
    hoursOfBudget: "{{logged}} de {{budget}}",
    amountForHours: "{{amount}} por {{hours}}",
    openOfTotal: "{{open}} de {{total}}",
    hoursInEntries: "{{hours}} em {{entries}} apontamentos",
    totalHoursIn: "{{hours}} em {{entries}} apontamentos",
    loggedOn: "{{hours}} em {{date}}",
    billedOn: "Faturado na {{invoice}}",
    costUnknown: "{{hours}} sem custo por hora cadastrado no colaborador",
    movedTo: "A tarefa agora está em {{status}}.",
    moveTo: "Mover para {{status}}",
    newProject: "Novo projeto",
    newTask: "Nova tarefa",
    logTime: "Apontar horas",
    createInvoice: "Criar rascunho de fatura",
    preparePeriodDraft: "Rascunho para este período",
    inInvoiceDraft: "No rascunho de fatura",
    includedAmount: "Em rascunhos e faturas",
    includedHours: "Horas em rascunhos ou faturas",
    closeProject: "Encerrar projeto",
    cancelTask: "Cancelar tarefa",
    reopen: "Reabrir",
    openProject: "Abrir projeto",
    openTask: "Abrir tarefa",
    openTasks: "Abrir tarefas",
    openTimesheets: "Abrir apontamentos",
    openInvoice: "Abrir fatura",
    tasks: "Tarefas",
    timesheets: "Apontamentos",
    subtasks: "Subtarefas",
    noTask: "Trabalho geral",
    noInvoices: "Nenhuma fatura ainda.",
    myProjects: "Meus projetos",
    myTasks: "Minhas tarefas",
    myTime: "Minhas horas",
    weekGrid: "Grade da semana",
    employeeAndProject: "Colaborador e projeto",
    sectionProject: "Projeto",
    sectionBilling: "Cobrança",
    notInvoicedYet: "Faltam aqui {{amount}} ainda não faturados.",
    moreTaskActions: "Mais ações",
    sectionMore: "Mais detalhes",
    sectionPlanning: "Planejamento",
    sectionInvoices: "Faturas",
    sectionInvoice: "Fatura",
    sectionTask: "Tarefa",
    sectionTime: "Horas",
    postComment: "Publicar comentário",
    quickAdd: "Adicionar tarefa",
    quickAddPlaceholder: "Nome da tarefa",
    quickAddHint:
      "Palavras com # viram tags. A tarefa vai para o projeto e a etapa filtrados, senão para A fazer.",
    addSubtask: "Adicionar subtarefa",
    agentAuthor: "{{name}} (agente)",
    someone: "Alguém",
    activityComment: "{{author}} comentou",
    activityStatus: "{{author}} moveu de {{from}} para {{to}}",
    activityUpdated: "{{author}} alterou: {{fields}}",
    activityCreated: "{{author}} criou a tarefa",
    activityLog: "Histórico",
    noActivity: "Nada por aqui ainda.",
    commentPlaceholder:
      "Escreva um comentário. Markdown funciona, Ctrl+Enter publica.",
    sectionHistory: "Histórico",
    noValue: "Não definido",
    emptyProjects: "Nenhum projeto ainda",
    emptyProjectsHint:
      "Crie um projeto para um cliente para planejar tarefas e apontar horas.",
    emptyTasks: "Nenhuma tarefa aqui",
    emptyTasksHint:
      "Dê um nome à primeira tarefa. Você pode definir um prazo próprio nos detalhes adicionais.",
    emptyTimesheets: "Nenhuma hora apontada",
    emptyTimesheetsHint: "Aponte horas em um projeto ou mude o período.",
  },
};
