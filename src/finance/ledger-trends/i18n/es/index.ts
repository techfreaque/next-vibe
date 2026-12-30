import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilidad",
    reports: "Informes",
    planning: "Planificación",
    forecast: "Previsión",
  },
  enums: {
    direction: {
      up: "Al alza",
      down: "A la baja",
      flat: "Estable",
    },
    method: {
      linear: "Línea de tendencia",
      seasonal: "Línea de tendencia con estacionalidad",
      average: "Media de los últimos meses",
    },
  },
  trend: {
    title: "Evolución de ingresos y gastos",
    titleShort: "Evolución",
    description:
      "Mes a mes desde tu contabilidad: hacia dónde van los ingresos, los gastos y el beneficio frente al mes anterior y al año pasado, y qué cuentas se movieron más.",
    submit: "Ver evolución",
    success: "Evolución calculada",
    partialMonth:
      "El último mes aún está abierto. Las cifras pueden cambiar hasta el cierre.",
    summaryTitle: "Tendencia",
    perMonth: "mes",
    monthsTitle: "Mes a mes",
    noData: "No hay asientos de ingresos ni de gastos en estos meses.",
    moversTitle: "Mayores cambios: últimos 3 meses frente a los 3 anteriores",
    noMovers: "No hay meses suficientes para comparar, o no cambió nada.",
  },
  forecast: {
    title: "Previsión de ingresos y gastos",
    titleShort: "Previsión",
    description:
      "Proyecta ingresos, gastos y beneficio de los próximos meses a partir de tu historial contabilizado y las facturas recurrentes, con un rango y una prueba de lo bien que el método acertó en el pasado.",
    submit: "Calcular previsión",
    success: "Previsión calculada",
    draftNote:
      "Proyección estadística a partir de los meses contabilizados. No es un presupuesto ni una promesa: úsala para planificar y luego compárala con lo que pase.",
    insufficientHistory:
      "Solo hay {{count}} meses con asientos. Hasta que haya al menos 6, la previsión usa la media de los últimos meses.",
    contractedNote:
      "En {{count}} meses las facturas recurrentes ya programadas superan la tendencia, así que son ellas las que fijan los ingresos.",
    dimensionNote:
      "Filtrado por dimensión: las facturas recurrentes no entran en esta previsión.",
    monthsTitle: "Previsión por mes",
  },
  fields: {
    method: "Método",
    currencyPlaceholder: "Moneda de la empresa",
    moreOptions: "Más opciones",
    companyId: "Empresa",
    endMonth: "Último mes",
    endMonthHelp:
      "Cualquier día del último mes que quieras ver. Vacío: este mes.",
    months: "Número de meses",
    monthsHelp: "De 3 a 36. Por defecto 12.",
    currency: "Moneda",
    currencyHelp: "Déjalo vacío para usar la moneda de la empresa.",
    dimensionId: "Centro de coste o proyecto",
    dimensionHelp:
      "Solo los asientos asignados a esta dimensión, ponderados por su parte.",
    historyMonths: "Meses de historial",
    historyMonthsHelp:
      "De 6 a 60, hasta el último mes cerrado. Por defecto 24. La estacionalidad necesita 24.",
    horizonMonths: "Meses hacia delante",
    horizonMonthsHelp: "De 1 a 24. Por defecto 6.",
    reportCompanyName: "Empresa",
    reportCurrency: "Moneda",
    fromMonth: "Desde",
    toMonth: "Hasta",
    partialLastMonth: "Último mes aún abierto",
    revenue: "Ingresos",
    expenses: "Gastos",
    result: "Beneficio",
    monthRows: "Meses",
    movers: "Mayores cambios",
    metric: "Indicador",
    direction: "Tendencia",
    slopePerMonth: "Cambio por mes",
    average: "Media mensual",
    lastMonth: "Último mes",
    monthOverMonth: "frente al mes anterior",
    yearOverYear: "frente al año pasado",
    month: "Mes",
    movingAverage: "Media de 3 meses",
    margin: "Margen",
    code: "Código",
    name: "Cuenta",
    kind: "Tipo",
    prior: "3 meses anteriores",
    recent: "Últimos 3 meses",
    change: "Cambio",
    historyFrom: "Historial desde",
    historyTo: "Historial hasta",
    bookedHistoryMonths: "Meses con asientos",
    revenueMethod: "Método para ingresos",
    expensesMethod: "Método para gastos",
    revenueBacktestErrorPercent: "Desviación retrospectiva en ingresos",
    expensesBacktestErrorPercent: "Desviación retrospectiva en gastos",
    historyAverageRevenue: "Ingresos medios hasta ahora",
    historyAverageExpenses: "Gastos medios hasta ahora",
    totalRevenue: "Ingresos previstos",
    totalExpenses: "Gastos previstos",
    totalResult: "Beneficio previsto",
    contractedFloorMonths: "Meses fijados por facturas recurrentes",
    contractedIncluded: "Facturas recurrentes incluidas",
    forecastMonths: "Meses previstos",
    backtest:
      "Desviación media en los últimos 3 meses conocidos (ingresos / gastos)",
    range: "Rango probable (80 %)",
    contractedRevenue: "Ya programado",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan valores o alguno no es válido.",
    },
    network: {
      title: "Problema de conexión",
      description: "La solicitud no llegó al servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para usar las herramientas contables.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Tu rol en esta empresa no lo permite.",
    },
    notFound: {
      title: "No encontrado",
      description: "La empresa o la dimensión no existe aquí.",
    },
    server: {
      title: "Error del servidor",
      description: "El cálculo falló. Inténtalo más tarde.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo salió mal. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Primero guarda o descarta tus cambios.",
    },
    conflict: {
      title: "Monedas mezcladas",
      description:
        "Hay asientos en varias monedas sin importe en la moneda de la empresa. Elige una moneda.",
    },
    selectCompany: "Elige una empresa.",
  },
};
