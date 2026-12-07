import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    stocktake: "recuento",
    accounting: "contabilidad",
  },
  status: {
    DRAFT: "Borrador",
    COUNTING: "En recuento",
    POSTED: "Contabilizado",
    CANCELLED: "Anulado",
  },
  list: {
    title: "Sesiones de inventario físico",
    titleShort: "Inventario físico",
    description:
      "Gestione sesiones de recuento físico, diferencias entre sistema y conteo y asientos contables de variación.",
    success: "Sesiones de inventario cargadas",
    empty:
      "Todavía no se han registrado sesiones de inventario para esta empresa.",
    pickCompany: "Seleccione una empresa para ver las sesiones de inventario.",
    createAction: "Nuevo inventario",
    postAction: "Contabilizar diferencia",
    openJournal: "Abrir asiento",
    allStatuses: "Todos los estados",
    back: "Atrás",
    totalLabel: "Total de sesiones",
    postedLabel: "Sesiones contabilizadas",
    openLabel: "Sesiones abiertas",
  },
  create: {
    title: "Crear sesión de inventario",
    titleShort: "Nuevo inventario",
    description:
      "Capture las existencias a fecha, registre el recuento físico y previsualice las variaciones.",
    success: "Sesión de inventario creada",
    createdNotice:
      "Sesión {{sessionNumber}} creada con {{lineCount}} línea(s) y variación neta {{netVariance}}.",
    submitAction: "Crear inventario",
    postNowAction: "Contabilizar diferencias en stock y contabilidad",
    backToList: "Todas las sesiones",
    sessionSection: "Parámetros de sesión",
    accountsSection: "Cuentas contables de variación",
    linesSection: "Líneas de recuento",
    addLine: "Añadir línea",
    removeLine: "Eliminar",
  },
  post: {
    title: "Contabilizar diferencias de inventario",
    titleShort: "Contabilizar inventario",
    description:
      "Registre atómicamente los ajustes de stock, actualice las capas de lote y contabilice un asiento cuadrado.",
    success: "Inventario contabilizado",
    postedNotice:
      "Sesión {{sessionNumber}} contabilizada ({{adjustedLineCount}} ajuste(s), variación neta {{netVariance}}).",
    replayNotice:
      "Repetición idempotente: se devolvió el resultado contabilizado existente de {{sessionNumber}}.",
    submitAction: "Contabilizar inventario",
    sectionTitle: "Confirmación de contabilización",
    openJournal: "Ver asiento contable",
    backToList: "Todas las sesiones",
  },
  fields: {
    id: "ID de sesión",
    sessionId: "Sesión de inventario",
    companyId: "Empresa",
    warehouseId: "Almacén",
    warehouseName: "Almacén",
    sessionNumber: "Número de sesión",
    asOfDate: "A fecha",
    currency: "Moneda",
    status: "Estado",
    inventoryAssetAccountId: "Cuenta de activo de inventario",
    varianceAccountId: "Cuenta de diferencias de inventario",
    varianceJournalEntryId: "Asiento de diferencias",
    varianceJournalEntryNumber: "Asiento contable",
    notes: "Notas",
    idempotencyKey: "Clave de idempotencia",
    lines: "Líneas de recuento",
    productId: "Producto",
    productName: "Producto",
    binId: "Ubicación",
    lotId: "Lote de coste",
    systemQty: "Cant. sistema",
    countedQty: "Cant. contada",
    varianceQty: "Diferencia cant.",
    unitCostCents: "Coste unitario (céntimos)",
    varianceValueCents: "Valor diferencia (céntimos)",
    netVarianceValue: "Diferencia neta",
    reason: "Motivo",
    lineCount: "Líneas",
    varianceLineCount: "Líneas con diferencia",
    adjustedLineCount: "Líneas ajustadas",
    idempotentReplay: "Repetición idempotente",
    postedAt: "Contabilizado el",
    createdAt: "Creado el",
    sessions: "Sesiones",
    total: "Total",
    actions: "Acciones",
  },
  placeholders: {
    asOfDate: "AAAA-MM-DD",
    notes: "Notas del recuento cíclico o alcance de auditoría física",
    idempotencyKey: "Clave única para evitar contabilizaciones duplicadas",
    reason: "p. ej. Unidad dañada, faltante, sobrante",
  },
  errors: {
    unauthorized: {
      title: "Inicio de sesión requerido",
      description: "Inicie sesión para acceder a las sesiones de inventario.",
    },
    validation: {
      title: "Datos de inventario no válidos",
      description:
        "Revise el almacén, la fecha de corte, las cantidades contadas y las cuentas contables.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tiene permiso para gestionar inventarios físicos de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró la sesión, almacén, producto o lote.",
    },
    conflict: {
      title: "Conflicto de inventario",
      description:
        "No se puede contabilizar la sesión porque ya está contabilizada, anulada, infringe límites de stock o cae en un periodo cerrado.",
    },
    server: {
      title: "Error del servidor",
      description: "No se puede procesar el inventario físico en este momento.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Se produjo un error inesperado durante el inventario.",
    },
    network: {
      title: "Error de red",
      description: "Se interrumpió la conexión durante el inventario.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tiene cambios sin guardar en este formulario.",
    },
    invalidDate: "Introduzca una fecha de calendario válida (AAAA-MM-DD).",
    invalidAccount:
      "Las cuentas de activo y variación deben ser cuentas activas y contabilizables de esta empresa.",
    missingAccounts:
      "Se requieren ambas cuentas contables para contabilizar una variación distinta de cero.",
    periodClosed:
      "Ningún periodo contable abierto cubre la fecha del inventario.",
    alreadyPosted: "Esta sesión de inventario ya fue contabilizada.",
    sessionCancelled:
      "Las sesiones de inventario anuladas no se pueden contabilizar.",
    invalidLot: "El lote referenciado no pertenece a este almacén y producto.",
    lotUnderflow:
      "El ajuste de variación reduciría el lote vinculado por debajo de cero.",
    insufficientStock:
      "El ajuste de stock infringiría la política de stock negativo del almacén.",
    duplicateIdempotencyKey:
      "Esta clave de idempotencia ya fue utilizada por otra sesión.",
    lotCurrencyMismatch:
      "La moneda del lote de coste referenciado no coincide con la moneda de la sesión.",
    missingExchangeRate:
      "No hay tipo de cambio disponible para convertir la moneda del inventario a la moneda funcional de la empresa.",
    invalidSerialQty:
      "Los lotes serializados deben tener una cantidad contada de 0 o 1.",
    unbalancedJournal:
      "Las líneas contables de variación calculadas son inválidas o están descuadradas.",
  },
};
