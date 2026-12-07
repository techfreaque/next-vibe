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
    ANNUITY: "Cuota constante (anualidad)",
    LINEAR_PRINCIPAL: "Lineal (capital constante)",
    INTEREST_ONLY: "Solo intereses / bullet",
  },
  dayCountBasis: {
    "30_360": "30/360",
    ACT_365: "ACT/365",
    ACT_360: "ACT/360",
  },
  facilityStatus: {
    ACTIVE: "Activo",
    PAID_OFF: "Amortizado",
    CANCELLED: "Cancelado",
  },
  instalmentStatus: {
    SCHEDULED: "Programado",
    POSTED: "Contabilizado",
    SKIPPED: "Omitido",
  },
  list: {
    title: "Préstamos y pasivos por arrendamiento",
    titleShort: "Deuda y leasing",
    description:
      "Gestione préstamos bancarios, préstamos de socios y calendarios de arrendamiento financiero y operativo con contabilización en el libro mayor.",
    success: "Contratos de deuda cargados",
    empty:
      "Aún no se han registrado préstamos ni arrendamientos para esta empresa.",
    createAction: "Nuevo préstamo o leasing",
    postInstalmentAction: "Contabilizar cuota",
    openJournal: "Abrir asiento",
    allTypes: "Todos los tipos",
    allStatuses: "Todos los estados",
    back: "Volver",
    pickCompany:
      "Seleccione una empresa para consultar sus calendarios de préstamos y arrendamientos.",
    currencyTotalsTitle: "Saldos pendientes por divisa",
    currencyTotalsHint:
      "Los saldos se agrupan estrictamente por divisa y nunca se suman entre divisas distintas.",
    facilitiesCount: "{{active}} activos / {{total}} en total",
    remainingPrincipal: "Capital pendiente",
    remainingInterest: "Intereses pendientes",
    totalScheduledOutflow: "Salida programada",
    nextDueLabel: "Próximo vencimiento: #{{number}} el {{date}} ({{amount}})",
    noUpcomingInstalment: "No hay cuotas programadas pendientes",
    progress: "{{posted}} / {{total}} contabilizadas",
    instalmentsTitle: "Cuadro de amortización",
    leaseDraftBadge:
      "Borrador contable — pendiente de revisión de políticas por el contador",
    leaseSectionTitle: "Pasivo por arrendamiento y activo ROU (borrador)",
    leaseDraftNotice:
      "Resumen borrador de pasivo por arrendamiento y derecho de uso (ROU). Revise la clasificación y la tasa de descuento con su contador antes del cierre.",
  },
  create: {
    title: "Crear calendario de préstamo o arrendamiento",
    titleShort: "Nuevo préstamo / leasing",
    description:
      "Configure un préstamo o arrendamiento con amortización exacta al céntimo en modalidad anualidad, lineal o solo intereses.",
    success: "Contrato creado",
    previewSuccess: "Vista previa calculada",
    createdNotice: "Contrato {{facilityNumber}} creado con {{count}} cuotas.",
    previewNotice:
      "Vista previa generada para {{count}} cuotas. No se guardó ningún registro.",
    submitAction: "Crear contrato",
    previewAction: "Previsualizar cuadro",
    detailsSection: "Condiciones del contrato",
    accountsSection: "Cuentas contables predeterminadas (opcional)",
    accountsHint:
      "Puede asignar las cuentas ahora o indicarlas al contabilizar una cuota.",
    previewSection: "Vista previa exacta al céntimo",
    previewEmpty:
      "Introduzca un capital positivo, una fecha de inicio válida (AAAA-MM-DD) y un plazo (1–360 meses).",
    previewSummary:
      "{{count}} cuotas · Capital {{principal}} · Intereses {{interest}} · Total {{total}}",
    selectAccount: "Seleccionar cuenta",
    noAccountSelected: "Sin asignar",
    viewFacilities: "Todos los préstamos y leasings",
    postFirstAction: "Contabilizar cuota #1",
    readOnlyNotice:
      "Solo tiene acceso de lectura al libro de tesorería de esta empresa.",
    back: "Volver",
  },
  postInstalment: {
    title: "Contabilizar cuota en el libro mayor",
    titleShort: "Contabilizar cuota",
    description:
      "Contabiliza de forma atómica una cuota programada en el libro mayor (Debe Pasivo + Debe Intereses / Haber Banco o Acreedor).",
    success: "Cuota contabilizada en el libro mayor",
    postedNotice:
      "Cuota #{{number}} de {{facilityNumber}} contabilizada en el asiento {{entryNumber}}.",
    paidOffNotice:
      "Todas las cuotas han sido contabilizadas — el contrato pasa a estado Amortizado.",
    submitAction: "Contabilizar en libro mayor",
    detailsSection: "Cuota y fecha contable",
    accountsSection: "Cuentas contables alternativas (opcional)",
    accountsHint:
      "Déjelas vacías para usar las cuentas del contrato. Indique el tipo de cambio si la divisa difiere de la funcional.",
    openJournal: "Abrir asiento contable",
    viewFacilities: "Volver a préstamos y leasings",
    back: "Volver",
  },
  fields: {
    companyId: "Empresa",
    facilityId: "ID de contrato",
    facilityNumber: "Número de contrato",
    facilityType: "Tipo de contrato",
    amortizationMethod: "Método de amortización",
    dayCountBasis: "Base de cálculo de días",
    name: "Nombre del contrato",
    lenderName: "Prestamista / arrendador",
    currency: "Divisa",
    principalAmount: "Importe principal",
    annualInterestRatePercent: "Tipo de interés anual (%)",
    startDate: "Fecha de inicio (AAAA-MM-DD)",
    termMonths: "Plazo (meses)",
    residualValue: "Valor residual / cuota final",
    liabilityAccountId: "Cuenta de pasivo principal",
    interestExpenseAccountId: "Cuenta de gastos financieros",
    cashAccountId: "Cuenta de banco / acreedor",
    status: "Estado",
    dryRun: "Solo vista previa (dry-run)",
    instalmentId: "ID de cuota",
    instalmentNumber: "#",
    dueDate: "Fecha de vencimiento",
    postingDate: "Fecha contable",
    exchangeRate: "Tipo de cambio (a divisa funcional)",
    openingBalance: "Saldo inicial",
    principalPayment: "Capital",
    interestPayment: "Intereses",
    totalPayment: "Cuota total",
    closingBalance: "Saldo final",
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
