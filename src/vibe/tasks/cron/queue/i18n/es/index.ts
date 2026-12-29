import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  priority: {
    critical: "Crítica",
    high: "Alto",
    medium: "Media",
    low: "Baja",
    background: "Antecedentes",
  },
  taskCategory: {
    development: "Desarrollo",
    build: "Compilación",
    watch: "Mira.",
    generator: "Generador",
    test: "Test",
    maintenance: "Mantenimiento",
    database: "Base de datos",
    system: "Sistema",
    monitoring: "Monitoreo",
    leadManagement: "Gestión de contactos",
  },
  hiddenFilter: {
    visible: "Visible",
    hidden: "Oculto",
    all: "Todos",
  },
  category: "API Endpoint",
  tags: {
    tasks: "Tareas",
    cron: "Cron",
    scheduling: "Programación",
    queue: "Cola",
  },
  errors: {
    fetchQueue: "Failed to fetch task queue",
  },
  get: {
    title: "Task Queue",
    titleShort: "Task Queue",
    description:
      "Ver la próxima cola de ejecución de tareas ordenados por hora siguiente",
    fields: {
      priority: {
        label: "Prioridad",
        description: "Filtro por prioridad de tarea",
        placeholder: "Seleccione prioridad...",
      },
      category: {
        label: "Categoría",
        description: "Filtro por categoría de tarea",
        placeholder: "Seleccione la categoría...",
      },
      hidden: {
        label: "Visibilidad",
        description:
          "Incluir tareas ocultas (por defecto: todas las tareas incluyendo ocultas)",
        placeholder: "Todas las tareas",
      },
      search: {
        label: "Buscar",
        description: "Filtrar tareas por nombre, ruta o categoría",
        placeholder: "Búsqueda de cola...",
      },
      limit: {
        label: "Limitación",
        description: "Número máximo de tareas para regresar",
      },
      offset: {
        label: "Offset",
        description: "Número de tareas para saltar",
      },
    },
    response: {
      tasks: {
        title: "Tareas deseadas",
      },
      task: {
        title: "Tareas",
        description: "Información individual sobre tareas",
        id: "Task ID",
        routeId: "Ruta ID",
        displayName: "Nombre",
        taskDescription: "Descripción",
        schedule: "Horario",
        enabled: "Enabled",
        hidden: "Oculto",
        priority: "Prioridad",
        status: "Situación",
        category: "Categoría",
        version: "Version",
        timezone: "Zona horaria",
        timeout: "Tiempo límite (ms)",
        retries: "Retries",
        retryDelay: "Retry Delay (ms)",
        lastExecutedAt: "Ultima ejecución en",
        lastExecutionStatus: "Estado de ejecución anterior",
        lastExecutionError: "Último error de ejecución",
        lastExecutionDuration: "Última ejecución Duración (ms)",
        nextExecutionAt: "Siguiente ejecución en",
        executionCount: "Conde de ejecución",
        consecutiveFailures: "Failures consecutivos",
        successCount: "Cuenta de éxito",
        errorCount: "Cuenta de error",
        averageExecutionTime: "Tiempo medio de ejecución (ms)",
        createdAt: "Creado en",
        updatedAt: "Actualizado en",
        userId: "Usuario ID",
        outputMode: "Modo de salida",
        owner: "Propietario",
        shortId: "ID corto",
        taskInput: "Task Input",
        runOnce: "Corre una vez.",
        notificationTargets: "Metas de notificación",
        targetInstance: "Instance por objetivos",
        tags: "Tags",
      },
      totalTasks: "Total de tareas",
    },
    errors: {
      internal: {
        title: "Error del servidor interno mientras se recupera la cola",
        description:
          "Se produjo un error inesperado mientras se busca la cola de tarea",
      },
      unauthorized: {
        title: "Acceso no autorizado a la cola de tareas",
        description: "Usted no tiene permiso para ver la cola de tarea",
      },
      validation: {
        title: "Parámetros de solicitud no válidos",
        description: "Los parámetros de solicitud proporcionados son inválidos",
      },
      forbidden: {
        title: "No tienes acceso",
        description: "Se prohíbe el acceso a este recurso.",
      },
      notFound: {
        title: "Queue not found",
        description: "No se encontraron tareas en la cola",
      },
      network: {
        title: "Error de red",
        description: "Se produjo un error de red al recuperar la cola",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      unsaved: {
        title: "Cambios sin guardar",
        description: "Hay cambios insalvables que deben abordarse",
      },
      conflict: {
        title: "Error de conflicto",
        description: "Se produjo un conflicto al tramitar la solicitud",
      },
    },
    success: {
      retrieved: {
        title: "Cohesión recuperada con éxito",
        description: "La cola de tareas ha sido recuperada con éxito",
      },
    },
  },
  widget: {
    title: "Task Queue",
    loading: "Carga de cola...",
    header: {
      tasks: "Todas las tareas",
      history: "Historia",
      stats: "Stats",
      create: "Nueva tarea",
      refresh: "Actualizar",
    },
    filter: {
      visible: "Visible",
      hiddenOnly: "Oculto",
      allTasks: "Todas las tareas",
      allPriorities: "Todas las prioridades",
      allCategories: "Todas las Categorías",
    },
    search: {
      placeholder: "Búsqueda de cola...",
    },
    queue: {
      manual: "Solo manual",
      created: "Creada {{age}}",
      late: "{{duration}} de retraso",
      average: "Media de {{duration}}",
      nextRun: "Siguiente carrera",
      lastRun: "Última carrera.",
      never: "Nunca.",
      notScheduled: "No está programado",
      hiddenBadge: "Oculto",
      owner: {
        system: "Sistema",
        user: "Usuario",
      },
    },
    action: {
      view: "Ver detalles",
      history: "Ver historia",
      edit: "Edición de la tarea",
      run: "Ejecutar ahora",
    },
    bulk: {
      confirmDisable:
        "Estas tareas saldrán de la cola y dejarán de ejecutarse según su programación. Puedes volver a activarlas en «Todas las tareas».",
      confirmRun:
        "Estas tareas se ejecutarán ahora. Consulta sus resultados en el historial.",
      selected: "{count} seleccionado",
      selectAll: "Seleccionar esta página",
      selectTask: "Seleccionar {{name}}",
      clearSelection: "Selección clara",
      enable: "Habilitación",
      disable: "Inhabilitación",
      runNow: "Ejecutar ahora",
      delete: "Eliminar",
      confirmDeleteTitle: "¿Supir tareas?",
      confirmDelete:
        "Al eliminar estas tareas también se borrará su historial de ejecuciones. Esta acción es irreversible.",
      cancel: "Cancelar",
      success: "{{succeeded}} logró, {{failed}} falló",
    },
    empty: {
      noTasks: "La cola está vacía",
      noTasksDesc:
        "Aquí aparecen las tareas activas, incluidas las que se ejecutan manualmente.",
      noMatches: "No hay tareas que coincidan con sus filtros",
      noMatchesDesc: "Intente ajustar sus criterios de búsqueda o filtro",
      clearFilters: "Quitar filtros",
    },
  },
};
