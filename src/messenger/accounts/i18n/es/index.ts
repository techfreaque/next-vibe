import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Cuentas de mensajería",
  tag: "messenger-accounts",
  enums: {
    channel: {
      email: "Correo electrónico",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    channelFilter: {
      any: "Todos los canales",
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
      any: "Todos los proveedores",
    },
    status: {
      active: "Activa",
      inactive: "Inactiva",
      error: "Error",
      testing: "En pruebas",
    },
    statusFilter: {
      any: "Todos los estados",
    },
    healthStatus: {
      healthy: "Saludable",
      degraded: "Degradada",
      unhealthy: "Con fallos",
      unknown: "Desconocido",
    },
    healthStatusFilter: {
      any: "Todos los estados de salud",
    },
    securityType: {
      none: "Ninguna",
      tls: "TLS",
      ssl: "SSL",
      starttls: "STARTTLS",
    },
    imapAuthMethod: {
      plain: "Texto plano",
      oauth2: "OAuth2",
      xoauth2: "XOAUTH2",
    },
    sortField: {
      name: "Nombre",
      channel: "Canal",
      provider: "Proveedor",
      status: "Estado",
      priority: "Prioridad",
      messagesSentTotal: "Mensajes enviados",
      lastUsedAt: "Último uso",
      createdAt: "Fecha de creación",
    },
    sortOrder: {
      asc: "Ascendente",
      desc: "Descendente",
    },
    campaignType: {
      leadCampaign: "Campaña de leads",
      newsletter: "Newsletter",
      signupNurture: "Bienvenida tras registro",
      retention: "Retención",
      winback: "Recuperación",
      transactional: "Transaccional",
      notification: "Notificación",
      system: "Sistema",
    },
    campaignTypeFilter: {
      all: "Todas las campañas",
    },
    loadBalancingStrategy: {
      roundRobin: "Round Robin",
      weighted: "Ponderado",
      priority: "Prioridad",
      leastUsed: "Menos usada",
    },
  },
};
