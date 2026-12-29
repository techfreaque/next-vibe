import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Presupuesto",
  tags: { payment: "pago", estimate: "presupuesto" },
  post: {
    title: "Enviar el presupuesto o registrar el envío",
    titleShort: "Enviar presupuesto",
    description:
      "Envía el presupuesto al cliente por correo o indica que ya lo has enviado por tu cuenta.",
    form: {
      title: "Enviar presupuesto",
      description:
        "Envía el presupuesto al cliente por correo o indica que ya lo has enviado por tu cuenta.",
    },
    response: { success: "Operación completada", message: "Mensaje de estado" },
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
        description: "Presupuesto no encontrado",
      },
      conflict: {
        title: "Conflicto",
        description: "Esta acción no está disponible en el estado actual",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Presupuesto enviado",
      description: "Presupuesto enviado",
    },
  },
  estimateId: {
    label: "ID del presupuesto",
    description: "Presupuesto que quieres enviar.",
  },
  widget: {
    markOnly: "Marcar como enviado, sin correo",
    back: "Atrás",
    submit: "Enviar por correo",
    sent: "Presupuesto enviado",
    sendNote:
      "El cliente recibe un enlace para leer el presupuesto y aceptarlo o rechazarlo en línea. Después ya no se puede modificar.",
  },
  share: {
    emailFailed:
      "El presupuesto figura como enviado, pero el correo no ha salido. Copia el enlace y envíalo tú.",
    emailTo: "Enviar a",
    viewUrl: "Enlace para el cliente",
    emailedTo: "Enviado a",
    emailed:
      "Presupuesto enviado a {{email}} con un enlace para aceptarlo o rechazarlo en línea.",
    noEmail:
      "No se ha enviado ningún correo. Copia el enlace si el cliente tiene que responder en línea.",
    copyLink: "Copiar enlace del cliente",
    linkCopied: "Enlace copiado",
  },
  email: {
    subject: "Presupuesto {{number}} de {{company}}",
    text: "{{company}} te ha enviado el presupuesto {{number}}.\n\nLéelo y acéptalo o recházalo en línea:\n{{url}}",
  },
};
