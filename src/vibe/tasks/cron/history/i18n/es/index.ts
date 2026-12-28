import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gestión de tareas",

  errors: {
    cronTaskNotFound: "Cron task not found",
    repositoryInternalError: "Se produjo un error interno",
    fetchCronTaskHistoryDetail:
      "No podía cargar historia para la tarea {{taskId}} (limit {{limit}}): {{error}}",
    fetchCronTaskHistoryAllDetail:
      "No podía cargar el historial de tareas (limit {{limit}}): {{error}}",
  },

  enums: {
    taskScope: {
      enabled: "Solo tareas activas",
      all: "Todas las tareas, incluidas las ocultas y desactivadas",
    },
  },

  get: {
    tags: {
      tasks: "Tareas",
      monitoring: "Monitoreo",
    },
    title: "Historial de ejecuciones",
    titleShort: "Historial",
    description: "Ver registros de ejecución históricos para tareas de cron",
    fields: {
      taskScope: {
        label: "Alcance de las tareas",
        description: "Usa el mismo alcance que el informe de estado.",
      },
      taskId: {
        label: "ID de la tarea",
        description: "Filtro por tarea específica ID",
        placeholder: "Ingrese la tarea ID",
      },
      taskName: {
        label: "Nombre de la tarea",
        description: "Filtro por nombre de tarea (concordancia parcial)",
        placeholder: "Ingrese el nombre de tarea",
      },
      status: {
        label: "Estado de ejecución",
        description: "Filtro por estado de ejecución",
        placeholder: "Seleccione los estados",
        options: {
          PENDING: "Pendiente",
          SCHEDULED: "Programada",
          RUNNING: "En curso",
          COMPLETED: "Completada",
          FAILED: "Fallida",
          ERROR: "Error",
          TIMEOUT: "Tiempo agotado",
          SKIPPED: "Omitida",
          CANCELLED: "Cancelada",
          STOPPED: "Detenida",
          BLOCKED: "Bloqueada",
        },
      },
      priority: {
        label: "Prioridad de la tarea",
        description: "Filtro por nivel de prioridad de tarea",
        placeholder: "Seleccionar prioridades",
        options: {
          LOW: "Baja",
          MEDIUM: "Media",
          HIGH: "Alta",
          CRITICAL: "Crítica",
        },
      },
      startDate: {
        label: "Fecha de inicio",
        description: "Ejecuciones de filtro después de esta fecha",
      },
      endDate: {
        label: "Fecha final",
        description: "Ejecuciones de filtro antes de esta fecha",
      },
      limit: {
        label: "Límite de resultados",
        description: "Número máximo de resultados a la vuelta",
        placeholder: "50",
      },
      offset: {
        label: "Resultados Offset",
        description: "Número de resultados para saltar para paginación",
        placeholder: "0",
      },
    },
    response: {
      title: "Respuesta a la historia de la tarea",
      description: "Datos históricos de ejecución para tareas de cron",
      executions: {
        title: "Documentos de ejecución",
      },
      totalCount: {
        title: "Total Conde",
      },
      hasMore: {
        title: "Tiene más resultados",
      },
      statusCounts: {
        title: "Cuentas de Estado",
      },
      summary: {
        title: "Resumen de ejecución",
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud inválidos proporcionados",
      },
      internal: {
        title: "Error de servidor interno",
        description: "Fallado para recuperar la historia de la tarea",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Usted no tiene permiso para ver el historial de tareas",
      },
      notFound: {
        title: "No encontrado",
        description: "Registro de tareas o ejecución no encontrado",
      },
      network: {
        title: "Error de red",
        description:
          "Se produjo error de red mientras que el historial de tareas de búsqueda",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "El acceso a la historia de la tarea está prohibido",
      },
      server: {
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      unsavedChanges: {
        titleChanges: "Cambios sin guardar",
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Hay un conflicto entre los datos",
      },
    },
    success: {
      title: "Historia Conseguida",
      description: "Historia de ejecución de tareas recuperada con éxito",
    },
    log: {
      fetchSuccess: "Registros de ejecución de {{count}} con éxito",
      fetchError: "Fallado en la historia de ejecución de tareas",
    },
    request: {
      title: "Solicitar parámetros",
      description: "Historial de ejecución de tareas filtrantes",
    },
    unknownTask: "Tareas desconocidas",
  },
  widget: {
    nothingNew: "Nada nuevo, no se ha cobrado nada",
    standby: "Ejecutada por el servidor de reserva",
    runDetails: "Detalles de la ejecución",
    runId: "ID de la ejecución",
    emptyFiltered:
      "Ninguna ejecución coincide con esta vista. Cambia la tarea, el estado, la prioridad o las fechas.",
    emptyUnfiltered: "Las ejecuciones de tareas aparecen aquí cuando empiezan.",
    title: "Historial de ejecuciones",
    loading: "Cargando historial...",
    header: {
      tasks: "Tareas",
      stats: "Estadísticas",
      pulse: "Pulse",
      refresh: "Actualizar",
    },
    summary: {
      total: "Ejecuciones coincidentes",
      successful: "Correctas",
      failed: "Fallidas",
      successRate: "Tasa de éxito",
      avgDuration: "Duración media",
    },
    search: {
      placeholder: "Buscar tareas...",
    },
    filter: {
      clearTaskScope: "Quitar alcance",
      clear: "Quitar filtros",
      allTasks: "Todas las tareas",
      allPriorities: "Todas las prioridades",
      taskHistory: "Historial de esta tarea",
      all: "Todos",
      running: "En curso",
      completed: "Completadas",
      failed: "Fallidas",
      timeout: "Tiempo agotado",
      cancelled: "Cancelada",
    },
    col: {
      taskName: "Nombre de la tarea",
      status: "Estado",
      duration: "Duración",
      started: "Inicio",
      completed: "Fin",
      environment: "Entorno",
      error: "Error",
    },
    empty: "Todavía no hay ejecuciones",
    result: "Resultado",
    error: {
      collapse: "Ocultar error",
      label: "Error",
    },
    pagination: {
      info: "Página {{page}} de {{totalPages}} (Total {{total}})",
      prev: "Anterior",
      next: "Siguiente",
    },
  },
};
