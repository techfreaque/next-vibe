import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gestión de campañas",
  tag: "Procesador de rebotes",
  task: {
    description:
      "Analiza la bandeja de entrada IMAP en busca de notificaciones de rebote y actualiza el estado del lead a BOUNCED",
  },
  errors: {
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
  post: {
    title: "Procesador de rebotes",
    titleShort: "Procesar rebotes",
    description: "Procesa notificaciones de correo rebotado desde IMAP",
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
        description: "Error al procesar los rebotes",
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
      dryRun: {
        label: "Simulación",
        description: "Ejecuta sin aplicar cambios",
      },
      batchSize: {
        label: "Tamaño de lote",
        description:
          "Número máximo de correos rebotados a procesar por ejecución",
      },
    },
    response: {
      bouncesFound: "Rebotes detectados",
      leadsUpdated: "Leads actualizados",
      campaignsCancelled: "Campañas canceladas",
    },
    backButton: {
      label: "Volver",
    },
    submitButton: {
      label: "Guardar ajustes",
      loadingText: "Guardando...",
    },
    success: {
      title: "Procesamiento de rebotes completado",
      description: "Notificaciones de rebote procesadas correctamente",
    },
  },
  get: {
    title: "Obtener configuración del procesador de rebotes",
    titleShort: "Configuración de rebotes",
    description:
      "Obtiene la configuración de la tarea en segundo plano del procesador de rebotes",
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
    response: {
      enabled: "Activado",
      dryRun: "Modo simulación",
      batchSize: "Tamaño de lote",
      schedule: "Programación",
      priority: "Prioridad",
      timeout: "Tiempo de espera",
      retries: "Reintentos",
      retryDelay: "Retardo entre reintentos",
    },
    backButton: {
      label: "Volver",
    },
    success: {
      title: "Configuración obtenida",
      description:
        "Configuración del procesador de rebotes obtenida correctamente",
    },
  },
  put: {
    title: "Configuración del procesador de rebotes",
    description:
      "Actualiza la configuración de la tarea en segundo plano del procesador de rebotes",
    enabled: {
      label: "Activado",
      description:
        "Activa o desactiva la tarea en segundo plano del procesador de rebotes",
    },
    dryRun: {
      label: "Modo simulación",
      description: "Busca rebotes sin actualizar el estado de los leads",
    },
    batchSize: {
      label: "Tamaño de lote",
      description:
        "Número máximo de correos rebotados a procesar por ejecución (1–500)",
    },
    schedule: {
      label: "Programación",
      description: "Expresión cron que define cuándo ejecutar el procesador",
    },
    priority: {
      label: "Prioridad",
      description: "Nivel de prioridad de ejecución de la tarea",
    },
    timeout: {
      label: "Tiempo de espera (ms)",
      description: "Tiempo máximo de ejecución en milisegundos",
    },
    retries: {
      label: "Reintentos",
      description: "Número de reintentos en caso de fallo",
    },
    retryDelay: {
      label: "Retardo entre reintentos (ms)",
      description: "Espera entre reintentos en milisegundos",
    },
    success: {
      title: "Configuración guardada",
      description:
        "Configuración del procesador de rebotes guardada correctamente",
    },
  },
  priority: {
    critical: "Crítica",
    high: "Alta",
    medium: "Media",
    low: "Baja",
    background: "Segundo plano",
  },
  widget: {
    title: "Configuración del procesador de rebotes",
    titleSaved: "Configuración guardada",
    saving: "Guardando...",
    save: "Guardar ajustes",
    guidanceTitle: "Configura la tarea del procesador de rebotes",
    guidanceDescription:
      "Activa o desactiva la tarea cron del procesador de rebotes y configura su programación y tamaño de lote.",
    runButton: "Ejecutar ahora",
    running: "Ejecutando...",
    done: "Listo",
    sections: {
      general: "General",
      generalDescription:
        "Controles principales para activar el procesador de rebotes y el modo simulación.",
      schedule: "Programación",
      scheduleDescription:
        "Define la programación cron para procesar los rebotes.",
      processing: "Procesamiento",
      processingDescription:
        "Configura cuántos correos rebotados procesar en cada ejecución.",
      advanced: "Avanzado",
      advancedDescription:
        "Ajustes de ejecución como prioridad, tiempos de espera y reintentos.",
    },
  },
};
