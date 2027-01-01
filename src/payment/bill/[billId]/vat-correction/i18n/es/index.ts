import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ha llegado la factura rectificativa",
  description:
    "Introduce la factura rectificativa del proveedor. Así el IVA se devuelve en el mes correcto.",
  billId: "Factura",
  documentNumber: "Número de la factura rectificativa",
  documentNumberPlaceholder: "Como aparece en el documento",
  receivedOn: "Recibida el",
  amount: "IVA que se devuelve",
  bookedOn: "Contabilizado el",
  submit: "Contabilizar la rectificación",
  back: "Atrás",
  openBill: "Abrir factura",
  success: {
    title: "Rectificación de IVA contabilizada",
    description:
      "Cuenta en la declaración de IVA del mes en que se contabilizó.",
  },
  waiting: {
    title: "Falta la factura rectificativa",
    text: "El descuento del proveedor reduce el IVA que dedujiste. {{amount}} se devuelve en el mes en que llegue su factura rectificativa. Si no llega, se contabiliza el {{date}}.",
  },
  booked: {
    withDocument:
      "Se devolvieron {{amount}} de IVA el {{date}}, con la factura rectificativa {{number}}.",
    withoutDocument:
      "Se devolvieron {{amount}} de IVA el {{date}}. Hasta ese día no había llegado ninguna factura rectificativa.",
  },
  nothingWaiting:
    "Esta factura no tiene ninguna rectificación de IVA pendiente.",
  invalidDay: "Elige un día entre el pago del {{date}} y hoy.",
  closedPeriod:
    "Este IVA corresponde al {{date}}, pero ese periodo está cerrado. Ábrelo y vuelve a contabilizar la rectificación.",
  overdue: {
    title: "Contabilizar rectificaciones de IVA vencidas",
    description:
      "Contabiliza el IVA de descuentos y cancelaciones cuya factura rectificativa no llegó a tiempo.",
    booked: "Rectificaciones contabilizadas",
    blocked: "Detenidas por un periodo cerrado",
  },
  errors: {
    unauthorized: {
      title: "No autorizado",
      description: "Debes iniciar sesión",
    },
    validation: {
      title: "Error de validación",
      description: "Indica el número y el día en que llegó el documento",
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
      description: "Necesitas el rol de contable para rectificar el IVA",
    },
    notFound: {
      title: "No encontrada",
      description: "Factura no encontrada",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Esta factura no tiene ninguna rectificación de IVA pendiente",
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
