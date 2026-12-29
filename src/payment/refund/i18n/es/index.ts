import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  opsMail: {
    refunded: "Se confirmó un reembolso de {{amount}}.",
    disputed: "Se registró una disputa de tarjeta por {{amount}}.",
    action: "Qué hacer",
    disputeNext: "Revisa la disputa y el plazo para responder.",
    noticeNext: "Comprueba si la persona recibió el aviso.",
    done: "El reembolso está registrado. No hace falta hacer nada más.",
    trigger: "Motivo del aviso",
    provider: "Proveedor",
    amount: "Importe",
    fees: "Comisiones de procesamiento originales retenidas",
    disputeFees: "Comisiones por alerta del emisor y disputa",
    providerReason: "Motivo indicado por el proveedor",
    risk: "Riesgo",
    signals: "Señales",
    hold: "Motivo de la decisión sobre la retención",
    customerMail: "Correo al cliente",
    reference: "Referencia",
    payment: "Pago",
    case: "Caso",
    dossier: "Expediente",
    unavailable: "no disponible",
    none: "sin registros",
    issuerDispute: "disputa del emisor de la tarjeta",
    manual: "reembolso preventivo por administración",
    blockedCard:
      "reembolso automático tras detectar una cuenta vinculada a una tarjeta bloqueada",
    riskRule: "reembolso automático por una regla de riesgo",
    issuerAlert: "reembolso automático tras una alerta del emisor",
    automatic: "reembolso automático del proveedor",
    admin: "reembolso por administración",
    duplicate:
      "reembolso automático de un pago duplicado al cambiar de tarjeta",
    standard: "reembolso del proveedor",
    flagged:
      "Reembolso automático: el emisor o el cliente señaló {{payment}} en el centro de resoluciones",
    thisPayment: "este pago",
    otherPayment: "el pago {{id}} del mismo cliente",
    sent: "enviado",
    pending: "pendiente",
    unconfirmed: "sin confirmar",
    providerUnknown: "entrega del proveedor desconocida",
    notSent: "no enviado",
  },
  title: "Revisar un reembolso",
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
    description: "Introduce los datos del reembolso",
    fields: {
      transactionId: {
        label: "ID de transacción",
        description: "ID de la transacción a reembolsar",
        placeholder: "Introduce el ID de transacción",
      },
      amount: {
        label: "Importe del reembolso",
        description:
          "Reembolso parcial opcional en la moneda de la transacción",
        placeholder: "Introduce el importe",
      },
      reason: {
        label: "Motivo del reembolso",
        description: "Motivo del reembolso",
        placeholder: "Introduce el motivo",
      },
      confirmationId: {
        label: "ID de confirmación",
        description:
          "Si no hubo respuesta, repite la solicitud con el mismo ID: el reembolso se hace una sola vez.",
      },
      metadata: {
        label: "Metadatos",
        description: "Metadatos adicionales del reembolso",
        placeholder: "Introduce metadatos en JSON",
      },
    },
  },

  widget: {
    credits:
      "Los créditos disponibles de este pago se retiran en proporción al reembolso. Los créditos ya usados quedan registrados para su revisión.",
    fee: "El proveedor conserva la comisión original de procesamiento.",
    feeAmount: "El proveedor conserva la comisión original de {{amount}}.",
    endSubscription: "Dar de baja esta suscripción ahora",
    subscriptionEnds: "La suscripción termina de inmediato.",
    subscriptionStays: "La suscripción sigue como está.",
    fullOnly:
      "Whop puede devolver el saldo restante en la moneda que pagó el cliente. Para devolver parte del saldo, la moneda del cobro y de la liquidación deben coincidir.",
    cryptoManual:
      "Devuelve los pagos de NOWPayments manualmente. Registra el pago contra la nota de crédito con Reembolso de factura (invoice-refund).",
    whopUnavailable:
      "Whop no confirmó el reembolso. Comprueba el pago antes de volver a intentarlo.",
    refundChanged:
      "El reembolso cambió o sigue pendiente. Comprueba el pago y vuelve a revisarlo.",
    whopUnclearStatus: "Reembolso sin confirmar",
    whopUnclear:
      "Whop aún no ha confirmado si emitió este reembolso. Revisa el pago en Whop antes de continuar. Si repites esta solicitud, solo se comprobará su estado.",
    whopPending:
      "Whop aún no ha confirmado el reembolso. Comprueba su estado antes de emitir otro.",
    transactionDetails: "Transacción guardada",
    customerEmail: "Email del cliente",
    customerId: "ID de cliente",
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
      "Introduce un importe que no supere el saldo pendiente.",
    confirmAmount: "Importe a devolver {{amount}} ({{currency}}).",
    title: "Revisar un reembolso",
    amountHelp:
      "Introduce el importe del reembolso parcial. Para devolver todo lo que queda, elige «Revisar el saldo restante».",
    review: "Revisar reembolso parcial",
    reviewRemaining: "Revisar el saldo restante",
    reasonRequired: "Indica el motivo del reembolso.",
    validPartialAmount:
      "Introduce un importe positivo con dos decimales como máximo.",
    confirmTitle: "Confirmar reembolso",
    confirmDescription:
      "Devuelve el dinero de {{email}} al método de pago original.",
    confirm: "Emitir reembolso",
    cancel: "Cancelar",
  },

  post: {
    title: "Procesar reembolso",
    description: "Procesa un reembolso de pago",
    response: {
      success: "Reembolso procesado correctamente",
      message: "Mensaje de estado",
      refund: {
        title: "Detalles del reembolso",
        description: "Información del reembolso procesado",
        id: "ID de reembolso",
        userId: "ID de usuario",
        transactionId: "ID de transacción",
        stripeRefundId: "ID de reembolso de Stripe",
        amount: "Importe del reembolso",
        currency: "Moneda",
        status: "Estado del reembolso",
        reason: "Motivo del reembolso",
        createdAt: "Creado el",
        updatedAt: "Actualizado el",
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de reembolso no válidos",
        ineligible: "Esta transacción no admite reembolsos.",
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
        detail: "No se pudo procesar el reembolso: {{error}}",
        noPaymentIntent:
          "Esta transacción no tiene ningún pago de Stripe vinculado, así que no se puede reembolsar",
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
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Reembolso procesado correctamente",
    },
  },
};
