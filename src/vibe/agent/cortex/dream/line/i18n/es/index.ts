import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Decidir sobre un dato ajeno",
    titleShort: "Dato ajeno",
    description:
      "Pasa a tus notas lo que decía un correo, una página o una respuesta, o quítalo.",
    tags: { cortex: "Cortex" },
    status: { loading: "Guardando...", done: "Guardado" },
    fields: {
      id: { label: "Línea" },
      choice: { label: "Qué hacer" },
    },
    choices: { fact: "Es correcto", deleted: "Quitar", open: "Deshacer" },
    buttons: {
      keep: "Sigue siendo cierto",
      outdated: "Ya no es cierto, quitar",
      adopt: "Añadir a mis notas",
      discard: "Descartar",
    },
    response: { state: { content: "Decisión" } },
    states: { fact: "Ya está en tus notas", deleted: "Quitado" },
    gone: "Esta línea ya no existe.",
    errors: {
      validation: {
        title: "Error de validación",
        description: "No se pudo guardar tu elección.",
      },
      network: {
        title: "Error de red",
        description: "No se pudo guardar tu elección.",
      },
      unauthorized: {
        title: "No autorizado",
        description: "No se pudo guardar tu elección.",
      },
      forbidden: {
        title: "Prohibido",
        description: "No se pudo guardar tu elección.",
      },
      notFound: {
        title: "No encontrado",
        description: "No se pudo guardar tu elección.",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo guardar tu elección.",
      },
      unknown: {
        title: "Error desconocido",
        description: "No se pudo guardar tu elección.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "No se pudo guardar tu elección.",
      },
      conflict: {
        title: "Conflicto",
        description: "No se pudo guardar tu elección.",
      },
    },
    success: {
      title: "Guardado",
      description:
        "Pasa a tus notas lo que decía un correo, una página o una respuesta, o quítalo.",
    },
  },
};
