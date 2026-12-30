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
    metaTitle: "Status das IAs: ChatGPT, Claude, Gemini ou Grok caiu?",
    metaDescription:
      "O que OpenAI, Anthropic, Google e xAI dizem agora sobre as próprias IAs, atualizado a cada minuto. E o status do {{appName}} com a disponibilidade dos últimos 90 dias.",
    aiMetaTitle: "{{name}} caiu? Veja o status agora",
    aiMetaDescription:
      "O que a {{maker}} diz agora sobre o {{name}}, cada falha dos últimos {{days}} dias, como saber se é só com você e um modelo que responde enquanto isso.",
    aiHeading: "O {{name}} está fora do ar?",
    keywords: "status ia",
    aiKeywords: "{{name}} caiu, {{name}} fora do ar, status {{name}}",
    otherAis: "Procura outra IA?",
  },
  ai: {
    title: "Sua IA está fora do ar?",
    titleShort: "Status das IAs",
    description:
      "O que os criadores de ChatGPT, Claude, Gemini, Grok, DeepSeek e Perplexity dizem agora sobre os próprios serviços, os últimos dias e um modelo que responde aqui enquanto isso.",
    service: "IA",
    serviceHint: "Qual IA mostrar. Deixe vazio para ver todas.",
    names: {
      chatgpt: "ChatGPT",
      claude: "Claude",
      gemini: "Gemini",
      grok: "Grok",
      deepseek: "DeepSeek",
      perplexity: "Perplexity",
    },
    state: {
      ok: "Nenhuma falha informada",
      problem: "Falha informada",
      outage: "Queda informada",
      unknown: "Sem leitura agora",
      noData: "Sem dados",
    },
    verdict: {
      ok: "A {{maker}} diz que não.",
      problem: "Sim, em parte.",
      outage: "Sim.",
      unknown: "Não sabemos.",
    },
    answer: {
      ok: "A página oficial de status não mostra nenhuma falha no {{name}}.",
      problem: "A {{maker}} informa uma falha no {{name}}.",
      outage: "A {{maker}} informa uma queda do {{name}}.",
      unknown:
        "A página de status da {{maker}} está ilegível agora. Por isso os últimos dias também não aparecem aqui.",
    },
    since: "Desde {{time}}",
    readAt: "Fonte: página de status da {{maker}}, {{time}}",
    openSource: "Abrir a página de status oficial",
    lastProblem: "Última falha informada: {{time}}",
    lag: "Para você continua sem funcionar? As páginas oficiais às vezes demoram a avisar.",
    steps: "Tente estes quatro passos",
    affected: "Afetados: {{parts}}",
    answeredHour: "Modelos da {{maker}} responderam aqui na última hora.",
    answeredDay: "Modelos da {{maker}} responderam aqui nas últimas 24 horas.",
    answeredNote: "Isso não diz nada sobre o aplicativo do {{name}}.",
    alternative: {
      title: "Continue trabalhando enquanto isso",
      titleIdle: "Precisa de uma resposta agora?",
      sameMaker:
        "{{model}} no {{app}} também é um modelo da {{maker}}. Ele respondeu depois que a falha começou.",
      other: "{{model}} no {{app}} lê textos e imagens e escreve código.",
      answeredHour: "O modelo respondeu na última hora.",
      free: "Teste grátis, sem conta.",
      button: "Perguntar ao {{model}}",
    },
    daysTitle: "Os últimos {{days}} dias",
    daysSummary: "Dias com falha informada: {{count}} de {{days}}",
    pickDay: "Escolha um dia para ver o que foi informado.",
    incidentsTitle: "O que a {{maker}} informou",
    noIncidents: "Nada nos últimos {{days}} dias.",
    ongoing: "Ainda em aberto",
    took: "Encerrado {{duration}} após o aviso",
    solved: "Resolvido",
    tips: {
      title: "É só com você?",
      privateWindow:
        "Abra o {{name}} em uma janela anônima. Se funcionar ali, saia e entre de novo na conta ou apague os cookies do site.",
      network:
        "Troque o Wi-Fi pelos dados móveis e desligue a VPN. Se resolver, o problema é a sua rede.",
      device:
        "Use o aplicativo no lugar do site, ou o contrário. Muitas vezes só um dos dois falha.",
      newChat:
        "Comece um chat novo. Um chat muito longo pode travar enquanto um novo funciona.",
    },
    source: {
      title: "De onde vêm os dados",
      body: "Nosso servidor lê o feed público de status da {{maker}} no máximo uma vez por minuto. Acima está o que a {{maker}} diz, não o que nós achamos.",
      gemini:
        "O Google informa as falhas do Gemini no painel de status do Workspace. Uma falha do aplicativo pessoal do Gemini pode não aparecer lá.",
    },
    listTitle: "Outras IAs caíram?",
    listIntro:
      "O que cada criador diz sobre o próprio serviço. As barras mostram os últimos {{days}} dias.",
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
