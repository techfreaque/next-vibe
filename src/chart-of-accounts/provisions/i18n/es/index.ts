import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    provisions: "provisiones",
    impairment: "deterioros",
    accounting: "contabilidad",
  },
  list: {
    title: "Provisiones y deterioros",
    titleShort: "Provisiones",
    description:
      "Gestiona provisiones legales, garantías, impuestos, vacaciones y deterioros con contabilización en el libro mayor, utilización, reversión y vista previa de antigüedad de cartera.",
    success: "Registro de provisiones cargado",
    empty:
      "Aún no se han registrado provisiones ni deterioros para esta empresa.",
    createAction: "Nueva provisión",
    allKinds: "Todos los tipos",
    allStatuses: "Todos los estados",
    back: "Volver",
    pickCompany:
      "Selecciona una empresa para consultar provisiones y deterioros.",
    showAgingPreview: "Mostrar vista previa de antigüedad AR",
    hideAgingPreview: "Ocultar vista previa de antigüedad AR",
    totalProvisions: "Total de provisiones",
    activeBalance: "Saldo activo restante",
    totalUtilized: "Utilizado",
    totalReleased: "Revertido",
    reconciliationTitle: "Conciliación con libro mayor por moneda",
    registerRemaining: "Saldo activo en registro",
    glNetCredit: "Saldo acreedor en libro mayor",
    variance: "Diferencia",
    agingPreviewTitle: "Vista previa de deterioro de clientes (antigüedad AR)",
    agingDisclaimer:
      "Sugerencia en borrador basada en antigüedad: la deducibilidad fiscal de deterioros y provisiones varía según la jurisdicción y requiere revisión contable.",
    agingTiersTitle: "Tramos de antigüedad",
    agingInvoicesTitle: "Cuentas por cobrar vencidas",
    agingEmpty:
      "Ninguna factura abierta coincide con los tramos de deterioro vencidos.",
    createFromAgingAction: "Crear borrador desde vista previa",
    eventsHistoryTitle: "Eventos y asientos contables",
    noEvents: "Solo borrador - aún no contabilizado en el libro mayor.",
    actionPost: "Contabilizar",
    actionIncrease: "Aumentar",
    actionUtilize: "Utilizar",
    actionRelease: "Revertir",
    openJournal: "Abrir asiento",
    basisLabel: "Base de valoración",
    counterpartyLabel: "Contraparte",
    sourceDocLabel: "Documento fuente",
    reviewDateLabel: "Fecha de revisión",
    effectiveDateLabel: "Fecha efectiva",
  },
  create: {
    title: "Crear provisión o deterioro",
    titleShort: "Nueva provisión",
    description:
      "Registra un borrador de provisión o deterioro antes de contabilizarlo en el libro mayor.",
    success: "Borrador de provisión creado",
    createdNotice:
      "Se creó el borrador {{provisionNumber}}. Revisa los datos y contabilízalo en el libro mayor cuando estés listo.",
    submitAction: "Crear borrador",
    detailsSection: "Detalles de la provisión",
    accountsSection: "Cuentas de gasto y provisión",
    datesSection: "Fechas y moneda",
    selectAccount: "Seleccionar cuenta",
    viewProvisions: "Todas las provisiones",
    postNowAction: "Contabilizar en libro mayor",
    readOnlyNotice:
      "Tienes acceso de solo lectura al libro mayor de esta empresa.",
    back: "Volver",
    amountHint: "Ingresa el importe en centavos, p. ej. 150000 para 1.500,00.",
  },
  action: {
    title: "Contabilizar o ajustar provisión",
    titleShort: "Acción de provisión",
    description:
      "Ejecuta una contabilización, incremento, utilización o reversión atómica e idempotente en el libro mayor.",
    success: "Evento de provisión registrado",
    idempotentNotice:
      "El evento {{eventType}} ya había sido registrado (repetición idempotente, asiento {{journalEntryNumber}}).",
    appliedNotice:
      "Se aplicó {{eventType}} a {{provisionNumber}} y se registró el asiento {{journalEntryNumber}}.",
    submitAction: "Contabilizar evento",
    detailsSection: "Detalles del evento",
    accountingSection: "Contracuenta e idempotencia",
    selectCounterAccount: "Seleccionar contracuenta",
    counterAccountHint:
      "Obligatorio para UTILIZE (p. ej. baja de cartera o liquidación). Opcional para RELEASE (por defecto la cuenta de gasto original).",
    viewProvisions: "Todas las provisiones",
    openJournal: "Abrir asiento",
    readOnlyNotice:
      "Tienes acceso de solo lectura al libro mayor de esta empresa.",
    back: "Volver",
    generateKeyAction: "Nueva clave",
  },
  kind: {
    BAD_DEBT_ALLOWANCE: "Provisión por cuentas incobrables",
    INVENTORY_IMPAIRMENT: "Deterioro de inventarios",
    ASSET_IMPAIRMENT: "Deterioro de activos fijos",
    LEGAL_PROVISION: "Provisión legal",
    WARRANTY_PROVISION: "Provisión de garantías",
    TAX_PROVISION: "Provisión fiscal",
    UNUSED_VACATION_PROVISION: "Provisión de vacaciones no disfrutadas",
    OTHER_PROVISION: "Otra provisión",
  },
  status: {
    DRAFT: "Borrador",
    POSTED: "Contabilizada",
    PARTIALLY_RELEASED: "Parcialmente revertida",
    RELEASED: "Revertida",
    UTILIZED: "Utilizada",
  },
  eventType: {
    POST: "Contabilización inicial",
    INCREASE: "Incremento",
    UTILIZE: "Utilización",
    RELEASE: "Reversión / liberación",
  },
  fields: {
    companyId: "Empresa",
    provisionId: "ID de provisión",
    provisionNumber: "Número de provisión",
    kind: "Tipo",
    status: "Estado",
    title: "Título",
    description: "Descripción",
    basisSummary: "Base de cálculo",
    counterpartyName: "Contraparte",
    sourceDocumentRef: "Referencia de documento",
    currency: "Moneda",
    originalAmountCents: "Importe original (centavos)",
    releasedAmountCents: "Revertido (centavos)",
    utilizedAmountCents: "Utilizado (centavos)",
    remainingAmountCents: "Restante (centavos)",
    expenseAccountId: "Cuenta de gasto",
    provisionAccountId: "Cuenta de provisión / deterioro",
    effectiveDate: "Fecha efectiva (AAAA-MM-DD)",
    reviewDate: "Fecha de revisión (AAAA-MM-DD)",
    includeAgingPreview: "Incluir vista previa de antigüedad AR",
    asOfDate: "Fecha de corte (AAAA-MM-DD)",
    tier91To180RatePercent: "Tasa 91–180 d (%)",
    tier181To365RatePercent: "Tasa 181–365 d (%)",
    tierOver365RatePercent: "Tasa >365 d (%)",
    eventType: "Tipo de evento",
    eventDate: "Fecha del evento (AAAA-MM-DD)",
    amountCents: "Importe (centavos)",
    counterAccountId: "Contracuenta",
    notes: "Notas",
    idempotencyKey: "Clave de idempotencia",
    journalEntryNumber: "Asiento contable",
    total: "Total",
    provisions: "Provisiones",
    reconciliationByCurrency: "Conciliación por moneda",
    agingPreview: "Vista previa de antigüedad AR",
    agingTier: "Tramo",
    daysOverdue: "Días vencidos",
    ratePercent: "Tasa (%)",
    overdueAmount: "Importe vencido",
    suggestedAllowance: "Deterioro sugerido",
    invoiceNumber: "Factura",
    dueDate: "Vencimiento",
    invoiceCount: "Facturas",
    actions: "Acciones",
  },
  placeholders: {
    title: "p. ej. Deterioro de facturas vencidas 2026",
    description: "Notas de auditoría opcionales",
    basisSummary: "p. ej. Cartera > 180 días al 50%",
    counterpartyName: "p. ej. Industrias Ejemplo S.A.",
    sourceDocumentRef: "p. ej. AR-AGING-2026-Q4",
    effectiveDate: "2026-01-31",
    reviewDate: "2026-06-30",
    asOfDate: "2026-12-31",
    notes: "Referencia de liquidación o nota opcional",
    idempotencyKey: "p. ej. prv-post-2026-0001",
  },
  errors: {
    unauthorized: {
      title: "Inicio de sesión requerido",
      description: "Inicia sesión para acceder a provisiones y deterioros.",
    },
    validation: {
      title: "Datos inválidos",
      description:
        "Revisa cuentas, importes, fechas y campos obligatorios antes de enviar.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tienes permiso para realizar esta acción en esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró la provisión o empresa solicitada.",
    },
    conflict: {
      title: "Conflicto de provisión",
      description:
        "Esta transición no está permitida en el estado o periodo actual.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pueden procesar las provisiones en este momento.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ocurrió un error inesperado al procesar provisiones.",
    },
    network: {
      title: "Error de red",
      description: "Se interrumpió la conexión al procesar provisiones.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar en este formulario.",
    },
    sameAccounts: "La cuenta de gasto y la de provisión deben ser distintas.",
    invalidAccounts:
      "Todas las cuentas seleccionadas deben ser cuentas activas y contabilizables de esta empresa.",
    invalidDate: "Ingresa una fecha válida en formato AAAA-MM-DD.",
    reviewBeforeEffective:
      "La fecha de revisión no puede ser anterior a la fecha efectiva.",
    invalidCurrency: "La moneda debe ser un código ISO de 3 letras mayúsculas.",
    currencyMismatch:
      "La moneda de la provisión debe coincidir con la moneda funcional de la empresa.",
    invalidAmount:
      "El importe debe ser un entero positivo en unidades menores (centavos).",
    amountRequired: "El importe en centavos es obligatorio para este evento.",
    postAmountMismatch:
      "El importe inicial debe coincidir con el importe original de la provisión.",
    exceedsRemaining:
      "El importe solicitado supera el saldo activo restante de la provisión.",
    counterAccountRequired:
      "Se requiere una contracuenta al utilizar una provisión.",
    counterAccountSameAsProvision:
      "La contracuenta debe ser distinta de la cuenta de provisión.",
    invalidTransition:
      "Este evento no está permitido para el estado actual de la provisión.",
    idempotencyConflict:
      "Esta clave de idempotencia ya se utilizó para otra provisión o tipo de evento.",
    periodClosed:
      "Ningún periodo contable abierto cubre la fecha del evento seleccionada.",
    provisionNotFound: "Provisión no encontrada para esta empresa.",
  },
};
