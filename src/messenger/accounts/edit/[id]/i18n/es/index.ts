import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    messaging: "Mensajería",
  },
  countries: {
    ...regionalCountryNames("es"),
    global: "Global",
    de: "Alemania",
    pl: "Polonia",
    fr: "Francia",
    us: "Estados Unidos",
  },
  languages: {
    it: "Italiano",
    es: "Español",
    sk: "Eslovaco",
    hi: "Hindi",
    pt: "Portugués",
    id: "Indonesio",
    en: "Inglés",
    de: "Alemán",
    pl: "Polaco",
    fr: "Francés",
  },
  get: {
    title: "Ver cuenta de mensajería",
    titleShort: "Ver cuenta",
    description: "Obtiene los detalles de la cuenta de mensajería",
  },
  enums: {
    channel: {
      email: "Correo electrónico",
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
      active: "Activa",
      inactive: "Inactiva",
      error: "Error",
      testing: "En pruebas",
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
    emailJourneyVariant: {
      uncensoredConvert: "Converso sin censura",
      sideHustle: "Ingreso extra",
      quietRecommendation: "Recomendación discreta",
      signupNurture: "Bienvenida tras registro",
      retention: "Retención",
      winback: "Recuperación",
      newsletterMay2026: "Newsletter mayo 2026",
      newsletterNov2026: "Newsletter noviembre 2026",
    },
    emailCampaignStage: {
      notStarted: "No iniciada",
      initial: "Inicial",
      followup1: "Seguimiento 1",
      followup2: "Seguimiento 2",
      followup3: "Seguimiento 3",
      nurture: "Fidelización",
      reactivation: "Reactivación",
    },
  },

  sections: {
    identity: "Identidad de la cuenta",
    identitySubtitle: "Nombre y ajustes básicos de esta cuenta",
    smtp: "SMTP saliente",
    smtpSubtitle: "Ajustes del servidor para enviar correos",
    api: "Credenciales de API",
    apiSubtitle: "Clave API y token de acceso del proveedor",
    apiSubtitleSms: "Clave API e ID de remitente del proveedor",
    apiSubtitleWhatsapp:
      "Token de API de WhatsApp Business e ID del número de teléfono",
    apiSubtitleTelegram:
      "Introduce el token de tu bot de Telegram desde @BotFather",
    apiTitleSms: "Credenciales del proveedor SMS",
    apiTitleWhatsapp: "Credenciales de WhatsApp Business",
    apiTitleTelegram: "Token del bot",
    imap: "IMAP entrante",
    imapSubtitle:
      "Configúralo para recibir y sincronizar correos entrantes (opcional)",
    routing: "Enrutamiento de correo",
    routingSubtitle: "Controla qué campañas y recorridos usan esta cuenta",
    toggleHide: "Ocultar",
    toggleShow: "Mostrar",
  },

  delete: {
    title: "Eliminar cuenta",
    titleShort: "Eliminar cuenta",
    description: "Elimina permanentemente esta cuenta de mensajería",
    container: {
      title: "Eliminar cuenta",
      description:
        "¿Seguro que quieres eliminar permanentemente esta cuenta de mensajería? Esta acción no se puede deshacer.",
    },
    backButton: {
      label: "Cancelar",
    },
    deleteButton: {
      label: "Eliminar cuenta",
    },
    success: {
      title: "Cuenta eliminada",
      description: "La cuenta de mensajería se ha eliminado permanentemente",
    },
  },
  put: {
    title: "Editar cuenta de mensajería",
    titleShort: "Editar cuenta",
    description: "Actualiza los ajustes de la cuenta de mensajería",
    success: {
      title: "Cuenta actualizada",
      description: "Cuenta de mensajería actualizada correctamente",
    },
  },
  fields: {
    id: { label: "ID", description: "ID de la cuenta" },
    name: {
      label: "Nombre de la cuenta",
      description: "Un nombre único para esta cuenta",
      placeholder: "p. ej. SMTP principal",
    },
    description: {
      label: "Descripción",
      description: "Descripción opcional",
      placeholder: "Describe el propósito de esta cuenta",
    },
    channel: { label: "Canal", description: "Canal de comunicación" },
    provider: { label: "Proveedor", description: "Proveedor de servicio" },
    status: { label: "Estado", description: "Estado de la cuenta" },
    priority: {
      label: "Prioridad",
      description: "Número más alto = mayor prioridad",
    },
    isDefault: {
      label: "Cuenta predeterminada",
      description: "Usar por defecto para este canal",
    },
    smtpHost: {
      label: "Host SMTP",
      description: "Nombre del servidor SMTP",
      placeholder: "smtp.example.com",
    },
    smtpPort: {
      label: "Puerto SMTP",
      description: "Puerto del servidor SMTP",
      placeholder: "587",
    },
    smtpSecurityType: {
      label: "Seguridad",
      description: "Tipo de seguridad de la conexión",
    },
    smtpUsername: {
      label: "Usuario SMTP",
      description: "Usuario SMTP",
      placeholder: "user@example.com",
    },
    smtpPassword: {
      label: "Contraseña SMTP",
      description: "Déjalo vacío para mantener la actual",
      placeholder: "Nueva contraseña o déjalo vacío",
    },
    smtpFromEmail: {
      label: "Correo remitente",
      description: "Dirección de correo del remitente",
      placeholder: "noreply@example.com",
    },
    smtpFromName: {
      label: "Nombre remitente",
      description: "Nombre visible del remitente en los clientes de correo",
      placeholder: "Unbottled",
    },
    smtpConnectionTimeout: {
      label: "Tiempo de espera de conexión",
      description: "Tiempo de espera en milisegundos",
    },
    smtpMaxConnections: {
      label: "Conexiones máximas",
      description: "Número máximo de conexiones simultáneas",
    },
    smtpRateLimitPerHour: {
      label: "Límite por hora",
      description:
        "Correos por hora que el servidor acepta de este usuario. Las cuentas con el mismo usuario comparten el límite y cuenta el número más bajo.",
    },
    apiKey: {
      label: "Clave API",
      description: "Déjalo vacío para mantener la actual",
      placeholder: "Déjalo vacío para mantener la actual",
    },
    apiToken: {
      label: "Token API",
      description: "Déjalo vacío para mantener el actual",
      placeholder: "Déjalo vacío para mantener el actual",
    },
    apiSecret: {
      label: "Secreto API",
      description: "Déjalo vacío para mantener el actual",
      placeholder: "Déjalo vacío para mantener el actual",
    },
    fromId: {
      label: "ID de remitente",
      description: "Número de teléfono o ID de remitente",
      placeholder: "+1234567890",
    },
    webhookUrl: {
      label: "URL de webhook",
      description: "URL del webhook para mensajes entrantes",
      placeholder: "https://example.com/webhook",
    },
    imapHost: {
      label: "Host IMAP",
      description: "Nombre del servidor IMAP",
      placeholder: "imap.example.com",
    },
    imapPort: {
      label: "Puerto IMAP",
      description: "Puerto del servidor IMAP",
      placeholder: "993",
    },
    imapSecure: { label: "IMAP TLS", description: "Usar TLS/SSL para IMAP" },
    imapUsername: {
      label: "Usuario IMAP",
      description: "Usuario IMAP",
      placeholder: "user@example.com",
    },
    imapPassword: {
      label: "Contraseña IMAP",
      description: "Déjalo vacío para mantener la actual",
      placeholder: "Déjalo vacío para mantener la actual",
    },
    imapAuthMethod: {
      label: "Método de autenticación IMAP",
      description: "Método de autenticación IMAP",
    },
    imapSyncEnabled: {
      label: "Activar sincronización",
      description: "Activa la sincronización automática de IMAP",
    },
    imapSyncInterval: {
      label: "Intervalo de sincronización",
      description: "Intervalo de sincronización en segundos",
    },
    imapMaxMessages: {
      label: "Máximo de mensajes",
      description: "Máximo de mensajes a sincronizar por carpeta",
    },
    campaignTypes: {
      label: "Tipos de campaña",
      description: "Tipos de campaña que gestiona esta cuenta",
      placeholder: "Elige tipos de campaña",
    },
    emailJourneyVariants: {
      label: "Variantes de recorrido",
      description: "Variantes de recorridos de correo",
      placeholder: "Elige variantes de recorrido",
    },
    emailCampaignStages: {
      label: "Fases de campaña",
      description: "Fases de campaña",
      placeholder: "Elige fases",
    },
    countries: {
      label: "Países",
      description: "Países de destino",
      placeholder: "Elige países",
    },
    languages: {
      label: "Idiomas",
      description: "Idiomas de destino",
      placeholder: "Elige idiomas",
    },
    isExactMatch: {
      label: "Coincidencia exacta",
      description: "Exige coincidencia exacta de país e idioma",
    },
    weight: { label: "Peso", description: "Peso para el balanceo de carga" },
    isFailover: {
      label: "Respaldo",
      description: "Usar como cuenta de respaldo",
    },
    isSystem: {
      label: "Buzón de la plataforma",
      description:
        "Buzón operativo de la plataforma. Las credenciales vienen de las variables de entorno; excluido de campañas.",
    },
    failoverPriority: {
      label: "Prioridad de respaldo",
      description: "Orden de prioridad de respaldo",
    },
  },
  response: {
    account: {
      id: "ID",
      name: "Nombre",
      channel: "Canal",
      provider: "Proveedor",
      status: "Estado",
      healthStatus: "Salud",
      isDefault: "Predeterminada",
      priority: "Prioridad",
      smtpFromEmail: "Correo remitente",
      smtpFromName: "Nombre remitente",
      fromId: "ID de remitente",
      smtpHost: "Host SMTP",
      smtpPort: "Puerto SMTP",
      smtpSecurityType: "Seguridad",
      smtpUsername: "Usuario SMTP",
      imapHost: "Host IMAP",
      imapPort: "Puerto IMAP",
      imapSyncEnabled: "Sincronización IMAP",
      imapLastSyncAt: "Última sincronización IMAP",
      campaignTypes: "Tipos de campaña",
      emailJourneyVariants: "Variantes de recorrido",
      emailCampaignStages: "Fases de campaña",
      countries: "Países",
      languages: "Idiomas",
      isExactMatch: "Coincidencia exacta",
      weight: "Peso",
      isFailover: "Respaldo",
      isSystem: "Buzón de la plataforma",
      failoverPriority: "Prioridad de respaldo",
      messagesSentTotal: "Mensajes enviados",
      lastUsedAt: "Último uso",
      createdAt: "Creada",
      updatedAt: "Actualizada",
    },
  },
  errors: {
    validation: {
      title: "Error de validación",
      description: "Datos de la cuenta no válidos",
    },
    unauthorized: {
      title: "No autorizado",
      description: "Se requiere acceso de administrador",
    },
    forbidden: { title: "Prohibido", description: "Acceso denegado" },
    notFound: { title: "No encontrado", description: "Cuenta no encontrada" },
    conflict: {
      title: "Conflicto de nombre",
      description: "Ya existe una cuenta con este nombre",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo procesar la solicitud",
      detail_get: "No se pudo cargar la cuenta: {{error}}",
      detail_update: "No se pudo guardar la cuenta: {{error}}",
      detail_delete: "No se pudo eliminar la cuenta: {{error}}",
    },
    networkError: {
      title: "Error de red",
      description: "Error de comunicación de red",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ha ocurrido un error inesperado",
    },
  },
  success: {
    title: "Listo",
    description: "Cuenta cargada correctamente",
  },
};
