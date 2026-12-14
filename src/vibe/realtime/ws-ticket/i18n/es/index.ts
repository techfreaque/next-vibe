import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    realtime: "Tiempo real",
  },
  wsTicket: {
    post: {
      title: "Ticket de WebSocket",
      titleShort: "Ticket WS",
      description:
        "Emite un ticket de un solo uso, válido 60 segundos, con el que este navegador abre su conexión en tiempo real cuando su solicitud no lleva cookies.",
      reason: {
        label: "Motivo",
        description: "Por qué la página pide un ticket",
      },
      ticket: {
        label: "Ticket",
        description: "Credencial de un solo uso para la URL del socket",
      },
      expiresInSeconds: {
        label: "Válido (segundos)",
        description: "Segundos hasta que caduca el ticket",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "La solicitud no es válida",
        },
        unauthorized: {
          title: "No autorizado",
          description: "Se requiere autenticación",
        },
        internal: {
          title: "Error de ticket",
          description: "No se pudo emitir el ticket",
        },
        forbidden: {
          title: "Prohibido",
          description: "No puedes solicitar un ticket",
        },
        notFound: {
          title: "No encontrado",
          description: "No encontrado",
        },
        network: {
          title: "Error de red",
          description: "No se pudo alcanzar el endpoint de tickets",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        unsaved: {
          title: "Cambios sin guardar",
          description: "Hay cambios sin guardar",
        },
        conflict: {
          title: "Conflicto",
          description: "Conflicto detectado",
        },
      },
      success: {
        title: "Ticket emitido",
        description: "El ticket del socket está listo para una conexión",
      },
    },
  },
};
