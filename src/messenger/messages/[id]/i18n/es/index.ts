import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Correos",
  tags: {
    emails: "Correos",
  },
  title: "Detalle del correo",
  titleShort: "Detalle del correo",
  description: "Obtiene un correo individual por su identificador único",
  container: {
    title: "Detalles del correo",
    description: "Consulta la información detallada de un correo concreto",
  },
  fields: {
    id: {
      label: "ID del correo",
      description: "Identificador único del correo a consultar",
    },
  },
  response: {
    email: {
      title: "Detalles del correo",
      description: "Información completa del correo solicitado",
      id: "ID del correo",
      subject: "Asunto",
      recipientEmail: "Correo del destinatario",
      recipientName: "Nombre del destinatario",
      senderEmail: "Correo del remitente",
      senderName: "Nombre del remitente",
      type: "Tipo de correo",
      status: "Estado",
      templateName: "Nombre de plantilla",
      emailProvider: "Proveedor de correo",
      externalId: "ID externo",
      sentAt: "Enviado el",
      deliveredAt: "Entregado el",
      openedAt: "Abierto el",
      clickedAt: "Clic el",
      retryCount: "Número de reintentos",
      error: "Mensaje de error",
      userId: "ID de usuario",
      leadId: "ID de lead",
      createdAt: "Creado el",
      updatedAt: "Actualizado el",
    },
  },
  get: {
    errors: {
      validation: {
        title: "Error de validación",
        description: "El ID de correo proporcionado no es válido",
      },
      unauthorized: {
        title: "No autorizado",
        description: "Debes iniciar sesión para ver los detalles del correo",
      },
      not_found: {
        title: "Correo no encontrado",
        description: "No se encontró ningún correo con el ID indicado",
      },
      forbidden: {
        title: "Prohibido",
        description: "No tienes permiso para ver este correo",
      },
      server: {
        title: "Error del servidor",
        description: "Ha ocurrido un error interno al obtener el correo",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ha ocurrido un error inesperado",
      },
    },
  },
  errors: {
    validation: {
      title: "Error de validación",
      description: "El ID de correo proporcionado no es válido",
    },
    unauthorized: {
      title: "No autorizado",
      description: "Debes iniciar sesión para ver los detalles del correo",
    },
    notFound: {
      title: "Correo no encontrado",
      description: "No se encontró ningún correo con el ID indicado",
    },
    forbidden: {
      title: "Prohibido",
      description: "No tienes permiso para ver este correo",
    },
    server: {
      title: "Error del servidor",
      description: "Ha ocurrido un error interno al obtener el correo",
    },
    conflict: {
      title: "Error de conflicto",
      description:
        "Ha ocurrido un conflicto al procesar la solicitud del correo",
    },
    network: {
      title: "Error de red",
      description: "Ha ocurrido un error de red al obtener el correo",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Hay cambios sin guardar",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ha ocurrido un error inesperado",
    },
  },
  success: {
    title: "Correo cargado",
    description: "Detalles del correo obtenidos correctamente",
  },
  widget: {
    parties: "Participantes",
    to: "Para",
    from: "De",
    timestamps: "Marcas de tiempo",
    sentAt: "Enviado el",
    deliveredAt: "Entregado el",
    openedAt: "Abierto el",
    clickedAt: "Clic el",
    technical: "Detalles técnicos",
    template: "Plantilla",
    provider: "Proveedor",
    externalId: "ID externo",
    retryCount: "Reintentos",
    error: "Error",
    associations: "Asociaciones",
    lead: "Lead",
    user: "Usuario",
    notFound: "Correo no encontrado",
  },
  enums: {
    status: {
      pending: "Pendiente",
      sent: "Enviado",
      delivered: "Entregado",
      opened: "Abierto",
      clicked: "Con clic",
      bounced: "Rebotado",
      failed: "Fallido",
      unsubscribed: "Dado de baja",
    },
    type: {
      transactional: "Transaccional",
      marketing: "Marketing",
      notification: "Notificación",
      system: "Sistema",
      leadCampaign: "Campaña de leads",
      userCommunication: "Comunicación de usuario",
    },
    provider: {
      resend: "Resend",
      sendgrid: "SendGrid",
      mailgun: "Mailgun",
      ses: "Amazon SES",
      smtp: "SMTP",
      mailjet: "Mailjet",
      postmark: "Postmark",
      other: "Otro",
    },
  },
};
