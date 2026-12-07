import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Estado de Cambios en el Patrimonio",
  titleShort: "Patrimonio",
  description:
    "Conciliación por columnas del patrimonio neto entre saldo inicial, resultado del período, aportes de capital, dividendos, reservas y saldo final desde el libro mayor contabilizado.",
  companyId: {
    label: "Empresa",
    description:
      "Empresa para la que se calcula el estado de cambios en el patrimonio",
    placeholder: "Seleccionar empresa",
  },
  from: {
    label: "Desde",
    description: "Primer día del período informado",
    placeholder: "AAAA-MM-DD",
  },
  to: {
    label: "Hasta",
    description: "Último día del período informado",
    placeholder: "AAAA-MM-DD",
  },
  currency: {
    label: "Moneda",
    placeholder: "Automática",
  },
  response: {
    company: "Empresa",
    currency: "Moneda",
    from: "Desde",
    to: "Hasta",
    rowKey: "Movimiento",
    shareCapital: "Capital social",
    reserves: "Reservas y otro patrimonio",
    retainedEarnings: "Resultados acumulados",
    currentPeriodResult: "Resultado del período",
    total: "Patrimonio total",
    accountId: "ID de cuenta",
    code: "Código",
    name: "Cuenta",
    subtype: "Subtipo",
    column: "Componente patrimonial",
    openingBalance: "Saldo inicial",
    additions: "Aumentos",
    reductions: "Disminuciones",
    transfers: "Traspasos / ajustes",
    periodChange: "Variación del período",
    closingBalance: "Saldo final",
    openingEquity: "Patrimonio inicial",
    closingEquity: "Patrimonio final",
    computedClosingEquity: "Patrimonio final calculado",
    netChangeInEquity: "Cambio neto del patrimonio",
    netIncome: "Utilidad / (pérdida) del período",
    totalRevenue: "Ingresos totales",
    totalExpenses: "Gastos totales",
    capitalMovements: "Movimientos de capital (neto)",
    capitalContributions: "Aportes de capital",
    capitalReductions: "Reducciones de capital",
    dividendsDistributions: "Dividendos y distribuciones",
    retainedEarningsMovements: "Movimientos en resultados acumulados",
    reserveMovements: "Movimientos en reservas",
    priorPeriodAndReserveAdjustments:
      "Ajustes de períodos anteriores y reservas",
    difference: "Diferencia de conciliación",
    reconciles: "Conciliado",
    matrix: "Matriz de cambios en el patrimonio",
    accounts: "Detalle de cuentas patrimoniales",
  },
  widget: {
    selectCompany:
      "Seleccione una empresa para ver su estado de cambios en el patrimonio.",
    back: "Volver",
    switchReport: "Cambiar informe",
    navBalanceSheet: "Balance general",
    navProfitLoss: "Estado de resultados",
    navCashFlow: "Flujo de efectivo",
    navStatementNotes: "Notas a los estados",
    navPostingReview: "Revisión de asientos",
    periodRange: "{{from}} a {{to}}",
    reconciled: "Conciliado con el Balance",
    discrepancy: "Diferencia: {{amount}}",
    discrepancyDetail:
      "El patrimonio final calculado difiere del libro mayor en {{amount}}. Revise los asientos contabilizados.",
    matrixSection: "Evolución del patrimonio neto",
    accountsSection: "Desglose de cuentas patrimoniales contabilizadas",
    noAccounts: "No hay saldos patrimoniales contabilizados en el período.",
    drillHint:
      "Haga clic en cualquier cuenta para abrir su libro mayor en este período.",
    colMovement: "Movimiento",
    colShareCapital: "Capital social",
    colReserves: "Reservas",
    colRetainedEarnings: "Resultados acum.",
    colCurrentResult: "Resultado actual",
    colTotal: "Total patrimonio",
    colAccount: "Cuenta",
    colComponent: "Componente",
    colOpening: "Inicial",
    colAdditions: "Aumentos",
    colReductions: "Disminuciones",
    colTransfers: "Traspasos",
    colClosing: "Final",
    rowOpeningBalance: "Saldo inicial",
    rowNetIncome: "Resultado del período",
    rowCapitalContributions: "Aportes / (reducciones) de capital",
    rowDividendsDistributions: "Dividendos y distribuciones",
    rowPriorPeriodAndReserves:
      "Ajustes de períodos anteriores, reservas y traspasos",
    rowClosingBalance: "Saldo final",
    noticeTitle: "Informe contable de gestión",
    noticeBody:
      "Estado de cambios en el patrimonio calculado a partir de asientos contabilizados para revisión contable y de gestión. No constituye una presentación legal certificada.",
    downloadCsv: "Descargar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "CSV copiado",
    copyFailed: "No se pudo copiar el CSV. Inténtelo de nuevo.",
  },
  tags: {
    ledger: "Libro mayor",
    reports: "Informes",
    equityChanges: "Cambios en el patrimonio",
  },
  errors: {
    unauthorized: {
      title: "No autorizado",
      description:
        "Se requiere autenticación para ver el estado de cambios en el patrimonio.",
    },
    validation: {
      title: "Parámetros inválidos",
      description:
        "Verifique la empresa, el rango de fechas y el filtro de moneda.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tiene permisos para ver los informes de esta empresa.",
    },
    server: {
      title: "No se pudo calcular el estado de cambios en el patrimonio",
      description:
        "Ocurrió un error inesperado al calcular el estado de cambios en el patrimonio.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error desconocido.",
    },
    conflict: {
      title: "Monedas mixtas en el libro mayor",
      description:
        "Los asientos abarcan varias monedas sin conversión completa a la moneda funcional. Seleccione un filtro de moneda.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor.",
    },
    notFound: {
      title: "Empresa no encontrada",
      description: "No se encontró la empresa solicitada.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Hay cambios sin guardar.",
    },
  },
  success: {
    title: "Estado de cambios en el patrimonio listo",
    description:
      "Estado de cambios en el patrimonio calculado desde el libro mayor.",
  },
};
