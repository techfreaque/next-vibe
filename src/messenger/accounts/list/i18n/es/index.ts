import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    messaging: "Mensajería",
  },
  title: "Cuentas de mensajería",
  titleShort: "Cuentas",
  description: "Lista todas las cuentas de mensajería de todos los canales",

  fields: {
    channel: {
      label: "Canal",
      description: "Filtra por canal",
    },
    provider: {
      label: "Proveedor",
      description: "Filtra por proveedor",
    },
    status: {
      label: "Estado",
      description: "Filtra por estado de la cuenta",
    },
    search: {
      label: "Buscar",
      description: "Busca por nombre o descripción",
      placeholder: "Buscar cuentas...",
    },
    page: {
      label: "Página",
      description: "Número de página para la paginación",
    },
    limit: {
      label: "Límite",
      description: "Número de cuentas por página",
    },
    sortBy: {
      label: "Ordenar por",
      description: "Ordena las cuentas por campo",
    },
    sortOrder: {
      label: "Orden",
      description: "Orden de clasificación (ascendente o descendente)",
    },
  },

  response: {
    account: {
      title: "Cuenta",
      description: "Detalles de la cuenta de mensajería",
      id: "ID",
      name: "Nombre",
      channel: "Canal",
      provider: "Proveedor",
      status: "Estado",
      healthStatus: "Salud",
      priority: "Prioridad",
      messagesSentTotal: "Mensajes enviados",
      lastUsedAt: "Último uso",
      createdAt: "Creada",
      isDefault: "Predeterminada",
      smtpFromEmail: "Correo remitente",
      fromId: "ID de remitente",
    },
    pagination: {
      title: "Paginación",
      description: "Información de paginación",
      page: "Página",
      limit: "Por página",
      total: "Total",
      totalPages: "Total de páginas",
    },
  },

  widget: {
    pickerTitle: "Elige un buzón",
    pickerSearch: "Busca un buzón por nombre o dirección",
    pickerEmpty: "No hay buzones que coincidan",
    create: "Añadir cuenta",
    graphs: "Gráficos",
    refresh: "Actualizar",
    emptyState: "No hay cuentas de mensajería configuradas",
    searchPlaceholder: "Buscar cuentas...",
    deleteConfirm: "¿Eliminar esta cuenta?",
    deleteConfirmYes: "Eliminar",
    deleteConfirmNo: "Cancelar",
  },

  errors: {
    validation: {
      title: "Error de validación",
      description: "Parámetros de filtro no válidos",
    },
    unauthorized: {
      title: "No autorizado",
      description: "Se requiere acceso de administrador",
    },
    forbidden: {
      title: "Prohibido",
      description: "Acceso denegado",
    },
    notFound: {
      title: "No encontrado",
      description: "Recurso no encontrado",
    },
    conflict: {
      title: "Conflicto",
      description: "Ha ocurrido un conflicto de datos",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudieron obtener las cuentas",
      detail: "No se pudieron cargar las cuentas: {{error}}",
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
    title: "Cuentas cargadas",
    description: "Cuentas de mensajería cargadas correctamente",
  },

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
      any: "Todos",
    },
    sortField: {
      name: "Nombre",
      channel: "Canal",
      provider: "Proveedor",
      status: "Estado",
      priority: "Prioridad",
      messagesSentTotal: "Mensajes enviados",
      lastUsedAt: "Último uso",
      createdAt: "Creada",
    },
    sortOrder: {
      asc: "Ascendente",
      desc: "Descendente",
    },
  },
};
