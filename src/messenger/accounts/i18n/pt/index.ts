import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Contas de envio de mensagens",
  tag: "messenger-accounts",
  enums: {
    channel: {
      email: "E-mail",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    channelFilter: {
      any: "Todos os canais",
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
    providerFilter: {
      any: "Todos os provedores",
    },
    status: {
      active: "Ativa",
      inactive: "Inativa",
      error: "Erro",
      testing: "Em teste",
    },
    statusFilter: {
      any: "Todos os status",
    },
    healthStatus: {
      healthy: "Operacional",
      degraded: "Operação degradada",
      unhealthy: "Com falha",
      unknown: "Desconhecido",
    },
    healthStatusFilter: {
      any: "Todas as condições operacionais",
    },
    securityType: {
      none: "Nenhum",
      tls: "TLS",
      ssl: "SSL",
      starttls: "STARTTLS",
    },
    imapAuthMethod: {
      plain: "Plain",
      oauth2: "OAuth2",
      xoauth2: "XOAUTH2",
    },
    sortField: {
      name: "Nome",
      channel: "Canal",
      provider: "Provedor",
      status: "Status",
      priority: "Prioridade",
      messagesSentTotal: "Mensagens enviadas",
      lastUsedAt: "Último uso",
      createdAt: "Data de criação",
    },
    sortOrder: {
      asc: "Crescente",
      desc: "Decrescente",
    },
    campaignType: {
      leadCampaign: "Campanha de leads",
      newsletter: "Newsletter",
      signupNurture: "Campanha de boas-vindas",
      retention: "Retenção",
      winback: "Reativação",
      transactional: "Transacional",
      notification: "Notificação",
      system: "Sistema",
    },
    campaignTypeFilter: {
      all: "Todas as campanhas",
    },
    loadBalancingStrategy: {
      roundRobin: "Alternância entre contas",
      weighted: "Distribuição por peso",
      priority: "Prioridade",
      leastUsed: "Menos usadas primeiro",
    },
  },
};
