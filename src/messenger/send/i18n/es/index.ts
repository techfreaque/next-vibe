import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Enviar mensaje",
  titleShort: "Enviar mensaje",
  description:
    "Envía un mensaje por cualquier canal (correo, SMS, WhatsApp, Telegram)",
  category: "Mensajería",
  tag: "Enviar",

  container: {
    title: "Enviar mensaje",
    description: "Envía a través de una cuenta de mensajería configurada",
  },

  accountId: {
    label: "Cuenta de mensajería",
    description: "Cuenta desde la que enviar",
    placeholder: "Elige el UUID de la cuenta",
  },
  to: {
    label: "Destinatario",
    description: "Dirección de correo, número de teléfono o ID de chat",
    placeholder: "user@example.com o +12025551234",
  },
  toName: {
    label: "Nombre del destinatario",
    description: "Nombre visible del destinatario (opcional)",
    placeholder: "Juan Pérez",
  },
  subject: {
    label: "Asunto",
    description: "Asunto del mensaje (solo correo, opcional en otros canales)",
    placeholder: "Escribe el asunto...",
  },
  text: {
    label: "Mensaje",
    description:
      "Cuerpo en texto plano: se usa en SMS/WhatsApp/Telegram y como respaldo en correo",
    placeholder: "Escribe tu mensaje...",
  },
  html: {
    label: "Contenido HTML",
    description:
      "Cuerpo HTML (solo correo, opcional: usa el texto plano si se omite)",
    placeholder: "<p>Escribe el contenido HTML del correo...</p>",
  },
  senderName: {
    label: "Nombre del remitente",
    description: "Nombre visible del remitente (solo correo, opcional)",
    placeholder: "Tu empresa",
  },
  replyTo: {
    label: "Responder a",
    description: "Dirección de respuesta (solo correo, opcional)",
    placeholder: "support@example.com",
  },
  leadId: {
    label: "ID del lead",
    description: "Lead asociado para seguimiento (opcional)",
    placeholder: "UUID",
  },
  campaignId: {
    label: "ID de campaña",
    description: "Campaña asociada para seguimiento (opcional)",
    placeholder: "UUID",
  },

  response: {
    title: "Resultado del envío",
    description: "Resultado de la operación de envío",
    messageId: { label: "ID del mensaje" },
    accountName: { label: "Cuenta" },
    channel: { label: "Canal" },
    provider: { label: "Proveedor" },
    sentAt: { label: "Enviado el" },
  },

  errors: {
    validation: {
      title: "Error de validación",
      description: "Revisa los datos introducidos e inténtalo de nuevo",
    },
    unauthorized: {
      title: "No autorizado",
      description: "No tienes permiso para enviar mensajes",
    },
    server: {
      title: "Error del servidor",
      description: "Ha ocurrido un error interno al enviar el mensaje",
      detail: "Error al enviar: {{error}}",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ha ocurrido un error inesperado",
    },
    forbidden: {
      title: "Prohibido",
      description: "El acceso a este recurso está prohibido",
    },
    network: {
      title: "Error de red",
      description: "Ha ocurrido un error de red al enviar",
    },
    notFound: {
      title: "Cuenta no encontrada",
      description: "No se encontró la cuenta de mensajería indicada",
    },
    conflict: {
      title: "Conflicto",
      description: "La solicitud entra en conflicto con datos existentes",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
  },

  success: {
    title: "Mensaje enviado",
    description: "Tu mensaje se ha enviado correctamente",
  },
};
