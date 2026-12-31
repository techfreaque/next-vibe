import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    balancesByCurrency: "Saldos de préstamos por moneda",
  },
  tags: {
    finance: "finanzas",
    treasury: "tesoreria",
    debt: "deuda",
    leases: "arrendamientos",
  },
  facilityType: {
    BANK_LOAN: "Préstamo bancario",
    SHAREHOLDER_LOAN: "Préstamo de socios",
    FINANCE_LEASE: "Arrendamiento financiero",
    OPERATING_LEASE: "Arrendamiento operativo",
  },
  amortizationMethod: {
    ANNUITY: "La misma cuota cada mes",
    LINEAR_PRINCIPAL: "Amortización fija, intereses decrecientes",
    INTEREST_ONLY: "Solo intereses, capital al final",
  },
  dayCountBasis: {
    "30_360": "Cada mes cuenta 30 días (30/360)",
    ACT_365: "Días reales, año de 365 (ACT/365)",
    ACT_360: "Días reales, año de 360 (ACT/360)",
  },
  facilityStatus: {
    ACTIVE: "Activo",
    PAID_OFF: "Amortizado",
    CANCELLED: "Cancelado",
  },
  instalmentStatus: {
    CANCELLED: "Cancelado",
    SCHEDULED: "Pendiente",
    POSTED: "Contabilizada",
    SKIPPED: "Omitido",
  },
  list: {
    title: "Préstamos y leasing",
    titleShort: "Préstamos y leasing",
    description:
      "Lo que aún debe, cuándo vence la próxima cuota y qué está contabilizado.",
    success: "Contratos de deuda cargados",
    empty: "Aún no hay préstamos ni contratos de leasing.",
    createAction: "Nuevo préstamo o leasing",
    postInstalmentAction: "Contabilizar cuota",
    remainingPrincipal: "Capital pendiente",
    remainingInterest: "Intereses futuros",
    totalScheduledOutflow: "Todos los pagos futuros",
    progress: "{{posted}} de {{total}} contabilizadas",
    instalmentsTitle: "Cuotas",
    leaseSectionTitle: "Leasing en las cuentas anuales (borrador)",
    leaseDraftNotice:
      "Muestra estos importes a tu asesor antes de usarlos en las cuentas anuales.",
    booked: "Cuotas contabilizadas",
    nextDue: "Próxima cuota",
    nextPayment: "Próximo pago",
  },
  get: {
    title: "Préstamo o contrato de leasing",
    titleShort: "Préstamo o leasing",
    description: "Lo que aún debe, las condiciones y cada cuota.",
  },
  create: {
    title: "Nuevo préstamo o leasing",
    titleShort: "Nuevo préstamo o leasing",
    description:
      "Introduce las condiciones de tu contrato. Verás cada cuota antes de guardar.",
    success: "Guardado",
    previewSuccess: "Vista previa calculada",
    createdNotice: "{{facilityNumber}} con {{count}} cuotas.",
    previewNotice:
      "Vista previa generada para {{count}} cuotas. No se guardó ningún registro.",
    submitAction: "Guardar",
    previewAction: "Previsualizar cuadro",
    detailsSection: "De tu contrato",
    accountsSection: "Cuentas contables predeterminadas (opcional)",
    accountsHint:
      "Quien lleve tu contabilidad puede elegir las cuentas más adelante, al contabilizar la primera cuota.",
    previewSection: "Tus cuotas",
    previewEmpty:
      "Indica el importe, la fecha de inicio y el número de meses para ver cada cuota.",
    previewSummary:
      "{{count}} cuotas: {{principal}} más {{interest}} de intereses, {{total}} en total",
    selectAccount: "Seleccionar cuenta",
    noAccountSelected: "Elegir más tarde",
    viewFacilities: "Todos los préstamos y leasing",
    postFirstAction: "Contabilizar la primera cuota",
    readOnlyNotice:
      "Solo puedes consultar el libro de tesorería de esta empresa.",
    back: "Volver",
    moreSection: "Pago final, moneda y cuentas",
  },
  postInstalment: {
    title: "Contabilizar una cuota",
    titleShort: "Contabilizar cuota",
    description:
      "Registra la amortización, los intereses y el cargo en tu cuenta bancaria en un solo paso.",
    success: "Cuota contabilizada",
    postedNotice:
      "La cuota {{number}} de {{facilityNumber}} se ha contabilizado en el asiento {{entryNumber}}.",
    paidOffNotice: "Era la última. Todo está pagado.",
    submitAction: "Registrar pago de la cuota",
    detailsSection: "¿Qué cuota y cuándo?",
    accountsSection: "Cuentas",
    accountsHint: "Las cuentas guardadas con el préstamo ya están puestas.",
    openJournal: "Abrir asiento contable",
    viewFacilities: "Volver a préstamos y leasing",
    back: "Volver",
    whichLoan: "Préstamo o leasing",
    chooseLoan: "Elige un contrato",
    whichInstalment: "Cuota",
    chooseInstalment: "Elige una cuota",
    chooseAccount: "Elige una cuenta",
  },
  fields: {
    companyId: "Empresa",
    facilityId: "ID de contrato",
    facilityNumber: "Número",
    facilityType: "Tipo",
    amortizationMethod: "¿Cómo lo devuelve?",
    dayCountBasis: "Días de interés",
    name: "Nombre",
    lenderName: "Banco o empresa de leasing",
    currency: "Divisa",
    principalAmount: "Importe",
    annualInterestRatePercent: "Interés anual (%)",
    startDate: "Fecha de inicio",
    termMonths: "Duración en meses",
    residualValue: "Pago final al terminar",
    liabilityAccountId: "Cuenta del préstamo",
    interestExpenseAccountId: "Cuenta de intereses",
    cashAccountId: "Pagado desde",
    status: "Estado",
    dryRun: "Solo vista previa (dry-run)",
    instalmentId: "ID de cuota",
    instalmentNumber: "#",
    dueDate: "Fecha de vencimiento",
    postingDate: "Pagado el",
    exchangeRate: "Tipo de cambio",
    openingBalance: "Deuda antes",
    principalPayment: "Amortización",
    interestPayment: "Intereses",
    totalPayment: "Pagas",
    closingBalance: "Deuda después",
    journalEntryId: "ID de asiento",
    journalEntryNumber: "Asiento contable",
    postedAt: "Contabilizado el",
    total: "Total",
    facilities: "Contratos de préstamo",
    instalments: "Cuotas",
    currencyTotals: "Totales por divisa",
    totalPrincipal: "Capital total",
    totalInterest: "Intereses totales",
    totalPayments: "Pagos totales",
    remainingInstalments: "Cuotas pendientes",
    presentValue: "Deuda del leasing hoy",
    initialRouAsset: "Valor del derecho de uso",
    monthlyRouAmortization: "Amortización al mes",
    finalMonthRouAmortization: "Amortización del último mes",
    totalLeasePayments: "Todos los pagos del leasing",
    totalInterestUnwinding: "Intereses de todo el plazo",
    impliedMonthlyPayment: "Cuota al mes",
  },
  placeholders: {
    name: "p. ej. Préstamo de circulante 2026",
    lenderName: "p. ej. Banco Santander / Erste Leasing",
    currency: "EUR",
    startDate: "2026-01-01",
    postingDate: "2026-02-01",
    exchangeRate: "1.0000",
  },
  errors: {
    unauthorized: {
      title: "Inicio de sesión requerido",
      description:
        "Inicia sesión para consultar los planes de préstamos y arrendamientos.",
    },
    validation: {
      title: "Datos no válidos",
      description:
        "Revisa el principal, el valor residual, el interés, las fechas, el plazo y las cuentas contables.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tienes permiso para realizar esta acción en esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el contrato o la cuota solicitada.",
    },
    conflict: {
      title: "Conflicto de contabilización",
      description:
        "Esta cuota ya está contabilizada, cancelada o pertenece a un periodo cerrado.",
    },
    server: {
      title: "Error del servidor",
      description:
        "No se pueden procesar los cuadros de deuda en este momento.",
    },
    unknown: {
      title: "Error inesperado",
      description:
        "Ocurrió un error inesperado al procesar los cuadros de deuda.",
    },
    network: {
      title: "Error de red",
      description:
        "Se interrumpió la conexión al procesar los cuadros de deuda.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar en este formulario.",
    },
    invalidSchedule:
      "El principal debe ser positivo (máx. 2 decimales), el valor residual no puede superarlo, la fecha debe ser AAAA-MM-DD y el plazo de 1–360 meses.",
    invalidAccounts:
      "Todas las cuentas contables deben estar activas, ser imputables, distintas y pertenecer a esta empresa.",
    missingAccounts:
      "Se requieren las cuentas de pasivo, gastos financieros (si interés > 0) y banco/acreedor.",
    missingInstalmentTarget:
      "Indica el ID o el número de la cuota que quieres contabilizar.",
    facilityNotFound: "Contrato no encontrado para esta empresa.",
    facilityCancelled:
      "No se pueden contabilizar cuotas de un contrato cancelado.",
    instalmentNotFound: "Cuota no encontrada para este contrato.",
    alreadyPosted: "Esta cuota ya ha sido contabilizada en el libro mayor.",
    instalmentNotScheduled:
      "Solo se pueden contabilizar cuotas en estado programado.",
    invalidPostingDate:
      "Introduce una fecha contable válida en formato AAAA-MM-DD.",
    periodClosed:
      "Ningún periodo contable abierto cubre la fecha contable seleccionada.",
    exchangeRateRequired:
      "Se requiere un tipo de cambio cuando la divisa del contrato difiere de la divisa funcional.",
    invalidJournalEntry:
      "Las líneas del asiento generado no cuadran en partida doble.",
  },
};
