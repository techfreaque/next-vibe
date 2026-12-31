import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    messaging: "Mensageria",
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
    hi: "Hindi",
    pt: "Português",
    id: "Indonésio",
    en: "Inglês",
    de: "Alemão",
    pl: "Polonês",
    fr: "Francês",
  },
  title: "Criar conta de mensageria",
  titleShort: "Nova conta",
  description: "Crie uma nova conta de mensageria",

  enums: {
    campaignType: {
      leadCampaign: "Campanha de leads",
      newsletter: "Newsletter",
      signupNurture: "Nutrição pós-cadastro",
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
      signupNurture: "Nutrição pós-cadastro",
      retention: "Retenção",
      winback: "Reativação",
      newsletterMay2026: "Newsletter de maio de 2026",
      newsletterNov2026: "Newsletter de novembro de 2026",
    },
    emailCampaignStage: {
      notStarted: "Não iniciada",
      initial: "Inicial",
      followup1: "Follow-up 1",
      followup2: "Follow-up 2",
      followup3: "Follow-up 3",
      nurture: "Nutrição",
      reactivation: "Reativação",
    },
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
      telegramBot: "Telegram Bot",
    },
    status: {
      active: "Ativa",
      inactive: "Inativa",
      error: "Erro",
      testing: "Em teste",
    },
    securityType: {
      none: "Nenhuma",
      tls: "TLS",
      ssl: "SSL",
      starttls: "STARTTLS",
    },
    imapAuthMethod: {
      plain: "Plain",
      oauth2: "OAuth2",
      xoauth2: "XOAUTH2",
    },
  },

  sections: {
    identity: "Identidade da conta",
    identitySubtitle: "Nome e configurações básicas desta conta",
    smtp: "Saída SMTP",
    smtpSubtitle: "Configurações do servidor para envio de e-mails",
    api: "Credenciais de API",
    apiSubtitle: "Chave de API e token de acesso do provedor",
    apiSubtitleSms: "Chave de API do provedor e ID do remetente",
    apiSubtitleWhatsapp:
      "Token da API do WhatsApp Business e ID do número de telefone",
    apiSubtitleTelegram:
      "Informe o token do seu bot do Telegram gerado no @BotFather",
    apiTitleSms: "Credenciais do provedor de SMS",
    apiTitleWhatsapp: "Credenciais do WhatsApp Business",
    apiTitleTelegram: "Token do bot",
    imap: "Entrada IMAP",
    imapSubtitle:
      "Configure para receber e sincronizar e-mails recebidos (opcional)",
    routing: "Roteamento de e-mails",
    routingSubtitle:
      "Defina quais campanhas e sequências de e-mail usam esta conta",
    toggleHide: "Ocultar",
    toggleShow: "Mostrar",
  },

  fields: {
    name: {
      label: "Nome da conta",
      description: "Um nome único para esta conta",
      placeholder: "ex.: SMTP principal, Twilio SMS",
    },
    description: {
      label: "Descrição",
      description: "Descrição opcional",
      placeholder: "Descreva a finalidade desta conta",
    },
    channel: {
      label: "Canal",
      description: "Canal de comunicação",
    },
    provider: {
      label: "Provedor",
      description: "Provedor de serviço para este canal",
    },
    status: {
      label: "Status",
      description: "Status da conta",
    },
    priority: {
      label: "Prioridade",
      description: "Número maior = maior prioridade",
    },
    isDefault: {
      label: "Conta padrão",
      description: "Usar como padrão para este canal",
    },
    // SMTP outbound
    smtpHost: {
      label: "Host SMTP",
      description: "Endereço do servidor SMTP",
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
      description: "Usuário de autenticação SMTP",
      placeholder: "usuario@exemplo.com",
    },
    smtpPassword: {
      label: "Senha SMTP",
      description: "Senha de autenticação SMTP",
      placeholder: "••••••••",
    },
    smtpFromEmail: {
      label: "E-mail do remetente",
      description: "Endereço de e-mail usado no envio",
      placeholder: "noreply@example.com",
    },
    smtpFromName: {
      label: "Nome do remetente",
      description: "Nome de exibição mostrado nos clientes de e-mail",
      placeholder: "Unbottled",
    },
    smtpConnectionTimeout: {
      label: "Tempo limite de conexão",
      description: "Tempo limite de conexão em milissegundos",
    },
    smtpMaxConnections: {
      label: "Máximo de conexões",
      description: "Máximo de conexões simultâneas",
    },
    smtpRateLimitPerHour: {
      label: "Limite por hora",
      description:
        "E-mails por hora que o servidor aceita deste login. Contas com o mesmo login dividem o limite, e vale o número mais baixo.",
    },
    // API credentials
    apiKey: {
      label: "Chave de API",
      description: "Chave de API para este provedor",
      placeholder: "re_xxxxxxxxxxxx",
    },
    apiToken: {
      label: "Token de API",
      description: "Token principal de API / Account SID",
      placeholder: "ACxxxxxxxxxxxx",
    },
    apiSecret: {
      label: "Segredo de API",
      description: "Credencial secundária / token de autenticação",
      placeholder: "••••••••",
    },
    fromId: {
      label: "ID do remetente",
      description: "Número de telefone, ID do remetente ou token do bot",
      placeholder: "+1234567890",
    },
    webhookUrl: {
      label: "URL do webhook",
      description: "URL do webhook para mensagens recebidas",
      placeholder: "https://example.com/webhook",
    },
    // IMAP inbound
    imapHost: {
      label: "Host IMAP",
      description: "Endereço do servidor IMAP",
      placeholder: "imap.example.com",
    },
    imapPort: {
      label: "Porta IMAP",
      description: "Porta do servidor IMAP",
      placeholder: "993",
    },
    imapSecure: {
      label: "IMAP TLS",
      description: "Usar TLS/SSL para IMAP",
    },
    imapUsername: {
      label: "Usuário IMAP",
      description: "Usuário de autenticação IMAP",
      placeholder: "usuario@exemplo.com",
    },
    imapPassword: {
      label: "Senha IMAP",
      description: "Senha de autenticação IMAP",
      placeholder: "••••••••",
    },
    imapAuthMethod: {
      label: "Método de autenticação IMAP",
      description: "Método de autenticação IMAP",
    },
    imapSyncEnabled: {
      label: "Ativar sincronização",
      description: "Ativar sincronização automática via IMAP",
    },
    imapSyncInterval: {
      label: "Intervalo de sincronização",
      description: "Intervalo de sincronização em segundos",
    },
    imapMaxMessages: {
      label: "Máximo de mensagens",
      description: "Máximo de mensagens sincronizadas por pasta",
    },
    // Email routing
    campaignTypes: {
      label: "Tipos de campanha",
      description: "Tipos de campanha atendidos por esta conta",
      placeholder: "Selecione os tipos de campanha",
    },
    emailJourneyVariants: {
      label: "Variantes de sequência",
      description: "Variantes de sequência de e-mails",
      placeholder: "Selecione as variantes",
    },
    emailCampaignStages: {
      label: "Etapas da campanha",
      description: "Etapas da campanha",
      placeholder: "Selecione as etapas",
    },
    countries: {
      label: "Países",
      description: "Países de destino",
      placeholder: "Selecione os países",
    },
    languages: {
      label: "Idiomas",
      description: "Idiomas de destino",
      placeholder: "Selecione os idiomas",
    },
    isExactMatch: {
      label: "Correspondência exata",
      description: "Exigir correspondência exata de país e idioma",
    },
    weight: {
      label: "Peso",
      description: "Peso para balanceamento de carga",
    },
    isFailover: {
      label: "Failover",
      description: "Usar como conta de contingência",
    },
    isSystem: {
      label: "Caixa da plataforma",
      description:
        "Caixa operacional da plataforma. As credenciais vêm do ambiente e ficam fora das campanhas.",
    },
    failoverPriority: {
      label: "Prioridade de failover",
      description: "Ordem de prioridade para contingência",
    },
  },

  response: {
    account: {
      title: "Conta criada",
      description: "Detalhes da nova conta de mensageria",
      id: "ID",
      name: "Nome",
      channel: "Canal",
      provider: "Provedor",
      status: "Status",
      smtpFromEmail: "E-mail do remetente",
      fromId: "ID do remetente",
      createdAt: "Criada em",
      updatedAt: "Atualizada em",
    },
  },

  errors: {
    validation: {
      title: "Erro de validação",
      description: "Dados da conta inválidos",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "Acesso de administrador obrigatório",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Acesso negado",
    },
    notFound: {
      title: "Não encontrado",
      description: "Recurso não encontrado",
    },
    conflict: {
      title: "Conflito de nome",
      description: "Já existe uma conta com este nome",
    },
    server: {
      title: "Erro do servidor",
      description: "Falha ao criar conta",
      detail: "Falha ao criar conta: {{error}}",
    },
    networkError: {
      title: "Erro de rede",
      description: "Falha na comunicação de rede",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
  },

  success: {
    title: "Conta criada",
    description: "Conta de mensageria criada com sucesso",
  },
};
