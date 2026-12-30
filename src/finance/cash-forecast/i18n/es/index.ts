import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Previsión de Tesorería a 30 / 60 / 90 Días",
  titleShort: "Previsión de efectivo",
  description:
    "Consulta cuánto dinero esperas tener en 30, 60 y 90 días. Abre las facturas y las estimaciones de impuestos que explican el saldo.",
  companyId: {
    label: "Empresa",
    description: "Empresa para generar la previsión de tesorería",
    placeholder: "Seleccionar empresa",
  },
  asOfDate: {
    label: "Fecha de referencia",
    description: "Fecha de valoración para saldo inicial y horizontes (UTC)",
    placeholder: "AAAA-MM-DD",
  },
  currency: {
    label: "Moneda",
    description: "Moneda única de informe (nunca se mezclan monedas)",
    placeholder: "Moneda de la empresa",
  },
  usePaymentDelayAdjustment: {
    label: "Ajustar por retraso histórico del cliente",
    description:
      "Desplaza fechas esperadas de cobro según la media histórica de días de retraso de cada cliente (0–90 días)",
  },
  tags: {
    finance: "Finanzas",
    cashForecast: "Previsión de Caja",
    planning: "Planificación",
  },
  response: {
    company: "Empresa",
    currency: "Moneda",
    asOfDate: "Fecha de referencia",
    usePaymentDelayAdjustment: "Ajuste por retraso activo",
    startingCash: "Caja inicial",
    estimatedNetVatPayable: "IVA neto a pagar estimado",
    nextVatDueDate: "Próximo vencimiento de IVA",
    customerDelaysAppliedCount: "Cobros ajustados por retraso",
    horizonDays: "Horizonte (días)",
    endDate: "Fecha final",
    openingCash: "Caja inicial",
    expectedInflows: "Entradas previstas",
    expectedOutflows: "Salidas previstas",
    netFlow: "Flujo neto",
    projectedClosingCash: "Caja final prevista",
    minimumProjectedCash: "Caja mínima prevista",
    lowCashWarning: "Alerta de liquidez",
    bucket: "Tramo",
    inflows: "Entradas",
    outflows: "Salidas",
    itemCount: "Elementos",
    openInvoicesCount: "Facturas de clientes pendientes de cobro",
    openBillsCount: "Facturas de proveedor pendientes de pago",
    recurringSchedulesCount: "Programaciones recurrentes",
    glLinesCount: "Líneas contables",
    id: "ID de evento",
    kind: "Tipo",
    direction: "Dirección",
    sourceId: "ID origen",
    reference: "Referencia",
    counterparty: "Contraparte",
    dueDate: "Vencimiento",
    expectedDate: "Fecha esperada",
    appliedDelayDays: "Retraso (días)",
    amount: "Importe",
    confidence: "Confianza",
  },
  buckets: {
    overdue: "Vencido",
    days_0_30: "0–30 días",
    days_31_60: "31–60 días",
    days_61_90: "61–90 días",
    beyond_90: "Más de 90 días",
  },
  kinds: {
    AR_INVOICE: "Factura emitida",
    RECURRING_INVOICE: "Factura recurrente",
    AP_BILL: "Factura proveedor",
    TAX_VAT_ESTIMATE: "IVA neto est.",
  },
  directions: {
    inflow: "Entrada",
    outflow: "Salida",
  },
  confidences: {
    committed: "Confirmado",
    scheduled: "Programado",
    estimated: "Estimado",
  },
  widget: {
    closingIncludesOverdue:
      "El saldo final previsto incluye los cobros y pagos vencidos.",
    back: "Volver",
    selectCompany:
      "Elige una empresa para ver la previsión de caja a 30 / 60 / 90 días.",
    selectCompanyHint:
      "Parte de los saldos contables contabilizados de caja y bancos en una sola moneda.",
    horizonCardTitle: "Proyección a {{days}} días",
    horizonClosingLabel: "Cierre",
    horizonMinLabel: "Mínimo: {{amount}}",
    horizonNetLabel: "Neto: {{amount}}",
    lowCashAlertTitle: "Saldo de caja negativo previsto",
    lowCashAlertBody:
      "La liquidez prevista baja a {{amount}} en los próximos 90 días. Revisa los pagos próximos y las facturas de clientes vencidas.",
    excludedCurrencyTitle: "Otras monedas excluidas",
    excludedCurrencyBody:
      "Para evitar mezclar divisas, los registros en otras monedas se excluyen de los totales en {{currency}}: {{details}}.",
    excludedCurrencyItem:
      "{{currency}} ({{invoices}} facturas, {{bills}} facturas prov., {{schedules}} recurrentes, {{glLines}} líneas GL)",
    delayAppliedNote:
      "El retraso histórico del cliente desplazó {{count}} cobro(s).",
    delayDisabledNote:
      "Se usan las fechas de vencimiento de las facturas, sin ajustar por retrasos de pago anteriores de los clientes.",
    bucketTableTitle: "Flujo de caja por tramo",
    itemsTableTitle: "Detalle de movimientos previstos",
    filterAll: "Todos ({{count}})",
    filterInflows: "Entradas ({{count}})",
    filterOutflows: "Salidas ({{count}})",
    colBucket: "Tramo",
    colInflows: "Entradas",
    colOutflows: "Salidas",
    colNetFlow: "Neto",
    colCount: "Elementos",
    colSource: "Origen",
    colReference: "Referencia",
    colCounterparty: "Contraparte",
    colDueDate: "Vencimiento",
    colExpectedDate: "Esperado",
    colConfidence: "Confianza",
    colAmount: "Importe",
    delayBadge: "+{{days}}d retraso",
    emptyItems: "No hay movimientos previstos para este filtro.",
    downloadCsv: "Descargar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "Copiado",
    copyFailed: "Error al copiar",
    openTaxCalendar: "Calendario Fiscal",
  },
  errors: {
    unauthorized: {
      title: "No autorizado",
      description: "Inicia sesión para consultar la previsión de tesorería.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tienes permiso para consultar la previsión de esta empresa.",
    },
    validation: {
      title: "Parámetros inválidos",
      description:
        "Indica una empresa, una moneda y una fecha de referencia válidas.",
    },
    notFound: {
      title: "Empresa no encontrada",
      description: "No se encontró la empresa solicitada.",
    },
    conflict: {
      title: "Conflicto",
      description: "No se pudo completar la previsión de tesorería.",
    },
    server: {
      title: "Error del servidor",
      description: "Error al calcular la previsión de flujo de caja.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ocurrió un error inesperado al generar la previsión.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Hay cambios sin guardar en el formulario.",
    },
  },
  success: {
    title: "Previsión cargada",
    description:
      "Previsión de caja a 30 / 60 / 90 días calculada correctamente.",
  },
};
