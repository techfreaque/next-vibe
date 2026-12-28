import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Revertir pago a proveedor",
  description:
    "Indica por qué corriges este pago. El asiento original se queda en el diario.",
  billId: "Referencia de la factura",
  entryId: "Referencia contable del pago",
  date: "Fecha de reversión",
  reason: "Motivo de la reversión",
  reasonPlaceholder: "Por ejemplo, el banco devolvió la transferencia",
  datePlaceholder: "Hoy",
  viewBill: "Ver factura",
  reversal: "Asiento de reversión",
  originalDate: "Fecha del pago",
  paymentAmount: "Importe del pago",
  postingStatus: "Estado contable",
  viewReversal: "Ver asiento de reversión",
  cancel: "Cancelar",
  confirmTitle: "¿Contabilizar la reversión de este pago?",
  confirm: "Contabilizar reversión",
  success: {
    title: "Pago revertido",
    description: "El saldo de la factura ya refleja la reversión.",
  },
  noPayments: "Este documento no tiene pagos contabilizados que puedas anular.",
  invalidDate: "Elige una fecha entre la fecha del pago y hoy.",
  noPeriod: "No hay un periodo contable abierto para esta fecha.",
  invalidPayment: "Este pago no se puede revertir para esta factura.",
  advanceUsed:
    "Parte del pago en exceso ya se aplicó a otra factura. Revierte primero esa aplicación.",
  invalidLines:
    "Las líneas guardadas del pago están incompletas o son de otra moneda o empresa.",
  errors: {
    unauthorized: {
      title: "No autorizado",
      description: "Debes iniciar sesión",
    },
    validation: {
      title: "Error de validación",
      description: "Datos de reversión no válidos",
    },
    server: {
      title: "Error del servidor",
      description: "Se produjo un error interno",
    },
    unknown: {
      title: "Error desconocido",
      description: "Se produjo un error desconocido",
    },
    network: {
      title: "Error de red",
      description: "Se produjo un error de red",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "Necesitas el rol de contable para revertir pagos",
    },
    notFound: {
      title: "No encontrada",
      description: "Factura no encontrada",
    },
    conflict: {
      title: "Conflicto",
      description: "Este pago ya se revirtió o no se puede revertir",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Hay cambios sin guardar",
    },
  },
  tags: {
    payment: "pago",
    bill: "factura de proveedor",
  },
};
