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
    title: "Periodificaciones y calendarios recurrentes",
    titleShort: "Periodificaciones",
    description:
      "Controle gastos anticipados, ingresos diferidos, partidas devengadas y asientos mensuales recurrentes.",
    success: "Calendarios de periodificación cargados",
    empty:
      "Todavía no se han creado calendarios de periodificación o recurrentes para esta empresa.",
    createAction: "Nuevo calendario",
    runDueAction: "Contabilizar vencidas",
    allKinds: "Todos los tipos",
    allStatuses: "Todos los estados",
    back: "Atrás",
    pickCompany:
      "Seleccione una empresa para ver los calendarios de periodificación.",
    activeSchedules: "Calendarios activos",
    postedInstallments: "Cuotas contabilizadas",
    pendingInstallments: "Cuotas pendientes",
    autoPostOn: "Autocontabilización activa",
    autoPostOff: "Solo ejecución manual",
    progress: "{{posted}} / {{total}} contabilizadas",
    installmentsTitle: "Cuotas mensuales",
    openJournal: "Abrir diario",
  },
  create: {
    title: "Crear calendario de periodificación o recurrente",
    titleShort: "Nuevo calendario",
    description:
      "Defina un calendario mensual exacto al céntimo para devengos, diferidos, partidas estimadas o asientos recurrentes.",
    success: "Calendario creado",
    createdNotice:
      "Calendario {{scheduleNumber}} creado con {{count}} cuotas mensuales.",
    submitAction: "Crear calendario",
    detailsSection: "Datos del calendario",
    accountsSection: "Cuentas de debe y haber",
    previewSection: "Vista previa de cuotas mensuales",
    previewEmpty:
      "Introduzca un importe total positivo, mes inicial (AAAA-MM) y número de cuotas (1–120) para ver el desglose.",
    previewTotal: "Suma de {{count}} cuotas: {{total}}",
    autoPostHint:
      "Opcional: desactivado por defecto. Al activarlo, la tarea diaria contabiliza automáticamente las cuotas vencidas.",
    selectAccount: "Seleccionar cuenta",
    viewSchedules: "Todos los calendarios",
    runDueAction: "Contabilizar vencidas",
    readOnlyNotice:
      "Solo tiene acceso de lectura a la contabilidad de esta empresa.",
    back: "Atrás",
  },
  run: {
    title: "Ejecutar cuotas de periodificación vencidas",
    titleShort: "Ejecutar periodificaciones",
    description:
      "Previsualice o contabilice las cuotas mensuales vencidas de los calendarios activos.",
    success: "Ejecución completada",
    previewRun: "Previsualizar cuotas vencidas",
    applyRun: "Contabilizar cuotas vencidas",
    openSchedules: "Ver calendarios",
    empty:
      "No hay cuotas pendientes vencidas para el mes de corte seleccionado.",
    back: "Atrás",
  },
  kind: {
    PREPAID_EXPENSE: "Gasto anticipado",
    DEFERRED_REVENUE: "Ingreso diferido",
    ACCRUED_EXPENSE: "Gasto devengado",
    ACCRUED_REVENUE: "Ingreso devengado",
    ESTIMATED_ITEM: "Partida estimada",
    RECURRING: "Asiento recurrente",
  },
  scheduleStatus: {
    ACTIVE: "Activo",
    COMPLETED: "Completado",
    PAUSED: "Pausado",
    CANCELLED: "Cancelado",
  },
  installmentStatus: {
    PENDING: "Pendiente",
    POSTED: "Contabilizada",
    SKIPPED: "Omitida",
    FAILED: "Fallida",
  },
  runOutcome: {
    POSTED: "Contabilizada",
    PREVIEW: "Vista previa",
    SKIPPED: "Omitida",
    FAILED: "Fallida",
  },
  fields: {
    companyId: "Empresa",
    scheduleId: "ID de calendario",
    scheduleNumber: "Número de calendario",
    kind: "Tipo de calendario",
    name: "Nombre del calendario",
    description: "Descripción",
    evidenceReference: "Referencia documental",
    debitAccountId: "Cuenta debe",
    creditAccountId: "Cuenta haber",
    currency: "Moneda",
    totalAmount: "Importe total",
    startMonth: "Mes inicial (AAAA-MM)",
    installmentCount: "Cuotas (meses)",
    autoPost: "Contabilización automática por cron diario",
    status: "Estado",
    asOfMonth: "Mes de corte (AAAA-MM)",
    dryRun: "Simulación",
    installmentIndex: "#",
    periodMonth: "Mes",
    postingDate: "Fecha contable",
    amount: "Importe",
    journalEntryNumber: "Asiento de diario",
    lastError: "Último error",
    postedAt: "Contabilizado el",
    total: "Total",
    schedules: "Calendarios",
    installments: "Cuotas",
    processedCount: "Procesadas",
    postedCount: "Contabilizadas",
    previewCount: "Vista previa",
    skippedCount: "Omitidas",
    failedCount: "Fallidas",
    completedScheduleCount: "Calendarios completados",
    items: "Elementos procesados",
  },
  placeholders: {
    name: "p. ej. Periodificación seguro anual",
    description: "Imputación mensual del seguro pagado por adelantado",
    evidenceReference: "p. ej. POL-2026-88 / Contrato n.º 4",
    startMonth: "2026-01",
    asOfMonth: "2026-03",
  },
  errors: {
    unauthorized: {
      title: "Inicio de sesión requerido",
      description:
        "Inicie sesión para acceder a los calendarios de periodificación.",
    },
    validation: {
      title: "Datos de calendario no válidos",
      description:
        "Revise las cuentas, el importe, el mes inicial y el número de cuotas.",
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
      description: "Tiene cambios sin guardar en este formulario.",
    },
    sameAccounts: "Las cuentas de debe y haber deben ser distintas.",
    invalidAccounts:
      "Ambas cuentas deben ser cuentas activas y contabilizables de esta empresa.",
    invalidAmount:
      "El importe total debe ser positivo (máx. 2 decimales) y al menos 0,01 por cuota.",
    invalidMonth: "Introduzca un mes válido en formato AAAA-MM.",
    periodClosed:
      "Ningún periodo contable abierto cubre la fecha contable de esta cuota.",
    scheduleNotFound: "No se encontró el calendario para esta empresa.",
  },
};
