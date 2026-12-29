import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    valuation: "valoracion",
    ageing: "antiguedad",
  },
  buckets: {
    "0-30": "0–30 días",
    "31-60": "31–60 días",
    "61-90": "61–90 días",
    "91-180": "91–180 días",
    "180+": "180+ días",
  },
  expiryStatus: {
    EXPIRED: "Caducado",
    EXPIRING_SOON: "Próximo a caducar",
    OK: "Vigente",
    NONE: "Sin caducidad",
  },
  lotStatus: {
    OPEN: "Abierto",
    DEPLETED: "Agotado",
    EXPIRED: "Caducado",
    QUARANTINED: "En cuarentena",
  },
  report: {
    title: "Valoración FIFO y antigüedad de inventario",
    titleShort: "Valoración y antigüedad",
    description:
      "Cuánto valen tus lotes, cuánto llevan en almacén y cuáles caducan pronto.",
    success: "Informe de valoración de inventario cargado",
    empty: "Todavía no hay mercancía registrada por lotes",
    pickCompany:
      "Elige una empresa para ver la valoración FIFO y la antigüedad de las existencias.",
    back: "Atrás",
    receiveLotAction: "Recibir lote",
    consumeFifoAction: "Consumir FIFO",
    stocktakeAction: "Inventario físico",
    totalValueLabel: "Valor FIFO ({{currency}})",
    openQtyLabel: "Unidades abiertas ({{currency}})",
    expiringSoonLabel: "Caducan en {{days}} días o menos",
    expiredLabel: "Lotes caducados",
    ageingSection: "Desglose de antigüedad ({{currency}})",
    expiryAlertSection: "Alertas de caducidad",
    expiryAlertEmpty:
      "No hay lotes caducados ni próximos a caducar en {{days}} días.",
    warehouseSection: "Valoración por almacén",
    productSection: "Valoración por producto",
    lotSection: "Capas de lotes FIFO abiertas",
    daysLeft: "quedan {{days}}d",
    daysPast: "Caducó hace {{days}} d",
    emptyHint:
      "Este informe muestra la antigüedad de los lotes y cuáles caducan. El valor del resto de las existencias está en los niveles de stock.",
    stockLevels: "Niveles de stock",
  },
  fields: {
    companyId: "Empresa",
    warehouseId: "Almacén",
    productId: "Producto",
    asOfDate: "A fecha",
    expiringWithinDays: "Caduca en (días)",
    currency: "Moneda",
    bucket: "Tramo de edad",
    quantity: "Cantidad",
    value: "Valor FIFO",
    share: "Cuota",
    lotCount: "Lotes",
    warehouseName: "Almacén",
    productName: "Producto",
    lotNumber: "Número de lote",
    serialNumber: "Serie",
    binCode: "Ubicación",
    receivedAt: "Recibido",
    expiresAt: "Caduca",
    ageDays: "Edad (días)",
    unitCost: "Coste unitario",
    weightedUnitCost: "Coste unitario ponderado",
    expiryStatus: "Estado de caducidad",
    status: "Estado",
    currencySummaries: "Resúmenes por moneda",
    warehouseSummaries: "Resúmenes por almacén",
    productSummaries: "Resúmenes por producto",
    lots: "Capas de lotes",
  },
  errors: {
    unauthorized: {
      title: "Inicio de sesión requerido",
      description:
        "Inicia sesión para consultar los informes de valoración de existencias.",
    },
    validation: {
      title: "Filtros de informe no válidos",
      description:
        "Revisa la empresa, la fecha de corte y el plazo de caducidad que has elegido.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tienes permiso para ver la valoración de inventario de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el almacén o la empresa seleccionada.",
    },
    conflict: {
      title: "Conflicto de valoración",
      description:
        "No se puede conciliar la valoración de inventario para esta solicitud.",
    },
    server: {
      title: "Error del servidor",
      description: "No se puede calcular la valoración en este momento.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Se produjo un error inesperado al calcular la valoración.",
    },
    network: {
      title: "Error de red",
      description:
        "Se interrumpió la conexión al cargar el informe de valoración.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar en los filtros.",
    },
    invalidDate: "Introduce una fecha válida (AAAA-MM-DD).",
  },
};
