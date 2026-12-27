import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Proteger ruta de Cortex",
    titleShort: "Proteger",
    dynamicTitle: "Proteger: {{path}}",
    description:
      "Configura la proteccion contra escritura de la IA para un archivo o carpeta de Cortex. Las rutas protegidas bloquean cambios de la IA o piden confirmacion en el chat.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Actualizando proteccion...",
      done: "Proteccion actualizada",
    },
    fields: {
      path: {
        label: "Ruta",
        description:
          "Ruta de archivo o carpeta de Cortex (en /memories o /documents)",
        placeholder: "/documents/rules",
      },
      protectionMode: {
        label: "Modo de proteccion",
        description:
          "Ninguno permite cambios de la IA. Confirmar pide aprobacion en el chat. Bloquear impide todos los cambios de la IA.",
      },
    },
    response: {
      path: {
        content: "Ruta",
      },
      protectionMode: {
        text: "Proteccion",
      },
    },
    modes: {
      none: "Sin proteccion",
      confirm: "Confirmar en chat",
      block: "Bloqueado para IA",
    },
    submitButton: {
      label: "Guardar proteccion",
      loadingText: "Guardando...",
    },
    errors: {
      aiForbidden:
        "Las herramientas de IA no pueden cambiar la proteccion de Cortex. Solo la persona usuaria puede hacerlo.",
      invalidPath:
        "Solo se pueden proteger archivos y carpetas en /memories o /documents.",
      validation: {
        title: "Error de validacion",
        description: "Ruta o modo de proteccion no valido",
      },
      network: {
        title: "Error de red",
        description: "Error de red al actualizar la proteccion",
      },
      unauthorized: {
        title: "No autorizado",
        description: "Inicia sesion para cambiar la proteccion de Cortex",
      },
      forbidden: {
        title: "Prohibido",
        description: "No puedes cambiar la proteccion de esta ruta",
      },
      notFound: {
        title: "No encontrado",
        description: "Ruta no encontrada",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo actualizar la proteccion",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrio un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto al actualizar la proteccion",
      },
    },
    success: {
      title: "Proteccion actualizada",
      description:
        "Se actualizo la proteccion contra escritura de la IA para esta ruta",
    },
  },
};
