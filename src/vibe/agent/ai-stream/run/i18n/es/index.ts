// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/es";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Elige un endpoint...",
    searchEndpoints: "Buscar puntos finales...",
    value: "{{value}}",
    selectEndpointHint: "Elige un endpoint para configurar sus parámetros.",
    resolvingEndpoint: "Resolviendo endpoint...",
    preCallsDescription:
      "La herramienta llama ejecutada antes del aviso. Resultados inyectados como contexto.",
    addPreCall: "Añadir Pre-Call",
    preCalls: "Pre-calls",
    instructions: "Instrucciones",
    instructionsTooltip: "Instrucciones del sistema override",
    preCallsTooltip: "Ejecuciones de herramientas pre-llamadas",
    more: "Más",
    moreTooltip: "Opciones avanzadas",
    ownPlan: "Mi plan",
    ownPlanTooltip: "Ejecutar con tu propio plan de Claude, ChatGPT o Gemini",
    emptyState: {
      title: "Escoge una habilidad o favorito para empezar",
      description:
        "Usa el selector de abajo para elegir una habilidad o cargar un favorito guardado. El modelo se selecciona automáticamente.",
    },
    noResponse: "No hay respuesta",
    steps: "Pasos: {{steps}}",
    notSaved: "Sin guardar: {{path}}. {{reason}}",
    cli: {
      submitting: "…",
      promptPrefix: "› ",
      skillPrefix: "habilidad ",
      promptHint:
        "entrar: enviar · esc: salida · pestaña: campo de conmutación",
      promptPlaceholder: "Escribe tu prompt...",
      skillLabel: "habilidad: {{skill}}",
    },
  },
  answered: "Respondida",
  noFinalAnswer: "Sin respuesta final",
  stoppedByProvider: "Interrumpida por el proveedor",
  idle: "Inactivo",
  running: "En ejecución",
  completed: "Completado",
  interrupted: "Interrumpido",
  failed: "Fallido",
  start: "Inicio",
  message: "Mensaje",
  tool: "Actividad de herramienta",
  category: "Agent",
  tags: {
    tasks: "Tareas",
  },
  agent: {
    name: {
      label: "Nombre del agente",
      description:
        "Nombre persistente opcional (entre 1 y 40 letras, números, guiones o guiones bajos). Reutilizar el nombre retoma la conversación.",
    },
    title: "Título",
    status: "Estado",
    cwd: "Directorio de trabajo",
    threadId: "ID de conversación",
    model: "Modelo",
    errors: {
      validation: {
        title: "Error de validación",
        description: "Revisa el nombre, la tarea y las opciones.",
      },
      unauthorized: {
        title: "No autorizado",
        description: "Inicia sesión para trabajar con tus agentes.",
      },
      internal: {
        title: "Ejecución fallida",
        description:
          "El agente no pudo arrancar o terminó de forma inesperada.",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Estos agentes son de otra persona.",
      },
      notFound: {
        title: "No encontrado",
        description:
          "No se encontró el agente, el archivo de tarea o el directorio de trabajo.",
      },
      network: {
        title: "Error de red",
        description: "El modelo o su proveedor no responde ahora mismo.",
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
          "El agente sigue en marcha o no ha confirmado la última petición.",
      },
      confined:
        "Esta ejecución trabaja en {{folder}}. El agente que inicie recibe la misma carpeta y el mismo acceso, o menos. Indica solo rutas dentro de ella, sin un sandbox más amplio ni terminal.",
      busy: "{{name}} sigue en marcha. Escríbele con agent-say, detenlo o usa otro nombre.",
      missing:
        "En esta instancia no hay ningún agente llamado {{name}}. Un nombre solo vale en la instancia que inició el agente.",
      missingSimilar:
        "En esta instancia no hay ningún agente llamado {{name}}. Nombres parecidos aquí: {{names}}.",
      outOfPublicReach:
        "{{name}} no es un agente iniciado por este chat. Otras personas pueden leer sus respuestas, así que solo llega a sus propios agentes.",
      outOfReach:
        "{{name}} no es un agente que haya iniciado esta ejecución. Una ejecución que trabaja en {{folder}} solo llega a sus propios agentes, y solo a los que tienen la misma carpeta y acceso o menos.",
      stopPending: "{{name}} aún no ha confirmado la parada. Detenlo otra vez.",
      message:
        "Escribe un mensaje o indica un archivo, no ambos. Un mensaje tiene como máximo 16.384 caracteres.",
    },
  },
  say: {
    title: "Escribir a un agente en marcha",
    titleShort: "Escribir al agente",
    description:
      "Envía un mensaje a uno de tus agentes, por su nombre o por el ID de la conversación. Si está en marcha, lo lee tras la herramienta que está usando y actúa en consecuencia. Si no, el mensaje se guarda y lo leerá cuando lo inicies de nuevo con ai-run.",
    notRunning:
      "{{name}} no está en marcha. Tu mensaje está guardado en su chat. Inícialo con ai-run para que lo lea y responda.",
    success: {
      title: "Mensaje entregado",
      description: "El agente en marcha ya tiene el mensaje.",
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
      queued: {
        label: "A la espera del próximo paso o ejecución del agente",
      },
      hint: {
        label: "Nota",
      },
      delivered: {
        label: "Entregado",
      },
    },
  },
  stop: {
    title: "Detener un agente",
    titleShort: "Detener agente",
    description:
      "Detén el turno de un agente en marcha y todos los comandos que esté ejecutando. Usa el mismo nombre para retomarlo.",
    success: {
      title: "Agente detenido",
      description: "El turno y sus comandos han terminado.",
    },
    fields: {
      interrupted: {
        label: "Detenido",
      },
      noInterrupt: {
        label: "Sin turno activo",
      },
    },
  },
  list: {
    title: "Agentes de IA",
    titleShort: "Agentes de IA",
    description:
      "Consulta los agentes activos y guardados. Usa --name=<name> --lines=0 para obtener la última respuesta final sin el registro.",
    success: {
      title: "Agentes cargados",
      description: "Agentes en marcha y guardados cargados.",
    },
    fields: {
      agents: {
        label: "Agentes",
      },
      noAgents: {
        label: "Aún no hay agentes con nombre.",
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
  follow: {
    title: "Seguir a los agentes",
    description:
      "La terminal transmite los eventos en líneas JSON. Puedes retomar la lectura desde un cursor en cualquier interfaz.",
    since: "Después del cursor",
    sinceDescription:
      "Usa el último cursor recibido para continuar. Indica 0 para leer desde el principio.",
    before: "Antes del cursor",
    beforeDescription:
      "Lee los eventos anteriores a este cursor. Usa «end» para ver los más recientes.",
    earlierCursor: "Cursor de eventos anteriores",
    showEarlier: "Mostrar anteriores",
    noEvents: "Aún no hay eventos.",
    poll: "Consultar una página",
    pollDescription:
      "Devuelve una página y el siguiente cursor antes de salir.",
    events: "Eventos",
    cursor: "Cursor",
    nextCursor: "Siguiente cursor",
    more: "Hay más eventos",
    at: "Hora",
    type: "Evento",
    text: "Mensaje o actividad de herramienta",
    readFailed: "No se pudieron leer los chats de los agentes.",
  },
  models: { names: modelTranslations.names },
};
