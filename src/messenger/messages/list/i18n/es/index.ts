import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Correos",
  tags: {
    emails: "Correos",
  },
  title: "Lista de correos",
  titleShort: "Registro de correos",
  description: "Obtiene una lista paginada de correos con filtros y paginación",
  container: {
    title: "Lista de correos",
    description:
      "Configura los parámetros de búsqueda y consulta los resultados",
  },
  filters: {
    title: "Filtros",
    description: "Filtra y busca correos",
  },
  displayOptions: {
    title: "Opciones de visualización",
  },
  fields: {
    dateRange: {
      title: "Rango de fechas",
    },
    page: {
      label: "Página",
      description: "Número de página para la paginación",
      placeholder: "Número de página",
    },
    limit: {
      label: "Límite",
      description: "Número de elementos por página",
      placeholder: "Límite por página",
    },
    search: {
      label: "Buscar",
      description: "Busca correos por asunto, destinatario o remitente",
      placeholder: "Buscar correos...",
    },
    status: {
      label: "Estado",
      description: "Filtra por estado del correo",
      placeholder: "Elige un estado",
    },
    channel: {
      label: "Canal",
      description: "Filtra por canal del mensaje",
    },
    type: {
      label: "Tipo",
      description: "Filtra por tipo de correo",
      placeholder: "Elige un tipo",
    },
    sortBy: {
      label: "Ordenar por",
      description: "Campo por el que ordenar",
      placeholder: "Elige campo de ordenación",
    },
    sortOrder: {
      label: "Orden",
      description: "Dirección de ordenación",
      placeholder: "Elige el orden",
    },
    dateFrom: {
      label: "Desde",
      description: "Filtra correos a partir de esta fecha",
      placeholder: "Elige fecha de inicio",
    },
    dateTo: {
      label: "Hasta",
      description: "Filtra correos hasta esta fecha",
      placeholder: "Elige fecha de fin",
    },
  },
  response: {
    emails: {
      title: "Correos",
      emptyState: {
        title: "No se encontraron correos",
        description: "Ningún correo coincide con los filtros actuales",
      },
      item: {
        title: "Correo",
        description: "Detalles del correo",
        id: "ID",
        subject: "Asunto",
        recipientEmail: "Correo del destinatario",
        recipientName: "Nombre del destinatario",
        senderEmail: "Correo del remitente",
        senderName: "Nombre del remitente",
        type: "Tipo",
        status: "Estado",
        channel: "Canal",
        templateName: "Nombre de plantilla",
        emailProvider: "Proveedor de correo",
        externalId: "ID externo",
        sentAt: "Enviado el",
        deliveredAt: "Entregado el",
        openedAt: "Abierto el",
        clickedAt: "Clic el",
        retryCount: "Número de reintentos",
        error: "Error",
        userId: "ID de usuario",
        leadId: "ID de lead",
        createdAt: "Creado el",
        updatedAt: "Actualizado el",
        emailCore: {
          title: "Información principal",
        },
        emailParties: {
          title: "Remitente y destinatario",
        },
        emailMetadata: {
          title: "Metadatos",
        },
        emailEngagement: {
          title: "Seguimiento de interacción",
        },
        technicalDetails: {
          title: "Detalles técnicos",
        },
        associatedIds: {
          title: "IDs asociados",
        },
        timestamps: {
          title: "Marcas de tiempo",
        },
      },
    },
    pagination: {
      title: "Paginación",
      description: "Información de paginación",
      page: "Página actual",
      limit: "Elementos por página",
      total: "Total de elementos",
      totalPages: "Total de páginas",
    },
    filters: {
      title: "Filtros aplicados",
      description: "Filtros activos actualmente",
      status: "Filtro de estado",
      type: "Filtro de tipo",
      search: "Búsqueda",
      dateFrom: "Fecha de inicio",
      dateTo: "Fecha de fin",
    },
  },
  errors: {
    validation: {
      title: "Error de validación",
      description: "Los parámetros proporcionados no son válidos",
    },
    unauthorized: {
      title: "No autorizado",
      description: "Debes iniciar sesión para acceder a este recurso",
    },
    forbidden: {
      title: "Prohibido",
      description: "No tienes permiso para acceder a este recurso",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el recurso solicitado",
    },
    server: {
      title: "Error del servidor",
      description: "Ha ocurrido un error interno del servidor",
      detail_list: "No se pudieron cargar los mensajes: {{error}}",
      detail_get: "No se pudo cargar el mensaje: {{error}}",
      detail_create: "No se pudo guardar el mensaje: {{error}}",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ha ocurrido un error inesperado",
    },
    unsaved: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
    conflict: {
      title: "Conflicto",
      description: "La solicitud entra en conflicto con el estado actual",
    },
    network: {
      title: "Error de red",
      description: "Ha ocurrido un error de red",
    },
  },
  success: {
    title: "Listo",
    description: "Correos obtenidos correctamente",
  },
  widget: {
    to: "Para",
    retries: "Reintentos",
    opened: "Abiertos",
    clicked: "Clics",
    stats: "Estadísticas",
    graphs: "Gráficos",
    refresh: "Actualizar",
    searchPlaceholder: "Buscar correos...",
    clearSearch: "Limpiar",
    emptyState: "No se encontraron correos",
    emptyFiltered: "Ningún correo coincide con los filtros",
    page: "Página",
    previousPage: "Página anterior",
    nextPage: "Página siguiente",
    tabs: {
      all: "Todos",
      sent: "Enviados",
      delivered: "Entregados",
      opened: "Abiertos",
      failed: "Fallidos",
      bounced: "Rebotados",
    },
  },
  enums: {
    status: {
      pending: "Pendiente",
      sent: "Enviado",
      delivered: "Entregado",
      opened: "Abierto",
      clicked: "Con clic",
      bounced: "Rebotado",
      failed: "Fallido",
      unsubscribed: "Dado de baja",
    },
    statusFilter: {
      any: "Todos los estados",
    },
    type: {
      transactional: "Transaccional",
      marketing: "Marketing",
      notification: "Notificación",
      system: "Sistema",
      leadCampaign: "Campaña de leads",
      userCommunication: "Comunicación de usuario",
    },
    typeFilter: {
      any: "Todos los tipos",
    },
    channel: {
      email: "Correo electrónico",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    channelFilter: {
      any: "Todos los canales",
    },
    sortField: {
      subject: "Asunto",
      recipientEmail: "Correo del destinatario",
      recipientName: "Nombre del destinatario",
      type: "Tipo",
      status: "Estado",
      sentAt: "Enviado el",
      createdAt: "Creado el",
    },
    sortOrder: {
      asc: "Ascendente",
      desc: "Descendente",
    },
  },
};
