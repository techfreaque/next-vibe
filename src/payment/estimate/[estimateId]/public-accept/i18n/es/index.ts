import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Presupuestos",
  tags: {
    payment: "pago",
    estimate: "presupuesto",
  },
  post: {
    title: "Aceptar presupuesto",
    titleShort: "Aceptar presupuesto",
    description:
      "Acepta el presupuesto con tu nombre completo. Equivale a hacer el pedido.",
    response: {
      status: "Estado",
      acceptedName: "Aceptado por",
      acceptedAt: "Aceptado el",
      orderNumber: "N.º de pedido",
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
      declined: "Este presupuesto fue rechazado y ya no se puede aceptar.",
      expired: "Este presupuesto ha caducado y ya no se puede aceptar.",
    },
    success: {
      title: "Presupuesto aceptado",
      description: "Gracias. Tu pedido está confirmado.",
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
  name: {
    label: "Tu nombre completo",
    description: "Sirve como tu firma en este presupuesto",
    placeholder: "Ana García",
  },
  confirmTerms: {
    label: "Acepto el presupuesto y sus condiciones",
    description: "Aceptar supone un pedido en firme a los precios indicados",
  },
  widget: {
    intro:
      "Escribe tu nombre completo como firma. Aceptar supone un pedido en firme a los precios indicados.",
    submit: "Aceptar y pedir",
    cancel: "Volver",
    doneTitle: "Presupuesto aceptado",
    doneBy: "Aceptado por {{name}} el {{date}}. Gracias.",
    doneDescription: "Gracias. Tu pedido está confirmado.",
    orderNumber: "N.º de pedido: {{number}}",
  },
};
