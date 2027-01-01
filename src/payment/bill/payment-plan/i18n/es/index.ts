import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Planificado",
      held: "Retenido",
      inBatch: "En una remesa de pagos",
      awaitingBank: "Pagado, pendiente del banco",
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
    payDue: "Pagar lo que vence",
    noDueDate: "Sin fecha de vencimiento registrada",
    batchAmountHint:
      "El importe corresponde al plan actual. Abre la remesa para ver el importe guardado.",
    title: "Plan de pagos",
    titleShort: "Plan de pagos",
    description:
      "Cuándo y cuánto pagas de cada factura de proveedor abierta. Con descuento por pronto pago se paga el último día del descuento; el resto, al vencimiento.",
    success: "Plan de pagos cargado",
    release: "Crear remesa de pagos",
    batches: "Remesas de pagos",
    empty: "Nada que pagar",
    emptyMessage:
      "No hay facturas de proveedores recibidas o aprobadas pendientes.",
    addIban: "Añadir cuenta bancaria",
  },
  schedule: {
    title: "Cambiar pago",
    titleShort: "Cambiar",
    description:
      "Mueve la fecha de pago, paga solo una parte o retén la factura. Un campo vacío no cambia.",
    success: "Guardado",
    submit: "Guardar",
  },
  release: {
    noPayingAccountHint: "Añade el IBAN una vez. Todas las remesas lo usarán.",
    noPayingAccount: "Tu empresa no tiene cuenta bancaria para pagar",
    paidEarly: "Previsto para el {{date}}, con esta remesa sale antes",
    plannedFor: "Previsto para el {{date}}",
    nothing: "No se puede pagar ninguna factura hasta este día",
    nothingHint:
      "La factura debe estar aprobada y prevista hasta ese día, y el proveedor necesita una cuenta bancaria.",
  },
  sums: {
    open: "Debes a tus proveedores",
    due: "De ello, listo hasta el {{date}} y aún sin remesa",
    inBatch: "De ellas, ya en una remesa",
    held: "De ellas, retenidas",
    awaitingBank:
      "De ellas, pagadas según el recibo, falta el movimiento bancario",
    later: "De ellas, previstas para más adelante",
    discounts: "Descuento que ahorras",
    overdue: "Vencido, ya incluido arriba",
    openShort: "Debes a tus proveedores {{amount}}",
    blocked: "Hay algo que resolver antes",
    asOf: "A {{date}}",
  },
  fields: {
    acceptWarning: "Aviso correcto",
    acceptWarningHint:
      "Anota que has revisado este aviso de la factura y está bien así.",
    payingAccount: "Se paga desde",
    untilDay: "Hasta el {{date}}",
    companyId: "Empresa",
    until: "Planificar hasta",
    untilHint:
      "Muestra las facturas a pagar hasta este día. Vacío son cuatro semanas.",
    totals: "Totales",
    days: "Facturas visibles por día de pago",
    bills: "Facturas",
    billId: "Factura",
    plannedDate: "Pagar el",
    plannedDateHint: "Día en que sale el pago.",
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
    currency: "Moneda",
    batchNumber: "Remesa",
    billCount: "Facturas",
    executionDate: "Fecha de ejecución",
    isOverdue: "Vencido",
    isOverdueHint:
      "Cada factura abierta con el vencimiento pasado, también en una remesa o retenida.",
    amount: "Importe",
    supplier: "Proveedor",
    billNumber: "N.º de factura",
    dueDate: "Vence",
    open: "Pendiente",
    dateSource: "Por qué este día",
    status: "Estado",
    blocked: "Resolver antes",
    blockedHint:
      "Facturas que no se pueden pagar hasta resolver algo: sin aprobar o con un problema en la cuenta o el importe. No cuentan las que están en espera ni las de una remesa.",
    changedRunHint:
      "Una remesa que estás cambiando: sus facturas cuentan como libres.",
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
      "Esta factura ya está en la remesa {{batchNumber}}. Sácala de ahí para cambiarla.",
    dateInPast: "La fecha de pago está en el pasado.",
    amountAboveOpen: "El importe supera lo pendiente ({{open}}).",
  },
  account: {
    title: "Cuenta del proveedor",
    titleShort: "Cuenta",
    description:
      "Tus pagos a este proveedor van a esta cuenta. Vale para todas sus facturas.",
    iban: "IBAN del proveedor",
    ibanHint: "Aparece en la factura del proveedor.",
    bic: "BIC (opcional)",
    bicHint: "No hace falta para cuentas en Europa.",
    confirmShared: "Sí, los dos proveedores usan esta cuenta",
    confirmSharedHint:
      "Por ejemplo, dos empresas del mismo grupo. No volveremos a preguntar por ellas.",
    sharedRefused:
      "{{names}} tiene la misma cuenta. Corrige el IBAN o confirma abajo que la comparten.",
    otherWrong: "¿Está mal en {{names}}? Corrígelo en ese contacto.",
    save: "Guardar cuenta",
    success: "Cuenta guardada",
    badIban: "Este IBAN no es válido. Comprueba si hay una errata.",
    badBic: "Este BIC no es válido. Déjalo vacío si no estás seguro.",
  },
};
