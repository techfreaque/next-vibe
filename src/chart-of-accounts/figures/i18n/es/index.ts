import { translations as creditLiabilities } from "@/finance/credit-liabilities/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    receivablesAgingTotal: "Total de cobros pendientes",
    cashDesks: "Efectivo en cada caja",
  },
  tags: {
    accounting: "Contabilidad",
  },
  get: {
    title: "Cifras de contabilidad",
    titleShort: "Cifras",
    description:
      "Saldo de caja y bancos, resultado y estado de los libros, como cifras para paneles.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa de la que cargar el panel contable",
      },
      range: "Periodo",
      figures: "Solo estas cifras",
    },
    figures: {
      ratioHistory: {
        ratios: "Ratios financieros a lo largo del tiempo",
        amounts: "Importes detrás de los ratios financieros",
        periodKind: "Comparar por",
        periods: "Periodos",
      },
      creditLiabilities: {
        label: creditLiabilities.title,
        description: creditLiabilities.description,
      },
      ledgerTrend: {
        currency: "Moneda",
        dimension: "Centro de coste o proyecto",
        revenue: "Ingresos de los últimos meses",
        expenses: "Gastos de los últimos meses",
        result: "Beneficio de los últimos meses",
        summary: "Hacia dónde van ingresos, gastos y beneficio",
        monthly: "Ingresos, gastos y beneficio por mes",
        movers: "Mayores cambios: últimos 3 meses frente a los 3 anteriores",
      },
      cashBalance: {
        label: "Caja y bancos",
        description:
          "Saldo contabilizado hoy en todas las cuentas de caja y banco",
        lastPosted:
          "Último movimiento de caja/banco contabilizado: {{timestamp}}",
      },
      profit: {
        label: "Resultado",
        description:
          "Ingresos menos gastos de los asientos contabilizados hasta hoy",
      },
      income: {
        label: "Ingresos",
        description: "Ingresos contabilizados hasta hoy",
      },
      costs: {
        label: "Gastos",
        description: "Gastos contabilizados hasta hoy",
      },
      topCosts: {
        label: "¿En qué se fue el dinero?",
        description: "Los mayores gastos del mes, del más caro al más barato",
        name: "Tipo de gasto",
      },
      resultByMonth: {
        label: "Ingresos y gastos por mes",
        description: "Ingresos, gastos y resultado contabilizados por mes",
      },
      receivablesByAge: {
        customer: "Cobros pendientes por cliente",
        label: "Facturas abiertas por antigüedad",
        description: "Lo que deben los clientes, por días de retraso",
        age: "Retraso",
        amount: "Importe",
      },
      payablesByAge: {
        approved: "Facturas aprobadas sin pagar",
        received: "Facturas pendientes de aprobar",
        disputed: "Facturas en disputa",
        label: "Facturas de proveedores por antigüedad",
        description: "Facturas aprobadas sin pagar, por días de retraso",
      },
      cashIn30Days: {
        label: "Efectivo en 30 días",
        description: "Caja y banco hoy más los cobros y pagos previstos",
      },
      forecastDetails: {
        startingCash: "Saldo de tesorería inicial",
        horizons: "Previsión de tesorería por horizonte",
        buckets: "Flujos de efectivo por tramo",
        warnings: "Avisos de la previsión de tesorería",
      },
      cashForecast: {
        label: "Efectivo previsto",
        description: "Caja y banco hoy y en 30, 60 y 90 días",
        date: "Fecha",
        cash: "Efectivo",
      },
      planAndActual: {
        label: "Plan y real",
        description: "Ingresos, costes y beneficio del presupuesto activo",
      },
      budgetVariance: {
        budget: "Presupuesto",
        accounts: "Plan y real por cuenta",
        months: "Plan y real por mes",
        alerts: "Cuentas que se desvían del plan",
      },
      cashFlow: {
        label: "Flujo de caja",
        description:
          "Dinero que entra y sale por actividad, inversión y financiación",
        operating: "Actividad diaria",
        investing: "Inversiones",
        financing: "Financiación",
        other: "Sin asignar",
        change: "Variación de la caja",
      },
      auditFindings: {
        label: "Avisos de control",
        description: "Asientos y pagos marcados que nadie ha revisado",
      },
      expensesToApprove: {
        label: "Gastos por aprobar",
        description: "Informes de gastos que esperan tu decisión",
        link: "Informes de gastos",
      },
      expensesToReimburse: {
        label: "Gastos por reembolsar",
        description:
          "Informes contabilizados que aún no se han pagado al empleado",
      },
      debtLeft: {
        label: "Deuda pendiente",
        description:
          "Lo que queda por devolver de préstamos y arrendamientos, sin intereses",
      },
      nextInstalments: {
        label: "Próximas cuotas",
        description: "La próxima cuota de cada préstamo y arrendamiento",
        loan: "Préstamo",
        due: "Vence",
      },
      financialAnalysis: {
        ebitda: "EBITDA",
        cashConversionCycle: "Ciclo de conversión de efectivo (CCC)",
        financialLiquidity: "Liquidez y capital circulante",
        financialProfitability: "Rentabilidad y márgenes",
        financialDebt: "Deuda y cobertura",
        financialEfficiency: "Eficiencia y ciclo de conversión de efectivo",
        financialDupont: "Descomposición DuPont ROE de 3 factores",
        financialVerticalPnl: "Análisis vertical: PyG (% de ingresos)",
        financialVerticalBalance:
          "Análisis vertical: Balance (% de activos totales)",
        financialRisk: "Puntuaciones preliminares de riesgo financiero",
      },
      quickRatio: {
        label: "Liquidez inmediata",
        description:
          "Efectivo y cobros pendientes frente a las deudas a corto plazo. Por debajo de 1 va justa",
      },
      grossMargin: {
        label: "Margen bruto",
        description: "Parte de las ventas tras el coste de la mercancía",
      },
      netMargin: {
        label: "Margen neto",
        description: "Parte de las ventas que queda como beneficio",
      },
      equityRatio: {
        label: "Ratio de patrimonio",
        description: "Parte de los activos que es propia",
      },
      books: {
        label: "Estado de los libros",
        description: "El período abierto hoy y los asientos sin contabilizar",
        currentPeriod: "Período actual",
        noPeriod: "No hay período abierto",
        noPeriodHint: "Abre un período contable antes de registrar asientos.",
        reviewPeriods: "Revisar y cerrar",
        drafts: "Asientos en borrador",
      },
      openBankLines: {
        label: "Movimientos bancarios abiertos",
        description: "Movimientos que aún no están vinculados a un asiento",
      },
      cashDesks: {
        label: "Efectivo en caja",
        description: "Lo que hay ahora en cada caja según el libro de caja",
        desk: "Caja",
      },
      ledgerForecast: {
        historyMonths: "Meses de historial",
        horizonMonths: "Meses hacia delante",
        currency: "Moneda",
        dimension: "Centro de coste o proyecto",
        revenue: "Ingresos previstos",
        expenses: "Gastos previstos",
        result: "Beneficio previsto",
        months: "Previsión por mes",
        history: "Meses en los que se basa la previsión de beneficio",
        notes: "Notas sobre la previsión de beneficio",
      },
      resultForecast: {
        label: "Beneficio previsto por mes",
        description:
          "Ingresos, costes y beneficio de los próximos seis meses, según los meses contabilizados",
      },
      breakEven: {
        status: "Punto de equilibrio: estado",
        summary: "Punto de equilibrio y margen de contribución",
        accounts: "Costes fijos y variables por cuenta",
        unitsSold: "Unidades vendidas",
        label: "Ventas para cubrir costes",
        description: "Lo que hay que vender en el periodo antes de ganar",
      },
      safetyMargin: {
        label: "Margen de seguridad",
        description: "Cuánto pueden bajar las ventas antes de perder dinero",
      },
      resultByDimension: {
        label: "Beneficio por centro de coste",
        description:
          "Ingresos y costes de cada centro, departamento o proyecto",
        name: "Centro de coste",
      },
      openingCash: { label: "Efectivo y equivalentes iniciales" },
      closingCash: { label: "Efectivo y equivalentes finales" },
      equityIncome: { label: "Utilidad / (pérdida) del período" },
      capitalMovements: { label: "Movimientos de capital (neto)" },
      dividends: { label: "Dividendos y distribuciones" },
      equity: {
        label: "Patrimonio neto",
        description:
          "Lo que pertenece a los socios al final del periodo, frente al inicio",
      },
      currentRatio: {
        label: "Ratio de liquidez",
        description:
          "Activo a corto plazo, existencias incluidas, frente a la deuda a corto plazo",
      },
      debtToEquity: {
        label: "Deuda sobre patrimonio",
        description: "Lo que se debe por cada unidad de patrimonio propio",
      },
      daysToCollect: {
        label: "Días hasta cobrar",
        description: "Tiempo medio desde la factura hasta el cobro",
      },
      returnOnEquity: {
        label: "Rentabilidad del patrimonio",
        description: "Beneficio en relación con el patrimonio de los socios",
      },
      marginsByMonth: {
        label: "Márgenes por mes",
        description:
          "Margen bruto, margen neto y ratio de patrimonio de los últimos doce meses",
        month: "Mes",
      },
      postingProblems: {
        label: "Problemas de contabilización",
        description:
          "Documentos sin asiento y asientos que no cuadran con su documento",
        missingLines: "Líneas de asiento ausentes",
        invalidLegs: "Líneas de asiento incorrectas",
        invoiceLink: "Vínculos de facturas de venta",
        billLink: "Vínculos de facturas de proveedor",
      },
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Acceso requerido",
      },
      validation: {
        title: "Error de validación",
        description: "Comprueba tus entradas",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No hay acceso a esta empresa",
      },
      server: {
        title: "Error del servidor",
        description: "No se puede cargar el panel de mando",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto de datos",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      notFound: {
        title: "No encontrado",
        description: "Compañía no encontrada",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Datos de panel cargados",
    },
  },
};
