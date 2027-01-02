import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistema",
  tags: {
    cron: "Cron",
    scheduling: "Programación",
  },
  get: {
    title: "Obtenga la tarea de hierro",
    titleShort: "Cron Task",
    description: "Recuperar una sola tarea de cron por ID",
    container: {
      title: "Detalles de la tarea de hierro",
      description: "Ver detalles de una tarea específica de cron",
    },
    fields: {
      id: {
        label: "Task ID",
        description: "Unico identificador de la tarea",
      },
    },
    response: {
      task: {
        title: "Tareas",
        id: "Task ID",
        shortId: "ID corto",
        routeId: "Ruta ID",
        displayName: "Nombre de pantalla",
        taskDescription: "Descripción",
        version: "Version",
        category: "Categoría",
        schedule: "Horario",
        timezone: "Zona horaria",
        enabled: "Enabled",
        hidden: "Oculto",
        priority: "Prioridad",
        timeout: "Tiempo límite (ms)",
        retries: "Retries",
        retryDelay: "Retry Delay (ms)",
        taskInput: "Task Input",
        runOnce: "Corre una vez.",
        outputMode: "Modo de salida",
        notificationTargets: "Metas de notificación",
        lastExecutedAt: "Ultima ejecución en",
        lastExecutionStatus: "Estado de ejecución anterior",
        lastExecutionError: "Último error de ejecución",
        lastExecutionDuration: "Última ejecución Duración (ms)",
        nextExecutionAt: "Siguiente ejecución en",
        executionCount: "Conde de ejecución",
        successCount: "Cuenta de éxito",
        errorCount: "Cuenta de error",
        averageExecutionTime: "Tiempo medio de ejecución (ms)",
        consecutiveFailures: "Failures consecutivos",
        targetInstance: "Instance por objetivos",
        tags: "Tags",
        owner: "Propietario",
        createdAt: "Creado en",
        updatedAt: "Actualizado en",
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "La tarea proporcionada ID es nula",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Usted no está autorizado para ver esta tarea",
      },
      notFound: {
        title: "Task Not Found",
        description: "No se pudo encontrar la tarea solicitada",
      },
      internal: {
        title: "Error de servidor interno",
        description: "Se produjo un error al recuperar la tarea",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Usted no tiene permiso para acceder a esta tarea",
      },
      network: {
        title: "Error de red",
        description: "Se produjo un error de red",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      unsaved: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
    },
    success: {
      retrieved: {
        title: "Retrieved",
        description: "Tareas recuperadas con éxito",
      },
    },
  },
  put: {
    title: "Actualización de la tarea Cron",
    titleShort: "Actualizar la tarea",
    description: "Actualizar una tarea de cron existente",
    container: {
      title: "Actualización de la tarea Cron",
      description: "Modificar la configuración de tareas",
    },
    fields: {
      id: {
        label: "Task ID",
        description: "Unico identificador de la tarea",
      },
      displayName: {
        label: "Nombre de pantalla",
        description: "Etiquetas legibles para esta tarea",
        placeholder: "Introduzca el nombre de la pantalla",
      },
      outputMode: {
        label: "Modo de salida",
        description: "Cuándo enviar notificaciones después de la ejecución",
        placeholder: "Seleccione el modo de salida",
      },
      description: {
        label: "Descripción",
        description: "Descripción de la tarea",
        placeholder: "Introduzca la descripción de tareas",
      },
      schedule: {
        label: "Horario",
        description:
          'Cuándo se ejecuta: una línea cron en UTC o palabras en inglés: "every 2 weeks on sunday at 02:17", "every 3 months on last monday at 09:00 until 2027-12-31", "every 2 hours on monday-friday between 08:00 and 18:00". Añade "in Europe/Vienna" para la zona horaria',
        placeholder: "*/5 * * * *",
      },
      enabled: {
        label: "Enabled",
        description: "Si la tarea está habilitada",
      },
      priority: {
        label: "Prioridad",
        description: "Nivel de prioridad de la tarea",
        placeholder: "Seleccionar prioridad",
      },
      category: {
        label: "Categoría",
        description: "Categoría de tareas",
        placeholder: "Seleccionar categoría",
      },
      timeout: {
        label: "Tiempo límite (ms)",
        description:
          "Tiempo máximo de ejecución en milisegundos (por ejemplo 300000 = 5 minutos)",
        placeholder: "300000",
      },
      retries: {
        label: "Retries",
        description: "Número de intentos de reingreso al fracaso",
        placeholder: "3",
      },
      retryAttempts: {
        label: "Intentos de reingreso",
        description: "Número de intentos de reingreso al fracaso",
      },
      retryDelay: {
        label: "Retry Delay (ms)",
        description:
          "Dilatación entre las retries en milisegundos (por ejemplo, 5000 = 5 segundos)",
        placeholder: "5000",
      },
      taskInput: {
        label: "Task Input",
        description: "Datos de entrada JSON para la tarea",
        invalidJson:
          "No es válido JSON. Compruebe las cotizaciones, comas y corchetes.",
        notObject:
          'La entrada de tareas debe ser un objeto JSON, como { "key": "value" }.',
      },
      hidden: {
        label: "Oculto",
        description:
          "Ocultar esta tarea desde los avisos del sistema AI y los listados de tareas predeterminados",
      },
      runOnce: {
        label: "Corre una vez.",
        description: "Ejecutar esta tarea sólo una vez y luego desactivarla",
      },
      targetInstance: {
        label: "Instance por objetivos",
        description:
          "Instance ID esta tarea debe ejecutarse. Deja vacío para correr sólo en la instancia de acogida.",
        placeholder: "por ejemplo hermes, thea-prod",
      },
      lastExecutionStatus: {
        label: "Estado de ejecución",
        description:
          "Anula el último estado de ejecución. Usar para reajustar una tarea de 'correo' atorada.",
        placeholder: "Seleccione el estado",
      },
    },
    response: {
      task: {
        title: "Tareas actualizadas",
        id: "Task ID",
        shortId: "ID corto",
        routeId: "Ruta ID",
        displayName: "Nombre de pantalla",
        taskDescription: "Descripción",
        version: "Version",
        category: "Categoría",
        schedule: "Horario",
        timezone: "Zona horaria",
        enabled: "Enabled",
        hidden: "Oculto",
        priority: "Prioridad",
        timeout: "Tiempo límite (ms)",
        retries: "Retries",
        retryDelay: "Retry Delay (ms)",
        taskInput: "Task Input",
        runOnce: "Corre una vez.",
        outputMode: "Modo de salida",
        notificationTargets: "Metas de notificación",
        lastExecutedAt: "Ultima ejecución en",
        lastExecutionStatus: "Estado de ejecución anterior",
        lastExecutionError: "Último error de ejecución",
        lastExecutionDuration: "Última ejecución Duración (ms)",
        nextExecutionAt: "Siguiente ejecución en",
        executionCount: "Conde de ejecución",
        successCount: "Cuenta de éxito",
        errorCount: "Cuenta de error",
        averageExecutionTime: "Tiempo medio de ejecución (ms)",
        consecutiveFailures: "Failures consecutivos",
        targetInstance: "Instance por objetivos",
        tags: "Tags",
        owner: "Propietario",
        createdAt: "Creado en",
        updatedAt: "Actualizado en",
      },
      success: {
        title: "Operación completada",
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Los datos proporcionados son inválidos",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Usted no está autorizado a actualizar esta tarea",
      },
      notFound: {
        title: "Task Not Found",
        description: "No se pudo encontrar la tarea de actualizar",
      },
      internal: {
        title: "Error de servidor interno",
        description: "Se produjo un error al actualizar la tarea",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Usted no tiene permiso para actualizar esta tarea",
      },
      network: {
        title: "Error de red",
        description: "Se produjo un error de red",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      unsaved: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description:
          "Se produjo un conflicto al tiempo que se actualizó la tarea",
      },
    },
    submitButton: {
      label: "Guardar la tarea",
      loadingText: "Salvando...",
    },
    success: {
      updated: {
        title: "Actualización de la tarea",
        description: "Tareas actualizadas con éxito",
      },
    },
  },
  delete: {
    title: "Eliminar la tarea del hierro",
    titleShort: "Suprímase la tarea",
    description: "Eliminar una tarea de cron",
    container: {
      title: "Eliminar la tarea del hierro",
      description: "Eliminar una tarea del sistema",
    },
    fields: {
      id: {
        label: "Clave de la tarea",
        description: "Unico identificador de la tarea para eliminar",
      },
    },
    response: {
      success: {
        title: "Operación completada",
      },
      message: {
        title: "Mensaje",
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "La tarea proporcionada ID es nula",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Usted no está autorizado a eliminar esta tarea",
      },
      notFound: {
        title: "Task Not Found",
        description: "No se pudo encontrar la tarea de eliminar",
      },
      internal: {
        title: "Error de servidor interno",
        description: "Se produjo un error al eliminar la tarea",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Usted no tiene permiso para eliminar esta tarea",
      },
      network: {
        title: "Error de red",
        description: "Se produjo un error de red",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      unsaved: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "No se puede eliminar la tarea debido a un conflicto",
      },
    },
    success: {
      deleted: {
        title: "Tareas suprimidas",
        description: "La tarea se suprimió con éxito",
      },
    },
  },
  priority: {
    critical: "Crítica",
    high: "Alto",
    medium: "Media",
    low: "Baja",
    background: "Cron",
  },
  status: {
    pending: "Pendiente",
    running: "En curso",
    completed: "Completado",
    failed: "Fallido",
    timeout: "Tiempo agotado",
    cancelled: "Cancelada",
    skipped: "Omitido",
    blocked: "Bloqueados",
    scheduled: "Programado",
    stopped: "Detenido",
    error: "Error",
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
  enabledFilter: {
    all: "Todos",
    enabled: "Enabled",
    disabled: "Discapacitados",
  },
  hiddenFilter: {
    visible: "Visible",
    hidden: "Oculto",
    all: "Todos",
  },
  outputMode: {
    storeOnly: "Almacén",
    notifyOnFailure: "Notificar sobre el fracaso",
    notifyAlways: "Notificar siempre",
  },
  widget: {
    notFound: "Tarea no encontrada",
    never: "Nunca.",
    history: "Historia",
    edit: "Editar",
    delete: "Eliminar",
    enabled: "Enabled",
    disabled: "Discapacitados",
    identity: "Identidad",
    id: "Task ID",
    routeId: "Ruta ID",
    displayName: "Nombre de pantalla",
    version: "Version",
    category: "Categoría",
    priority: "Prioridad",
    annualSchedule: "Cada año el {{date}} a las {{time}}",
    schedule: "Horario",
    timezone: "Zona horaria",
    createdAt: "Creado",
    updatedAt: "Actualizado",
    owner: "Propietario",
    ownerSystem: "Sistema",
    ownerUser: "Usuario",
    outputMode: "Modo de salida",
    outputModes: {
      storeOnly: "Almacén",
      notifyOnFailure: "Notificar sobre el fracaso",
      notifyAlways: "Notificar siempre",
    },
    stats: {
      totalExecutions: "Total Execuciones",
      successful: "Éxito",
      errors: "Errores",
      successRate: "Tasa de éxito",
    },
    timingSection: "Horas",
    timing: {
      avgDuration: "Duración media",
      lastDuration: "Última duración",
      lastRun: "Última carrera",
      nextRun: "Next Run",
      timeout: "Tiempo agotado",
      retries: "Retries",
      retryDelay: "Retry Delay",
    },
    lastExecutionError: "Último error",
    schedulePaused: "Programación en pausa",
    runManually: "Ejecutar manualmente",
    run: "Corre ahora.",
    runSuccess: "Tareas ejecutadas con éxito",
    running: "Ejecutando...",
    refreshing: "Actualizando tarea…",
    refreshSucceeded: "Tarea actualizada.",
    refreshFailed: "No se pudo actualizar la tarea. Inténtalo de nuevo.",
    refresh: "Actualizar",
    taskInput: {
      title: "Task Input",
      loading: "Definición de punto final de carga...",
      notFound: "Definición de punto final no encontrada para esta tarea",
      empty: "No hay parámetros de entrada configurados",
      editTitle: "Parámetros de entrada de tareas",
      editDescription:
        "Configurar los parámetros de entrada para este punto final de tarea",
    },
  },
};
