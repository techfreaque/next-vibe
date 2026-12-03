import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Revisar un reembolso de Stripe",
  titleShort: "Reembolso",
  description:
    "Busca el pago, elige entre un importe parcial y el saldo restante, y revisa el reembolso antes de emitirlo.",
  category: "Reembolsos de pago",

  tags: {
    refund: "reembolso",
    transaction: "transacción",
  },

  success: {
    created: "Reembolso procesado con éxito",
  },

  reason: {
    requestedByCustomer: "Solicitud de cliente",
  },

  form: {
    title: "Formulario de reembolso",
    description: "Ingrese los detalles de reembolso",
    fields: {
      transactionId: {
        label: "Transacción ID",
        description: "ID de la transacción para reembolsar",
        placeholder: "Introducir transacción ID",
      },
      amount: {
        label: "Monto de reembolso",
        description:
          "Reembolso parcial opcional en la moneda de la transacción",
        placeholder: "Ingrese la cantidad",
      },
      reason: {
        label: "Reembolso de la razón",
        description: "Razones para el reembolso",
        placeholder: "Introducir razón",
      },
      metadata: {
        label: "Metadatos",
        description: "Metadatos de reembolso adicionales",
        placeholder: "Ingrese metadatos como JSON",
      },
    },
  },

  widget: {
    transactionDetails: "Transacción guardada",
    customerEmail: "Email del cliente",
    customerId: "Cliente ID",
    originalAmount: "Cargo original",
    chooseTransaction: "Buscar un pago",
    enterTransaction:
      "Abre un pago en Transacciones para revisar el cargo y el importe del reembolso.",
    transactionDate: "Fecha del cargo",
    lookupLoading: "Cargando la transacción guardada",
    transactionMissing: "Transacción no encontrada",
    lookupFailed: "No se pudo cargar la transacción",
    retryLookup: "Reintentar la búsqueda",
    amountExceedsCharge:
      "Introduce un importe que no supere el cargo original.",
    confirmRemaining: "Stripe reembolsará el saldo pendiente en {{currency}}.",
    confirmAmount: "Reembolso parcial: {{amount}} ({{currency}}).",
    title: "Revisión Stripe reembolso",
    amountHelp:
      "Introduce el importe del reembolso parcial. Para devolver todo lo que queda, elige «Revisar el saldo restante».",
    review: "Revisar reembolso parcial",
    reviewRemaining: "Revisar el saldo restante",
    reasonRequired: "Indica el motivo del reembolso.",
    validPartialAmount:
      "Introduce un importe positivo con dos decimales como máximo.",
    confirmTitle: "Confirme el reembolso de Stripe",
    confirmDescription:
      "Stripe reembolsará el pago de {{email}}. Esta acción devuelve fondos.",
    confirm: "Reembolso de emisión",
    cancel: "Cancelar",
  },

  post: {
    title: "Reembolso del proceso",
    description: "Procesar un reembolso de pago",
    response: {
      success: "Reembolso procesado con éxito",
      message: "Mensaje de Estado",
      refund: {
        title: "Detalles del reembolso",
        description: "Información de reembolso procesada",
        id: "Reembolso ID",
        userId: "Usuario ID",
        transactionId: "Transacción ID",
        stripeRefundId: "Stripe Reembolso ID",
        amount: "Monto de reembolso",
        currency: "Moneda",
        status: "Estado de los reembolsos",
        reason: "Reembolso de la razón",
        createdAt: "Creado en",
        updatedAt: "Actualizado en",
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de reembolso inválidos",
        ineligible: "Esta transacción es ineligible para un reembolso Stripe.",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Permiso denegado",
      },
      notFound: {
        detail: "No se encontró ninguna transacción con id {{transactionId}}",
        title: "No encontrado",
        description: "Transacción no encontrada",
      },
      server: {
        detail: "No podía procesar el reembolso: {{error}}",
        noPaymentIntent:
          "Esta transacción no tiene pago Stripe vinculado, por lo que no puede ser reembolsado",
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      network: {
        title: "Error de red",
        description: "Error de conexión de red",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto de reembolso detectado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin salvar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Reembolso procesado con éxito",
    },
  },
};
