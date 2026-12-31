import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "contabilidad",
    anomalyDetection: "detección de anomalías",
    audit: "control",
  },
  rules: {
    UNUSUAL_JOURNAL_ENTRY: "Asiento contable atípico",
    SUPPLIER_IBAN_CHANGE: "Cambio de cuenta bancaria del proveedor",
    UNPUBLISHED_SUPPLIER_IBAN: "Cuenta del proveedor no publicada",
    SUSPICIOUS_SUPPLIER_PAYMENT: "Pago sospechoso a proveedor",
    UNRECORDED_LIABILITY: "Posible deuda sin registrar",
    MARGIN_DETERIORATION: "Caída del margen",
    FINANCIAL_WEAKNESS: "Debilidad financiera",
    RATIO_ANOMALY: "Salto de un ratio",
    CONTRACT_PRICE_MISMATCH: "Precio distinto al del contrato",
  },
  severity: {
    HIGH: "Alta",
    MEDIUM: "Media",
    LOW: "Baja",
  },
  status: {
    OPEN: "Abierto",
    INVESTIGATING: "En revisión",
    RESOLVED_VALID: "Revisado, todo correcto",
    CONFIRMED_ISSUE: "Problema confirmado",
  },
  subKind: {
    WEEKEND_POSTING: "Contabilizado en fin de semana",
    ROUND_AMOUNT: "Importe redondo elevado",
    STATISTICAL_OUTLIER: "Muy por encima del importe habitual",
    UNUSUAL_ACCOUNT_SIDE: "Lado debe o haber inusual",
    IBAN_CHANGED: "Cuenta bancaria nueva",
    IBAN_NOT_PUBLISHED: "Cuenta fuera de la lista publicada",
    SPLIT_BELOW_THRESHOLD: "Fraccionado bajo el límite de aprobación",
    RAPID_DUPLICATE_AMOUNT: "Mismo importe dos veces",
    POST_CUTOFF_BILL: "Factura registrada tras el cierre",
    POST_CUTOFF_BANK_OUTFLOW: "Pago tras el cierre",
    GROSS_MARGIN_DROP: "Margen bruto a la baja",
    OPERATING_MARGIN_DROP: "Margen operativo a la baja",
    NET_MARGIN_DROP: "Margen neto a la baja",
    LOW_QUICK_RATIO_L2: "Prueba ácida por debajo de 1",
    NEGATIVE_EQUITY: "Patrimonio neto negativo",
    HIGH_DEBT_RATIO: "Endeudamiento alto",
    PERIOD_RATIO_SPIKE: "Cambio brusco de un ratio",
    CONTRACT_PRICE_ABOVE: "Facturado por encima del contrato",
    CONTRACT_PRICE_BELOW: "Facturado por debajo del contrato",
    CONTRACT_ITEM_MISSING: "Concepto fuera del contrato",
  },
  metric: {
    GROSS_MARGIN: "Margen bruto",
    OPERATING_MARGIN: "Margen operativo",
    NET_MARGIN: "Margen neto",
    QUICK_RATIO_L2: "Prueba ácida (L2)",
    TOTAL_EQUITY: "Patrimonio neto",
    DEBT_RATIO: "Ratio de endeudamiento",
    CASH_RATIO: "Ratio de tesorería",
    CURRENT_RATIO: "Ratio de liquidez",
    EQUITY_RATIO: "Ratio de autonomía",
    ASSET_TURNOVER: "Rotación del activo",
  },
  weekday: {
    SUNDAY: "Domingo",
    MONDAY: "Lunes",
    TUESDAY: "Martes",
    WEDNESDAY: "Miércoles",
    THURSDAY: "Jueves",
    FRIDAY: "Viernes",
    SATURDAY: "Sábado",
  },
  side: {
    DEBIT: "Debe",
    CREDIT: "Haber",
  },
  findings: {
    UNUSUAL_JOURNAL_ENTRY: {
      title: "Asiento contable atípico",
      summary:
        "Controles que marcaron el asiento {{entryNumber}} del {{entryDate}} por {{amount}}: {{kindCount}}.",
    },
    SUPPLIER_IBAN_CHANGE: {
      title: "El proveedor cambió de cuenta bancaria",
      summary:
        "La factura {{billNumber}} de {{supplierName}} indica la cuenta {{newIban}}. Las facturas anteriores indican {{previousIban}}. Confirma el cambio por teléfono con el proveedor antes de pagar.",
    },
    UNPUBLISHED_SUPPLIER_IBAN: {
      title: "La factura indica una cuenta no publicada",
      summary:
        "La factura {{billNumber}} de {{supplierName}} indica la cuenta {{newIban}}, que no figura en la lista publicada de cuentas del proveedor (consulta del {{verifiedOn}}). Paga solo a una cuenta publicada o podrías responder de su IVA.",
    },
    SUSPICIOUS_SUPPLIER_PAYMENT: {
      title: "Pago sospechoso a proveedor",
      summarySplit:
        "{{billCount}} facturas de {{supplierName}} en {{windowDays}} días suman {{combinedAmount}}; cada una queda por debajo del límite de aprobación de {{threshold}}.",
      summaryDuplicate:
        "{{supplierName}} facturó {{amount}} dos veces en {{windowDays}} días ({{billNumber}}).",
    },
    UNRECORDED_LIABILITY: {
      title: "Posible deuda sin registrar",
      summaryBill:
        "La factura {{billNumber}} de {{supplierName}} tiene fecha {{issueDate}} pero se registró el {{recordedDate}}, después del cierre del periodo el {{periodTo}}.",
      summaryBank:
        "El pago de {{amount}} a {{counterparty}} del {{recordedDate}} puede corresponder al periodo cerrado el {{periodTo}} y no tiene factura ni periodificación.",
    },
    MARGIN_DETERIORATION: {
      title: "El margen ha caído",
      summary:
        "{{metric}} bajó de {{prior}} a {{current}} ({{deltaBps}} puntos básicos).",
    },
    FINANCIAL_WEAKNESS: {
      title: "Debilidad financiera",
      summaryQuickRatio:
        "La prueba ácida es {{current}}, por debajo de {{threshold}}: el activo a corto plazo no cubre las deudas a corto plazo.",
      summaryNegativeEquity:
        "El patrimonio neto es negativo ({{current}}): las deudas superan al activo.",
      summaryDebtRatio:
        "El ratio de endeudamiento es {{current}}, por encima de {{threshold}}.",
    },
    RATIO_ANOMALY: {
      title: "Cambio brusco de un ratio",
      summary:
        "{{metric}} pasó de {{prior}} a {{current}} ({{deltaPercent}}) frente al periodo anterior.",
    },
    CONTRACT_PRICE_MISMATCH: {
      title: "El precio no cuadra con el contrato",
      summary:
        "{{documentNumber}} de {{counterparty}} cobra {{lineDescription}} a {{billedPrice}}; el contrato {{contractNumber}} fija {{agreedPrice}}. Impacto {{amount}}.",
      summaryNotInContract:
        "{{documentNumber}} de {{counterparty}} cobra {{lineDescription}} a {{billedPrice}}, un concepto que el contrato {{contractNumber}} no incluye.",
    },
  },
  evidence: {
    agreedPrice: "Precio pactado",
    billedPrice: "Precio facturado",
    contractNumber: "Contrato",
    documentNumber: "Documento",
    lineDescription: "Concepto",
    quantity: "Cantidad",
    account: "Cuenta",
    amount: "Importe",
    billNumber: "Factura",
    billNumbers: "Facturas",
    changeBps: "Cambio (puntos básicos)",
    changePercent: "Cambio",
    combinedAmount: "Importe conjunto",
    counterparty: "Contraparte",
    current: "Actual",
    dayOfWeek: "Día",
    entryDate: "Fecha del asiento",
    entryNumber: "Asiento",
    historicalCount: "Asientos anteriores",
    issueDate: "Fecha de factura",
    mean: "Media",
    median: "Mediana",
    metric: "Indicador",
    newIban: "Cuenta bancaria nueva",
    verifiedOn: "Registro consultado el",
    previousBill: "Factura anterior",
    previousIban: "Cuenta bancaria anterior",
    prior: "Anterior",
    recordedDate: "Registrada el",
    side: "Lado",
    stddev: "Desviación típica",
    supplier: "Proveedor",
    supplierTaxId: "NIF del proveedor",
    threshold: "Límite",
    windowDays: "Ventana (días)",
    zScore: "Puntuación Z",
  },
  fields: {
    details: "Detalles",
    page: "Página",
    pageSize: "Hallazgos por página",
    approvalThreshold: "Límite de aprobación",
    companyId: "Empresa",
    currency: "Moneda",
    existingFindings: "Ya conocidos",
    finding: "Hallazgo",
    findingId: "Hallazgo",
    findings: "Hallazgos",
    newFindings: "Hallazgos nuevos",
    periodFrom: "Desde",
    periodTo: "Hasta",
    previousStatus: "Estado anterior",
    profileConfigured: "Perfil de país configurado",
    profileId: "Perfil de país",
    resolutionNote: "Nota",
    ruleCode: "Control",
    scannedRules: "Controles ejecutados",
    severity: "Gravedad",
    skippedRules: "Controles omitidos",
    status: "Estado",
    summary: "Resumen",
    targetStatus: "Nuevo estado",
    total: "Total",
  },
  placeholders: {
    approvalThreshold: "5000",
    periodFrom: "2026-01-01",
    periodTo: "2026-12-31",
    resolutionNote: "Qué revisó y qué encontró",
  },
  list: {
    title: "Controles contables",
    titleShort: "Controles",
    description:
      "Revisa la contabilidad en busca de asientos en fin de semana, cuentas de proveedores cambiadas, facturas fraccionadas, deudas registradas tarde y márgenes a la baja. Cada hallazgo enlaza a sus pruebas.",
    success: "Hallazgos cargados",
    scanAction: "Ejecutar control",
    reviewAction: "Revisar",
    openHigh: "Hallazgos de auditoría abiertos, altos",
    openMedium: "Hallazgos de auditoría abiertos, medios",
    openLow: "Hallazgos de auditoría abiertos, bajos",
    empty: "Sin hallazgos",
    emptyHint:
      "Ejecuta un control para el periodo que quieras revisar. Aquí verás los asientos que requieren atención.",
    draftTitle: "Límites en borrador",
    draftNotice:
      "Los umbrales de estos controles son provisionales para tu país. Pide a tu asesor que los confirme antes de confiar en un resultado sin incidencias.",
    ibanOnly:
      "Puedes seguir buscando cambios en las cuentas bancarias de proveedores.",
    notConfiguredTitle: "Sin configurar",
    notConfiguredCountry:
      "Los controles aún no están configurados para el país de esta empresa.",
    notConfiguredCurrency:
      "Los controles aún no están configurados para la moneda de esta empresa.",
    periodLabel: "Periodo",
    detectedLabel: "Detectado el",
    reviewedAtLabel: "Revisado el",
    resolutionNoteLabel: "Nota de revisión",
    affectedAccountsTitle: "Cuentas detrás del cambio",
    deltaLabel: "Cambio",
  },
  record: {
    title: "Hallazgo",
    description: "Qué llamó la atención y todas las cifras que hay detrás.",
    openDocument: "Abrir el documento",
  },
  scan: {
    title: "Ejecutar control",
    titleShort: "Control",
    description:
      "Ejecuta todos los controles de un periodo. Un hallazgo ya revisado nunca se reabre ni se duplica.",
    success: "Control terminado",
  },
  resolve: {
    title: "Revisar hallazgo",
    titleShort: "Revisar hallazgo",
    description:
      "Resuelve un hallazgo y añade una nota. Se guarda quién hizo cada cambio y cuándo.",
    success: "Hallazgo actualizado",
  },
  errors: {
    validation: {
      title: "Datos no válidos",
      description: "Revisa los campos e inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Sesión no iniciada",
      description: "Inicia sesión para ver los controles.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tienes permiso para ver los controles de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el hallazgo.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "El hallazgo cambió mientras tanto. Vuelve a cargarlo e inténtalo de nuevo.",
    },
    network: {
      title: "Error de red",
      description: "No se puede conectar con el servidor. Inténtalo de nuevo.",
    },
    server: {
      title: "Error del servidor",
      description: "Los controles fallaron de forma inesperada.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Se produjo un error inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta los cambios antes de salir.",
    },
    findingNotFound: "No se encontró este hallazgo para esta empresa.",
    invalidPeriod:
      "La fecha de inicio debe ser igual o anterior a la fecha de fin.",
    periodTooLong: "Un control abarca como máximo 10 años.",
    noChange: "El hallazgo ya tiene este estado.",
    noteRequired: "Anota qué revisaste.",
    notConfiguredCountry:
      "Los controles aún no están configurados para el país de esta empresa.",
    notConfiguredCurrency:
      "Los controles aún no están configurados para la moneda de esta empresa.",
  },
};
