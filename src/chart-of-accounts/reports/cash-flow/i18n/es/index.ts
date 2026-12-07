import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Estado de Flujos de Efectivo",
  titleShort: "Flujo de Efectivo",
  description:
    "Estado de flujos de efectivo por el método indirecto que concilia el efectivo inicial y final a partir de asientos contabilizados.",
  companyId: {
    label: "Empresa",
    description:
      "Empresa para la que se calcula el estado de flujos de efectivo",
    placeholder: "Seleccione una empresa",
  },
  from: {
    label: "Fecha inicial",
    description: "Primer día del período de informe",
    placeholder: "AAAA-MM-DD",
  },
  to: {
    label: "Fecha final",
    description: "Último día del período de informe",
    placeholder: "AAAA-MM-DD",
  },
  currency: {
    label: "Moneda",
    placeholder: "Automática",
  },
  response: {
    company: "Empresa",
    currency: "Moneda",
    from: "Fecha inicial",
    to: "Fecha final",
    accountId: "ID de cuenta",
    code: "Código",
    name: "Cuenta",
    subtype: "Subtipo",
    amount: "Efecto en efectivo",
    openingBalance: "Saldo inicial",
    closingBalance: "Saldo final",
    openingCash: "Efectivo y equivalentes iniciales",
    closingCash: "Efectivo y equivalentes finales",
    netChangeInCash: "Variación neta de efectivo",
    netIncome: "Resultado neto del período",
    totalRevenue: "Ingresos totales",
    totalExpenses: "Gastos totales",
    operatingNonCash: "Ajustes sin movimiento de efectivo",
    totalNonCashAdjustments: "Total ajustes sin efectivo",
    operatingWorkingCapital: "Cambios en el capital de trabajo",
    totalWorkingCapitalChanges: "Total cambios en capital de trabajo",
    operatingCashFlow: "Flujo neto de actividades de operación",
    investing: "Actividades de inversión",
    investingCashFlow: "Flujo neto de actividades de inversión",
    financing: "Actividades de financiación",
    financingCashFlow: "Flujo neto de actividades de financiación",
    unclassified: "Movimientos de balance no clasificados",
    unclassifiedCashFlow: "Total movimientos no clasificados",
    cashSummary: "Desglose de efectivo y equivalentes",
    computedClosingCash: "Efectivo final calculado",
    difference: "Diferencia de conciliación",
    reconciles: "Conciliado",
  },
  widget: {
    selectCompany:
      "Seleccione una empresa para ver su estado de flujos de efectivo.",
    back: "Volver",
    switchReport: "Cambiar informe",
    navProfitLoss: "Pérdidas y Ganancias",
    navBalanceSheet: "Balance General",
    navTrialBalance: "Balance de Comprobación",
    navPostingReview: "Revisión de Asientos",
    periodRange: "{{from}} a {{to}}",
    reconciled: "Conciliado",
    reconciledDetail:
      "El efectivo inicial más los flujos operativos, de inversión y de financiación coincide exactamente con el efectivo final.",
    discrepancy: "Discrepancia: {{amount}}",
    discrepancyDetail:
      "El efectivo final calculado difiere del libro mayor en {{amount}}. Revise los asientos en Revisión de Asientos.",
    operatingSection: "Actividades de operación (método indirecto)",
    nonCashSubheading: "Ajustes sin efectivo (depreciación y amortización)",
    workingCapitalSubheading: "Cambios en el capital de trabajo",
    investingSection: "Actividades de inversión",
    financingSection: "Actividades de financiación",
    unclassifiedSection: "Movimientos de balance no clasificados",
    unclassifiedHint:
      "{{count}} cuenta(s) de balance usan un subtipo genérico y se muestran aquí para no omitir ningún movimiento en la conciliación.",
    cashSummarySection: "Conciliación de efectivo y equivalentes",
    noMovements:
      "Sin movimientos en esta sección durante el período seleccionado.",
    noCashAccounts: "Sin saldos de caja o bancos en el período seleccionado.",
    colAccount: "Cuenta",
    colSubtype: "Subtipo",
    colOpening: "Inicial",
    colClosing: "Final",
    colCashEffect: "Efecto en efectivo",
    colPeriodChange: "Variación",
    drillHint:
      "Haga clic en cualquier cuenta para abrir su libro mayor del período.",
    managementNoticeTitle: "Informe contable de gestión",
    managementNoticeBody:
      "Estado de flujos de efectivo por método indirecto calculado a partir de asientos contabilizados para revisión interna. No constituye una presentación legal certificada.",
    downloadCsv: "Descargar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "CSV copiado",
    copyFailed: "No se pudo copiar el CSV. Inténtelo de nuevo.",
    sectionCol: "Sección",
    summarySection: "Conciliación de efectivo",
  },
  tags: {
    ledger: "Libro Mayor",
    reports: "Informes",
    cashFlow: "Flujo de Efectivo",
  },
  errors: {
    unauthorized: {
      title: "No autorizado",
      description:
        "Se requiere autenticación para ver el estado de flujos de efectivo.",
    },
    validation: {
      title: "Parámetros inválidos",
      description:
        "Verifique la empresa seleccionada, el rango de fechas y el filtro de moneda.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tiene permiso para ver los informes de esta empresa.",
    },
    server: {
      title: "No se pudo calcular el flujo de efectivo",
      description:
        "Ocurrió un error inesperado al calcular el estado de flujos de efectivo.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error desconocido.",
    },
    conflict: {
      title: "Monedas mixtas en el libro mayor",
      description:
        "Los asientos abarcan varias monedas sin conversión completa a moneda funcional. Seleccione un filtro de moneda específico.",
    },
    network: {
      title: "Error de red",
      description:
        "No se pudo conectar con el servidor. Verifique su conexión.",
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
    title: "Estado de flujos de efectivo listo",
    description:
      "Estado de flujos de efectivo calculado a partir de asientos contabilizados.",
  },
};
