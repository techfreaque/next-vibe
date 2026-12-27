import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",
  "claude-code": "Claude Code",
  "open-code": "OpenCode",
  codex: "Codex",
  antigravity: "Antigravity CLI",
  idle: "Inactivo",
  running: "En ejecución",
  completed: "Completado",
  interrupted: "Interrumpido",
  failed: "Fallido",
  "read-only": "Solo lectura",
  "workspace-write": "Escritura en el espacio de trabajo",
  "danger-full-access": "Acceso completo",
  start: "Inicio",
  message: "Mensaje",
  tool: "Actividad de herramienta",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  codingAgent: {
    follow: {
      title: "Sigue a los agentes de código",
      description:
        "La terminal transmite los eventos en líneas JSON. Puedes retomar la lectura desde un cursor en cualquier interfaz.",
      all: "Todos los agentes",
      since: "Después del cursor",
      sinceDescription:
        "Usa el último cursor recibido para continuar. Indica 0 para leer desde el principio.",
      poll: "Consultar una página",
      pollDescription:
        "Devuelve una página y el siguiente cursor antes de salir.",
      events: "Eventos",
      cursor: "Cursor",
      nextCursor: "Siguiente cursor",
      more: "Hay más eventos",
      turnId: "ID del turno",
      at: "Hora",
      type: "Evento",
      text: "Mensaje o actividad de herramienta",
      invalidFilter: "Elige un agente o selecciona todos.",
      readFailed: "No se pudo leer el registro de los agentes de código.",
    },
    usage: {
      title: "Cuotas de los agentes de código",
      description:
        "Consulta las cuotas semanales y de cinco horas, cuándo se renuevan y el objetivo de consumo. Identifica el proveedor con más cuota semanal disponible.",
      refresh: "Actualizar cuotas",
      refreshDescription:
        "Mide Antigravity al momento. Claude Code y Codex solo se comprueban si su última lectura tiene al menos una hora.",
      weekly: "Semana",
      fiveHour: "Cinco horas",
      capturedAt: "Hora de la consulta",
      snapshotAgeHours: "Antigüedad de la lectura en horas",
      stale: "Lectura desactualizada",
      probeError: "Falló la última consulta de cuota",
      probeErrorSummary: "La consulta de cuota falló: {{error}}",
      recommend: "Proveedor recomendado",
      unavailable: "Sin datos",
      windowSummary:
        "{{title}} · {{used}}% usado · objetivo {{target}} · renovación {{reset}}",
      snapshot: "Registrado a las {{at}}",
      recommended: "Mayor cuota semanal disponible: {{provider}}",
      recommendOwner: "Recomendado para el propietario",
      recommendedOwner:
        "Recomendación interactiva del propietario: {{provider}}",
      evaluatedAt: "Evaluado en",
      policy: "Política de ritmo",
      reserve: "Reserva del propietario",
      reserveSummary: "{{percent}}% reserva",
      override: "Anulación activa",
      overrideActive: "{{mode}} hasta {{expiresAt}}",
      overrideNone: "Ninguna",
      status: "Estado",
      ceiling: "Techo autónomo {{ceiling}}%",
      managePolicy: "Configurar políticas",
      overrideModes: {
        "free-today": "Libre hoy",
        "burn-until-reset": "Consumir hasta reinicio",
        pause: "Pausado",
      },
      reasons: {
        eligible: "Disponible",
        paused: "Pausado",
        unknown: "Cuota desconocida",
        exhausted: "Agotado",
        reserve: "Reserva del propietario",
        pace: "Por encima del ritmo",
        source_weekly_budget: "Presupuesto semanal alcanzado",
      },
    },
    tags: {
      tasks: "Tareas",
    },
    run: {
      post: {
        standaloneNotice: "El agente se ejecutó en modo independiente. La aplicación no guardó la conversación ni registró el uso de esta ejecución.",
        title: "Ejecutar agente de programación",
        titleShort: "Agente de programación",
        dynamicTitle: "Agente de programación: {{prompt}}",
        description:
          "Inicia Claude Code, OpenCode, Codex o Antigravity. Reutiliza el nombre para retomar una sesión de Claude Code, Codex o Antigravity. interactiveMode=true abre una terminal.",
        fields: {
          name: {
            label: "Nombre del agente",
            description:
              "Nombre persistente opcional (entre 1 y 40 letras, números, guiones o guiones bajos). Reutilizar el nombre retoma la conversación.",
          },
          prompt: {
            label: "Tarea",
            description:
              "La tarea o pregunta para el agente de programación. Incluye rutas de archivos, contexto y verificaciones esperadas.",
          },
          promptFile: {
            label: "Archivo de tarea",
            description:
              "Ruta de un archivo con el brief relativa al directorio actual. Alternativa al texto directo.",
          },
          provider: {
            label: "Proveedor",
            description:
              "CLI a usar: claude-code, open-code, codex o antigravity. Por defecto codex para nuevos agentes con nombre y claude-code para ejecuciones sin nombre.",
            options: {
              claudeCode: "Claude Code",
              openCode: "OpenCode",
              codex: "Codex",
              antigravity: "Antigravity CLI",
            },
          },
          model: {
            label: "Modelo",
            description:
              "Identificador de modelo del proveedor. Déjalo vacío para usar el valor por defecto (Antigravity usa Gemini 4 Neon High; Codex usa gpt-6.2-sol).",
          },
          effort: {
            label: "Esfuerzo de razonamiento",
            description:
              "Nivel de razonamiento para Codex o Antigravity (p. ej. low, medium, high).",
          },
          sandbox: {
            label: "Entorno aislado de Codex",
            description:
              "Aislamiento de archivos para Codex (read-only, workspace-write o danger-full-access).",
          },
          cwd: {
            label: "Directorio de trabajo",
            description:
              "Directorio donde trabaja el agente. Por defecto el directorio actual.",
          },
          fresh: {
            label: "Empezar de cero",
            description:
              "Inicia una conversación nueva en lugar de retomar el hilo guardado para este nombre.",
          },
          taskTitle: {
            label: "Título de la tarea",
            description:
              "Título corto para archivar esta tarea. Se genera a partir del prompt si se omite.",
          },
          interactiveMode: {
            label: "Modo interactivo",
            description:
              "false (POR DEFECTO): se ejecuta sin interfaz y devuelve la salida. true: abre una ventana de terminal en vivo y entrega el resultado al terminar.",
          },
          output: {
            label: "Salida",
            description:
              "Respuesta final o stdout combinado del agente. Vacío si la tarea continúa en segundo plano.",
          },
          durationMs: {
            label: "Duración (ms)",
            description: "Tiempo total de ejecución del proceso.",
          },
          threadId: {
            label: "ID de conversación",
            description:
              "Identificador guardado del hilo o sesión para retomar un agente con nombre.",
          },
          status: {
            label: "Estado",
            description: "Resultado del turno del agente persistente.",
          },
          taskId: {
            label: "ID de tarea",
            description:
              "En modo interactivo: ID de seguimiento de la tarea. El resultado llega automáticamente.",
          },
          hint: {
            label: "Indicación",
            description:
              "Indicación para la IA sobre cómo se entregará el resultado.",
          },
        },
        errors: {
          validation: {
            title: "Error de validación",
            description:
              "Parámetros no válidos. Revisa el nombre, la tarea y las opciones.",
          },
          unauthorized: {
            title: "No autorizado",
            description:
              "Inicio de sesión requerido. Se necesita rol de administrador o sesión CLI.",
          },
          internal: {
            title: "Ejecución fallida",
            description:
              "El proceso del agente no pudo iniciarse o falló de forma inesperada.",
          },
          binaryMissing: {
            title:
              "{{bin}} no está instalado en esta instancia. Instálalo o elige otro proveedor.",
            description:
              "No se encontró el binario CLI del agente en el PATH de este servidor.",
          },
          internalExitCode: {
            title: "Ejecución fallida (código {{exitCode}})",
            description:
              "El proceso del agente terminó con un código de salida distinto de cero.",
          },
          forbidden: {
            title: "Acceso denegado",
            description:
              "Permisos insuficientes. Revisa los permisos del proveedor.",
          },
          notFound: {
            title: "No encontrado",
            description:
              "No se encontró el agente, el archivo de tarea o el directorio de trabajo.",
          },
          vibeCoderRedirect: {
            title: "Usa ai-run con vibe-coder en su lugar",
            description:
              "El agente de programación está configurado como vibe-coder. Usa la herramienta ai-run con la skill vibe-coder.",
          },
          network: {
            title: "Error de red",
            description:
              "El proveedor o el agente no está disponible en este momento.",
          },
          unknown: {
            title: "Error desconocido",
            description: "Ocurrió un error inesperado durante la ejecución.",
          },
          unsaved: {
            title: "Cambios sin guardar",
            description: "Se detectó un conflicto con cambios sin guardar.",
          },
          conflict: {
            title: "Conflicto",
            description:
              "Otra sesión ya está activa con este nombre o la conversación guardada usa otro proveedor.",
          },
          detail: "La operación del agente falló: {{detail}}",
        },
        backButton: {
          label: "Atrás",
        },
        submitButton: {
          label: "Ejecutar",
          loadingText: "Ejecutando...",
        },
        success: {
          title: "Agente completado",
          description:
            "El agente terminó correctamente. Si la salida está vacía, el resultado llegará al hilo.",
        },
        widget: {
          runningBatch: "Ejecutando...",
          runningInteractive: "Abriendo sesión interactiva en terminal...",
          escalated:
            "En ejecución en segundo plano. El resultado llegará al terminar.",
          taskIdLabel: "ID de tarea",
          outputLabel: "Salida",
          interactiveSessionLaunched:
            "Sesión interactiva iniciada en terminal.",
          copyOutput: "Copiar",
          copied: "¡Copiado!",
          interactive: "Interactivo",
          emptyPromptHint:
            "Escribe una tarea abajo para ejecutar el agente de programación",
          agentNamePlaceholder: "Nombre del agente (opcional)",
        },
      },
    },
    say: {
      post: {
        title: "Dirigir agente de programación",
        titleShort: "Dirigir agente",
        description:
          "Envía instrucciones a un agente activo. Codex y Antigravity las reciben en el turno actual. Claude Code las recoge la próxima vez que inicies un turno con ese nombre.",
        success: {
          title: "Mensaje entregado",
          description: "Mensaje enviado al agente en ejecución.",
        },
        fields: {
          message: {
            label: "Mensaje",
            description: "Instrucción para inyectar en el turno activo.",
          },
          messageFile: {
            label: "Archivo del mensaje",
            description:
              "Ruta de un archivo con el mensaje, relativa al directorio actual.",
          },
          queued: { label: "En cola para el próximo turno" },
          delivered: {
            label: "Entregado",
          },
        },
      },
    },
    interrupt: {
      post: {
        title: "Interrumpir agente de programación",
        titleShort: "Interrumpir agente",
        description:
          "Interrumpe un turno activo de Codex, Antigravity o Claude Code. Vuelve a usar el mismo nombre para retomar la conversación.",
        success: {
          title: "Interrupción solicitada",
          description: "Señal de interrupción procesada para el agente.",
        },
        fields: {
          interrupted: {
            label: "Interrupción enviada",
          },
          noInterrupt: {
            label: "Sin turno activo",
          },
        },
      },
    },
    list: {
      post: {
        title: "Listar agentes de programación",
        titleShort: "Listar agentes",
        description:
          "Consulta los agentes activos y guardados. Usa --name=<name> --lines=0 para obtener la última respuesta final sin el registro.",
        success: {
          title: "Agentes cargados",
          description: "Lista de agentes activos y guardados disponible.",
        },
        fields: {
          summary: "{{name}} · {{provider}} · {{status}}",
          agents: {
            label: "Agentes",
          },
          noAgents: {
            label: "Todavía no hay agentes persistentes.",
          },
          lines: {
            label: "Líneas del registro",
            description:
              "Indica 0 junto con el nombre del agente para obtener la última respuesta final sin el registro.",
          },
          tail: {
            label: "Entradas recientes",
          },
          emptyTail: {
            label: "El registro está vacío.",
          },
          lastMessage: {
            label: "Última respuesta",
          },
          lastError: {
            label: "Último error",
          },
          startedAt: {
            label: "Inicio",
          },
          finishedAt: {
            label: "Fin",
          },
        },
      },
    },
  },
};
