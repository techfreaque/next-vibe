import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  get: {
    title: "Cobros",
    titleShort: "Cobros",
    description:
      "Consulta por día o mes los cobros, los reembolsos y el importe restante. Revisa los ingresos recurrentes al cierre del periodo.",
    tags: {
      revenue: "ingresos",
      mrr: "MRR",
    },
    fields: {
      kind: {
        label: "Tipo",
        description:
          "Paquetes de créditos, nuevas suscripciones, renovaciones o todo",
      },
      provider: {
        label: "Pasarela",
        description: "Solo pagos a través de esta pasarela",
      },
      currency: {
        label: "Moneda",
        description: "Solo pagos en esta moneda (USD, EUR, PLN)",
      },
      plan: {
        label: "Plan",
        description: "Solo pagos y suscripciones de este plan",
      },
      includeInternal: {
        label: "Incluir cuentas admin",
        description: "Contar también los pagos de cuentas admin",
      },
    },
    response: {
      window: "Periodo",
      appliedFilters: "Filtros aplicados",
      kpis: "Cifras clave",
      revenueByKind: "Ingresos por tipo",
      revenueByProcessor: "Ingresos por pasarela",
      subscriptionFlow: "Suscripciones nuevas vs bajas",
      byPlan: "Por plan o producto",
      byCurrency: "Por moneda",
      byProcessor: "Por pasarela",
      recentPayments: "Pagos recientes",
      fxRates: "Tipos de cambio a USD",
    },
    errors: {
      validation: {
        title: "Filtros no válidos",
        description: "Revisa el periodo y los filtros e inténtalo de nuevo.",
      },
      unauthorized: {
        title: "Inicio de sesión requerido",
        description: "Inicia sesión como admin para ver los ingresos.",
      },
      forbidden: {
        title: "Solo admins",
        description: "Solo los admins pueden ver los ingresos.",
      },
      notFound: {
        title: "Sin resultados",
        description: "No hay pagos para esta solicitud.",
      },
      server: {
        title: "Error en el informe",
        description:
          "No se pudo generar el informe de ingresos. Inténtalo de nuevo.",
      },
      unknown: {
        title: "Error inesperado",
        description: "Ocurrió un error al cargar el informe.",
      },
      network: {
        title: "Error de conexión",
        description: "No se pudo conectar con el servidor.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Aplica o descarta primero los cambios de filtros.",
      },
      conflict: {
        title: "Conflicto de datos",
        description:
          "Los datos cambiaron durante la carga. Recarga el informe.",
      },
    },
    success: {
      title: "Informe listo",
      description: "Ingresos cargados",
    },
  },
  widget: {
    retainedOriginalFees: "Comisiones originales retenidas",
    originalAmount: "Importe original",
    blendedRate: "Tipo de cambio medio a USD",
    scheduledChurn: "Bajas incluidas las programadas",
    retainedAfter30Days: "Siguen activos tras 30 días",
    checkoutConversion: {
      title: "Conversión de pagos de Whop por dispositivo",
      hint: "Se cuenta el primer pago abierto en Whop por comprador y día UTC. Se considera pagado si Whop confirma el pago en un plazo de {{hours}} horas. El intervalo elegido y el anterior incluyen todas las compras de Whop.",
      device: "Dispositivo",
      noComparison: "Sin periodo de comparación",
      counts: "{{paid}} pagados / {{opened}} abiertos",
      devices: {
        mobile: "Móvil",
        desktop: "Ordenador",
        tablet: "Tableta",
        unknown: "Desconocido",
      },
    },
    costs: {
      title: "Cobros por procesador",
      subtitle:
        "Consulta cuánto entró, cuánto se devolvió, qué comisiones se cobraron y cuánto quedó.",
      totalFees: "Comisiones de pago",
      disputeFeeAmount: "Comisiones por disputas y alertas {{amount}}",
      processingFees: "Comisiones de procesamiento",
      processingFeesHint: "Comisiones por venta: {{rate}} del bruto",
      disputeCosts: "Costes de disputas",
      disputeCostsHint:
        "Tarifas de alertas y disputas, reembolsos por alerta y contracargos perdidos: {{rate}} del bruto",
      disputeFees: "Tarifas de disputas y alertas",
      alertRefunds: "Reembolsos por alerta de disputa",
      chargebacks: "Contracargos perdidos",
      otherRefunds: "Reembolsos a clientes y otros",
      afterFees: "Neto tras comisiones",
      afterFeesHint:
        "Bruto menos reembolsos, comisiones del procesador y contracargos perdidos",
      footer:
        "Las comisiones y los cargos por disputas proceden de movimientos verificados. Las comisiones retenidas están incluidas en las comisiones de procesamiento.",
      movement: "Movimiento",
      currentPeriod: "Este período",
      priorPeriod: "Período anterior",
      protectiveRefunds: "Reembolsos preventivos por fraude",
      refundFees: "Comisiones por reembolso",
      eventCount: "Cantidad {{count}}",
      unavailable: "Sin datos",
      retainedFees: "Comisiones originales retenidas: {{amount}}",
      deletedCustomer: "Cuenta de cliente eliminada",
    },
    answer: "En este período se cobraron {{amount}} netos.",
    loadingReport: "Cargando el informe de ingresos…",
    operatingTitle: "¿Cuánto recaudamos?",
    currencyBasis: "Importes aproximados en USD",
    today: "Ingresos netos de hoy",
    todayInProgress: "El día de hoy aún está en curso.",
    collectionsTrend: "Evolución de cobros y reembolsos",
    collectionsTrendHint:
      "Pagos, reembolsos y cobros netos por fecha de registro.",
    showMetrics: "Más indicadores",
    hideMetrics: "Menos indicadores",
    emptyHint: "Cambia las fechas o elimina un filtro para ampliar el informe.",
    filterDisclosure: "Filtros",
    extra: {
      grossHint: "Suscripciones {{subs}} · paquetes {{packs}} · aprox. USD",
      newSubsHint:
        "Suscripciones iniciadas en el periodo · {{count}} primeros pagos",
      churn30Hint: "Terminadas en el periodo · bajas a 30 días {{rate}}",
      notLoaded: "Informe no cargado. Actualiza para reintentar.",
      firstPayments: "Primeros pagos de suscripción",
      openAll: "Abrir todos los pagos",
      churnChart: "Bajas a 30 días",
      churnNote:
        "Entre todas las personas con una suscripción de pago durante esos 30 días. Se excluyen los reembolsos preventivos y las disputas.",
      kindPack: "Paquete de créditos",
      kindNew: "Primer pago de suscripción",
      kindRenewal: "Renovación",
      paid: "Pagados",
      subscriptionNote:
        "Las cifras de suscripción ignoran los filtros de tipo y moneda.",
      netHint:
        "Bruto menos reembolsos, comisiones registradas y contracargos perdidos.",
      mrrHint:
        "Suscripciones pagadas al cierre del período, salvo pagos reembolsados. Los pagos anuales se distribuyen en 12 meses.",
      mrrChart: "MRR en el tiempo",
      mrrNote:
        "Ingresos recurrentes de las suscripciones activas en cada momento.",
      churnRate: "{{rate}} de las suscripciones activas al inicio del periodo",
      seriesMrr: "MRR",
      seriesActive: "Suscripciones activas",
      packUnknown: "Paquete de créditos, tamaño sin registrar",
      filterIgnored: "No le afectan los filtros de tipo y moneda",
      processorAll: "Todos los procesadores",
      currencyAll: "Todas las monedas",
    },
    group: {
      money: "Dinero",
      customers: "Clientes y suscripciones",
      volume: "Volumen de pagos",
    },
    kpi: {
      grossRevenueUsd: "Cobros brutos",
      netRevenueUsd: "Cobros netos",
      refundsUsd: "Reembolsos",
      mrrUsd: "MRR",
      payingCustomers: "Clientes de pago",
      activeSubscriptions: "Suscripciones activas",
      newSubscriptions: "Nuevas suscripciones",
      churnedSubscriptions: "Bajas",
      renewals: "Renovaciones",
      packPurchases: "Compras de paquetes",
      disputes: "Disputas",
      failedPayments: "Pagos fallidos",
    },
    hint: {
      grossRevenueUsd: "Pagos recibidos antes de reembolsos",
      netRevenueUsd: "Bruto menos reembolsos emitidos en el periodo",
      refundsUsd: "Reembolsos completados con fecha dentro del periodo elegido",
      mrrUsd: "Suscripciones activas al cierre, anuales / 12",
      payingCustomers: "Cuentas con al menos un pago cobrado",
      activeSubscriptions: "Activas al cierre del periodo",
      newSubscriptions: "Suscripciones iniciadas en el periodo",
      churnedSubscriptions: "Suscripciones finalizadas en el periodo",
      renewals: "Pagos de renovación cobrados",
      packPurchases: "Pagos de paquetes de créditos cobrados",
      disputes: "Contracargos abiertos en el periodo",
      failedPayments: "Pagos fallidos en el periodo",
    },
    chart: {
      kind: "Ingresos por tipo",
      processor: "Ingresos por pasarela",
      flow: "Suscripciones: nuevas vs bajas",
    },
    series: {
      pack: "Paquetes de créditos",
      newSubscription: "Nuevas suscripciones",
      renewal: "Renovaciones",
      new: "Nuevas",
      churned: "Bajas",
    },
    breakdown: {
      byPlan: "Por plan o producto",
      byCurrency: "Por moneda",
      byProcessor: "Por pasarela",
      recent: "Pagos recientes",
      recentHint:
        "Haz clic en un pago para abrirlo en las transacciones del procesador.",
      drillHint: "Haz clic en una fila para filtrar el informe.",
      plan: "Plan o producto",
      currency: "Moneda",
      processor: "Pasarela",
      payment: "Pago",
    },
    column: {
      revenueUsd: "Ingresos",
      amount: "Importe original",
      payments: "Pagos",
      customers: "Clientes",
      failed: "Fallidos",
      refundsUsd: "Reembolsado",
      usd: "USD",
    },
    label: {
      creditPack: "Paquete de créditos ({{credits}})",
      creditPackLarge: "Paquete de créditos (2.500)",
      pack: "Paquete de créditos",
      newSubscription: "Nueva suscripción, plan sin registrar",
      renewal: "Renovación, plan sin registrar",
      rate: "1 {{currency}} = {{rate}} USD",
    },
    fxNote:
      "Los importes de Whop se convierten con el tipo de cambio del BCE guardado para la fecha de cada movimiento. Por moneda se muestra el tipo medio ponderado del periodo.",
    subscriptionNote:
      "Las cifras de suscripciones solo siguen los filtros de pasarela y plan.",
    filter: {
      kind: "Tipo",
      provider: "Pasarela",
      currency: "Moneda",
      plan: "Plan",
      internal: "Admins incluidos",
    },
    empty: "Sin cobros ni reembolsos en este periodo",
    includeInternal: "Incluir admins",
    answerZeroBoth:
      "No se cobraron pagos en este periodo (el periodo anterior también fue {{prior}}).",
    answerZeroNoPrior: "No se cobraron pagos en este periodo.",
    answerZeroFromPrior:
      "No se cobraron pagos en este periodo, por debajo de {{prior}} en el periodo anterior.",
    answerFromZero:
      "Se recaudaron {{current}} netos en este periodo (frente a {{prior}} antes).",
    answerUp:
      "Se recaudaron {{current}} netos, {{change}} más que {{prior}} en el periodo anterior.",
    answerDown:
      "Se recaudaron {{current}} netos, {{change}} menos que {{prior}} en el periodo anterior.",
    answerSteady:
      "Se recaudaron {{current}} netos, sin cambios frente a {{prior}} en el periodo anterior.",
    preset7d: "Últimos 7 días",
    preset30d: "Últimos 30 días",
    presetThisMonth: "Este mes",
    preset90d: "90 d",
    exportCsv: "Exportar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "CSV copiado",
    copyFailed: "No se pudo copiar el CSV",
    widenTo90Days: "Ampliar a 90 días",
    resetFilters: "Restablecer filtros",
    todayPaceLabel: "Hoy hasta ahora ({{day}} hasta {{time}} UTC)",
    todayPaceHeadline: "{{net}} netos en {{count}} pagos",
    todayPaceDetail:
      "Bruto {{gross}}, reembolsos {{refunds}} ({{protective}} preventivos)",
    todayPaceOpen: "Ver hoy",
    recurring: {
      refundCohort: "Reembolsos a clientes en {{count}} de {{base}} pagos",
      refundCohortRule:
        "Se muestra a partir del {{rate}} de los pagos del periodo.",
      refundCohortRate:
        "El {{rate}} de los pagos de este periodo recibió un reembolso al cliente.",
      opening: "Activas al inicio",
      new: "Nuevas suscripciones de pago",
      reactivated: "Volvieron a pagar",
      expansion: "Subió el precio mensual",
      contraction: "Bajó el precio mensual",
      left: "Otras suscripciones finalizadas",
      paymentFailed: "Pago fallido",
      protective: "Reembolsos preventivos y disputas",
      moved: "Cambiaron de proveedor de pagos",
      closing: "Activas al cierre",
      scheduled: "Ya programadas para terminar",
      transferIn: "Entraron en este filtro",
      transferOut: "Salieron de este filtro",
      staying: "Sin cancelación programada",
      endsBy: "La última termina como tarde el {{date}}",
      basis:
        "Ingresos mensuales de suscripción en USD aproximados. Se usa el precio pagado tras los descuentos y antes de las comisiones. Los pagos anuales se reparten entre doce meses. Se excluyen los impuestos registrados por separado y los paquetes de créditos.",
      customerNoReason: "El cliente canceló sin indicar el motivo",
      refunded: "Reembolsada",
      expired: "Terminó el periodo pagado",
      details: "Suscripciones de esta fila · {{count}}",
      churnObserved:
        "Se fueron en los últimos 30 días: {{rate}} ({{count}} de {{base}})",
      churnScheduled:
        "Se fueron o ya han cancelado: {{rate}} ({{count}} de {{base}})",
      smallSample: "Pocos clientes",
      cohorts: "Siguen pagando a los 30 días, por semana de alta",
      cohortPending: "Aún no se sabe ({{base}} altas)",
      cohortRetained: "Siguieron {{count}} de {{base}}",
      renewals: "Próximas primeras renovaciones",
      renewalCounts:
        "Próximos {{days}} días: {{count}} previstas, {{scheduled}} ya canceladas",
      sampleSizes: "Personas detrás de cada punto",
      sample: "{{rate}} · {{base}} personas",
    },
    whyMrrTitle: "Por qué cambiaron los ingresos mensuales de suscripción",
    whyMrrSubtitle:
      "Suscripciones de pago que empezaron, terminaron o siguen activas",
    mrrOpening: "MRR inicial",
    mrrNew: "Nuevas suscripciones ({{count}})",
    mrrExpansion: "Expansión ({{count}})",
    mrrContraction: "Contracción ({{count}})",
    mrrChurned: "Canceladas ({{count}})",
    mrrClosing: "MRR final",
    mrrNoMovement: "Sin movimiento de MRR de suscripciones en este periodo.",
    cancellationsTitle: "Por qué terminaron las suscripciones",
    cancellationsEmpty: "No hubo cancelaciones en este periodo.",
    cancellationCount: "{{count}} canceladas",
    cancellationUnspecified: "Sin motivo indicado",
    needsYouTitle: "Requiere tu atención",
    needsYouSubtitle: "{{count}} elementos por revisar",
    needsYouEmptyTitle: "Nada requiere atención en este periodo",
    needsYouEmptyDetail:
      "Revisamos disputas, renovaciones fallidas y periodos de gracia, reembolsos sobre 5% y bajas.",
    attentionDisputesTitle: "{{count}} disputas abiertas",
    attentionDisputesDetail:
      "Las disputas abiertas durante el periodo requieren revisión.",
    attentionDisputesRule: "Regla: Cualquier disputa abierta en el periodo",
    attentionDisputesAction: "Abrir pagos",
    attentionFailedTitle: "{{failed}} pagos fallidos",
    attentionFailedWithGraceTitle:
      "{{failed}} pagos fallidos, {{grace}} en gracia",
    attentionFailedDetail:
      "Cobros o renovaciones fallidas en periodo de gracia corren riesgo de perder acceso.",
    attentionFailedRule:
      "Regla: Pagos fallidos o renovaciones activas en gracia",
    attentionFailedAction: "Revisar fallidos",
    attentionRefundsTitle: "Reembolsos de {{amount}}",
    attentionRefundsDetail:
      "La tasa de reembolso es {{rate}} de los cobros brutos del periodo.",
    attentionRefundsRule: "Regla: Tasa de reembolso igual o superior al 5%",
    attentionRefundsAction: "Ver reembolsos",
    attentionChurnTitle: "{{count}} suscripciones terminadas",
    attentionChurnDetail:
      "Revisa las suscripciones terminadas y los motivos de cancelación.",
    attentionChurnRule: "Regla: Suscripciones terminadas en el periodo",
    attentionChurnAction: "Ver canceladas",
    planAll: "Todos los planes",
    customDates: "Fechas personalizadas",
  },
  enums: {
    kind: {
      all: "Todo",
      pack: "Paquetes",
      newSubscription: "Primeros pagos",
      renewal: "Renovaciones",
    },
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
    },
    paymentStatus: {
      pending: "Pendiente",
      processing: "Procesando",
      succeeded: "Completado",
      failed: "Fallido",
      canceled: "Cancelado",
      refunded: "Reembolsado",
      expired: "Caducado",
    },
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
  },
};
