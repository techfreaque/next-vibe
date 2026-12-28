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
    accounts: {
      title: "Cuentas de Claude",
      description:
        "Muestra las cuentas de Claude que pueden usar los agentes, su cuota y cuál usará la próxima ejecución.",
      intro:
        "Cada ejecución usa la cuenta que hay que gastar más rápido para llegar al 100 % antes de su reinicio semanal. Una conversación en curso sigue en su cuenta mientras su caché esté activa.",
      refresh: "Medir de nuevo",
      refreshDescription:
        "Revisa las cuentas cuya última medición tiene al menos una hora. Cuesta una respuesta corta por cuenta.",
      account: "Cuenta",
      email: "Correo",
      main: "Cuenta principal",
      numbered: "Cuenta {{number}}",
      add: "Añadir cuenta",
      back: "Atrás",
      next: "La próxima",
      signedOut: "Sin sesión iniciada",
      signInAgain: "Volver a iniciar sesión",
      unmeasured: "Sin medición en la última hora.",
      providers: {
        "claude-code": "Claude Code",
        codex: "Codex",
        antigravity: "Antigravity",
      },
      signIn: {
        newLink: "Pedir otro enlace",
        titleFor: "Iniciar sesión en {{provider}}",
        provider: "Suscripción",
        providerDescription:
          "Suscripción en la que iniciar sesión. Si se deja vacío, Claude Code.",
        finish: "Terminar el acceso",
        finishDescription:
          "Para Codex: actívalo después de introducir el código en la web.",
        introSingle:
          "Recibirás un enlace para iniciar sesión con tu cuenta. Si ya tienes una sesión abierta, la nueva la sustituye.",
        stepOpenSingle: "1. Abre el enlace e inicia sesión.",
        userCode: "Código para la web",
        stepUserCode: "2. Introduce este código en la página:",
        stepReturn:
          "3. Vuelve aquí cuando la página indique que has terminado.",
        signedInButton: "Ya he iniciado sesión",
        title: "Iniciar sesión en una suscripción",
        description:
          "Inicia sesión en Claude, Codex o Antigravity, o añade una cuenta de Claude. Sin código devuelve un enlace. Después, vuelve a llamarla con el código del navegador o, para Codex, con finish.",
        accountDescription:
          "Número de la cuenta en la que volver a iniciar sesión. Déjalo vacío para añadir una nueva.",
        intro:
          "Recibirás un enlace para iniciar sesión con la cuenta que quieres añadir. Las demás siguen conectadas.",
        getLink: "Obtener enlace",
        gettingLink: "Obteniendo el enlace…",
        stepOpen:
          "1. Abre el enlace e inicia sesión con la cuenta que quieres añadir.",
        openLink: "Abrir la página de acceso",
        stepCode: "2. Copia el código que muestra la página y pégalo aquí.",
        code: "Código",
        codeDescription:
          "El código del navegador. Sirve una vez y solo para el último enlace.",
        done: "{{account}} ya está conectada. Las próximas ejecuciones pueden usarla.",
      },
      remove: {
        title: "Quitar cuenta de Claude",
        description:
          "Cierra la sesión de la cuenta en este equipo y borra sus sesiones de agente guardadas. Los chats se conservan.",
        accountDescription: "Número de la cuenta que quieres quitar.",
        submit: "Quitar",
        done: "Cuenta quitada.",
      },
      errors: {
        waiting:
          "El acceso aún no ha terminado. Introduce el código en la página e inténtalo de nuevo.",
        unsupported:
          "Aquí no se puede iniciar sesión en Windows. Ejecuta el servidor en Linux o macOS.",
        noCli:
          "{{provider}} no está instalado en este equipo. Instálalo primero.",
        mainAccount:
          "La cuenta principal ya tiene la sesión iniciada. Para cambiarla, ejecuta `claude auth login` en una terminal.",
        unknownAccount: "Esta cuenta no existe.",
        noLink: "{{provider}} no devolvió ningún enlace. {{detail}}",
        expired: "Este enlace ha caducado. Pide uno nuevo.",
        rejected:
          "No se pudo iniciar sesión. {{detail}} Pide un enlace nuevo e inténtalo otra vez.",
        duplicate:
          "{{email}} ya está conectada. Cambia primero a la otra cuenta de Claude en el navegador.",
      },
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
      windowSummaryNoTarget:
        "{{title}} · {{used}}% usado · renovación {{reset}}",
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
      manageProviders: "Proveedores de IA",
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
        standaloneNotice:
          "El agente se ejecutó en modo independiente. La aplicación no guardó la conversación ni registró el uso de esta ejecución.",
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
          "Envía indicaciones a un agente en marcha. Codex y Antigravity las reciben durante el turno. Si ningún turno puede recibirlas, y siempre con Claude Code, esperan a la próxima ejecución con ese nombre.",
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
