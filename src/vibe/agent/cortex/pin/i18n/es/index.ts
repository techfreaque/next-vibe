import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Usar un archivo de memoria como regla en todos los chats",
    titleShort: "Fijar",
    dynamicTitle: "Usar {{path}} como regla en todos los chats",
    unpinTitle: "Dejar de usar {{path}} como regla en todos los chats",
    description:
      "Carga un archivo de memoria como regla en cada conversación, o deja de hacerlo. No hace falta escribir ninguna cabecera en el archivo.",
    tags: { cortex: "Cortex" },
    status: { loading: "Guardando...", done: "Guardado" },
    fields: {
      path: {
        label: "Archivo",
        description: "Archivo dentro de /memories",
        placeholder: "/memories/context/preferences.md",
      },
      pinned: {
        label: "Cargar en cada conversación",
        description:
          "Activado: el archivo es una regla en cada conversación. Desactivado: sigue guardado, pero ya no es una regla.",
      },
    },
    response: {
      path: { content: "Archivo" },
      pinned: { text: "Fijado" },
      pinFits: { text: "Cabe en el prompt" },
      note: { content: "Nota sobre la fijación" },
    },
    submitButton: {
      label: "Guardar",
      loadingText: "Guardando...",
    },
    errors: {
      invalidPath: "Solo se pueden fijar archivos dentro de /memories.",
      validation: {
        title: "Archivo no válido",
        description: "Esta ruta no se puede fijar",
      },
      network: {
        title: "Sin conexión",
        description: "El cambio no se guardó. Revisa tu conexión.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para cambiar tus reglas",
      },
      forbidden: {
        title: "No permitido",
        description: "No puedes cambiar este archivo",
      },
      notFound: {
        title: "Archivo no encontrado",
        description: "No hay ningún archivo en esta ruta",
      },
      server: {
        title: "No se guardó",
        description: "El servidor no pudo guardar el cambio",
      },
      unknown: {
        title: "No se guardó",
        description: "Ha ocurrido un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarda o descarta primero tus cambios",
      },
      conflict: {
        title: "Conflicto",
        description: "El archivo cambió al mismo tiempo. Inténtalo de nuevo.",
      },
    },
    success: {
      title: "Guardado",
      description: "El cambio vale desde el próximo mensaje",
    },
  },
};
