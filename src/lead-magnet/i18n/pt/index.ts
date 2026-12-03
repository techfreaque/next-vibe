import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Captura de leads",
  tags: {
    leadMagnet: "lead-magnet",
    config: "config",
    capture: "capture",
  },
  enums: {
    captureStatus: {
      success: "Sucesso",
      failed: "Falhou",
    },
    provider: {
      getresponse: "GetResponse",
      klaviyo: "Klaviyo",
      emarsys: "Emarsys",
      acumbamail: "Acumbamail",
      cleverreach: "CleverReach",
      connectif: "Connectif",
      datanext: "DataNext",
      edrone: "Edrone",
      expertsender: "ExpertSender",
      freshmail: "FreshMail",
      mailup: "MailUp",
      mapp: "Mapp",
      sailthru: "Sailthru",
      salesmanago: "SALESmanago",
      shopify: "Shopify",
      spotler: "Spotler",
      youlead: "YouLead",
      adobecampaign: "Adobe Campaign",
      googleSheets: "Google Sheets",
      platformEmail: "E-mail (pela plataforma)",
    },
  },
  config: {
    title: "Configuração de captura de leads",
    description: "Configure a integração de e-mail para sua captura de leads",
    form: {
      title: "Configurações de captura de leads",
      description:
        "Conecte sua plataforma de e-mail para capturar leads na sua página de skill",
      provider: {
        label: "Plataforma de e-mail",
        description: "Qual plataforma de e-mail marketing você usa?",
      },
      listId: {
        label: "ID da lista ou grupo",
        description:
          "ID da lista ou segmento onde os leads serão adicionados (opcional)",
      },
      headline: {
        label: "Título do formulário",
        description: "Título exibido acima do formulário de captura de leads",
        placeholder: "Baixe meu pacote de prompts de IA grátis",
      },
      buttonText: {
        label: "Texto do botão",
        description: "Texto exibido no botão de envio",
        placeholder: "Quero acesso →",
      },
      isActive: {
        label: "Ativo",
        description:
          "Ative ou desative o formulário de captura na sua página de skill",
      },
      credentials: {
        label: "Credenciais de API",
        description:
          "Credenciais de API da sua plataforma de e-mail (salvas com criptografia)",
      },
    },
    success: {
      saved: "Configuração de captura de leads salva",
      deleted: "Configuração de captura de leads excluída",
    },
  },
  capture: {
    title: "Entre na lista",
    description: "Inscreva-se para liberar o acesso",
    form: {
      title: "Liberar acesso",
      description: "Preencha seus dados para acessar",
      firstName: {
        label: "Nome",
        description: "Seu primeiro nome",
      },
      email: {
        label: "E-mail",
        description: "Seu endereço de e-mail",
      },
      skillId: {
        label: "ID da skill",
        description: "Referência interna da skill",
      },
    },
    success: {
      submitted: "Tudo certo! Confira sua caixa de entrada.",
    },
  },
  errors: {
    providerError: "Erro no provedor de e-mail",
  },
  providers: {
    shared: {
      connectionSettings: "Configurações de conexão",
      listId: {
        label: "ID da lista ou grupo",
        description: "ID da lista ou segmento onde os leads serão adicionados",
        placeholder: "ex.: abc123",
      },
      headline: {
        label: "Título do formulário",
        description:
          "Título exibido acima do formulário de captura na sua página de skill",
        placeholder: "Baixe meu pacote de prompts de IA grátis",
      },
      buttonText: {
        label: "Texto do botão",
        description: "Texto exibido no botão de envio",
        placeholder: "Quero acesso →",
      },
      isActive: {
        label: "Ativo",
        description: "Ative o formulário de captura na sua página de skill",
      },
      secretKeepExisting: "Deixe em branco para manter a chave atual",
      saveTitle: "Salvar configuração",
      saveDescription: "Conecte sua plataforma de e-mail para capturar leads",
      saveTag: "lead-magnet-provider",
      saveSuccess: {
        title: "Configuração salva",
        description:
          "Sua plataforma de e-mail está conectada. Os leads já chegam automaticamente.",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os dados informados",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Você precisa entrar na sua conta",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para essa ação",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recurso não encontrado",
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
          title: "Erro do servidor",
          description: "Ocorreu um erro interno",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
      },
      response: {
        provider: "Provedor",
        isActive: "Ativo",
        headline: "Título",
        buttonText: "Texto do botão",
        listId: "ID da lista",
      },
    },
    klaviyo: {
      title: "Conectar Klaviyo",
      titleShort: "Klaviyo",
      description:
        "Conecte sua conta Klaviyo para capturar leads na sua página de skill",
      klaviyoApiKey: {
        label: "Chave de API da Klaviyo",
        description: "Sua chave privada de API da Klaviyo",
        placeholder: "pk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    getresponse: {
      title: "Conectar GetResponse",
      titleShort: "GetResponse",
      description:
        "Conecte sua conta GetResponse para capturar leads na sua página de skill",
      getresponseApiKey: {
        label: "Chave de API da GetResponse",
        description: "Sua chave de API nas configurações da conta GetResponse",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    emarsys: {
      title: "Conectar Emarsys",
      titleShort: "Emarsys",
      description:
        "Conecte sua conta Emarsys para capturar leads na sua página de skill",
      emarsysUserName: {
        label: "Usuário",
        description: "Seu nome de usuário da API da Emarsys",
        placeholder: "account123",
      },
      emarsysApiKey: {
        label: "Chave de API",
        description: "Sua chave secreta de API da Emarsys",
        placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
      },
      emarsysSubDomain: {
        label: "Subdomínio",
        description:
          "Seu subdomínio de API da Emarsys (ex.: suite.emarsys.net)",
        placeholder: "suite.emarsys.net",
      },
    },
    acumbamail: {
      title: "Conectar Acumbamail",
      titleShort: "Acumbamail",
      description:
        "Conecte sua conta Acumbamail para capturar leads na sua página de skill",
      acumbamailApiKey: {
        label: "Chave de API",
        description: "Sua chave de API da Acumbamail",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    cleverreach: {
      title: "Conectar CleverReach",
      titleShort: "CleverReach",
      description:
        "Conecte sua conta CleverReach para capturar leads na sua página de skill",
      cleverreachClientId: {
        label: "Client ID",
        description: "Seu Client ID OAuth da CleverReach",
        placeholder: "xxxxxxxx",
      },
      cleverreachClientSecret: {
        label: "Client Secret",
        description: "Seu Client Secret OAuth da CleverReach",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      cleverreachListId: {
        label: "ID do grupo ou lista",
        description:
          "ID do grupo da CleverReach onde os contatos serão adicionados",
        placeholder: "123456",
      },
      cleverreachFormId: {
        label: "ID do formulário DOI (opcional)",
        description:
          "ID do formulário para double opt-in. Deixe em branco para pular o DOI.",
        placeholder: "123456",
      },
      cleverreachSource: {
        label: "Origem (opcional)",
        description: "Rótulo de origem do contato para rastreamento",
        placeholder: "unbottled.ai",
      },
    },
    connectif: {
      title: "Conectar Connectif",
      titleShort: "Connectif",
      description:
        "Conecte sua conta Connectif para capturar leads na sua página de skill",
      connectifApiKey: {
        label: "Chave de API",
        description: "Sua chave de API da Connectif",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    datanext: {
      title: "Conectar DataNext",
      titleShort: "DataNext",
      description:
        "Conecte sua conta DataNext para capturar leads na sua página de skill",
      datanextApiKey: {
        label: "Chave de API",
        description: "Sua chave de API da DataNext",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      datanextApiSecret: {
        label: "Segredo de API",
        description: "Seu segredo de API da DataNext",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      datanextFormId: {
        label: "ID do formulário",
        description: "ID do formulário de opt-in na DataNext",
        placeholder: "123456",
      },
      datanextCampaignId: {
        label: "ID da campanha",
        description: "ID da campanha à qual os leads serão associados",
        placeholder: "123456",
      },
    },
    edrone: {
      title: "Conectar Edrone",
      titleShort: "Edrone",
      description:
        "Conecte sua conta Edrone para capturar leads na sua página de skill",
      edroneAppId: {
        label: "App ID",
        description: "Seu App ID da Edrone",
        placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
      },
    },
    expertsender: {
      title: "Conectar ExpertSender",
      titleShort: "ExpertSender",
      description:
        "Conecte sua conta ExpertSender para capturar leads na sua página de skill",
      expertSenderApiDomain: {
        label: "Domínio da API",
        description: "Seu domínio de API da ExpertSender",
        placeholder: "api3.esv2.com",
      },
      expertSenderApiKey: {
        label: "Chave de API",
        description: "Sua chave de API da ExpertSender",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    freshmail: {
      title: "Conectar FreshMail",
      titleShort: "FreshMail",
      description:
        "Conecte sua conta FreshMail para capturar leads na sua página de skill",
      freshmailApiKey: {
        label: "Chave de API",
        description: "Sua chave de API da FreshMail",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      freshmailApiSecret: {
        label: "Segredo de API",
        description: "Seu segredo de API da FreshMail",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      listHash: {
        label: "Hash da lista",
        description:
          "Hash da lista de inscritos onde os leads serão adicionados",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    mailup: {
      title: "Conectar MailUp",
      titleShort: "MailUp",
      description:
        "Conecte sua conta MailUp para capturar leads na sua página de skill",
      mailupClientId: {
        label: "Client ID",
        description: "Seu Client ID OAuth da MailUp",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      mailupClientSecret: {
        label: "Client Secret",
        description: "Seu Client Secret OAuth da MailUp",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      mailupUsername: {
        label: "Usuário",
        description: "Nome de usuário da sua conta MailUp",
        placeholder: "m12345",
      },
      mailupPassword: {
        label: "Senha",
        description: "Senha da sua conta MailUp",
        placeholder: "••••••••",
      },
      mailupListId: {
        label: "ID da lista",
        description: "ID numérico da lista onde os contatos serão inscritos",
        placeholder: "1",
      },
    },
    mapp: {
      title: "Conectar Mapp",
      titleShort: "Mapp",
      description:
        "Conecte sua conta Mapp para capturar leads na sua página de skill",
      mappUsername: {
        label: "Usuário",
        description: "Seu nome de usuário da API da Mapp",
        placeholder: "usuario",
      },
      mappPassword: {
        label: "Senha",
        description: "Sua senha da API da Mapp",
        placeholder: "••••••••",
      },
      mappDomain: {
        label: "Domínio",
        description: "Seu domínio de API da Mapp",
        placeholder: "api.mapp.com",
      },
    },
    sailthru: {
      title: "Conectar Sailthru",
      titleShort: "Sailthru",
      description:
        "Conecte sua conta Sailthru para capturar leads na sua página de skill",
      sailthruApiKey: {
        label: "Chave de API",
        description: "Sua chave de API da Sailthru",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      sailthruSecret: {
        label: "Segredo de API",
        description: "Seu segredo de API da Sailthru",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      listName: {
        label: "Nome da lista",
        description:
          "Nome da lista da Sailthru onde os contatos serão inscritos",
        placeholder: "Meus inscritos",
      },
    },
    salesmanago: {
      title: "Conectar SALESmanago",
      titleShort: "SALESmanago",
      description:
        "Conecte sua conta SALESmanago para capturar leads na sua página de skill",
      salesManagoClientId: {
        label: "Client ID",
        description: "Seu Client ID da SALESmanago",
        placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
      },
      salesManagoApiKey: {
        label: "Chave de API",
        description: "Sua chave de API da SALESmanago",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      salesManagoSha: {
        label: "SHA",
        description: "Seu hash SHA da SALESmanago para autenticação",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      salesManagoDomain: {
        label: "Domínio",
        description: "Seu domínio de API da SALESmanago",
        placeholder: "app3.salesmanago.pl",
      },
      salesManagoOwner: {
        label: "E-mail do titular",
        description: "E-mail do titular da sua conta SALESmanago",
        placeholder: "titular@exemplo.com",
      },
    },
    shopify: {
      title: "Conectar Shopify",
      titleShort: "Shopify",
      description:
        "Conecte sua loja Shopify para capturar leads na sua página de skill",
      shopifyDomain: {
        label: "Domínio da loja",
        description: "Domínio da sua loja Shopify",
        placeholder: "minhaloja.myshopify.com",
      },
      shopifyAccessToken: {
        label: "Token de acesso",
        description: "Seu token de acesso da Admin API da Shopify",
        placeholder: "shpat_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    spotler: {
      title: "Conectar Spotler",
      titleShort: "Spotler",
      description:
        "Conecte sua conta Spotler para capturar leads na sua página de skill",
      spotlerConsumerKey: {
        label: "Consumer Key",
        description: "Sua Consumer Key da API da Spotler",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      spotlerConsumerSecret: {
        label: "Consumer Secret",
        description: "Sua Consumer Secret da API da Spotler",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    youlead: {
      title: "Conectar YouLead",
      titleShort: "YouLead",
      description:
        "Conecte sua conta YouLead para capturar leads na sua página de skill",
      youLeadAppId: {
        label: "App ID",
        description: "Seu ID de aplicativo da YouLead",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      youLeadClientId: {
        label: "Client ID",
        description: "Seu Client ID da YouLead",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      youLeadAppSecretKey: {
        label: "Chave secreta do app",
        description: "Sua chave secreta de aplicativo da YouLead",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    adobecampaign: {
      title: "Conectar Adobe Campaign",
      titleShort: "Adobe Campaign",
      description:
        "Conecte sua conta Adobe Campaign para capturar leads na sua página de skill",
      adobeCampaignOrganizationId: {
        label: "Organization ID",
        description: "Seu Organization ID do Adobe IMS",
        placeholder: "XXXXXXXXXXXXXXXXXXXXXXXX@AdobeOrg",
      },
      adobeCampaignClientId: {
        label: "Client ID",
        description: "Seu Client ID da API do Adobe Campaign",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      adobeCampaignClientSecret: {
        label: "Client Secret",
        description: "Seu Client Secret da API do Adobe Campaign",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      adobeCampaignApiKey: {
        label: "Chave de API",
        description: "Sua chave de API do Adobe Campaign",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      adobeCampaignListId: {
        label: "ID da lista",
        description:
          "ID da lista de perfis do Adobe Campaign onde os leads serão adicionados",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    platformEmail: {
      title: "Notificar por e-mail da plataforma",
      titleShort: "E-mail da plataforma",
      description:
        "Receba uma notificação por e-mail sempre que alguém se cadastrar no seu formulário de captura",
      notifyEmail: {
        label: "E-mail para notificações",
        description: "Para onde enviar as notificações de novos leads",
        placeholder: "voce@exemplo.com",
      },
      notifyEmailName: {
        label: "Seu nome",
        description: "Nome exibido no e-mail de notificação",
        placeholder: "Ana",
      },
    },
    googleSheets: {
      title: "Conectar Google Sheets",
      titleShort: "Google Sheets",
      description:
        "Adicione uma linha à sua planilha do Google sempre que um lead se cadastrar",
      saveTitle: "Salvar configuração do Google Sheets",
      connect: {
        label: "Conectar conta Google",
      },
      connected: {
        description: "Sua conta Google está conectada",
      },
      spreadsheetId: {
        label: "Planilha",
        description: "Selecione a planilha onde os leads serão adicionados",
        placeholder: "Selecione uma planilha…",
      },
      sheetTab: {
        label: "Aba da planilha (opcional)",
        description:
          "Nome da aba dentro da planilha. Deixe em branco para usar a primeira aba.",
        placeholder: "ex.: Leads",
      },
      widget: {
        connectTitle: "Conectar Google Sheets",
        connectDescription:
          "Entre com o Google para adicionar cada novo lead como uma linha na sua planilha automaticamente.",
        redirectNote:
          "Você será redirecionado ao Google para liberar o acesso às planilhas.",
        reconnect: "Reconectar",
        loading: "Carregando planilhas…",
        noSheets: "Nenhuma planilha encontrada",
        refresh: "Atualizar lista",
        selectRequired: "Selecione uma planilha",
        saveFailed: "Falha ao salvar. Tente novamente.",
        saving: "Salvando…",
      },
    },
  },
};
