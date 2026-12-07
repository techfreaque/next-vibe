import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Estimación",
  tags: { payment: "pago", estimate: "Estimaciones" },
  post: {
    title: "Marcar el presupuesto como enviado",
    titleShort: "Marcar el presupuesto como enviado",
    description: "Estimación de la marca como se envía al cliente",
    form: {
      title: "Marcar el presupuesto como enviado",
      description: "Estimación de la marca como se envía al cliente",
    },
    response: { success: "Operación completada", message: "Mensaje de Estado" },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros inválidos",
      },
      server: {
        title: "Error del servidor",
        description: "Error del servidor interno",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Ocurrió un error de red",
      },
      forbidden: { title: "Acceso denegado", description: "Acceso denegado" },
      notFound: {
        title: "No encontrado",
        description: "Estimación no encontrada",
      },
      conflict: {
        title: "Conflicto",
        description: "No puede actuar en el estado actual",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin salvar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Estimación de la marca como se envía al cliente",
    },
  },
  estimateId: {
    label: "Estimación ID",
    description: "La estimación para actuar en",
  },
  widget: {
    back: "Atrás",
    submit: "Marcar como enviado",
    sent: "Estimación marcada como enviada al cliente.",
    sendNote: "Confirme que ha enviado este presupuesto al cliente.",
  },
  share: {
    viewUrl: "Enlace para el cliente",
    emailedTo: "Enviado a",
    emailed:
      "Presupuesto enviado a {{email}} con un enlace para aceptarlo o rechazarlo en línea.",
    noEmail: "No hay correo del cliente. Copia el enlace y envíaselo tú.",
    copyLink: "Copiar enlace del cliente",
    linkCopied: "Enlace copiado",
  },
  email: {
    subject: "Presupuesto {{number}} de {{company}}",
    text: "{{company}} te ha enviado el presupuesto {{number}}.\n\nLéelo y acéptalo o recházalo en línea:\n{{url}}",
  },
};
