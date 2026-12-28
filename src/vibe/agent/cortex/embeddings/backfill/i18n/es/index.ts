import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    action: { status: "Ver", count: "Contar", fill: "Añadir", stop: "Detener" },
  },
  post: {
    title: "Completar la búsqueda",
    titleShort: "Completar búsqueda",
    description:
      "Encuentra chats, archivos, búsquedas y skills que la búsqueda de Cortex aún no conoce, dice cuánto cuesta añadirlos y los añade.",
    status: { loading: "En marcha...", done: "Listo" },
    tags: { cortex: "Cortex" },
    widget: {
      hint: "Primero cuenta. El proceso añade unas 100 entradas por minuto en segundo plano; aquí ves cómo va. Si se detiene, sigue donde se quedó.",
    },
    fields: {
      action: {
        label: "Qué hacer",
        description:
          "Ver el último proceso, contar lo que falta, añadirlo o detenerlo.",
      },
      maxCostUsd: {
        label: "Límite de coste en USD",
        description:
          "El proceso se detiene antes de gastar más. Cuenta también lo que ya ha gastado.",
      },
      force: {
        label: "Rehacer todo",
        description:
          "Borra antes todos los vectores de búsqueda y los calcula de nuevo. Solo tras cambiar el modelo de embeddings.",
      },
    },
    submitButton: { label: "Iniciar", loadingText: "En marcha..." },
    state: {
      none: "Aún no hay ningún proceso",
      running: "En marcha",
      done: "Terminado",
      stopped: "Detenido. Inícialo de nuevo para seguir.",
      costLimit: "Detenido en el límite de coste. Súbelo para seguir.",
    },
    response: {
      state: "Listo",
      filled: "Añadido a la búsqueda",
      counted: "Contado, sin cambios",
      accounts: "Cuentas leídas",
      accountsTotal: "Cuentas leídas",
      chats: "Chats",
      uploads: "Archivos subidos",
      searches: "Búsquedas web",
      gens: "Contenido generado",
      skills: "Skills",
      tasks: "Tareas",
      vectors: "Entradas sin vector",
      copiedText: "Entradas con texto copiado",
      failed: "Con error",
      costUsd: "Gastado",
      estimatedUsd: "Coste estimado",
      limitUsd: "Límite",
    },
    errors: {
      validation: {
        title: "Entrada no válida",
        description: "Solicitud inválida",
      },
      network: {
        title: "Sin conexión",
        description: "No puede llegar al servidor",
      },
      unauthorized: {
        title: "Sesión no iniciada",
        description: "Inicia sesión primero",
      },
      forbidden: {
        title: "Solo administración",
        description: "Requiere acceso de administración",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró el recurso",
      },
      server: {
        title: "Error del servidor",
        description: "El servicio de embeddings ha fallado",
      },
      unknown: {
        title: "Error",
        description: "Algo salió mal",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guardar o descartar primero",
      },
      conflict: {
        title: "Ya en marcha",
        description: "Ya está en marcha un backfill.",
      },
    },
    success: { title: "Listo", description: "Terminado" },
  },
};
