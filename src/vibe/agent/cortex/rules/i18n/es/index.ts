import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Reglas activas",
    titleShort: "Reglas activas",
    description:
      "Qué archivos fijados cargó de verdad una conversación, según el registro de su último mensaje. Sin conversación: lo que cargará el próximo mensaje.",
    tags: { cortex: "Cortex" },
    status: {
      loading: "Comprobando las reglas...",
      done: "Reglas comprobadas",
    },
    fields: {
      threadId: {
        label: "Conversación",
        description:
          "ID de la conversación. Déjalo vacío para ver qué carga una conversación nueva.",
      },
    },
    state: {
      sent: "Estas reglas se incluyeron en la solicitud.",
      next: "Todavía no hay nada registrado para esta conversación. Esto es lo que cargará el próximo mensaje.",
      upcoming: "Esto es lo que cargará el próximo mensaje.",
      changed:
        "Tus archivos fijados han cambiado desde entonces. El próximo mensaje usará el estado nuevo.",
      none: "No hay reglas. Fija un archivo en Cortex para cargarlo en cada conversación.",
      ruleChanged: "Cambió después",
    },
    response: {
      recordedAt: { content: "Registrado" },
      fromRecord: { text: "Según el registro" },
      changed: { text: "Cambió después" },
      note: { content: "Nota" },
      path: { content: "Archivo" },
      fits: { text: "Cargado entero" },
      chars: { content: "Caracteres" },
    },
    submitButton: {
      label: "Mostrar",
      loadingText: "Comprobando las reglas...",
    },
    errors: {
      validation: {
        title: "Conversación no válida",
        description: "Esto no es un ID de conversación",
      },
      network: {
        title: "Sin conexión",
        description: "Revisa tu conexión e inténtalo de nuevo",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para ver tus reglas",
      },
      forbidden: {
        title: "No permitido",
        description: "No puedes ver estas reglas",
      },
      notFound: {
        title: "No encontrada",
        description: "Esta conversación no existe",
      },
      server: {
        title: "No se cargó",
        description: "El servidor no pudo cargar las reglas",
      },
      unknown: {
        title: "No se cargó",
        description: "Ha ocurrido un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarda o descarta primero tus cambios",
      },
      conflict: {
        title: "Conflicto",
        description: "Inténtalo de nuevo",
      },
    },
    success: {
      title: "Reglas cargadas",
      description: "Estas son las reglas de esta conversación",
    },
  },
};
