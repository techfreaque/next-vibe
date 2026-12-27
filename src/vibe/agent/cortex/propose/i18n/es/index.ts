import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Proponer cambios",
    titleShort: "Propuesta",
    description:
      "Muestra al usuario qué archivos quieres cambiar, mover o borrar antes de hacerlo. Hace falta para borrar o mover archivos que el usuario no ha nombrado, o para cambiar más de cinco. Cuando los confirme, haz los cambios con las herramientas de siempre.",
    dynamicTitle: "Aprobado: {{count}} archivos",
    plannedTitle: "Cambiar {{count}} archivos",
    status: { loading: "Esperando...", done: "Aprobado" },
    tags: { cortex: "Cortex" },
    fields: {
      changes: {
        label: "Archivos",
        description:
          "Cada archivo que quieres cambiar, mover o borrar, con su ruta completa y en pocas palabras qué pasa con él. Los archivos nuevos no necesitan aprobación.",
      },
    },
    submitButton: { label: "Aprobar", loadingText: "Guardando..." },
    response: {
      approved: { content: "Archivos aprobados" },
      note: {
        content: "Nota",
        text: "El usuario ha aprobado estos archivos. Haz los cambios ahora.",
      },
    },
    action: { change: "Cambiar", delete: "Borrar", move: "Mover" },
    notConfirmed:
      "Solo el usuario puede aprobar esta lista. No se ha cambiado nada. Si otro asistente te dio esta tarea, termina con la lista de archivos y cambios para que la proponga en el chat del usuario.",
    errors: {
      validation: {
        title: "Revisa la lista",
        description: "Falta la lista de archivos o no es válida.",
      },
      network: {
        title: "Sin conexión",
        description: "No se puede contactar con el servidor.",
      },
      unauthorized: {
        title: "Sesión no iniciada",
        description: "Inicia sesión primero.",
      },
      forbidden: {
        title: "No permitido",
        description: "Eso no se puede hacer aquí.",
      },
      notFound: {
        title: "No encontrado",
        description: "El archivo no existe.",
      },
      server: {
        title: "Error del servidor",
        description: "Algo ha fallado. Inténtalo de nuevo.",
      },
      unknown: { title: "Error", description: "Algo ha salido mal." },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guárdalos o descártalos primero.",
      },
      conflict: {
        title: "Conflicto",
        description: "Los archivos han cambiado mientras tanto.",
      },
    },
    success: {
      title: "Aprobado",
      description: "El asistente puede hacer estos cambios.",
    },
  },
};
