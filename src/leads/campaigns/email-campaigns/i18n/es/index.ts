import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gestión de campañas",
  tag: "Campañas de correo",
  task: {
    description:
      "Envía campañas de correo automatizadas a los leads según su fase y programación",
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
    title: "Campañas de correo",
    titleShort: "Enviar campañas",
    description: "Procesa campañas de correo para leads",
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
      batchSize: {
        label: "Tamaño de lote",
        description: "Número de leads a procesar por lote",
      },
      maxEmailsPerRun: {
        label: "Máximo de correos por ejecución",
        description: "Número máximo de correos a enviar por ejecución",
      },
      dryRun: {
        label: "Simulación",
        description: "Ejecuta sin enviar correos",
      },
    },
    response: {
      emailsScheduled: "Correos programados",
      emailsSent: "Correos enviados",
      emailsFailed: "Correos fallidos",
      leadsProcessed: "Leads procesados",
    },
    success: {
      title: "Listo",
      description: "Operación completada correctamente",
    },
  },
  get: {
    title: "Obtener configuración de campañas de correo",
    titleShort: "Configuración de campañas",
    description:
      "Obtiene la configuración de la tarea en segundo plano de campañas de correo",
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
      maxEmailsPerRun: "Máximo de correos por ejecución",
      schedule: "Programación",
      priority: "Prioridad",
      timeout: "Tiempo de espera",
      retries: "Reintentos",
      retryDelay: "Retardo entre reintentos",
    },
    success: {
      title: "Configuración obtenida",
      description: "Configuración de campañas de correo obtenida correctamente",
    },
  },
  put: {
    title: "Configuración de campañas de correo",
    description:
      "Actualiza la configuración de la tarea en segundo plano de campañas de correo",
    enabled: {
      label: "Activado",
      description:
        "Activa o desactiva la tarea en segundo plano de campañas de correo",
    },
    dryRun: {
      label: "Modo simulación",
      description: "Procesa correos sin llegar a enviarlos",
    },
    batchSize: {
      label: "Tamaño de lote",
      description: "Número de leads a procesar por lote (1–100)",
    },
    maxEmailsPerRun: {
      label: "Máximo de correos por ejecución",
      description:
        "Número máximo de correos a enviar por ejecución en segundo plano (1–1000)",
    },
    schedule: {
      label: "Programación",
      description:
        "Expresión cron que define cuándo ejecutar las campañas de correo",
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
      description: "Configuración de campañas de correo guardada correctamente",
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
    title: "Configuración de campañas de correo",
    titleSaved: "Configuración guardada",
    saving: "Guardando...",
    save: "Guardar ajustes",
    guidanceTitle: "Configura la tarea de campañas de correo",
    guidanceDescription:
      "Activa o desactiva la tarea cron de campañas de correo y configura su programación, tamaño de lote y ajustes de ejecución.",
    runButton: "Ejecutar ahora",
    running: "Ejecutando...",
    done: "Listo",
    sections: {
      general: "General",
      generalDescription:
        "Controles principales para activar la tarea de campañas de correo y el modo simulación.",
      schedule: "Programación",
      scheduleDescription:
        "Define la programación cron para el envío de correos.",
      processing: "Procesamiento",
      processingDescription:
        "Configura cuántos leads y correos procesar en cada ejecución.",
      advanced: "Avanzado",
      advancedDescription:
        "Ajustes de ejecución como prioridad, tiempos de espera y reintentos.",
    },
  },
};
