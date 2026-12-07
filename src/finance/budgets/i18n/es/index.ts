import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "Finanzas",
    budgets: "Presupuestos",
    variance: "Desviaciones",
    planning: "Planificación",
  },
  status: {
    DRAFT: "Borrador",
    ACTIVE: "Activo",
    ARCHIVED: "Archivado",
  },
  accountType: {
    REVENUE: "Ingreso",
    EXPENSE: "Gasto",
  },
  manageActions: {
    CREATE_BUDGET: "Crear presupuesto",
    UPDATE_BUDGET: "Actualizar presupuesto",
    UPSERT_LINES: "Guardar líneas mensuales",
    SET_STATUS: "Cambiar estado",
  },
  manage: {
    title: "Presupuestos anuales y mensuales",
    titleShort: "Presupuestos",
    description:
      "Defina presupuestos anuales y mensuales por cuenta contable con alcance opcional de centro de coste.",
    saveTitle: "Guardar presupuesto",
    saveTitleShort: "Guardar presupuesto",
    saveDescription:
      "Cree o actualice presupuestos, objetivos mensuales y estados del ciclo de vida.",
    success: "Presupuestos cargados",
    saveSuccess: "Presupuesto guardado",
  },
  variance: {
    title: "Desviación presupuesto vs. real",
    titleShort: "Desviación presupuestaria",
    description:
      "Compare los importes presupuestados con la contabilidad real, destacando gastos excedidos e ingresos bajo objetivo.",
    success: "Desviación presupuestaria calculada",
  },
  fields: {
    companyId: "Empresa",
    budgetId: "Presupuesto",
    action: "Acción",
    name: "Nombre del presupuesto",
    fiscalYear: "Ejercicio fiscal",
    currency: "Divisa",
    status: "Estado",
    dimensionId: "Centro de coste / dimensión",
    accountId: "Cuenta contable",
    month: "Mes",
    budgetAmount: "Importe presupuestado",
    note: "Nota",
    lines: "Líneas de presupuesto",
    replaceAll: "Reemplazar líneas existentes",
    fromMonth: "Desde mes",
    toMonth: "Hasta mes",
    canWrite: "Puede editar",
    budgets: "Presupuestos",
    totalBudgetRevenue: "Ingresos presupuestados",
    totalActualRevenue: "Ingresos reales",
    revenueVariance: "Desviación de ingresos",
    totalBudgetExpenses: "Gastos presupuestados",
    totalActualExpenses: "Gastos reales",
    expenseVariance: "Desviación de gastos",
    budgetNetProfit: "Resultado presupuestado",
    actualNetProfit: "Resultado real",
    netProfitVariance: "Desviación del resultado",
    overBudgetCount: "Gastos excedidos",
    underTargetCount: "Ingresos bajo objetivo",
    variance: "Desviación",
    variancePercent: "Desv. %",
    actualAmount: "Real",
    monthlyTotals: "Desglose mensual",
  },
  placeholders: {
    companyId: "Seleccione una empresa",
    name: "p. ej. Presupuesto operativo 2026",
    currency: "EUR",
    note: "Supuesto o nota opcional",
    budgetId: "Seleccione un presupuesto",
  },
  widget: {
    back: "Volver",
    selectCompany:
      "Seleccione una empresa para gestionar o revisar presupuestos.",
    noBudgets: "Aún no se han creado presupuestos para esta empresa.",
    noLines: "Aún no hay líneas configuradas para este presupuesto.",
    noVarianceData:
      "No hay ningún presupuesto seleccionado o disponible para el informe.",
    openVariance: "Presupuesto vs. real",
    openManage: "Gestionar presupuestos",
    openDimensions: "Centros de coste",
    createBudgetTitle: "Nuevo presupuesto",
    createBudgetBtn: "Crear presupuesto",
    activateBtn: "Activar",
    archiveBtn: "Archivar",
    allStatuses: "Todos los estados",
    companyWide: "Toda la empresa",
    budgetsSection: "Presupuestos ({{count}})",
    linesSection: "Líneas mensuales ({{count}})",
    monthlySection: "Resumen mensual ({{from}} – {{to}})",
    revenueSection: "Ingresos",
    expensesSection: "Gastos",
    colName: "Presupuesto",
    colYear: "Año",
    colCurrency: "Divisa",
    colDimension: "Alcance",
    colStatus: "Estado",
    colRevenueBudget: "Objetivo ingresos",
    colExpenseBudget: "Límite gastos",
    colActions: "Acciones",
    colAccount: "Cuenta",
    colMonth: "Mes",
    colBudget: "Presupuesto",
    colActual: "Real",
    colVariance: "Desviación",
    colVariancePct: "Desv. %",
    colAlert: "Estado",
    colNetBudget: "Neto presupuesto",
    colNetActual: "Neto real",
    overBudgetBadge: "Excedido",
    underTargetBadge: "Bajo objetivo",
    favorableBadge: "Favorable",
    unfavorableBadge: "Desfavorable",
    onTrackBadge: "En objetivo",
    totalRevenueRow: "Total ingresos",
    totalExpensesRow: "Total gastos",
    netProfitRow: "Resultado neto",
    monthLabel: "Mes {{month}}",
    periodLabel: "EJ {{year}} · M{{from}}–M{{to}}",
    drillHint:
      "Haga clic en una cuenta para consultar los asientos contabilizados.",
    downloadCsv: "Exportar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "Copiado",
    copyFailed: "Error al copiar",
    excludedOtherCurrencies:
      "Se excluyeron {{count}} línea(s) en otras divisas sin conversión a {{currency}}.",
    alertsBannerTitle:
      "{{over}} línea(s) de gasto sobre presupuesto, {{under}} línea(s) de ingreso bajo objetivo",
    readOnlyHint:
      "Se requiere rol de contable para crear o modificar presupuestos.",
  },
  validation: {
    budgetNotFound: "Presupuesto no encontrado para esta empresa.",
    foreignResource: "El recurso pertenece a otra empresa.",
    dimensionNotFound: "Centro de coste / dimensión no encontrada.",
    dimensionInactive:
      "No se puede limitar un presupuesto a una dimensión inactiva.",
    invalidAccount:
      "Cada línea de presupuesto debe apuntar a una cuenta activa imputable de esta empresa.",
    invalidMonthRange:
      "El mes inicial debe ser menor o igual que el mes final.",
    duplicateAccountMonth:
      "Cada combinación de cuenta y mes solo puede aparecer una vez.",
    missingRequiredFields:
      "Faltan campos obligatorios para la acción seleccionada.",
    invalidCurrency: "La divisa debe ser un código ISO válido de 3 letras.",
  },
  errors: {
    unauthorized: {
      title: "Inicio de sesión requerido",
      description:
        "Debe iniciar sesión para acceder a presupuestos e informes de desviación.",
    },
    validation: {
      title: "Solicitud de presupuesto no válida",
      description: "Revise los datos enviados e inténtelo de nuevo.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tiene permiso para ver o modificar los presupuestos de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el presupuesto o la dimensión solicitada.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Esta operación entra en conflicto con el estado actual del presupuesto.",
    },
    server: {
      title: "Error del servidor",
      description: "Ocurrió un error inesperado al procesar los presupuestos.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor. Inténtelo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Se produjo un error inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tiene cambios sin guardar en el presupuesto.",
    },
  },
};
