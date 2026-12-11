import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    status: "Status do sistema",
  },
  enums: {
    component: {
      platform: "Site e API",
      database: "Banco de dados",
      aiChat: "Chat de IA",
    },
    state: {
      operational: "Operacional",
      degraded: "Instável",
      down: "Fora do ar",
      maintenance: "Manutenção",
      noData: "Sem dados",
    },
    impact: {
      minor: "Leve",
      major: "Grave",
      maintenance: "Manutenção",
    },
    incidentState: {
      scheduled: "Agendado",
      investigating: "Investigando",
      identified: "Causa encontrada",
      monitoring: "Em observação",
      resolved: "Resolvido",
    },
  },
  get: {
    title: "Status do sistema",
    titleShort: "Status",
    description:
      "Está tudo no ar? Situação atual do site, do banco de dados e do chat de IA, disponibilidade dos últimos 90 dias e cada incidente com o histórico.",
    success: "Status carregado",
  },
  page: {
    metaTitle: "Status do sistema",
    metaDescription:
      "Situação atual do site, do banco de dados e do chat de IA, disponibilidade dos últimos 90 dias e cada incidente com o histórico.",
  },
  fields: {
    overall: "Geral",
    checkedAt: "Última verificação",
    components: "Componentes",
    incidents: "Incidentes",
  },
  probe: {
    title: "Rodar verificação de status",
    titleShort: "Verificação de status",
    description:
      "Verifica uma vez o site, o banco de dados e o chat de IA e salva o resultado para a página de status. Roda sozinha a cada 5 minutos.",
    dryRun: "Simulação",
    dryRunHint: "Só verificar, sem salvar.",
    checks: "Verificações",
    aiTurns: "Respostas de IA (30 min)",
    aiFailures: "Respostas de IA com falha (30 min)",
    pruned: "Verificações antigas apagadas",
    saved: "Salvo",
    submit: "Verificar agora",
    success: "Verificação concluída",
    taskDescription:
      "A cada 5 minutos: verifica o site, o banco de dados e o chat de IA para a página de status.",
  },
  incidentCreate: {
    title: "Publicar um incidente",
    titleShort: "Novo incidente",
    description:
      "Avise os usuários sobre uma queda, lentidão ou manutenção programada. Aparece na hora na página de status, com sua mensagem como primeira atualização.",
    submit: "Publicar incidente",
    success: "Incidente publicado",
  },
  incidentUpdate: {
    title: "Atualizar um incidente",
    titleShort: "Atualização",
    description:
      'Acrescenta um passo ao histórico. "Resolvido" encerra o incidente; qualquer outro estado o reabre.',
    submit: "Publicar atualização",
    success: "Atualização publicada",
  },
  incident: {
    id: "Incidente",
    title: "Título",
    titleHint: "O que os usuários percebem, em poucas palavras.",
    impact: "Impacto",
    impactHint:
      "Leve: mais lento ou com falhas parciais. Grave: sem uso. Manutenção: trabalho programado.",
    components: "Afetados",
    componentsHint: "Quais partes do serviço foram atingidas.",
    componentsKeepHint: "Deixe vazio para manter a lista atual.",
    state: "Estado",
    stateHint: "Em que pé está o trabalho.",
    message: "Mensagem",
    messageHint: "O que aconteceu e o que os usuários podem fazer. Público.",
    startsAt: "Início",
    startsAtHint:
      "Vazio significa agora. Manutenção com data futura fica como agendada.",
  },
  widget: {
    loading: "Carregando status…",
    latency: "{{ms}} ms",
    yes: "Sim",
    no: "Não",
    overall: {
      operational: "Todos os sistemas funcionando",
      degraded: "Alguns serviços estão lentos ou com falhas",
      down: "Queda em andamento",
      maintenance: "Manutenção em andamento",
    },
    checkedAt: "Última verificação {{time}}",
    noProbeYet: "Nenhuma verificação automática rodou ainda.",
    openIncidents: "Incidentes em aberto",
    components: "Componentes",
    postIncident: "Publicar incidente",
    addUpdate: "Adicionar atualização",
    uptime: "{{percent}}% de disponibilidade",
    noUptime: "Ainda sem dados de disponibilidade",
    historyLabel: "Estado diário nos últimos {{days}} dias",
    daysAgo: "há {{days}} dias",
    today: "Hoje",
    pastIncidents: "Incidentes anteriores (30 dias)",
    noIncidents: "Nenhum incidente nos últimos 30 dias.",
    since: "desde {{from}}",
    lasted: "de {{from}} a {{to}}",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Alguns campos estão faltando ou inválidos.",
    },
    network: {
      title: "Problema de conexão",
      description: "A solicitação não chegou ao servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre na conta para alterar a página de status.",
    },
    forbidden: {
      title: "Sem permissão",
      description:
        "Só admins podem publicar incidentes ou rodar a verificação.",
    },
    notFound: {
      title: "Incidente não encontrado",
      description: "Este incidente não existe.",
    },
    server: {
      title: "Status indisponível",
      description:
        "Não foi possível carregar nem salvar o status. Tente de novo.",
    },
    unknown: {
      title: "Algo deu errado",
      description: "Ocorreu um erro inesperado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Alterado nesse meio-tempo",
      description:
        "Outra pessoa alterou este incidente. Recarregue e tente de novo.",
    },
  },
};
