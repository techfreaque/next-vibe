import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Anular el pago",
  description:
    "Para dinero devuelto o un pago registrado por error. La factura vuelve a quedar pendiente. La contabilidad conserva ambos asientos.",
  invoiceId: "Referencia de la factura",
  entryId: "Asiento",
  date: "Anular con fecha",
  reason: "¿Por qué?",
  reasonPlaceholder: "Por ejemplo, el banco devolvió el pago",
  datePlaceholder: "Hoy",
  viewInvoice: "Ver factura",
  reversal: "Contraasiento",
  originalDate: "Pagado el",
  receiptAmount: "Importe",
  postingStatus: "Estado del asiento",
  viewReversal: "Ver contraasiento",
  cancel: "Cancelar",
  confirmTitle: "¿Anular este pago?",
  confirm: "Anular el pago",
  success: {
    title: "Pago anulado",
    description: "La factura vuelve a estar pendiente.",
  },
  noPayments: "Este documento no tiene pagos contabilizados que puedas anular.",
  invalidDate: "Elige una fecha entre la del cobro y la de hoy.",
  noPeriod: "No hay un período contable abierto para esta fecha.",
  invalidReceipt: "Este cobro no puede revertirse para esta factura.",
  advanceUsed:
    "Parte del pago en exceso de este cobro ya se aplicó a otra factura. Anula primero esa aplicación.",
  invalidLines:
    "Las líneas guardadas están incompletas o pertenecen a otra moneda o empresa.",
  errors: {
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Inicia sesión para continuar",
    },
    validation: {
      title: "Error de validación",
      description: "Parámetros de pago inválidos",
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
      title: "Conflicto",
      description: "La factura ya se paga o se anula",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Hay cambios sin guardar",
    },
  },
  tags: { payment: "payment", invoice: "invoice" },
};
