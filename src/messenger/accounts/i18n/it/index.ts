import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Account di messaggistica",
  tag: "messenger-accounts",
  enums: {
    channel: {
      email: "Email",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    channelFilter: {
      any: "Tutti i canali",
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
    providerFilter: {
      any: "Tutti i provider",
    },
    status: {
      active: "Attivo",
      inactive: "Inattivo",
      error: "Errore",
      testing: "In test",
    },
    statusFilter: {
      any: "Tutti gli stati",
    },
    healthStatus: {
      healthy: "Integro",
      degraded: "Degradato",
      unhealthy: "Non integro",
      unknown: "Sconosciuto",
    },
    healthStatusFilter: {
      any: "Tutti gli stati di salute",
    },
    securityType: {
      none: "Nessuna",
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
      channel: "Canale",
      provider: "Provider",
      status: "Stato",
      priority: "Priorità",
      messagesSentTotal: "Messaggi inviati",
      lastUsedAt: "Ultimo utilizzo",
      createdAt: "Data di creazione",
    },
    sortOrder: {
      asc: "Crescente",
      desc: "Decrescente",
    },
    campaignType: {
      leadCampaign: "Campagna lead",
      newsletter: "Newsletter",
      signupNurture: "Onboarding nuovi iscritti",
      retention: "Fidelizzazione",
      winback: "Recupero utenti",
      transactional: "Transazionale",
      notification: "Notifica",
      system: "Sistema",
    },
    campaignTypeFilter: {
      all: "Tutte le campagne",
    },
    loadBalancingStrategy: {
      roundRobin: "Round Robin",
      weighted: "Ponderato",
      priority: "Priorità",
      leastUsed: "Meno usato",
    },
  },
};
