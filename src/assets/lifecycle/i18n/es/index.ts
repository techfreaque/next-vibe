import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Activos fijos",
    lifecycle: "Asientos de ciclo de vida",
  },
  eventType: {
    ACQUISITION_POST: "Registro de adquisición",
    TECHNICAL_IMPROVEMENT: "Mejora técnica",
    DISPOSAL_SALE: "Baja por venta",
    DISPOSAL_SCRAP: "Baja por desecho",
    LOW_VALUE_EXPENSE: "Gasto directo (bajo valor)",
  },
  lineSide: {
    DEBIT: "Debe",
    CREDIT: "Haber",
  },
  lineRole: {
    ASSET: "Cuenta de activo fijo",
    CLEARING: "Cuenta puente / proveedores",
    ACCUMULATED_DEPRECIATION: "Depreciación acumulada",
    RECEIVABLE_OR_CLEARING: "Cuenta por cobrar / puente",
    DISPOSAL_GAIN: "Ganancia en baja",
    DISPOSAL_LOSS: "Pérdida en baja",
  },
  fields: {
    companyId: "Empresa",
    assetId: "Activo fijo",
    eventType: "Evento de ciclo de vida",
    eventDate: "Fecha del evento",
    currency: "Moneda",
    amountCents: "Monto bruto (centavos)",
    accumulatedDepreciationCents: "Depreciación acumulada (centavos)",
    proceedsCents: "Ingresos por venta (centavos)",
    netBookValueCents: "Valor neto en libros",
    gainOrLossCents: "Ganancia / pérdida",
    assetAccountId: "Cuenta de activo fijo",
    clearingAccountId: "Cuenta de adquisición / puente",
    accumulatedDepAccountId: "Cuenta de depreciación acumulada",
    receivableOrClearingAccountId: "Cuenta por cobrar / puente",
    disposalGainAccountId: "Cuenta de ganancia en baja",
    disposalLossAccountId: "Cuenta de pérdida en baja",
    notes: "Notas",
    idempotencyKey: "Clave de idempotencia",
    journalEntry: "Asiento contable",
    total: "Total de eventos",
    events: "Eventos de ciclo de vida",
    idempotentReplay: "Repetición idempotente",
  },
  placeholders: {
    notes: "Referencia opcional, factura o acta de baja",
    idempotencyKey: "Clave única (ej. asset-acq-2026-001)",
    selectAccount: "Seleccionar cuenta",
    selectAsset: "Seleccionar activo fijo",
  },
  list: {
    title: "Asientos de ciclo de vida de activos",
    titleShort: "Ciclo de vida",
    description:
      "Revisa adquisiciones, mejoras técnicas y bajas vinculadas al libro mayor.",
    success: "Eventos cargados",
    back: "Volver",
    postAction: "Registrar evento",
    taxPlanAction: "Plan de depreciación fiscal",
    allEvents: "Todos los tipos de evento",
    emptyTitle: "Sin asientos de ciclo de vida",
    emptyDescription:
      "Registra una adquisición, mejora técnica, venta o desecho para generar asientos balanceados.",
    metrics: {
      totalEvents: "Eventos registrados",
      capitalizedTotal: "Adiciones capitalizadas",
      disposalNetGainLoss: "Resultado neto de bajas",
    },
    columns: {
      eventDate: "Fecha",
      asset: "Activo",
      eventType: "Evento",
      amount: "Monto bruto",
      nbv: "Valor neto",
      gainLoss: "Ganancia / pérdida",
      journalEntry: "Asiento",
    },
  },
  post: {
    title: "Registrar evento de ciclo de vida",
    titleShort: "Registrar evento",
    description:
      "Registra un asiento balanceado en el libro mayor por adquisición, mejora técnica, venta o desecho.",
    success: "Evento registrado",
    submitAction: "Contabilizar en libro mayor",
    viewListAction: "Ver eventos registrados",
    previewTitle: "Vista previa del asiento balanceado",
    receiptTitle: "Comprobante contable",
    replayNotice:
      "Repetición idempotente: se devuelve el evento y asiento previamente registrados.",
    totalDebit: "Total Debe",
    totalCredit: "Total Haber",
    columns: {
      role: "Concepto",
      account: "Cuenta",
      side: "Lado",
      amount: "Monto",
    },
  },
  errors: {
    validation: {
      title: "Datos no válidos",
      description: "Revisa las cuentas, montos y parámetros seleccionados.",
    },
    unauthorized: {
      title: "Inicio de sesión requerido",
      description: "Inicia sesión para gestionar los asientos de activos.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "Se requiere el rol de contador para contabilizar eventos de activos.",
    },
    notFound: {
      title: "Activo no encontrado",
      description: "El activo seleccionado no existe en esta empresa.",
    },
    conflict: {
      title: "Período cerrado o no disponible",
      description:
        "La fecha corresponde a un ejercicio cerrado o sin período abierto.",
    },
    server: {
      title: "Error al contabilizar",
      description: "No se pudo registrar el asiento en el libro mayor.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ocurrió un error inesperado al procesar el evento.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes datos sin guardar.",
    },
    accountsInvalid:
      "Todas las cuentas seleccionadas deben estar activas y ser imputables en esta empresa.",
    invalidAmount: "El monto bruto debe ser un entero positivo en centavos.",
    invalidAccumulatedDep:
      "La depreciación acumulada debe estar entre 0 y el costo bruto.",
    invalidProceeds: "Los ingresos por venta deben ser cero o positivos.",
    missingClearingAccount:
      "Se requiere una cuenta de adquisición o puente para este evento.",
    missingAccumulatedDepAccount:
      "Se requiere la cuenta de depreciación acumulada para bajas.",
    missingReceivableAccount:
      "Se requiere una cuenta por cobrar o puente para venta.",
    missingDisposalGainAccount:
      "Se requiere la cuenta de ganancia en baja para venta.",
    missingDisposalLossAccount:
      "Se requiere la cuenta de pérdida en baja para bajas.",
    unbalancedLines: "Las líneas contables calculadas no están balanceadas.",
    lowValueExpensed:
      "Este activo se llevó a gasto como activo de bajo valor: no tiene valor contable que contabilizar.",
    periodClosed: "No se puede contabilizar en un ejercicio o período cerrado.",
    journalPostFailed:
      "No se pudo guardar el asiento balanceado en el libro mayor.",
  },
};
