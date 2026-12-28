import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Activos fijos",
    lifecycle: "Asientos de ciclo de vida",
  },
  eventType: {
    ACQUISITION_POST: "Comprado",
    TECHNICAL_IMPROVEMENT: "Mejorado o ampliado",
    DISPOSAL_SALE: "Vendido",
    DISPOSAL_SCRAP: "Desechado o perdido",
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
    eventType: "Qué ha pasado",
    eventDate: "Fecha",
    currency: "Moneda",
    amountCents: "Monto bruto (centavos)",
    accumulatedDepreciationCents: "Depreciación acumulada (centavos)",
    proceedsCents: "Ingresos por venta (centavos)",
    netBookValueCents: "Valor neto en libros",
    gainOrLossCents: "Ganancia / pérdida",
    assetAccountId: "Cuenta del activo",
    clearingAccountId: "Pagado desde",
    accumulatedDepAccountId: "Cuenta de amortización acumulada",
    receivableOrClearingAccountId: "Dinero recibido en",
    disposalGainAccountId: "Cuenta para un beneficio",
    disposalLossAccountId: "Cuenta para una pérdida",
    notes: "Notas",
    idempotencyKey: "Clave de idempotencia",
    journalEntry: "Asiento contable",
    total: "Total de eventos",
    events: "Eventos de ciclo de vida",
    idempotentReplay: "Repetición idempotente",
    purchasePrice: "Precio de compra sin IVA",
    improvementCost: "Coste de la mejora sin IVA",
    originalPrice: "Precio de compra original",
    writtenOff: "Amortizado hasta ahora",
    salePrice: "Precio de venta sin IVA",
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
    noAccounts:
      "No hay cuentas disponibles para contabilizar. Añade una cuenta activa en el plan contable.",
    title: "Registrar la compra, venta o baja de un activo",
    titleShort: "Registrar activo",
    description:
      "Anota en su contabilidad la compra, mejora, venta o desecho de un activo fijo.",
    success: "Contabilizado",
    submitAction: "Contabilizar",
    viewListAction: "Todos los asientos de activos",
    previewTitle: "Esto se va a contabilizar",
    receiptTitle: "Contabilizado",
    replayNotice:
      "Ya estaba contabilizado. Ve el primer asiento; no se ha duplicado nada.",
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
    invalidAmount: "Introduzca un importe mayor que 0.",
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
