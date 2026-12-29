import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    setup: "Configuración",
  },
  get: {
    title: "Tu agente de código",
    description:
      "Configura un agente de código que funciona con tu propio plan de Claude, ChatGPT o Gemini.",
    intro:
      "Usa el plan que ya pagas. El agente trabaja en la carpeta de tu proyecto y sus respuestas no gastan créditos.",
  },
  post: {
    title: "Guardar agente de código",
    description:
      "Guarda un agente con tu propio plan como favorito de Vibe Coder.",
    saved: "Agente guardado",
  },
  fields: {
    provider: {
      label: "Tu plan",
      description: "El plan con el que funciona el agente.",
    },
    cwd: {
      label: "Carpeta del proyecto",
      description:
        "Ruta completa de la carpeta de este ordenador en la que trabaja el agente.",
    },
    sandbox: {
      label: "¿Qué puede hacer?",
      description: "Cuánto puede cambiar el agente en este ordenador.",
    },
    effort: {
      label: "Esfuerzo de razonamiento",
      description:
        "Cuanto más alto, más piensa y antes agota tu plan. El predeterminado sirve para la mayoría de las tareas.",
    },
  },
  subscriptions: {
    "claude-code": {
      name: "Claude",
      plan: "Claude Pro o Max",
    },
    codex: {
      name: "ChatGPT",
      plan: "ChatGPT Plus o Pro",
    },
    antigravity: {
      name: "Gemini",
      plan: "Google AI Pro o Ultra",
    },
  },
  access: {
    "read-only": {
      label: "Solo leer",
      description: "Lee tus archivos y responde. No cambia nada.",
    },
    "workspace-write": {
      label: "Editar este proyecto",
      description: "Solo edita archivos de la carpeta del proyecto.",
    },
    "danger-full-access": {
      label: "Acceso total",
      description:
        "Puede cambiar cualquier archivo y ejecutar cualquier comando en este ordenador.",
    },
  },
  effort: {
    auto: "Predeterminado",
    low: "Bajo",
    medium: "Medio",
    high: "Alto",
    xhigh: "Muy alto",
    max: "Máximo",
    ultra: "Ultra",
  },
  state: {
    signedInAs: "Sesión iniciada: {{email}}",
    signedIn: "Sesión iniciada",
    signedOut: "Sin iniciar sesión",
    notInstalled: "No instalado",
  },
  setup: {
    installHint:
      "{{name}} aún no está en este ordenador. Instálalo y vuelve a abrir esta página.",
    install: "Instalar {{name}}",
    signIn: "Iniciar sesión",
    signInHint:
      "Inicia sesión con tu cuenta de {{plan}}. Tarda cerca de un minuto.",
    save: "Guardar y usar",
    saving: "Guardando…",
    ready: "{{name}} está listo y elegido para tu próximo chat.",
    startChat: "Empezar un chat",
    edit: "Cambiar ajustes",
  },
  errors: {
    validation: {
      title: "Petición no válida",
      description: "Revisa la carpeta y el nivel de acceso.",
    },
    network: {
      title: "Error de conexión",
      description:
        "No se guardó nada. Revisa tu conexión e inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para configurar un agente.",
    },
    forbidden: {
      title: "Sin permiso",
      description: "Solo los administradores pueden configurar un agente.",
    },
    notFound: {
      title: "Agente no encontrado",
      description: "Este agente ya no existe. Configúralo de nuevo.",
    },
    server: {
      title: "Algo salió mal",
      description: "No se guardó nada. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "No se guardó nada. Inténtalo de nuevo.",
    },
    unsaved: {
      title: "Cambios sin guardar",
      description: "Tus cambios aún no están guardados.",
    },
    conflict: {
      title: "El agente cambió",
      description:
        "El agente se cambió en otro sitio. Recarga e inténtalo de nuevo.",
    },
    folderMissing:
      "La carpeta {{folder}} no existe en este ordenador. Revisa la ruta.",
    access:
      "En este ordenador no se puede limitar así a {{name}}. Elige otro nivel de acceso.",
  },
};
