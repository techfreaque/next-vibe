import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    newChat: "Nova conversa",
    delete: "Excluir",
    cancel: "Cancelar",
    settings: "Configurações",
    close: "Fechar",
    toggleSidebar: "Abrir ou fechar menu lateral",
    noChatsFound: "Nenhuma conversa encontrada",
  },
  actions: {
    rename: "Renomear",
    unpin: "Desafixar",
    pin: "Fixar no topo",
    unarchive: "Desarquivar",
    archive: "Arquivar",
    manageSharing: "Gerenciar compartilhamento",
    moveToFolder: "Mover para uma pasta",
    unfiled: "Tirar da pasta",
  },
  folderList: {
    managePermissions: "Gerenciar permissões",
    today: "Hoje",
    lastWeek: "Últimos 7 dias",
    lastMonth: "Últimos 30 dias",
    older: "Mais antigas",
  },
  threadList: {
    deleteDialog: {
      title: "Excluir conversa",
      description:
        'Quer excluir "{{title}}"? Todas as mensagens da conversa serão apagadas de vez. Não dá para desfazer.',
    },
  },
  suggestedPrompts: {
    title: "Como posso ajudar?",
    privateTitle: "Seu assistente de IA privado",
    privateDescription:
      "Suas conversas ficam na sua conta e aparecem em todos os seus dispositivos.",
    sharedTitle: "Colabore com IA",
    sharedDescription:
      "Crie conversas e compartilhe com sua equipe por links seguros.",
    publicTitle: "Participe do fórum público de IA",
    publicDescription:
      "Qualquer pessoa pode ver as conversas públicas. Compartilhe ideias e participe da discussão.",
    incognitoTitle: "Converse com IA no modo anônimo",
    incognitoDescription:
      "As conversas ficam só no navegador, sem salvar na conta nem sincronizar.",
    backgroundTitle: "Seus agentes de IA estão trabalhando",
    backgroundDescription:
      "Subagentes e agentes autônomos cuidam das tarefas em segundo plano enquanto você faz outras coisas. Os resultados aparecem aqui automaticamente.",
  },
  config: {
    appName: "unbottled.ai",
  },
  components: {
    sidebar: {
      login: "Entrar",
      signup: "Criar conta",
      logout: "Sair",
      footer: {
        account: "Conta",
        expandAccount: "Expandir seção da conta",
        collapseAccount: "Recolher seção da conta",
      },
    },
    credits: {
      label: "Créditos",
      credit: "{{count}} crédito",
      credits: "{{count}} créditos",
    },
    navigation: {
      subscription: "Assinatura e créditos",
      partnerDashboard: "Painel de parceiros",
      apiKeys: "Chaves de API",
      referral: "Programa de indicações",
      settings: "Meu perfil e configurações",
      leadMagnet: "Oferta para captar leads",
      help: "Feedback e suporte",
      about: "Sobre",
      websiteBlog: "Histórias",
      newsletter: "Newsletter: {{freeCreditsMax}} créditos grátis por mês",
      admin: "Painel de administração",
    },
    confirmations: {
      deleteMessage: "Quer mesmo excluir esta mensagem?",
    },
    signInGate: {
      title: "Entre para abrir esta conversa",
      description:
        "Esta conversa está em uma pasta privada ou compartilhada. Entre com uma conta que tenha acesso.",
      signIn: "Entrar",
      signUp: "Criar conta grátis",
      incognito: "Iniciar uma conversa privada",
    },
  },
};
