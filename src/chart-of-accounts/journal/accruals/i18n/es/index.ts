import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "diario",
    accruals: "periodificaciones",
    recurring: "recurrentes",
  },
  cron: {
    name: "Ejecución de periodificaciones y asientos recurrentes",
    description:
      "Contabiliza las cuotas mensuales vencidas de devengos, diferidos y asientos recurrentes en calendarios activos habilitados.",
  },
  list: {
    title: "Gastos e ingresos repartidos por meses",
    titleShort: "Repartido por meses",
    description:
      "Por ejemplo, un seguro anual que corresponde a doce meses o un asiento que se repite cada mes.",
    success: "Calendarios de periodificación cargados",
    empty: "Aún no hay nada repartido por meses.",
    createAction: "Repartir un importe",
    runDueAction: "Contabilizar lo pendiente",
    activeSchedules: "En curso",
    postedInstallments: "Meses contabilizados",
    pendingInstallments: "Meses pendientes",
    autoPostOn: "Se contabiliza solo",
    autoPostOff: "Contabilizas a mano",
    progress: "{{posted}} de {{total}} contabilizados",
    installmentsTitle: "Mes a mes",
  },
  get: {
    title: "Importe repartido por meses",
    titleShort: "Importe repartido",
    description:
      "Un importe, sus cuentas y lo que está contabilizado mes a mes.",
  },
  create: {
    title: "Repartir un importe por meses",
    titleShort: "Repartir un importe",
    description:
      "Cada mes recibe su parte en los libros. Al guardar aún no se contabiliza nada.",
    success: "Guardado",
    createdNotice: "{{scheduleNumber}}, {{count}} meses.",
    submitAction: "Guardar",
    detailsSection: "¿Qué quieres repartir?",
    accountsSection: "Cuentas de cada mes",
    previewSection: "Mes a mes",
    previewEmpty:
      "Indica el importe, el número de meses y el mes de inicio para ver la cuota mensual.",
    previewTotal: "{{count}} meses, {{total}} en total",
    autoPostHint:
      'Con la opción desactivada, contabilizas cada mes desde "Contabilizar lo pendiente".',
    selectAccount: "Seleccionar cuenta",
    viewSchedules: "Volver a la lista",
    runDueAction: "Contabilizar lo pendiente",
    readOnlyNotice:
      "Solo tiene acceso de lectura a la contabilidad de esta empresa.",
    back: "Atrás",
  },
  run: {
    title: "Contabilizar los meses pendientes",
    titleShort: "Contabilizar lo pendiente",
    description: "Revisa los asientos antes de contabilizarlos.",
    success: "Hecho",
    previewRun: "Ver primero",
    applyRun: "Contabilizar ahora",
    openSchedules: "Volver a la lista",
    empty: "No hay nada pendiente hasta este mes.",
    back: "Atrás",
    previewTitle:
      "Aún no has contabilizado los asientos. Revisa la lista y pulsa «Contabilizar ahora».",
    summary: "Contabilizados: {{booked}}. Con error: {{failed}}.",
  },
  kind: {
    PREPAID_EXPENSE: "Pagado por adelantado (p. ej. seguro)",
    DEFERRED_REVENUE: "Cobrado por adelantado (p. ej. plan anual)",
    ACCRUED_EXPENSE: "Gasto, factura aún por llegar",
    ACCRUED_REVENUE: "Ingreso, factura aún por emitir",
    ESTIMATED_ITEM: "Importe estimado",
    RECURRING: "El mismo asiento cada mes",
  },
  scheduleStatus: {
    ACTIVE: "Activo",
    COMPLETED: "Completado",
    PAUSED: "Pausado",
    CANCELLED: "Cancelado",
  },
  installmentStatus: {
    PENDING: "Pendiente",
    POSTED: "Contabilizado",
    SKIPPED: "Omitida",
    FAILED: "Fallida",
  },
  runOutcome: {
    POSTED: "Contabilizado",
    PREVIEW: "Vista previa",
    SKIPPED: "Omitida",
    FAILED: "Fallida",
  },
  fields: {
    companyId: "Empresa",
    scheduleId: "ID de calendario",
    scheduleNumber: "Número",
    kind: "Tipo",
    name: "Nombre",
    description: "Texto del asiento",
    evidenceReference: "Número de contrato o factura",
    debitAccountId: "Cuenta debe",
    creditAccountId: "Cuenta haber",
    currency: "Moneda",
    totalAmount: "Importe total",
    postedAmount: "Contabilizado hasta ahora",
    remainingAmount: "Por contabilizar",
    createdAt: "Creado",
    startMonth: "Primer mes",
    installmentCount: "Cuántos meses",
    autoPost: "Contabilizar cada mes automáticamente",
    status: "Estado",
    asOfMonth: "Hasta (incluido)",
    dryRun: "Simulación",
    installmentIndex: "#",
    periodMonth: "Mes",
    postingDate: "Fecha del asiento",
    amount: "Importe",
    journalEntryNumber: "Asiento de diario",
    lastError: "Último error",
    postedAt: "Contabilizado el",
    total: "Total",
    schedules: "Entradas",
    installments: "Meses",
    processedCount: "Procesadas",
    postedCount: "Contabilizadas",
    previewCount: "Vista previa",
    skippedCount: "Omitidas",
    failedCount: "Fallidas",
    completedScheduleCount: "Calendarios completados",
    items: "Elementos procesados",
  },
  placeholders: {
    name: "Seguro de oficina 2027",
    description: "Parte del seguro de oficina",
    evidenceReference: "POL-2027-88",
    startMonth: "2026-01",
    asOfMonth: "2026-03",
  },
  errors: {
    unauthorized: {
      title: "Inicio de sesión requerido",
      description:
        "Inicia sesión para acceder a los calendarios de periodificación.",
    },
    validation: {
      title: "Datos de calendario no válidos",
      description:
        "Revisa las cuentas, el importe, el mes de inicio y el número de cuotas.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tiene permiso para realizar esta acción en esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el calendario o la empresa solicitada.",
    },
    conflict: {
      title: "Conflicto de contabilización",
      description:
        "El periodo contable para esta cuota está cerrado o bloqueado.",
    },
    server: {
      title: "Error del servidor",
      description:
        "No se pudieron procesar los calendarios de periodificación.",
    },
    unknown: {
      title: "Error inesperado",
      description:
        "Se produjo un error inesperado al procesar los calendarios.",
    },
    network: {
      title: "Error de red",
      description: "Se interrumpió la conexión durante el procesamiento.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar en este formulario.",
    },
    sameAccounts: "Las cuentas de debe y haber deben ser distintas.",
    invalidAccounts:
      "Ambas cuentas deben ser cuentas activas y contabilizables de esta empresa.",
    invalidAmount:
      "El importe total debe ser positivo (máx. 2 decimales) y al menos 0,01 por cuota.",
    invalidMonth: "Elige el mes y el año.",
    periodClosed:
      "Ningún periodo contable abierto cubre la fecha contable de esta cuota.",
    scheduleNotFound: "No se encontró el calendario para esta empresa.",
  },
};
