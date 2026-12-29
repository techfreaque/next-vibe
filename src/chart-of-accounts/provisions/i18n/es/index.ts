import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    provisions: "provisiones",
    impairment: "deterioros",
    accounting: "contabilidad",
  },
  list: {
    title: "Provisiones",
    titleShort: "Provisiones",
    description:
      "Dinero reservado en los libros para gastos que esperas: facturas impagadas, garantías, impuestos, vacaciones, litigios.",
    success: "Registro de provisiones cargado",
    empty: "Todavía no hay nada reservado",
    createAction: "Nueva provisión",
    reconciliationTitle: "¿Coincide la lista con los libros?",
    registerRemaining: "En esta lista",
    glNetCredit: "En los libros",
    variance: "Diferencia",
    agingDisclaimer:
      "Cuanto más antigua es la factura, más se reserva. Pregunta a tu asesor qué acepta Hacienda.",
    createFromAgingAction: "Reservar este importe",
    eventsHistoryTitle: "Historial",
    noEvents: "Un borrador. Todavía no está en los libros.",
    actionPost: "Contabilizar",
    actionIncrease: "Aumentar",
    actionUtilize: "Utilizar",
    actionRelease: "Revertir",
    effectiveDateLabel: "Contabilizado el",
  },
  get: {
    title: "Provisión",
    titleShort: "Provisión",
    description: "Qué se reservó, por qué y qué pasó después.",
  },
  badDebt: {
    title: "Sugerencia según facturas impagadas",
    titleShort: "Sugerir según facturas impagadas",
    description:
      "Cuánto reservar por si los clientes no pagan. Cuanto más antigua es la factura, más.",
    empty: "No hay facturas vencidas hace más de 90 días",
    emptyHint:
      "No se propone ningún deterioro por antigüedad. Ninguna factura lleva más de 90 días vencida.",
    otherCurrencies: "Facturas en otras monedas",
    tier: "{{rate}} % de {{overdue}} son {{amount}}",
  },
  create: {
    title: "Nueva provisión",
    titleShort: "Nueva provisión",
    description:
      "Reserva dinero para un gasto que esperas. Es un borrador hasta que lo contabilizas.",
    success: "Borrador de provisión creado",
    createdNotice:
      "{{provisionNumber}} es un borrador. Revísalo y contabilízalo.",
    submitAction: "Guardar borrador",
    detailsSection: "Detalles de la provisión",
    accountsSection: "Cuentas",
    datesSection: "Importe y fechas",
    selectAccount: "Seleccionar cuenta",
    viewProvisions: "Todas las provisiones",
    postNowAction: "Contabilizar ahora",
    readOnlyNotice:
      "Tienes acceso de solo lectura al libro mayor de esta empresa.",
    back: "Volver",
  },
  action: {
    title: "Contabilizar o cambiar una provisión",
    titleShort: "Acción de provisión",
    description:
      "El cambio se contabiliza al momento: llegó el gasto, reservas más o ya no lo necesitas.",
    success: "Contabilizado",
    idempotentNotice:
      "{{eventType}} ya estaba contabilizado como {{journalEntryNumber}}. No se ha duplicado nada.",
    appliedNotice:
      "{{provisionNumber}}: {{eventType}}, contabilizado como {{journalEntryNumber}}.",
    submitAction: "Contabilizar",
    detailsSection: "Qué ha pasado",
    accountingSection: "Cuenta",
    selectCounterAccount: "Seleccionar contracuenta",
    counterAccountHint:
      "A dónde va el importe. Obligatorio al usar la provisión. Al liberarla, vacío significa la cuenta de gasto original.",
    viewProvisions: "Todas las provisiones",
    openJournal: "Abrir asiento",
    readOnlyNotice:
      "Tienes acceso de solo lectura al libro mayor de esta empresa.",
    back: "Volver",
    generateKeyAction: "Nueva clave",
  },
  kind: {
    BAD_DEBT_ALLOWANCE: "Clientes que quizá no paguen",
    INVENTORY_IMPAIRMENT: "Existencias que han perdido valor",
    ASSET_IMPAIRMENT: "Activos que han perdido valor",
    LEGAL_PROVISION: "Litigio",
    WARRANTY_PROVISION: "Garantías",
    TAX_PROVISION: "Impuestos",
    UNUSED_VACATION_PROVISION: "Vacaciones no disfrutadas",
    OTHER_PROVISION: "Otro motivo",
  },
  status: {
    DRAFT: "Borrador",
    POSTED: "Contabilizada",
    PARTIALLY_RELEASED: "Parcialmente revertida",
    RELEASED: "Revertida",
    UTILIZED: "Utilizada",
  },
  eventType: {
    POST: "Reservar por primera vez",
    INCREASE: "Reservar más",
    UTILIZE: "Llegó el gasto, usarlo",
    RELEASE: "Ya no hace falta, liberarlo",
  },
  fields: {
    companyId: "Empresa",
    provisionId: "ID de provisión",
    provisionNumber: "Número de provisión",
    kind: "Tipo",
    status: "Estado",
    title: "Título",
    description: "Descripción",
    basisSummary: "Cómo se ha calculado",
    counterpartyName: "Cliente o proveedor",
    sourceDocumentRef: "Número de documento",
    currency: "Moneda",
    originalAmountCents: "Importe original (centavos)",
    releasedAmountCents: "Revertido (centavos)",
    utilizedAmountCents: "Utilizado (centavos)",
    remainingAmountCents: "Restante (centavos)",
    expenseAccountId: "Cuenta de gasto",
    provisionAccountId: "Cuenta de la provisión",
    effectiveDate: "Contabilizar el",
    reviewDate: "Revisar de nuevo el",
    asOfDate: "A fecha de",
    tier91To180RatePercent: "De 91 a 180 días de retraso (%)",
    tier181To365RatePercent: "De 181 a 365 días de retraso (%)",
    tierOver365RatePercent: "Más de 365 días de retraso (%)",
    eventType: "Qué ha pasado",
    eventDate: "Fecha",
    amountCents: "Importe (centavos)",
    counterAccountId: "Contracuenta",
    notes: "Notas",
    idempotencyKey: "Clave de idempotencia",
    journalEntryNumber: "Asiento contable",
    total: "Total",
    provisions: "Provisiones",
    reconciliationByCurrency: "Conciliación por moneda",
    agingTier: "Vencida desde hace",
    daysOverdue: "Días de retraso",
    ratePercent: "Porcentaje",
    overdueAmount: "Importe vencido",
    suggestedAllowance: "A reservar",
    invoiceNumber: "Factura",
    dueDate: "Vencimiento",
    invoiceCount: "Facturas",
    actions: "Acciones",
    originalAmount: "Importe",
    amount: "Importe",
    releasedAmount: "Revertido",
    utilizedAmount: "Utilizado",
    remainingAmount: "Aún reservado",
    dayRange: "de {{from}} a {{to}} días",
    daysOver: "más de {{days}} días",
    agingBasis: "Facturas pendientes ya vencidas a {{date}}: {{count}}",
  },
  placeholders: {
    title: "p. ej. Facturas impagadas 2026",
    description: "Nota opcional",
    basisSummary: "p. ej. la mitad de las facturas de más de 180 días",
    counterpartyName: "p. ej. Industrias Ejemplo S.A.",
    sourceDocumentRef: "p. ej. FAC-2026-042",
    effectiveDate: "2026-01-31",
    reviewDate: "2026-06-30",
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
    invalidAmount: "Introduce un importe mayor que 0.",
    amountRequired: "Introduce un importe mayor que 0.",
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
