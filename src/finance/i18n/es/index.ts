import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    financeThresholds: "Límites de las alertas financieras",
  },
  supplierBankGap: {
    message:
      "Hay {{count}} recibos pagados de {{supplier}} pendientes de conciliar. El más antiguo es del {{since}}.",
    action:
      "Revisa la conexión bancaria y los movimientos pendientes de aprobar.",
  },
  alertMail: {
    review: "Revisa los saldos y umbrales en Finanzas.",
    evidence: "Datos de diagnóstico",
    balance: "Saldo",
    threshold: "Umbral",
    elapsed: "Horas transcurridas",
    runway: "Horas restantes estimadas",
    spend: "Gasto",
    cost: "Coste del proveedor",
    charged: "Cobrado a clientes",
    billed: "Créditos facturados",
    count: "Pagos sin completar",
    rate: "Tasa",
    average: "Promedio diario reciente",
    disputes: "Disputas",
    refunds: "Reembolsos",
    cancellations: "Cancelaciones",
    cap: "Límite de gasto",
    margin: "Margen neto",
    ownerUsageIncluded: "De los cuales, uso del propietario",
    marginCause: "Motivo por el que no se alcanzó el objetivo",
    marginCauses: {
      shownPrice: "Coste por encima del precio mostrado",
      paidPrice: "El precio de pago no cubre el margen objetivo",
      ledgerMargin: "Uso contabilizado por debajo del margen objetivo",
      absorbed: "Solicitudes fallidas o no cobradas",
      unsettled: "Cargos del proveedor sin asiento contable",
      unexplained: "Cargos de la cartera sin explicación",
    },
    host: "Host",
    listedCost: "Coste según la tarifa",
    billedCost: "Coste facturado",
    listPriceSubject:
      "Hosts que facturan más que nuestro precio de lista: {{count}}",
    marginSubject:
      "{{count}} registros por debajo del margen neto objetivo del {{target}}",
    window: "Periodo (UTC)",
    provider: "Proveedor",
    model: "Modelo",
    absorbed: "Coste absorbido",
    verify:
      "Antes de cambiar precios, comprueba los reembolsos, recargas y fallos facturados por el proveedor.",
    reconciliation: "Conciliación de saldo",
    atCost: "Cobrado a precio de coste",
    ledger: "Coste contabilizado",
    wallet: "Cargos al saldo",
    unexplained: "Diferencia sin explicar",
    attempts: "Intentos",
    unavailable: "No se pudo consultar el saldo del proveedor.",
    exhausted: "El proveedor rechaza las solicitudes porque se agotó su cuota.",
    topUp:
      "Comprueba el saldo y el límite de la clave de API. Recarga el saldo o aumenta el límite si hace falta.",
  },
  dailyDigest: {
    unverified: "Ingresos del mes sin confirmar (pendiente de {{sources}}).",
    net: "Ingresos netos del mes: {{amount}}",
    awaiting: "{{provider}}: pendiente de {{source}}, sin contabilizar",
    fallback:
      "{{provider}}: datos de respaldo del registro propio, que puede omitir pagos. La API requiere {{key}}.",
    cost: "Coste de proveedores este mes: {{amount}}",
    zeroCost:
      "Coste de proveedores este mes: {{amount}}. Todavía no se ha medido el gasto.",
    fees: "Comisiones de procesamiento este mes: {{amount}}",
    refunds:
      "Reembolsos del mes: {{customer}} a clientes, {{protective}} preventivos",
    margin:
      "El margen de IA se calcula a partir del consumo y aparece en el gráfico financiero.",
    spend: "Gasto de proveedores en 24 h: {{amount}}",
    missingSpend:
      "Gasto de proveedores en 24 h aún sin medir. Se necesitan dos lecturas de saldo por proveedor.",
    balance: "{{provider}}: quedan {{amount}}",
    flat: "{{provider}}: tarifa plana de {{amount}} al mes incluida en los costes. Quedan {{credits}} créditos del plan.",
    calls:
      "{{provider}}: sin API. Gasto estimado a partir de {{count}} llamadas facturadas en el registro de uso.",
    native: "{{provider}}: quedan {{count}} {{unit}}",
    noBalance: "{{provider}}: saldo no disponible ({{reason}})",
    neverRun: "sin ejecuciones previas",
    cap: "Límite gratuito de hoy: {{used}} / {{limit}} créditos ({{percent}})",
    liability:
      "Saldo de créditos pendiente: {{credits}} créditos, equivalentes a {{amount}}, en {{holders}} carteras de usuarios",
    pool: "Fondo gratuito: quedan {{credits}} créditos dentro del límite",
    active:
      "Actividad en 24 h: {{users}} usuarios con sesión, {{wallets}} carteras y {{credits}} créditos gastados",
    noBreaches: "Ningún umbral superado en 24 h",
    breaches: "Umbrales superados en 24 h: {{count}}",
    critical: "CRÍTICO",
    warning: "AVISO",
    credentials: "credenciales de la API",
    ledger: "registro de pagos de Whop",
  },
  profit: {
    periodInvalid:
      "Elige una fecha de fin igual o posterior a la fecha de inicio.",
    periodFrom: "Desde",
    periodTo: "Hasta",
    run: "Mostrar el informe",
    back: "Volver",
    openFullPl: "Cuenta de resultados completa",
    loading: "Cargando resultados mensuales…",
    selectCompany: "Elige una empresa para ver los resultados mensuales.",
    unallocatedRevenue:
      "Ingresos contabilizados sin asignación a modelos: {{amount}}",
    estimatedCosts: "Costes estimados de modelos: {{amount}}",
    usageValue:
      "Uso de pago valorado a precios de compra conocidos: {{amount}}",
    estimatedMargin: "Margen de uso estimado: {{amount}}",
    marginUnknown:
      "Margen no disponible. Faltan datos de financiación o del valor del uso.",
    missingPrice:
      "Sin precio de compra confirmado para {{credits}} créditos consumidos.",
    title: "Resultados mensuales",
    description:
      "Consulta los ingresos y gastos contabilizados y el resultado neto por mes.",
    revenue: "Ingresos netos",
    expenses: "Gastos",
    net: "Beneficio o pérdida neta",
    empty: "No se contabilizaron ingresos ni gastos este mes.",
    areas: "Fuentes de gastos",
    signedExpenseAreas:
      "Las anulaciones y otros abonos reducen los gastos. Un total negativo indica que los abonos superaron los cargos este mes.",
    openLedger: "Ver asientos",
    noAccounts: "Sin movimientos.",
    estimatesHint:
      "Estimaciones de uso en USD de hasta {{limit}} modelos de los prestadores asociados. Se excluyen las cuotas fijas y los costes sin datos de uso.",
    estimatesEmpty:
      "No hay estimaciones de costes de modelos para esta selección.",
    unknownModel: "Modelo sin identificar",
    paid: "Créditos comprados: {{amount}}",
    free: "Cuota gratuita: {{amount}}",
    gifted: "Créditos regalados: {{amount}}",
    unknownFunding: "Financiación desconocida: {{amount}}",
    missing:
      "Faltan datos de coste exacto para {{credits}} créditos consumidos.",
  },
  suppliers: {
    bankTransaction: "Operación bancaria",
    bankLoading: "Cargando la operación bancaria…",
    bankUnavailable: "La operación bancaria verificada no está disponible.",
    previewBankLink: "Previsualizar la vinculación",
    linkToBankBill: "Vincular justificante",
    bankDraftBill: "Factura de la operación bancaria (opcional)",
    sponsorshipSource: "Patrocinio de creador",
    confirmSeparateBankBill:
      "Confirmar que el cargo es distinto de los borradores bancarios",
    possibleBankDuplicate:
      "Una factura procedente del banco tiene datos similares. Selecciónala para vincular el justificante o confirma que es un cargo distinto.",
    monthlyReview: "Vista previa mensual de las fuentes",
    monthlyReviewHint:
      "Revisa los datos guardados y los prepagos confirmados del mes. Los intervalos incompletos pueden dejar huecos.",
    counterTotal: "Uso según contador (USD): {{amount}}",
    estimatedTotal: "Uso estimado (USD): {{amount}}",
    unclassifiedTotal: "Uso con base desconocida (USD): {{amount}}",
    readingCoverage:
      "{{readings}} lecturas, {{missing}} sin coste de intervalo.",
    receiptTotal:
      "Prepagos confirmados: {{amount}} en {{count}} documentos, {{posted}} contabilizados.",
    noReceipts: "No hay comprobantes de prepago confirmados este mes.",
    ledgerPrepaid: "Saldo prepagado contabilizado",
    estimates: "Costes estimados de los modelos",
    estimatesHint:
      "Las {{limit}} estimaciones de uso más altas de los prestadores asociados. Se excluyen las cuotas fijas y los costes sin datos de uso.",
    month: "Mes (AAAA-MM)",
    monthly: "Gastos mensuales contabilizados",
    noMonthly: "No hay gastos contabilizados este mes.",
    area: {
      referral: "Comisiones por referidos",
      provider: "Prestadores",
      processor: "Procesamiento de pagos",
      sponsorship: "Patrocinio",
      supplier: "Otros justificantes de proveedores",
      unallocated: "Sin asignar",
    },
    spendBasis: {
      counter: "Contador de consumo del prestador",
      "balance-delta": "Estimación por variación del saldo",
      "usage-estimate": "Estimación por uso interno",
    },
    title: "Justificantes de proveedores",
    description: "Consulta saldos y documentos de proveedores.",
    record: "Registrar un justificante",
    recordDescription:
      "Revisa el documento antes de crear una factura de proveedor o un asiento contable.",
    company: "Empresa",
    vendor: "Proveedor",
    chooseSupplier: "Elegir proveedor",
    operation: "Acción",
    provider: "Prestador",
    reference: "Referencia del documento",
    invoiceReference: "Número de factura del proveedor",
    servicePeriodStart: "Inicio del período del servicio (AAAA-MM-DD)",
    servicePeriodEnd: "Fin del período del servicio (AAAA-MM-DD)",
    date: "Fecha contable (AAAA-MM-DD)",
    gross: "Importe bruto",
    tax: "Importe confirmado del impuesto",
    currency: "Divisa (EUR, USD o PLN)",
    memo: "Descripción",
    preview: "Solo vista previa",
    debit: "Cuenta de cargo (debe)",
    credit: "Cuenta de abono (haber)",
    result: "Resultado",
    balances: "Saldos de prestadores",
    observed: "Saldo observado",
    interval: "Coste del último intervalo sin base verificada",
    unavailable: "No disponible",
    recent: "Justificantes recientes",
    noBindings: "Esta empresa no tiene prestadores asignados.",
    noEvidence: "No hay justificantes de proveedores registrados.",
    loading: "Cargando justificantes de proveedores…",
    selectCompany:
      "Elige una empresa para ver los justificantes de proveedores.",
    run: "Mostrar justificantes de proveedores",
    previewEvidence: "Previsualizar el justificante",
    invalidReasons: {
      referralPayout: "Esta solicitud de pago no existe.",
      vendor: "Elige un proveedor.",
      payoutRecipient:
        "El correo del proveedor debe coincidir con el correo verificado del beneficiario.",
      binding: "Elige un proveedor activo y un servicio para vincular.",
      reference: "Introduce la referencia del justificante.",
      providerNotBound:
        "Este servicio no está vinculado al proveedor en esta empresa.",
      servicePeriod:
        "Indica el inicio y el fin del periodo del servicio, en ese orden.",
      fields: "Indica fecha, divisa, importe, descripción y cuentas.",
      vendorInactive: "Este proveedor está inactivo.",
      currency:
        "Usa la moneda de la empresa para registrar un asiento directo.",
      period: "Ningún período contable abierto cubre esta fecha.",
      accounts:
        "Estas cuentas no encajan: debe en gasto o anticipo, haber en banco, caja o anticipo.",
      prepaidBalance:
        "La cuenta de anticipos no cubre este importe en esa fecha.",
      billLine: "Importe e impuesto no forman una línea de factura válida.",
      bankDraft:
        "Un borrador bancario necesita una línea de factura y una referencia de factura.",
      posting:
        "No se pudo registrar el asiento. Revisa las cuentas y el período.",
    },
    conflict: "Esta referencia ya está asignada a otro justificante.",
    taxHint: "Introduce 0 si el justificante confirma que no hay impuestos.",
    referralHint:
      "Selecciona el proveedor con el correo verificado del beneficiario. Copia el importe bruto, la moneda y el impuesto del justificante de comisión. La solicitud de pago solo indica los créditos.",
    evidenceHint:
      "Usa el recibo o extracto original. El saldo del prestador por sí solo no basta.",
    openBill: "Abrir factura de proveedor",
    openJournal: "Abrir asiento contable",
    banked:
      "Los saldos y costes observados se muestran para revisión. Los costes históricos pueden ser estimaciones.",
    kind: {
      processorFee: "Usar una comisión de pago verificada",
      fundBill: "Factura de proveedor por prepago",
      bind: "Asignar un prestador",
      bill: "Factura de proveedor",
      fund: "Recargar el saldo prepagado",
      consume: "Usar el saldo prepagado",
      paid: "Registrar un gasto pagado",
      sponsorship: "Usar un registro de patrocinio",
      referral: "Preparar factura de comisión",
    },
    outcome: {
      linked: "Justificante del proveedor vinculado",
      preview: "Vista previa validada",
      bound: "Prestador asignado",
      bill: "Borrador de factura de proveedor creado",
      posted: "Asiento contabilizado",
      replayed: "Ya registrado",
      review:
        "Requiere revisión. El registro de origen por sí solo no acredita la liquidación en la divisa de la empresa ni el impuesto.",
    },
  },
  openRouterReconciliation: {
    window: "{{from}} – {{to}} UTC",
    modelDay: "{{day}} · {{model}}",
    title: "Conciliación de facturación de OpenRouter",
    failed: "No se pudo conciliar la actividad.",
    empty: "No hay actividad ni costes registrados en este período UTC.",
    row: "OpenRouter {{provider}} USD · registro {{ledger}} USD · diferencia {{delta}} USD · {{requests}} solicitudes",
    gap: "Diferencia de facturación de OpenRouter para {{model}} el {{day}} UTC. OpenRouter {{provider}} USD, registro {{ledger}} USD, diferencia {{delta}} USD.",
  },
  openUncensoredReconciliation: {
    window: "OpenUncensored del {{day}} (UTC). {{outcome}}",
    balanceGap: "Falta una lectura del saldo a medianoche UTC.",
    invalidBalance:
      "No se pudo validar una lectura del saldo a medianoche UTC.",
    credentialChanged:
      "La clave de API cambió entre las dos lecturas del saldo.",
    fundingUnresolved:
      "Falta confirmar las recargas y los ajustes del saldo de este periodo.",
    missingAttempts:
      "Faltan datos sobre el coste de los intentos o están incompletos.",
    partialComparison:
      "El monedero registró un gasto de {{actual}} y los intentos documentados suman {{recorded}} ({{drift}}). Faltan costes para comprobar el umbral del 5 %.",
    withinLimit:
      "Se descontaron {{actual}} del saldo. Los intentos registrados costaron {{recorded}}. La desviación del {{drift}} está dentro del margen del 5 %.",
    drift:
      "Se descontaron {{actual}} del saldo. Los intentos registrados costaron {{recorded}}. La desviación del {{drift}} supera el 5 % en valor absoluto.",
    zeroSpend:
      "No se descontó nada del saldo. El coste registrado de los intentos fue de {{recorded}}.",
    readFailed: "No se pudieron leer los datos para conciliar los costes.",
  },
  spendAlert: {
    coveredWithinRounding:
      "El uso registrado cubre el débito dentro del margen de redondeo de los comprobantes.",
    timingWithinRounding:
      "El uso registrado y los cargos en proceso cubren el débito dentro del margen de redondeo de los comprobantes.",
    checkKeyActivity:
      "Revisa en el panel del proveedor el uso de esta clave durante el mismo período y compáralo con el registro local.",
    checkWalletActivity:
      "Revisa los movimientos del saldo del proveedor durante el mismo período y compáralos con el registro local.",
    debitWindow: "Período de comparación: {{window}}.",
    ledgerEstimate: "Costo estimado según nuestro registro de uso: {{amount}}.",
    titleUnexplained: "Gasto del proveedor sin explicar",
    titleUnverified: "Gasto del proveedor pendiente de verificar",
    titleTiming: "Gasto del proveedor con cargos en proceso",
    titleExplained: "Gasto del proveedor explicado por nuestro uso",
    remaining:
      "El registro local de uso deja sin explicar {{amount}} de este débito.",
    ledgerUnavailable:
      "El registro local de uso no estaba disponible. Quedan {{amount}} por verificar.",
    timingOnly: "El uso registrado y los cargos en proceso explican el débito.",
    ourUsage: "Nuestro uso registrado explica el débito.",
    breakdown:
      "Explicado por nuestro uso: {{explained}}. Sin explicar: {{unexplained}}. En proceso o facturado con retraso: {{timing}}.",
    modelDayBilling:
      "El proveedor factura por modelo y día UTC. El saldo refleja el débito total.",
    sharedKey:
      "Desarrollo y producción comparten esta clave del proveedor. El registro solo abarca este entorno.",
    walletScope:
      "La comparación usa el saldo del proveedor y el registro local de uso. Otras claves o entornos pueden usar el mismo saldo.",
    keyScope:
      "La comparación usa el contador de uso de la clave supervisada y el registro de este entorno.",
    receiptsExplained:
      "Los comprobantes del proveedor explican el aumento de uso en {{provider}}.",
    receiptCost:
      "Los comprobantes del proveedor suman {{cost}} en este período.",
    explained: "El registro de uso explica el pico en {{provider}}.",
    unexplained: "Posible compromiso de la clave de API de {{provider}}.",
    ledgerAboveProvider:
      "{{provider}} cobró {{spend}}, una cifra menor que el costo registrado.",
    underRecorded: "El registro subestima el costo de {{provider}}.",
    estimateGap:
      "El proveedor informó costos {{gap}} mayores que los del registro, que incluye {{estimated}} en costos estimados.",
    cap: "Se gastaron {{spend}} en {{hours}} h ({{rate}}/h, tope de {{cap}}/h).",
    drain:
      "El gasto de {{rate}}/h equivale a {{ratio}} veces el promedio reciente de {{baseline}}/h en {{coveredHours}} h con datos (límite: {{limit}} veces).",
    dailyCap:
      "Los cargos en la cartera del {{day}} (UTC) sumaron {{spend}}. El límite diario es de {{cap}}.",
    dailyDrain:
      "El {{day}} (UTC) se cargaron {{spend}} en la cartera. Es {{ratio}} veces el promedio diario de {{baseline}}, calculado con {{days}} días de datos (límite de {{limit}} veces).",
    ledgerCost:
      "El registro indica un costo de {{cost}} del proveedor en este periodo.",
    absorbedCost:
      "De eso, {{cost}} corresponde a intentos que el proveedor cobró y no se cargaron a ningún usuario (coste asumido).",
    topWallets: "Carteras con mayor consumo de créditos: {{wallets}}.",
  },
  category: "Finanzas",
  documents: {
    status: "Estado",
    activeFilters: "{{label}} activos",
    loadFailed: "No se han podido cargar los documentos",
    loadFailedHint: "Vuelve a cargar la lista.",
    scopeDenied: "No tienes acceso a los documentos seleccionados.",
    retry: "Reintentar",
    openAction: "Abrir",
    pickAction: "Seleccionar",
    pageSingle: "Página {{page}} de {{pages}} · {{total}} resultado",
    clearCompany: "Quitar filtro de empresa",
    clearCustomer: "Quitar filtro de cliente",
    pageTotals: "Totales · {{currency}}",
    pageDocumentCount: "Documentos en esta página: {{count}}",
    search: "Buscar documentos",
    matches: "Documentos encontrados ({{count}})",
    emptyTitle: "Ningún documento coincide con estos filtros",
    emptyHint: "Cambia la búsqueda o los filtros y vuelve a intentarlo.",
    allCompanies: "Todas las empresas a las que tienes acceso",
    chooseCompany: "Elige una empresa",
    allCustomers: "Todos los clientes",
    chooseCustomer: "Elige un cliente",
    apply: "Aplicar filtros",
    clear: "Quitar filtros",
    page: "Página {{page}} de {{pages}} · {{total}} resultados",
    previous: "Página anterior",
    next: "Página siguiente",
    select: "Selecciona {{reference}}",
    open: "Abre {{reference}}",
    noReference: "No hay referencia",
    invoices: "Facturas de clientes",
    bills: "Facturas de proveedor",
    estimates: "Presupuestos de venta",
    heading: "Documentos comerciales",
  },
  tags: {
    finance: "finanzas",
    vibeSense: "vibe-sense",
  },
  enums: {
    source: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
      openrouter: "OpenRouter",
      nanoGpt: "NanoGPT",
      venice: "Venice",
      uncensoredAi: "uncensored.ai",
      gab: "Gab AI",
      freedomGpt: "FreedomGPT",
      modelsLab: "ModelsLab",
      aimlApi: "AI/ML API",
      edenAi: "Eden AI",
      mojeek: "Mojeek",
      yep: "Yep",
      brave: "Brave Search",
      kagi: "Kagi",
      openUncensored: "OpenUncensored",
    },
    provider: {
      all: "Todos los proveedores",
    },
    eventKind: {
      charge: "Cobro",
      refund: "Reembolso",
      protectiveRefund: "Reembolso preventivo",
      dispute: "Disputa",
      cancellation: "Cancelación",
      payout: "Desembolso",
      fee: "Comisión de procesamiento",
    },
    runStatus: {
      ok: "OK",
      skipped: "Omitido",
      failed: "Fallido",
    },
    alertType: {
      lowBalance: "Saldo prepago bajo",
      negativeMargin: "Margen negativo",
      thinMargin: "Margen bajo",
      balanceDrain: "Consumo del saldo",
      spendSpike: "Pico de gasto",
      refundSpike: "Pico de reembolsos",
      disputeSpike: "Pico de disputas",
      cancellationSpike: "Aumento de bajas en planes de pago",
      supplierBankGap: "Recibos de proveedores sin cargo bancario",
      billingGap: "Desfase de facturación",
      checkoutStall: "Pagos que no se completan",
    },
    severity: {
      warning: "Advertencia",
      critical: "Crítica",
    },
    threshold: {
      openrouterAutoTopUpFloorUsd:
        "Umbral de alerta de recarga automática de OpenRouter (USD)",
      openrouterAutoTopUpGraceHours:
        "Tiempo de espera para la recarga automática de OpenRouter (horas)",
      uncensoredAiLowBalanceUsd:
        "Saldo mínimo de las claves API de uncensored.ai (USD)",
      freedomGptLowBalanceCredits: "Umbral de saldo de FreedomGPT (créditos)",
      gabLowBalanceCredits: "Saldo mínimo de Gab AI (créditos)",
      nanoGptAutoTopUpFloorUsd:
        "Umbral de alerta de recarga automática de NanoGPT (USD)",
      nanoGptAutoTopUpGraceHours:
        "Tiempo de espera para la recarga automática de NanoGPT (horas)",
      veniceAutoTopUpFloorUsd:
        "Umbral de alerta de recarga automática de Venice (USD)",
      modelsLabLowBalanceUsd:
        "Umbral de saldo de ModelsLab (USD, recarga manual)",
      aimlApiAutoTopUpFloorUsd:
        "Umbral de alerta de recarga automática de AI/ML API (USD)",
      aimlApiAutoTopUpGraceHours:
        "Margen para la recarga automática de AI/ML API (horas)",
      edenAiLowBalanceUsd: "Umbral de saldo de Eden AI (USD)",
      mojeekLowBalanceUsd: "Umbral de saldo de Mojeek (USD)",
      yepLowBalanceUsd: "Umbral de saldo de Yep (USD)",
      braveLowBalanceUsd: "Umbral de saldo de Brave Search (USD)",
      kagiLowBalanceUsd: "Umbral de saldo de Kagi (USD)",
      openUncensoredLowBalanceUsd: "Umbral de saldo de OpenUncensored (USD)",
      veniceAutoTopUpGraceHours:
        "Tiempo de espera para la recarga automática de Venice (horas)",
      marginFloorPct: "Margen mínimo (%)",
      drainMultiplier: "Umbral de consumo como múltiplo del promedio reciente",
      hourlySpendCapUsd: "Límite de gasto por proveedor ($/h)",
      minSpikeUsd: "Gasto mínimo para detectar un pico ($)",
      refundRatePct: "Límite de la tasa de reembolso (% de los cargos)",
      disputeCountDaily: "Disputas al día",
      cancellationMultiplier:
        "Umbral de cancelaciones como múltiplo del promedio reciente",
      cancellationMin: "Cancelaciones mínimas para detectar un pico",
      billingGapPct:
        "Desfase máximo de facturación por encima del importe registrado (%)",
      alertDedupHours: "Intervalo mínimo entre avisos repetidos (horas)",
      minRevenueUsd: "Ingresos diarios mínimos para evaluar el margen ($)",
      minCostUsd: "Coste diario mínimo para evaluar el margen ($)",
    },
    scope: {
      all: "Todo",
      balances: "Solo saldos de proveedores",
      revenue: "Ingresos únicamente",
    },
    costCoverage: {
      complete: "Coste completo",
      partial: "Coste parcial",
      none: "Coste desconocido",
    },
    metric: {
      stripeRevenue: "Ingresos de Stripe (en cifras brutas, $)",
      nowpaymentsRevenue: "Ingresos de NOWPayments (en cifras brutas, $)",
      netRevenue: "Ingresos netos ($)",
      refunds: "Reembolsos de clientes ($)",
      customerRefundRate: "Proporción de pagos con reembolso al cliente",
      protectiveRefunds: "Reembolsos preventivos ($)",
      upstreamCost: "Gasto de proveedores según las lecturas de saldo ($)",
      internalBilled: "Facturación a los usuarios ($)",
      grossMarginUsd: "Margen bruto ($)",
      grossMarginPct: "Margen bruto (%)",
      providerSpend: "Gasto del proveedor ($)",
      providerBalance: "Saldo del proveedor restante ($)",
      providerBalanceNative:
        "Saldo del proveedor restante (créditos del proveedor)",
      providerCost: "Coste del proveedor según nuestros registros ($)",
      costTotal: "Coste de proveedores total ($)",
      costPaid: "Coste de proveedores del uso pagado ($)",
      costFree: "Coste de proveedores del uso gratuito ($)",
      consumedList: "Créditos consumidos a precio de lista ($)",
      earned: "Ingresos por créditos de pago consumidos ($)",
      freeList: "Créditos gratuitos consumidos a precio de lista ($)",
      aiMarginUsd: "Margen de IA: ingresos menos coste de proveedores ($)",
      aiMarginPct: "Margen de IA (% de los ingresos)",
      paidMarginUsd: "Margen del uso pagado ($)",
      paidMarginPct: "Margen del uso pagado (%)",
      alerts: "Alertas generadas",
    },
  },
  marginGuard: {
    title: "Control de margen por proveedor",
    titleShort: "Control de margen",
    description:
      "Revisión diaria del último día UTC cerrado: gasto de cada monedero de proveedor frente a nuestro registro más los intentos que asumimos, y coste registrado de cada modelo frente a los créditos cobrados. Avisa a hi@ y thea@ cuando algo baja del 30 % de margen neto.",
    taskName: "Control de margen por proveedor",
    taskDescription:
      "Cada día: señala cada proveedor y modelo por debajo del 30 % de margen neto en el último día UTC cerrado.",
    fields: {
      dryRun: {
        label: "Simulación",
        description: "Calcula y muestra, sin enviar correo",
      },
    },
    response: {
      windowFrom: "Inicio del periodo (UTC)",
      windowTo: "Fin del periodo (UTC)",
      providersChecked: "Proveedores revisados",
      modelsChecked: "Modelos revisados",
      belowTarget: "Por debajo del 30 % neto o por encima del precio de lista",
      reconcile: "Cuadre del monedero y coste asumido",
      alertsSent: "Avisos enviados",
    },
    success: {
      title: "Revisión de margen hecha",
      description:
        "Proveedores y modelos revisados frente al objetivo del 30 % neto",
    },
  },
  ingest: {
    runway: {
      autoTopUpDue:
        "El saldo está por debajo del umbral de recarga automática de {{amount}}. Comprueba si ya se ha abonado la recarga.",
      autoTopUpFailed:
        "La última recarga automática falló. Revisa el método de pago de las recargas que se activan al bajar de {{amount}}.",
      balance:
        "Al ritmo actual de {{rate}} por hora, el saldo de {{balance}} en {{provider}} durará unas {{hours}} horas.",
      assigned:
        "Al ritmo actual de {{rate}} por hora, el saldo de {{balance}} asignado a las claves API activas de {{provider}} durará unas {{hours}} horas.",
      unverified:
        "No se pudo verificar el saldo actual. Consulta el saldo y el consumo reciente en el proveedor.",
      assign:
        "Asigna los {{amount}} del monedero de la cuenta a la clave API activa.",
      topUp:
        "Recarga el saldo o identifica las solicitudes que están generando el gasto.",
    },
    title: "Sincronización financiera",
    titleShort: "Sincronización",
    description:
      "Consulta en modo de solo lectura los ingresos de Stripe, Whop y NOWPayments y los saldos de los proveedores. Calcula el margen diario y genera alertas sin mover dinero.",
    task: {
      balancesName: "Sincronización de saldos de proveedores",
      revenueName: "Sincronización de ingresos",
      balances:
        "Cada 15 minutos consulta los saldos de los proveedores, mide el gasto y señala caídas de saldo y picos de consumo.",
      revenue:
        "Cada día consulta los ingresos de Stripe, Whop y NOWPayments, calcula el margen y señala reembolsos, disputas y márgenes bajos.",
    },
    fields: {
      scope: {
        label: "Ámbito",
        description: "Qué datos quieres consultar",
      },
      dryRun: {
        label: "Simulación",
        description:
          "Consulta los datos y calcula los resultados sin guardar ni enviar nada",
      },
      windowDays: {
        label: "Periodo de ingresos (días)",
        description:
          "Cuántos días de ingresos quieres volver a consultar. Por defecto, 3.",
      },
      backfillFrom: {
        label: "Recalcular desde (YYYY-MM-DD)",
        description:
          "Recalcula los ingresos y los totales diarios desde esta fecha UTC hasta la fecha final. La simulación muestra una vista previa. Déjalo vacío para una importación normal.",
      },
      backfillTo: {
        label: "Recalcular hasta (YYYY-MM-DD)",
        description:
          "Último día que quieres volver a calcular, en UTC. Si lo dejas vacío, se usa la fecha de hoy.",
      },
    },
    response: {
      dryRun: "Simulación",
      ranAt: "Ejecutado el",
      sources: "Fuentes",
      days: "Cobros y gasto en proveedores por día",
      alertsRaised: "Alertas generadas",
      alertsSuppressed: "Alertas duplicadas omitidas",
      alerts: "Alertas",
    },
    widget: {
      hint: "Solo consulta nuestras cuentas. Si una fuente no ofrece una API, se omite y se registra el motivo.",
      submit: "Iniciar sincronización",
      submitting: "Ejecutando...",
      result: "Resultado de la sincronización",
      resultDry: "Simulación (sin guardar ni enviar datos)",
      events: "{{count}} líneas",
      margin: "Cobros y gasto en proveedores por día (no es un margen)",
      dayLine: "cobrado {{cash}} · gasto en proveedores {{cost}}",
      costUnknown: "Coste desconocido",
      alerts: "Alertas generadas: {{raised}} · omitidas: {{suppressed}}",
    },
  },
  status: {
    title: "Finanzas",
    titleShort: "Costes y margen",
    description:
      "Compara los ingresos con el gasto de proveedores. Consulta saldos, márgenes, alertas y umbrales.",
    response: {
      lastIngestAt: "Último intento de sincronización",
      lastSuccessfulIngestAt: "Última sincronización completada",
      asOf: "Fecha y hora de consulta",
      sources: "Fuentes",
      week: "Últimos 7 días",
      days: "Margen de IA y cobros por día",
      alerts: "Alertas recientes",
      thresholds: "Umbrales",
      quotaRoutes: "Rutas con cuota del plan",
    },
    widget: {
      back: "Atrás",
      title: "Finanzas",
      refresh: "Actualizar",
      runIngest: "Iniciar sincronización",
      loading: "Cargando finanzas...",
      lastIngest: "Último intento de sincronización {{when}}",
      lastSuccessful: "Última sincronización completada: {{when}}",
      snapshot: "Última lectura del saldo: {{when}}",
      stale: "Lectura desactualizada",
      noBalance: "No hay saldo notificado",
      noSources: "No hay fuentes financieras que hayan comunicado datos.",
      never: "nunca",
      neverRun: "Aún no se ha ejecutado.",
      margin: {
        title: "Margen IA (últimos 7 días)",
        earned: "Ingresos por créditos de pago consumidos",
        cost: "Coste de proveedores",
        margin: "Margen IA",
        pct: "Margen IA %",
        paidPct: "Margen del uso pagado %",
        basis:
          "Los ingresos se calculan con los créditos de pago consumidos al precio de compra. El coste incluye todo el uso, incluidos {{free}} de créditos gratuitos a precio de lista.",
        cash: "Cobros netos: {{net}}, comisiones de pago {{fees}}. Flujo de caja, nunca restado del coste de proveedores.",
        cashDay: "cobrado {{net}}",
        empty: "Sin uso en los últimos 7 días.",
        missingPct: "Sin ingresos",
      },
      quota: {
        title: "Ritmo de la cuota del plan",
        usage:
          "{{provider}}: {{used}} de {{plan}} créditos usados este mes. Límite de ritmo {{pace}}, reserva {{reserve}}.",
        open: "Abierta: las rutas de modelos de frontera usan los créditos del plan",
        pace: "En pausa: por delante del ritmo mensual, se reabre a medida que avanza el mes",
        exhausted: "Cerrada: solo queda la reserva",
        stale: "Cerrada: la lectura del plan está desactualizada",
        noReading: "Cerrada: aún no hay lectura del plan",
        other: "Cerrada",
        burn: "Consumo de fin de mes: el límite de ritmo sube hasta la reserva",
        resets: "Los créditos caducan {{when}}",
      },
      providers: {
        title: "Saldos de proveedores",
        lastSpend: "Gasto desde la última lectura: {{amount}}",
        lastSpendEstimate: "Gasto estimado desde la última lectura: {{amount}}",
        previousDaySpend: "Cargos de la API del {{day}} (UTC): {{amount}}",
        lastNativeSpend:
          "Cargos de la API hasta la última hora completa: {{amount}}",
        noSpend: "No se ha medido el gasto",
      },
      revenue: {
        title: "Fuentes de ingresos",
        fallback: "Datos de respaldo: registros propios",
      },
      alerts: {
        title: "Alertas recientes",
        empty: "No hay alertas registradas",
      },
      thresholds: {
        title: "Umbrales",
        hint: "Se aplican los valores predeterminados hasta que los cambies. Cada alerta se puede repetir una vez por intervalo como máximo.",
        custom: "Personalizado",
        default: "Predeterminado",
        edit: "Editar",
      },
    },
  },
  thresholds: {
    title: "Configurar umbral de alerta",
    titleShort: "Configurar umbral",
    description:
      "Cambia el umbral de una alerta. Si desactivas el valor personalizado, se aplica el predeterminado.",
    fields: {
      key: { label: "Umbral", description: "Elige qué límite quieres cambiar" },
      value: { label: "Valor", description: "El nuevo límite" },
      enabled: {
        label: "Usa este valor",
        description: "Si lo desactivas, se aplica el valor predeterminado",
      },
      note: {
        label: "Nota",
        description: "Por qué este límite",
        placeholder:
          "Por ejemplo, se esperan reembolsos durante la semana de lanzamiento",
      },
    },
    response: { key: "Umbral guardado" },
    widget: {
      back: "Atrás",
      hint: "Los cambios se aplican en la próxima sincronización.",
    },
  },
  series: {
    title: "Series financieras",
    titleShort: "Finanzas",
    description:
      "Consulta la evolución de los ingresos por procesador de pagos, los ingresos netos, los costes de proveedores, el margen, los saldos y las alertas.",
    fields: {
      resolution: {
        label: "Resolución",
        description: "Duración de cada intervalo",
      },
      range: { label: "Periodo", description: "Periodo que quieres consultar" },
      lookback: {
        label: "Datos anteriores",
        description:
          "Intervalos de datos para el cálculo antes del periodo seleccionado",
      },
      metric: {
        label: "Métrica",
        description: "Elige qué serie quieres representar",
      },
      provider: {
        label: "Proveedor",
        description: "Filtra el gasto y el saldo por proveedor",
      },
      costProvider: {
        label: "Proveedor al que se atribuye el coste",
        description:
          "ID del proveedor de API para el coste, p. ej. openrouter, nano-gpt o unattributed",
      },
      result: {
        label: "Serie",
        description: "Serie histórica de datos financieros",
      },
      meta: { label: "Meta", description: "Metadatos de ejecución" },
    },
  },
  errors: {
    validation: {
      title: "Entrada inválida",
      description: "Revisa los campos marcados",
    },
    unauthorized: {
      title: "Sin iniciar sesión",
      description: "Inicia sesión como administrador",
    },
    forbidden: {
      title: "Solo para administradores",
      description:
        "Necesitas permisos de administrador para usar las herramientas financieras",
    },
    notFound: {
      title: "Cuenta o sesión no encontradas",
      description: "Esa entrada no existe",
    },
    conflict: {
      title: "Conflicto",
      description:
        "El registro ha cambiado. Vuelve a cargarlo e inténtalo de nuevo.",
    },
    server: {
      title: "Error del servidor",
      description: "No se puede completar la solicitud",
    },
    network: {
      title: "Error de red",
      description: "La solicitud no llegó al servidor",
    },
    unknown: {
      title: "Error desconocido",
      description: "Se ha producido un error inesperado",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero tus cambios",
    },
    invalidThreshold: "Un umbral necesita un número no negativo",
    ingestFailed:
      "No se pudo completar la sincronización financiera: {{error}}",
    backfill: {
      invalidRange:
        "Introduce una fecha de inicio válida, igual o anterior a la fecha de fin (YYYY-MM-DD).",
      tooWide:
        "El intervalo es demasiado largo. Puedes recalcular hasta {{max}} días por vez.",
    },
  },
  success: {
    title: "Listo",
    description: "Guardado",
  },
};
