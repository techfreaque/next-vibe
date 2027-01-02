import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Posición",
    section: "Apartado",
    unit: "Unidad",
  },
  category: "Presupuestos",
  tags: {
    payment: "pago",
    estimate: "presupuesto",
  },
  get: {
    title: "Tu presupuesto",
    titleShort: "Presupuesto",
    description: "Lee el presupuesto y acéptalo o recházalo en línea",
    response: {
      id: "ID del presupuesto",
      estimateNumber: "N.º de presupuesto",
      status: "Estado",
      canRespond: "Pendiente de tu respuesta",
      companyName: "De",
      companyEmail: "Correo de contacto",
      customerName: "Para",
      title: "Asunto",
      currency: "Moneda",
      validUntil: "Válido hasta",
      sentAt: "Enviado el",
      notes: "Notas",
      terms: "Condiciones",
      subtotal: "Base imponible",
      taxAmount: "IVA",
      total: "Total",
      acceptedName: "Aceptado por",
      acceptedAt: "Aceptado el",
      declineReason: "Motivo del rechazo",
      declinedAt: "Rechazado el",
      lineId: "ID de línea",
      lineDescription: "Concepto",
      quantity: "Cant.",
      unitPrice: "Precio unitario",
      taxRate: "Tipo de IVA",
      lineTotal: "Importe",
    },
    errors: {
      unauthorized: {
        title: "Inicio de sesión necesario",
        description: "Esta acción requiere iniciar sesión",
      },
      validation: {
        title: "Revisa los datos",
        description: "Faltan campos o no son válidos",
      },
      server: {
        title: "Error del servidor",
        description:
          "Algo falló de nuestro lado. Inténtalo de nuevo en un minuto",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió algo inesperado",
      },
      network: {
        title: "Problema de conexión",
        description: "Revisa tu conexión a internet e inténtalo de nuevo",
      },
      forbidden: {
        title: "Enlace no válido",
        description:
          "Este enlace del presupuesto es incorrecto o está incompleto. Usa el enlace del correo",
      },
      notFound: {
        title: "Presupuesto no encontrado",
        description: "Este presupuesto no existe o aún no se ha enviado",
      },
      conflict: {
        title: "Presupuesto ya respondido",
        description: "Este presupuesto ya no se puede cambiar",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios que no se han guardado",
      },
    },
    success: {
      title: "Presupuesto",
      description: "Tu presupuesto",
    },
  },
  estimateId: {
    label: "Presupuesto",
    description: "El presupuesto que abre este enlace",
  },
  token: {
    label: "Código de acceso",
    description: "El código del enlace en el correo del presupuesto",
  },
  widget: {
    submit: "Abrir presupuesto",
    quote: "Presupuesto",
    preparedFor: "Para",
    respondHint:
      "Acepta el presupuesto para confirmar el pedido, o recházalo y dinos por qué.",
    accept: "Aceptar presupuesto",
    decline: "Rechazar",
    accepted: "Has aceptado este presupuesto.",
    acceptedBy: "Aceptado por {{name}} el {{date}}.",
    declined: "Has rechazado este presupuesto.",
    declinedOn: "Rechazado el {{date}}.",
    expired: "Este presupuesto ha caducado.",
    expiredContact: "¿Necesitas uno nuevo? Escribe a {{email}}.",
  },
};
