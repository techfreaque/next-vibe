import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Presupuestos",
  tags: {
    payment: "pago",
    estimate: "presupuesto",
  },
  post: {
    title: "Rechazar presupuesto",
    titleShort: "Rechazar presupuesto",
    description: "Rechaza el presupuesto y explica el motivo al proveedor",
    response: {
      status: "Estado",
      declineReason: "Motivo",
      declinedAt: "Rechazado el",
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
      accepted:
        "Este presupuesto ya fue aceptado. Para cambiar el pedido, contacta con el proveedor.",
      expired: "Este presupuesto ha caducado. No hace falta rechazarlo.",
    },
    success: {
      title: "Presupuesto rechazado",
      description: "Gracias por avisarnos.",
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
  reason: {
    label: "¿Por qué lo rechazas?",
    description: "Un motivo breve ayuda al proveedor a mejorar su oferta",
    placeholder: "El precio supera nuestro presupuesto",
  },
  widget: {
    intro:
      "Cuéntanos brevemente por qué. El proveedor verá tu respuesta al momento.",
    submit: "Rechazar presupuesto",
    cancel: "Volver",
    doneTitle: "Presupuesto rechazado",
    doneDescription:
      "Gracias por responder. El proveedor recibirá el motivo del rechazo.",
  },
};
