import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    tag: "lead-magnet-config",
    title: "Sua lista de e-mails",
    titleShort: "Configurações da lista de e-mails",
    description:
      "Confira onde as pessoas podem se inscrever na sua lista de e-mails",
    response: {
      exists: "Configuração existente",
      config: "Configuração",
    },
    success: {
      title: "Configuração carregada",
      description: "Carregamos suas configurações de captação de contatos",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados da solicitação são inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma configuração encontrada",
      },
      conflict: { title: "Conflito", description: "Ocorreu um conflito" },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      internal: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
    },
  },
  widget: {
    delete: "Desconectar",
    confirmDelete: {
      title: "Desconectar {{provider}}?",
      description:
        "Ao desconectar, você deixa de receber novas inscrições e apaga o histórico de captação daqui. Os contatos já enviados ao provedor continuam lá.",
      cancel: "Manter conexão",
      proceed: "Desconectar",
    },
    back: "Voltar",
    loading: "Carregando…",
    pitch: {
      headline: "Transforme visitas em inscrições",
      body: "Quem visita a página da sua habilidade ou seu perfil de criador pode deixar o e-mail em um formulário. O contato entra direto na sua lista. A captação básica funciona sem outros aplicativos, sem intermediários e sem mensalidade.",
      step1:
        "Alguém visita a página da sua habilidade ou seu perfil de criador",
      step2: "A pessoa preenche e envia o formulário de inscrição",
      step3: "O e-mail entra na sua lista na plataforma que você escolheu",
    },
    noConfig:
      "Conecte uma plataforma de e-mail para receber inscrições pelas páginas das suas habilidades e pelo seu perfil de criador.",
    active: "Ativo",
    inactive: "Inativo",
    choosePlatform: "Conectar plataforma de e-mail",
    switchPlatform: "Trocar de plataforma",
    selectPlaceholder: "Selecione uma plataforma…",
    providers: {
      GETRESPONSE: "GetResponse",
      KLAVIYO: "Klaviyo",
      EMARSYS: "Emarsys",
      ACUMBAMAIL: "Acumbamail",
      CLEVERREACH: "CleverReach",
      CONNECTIF: "Connectif",
      DATANEXT: "DataNext",
      EDRONE: "Edrone",
      EXPERTSENDER: "ExpertSender",
      FRESHMAIL: "FreshMail",
      MAILUP: "MailUp",
      MAPP: "Mapp",
      SAILTHRU: "Sailthru",
      SALESMANAGO: "SALESmanago",
      SHOPIFY: "Shopify",
      SPOTLER: "Spotler",
      YOULEAD: "YouLead",
      ADOBECAMPAIGN: "Adobe Campaign",
      GOOGLE_SHEETS: "Google Sheets",
      PLATFORM_EMAIL: "E-mail (pela plataforma)",
    },
    capturedLeads: "Contatos captados",
  },
  delete: {
    tag: "lead-magnet-config",
    title: "Desconectar plataforma de e-mail",
    titleShort: "Desconectar",
    description:
      "Remova as configurações de captação e pare de receber novas inscrições",
    response: {
      deleted: "Plataforma desconectada",
    },
    success: {
      title: "Plataforma desconectada",
      description: "Sua plataforma de e-mail foi desconectada",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados da solicitação são inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma configuração para remover",
      },
      conflict: { title: "Conflito", description: "Ocorreu um conflito" },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      internal: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
    },
  },
};
