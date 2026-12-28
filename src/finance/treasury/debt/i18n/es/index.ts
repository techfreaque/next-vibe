import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
    openJournal: "Abrir asiento",
    allTypes: "Todos los tipos",
    allStatuses: "Todos los estados",
    back: "Volver",
    pickCompany:
      "Elija una empresa para ver sus préstamos y contratos de leasing.",
    currencyTotalsTitle: "Pendiente",
    currencyTotalsHint: "Cada moneda por separado.",
    facilitiesCount: "{{active}} de {{total}} en curso",
    remainingPrincipal: "Capital pendiente",
    remainingInterest: "Intereses futuros",
    totalScheduledOutflow: "Todos los pagos futuros",
    nextDueLabel: "Próximo vencimiento: #{{number}} el {{date}} ({{amount}})",
    noUpcomingInstalment: "No queda nada por pagar",
    progress: "{{posted}} de {{total}} contabilizadas",
    instalmentsTitle: "Cuotas",
    leaseDraftBadge:
      "Borrador contable: pendiente de revisión de políticas por el contador",
    leaseSectionTitle: "Pasivo por arrendamiento y activo ROU (borrador)",
    leaseDraftNotice:
      "Resumen borrador de pasivo por arrendamiento y derecho de uso (ROU). Revise la clasificación y la tasa de descuento con su contador antes del cierre.",
  },
  create: {
    title: "Nuevo préstamo o leasing",
    titleShort: "Nuevo préstamo o leasing",
    description:
      "Indique las condiciones de su contrato. Verá cada cuota antes de guardar.",
    success: "Guardado",
    previewSuccess: "Vista previa calculada",
    createdNotice: "{{facilityNumber}} con {{count}} cuotas.",
    previewNotice:
      "Vista previa generada para {{count}} cuotas. No se guardó ningún registro.",
    submitAction: "Guardar",
    previewAction: "Previsualizar cuadro",
    detailsSection: "De su contrato",
    accountsSection: "Cuentas contables predeterminadas (opcional)",
    accountsHint:
      "Su contable puede elegir las cuentas más tarde, al contabilizar la primera cuota.",
    previewSection: "Sus cuotas",
    previewEmpty:
      "Indique importe, fecha de inicio y número de meses para ver cada cuota.",
    previewSummary:
      "{{count}} cuotas: {{principal}} más {{interest}} de intereses, {{total}} en total",
    selectAccount: "Seleccionar cuenta",
    noAccountSelected: "Elegir más tarde",
    viewFacilities: "Todos los préstamos y leasing",
    postFirstAction: "Contabilizar la primera cuota",
    readOnlyNotice:
      "Solo tiene acceso de lectura al libro de tesorería de esta empresa.",
    back: "Volver",
    moreSection: "Pago final, moneda y cuentas",
  },
  postInstalment: {
    title: "Contabilizar una cuota",
    titleShort: "Contabilizar cuota",
    description:
      "Registra amortización, intereses y el pago de su banco en un solo paso.",
    success: "Cuota contabilizada",
    postedNotice:
      "La cuota {{number}} de {{facilityNumber}} es el asiento {{entryNumber}}.",
    paidOffNotice: "Era la última. Todo está pagado.",
    submitAction: "Contabilizar cuota",
    detailsSection: "¿Qué cuota y cuándo?",
    accountsSection: "Cuentas",
    accountsHint: "Las cuentas guardadas con el préstamo ya están puestas.",
    openJournal: "Abrir asiento contable",
    viewFacilities: "Volver a préstamos y leasing",
    back: "Volver",
    whichLoan: "Préstamo o leasing",
    chooseLoan: "Elija un contrato",
    whichInstalment: "Cuota",
    chooseInstalment: "Elija una cuota",
    chooseAccount: "Elija una cuenta",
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
    startDate: "Fecha de inicio (AAAA-MM-DD)",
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
    totalPayment: "Usted paga",
    closingBalance: "Deuda después",
    journalEntryId: "ID de asiento",
    journalEntryNumber: "Asiento contable",
    postedAt: "Contabilizado el",
    total: "Total",
    facilities: "Contratos",
    instalments: "Cuotas",
    currencyTotals: "Totales por divisa",
    totalPrincipal: "Capital total",
    totalInterest: "Intereses totales",
    totalPayments: "Pagos totales",
    remainingInstalments: "Cuotas pendientes",
    presentValue: "Valor actual del pasivo",
    initialRouAsset: "Activo ROU inicial",
    monthlyRouAmortization: "Amortización mensual ROU",
    finalMonthRouAmortization: "Amortización ROU último mes",
    totalLeasePayments: "Pagos totales del leasing",
    totalInterestUnwinding: "Intereses devengados totales",
    impliedMonthlyPayment: "Cuota mensual implícita",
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
        "Inicie sesión para acceder a los cuadros de préstamos y arrendamientos.",
    },
    validation: {
      title: "Datos no válidos",
      description:
        "Revise el principal, valor residual, interés, fechas, plazo y cuentas contables.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tiene permiso para realizar esta acción en esta empresa.",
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
      description: "Tiene cambios sin guardar en este formulario.",
    },
    invalidSchedule:
      "El principal debe ser positivo (máx. 2 decimales), el valor residual no puede superarlo, la fecha debe ser AAAA-MM-DD y el plazo de 1–360 meses.",
    invalidAccounts:
      "Todas las cuentas contables deben estar activas, ser imputables, distintas y pertenecer a esta empresa.",
    missingAccounts:
      "Se requieren las cuentas de pasivo, gastos financieros (si interés > 0) y banco/acreedor.",
    missingInstalmentTarget:
      "Indique un ID de cuota o un número de cuota para contabilizar.",
    facilityNotFound: "Contrato no encontrado para esta empresa.",
    facilityCancelled:
      "No se pueden contabilizar cuotas de un contrato cancelado.",
    instalmentNotFound: "Cuota no encontrada para este contrato.",
    alreadyPosted: "Esta cuota ya ha sido contabilizada en el libro mayor.",
    instalmentNotScheduled:
      "Solo se pueden contabilizar cuotas en estado programado.",
    invalidPostingDate:
      "Introduzca una fecha contable válida en formato AAAA-MM-DD.",
    periodClosed:
      "Ningún periodo contable abierto cubre la fecha contable seleccionada.",
    exchangeRateRequired:
      "Se requiere un tipo de cambio cuando la divisa del contrato difiere de la divisa funcional.",
    invalidJournalEntry:
      "Las líneas del asiento generado no cuadran en partida doble.",
  },
};
