import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Conversaciones",
  },
  patch: {
    title: "Renombrar hilo",
    titleShort: "Renombrar hilo",
    description: "Actualizar el título y la vista previa de un hilo de chat",
    container: {
      title: "Renombrar hilo",
      description: "Establecer un nuevo título o vista previa para el hilo",
    },
    threadId: {
      label: "ID del hilo",
      description: "ID del hilo para renombrar",
    },
    threadTitle: {
      label: "Título",
      description: "Nuevo título para el hilo",
      placeholder: "Escribe el título del hilo...",
    },
    preview: {
      label: "Vista previa",
      description: "Descripción corta o texto de vista previa para el hilo",
      placeholder: "Escribe el texto de vista previa...",
    },
    userRequested: {
      label: "Título pedido por el usuario",
      description:
        "Pon true solo si el usuario pidió expresamente este título o le puso nombre al hilo en este chat. El título se queda así hasta que el usuario pida otro. Omítelo en los títulos que elijas tú.",
    },
    response: {
      threadId: {
        content: "ID del hilo",
      },
      title: {
        content: "Título",
      },
      preview: {
        content: "Vista previa",
      },
      updatedAt: {
        content: "Actualizado en",
      },
      note: {
        content: "Nota",
      },
    },
    errors: {
      validation: {
        title: "Entrada inválida",
        description:
          "Comprueba que threadId sea un UUID válido y que hayas indicado al menos un campo",
        noActiveThread: "No hay hilo activo en el contexto de flujo",
        folderUnresolved: "No podría resolver la carpeta del hilo",
        titleRequired:
          "Esta conversación todavía no tiene título. Envía un título.",
      },
      unauthorized: {
        title: "Sin iniciar sesión",
        description: "Inicia sesión para renombrar hilos",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para renombrar este hilo.",
      },
      notFound: {
        title: "No se encontró la conversación",
        description: "No existe ningún hilo con este ID",
        detail: "Pan no encontrado: {{threadId}}",
      },
      server: {
        title: "Error del servidor",
        description: "Failed para renombrar el hilo",
        detail: "Error del servidor: {{error}}",
      },
      network: {
        title: "Error de red",
        description: "No podía llegar al servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Algo salió mal",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin salvar",
      },
      conflict: {
        title: "Conflicto",
        description: "El hilo fue modificado por otra persona",
        titleSetByUser:
          "Este título lo eligió el usuario. Mantenlo. Cámbialo solo cuando el usuario pida un título nuevo, y entonces pon userRequested en true.",
      },
    },
    unchanged: {
      kept: "No ha cambiado nada: no llegó ningún título ni texto de vista previa nuevo. El título sigue siendo «{{title}}».",
      untitled:
        "No ha cambiado nada: no llegó ningún título y esta conversación aún no tiene uno.",
    },
    success: {
      title: "Thread renombrado",
      description: "El título de hilo y la vista previa han sido actualizados",
    },
    backButton: {
      label: "Cancelar",
    },
    submitButton: {
      label: "Guardar",
      loadingText: "Salvando...",
    },
    dynamicTitle: "Renombrar hilo: {{title}}",
  },
};
