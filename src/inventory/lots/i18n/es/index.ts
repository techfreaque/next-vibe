import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lotValueByCurrency: "Valor de los lotes",
  },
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
    OPEN: "Disponible",
    DEPLETED: "Agotado",
    EXPIRED: "Caducado",
    QUARANTINED: "Bloqueado",
  },
  expiryStatus: {
    EXPIRED: "Caducado",
    EXPIRING_SOON: "Próximo a caducar",
    OK: "Vigente",
    NONE: "Sin caducidad",
  },
  list: {
    title: "Lotes y números de serie",
    titleShort: "Lotes",
    description:
      "Cada entrega con su número de lote: cuánto queda, cuánto costó y cuándo caduca.",
    success: "Lotes cargados",
    empty: "Todavía no hay lotes",
    receiveAction: "Recibir lote",
    consumeAction: "Sacar mercancía",
    back: "Atrás",
    openLabel: "Disponible",
    expiringLabel: "Caducados o a punto de caducar",
    emptyHint:
      "Recibe mercancía con número de lote o de serie. Así ves qué caduca y qué queda.",
  },
  receive: {
    title: "Recibir un lote o número de serie",
    titleShort: "Recibir lote",
    description:
      "Da entrada en el almacén a un lote o a una pieza con número propio, con su coste y caducidad.",
    success: "Recibido en el almacén",
    receivedNotice:
      "Recibido el lote {{lotNumber}} ({{quantity}} unidades) en {{warehouseName}}.",
    submitAction: "Recibir lote",
    sectionTitle: "Qué ha llegado",
    backToList: "Todos los lotes",
    receiveAnother: "Recibir otro",
    moreTitle: "Más datos",
  },
  consume: {
    title: "Sacar primero las existencias más antiguas",
    titleShort: "Sacar existencias",
    description:
      "Retira mercancía de los lotes más antiguos y contabiliza su coste.",
    success: "Existencias retiradas",
    consumedNotice:
      "{{quantity}} retirados de {{sliceCount}} lotes, coste {{totalCost}}.",
    replayNotice:
      "Repetición idempotente: se devolvió la asignación FIFO existente para la clave {{idempotencyKey}}.",
    submitAction: "Sacar",
    sectionTitle: "¿Qué retiras?",
    slicesTitle: "De estos lotes",
    backToList: "Todos los lotes",
    consumeAnother: "Sacar más",
  },
  fields: {
    counterAccountId: "Cuenta de contrapartida",
    counterAccountIdHint:
      "Cuenta que se carga o abona frente a existencias. Déjala vacía para usar la cuenta de coste de ventas.",
    valuation: "Asiento contable",
    valuationPosted: "Contabilizado",
    valuationJournalEntryId: "Asiento contable",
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
    trackingType: "Seguimiento por",
    lotNumber: "Número de lote",
    serialNumber: "Número de serie",
    receivedAt: "Recibido el",
    expiresAt: "Caduca el",
    initialQty: "Recibido",
    remainingQty: "Quedan",
    quantity: "Cantidad",
    unitCostCents: "Coste unitario (céntimos)",
    unitCost: "Coste unitario",
    totalCostCents: "Coste total (céntimos)",
    totalValue: "Valor",
    weightedUnitCostCents: "COGS unitario ponderado (céntimos)",
    currency: "Moneda",
    sourceReference: "Documento",
    movementReference: "Referencia",
    idempotencyKey: "Clave de idempotencia",
    issuedAt: "Emitido el",
    includeExpired: "Usar también lotes caducados",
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
    slices: "Lotes usados",
    total: "Total",
    createdAt: "Creado el",
    search: "Buscar",
  },
  placeholders: {
    lotNumber: "p. ej. LOT-2026-001",
    serialNumber: "Solo para una pieza con número propio",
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
      description: "Inicia sesión para acceder a los lotes de inventario.",
    },
    validation: {
      title: "Parámetros de lote no válidos",
      description:
        "Revisa las cantidades, los requisitos del número de serie, el coste y las fechas.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tienes permiso para gestionar los lotes de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el almacén, producto, ubicación o lote.",
    },
    conflict: {
      title: "No es posible",
      description:
        "No hay suficientes existencias o el número de serie ya está en uso.",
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
      description: "Tienes cambios sin guardar en este formulario.",
    },
    serialRequiresOne:
      "Los artículos serializados deben tener cantidad igual a 1 y un número de serie no vacío.",
    duplicateSerial:
      "Este número de serie ya está registrado para el producto seleccionado en esta empresa.",
    invalidBin: "La ubicación seleccionada no pertenece al almacén elegido.",
    invalidDate: "Introduce una fecha válida (AAAA-MM-DD).",
    insufficientFifoStock:
      "No hay tanta cantidad de este producto en el almacén. Introduce menos o recibe mercancía primero.",
    mixedCurrency:
      "Estos lotes se compraron en monedas distintas. Saca una cantidad menor para que solo afecte a una moneda.",
  },
};
