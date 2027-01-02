import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    streaming: "Streaming",
  },
  post: {
    title: "Cancelar AI Stream",
    titleShort: "Cancelar flujo",
    description: "Cancelar una respuesta de streaming AI activa",
    container: {
      title: "Cancelar flujo",
      description: "Detenga un flujo AI activo para un hilo",
    },
    form: {
      title: "Cancelar flujo",
      description: "Indica el ID del hilo para cancelar su flujo activo",
    },
    threadId: {
      label: "ID del hilo",
      description: "ID del hilo cuyo flujo para cancelar",
    },
    messageId: {
      label: "ID del mensaje",
      description:
        "El mensaje cuya respuesta quieres detener, aunque todavía no haya empezado",
    },
    runId: {
      label: "ID de la respuesta",
      description:
        "Detiene solo esta respuesta. Una respuesta más reciente del mismo chat continúa",
    },
    pageLeft: {
      label: "Página abandonada",
      description:
        "Se cierra la página de un chat de incógnito: detiene su respuesta si ninguna página vuelve a mostrar el chat enseguida",
    },
    withdraw: {
      label: "Retirar",
      description:
        "Retira el mensaje: si llega más tarde, no se guarda ni se responde. Las respuestas en curso continúan",
    },
    response: {
      title: "Cancelar Resultado",
      description: "Resultado de la operación de cancelación",
      cancelled: "Si se encontró un flujo activo y se canceló",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Datos de solicitud de cancelación inválidos",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Autenticación necesaria para cancelar los flujos",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Sólo puedes cancelar tus propios flujos",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró la conversación",
      },
      server: {
        title: "Error del servidor",
        description: "Fallado para cancelar el flujo",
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
        description: "Conflicto al cancelar el flujo",
      },
    },
    success: {
      title: "Corriente cancelada",
      description: "El flujo AI ha sido cancelado con éxito",
    },
  },
};
