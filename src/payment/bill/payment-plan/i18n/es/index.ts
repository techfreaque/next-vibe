import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Planificado",
      overdue: "Vencido",
      held: "Retenido",
      inBatch: "En una remesa de pagos",
    },
    dateSource: {
      dueDate: "Vencimiento",
      discount: "Fin del descuento",
      manual: "Fijado a mano",
      billDate: "Fecha de factura",
    },
  },
  tags: {
    bills: "facturas de proveedores",
    paymentPlan: "plan de pagos",
  },
  plan: {
    title: "Plan de pagos",
    titleShort: "Plan",
    description:
      "Cuándo y cuánto pagas de cada factura de proveedor abierta. Con descuento por pronto pago se paga el último día del descuento; el resto, al vencimiento.",
    success: "Plan de pagos cargado",
    show: "Ver plan",
    release: "Crear remesa de pagos",
    batches: "Remesas de pagos",
    empty: "Nada que pagar",
    emptyMessage:
      "No hay facturas de proveedores recibidas o aprobadas pendientes.",
    notApproved: "aún sin aprobar",
    change: "Cambiar",
    hold: "Retener",
    unhold: "Liberar",
  },
  schedule: {
    title: "Cambiar pago",
    titleShort: "Pago",
    description:
      "Mueve la fecha de pago, paga solo una parte o retén la factura. Un campo vacío no cambia.",
    success: "Guardado",
    submit: "Guardar",
  },
  release: {
    title: "Crear remesa de pagos",
    titleShort: "Remesa",
    description:
      "Mete en una sola remesa todas las facturas aprobadas previstas hasta la fecha elegida. Otra persona la aprueba antes de exportar el fichero para el banco.",
    success: "Remesa creada",
    submit: "Crear remesa",
    created:
      "{{count}} facturas, {{amount}}, ejecución el {{date}}. Ahora espera la aprobación.",
    openBatch: "Abrir remesa",
    skippedTitle: "{{count}} facturas fuera",
    reasons: {
      held: "retenida",
      notApproved: "aún sin aprobar",
      noIban: "sin cuenta bancaria (IBAN) en la factura",
    },
  },
  fields: {
    companyId: "Empresa",
    until: "Planificar hasta",
    untilHint:
      "Muestra las facturas a pagar hasta este día (AAAA-MM-DD). Vacío son cuatro semanas.",
    totals: "Totales",
    days: "Pagos por día",
    bills: "Facturas",
    billId: "Factura",
    plannedDate: "Pagar el",
    plannedDateHint: "Día en que sale el pago (AAAA-MM-DD).",
    datePlaceholder: "2026-12-31",
    plannedAmount: "Importe a pagar",
    plannedAmountHint: "Para un pago parcial. Vacío paga el importe pendiente.",
    onHold: "Retener",
    onHoldHint:
      "Una factura retenida no entra en ninguna remesa hasta que la liberes.",
    holdReason: "Motivo",
    note: "Nota",
    reset: "Volver a automático",
    resetHint:
      "Quita tus cambios; el plan vuelve al vencimiento o a la fecha del descuento.",
    payDate: "Pagar todo lo previsto hasta",
    payDateHint:
      "Todas las facturas aprobadas previstas para este día o antes (AAAA-MM-DD).",
    currency: "Moneda",
    currencyHint: "Una remesa por moneda. Vacío es la moneda de la empresa.",
    batchNumber: "Remesa",
    billCount: "Facturas",
    executionDate: "Fecha de ejecución",
    skipped: "Fuera de la remesa",
    due: "A pagar",
    overdue: "De ello vencido",
    discounts: "Descuentos aún posibles",
    amount: "Importe",
    supplier: "Proveedor",
    billNumber: "N.º de factura",
    dueDate: "Vence",
    dateSource: "Por qué este día",
    status: "Estado",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o no son válidos.",
    },
    network: {
      title: "Error de red",
      description: "No se puede contactar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para continuar.",
    },
    forbidden: {
      title: "Sin acceso",
      description:
        "Para cambiar el plan de pagos necesitas el rol de contable, administrador o propietario en esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "Esta factura o empresa no existe.",
    },
    server: {
      title: "Algo salió mal",
      description: "El cambio no se guardó. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ha pasado algo inesperado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios que aún no se han guardado.",
    },
    conflict: {
      title: "Ahora no es posible",
      description:
        "El registro cambió o no está en el estado correcto. Recarga e inténtalo de nuevo.",
    },
    untilInPast: "El fin del plan está en el pasado.",
    billNotFound: "Esta factura no existe.",
    billNotOpen:
      "Esta factura está pagada, anulada o sigue en borrador, así que no está en el plan.",
    billInBatch:
      "Esta factura ya está en la remesa {{batchNumber}}. Cancela la remesa para cambiarla.",
    dateInPast: "La fecha de pago está en el pasado.",
    amountAboveOpen: "El importe supera lo pendiente ({{open}}).",
    nothingToPay:
      "No hay facturas aprobadas en {{currency}} previstas hasta el {{date}}.",
  },
};
