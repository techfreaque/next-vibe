import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cola de campañas",
  description: "Leads activos actualmente en campañas de correo",
  enums: {
    delivery: {
      stuck: "Envíos bloqueados",
      dueNow: "Pendientes ahora",
      overdue: "Retrasados >24 h",
      scheduled: "Programados",
      failed: "Fallidos",
      sent: "Enviados",
      opened: "Enviados y abiertos",
      clicked: "Enviados con clic",
      unsubscribed: "Dados de baja",
      bounced: "Rebotados",
    },
    emailJourneyVariantFilter: {
      all: "Todos",
      uncensoredConvert: "Converso sin censura",
      sideHustle: "Ingreso extra",
      quietRecommendation: "Recomendación discreta",
      signupNurture: "Bienvenida tras registro",
      retention: "Retención",
      winback: "Recuperación",
      newsletterMay2026: "Newsletter mayo 2026",
      newsletterNov2026: "Newsletter noviembre 2026",
    },
    emailCampaignStageFilter: {
      all: "Todas",
    },
    emailCampaignStage: {
      notStarted: "No iniciada",
      initial: "Contacto inicial",
      followup1: "Seguimiento 1",
      followup2: "Seguimiento 2",
      followup3: "Seguimiento 3",
      nurture: "Fidelización",
      reactivation: "Reactivación",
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
      all: "Todos",
    },
  },
  get: {
    title: "Cola de campañas",
    titleShort: "Cola de campañas",
    description:
      "Muestra la lista paginada de leads activos en campañas de correo",
    fields: {
      delivery: {
        label: "Estado del correo",
        description:
          "Leads con un correo en este estado. Enviados, abiertos, con clic, dados de baja, rebotados y fallidos usan la ventana de fechas",
        placeholder: "Cualquier estado",
      },
      journeyVariant: {
        label: "Variante de recorrido",
        description: "Solo correos de este recorrido",
        placeholder: "Cualquier recorrido",
      },
      stage: {
        label: "Fase",
        description: "Solo correos de esta fase de campaña",
        placeholder: "Cualquier fase",
      },
      locale: {
        label: "Idioma/región",
        description: "Idioma renderizado (es-ES) o código de idioma (es)",
        placeholder: "Cualquier idioma",
      },
      eventFrom: {
        label: "Desde",
        description: "Primer día de la ventana de eventos de correo",
      },
      eventTo: {
        label: "Hasta",
        description: "Último día de la ventana de eventos de correo",
      },
      page: {
        label: "Página",
        description: "Número de página",
      },
      pageSize: {
        label: "Tamaño de página",
        description: "Número de registros por página",
      },
      campaignType: {
        label: "Tipo de campaña",
        description: "Filtra por tipo de campaña",
      },
    },
    response: {
      matchedAt: "Coincidencia más reciente",
      matchedSubject: "Asunto del correo coincidente",
      daysOverdue: "Días de retraso",
      nextSubject: "Asunto programado",
      leadId: "ID del lead",
      leadEmail: "Correo",
      businessName: "Empresa",
      campaignType: "Tipo de campaña",
      journeyVariant: "Variante de recorrido",
      currentStage: "Fase actual",
      nextScheduledAt: "Próximo correo",
      emailsSent: "Enviados",
      emailsOpened: "Abiertos",
      emailsClicked: "Clics",
      startedAt: "Iniciada el",
      total: "Total",
      page: "Página",
      pageSize: "Tamaño de página",
      items: "Elementos en cola",
    },
    errors: {
      unauthorized: {
        title: "No autorizado",
        description: "Debes iniciar sesión para ver la cola de campañas",
      },
      forbidden: {
        title: "Prohibido",
        description: "No tienes permiso para ver la cola de campañas",
      },
      server: {
        title: "Error del servidor",
        description: "Ha ocurrido un error al cargar la cola de campañas",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ha ocurrido un error desconocido",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de entrada no válidos",
      },
    },
    success: {
      title: "Cola obtenida",
      description: "Cola de campañas cargada correctamente",
    },
  },
  widget: {
    matchedEvents:
      "Una fila por lead. Cada fila muestra el evento coincidente más reciente.",
    overdueDays: "Retrasado {{days}} días, nunca enviado",
    titleWithCount: "Cola de campañas ({{count}})",
    eventWindow: "Eventos de correo del {{from}} al {{to}}",
    title: "Cola de campañas",
    refresh: "Actualizar",
    noData: "No hay entradas en la cola de campañas",
    emptyDescription:
      "Aquí aparecerán los correos en cola y los leads en campañas activas.",
    back: "Volver",
    loading: "Cargando cola de campañas",
    selectedLead: "Lead seleccionado",
    clearFilters: "Limpiar filtros",
    leadEmpty: "No hay entradas en cola para este lead",
    firstPage: "Ir a la primera página",
    scheduledFor: "Programado para el {{date}}",
    noScheduledEmail: "Sin correo programado",
    deliveryStats:
      "{{sent}} enviados · {{opened}} abiertos · {{clicked}} clics",
    startedOn: "Iniciado el {{date}}",
    openLead: "Abrir lead",
    openLeadNamed: "Abrir lead {{recipient}}",
    previous: "Anterior",
    next: "Siguiente",
    pagination: "Página {{page}} de {{totalPages}} · {{total}} leads",
  },
};
