import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturación",
  tags: {
    payment: "pago",
    invoice: "factura",
    ar: "ar",
  },
  post: {
    title: "Anular factura",
    titleShort: "Anular factura",
    description:
      "Anula un borrador o una factura pendiente de cobro. Si existe un asiento contable, se revierte. Las facturas pagadas quedan excluidas.",
    form: {
      title: "Anular factura",
      description: "Esta acción no se puede deshacer.",
    },
    response: {
      success: "Factura anulada",
      message: "Mensaje de estado",
    },
    errors: {
      openingItem:
        "Esta factura viene de la importación de saldos de apertura. Revierte esa importación o ciérrala con una nota de crédito o un ajuste al cobrar.",
      appliedPayments:
        "No se puede anular una factura con pagos o abonos aplicados.",
      reversalPosting:
        "Antes de anular, comprueba el asiento original y que el periodo contable esté abierto.",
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
        description: "Ocurrió un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Ocurrió un error de red",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes acceso",
      },
      notFound: {
        title: "No encontrado",
        description: "Factura no encontrada",
      },
      conflict: {
        title: "No puedo votar.",
        description: "Las facturas pagadas no pueden ser anuladas",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Se ha anulado la factura",
    },
  },
  invoiceId: {
    label: "ID de factura",
    description: "ID de la factura que quieres anular",
    placeholder: "Introduce el ID de la factura",
  },
  widget: {
    customerAfter:
      "Tu cliente no recibe ningún correo ni documento nuevo. Si compartiste el enlace, allí verá la factura anulada. Si ya enviaste una copia, avísale de que no tiene que pagarla.",
    invoice: "Factura",
    total: "Total de la factura",
    customer: "Cliente",
    openInvoice: "Abrir factura",
    retry: "Reintentar",
    loading: "Cargando la factura…",
    unavailable: "Factura no disponible",
    reversal:
      "Un asiento de reversión con fecha de hoy salda el importe pendiente.",
    cancelOnly: "La factura se cancelará.",
    ineligible:
      "Puedes anular un borrador o una factura impagada sin pagos ni abonos aplicados.",
    back: "Atrás",
    submit: "Anular factura",
    warning: "La factura se anulará de forma definitiva.",
    confirm: "Anular factura",
    voided: "Factura anulada",
    backToList: "Volver a las facturas",
  },
};
