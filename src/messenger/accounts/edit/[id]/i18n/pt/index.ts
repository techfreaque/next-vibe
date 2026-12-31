import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    messaging: "Mensagens",
  },
  countries: {
    ...regionalCountryNames("pt"),
    global: "Global",
    de: "Alemanha",
    pl: "Polônia",
    fr: "França",
    us: "Estados Unidos",
  },
  languages: {
    it: "Italiano",
    es: "Espanhol",
    sk: "Eslovaco",
    hi: "Híndi",
    pt: "Português",
    id: "Indonésio",
    en: "Inglês",
    de: "Alemão",
    pl: "Polonês",
    fr: "Francês",
  },
  get: {
    title: "Ver conta de mensagens",
    titleShort: "Ver conta",
    description: "Consulte os dados da conta de mensagens",
  },
  enums: {
    channel: {
      email: "E-mail",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    provider: {
      smtp: "SMTP",
      resend: "Resend",
      ses: "Amazon SES",
      mailgun: "Mailgun",
      sendgrid: "SendGrid",
      mailjet: "Mailjet",
      postmark: "Postmark",
      twilio: "Twilio",
      awsSns: "AWS SNS",
      messagebird: "MessageBird",
      http: "HTTP",
      whatsappBusiness: "WhatsApp Business",
      telegramBot: "Bot do Telegram",
    },
    status: {
      active: "Ativa",
      inactive: "Inativa",
      error: "Erro",
      testing: "Em teste",
    },
    securityType: {
      none: "Nenhum",
      tls: "TLS",
      ssl: "SSL",
      starttls: "STARTTLS",
    },
    imapAuthMethod: {
      plain: "Texto simples (PLAIN)",
      oauth2: "OAuth2",
      xoauth2: "XOAUTH2",
    },
    campaignType: {
      leadCampaign: "Campanha de leads",
      newsletter: "Newsletter",
      signupNurture: "Acompanhamento após o cadastro",
      retention: "Retenção",
      winback: "Reativação",
      transactional: "Transacional",
      notification: "Notificação",
      system: "Sistema",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Conversão sem censura",
      sideHustle: "Renda extra",
      quietRecommendation: "Recomendação discreta",
      signupNurture: "Acompanhamento após o cadastro",
      retention: "Retenção",
      winback: "Reativação",
      newsletterMay2026: "Newsletter de maio de 2026",
      newsletterNov2026: "Newsletter de novembro de 2026",
    },
    emailCampaignStage: {
      notStarted: "Não iniciada",
      initial: "Inicial",
      followup1: "Acompanhamento 1",
      followup2: "Acompanhamento 2",
      followup3: "Acompanhamento 3",
      nurture: "Nutrição de leads",
      reactivation: "Reativação",
    },
  },

  sections: {
    identity: "Identificação da conta",
    identitySubtitle: "Nome e configurações básicas da conta",
    smtp: "Envio via SMTP",
    smtpSubtitle: "Configurações do servidor para enviar e-mails",
    api: "Credenciais da API",
    apiSubtitle: "Chave de API e token de acesso do provedor",
    apiSubtitleSms: "Chave de API e ID do remetente no provedor",
    apiSubtitleWhatsapp:
      "Token da API do WhatsApp Business e ID do número de telefone",
    apiSubtitleTelegram:
      "Digite o token que você recebeu do @BotFather para seu bot do Telegram",
    apiTitleSms: "Credenciais do provedor de SMS",
    apiTitleWhatsapp: "Credenciais do WhatsApp Business",
    apiTitleTelegram: "Token do bot",
    imap: "Recebimento via IMAP",
    imapSubtitle:
      "Configure o recebimento e a sincronização de e-mails (opcional)",
    routing: "Roteamento de e-mails",
    routingSubtitle:
      "Escolha quais campanhas e sequências de e-mail usam esta conta",
    toggleHide: "Ocultar",
    toggleShow: "Mostrar",
  },

  delete: {
    title: "Excluir conta",
    titleShort: "Excluir conta",
    description: "Exclua esta conta de mensagens de forma permanente",
    container: {
      title: "Excluir conta",
      description: "Excluir esta conta de mensagens? Essa ação é permanente.",
    },
    backButton: {
      label: "Cancelar",
    },
    deleteButton: {
      label: "Excluir conta",
    },
    success: {
      title: "Conta excluída",
      description: "A conta de mensagens foi excluída de forma permanente",
    },
  },
  put: {
    title: "Editar conta de mensagens",
    titleShort: "Editar conta",
    description: "Atualize as configurações da conta de mensagens",
    success: {
      title: "Conta atualizada",
      description: "As configurações da conta de mensagens foram salvas",
    },
  },
  fields: {
    id: { label: "ID", description: "ID da conta" },
    name: {
      label: "Nome da conta",
      description: "Um nome exclusivo para esta conta",
      placeholder: "Ex.: SMTP principal",
    },
    description: {
      label: "Descrição",
      description: "Descrição opcional",
      placeholder: "Informe para que serve esta conta",
    },
    channel: { label: "Canal", description: "Canal de comunicação" },
    provider: { label: "Provedor", description: "Provedor do serviço" },
    status: { label: "Status", description: "Status da conta" },
    priority: {
      label: "Prioridade",
      description: "Quanto maior o número, maior a prioridade",
    },
    isDefault: {
      label: "Conta padrão",
      description: "Use esta conta como padrão do canal",
    },
    smtpHost: {
      label: "Servidor SMTP",
      description: "Nome do host do servidor SMTP",
      placeholder: "smtp.example.com",
    },
    smtpPort: {
      label: "Porta SMTP",
      description: "Porta do servidor SMTP",
      placeholder: "587",
    },
    smtpSecurityType: {
      label: "Segurança",
      description: "Tipo de segurança da conexão",
    },
    smtpUsername: {
      label: "Usuário SMTP",
      description: "Nome de usuário do SMTP",
      placeholder: "user@example.com",
    },
    smtpPassword: {
      label: "Senha SMTP",
      description: "Deixe em branco para manter o valor atual",
      placeholder: "Digite uma nova senha ou deixe em branco",
    },
    smtpFromEmail: {
      label: "E-mail do remetente",
      description: "Endereço de e-mail de quem envia",
      placeholder: "noreply@example.com",
    },
    smtpFromName: {
      label: "Nome do remetente",
      description: "Nome do remetente exibido nos aplicativos de e-mail",
      placeholder: "Unbottled",
    },
    smtpConnectionTimeout: {
      label: "Tempo limite da conexão",
      description: "Tempo limite em milissegundos",
    },
    smtpMaxConnections: {
      label: "Limite de conexões",
      description: "Número máximo de conexões simultâneas",
    },
    smtpRateLimitPerHour: {
      label: "Limite de envio",
      description:
        "E-mails por hora que o servidor aceita deste login. Contas com o mesmo login dividem o limite, e vale o número mais baixo.",
    },
    apiKey: {
      label: "Chave de API",
      description: "Deixe em branco para manter o valor atual",
      placeholder: "Deixe em branco para manter o valor atual",
    },
    apiToken: {
      label: "Token de API",
      description: "Deixe em branco para manter o valor atual",
      placeholder: "Deixe em branco para manter o valor atual",
    },
    apiSecret: {
      label: "Segredo da API",
      description: "Deixe em branco para manter o valor atual",
      placeholder: "Deixe em branco para manter o valor atual",
    },
    fromId: {
      label: "ID do remetente",
      description: "Número de telefone ou ID do remetente",
      placeholder: "+1234567890",
    },
    webhookUrl: {
      label: "URL do webhook",
      description: "URL do webhook que recebe mensagens",
      placeholder: "https://example.com/webhook",
    },
    imapHost: {
      label: "Servidor IMAP",
      description: "Nome do host do servidor IMAP",
      placeholder: "imap.example.com",
    },
    imapPort: {
      label: "Porta IMAP",
      description: "Porta do servidor IMAP",
      placeholder: "993",
    },
    imapSecure: { label: "TLS no IMAP", description: "Use TLS/SSL no IMAP" },
    imapUsername: {
      label: "Usuário IMAP",
      description: "Nome de usuário do IMAP",
      placeholder: "user@example.com",
    },
    imapPassword: {
      label: "Senha IMAP",
      description: "Deixe em branco para manter o valor atual",
      placeholder: "Deixe em branco para manter o valor atual",
    },
    imapAuthMethod: {
      label: "Autenticação IMAP",
      description: "Método de autenticação IMAP",
    },
    imapSyncEnabled: {
      label: "Ativar sincronização",
      description: "Ative a sincronização automática por IMAP",
    },
    imapSyncInterval: {
      label: "Intervalo de sincronização",
      description: "Intervalo entre sincronizações, em segundos",
    },
    imapMaxMessages: {
      label: "Máximo de mensagens",
      description: "Limite de mensagens para sincronizar em cada pasta",
    },
    campaignTypes: {
      label: "Tipos de campanha",
      description: "Tipos de campanha que usam esta conta",
      placeholder: "Selecione os tipos de campanha",
    },
    emailJourneyVariants: {
      label: "Variações da sequência",
      description: "Variações das sequências de e-mail",
      placeholder: "Selecione as variações da sequência",
    },
    emailCampaignStages: {
      label: "Etapas da campanha",
      description: "Etapas da campanha",
      placeholder: "Selecione as etapas",
    },
    countries: {
      label: "Países",
      description: "Países que a campanha deve alcançar",
      placeholder: "Selecione os países",
    },
    languages: {
      label: "Idiomas",
      description: "Idiomas que a campanha deve cobrir",
      placeholder: "Selecione os idiomas",
    },
    isExactMatch: {
      label: "Correspondência exata",
      description: "Exigir correspondência exata de país e idioma",
    },
    weight: {
      label: "Peso",
      description: "Peso para a distribuição de envios entre contas",
    },
    isFailover: {
      label: "Conta de contingência",
      description: "Use esta conta se a principal falhar",
    },
    isSystem: {
      label: "Caixa de e-mail da plataforma",
      description:
        "Caixa de e-mail operacional da plataforma. As credenciais vêm das variáveis de ambiente. A caixa fica fora das campanhas.",
    },
    failoverPriority: {
      label: "Prioridade de contingência",
      description: "Ordem de uso das contas de contingência",
    },
  },
  response: {
    account: {
      id: "ID",
      name: "Nome",
      channel: "Canal",
      provider: "Provedor",
      status: "Status",
      healthStatus: "Integridade",
      isDefault: "Padrão",
      priority: "Prioridade",
      smtpFromEmail: "E-mail do remetente",
      smtpFromName: "Nome do remetente",
      fromId: "ID do remetente",
      smtpHost: "Servidor SMTP",
      smtpPort: "Porta SMTP",
      smtpSecurityType: "Segurança",
      smtpUsername: "Usuário SMTP",
      imapHost: "Servidor IMAP",
      imapPort: "Porta IMAP",
      imapSyncEnabled: "Sincronização IMAP",
      imapLastSyncAt: "Última sincronização IMAP",
      campaignTypes: "Tipos de campanha",
      emailJourneyVariants: "Variações da sequência",
      emailCampaignStages: "Etapas da campanha",
      countries: "Países",
      languages: "Idiomas",
      isExactMatch: "Correspondência exata",
      weight: "Peso",
      isFailover: "Conta de contingência",
      isSystem: "Caixa de e-mail da plataforma",
      failoverPriority: "Prioridade de contingência",
      messagesSentTotal: "Mensagens enviadas",
      lastUsedAt: "Último uso",
      createdAt: "Data de criação",
      updatedAt: "Última atualização",
    },
  },
  errors: {
    validation: {
      title: "Erro de validação",
      description: "Dados de conta inválidos",
    },
    unauthorized: {
      title: "Autenticação necessária",
      description: "Acesso de administrador necessário",
    },
    forbidden: { title: "Acesso negado", description: "Acesso negado" },
    notFound: { title: "Não encontrado", description: "Conta não encontrada" },
    conflict: {
      title: "Nome em uso",
      description: "Já existe uma conta com este nome",
    },
    server: {
      title: "Erro no servidor",
      description: "Falha ao processar a solicitação",
      detail_get: "Não foi possível carregar a conta: {{error}}",
      detail_update: "Não foi possível salvar a conta: {{error}}",
      detail_delete: "Não foi possível excluir a conta: {{error}}",
    },
    networkError: {
      title: "Erro de rede",
      description: "Falha na comunicação pela rede",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações pendentes",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
  },
  success: {
    title: "Sucesso",
    description: "Conta carregada",
  },
};
