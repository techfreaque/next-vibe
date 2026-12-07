import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    lots: "lotes",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Lote",
    SERIAL: "Número de serie",
  },
  status: {
    OPEN: "Abierto",
    DEPLETED: "Agotado",
    EXPIRED: "Caducado",
    QUARANTINED: "En cuarentena",
  },
  expiryStatus: {
    EXPIRED: "Caducado",
    EXPIRING_SOON: "Próximo a caducar",
    OK: "Vigente",
    NONE: "Sin caducidad",
  },
  list: {
    title: "Lotes y números de serie",
    titleShort: "Lotes y series",
    description:
      "Inspeccione lotes, unidades serializadas, ubicaciones, capas FIFO restantes y fechas de caducidad.",
    success: "Lotes de inventario cargados",
    empty: "Ninguna capa de coste coincide con los filtros seleccionados.",
    receiveAction: "Recibir lote",
    consumeAction: "Consumir FIFO",
    back: "Atrás",
    allStatuses: "Todos los estados",
    allTrackingTypes: "Todos los tipos",
    totalLabel: "Total de lotes",
    openLabel: "Lotes abiertos",
    expiringLabel: "Próximos a caducar",
    expiredLabel: "Caducados",
  },
  receive: {
    title: "Recibir capa de lote / serie",
    titleShort: "Recibir lote",
    description:
      "Registre una capa de coste entrante de lote o artículo serializado con ubicación y caducidad opcionales.",
    success: "Capa de lote recibida",
    receivedNotice:
      "Recibido el lote {{lotNumber}} ({{quantity}} unidades) en {{warehouseName}}.",
    submitAction: "Recibir lote",
    sectionTitle: "Detalles de lote y coste",
    backToList: "Todos los lotes",
    receiveAnother: "Recibir otro",
  },
  consume: {
    title: "Consumir existencias (FIFO)",
    titleShort: "Consumir FIFO",
    description:
      "Consuma de forma determinista las capas abiertas más antiguas en orden FIFO y registre el COGS.",
    success: "Consumo FIFO registrado",
    consumedNotice:
      "Emitidas {{quantity}} unidades en {{sliceCount}} capa(s) por {{totalCost}}.",
    replayNotice:
      "Repetición idempotente: se devolvió la asignación FIFO existente para la clave {{idempotencyKey}}.",
    submitAction: "Consumir FIFO",
    sectionTitle: "Detalles de salida",
    slicesTitle: "Capas FIFO asignadas",
    backToList: "Todos los lotes",
    consumeAnother: "Nueva salida FIFO",
  },
  fields: {
    counterAccountId: "Cuenta de contrapartida",
    counterAccountIdHint:
      "Cuenta que se carga o abona frente a existencias. Déjala vacía para usar la cuenta de coste de ventas.",
    valuation: "Asiento contable",
    valuationPosted: "Contabilizado",
    valuationJournalEntryId: "Asiento",
    valuationReason: "No contabilizado porque",
    id: "ID de lote",
    companyId: "Empresa",
    warehouseId: "Almacén",
    warehouseName: "Almacén",
    productId: "Producto",
    productName: "Producto",
    productSku: "SKU",
    binId: "Ubicación",
    binCode: "Ubicación",
    trackingType: "Tipo de seguimiento",
    lotNumber: "Número de lote",
    serialNumber: "Número de serie",
    receivedAt: "Recibido el",
    expiresAt: "Caduca el",
    initialQty: "Cant. inicial",
    remainingQty: "Cant. restante",
    quantity: "Cantidad",
    unitCostCents: "Coste unitario (céntimos)",
    unitCost: "Coste unitario",
    totalCostCents: "Coste total (céntimos)",
    totalValue: "Valor de capa",
    weightedUnitCostCents: "COGS unitario ponderado (céntimos)",
    currency: "Moneda",
    sourceReference: "Referencia de origen",
    movementReference: "Referencia de movimiento",
    idempotencyKey: "Clave de idempotencia",
    issuedAt: "Emitido el",
    includeExpired: "Incluir lotes caducados",
    notes: "Notas",
    status: "Estado",
    expiryStatus: "Caducidad",
    daysUntilExpiry: "Días para caducar",
    expiringWithinDays: "Caduca en (días)",
    asOfDate: "A fecha",
    movementId: "ID de movimiento",
    quantityOnHand: "Existencia disponible",
    idempotentReplay: "Repetición idempotente",
    lots: "Lotes",
    slices: "Tramos FIFO",
    total: "Total",
    createdAt: "Creado el",
  },
  placeholders: {
    lotNumber: "p. ej. LOT-2026-001",
    serialNumber: "Obligatorio para SERIAL (único por producto)",
    expiresAt: "AAAA-MM-DD",
    sourceReference: "p. ej. PO-2026-0142",
    movementReference: "p. ej. SO-2026-0388",
    idempotencyKey: "Clave única para evitar consumo FIFO duplicado",
    notes: "Nota de almacén opcional",
  },
  errors: {
    missingRate:
      "Falta el tipo de cambio de la moneda del lote para esta fecha. Añádelo e inténtalo de nuevo.",
    unauthorized: {
      title: "Inicio de sesión requerido",
      description: "Inicie sesión para acceder a los lotes de inventario.",
    },
    validation: {
      title: "Parámetros de lote no válidos",
      description:
        "Revise las cantidades, requisitos de número de serie, coste y fechas.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tiene permiso para gestionar los lotes de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el almacén, producto, ubicación o lote.",
    },
    conflict: {
      title: "Conflicto de inventario",
      description:
        "Capas FIFO elegibles insuficientes o número de serie duplicado.",
    },
    server: {
      title: "Error del servidor",
      description:
        "No se puede procesar la operación de lotes en este momento.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Se produjo un error inesperado al procesar lotes.",
    },
    network: {
      title: "Error de red",
      description: "Se interrumpió la conexión al procesar lotes.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tiene cambios sin guardar en este formulario.",
    },
    serialRequiresOne:
      "Los artículos serializados deben tener cantidad igual a 1 y un número de serie no vacío.",
    duplicateSerial:
      "Este número de serie ya está registrado para el producto seleccionado en esta empresa.",
    invalidBin: "La ubicación seleccionada no pertenece al almacén elegido.",
    invalidDate: "Introduzca una fecha de calendario válida (AAAA-MM-DD).",
    insufficientFifoStock:
      "No hay suficientes capas FIFO abiertas para cubrir la cantidad solicitada.",
    mixedCurrency:
      "Las capas FIFO elegibles contienen monedas distintas y no pueden combinarse.",
  },
};
