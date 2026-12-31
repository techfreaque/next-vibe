import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  category: "Conta",
  tags: {
    remoteConnection: "Conexão remota",
  },
  enums: {
    fleetStatus: {
      all: "Todas",
      unhealthy: "Com problemas",
      critical: "Crítica",
      warning: "Aviso",
      disconnected: "Desconectada",
      healthy: "Normal",
    },
  },
  fleet: {
    reasonPart: {
      register: "registro",
      bridge: "ponte",
      sync: "sincronização",
      notPaid: "sem plano pago",
      noConnection: "sem conexão",
      connectionLimit: "limite de conexões",
    },
    title: "Estado das conexões",
    subtitle:
      "Veja todas as instâncias vinculadas a este servidor. O estado reflete a última atividade registrada.",
    kpi: {
      attention: "Conexões que exigem atenção",
      total: "Conexões",
      healthy: "Conexões sem erros",
      unhealthy: "Com problemas",
      disconnected: "Desconectada",
      totalHint: "{{active}} ativas, {{inactive}} inativas",
      healthyHint: "Sincronizada e sem pendências",
      unhealthyHint: "{{critical}} críticas · {{warning}} com aviso",
      disconnectedHint: "Inativa, sem falhas",
    },
    status: {
      healthy: "Normal",
      warning: "Aviso",
      critical: "Crítica",
      disconnected: "Desconectada",
    },
    issue: {
      reauthRequired:
        "Inativa: a instância remota recusou a autenticação salva",
      inactive: "Inativa",
      accessDenied: "Acesso negado desde o último contato",
      disconnectedAt: "Desconexão registrada em {{at}}",
      noToken: "Sem token salvo para autenticar as chamadas",
      neverSynced: "Vinculada em {{at}}, sem sincronizações",
      staleSync: "Sincronização atrasada. Última sincronização em {{at}}",
      transportDrift:
        "Transporte configurado: {{configured}}. A última chamada usou {{used}}",
      transportMismatch:
        "As instâncias têm configurações de transporte diferentes",
      mismatch:
        "{{sender}} envia {{sent}}, mas {{receiver}} espera {{expected}}",
      denial: "{{action}} neste servidor em {{at}}: {{reason}}",
      peerToolsStale:
        "A instância remota tem uma cópia antiga das nossas ferramentas",
    },
    table: {
      instance: "Conexão",
      trustTools: "Permissões e ferramentas",
      title: "Conexões",
      subtitle:
        "Conexões com problemas primeiro. Depois, por contato mais recente.",
      empty: "Nenhuma conexão corresponde aos filtros.",
      clearFilters: "Limpar filtros",
      emptyAll: "Nenhuma instância vinculada a este servidor.",
      count: "{{shown}} de {{total}}",
    },
    direction: {
      incoming: "A instância remota iniciou o vínculo",
      outgoing: "Este servidor iniciou o vínculo",
      mine: "Sua",
    },
    trust: {
      standard: "Padrão: permissões de cliente e IA na instância remota",
      tools: "{{count}} ferramentas",
      peerBuild: "Build {{version}} da instância remota",
      noBuild: "Build não informada",
      syncsAll: "Sincroniza tudo",
      syncsNone: "Sem sincronização",
      syncsAllBut: "Sincroniza tudo exceto {{missing}}",
      syncsOnly: "Sincroniza apenas {{list}}",
      admin: "Atua como administrador",
      noTools: "Nenhuma ferramenta da instância remota salva",
      loopHere: "A IA roda aqui",
    },
    meta: {
      out: "Aqui → instância remota",
      in: "Instância remota → aqui",
      lastCall: "Última chamada deste servidor",
      none: "nenhuma ainda",
      capabilities: "Recursos",
      owner: "Titular",
      trust: "Permissões",
    },
    lastCallNone: "nenhuma chamada de saída até agora",
    earlier: "Antes: {{text}}",
    yours: "sua",
    otherEnd: "outra instância: {{peer}}",
    lastCall: "última chamada deste servidor: {{used}}",
    transportPair:
      "aqui → instância remota {{out}} · instância remota → aqui {{in}}",
    transport: {
      reverseWs: "WS",
      directHttp: "HTTP",
    },
    detail: {
      lastContact: "Último contato",
      lastSynced: "Última sincronização",
      socket: "Socket aberto desde",
      socketNone: "Sem socket",
      lastUsed: "Última chamada",
      lastUsedValue: "{{transport}}, {{at}}",
      outMode: "Transporte para a instância remota",
      inMode: "Transporte da instância remota até aqui",
      capabilities: "Ferramentas da instância remota",
      capabilitiesValue: "{{count}} ferramentas · {{version}}",
      ourTools: "Nossas ferramentas na instância remota",
      ourToolsCurrent: "{{sent}} (atual)",
      ourToolsStale: "{{sent}}, versão atual: {{current}}",
      inference: "Provedor de inferência",
      forced: "Provedor obrigatório do sistema",
      syncScope: "Dados sincronizados",
      loop: "Onde a IA roda",
      loopTarget: "Instância remota",
      loopCaller: "Este servidor",
      created: "Vinculada",
      remoteUrl: "URL da instância remota",
      owner: "Titular",
      yes: "Sim",
      no: "Não",
      none: "Nenhum",
      unknown: "Desconhecido",
      openOwner: "Ver conta do proprietário",
      openDetail: "Configurações da conexão",
      showDetails: "Ver diagnóstico",
      hideDetails: "Ocultar diagnóstico",
    },
    scope: {
      memories: "Memórias",
      documents: "Documentos",
      skills: "Habilidades",
      favorites: "Favoritos",
      threads: "Conversas",
    },
    never: "Nunca",
    audit: {
      unknownPeer: "Conexão indisponível",
      allEvents: "Todos os eventos de auditoria",
      eventsShown: "({{first}}–{{last}} de {{total}})",
      previous: "Eventos mais recentes",
      next: "Eventos mais antigos",
      peer: "Auditoria de {{peer}}",
      title: "Histórico de auditoria",
      subtitle: "Registros, desconexões e recusas de acesso neste servidor.",
      events: "Eventos de auditoria",
      failures: "Negados ou limitados por excesso de requisições",
      trend: "Eventos ao longo do tempo",
      byReason: "Por ação e motivo",
      reason: "Ação e motivo",
      count: "Eventos",
      recent: "Últimos eventos",
      empty: "Nenhum evento de auditoria neste período.",
      openRecent: "Ver atividade da conexão",
    },
    action: {
      registered: "Registrada",
      reregistered: "Registrada novamente",
      disconnected: "Desconectada",
      denied: "Negada",
      rate_limited: "Limite de requisições atingido",
    },
    cli: {
      counts:
        "{{total}} conexões: {{healthy}} normais, {{unhealthy}} com problemas, {{disconnected}} desconectadas",
      attention: "Requer atenção",
      ok: "Normal",
      none: "Nenhuma",
      audit:
        "Auditoria ({{period}}): {{events}} eventos, {{failures}} negados ou limitados por excesso de requisições",
      lastContact: "último contato em {{at}}",
    },
  },
  get: {
    title: "Conexões remotas",
    titleShort: "Conexões",
    description:
      "Veja suas instâncias vinculadas. Administradores também veem o estado de todas as conexões deste servidor.",
    fields: {
      fleetSearch: {
        label: "Pesquisar conexões",
        description: "Pesquise pelo ID da instância ou pelo proprietário",
      },
      activeOnly: {
        label: "Só as ativas",
        description: "Retorne apenas conexões ativas",
      },
      auditOffset: {
        label: "Deslocamento da auditoria",
        description: "Número de eventos de auditoria a pular.",
      },
      auditConnection: {
        label: "Conexão",
        description: "Restrinja os eventos de auditoria a uma conexão.",
      },
      fleetStatus: {
        label: "Estado da conexão",
        description: "Mostre apenas conexões com este estado",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      unauthorized: {
        title: "Sessão não iniciada",
        description: "Entre na conta para ver as conexões",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao listar as conexões",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma conexão encontrada",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
      conflict: { title: "Conflito", description: "Ocorreu um conflito" },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
    },
    success: {
      title: "Conexões listadas",
      description: "Conexões remotas carregadas",
    },
  },
  widget: {
    cloudSync: "Sincronização na nuvem",
    loading: "Carregando conexões…",
    refresh: "Atualizar conexões",
    back: "Voltar",
    socketSince: "WebSocket aberto desde",
    transportLabel: "Transporte",
    viewConnection: "Abrir conexão com {{instance}}",
    pickConnection: "Escolher",
    title: "Conexões remotas",
    addButton: "Adicionar conexão",
    emptyState:
      "Nenhuma instância vinculada. Vincule uma para compartilhar os dados e as ferramentas que você escolher.",
    emptyStateCloud: "Nenhuma instância vinculada ainda.",
    connectedBadge: "Conectada",
    registeredBadge: "Registrada",
    selfBadge: "Esta instância",
    lastSynced: "Última troca de dados na sincronização",
    never: "Nunca",
    connectButton: "Vincular instância local",
    connectButtonLocal: "Conectar à nuvem",
    incomingBadge: "Recebida",
    inactiveBadge: "Inativa",
    inferenceProviderBadge: "Inferência",
    transportBadge: "saída {{out}} · entrada {{in}}",
    transport: {
      unknown: "Desconhecido",
      reverseWs: "WS",
      directHttp: "HTTP",
    },
    instanceId: "Nome da instância",
    remoteUrl: "URL remota",
    viewButton: "Ver",
    editButton: "Editar",
    deleteButton: "Desconectar",
    // ── Health status labels ───────────────────────────────────────────────────
    health: {
      socketOpen: "WebSocket aberto",
      noSyncRecorded: "Nenhuma sincronização registrada",
      overdue: "Sincronização atrasada",
      syncRecorded: "Sincronização registrada",
      tunnelOpen: "Túnel aberto",
      bridgeActive: "Conectada",
      tunnelWarning: "Abrindo túnel",
      bridgeWarning: "Sincronizando",
      tunnelLost: "Conexão com o túnel perdida",
      bridgeFailed: "Falha na conexão",
      disconnected: "Desconectada",
      reauthRequired: "Entre na conta",
      incomingActive: "Ativa",
    },
    // ── Reconnect button labels ────────────────────────────────────────────────
    reconnectButton: {
      reauth: "Entrar de novo",
      reconnect: "Reconectar",
      retry: "Tentar de novo",
      resync: "Sincronizar de novo",
    },
    // Cloud marketing panel
    cloud: {
      connectAnother: "Conectar outra instância",
      heroTitle: "Conecte sua própria instância",
      heroSubtitle:
        "Rode o next-vibe no seu equipamento e vincule a instância a esta conta. Suas conversas, memórias e habilidades acompanham você. As ferramentas rodam na sua máquina.",
      stepsTitle: "Conecte em três passos",
      step1Title: "Instale o next-vibe",
      step1Body:
        "É de código aberto e roda em um notebook, servidor doméstico ou VPS.",
      step2Title: "Vincule pela sua instância",
      step2Body:
        "Na sua instância, abra Configurações, depois Sincronização na nuvem e Conectar à nuvem. Informe {{appUrl}} e os dados de acesso desta conta.",
      step3Title: "Escolha o que sincronizar",
      step3Body:
        "Ative a sincronização de memórias, documentos, habilidades, favoritos e conversas separadamente. Você pode mudar essas opções na sua instância quando quiser.",
      githubCta: "Ver no GitHub",
      quickstartCta: "Guia rápido",
      trustTitle: "O que uma instância vinculada pode fazer",
      trust1:
        "Ela age em seu nome. Pode ler e gravar suas conversas, memórias e habilidades. O acesso fica restrito à sua conta.",
      trust2:
        "As ferramentas administrativas continuam bloqueadas. Sua instância recebe as mesmas permissões da sua conta.",
      trust3:
        "As execuções de IA que sua instância envia para cá consomem créditos pela tarifa normal: custo do provedor mais 30%.",
      trust4:
        "Você pode vincular até {{max}} instâncias. Ao desconectar uma abaixo, o vínculo termina na hora.",
      paidTitle: "Disponível para contas pagas",
      paidBody:
        "Para vincular sua instância, compre um pacote de créditos ou faça uma assinatura.",
      paidCta: "Ver créditos e assinaturas",
      alreadyHaveLocal: "Suas instâncias vinculadas",
      alreadyHaveLocalSub:
        "Cada instância age em nome desta conta. Abra uma para consultar o status ou desconectar.",
    },
    // Local panel
    local: {
      cloudTitle: "Conectar à nuvem",
      cloudSubtitle:
        "Vincule esta instância a uma na nuvem para sincronizar os dados que você escolher e executar ferramentas locais pela nuvem.",
      benefit1: "As memórias sincronizam automaticamente nos dois sentidos",
      benefit2: "A IA na nuvem encontra e executa suas ferramentas locais",
      benefit3: "Delegue tarefas da nuvem para esta máquina",
      noConnectionsYet: "Nenhum vínculo por enquanto",
      connectionsTitle: "Conexões vinculadas",
    },
    // Self-identity
    selfIdentity: {
      title: "Nome da sua instância",
      description:
        "As outras instâncias veem este servidor com esse nome. Use um nome único entre todas as instâncias conectadas.",
    },
    // Sync settings (admin only)
    syncSettings: {
      title: "Sincronização automática",
      description:
        "Sincroniza tarefas e memórias com todas as instâncias conectadas a cada minuto",
      enabledBadge: "Ativa",
      disabledBadge: "Inativa",
      toggleLabel: "Ativar ou desativar a sincronização automática",
    },
  },
};
