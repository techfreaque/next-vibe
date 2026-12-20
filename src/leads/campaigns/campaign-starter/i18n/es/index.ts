import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gestión de campañas",
  tag: "Iniciador de campañas",
  task: {
    description:
      "Inicia campañas para nuevos leads cambiándolos al estado PENDING",
  },
  errors: {
    server: {
      title: "Error del servidor",
      description:
        "Ha ocurrido un error al procesar la solicitud del iniciador de campañas",
    },
    invalidTransition: "Transición de estado no válida para iniciar la campaña",
    unauthorized: {
      title: "No autorizado",
      description: "Se requiere autenticación",
    },
    forbidden: {
      title: "Prohibido",
      description: "Acceso denegado",
    },
    validation: {
      title: "Error de validación",
      description: "Parámetros de solicitud no válidos",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ha ocurrido un error desconocido",
    },
    network: {
      title: "Error de red",
      description: "Ha ocurrido un error de red",
    },
    notFound: {
      title: "No encontrado",
      description: "Recurso no encontrado",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
    conflict: {
      title: "Conflicto",
      description: "Ha ocurrido un conflicto de datos",
    },
  },
  post: {
    title: "Iniciador de campañas",
    titleShort: "Iniciar campaña",
    description: "Inicia campañas para nuevos leads",
    errors: {
      unauthorized: {
        title: "No autorizado",
        description: "Se requiere autenticación",
      },
      forbidden: { title: "Prohibido", description: "Acceso denegado" },
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      server: {
        title: "Error del servidor",
        description: "Ha ocurrido un error al iniciar las campañas",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ha ocurrido un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Ha ocurrido un error de red",
      },
      notFound: {
        title: "No encontrado",
        description: "Recurso no encontrado",
      },
      conflict: {
        title: "Conflicto",
        description: "Ha ocurrido un conflicto de datos",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    fields: {
      timezone: {
        label: "Zona horaria",
        description: "Zona horaria del navegador para la conversión de horas",
      },
      dryRun: {
        label: "Simulación",
        description: "Ejecuta sin aplicar cambios",
      },
      force: {
        label: "Forzar",
        description: "Omite las restricciones de días y horarios",
      },
    },
    response: {
      leadsProcessed: "Leads procesados",
      leadsStarted: "Leads iniciados",
      leadsSkipped: "Leads omitidos",
      executionTimeMs: "Tiempo de ejecución (ms)",
      errors: "Errores",
      quotaDetails: "Detalles de cuota",
    },
    success: {
      title: "Iniciador de campañas completado",
      description: "El iniciador de campañas se ha ejecutado correctamente",
    },
  },
  get: {
    title: "Obtener configuración del iniciador de campañas",
    titleShort: "Configuración de campañas",
    description: "Obtiene la configuración del iniciador de campañas",
    errors: {
      unauthorized: {
        title: "No autorizado",
        description: "Se requiere autenticación",
      },
      forbidden: { title: "Prohibido", description: "Acceso denegado" },
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      server: {
        title: "Error del servidor",
        description: "Ha ocurrido un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ha ocurrido un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Ha ocurrido un error de red",
      },
      notFound: {
        title: "No encontrado",
        description: "Recurso no encontrado",
      },
      conflict: {
        title: "Conflicto",
        description: "Ha ocurrido un conflicto de datos",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    fields: {
      timezone: {
        label: "Zona horaria",
        description: "Zona horaria del navegador para la conversión de horas",
      },
    },
    response: {
      dryRun: "Modo simulación",
      minAgeHours: "Antigüedad mínima (horas)",
      enabledDays: "Días activos",
      enabledHours: "Horas activas",
      localeConfig: "Configuración por idioma",
      leadsPerWeek: "Leads por semana",
      schedule: "Programación",
      enabled: "Activado",
      priority: "Prioridad",
      timeout: "Tiempo de espera",
      retries: "Reintentos",
      retryDelay: "Retardo entre reintentos",
    },
    success: {
      title: "Configuración obtenida",
      description:
        "Configuración del iniciador de campañas obtenida correctamente",
    },
  },
  put: {
    title: "Configuración del iniciador de campañas",
    description: "Actualiza la configuración del iniciador de campañas",
    dryRun: {
      label: "Modo simulación",
      description: "Activa el modo simulación para pruebas",
    },
    minAgeHours: {
      label: "Antigüedad mínima (horas)",
      description: "Horas mínimas antes de procesar nuevos leads",
    },
    enabledDays: {
      label: "Días activos",
      description: "Días de la semana en que las campañas están activas",
      monday: "Lunes",
      tuesday: "Martes",
      wednesday: "Miércoles",
      thursday: "Jueves",
      friday: "Viernes",
      saturday: "Sábado",
      sunday: "Domingo",
    },
    enabledHours: {
      label: "Horas activas",
      description: "Horas del día en que las campañas están activas",
      start: {
        label: "Hora de inicio",
        description: "Hora del día en que arrancan las campañas (0-23)",
      },
      end: {
        label: "Hora de fin",
        description: "Hora del día en que finalizan las campañas (0-23)",
      },
    },
    localeConfig: {
      label: "Configuración por idioma",
      description:
        "Ajustes por idioma: leads por semana, días activos y horas activas",
    },
    leadsPerWeek: {
      label: "Leads por semana",
      description: "Número máximo de leads a procesar por semana",
    },
    schedule: {
      label: "Programación",
      description: "Programación de ejecución de campañas",
    },
    enabled: {
      label: "Activado",
      description: "Activa o desactiva el iniciador de campañas",
    },
    priority: {
      label: "Prioridad",
      description: "Nivel de prioridad de ejecución de campañas",
    },
    timeout: {
      label: "Tiempo de espera",
      description: "Tiempo máximo en milisegundos",
    },
    retries: {
      label: "Reintentos",
      description: "Número de reintentos",
    },
    retryDelay: {
      label: "Retardo entre reintentos",
      description: "Espera entre reintentos en milisegundos",
    },
    success: {
      title: "Configuración guardada",
      description:
        "Configuración del iniciador de campañas guardada correctamente",
    },
  },
  priority: {
    critical: "Crítica",
    high: "Alta",
    medium: "Media",
    low: "Baja",
    background: "Segundo plano",
    filter: {
      all: "Todas las prioridades",
      highAndAbove: "Alta o superior",
      mediumAndAbove: "Media o superior",
    },
  },
  widget: {
    on: "Activo",
    off: "Inactivo",
    title: "Iniciador de campañas",
    titleSaved: "Configuración guardada",
    description:
      "Inicia campañas para nuevos leads que ya están listos para recibir contacto.",
    saving: "Guardando...",
    save: "Guardar ajustes",
    addLocale: "+ Añadir idioma",
    guidanceTitle: "Configura el iniciador de campañas",
    guidanceDescription:
      "Define la programación, los días y horas activos, los objetivos de leads por semana y los ajustes de la tarea cron.",
    runButton: "Iniciar campañas",
    running: "Ejecutando...",
    done: "Listo",
    perRunBudget:
      "~{{perRunBudget}} leads/ejecución · {{totalRunsPerWeek}} ejecuciones/semana",
    perRunBudgetFractional:
      "{{exactBudget}}/ejecución · {{totalRunsPerWeek}} ejecuciones/semana (fraccional: se acumula entre ejecuciones)",
    perRunBudgetZeroHint:
      "aumenta los leads/semana o reduce la frecuencia de ejecución",
    sections: {
      general: "General",
      generalDescription:
        "Controles principales para activar el iniciador de campañas y el modo simulación.",
      schedule: "Programación",
      scheduleDescription:
        "¿Cuándo deben ejecutarse las campañas? Configura el cron, los días activos y el horario.",
      hoursTimezoneNote:
        "Horas en la zona horaria de tu navegador ({{offset}}). Se guardan en UTC en el servidor.",
      quotas: "Cuotas",
      quotasDescription:
        "Cuántos leads procesar por semana, desglosados por idioma.",
      advanced: "Avanzado",
      advancedDescription:
        "Ajustes de ejecución como prioridad, tiempos de espera y reintentos.",
    },
    days: {
      mon: "Lun",
      tue: "Mar",
      wed: "Mié",
      thu: "Jue",
      fri: "Vie",
      sat: "Sáb",
      sun: "Dom",
    },
  },
};
