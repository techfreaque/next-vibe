import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Proteger ruta de Cortex",
    titleShort: "Proteger",
    dynamicTitle: "Proteger: {{path}}",
    description:
      "Configura la protección contra escritura de la IA para un archivo o carpeta de Cortex. Las rutas protegidas bloquean cambios de la IA o piden confirmacion en el chat.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Actualizando protección...",
      done: "Protección actualizada",
    },
    fields: {
      path: {
        label: "Ruta",
        description:
          "Ruta de archivo o carpeta de Cortex (en /memories o /documents)",
        placeholder: "/documents/rules",
      },
      protectionMode: {
        label: "Modo de protección",
        description:
          "Ninguno permite cambios de la IA. Confirmar pide aprobacion en el chat. Bloquear impide todos los cambios de la IA.",
      },
    },
    response: {
      path: {
        content: "Ruta",
      },
      protectionMode: {
        text: "Protección",
      },
    },
    modes: {
      none: "Sin protección",
      confirm: "Confirmar en chat",
      block: "Bloqueado para IA",
    },
    submitButton: {
      label: "Guardar protección",
      loadingText: "Guardando...",
    },
    errors: {
      invalidPath:
        "Solo se pueden proteger archivos y carpetas en /memories o /documents.",
      validation: {
        title: "Error de validación",
        description: "Ruta o modo de protección no válido",
      },
      network: {
        title: "Error de red",
        description: "Error de red al actualizar la protección",
      },
      unauthorized: {
        title: "No autorizado",
        description: "Inicia sesión para cambiar la protección de Cortex",
      },
      forbidden: {
        title: "Prohibido",
        description: "No puedes cambiar la protección de esta ruta",
      },
      notFound: {
        title: "No encontrado",
        description: "Ruta no encontrada",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo actualizar la protección",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto al actualizar la protección",
      },
    },
    success: {
      title: "Protección actualizada",
      description:
        "Se actualizó la protección contra escritura de la IA para esta ruta",
    },
  },
};
