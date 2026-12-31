import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lostCount: "Negócios perdidos",
    wonCount: "Negócios ganhos",
  },
  category: "CRM",
  inquiry: {
    home: "Possíveis clientes",
    newInquiry: "Registrar consulta",
    saveInquiry: "Salvar consulta",
    inquirySaved: "Consulta salva",
    inquiryNext: "Abra a solicitação para agendar a próxima ligação.",
    scheduleCall: "Agendar ligação",
    tomorrow: "Amanhã",
    recordCall: "Anotar ligação",
    callNote: "Sobre o que vocês conversaram?",
    callNoteExample: "Por exemplo: quer saber o preço de 20 cadeiras.",
    nextCall: "Próxima ligação",
    nextCallHint: "Deixe em branco se não precisar ligar de novo.",
    callSaved: "Ligação anotada",
    callDate: "Próxima ligação em {{date}}.",
    noNextCall: "Nenhuma outra ligação agendada.",
    todayCalls: "Ligações de hoje",
    allInquiries: "Todas as consultas",
    allActivities: "Todas as tarefas",
    filters: "Filtrar relatório",
    possibleSalesHint:
      "Soma dos valores estimados de todas as consultas em aberto.",
    likelySalesHint: "Cada valor conta de acordo com sua chance de aprovação.",
    openInquiries: "Consultas em aberto",
  },
  tags: {
    crm: "CRM",
    pipeline: "Funil",
    opportunity: "Oportunidade",
    activity: "Atividade",
    stage: "Etapa",
    report: "Relatório",
  },
  enums: {
    opportunityStatus: {
      open: "Aberta",
      won: "Ganha",
      lost: "Perdida",
    },
    activityKind: {
      call: "Ligação",
      email: "E-mail",
      meeting: "Reunião",
      todo: "Tarefa",
    },
    activityDue: {
      overdue: "Atrasada",
      today: "Vence hoje",
      week: "Vence nesta semana",
    },
  },
  stages: {
    new: "Nova",
    qualified: "Qualificada",
    proposal: "Proposta enviada",
    negotiation: "Negociação",
    won: "Ganha",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Alguns valores estão faltando ou fora do limite.",
    },
    unauthorized: {
      title: "Faça login",
      description: "Entre na sua conta para trabalhar no funil.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Seu papel nesta empresa não permite essa ação.",
    },
    notFound: {
      title: "Oportunidade não encontrada",
      description: "A oportunidade não existe ou é de outra empresa.",
    },
    conflict: {
      title: "Não dá para fazer isso agora",
      description: "O registro mudou. Recarregue e tente de novo.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível salvar a alteração. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo deu errado. Tente de novo.",
    },
    network: {
      title: "Sem conexão",
      description: "Verifique sua conexão e tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    noCompany: "Crie uma empresa ou entre em uma primeiro.",
    stageNotFound: "A etapa não existe ou é de outra empresa.",
    activityNotFound: "A atividade não existe ou é de outra empresa.",
    stageInUse:
      "Ainda há oportunidades abertas nesta etapa. Mova todas para outra etapa primeiro.",
    lastStage: "O funil precisa de pelo menos uma etapa ativa.",
    reorderMismatch: "Informe cada etapa ativa exatamente uma vez.",
    stageNameRequired: "Dê um nome para a etapa.",
    invalidReference:
      "Etapa, responsável ou contato não pertence a esta empresa.",
    lostReasonRequired: "Informe por que a oportunidade foi perdida.",
    notOpen:
      "Oportunidades fechadas não podem mudar de etapa. Reabra primeiro.",
    alreadyOpen: "A oportunidade já está aberta.",
    alreadyWon: "A oportunidade já está ganha.",
    alreadyLost: "A oportunidade já está marcada como perdida.",
    quoteExists: "Esta oportunidade já tem um orçamento.",
    quoteNeedsCustomer:
      "O orçamento precisa de um cliente. Informe antes o nome da empresa, o nome do contato ou o e-mail.",
    alreadyDone: "Esta atividade já foi concluída.",
    invalidPeriod: "A data inicial precisa ser igual ou anterior à data final.",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "A empresa cujo funil você está usando.",
      placeholder: "Escolha uma empresa",
    },
    search: {
      label: "Buscar",
      description: "Oportunidade, cliente ou valor",
      placeholder: "Oportunidade, cliente ou valor",
    },
    activitySearch: {
      description:
        "Pesquisa uma atividade pelo assunto, pela oportunidade ou pela nota.",
      placeholder: "Atividade, oportunidade ou nota",
    },
    stageId: {
      first: "Primeira etapa",
      label: "Etapa",
      description: "Etapa do funil.",
      placeholder: "Escolha uma etapa",
    },
    status: {
      label: "Status",
      description: "Aberta, ganha ou perdida.",
      placeholder: "Qualquer status",
    },
    mine: {
      label: "Só as minhas",
      description: "Só o que está atribuído a você.",
    },
    ownerUserId: {
      self: "Eu",
      unassigned: "Ninguém",
      label: "Vendedor",
      description:
        "Quem cuida desta oportunidade. Precisa ser membro da empresa.",
      placeholder: "Escolha um vendedor",
    },
    page: {
      label: "Página",
      description: "Número da página.",
    },
    pageSize: {
      label: "Por página",
      description: "Linhas por página.",
    },
    opportunityId: {
      label: "Oportunidade",
      description: "A oportunidade.",
      placeholder: "Escolha uma oportunidade",
    },
    title: {
      label: "Oportunidade",
      description:
        'O que você quer vender, por exemplo "20 cadeiras de escritório".',
      placeholder: "20 cadeiras de escritório para a Silva Comércio",
    },
    partnerId: {
      label: "Cliente",
      description: "Contato já cadastrado. Deixe vazio para um novo prospect.",
      placeholder: "Escolha um contato",
    },
    contactName: {
      label: "Pessoa de contato",
      description: "Com quem você fala.",
      placeholder: "Ana Souza",
    },
    companyName: {
      label: "Empresa do cliente",
      description: "Nome da empresa do prospect.",
      placeholder: "Silva Comércio Ltda.",
    },
    email: {
      label: "E-mail",
      description: "E-mail do contato.",
      placeholder: "ana@example.com",
    },
    phone: {
      label: "Telefone",
      description: "Telefone do contato.",
      placeholder: "+55 11 91234-5678",
    },
    expectedRevenue: {
      description: "Valor líquido que você espera faturar.",
      placeholder: "4800",
    },
    currency: {
      label: "Moeda",
      description: "Moeda da receita esperada.",
      placeholder: "Moeda da empresa",
    },
    probability: {
      label: "Probabilidade (%)",
      description:
        "Chance de fechar, de 0 a 100. Se ficar vazio, vale a probabilidade da etapa.",
      placeholder: "25",
    },
    expectedCloseDate: {
      label: "Previsão de fechamento",
      description: "Quando você espera a decisão.",
      placeholder: "Escolha uma data",
    },
    source: {
      label: "Origem",
      description: "De onde veio o lead, por exemplo feira ou site.",
      placeholder: "Site",
    },
    tags: {
      label: "Tags",
      description: "Etiquetas curtas para organizar e achar oportunidades.",
      placeholder: "Adicionar tag",
    },
    description: {
      label: "Observações",
      description: "Notas internas sobre o negócio.",
      placeholder: "Precisa da entrega antes de março.",
    },
    lostReason: {
      label: "Motivo da perda",
      description: "Por que o cliente disse não.",
      placeholder: "Preço alto demais",
    },
    name: {
      label: "Nome da etapa",
      description: "Aparece como coluna no funil.",
      placeholder: "Demo agendada",
    },
    stageProbability: {
      label: "Probabilidade (%)",
      description:
        "Probabilidade dada às oportunidades que entram nesta etapa.",
      placeholder: "40",
    },
    isWonStage: {
      label: "Etapa de ganho",
      description: "Mover uma oportunidade para cá marca como ganha.",
    },
    isFolded: {
      label: "Recolhida",
      description: "Mostrar a coluna recolhida no kanban.",
    },
    stageIds: {
      label: "Ordem das etapas",
      description: "Todos os IDs das etapas ativas na nova ordem.",
    },
    activityId: {
      label: "Atividade",
      description: "A atividade.",
      placeholder: "Escolha uma atividade",
    },
    kind: {
      label: "Tipo",
      description: "Ligação, e-mail, reunião ou tarefa.",
      placeholder: "Escolha um tipo",
    },
    summary: {
      label: "Resumo",
      description: "O que precisa ser feito.",
      placeholder: "Ligar sobre a proposta",
    },
    note: {
      label: "Nota",
      description: "Detalhes para quem vai fazer.",
      placeholder: "Perguntar a data de entrega.",
    },
    dueDate: {
      label: "Prazo",
      description: "Até quando precisa ser feito.",
      placeholder: "Escolha uma data",
    },
    assignedUserId: {
      self: "Atribuir a mim",
      unassigned: "Sem responsável",
      label: "Responsável",
      description: "Membro da empresa que vai fazer. Vazio significa você.",
      placeholder: "Escolha um membro",
    },
    due: {
      label: "Vencimento",
      description: "Atrasada, vence hoje ou vence nesta semana.",
      placeholder: "Qualquer data",
    },
    includeDone: {
      label: "Incluir concluídas",
      description: "Mostrar também as atividades concluídas.",
    },
    from: {
      label: "De",
      description: "Primeiro dia do período para negócios ganhos e perdidos.",
      placeholder: "Escolha uma data",
    },
    to: {
      label: "Até",
      description: "Último dia do período para negócios ganhos e perdidos.",
      placeholder: "Escolha uma data",
    },
  },
  response: {
    platform: "Clientes do site",
    id: "ID",
    canWrite: "Pode editar",
    total: "Total",
    title: "Oportunidade",
    customer: "Cliente",
    stageName: "Etapa",
    status: "Status",
    expectedRevenue: "Valor estimado do pedido",
    weightedRevenue: "Projeção (valor × chance de fechar)",
    currency: "Moeda",
    probability: "Probabilidade (%)",
    expectedCloseDate: "Previsão de fechamento",
    ownerName: "Vendedor",
    nextActivityDate: "Próxima atividade",
    nextActivityOverdue: "Atrasada",
    estimateId: "Orçamento",
    revenueTotals: "Valor total estimado dos pedidos",
    weightedTotals: "Projeção pela chance de fechar",
    stageCounts: "Oportunidades por etapa",
    stageTotals: "Valores estimados por etapa",
    stages: "Etapas",
    stage: "Etapa",
    name: "Nome",
    sequence: "Ordem",
    isWonStage: "Etapa de ganho",
    isFolded: "Recolhida",
    openCount: "Oportunidades abertas",
    opportunity: "Oportunidade",
    activity: "Atividade",
    activities: "Atividades",
    kind: "Tipo",
    summary: "Resumo",
    note: "Nota",
    dueDate: "Prazo",
    assignedName: "Responsável",
    doneAt: "Concluída em",
    opportunityTitle: "Oportunidade",
    contactName: "Pessoa de contato",
    companyName: "Empresa do cliente",
    email: "E-mail",
    phone: "Telefone",
    source: "Origem",
    tags: "Tags",
    description: "Observações",
    lostReason: "Motivo da perda",
    wonAt: "Ganha em",
    lostAt: "Perdida em",
    createdAt: "Criada em",
    estimateNumber: "Número do orçamento",
    estimateStatus: "Status do orçamento",
    estimateTotal: "Total do orçamento",
    partnerCreated: "Contato criado",
    count: "Quantidade",
    wonCount: "Ganhas",
    lostCount: "Perdidas",
    winRate: "Taxa de conversão (%)",
    avgDaysToWin: "Média de dias até fechar",
    wonRevenue: "Receita ganha",
    byStage: "Funil aberto por etapa",
    byOwner: "Negócios por vendedor",
    periodFrom: "De",
    periodTo: "Até",
  },
  stageList: {
    title: "Etapas do funil",
    titleShort: "Etapas",
    description:
      "As colunas do seu funil, com ordem e probabilidade de fechamento.",
    success: {
      title: "Etapas carregadas",
      description: "As etapas do seu funil estão atualizadas.",
    },
    widget: {
      empty: "Nenhuma etapa ainda.",
      add: "Adicionar etapa",
      reorder: "Mudar ordem",
      edit: "Editar",
      archive: "Arquivar",
      wonBadge: "Etapa de ganho",
      foldedBadge: "Recolhida",
      openCount: "{{count}} abertas",
      moveUp: "Subir",
      moveDown: "Descer",
    },
  },
  stageCreate: {
    title: "Adicionar etapa",
    titleShort: "Adicionar etapa",
    description: "Adicione uma coluna ao seu funil.",
    success: {
      title: "Etapa adicionada",
      description: "A etapa já aparece no seu funil.",
    },
  },
  stageUpdate: {
    title: "Editar etapa",
    titleShort: "Editar etapa",
    description: "Renomeie a etapa ou mude a probabilidade dela.",
    success: {
      title: "Etapa salva",
      description: "Suas alterações foram salvas.",
    },
  },
  stageReorder: {
    title: "Reordenar etapas",
    titleShort: "Reordenar",
    description: "Defina a ordem das colunas do funil.",
    success: {
      title: "Ordem salva",
      description: "O funil mostra as etapas na nova ordem.",
    },
  },
  stageArchive: {
    title: "Arquivar etapa",
    titleShort: "Arquivar",
    description:
      "Tire uma etapa do funil. Só é possível quando não há nenhuma oportunidade aberta nela.",
    success: {
      title: "Etapa arquivada",
      description: "A etapa não aparece mais no funil.",
    },
    widget: {
      consequence:
        "A coluna sai do funil. Oportunidades ganhas e perdidas mantêm o histórico.",
    },
  },
  opportunityCreate: {
    title: "Nova oportunidade",
    titleShort: "Nova",
    description: "Adicione um negócio ao seu funil.",
    success: {
      title: "Oportunidade criada",
      description: "Ela já aparece no seu funil.",
    },
  },
  opportunityList: {
    title: "Funil de vendas",
    titleShort: "Funil",
    description:
      "Seus negócios abertos por etapa, com receita esperada, receita ponderada e a próxima atividade.",
    success: {
      title: "Funil carregado",
      description: "Seu funil está atualizado.",
    },
    widget: {
      presetMine: "Meu funil",
      presetWon: "Ganhas",
      presetLost: "Perdidas",
      empty: "Nenhuma oportunidade ainda.",
      emptyHint: "Cadastre seu primeiro negócio para começar o funil.",
      noCompany: "Crie uma empresa ou entre em uma para usar o CRM.",
      noActivity: "Nenhuma atividade agendada",
      kanban: "Kanban",
      list: "Lista",
    },
  },
  opportunityGet: {
    title: "Oportunidade",
    titleShort: "Oportunidade",
    description:
      "Um negócio com etapa, cliente, receita, atividades e orçamento.",
    success: {
      title: "Oportunidade carregada",
      description: "A oportunidade está atualizada.",
    },
    widget: {
      nextQuote:
        "Envie um orçamento ao cliente. Contato e título já vêm preenchidos.",
      nextSend: "O orçamento ainda não chegou ao cliente.",
      nextAnswer: "O cliente está com o orçamento. Ele aceitou?",
      select: "Abrir",
      edit: "Editar",
      markWon: "Marcar como ganha",
      markLost: "Marcar como perdida",
      reopen: "Reabrir",
      createQuote: "Novo orçamento",
      openQuote: "Abrir orçamento",
      scheduleActivity: "Agendar atividade",
      markDone: "Concluir",
      deal: "Negócio",
      customer: "Cliente",
      quote: "Orçamento",
      activities: "Atividades",
      noActivities: "Nada agendado. Marque o próximo passo.",
      noValue: "Não definido",
      overdue: "Atrasada",
      moveFailed: "Não foi possível mudar a etapa.",
    },
  },
  opportunityUpdate: {
    title: "Editar oportunidade",
    titleShort: "Editar",
    description: "Altere o negócio, o cliente ou a receita.",
    success: {
      title: "Oportunidade salva",
      description: "Suas alterações foram salvas.",
    },
  },
  opportunityMove: {
    title: "Mover para etapa",
    titleShort: "Mover",
    description:
      "Leve uma oportunidade para outra etapa. Vale a probabilidade da etapa, a menos que você defina a sua.",
    success: {
      title: "Etapa alterada",
      description: "A oportunidade foi para a nova etapa.",
    },
  },
  opportunityWon: {
    title: "Marcar como ganha",
    titleShort: "Ganha",
    description: "Feche o negócio como ganho.",
    success: {
      title: "Negócio fechado",
      description: "A oportunidade foi marcada como ganha.",
    },
    widget: {
      consequence:
        "A oportunidade vai para a etapa de ganho com 100% de probabilidade.",
    },
  },
  opportunityLost: {
    title: "Marcar como perdida",
    titleShort: "Perdida",
    description: "Feche o negócio como perdido e registre o motivo.",
    success: {
      title: "Marcada como perdida",
      description: "A oportunidade foi fechada como perdida.",
    },
    widget: {
      consequence:
        "A oportunidade sai do funil aberto. Você pode reabri-la depois.",
    },
  },
  opportunityReopen: {
    title: "Reabrir",
    titleShort: "Reabrir",
    description: "Devolva uma oportunidade ganha ou perdida ao funil aberto.",
    success: {
      title: "Reaberta",
      description: "A oportunidade está aberta de novo.",
    },
    widget: {
      consequence:
        "A oportunidade volta a ficar aberta na etapa dela. Uma oportunidade ganha volta para a última etapa antes do ganho.",
    },
  },
  opportunityQuote: {
    title: "Novo orçamento",
    titleShort: "Orçamento",
    description:
      "Crie um rascunho de orçamento para esta oportunidade. Se não houver contato vinculado, ele é criado com os dados do cliente.",
    success: {
      title: "Orçamento criado",
      description: "Um rascunho de orçamento foi vinculado à oportunidade.",
    },
    widget: {
      consequence:
        "Cria um rascunho de orçamento para o cliente. Adicione os itens e envie pelo próprio orçamento.",
    },
  },
  activityCreate: {
    title: "Agendar atividade",
    titleShort: "Agendar",
    description: "Planeje o próximo passo de uma oportunidade.",
    success: {
      title: "Atividade agendada",
      description: "Ela aparece na oportunidade e nas suas atividades.",
    },
  },
  activityList: {
    title: "Atividades",
    titleShort: "Atividades",
    description: "Ligações, e-mails, reuniões e tarefas de todo o seu funil.",
    success: {
      title: "Atividades carregadas",
      description: "Suas atividades estão atualizadas.",
    },
    widget: {
      presetOverdue: "Minhas atrasadas",
      presetToday: "Hoje",
      presetWeek: "Esta semana",
      empty: "Nenhuma atividade encontrada.",
      markDone: "Concluir",
    },
  },
  activityDone: {
    title: "Concluir atividade",
    titleShort: "Concluir",
    description: "Registre que a atividade foi feita.",
    success: {
      title: "Atividade concluída",
      description: "Ela foi para o histórico da oportunidade.",
    },
  },
  activityUpdate: {
    title: "Editar atividade",
    titleShort: "Editar",
    description: "Altere o tipo, o resumo, o prazo ou o responsável.",
    success: {
      title: "Atividade salva",
      description: "Suas alterações foram salvas.",
    },
  },
  pipelineReport: {
    figures: "Indicadores do funil de vendas",
    period: "Período do relatório",
    allSalespeople: "Toda a equipa comercial",
    title: "Análise do funil",
    titleShort: "Análise",
    description:
      "Funil aberto por etapa, negócios ganhos e perdidos no período, taxa de conversão e dias até fechar, por vendedor.",
    success: {
      title: "Análise carregada",
      description: "Os números vêm das suas oportunidades.",
    },
    widget: {
      platformTitle: "Clientes do site",
      platformHint:
        "Contado a partir de pagamentos reais: cada conta que no período iniciou um pagamento, pagou pela primeira vez ou desistiu.",
      platformStarted: "Pagamentos iniciados",
      platformNewCustomers: "Novos clientes pagantes",
      platformOpen: "Aguardando pagamento",
      platformAbandoned: "Pagamentos abandonados",
      platformRevenue: "Vendas do site",
      openPipeline: "Funil aberto",
      closed: "Fechadas no período",
      noOwner: "Sem responsável",
      empty: "Nenhuma oportunidade ainda.",
      days: "{{days}} dias",
    },
  },
  widget: {
    sectionMore: "Mais detalhes",
    back: "Voltar",
    cancel: "Cancelar",
    save: "Salvar",
    create: "Criar",
    confirm: "Confirmar",
    openOpportunity: "Abrir oportunidade",
    openPipeline: "Abrir funil",
    noValue: "Não definido",
  },
};
