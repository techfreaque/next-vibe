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
    title: "Inventarios",
    titleShort: "Inventarios",
    description:
      "Cuente lo que hay de verdad en el almacén y corrija las existencias y la contabilidad.",
    success: "Sesiones de inventario cargadas",
    empty: "Todavía no hay inventarios.",
    pickCompany: "Seleccione una empresa para ver las sesiones de inventario.",
    createAction: "Nuevo inventario",
    postAction: "Corregir existencias y contabilidad",
    openJournal: "Abrir asiento",
    allStatuses: "Todos los estados",
    back: "Atrás",
    totalLabel: "Inventarios",
    postedLabel: "Sesiones contabilizadas",
    openLabel: "Sesiones abiertas",
  },
  create: {
    title: "Nuevo inventario",
    titleShort: "Nuevo inventario",
    description: "Cuente un almacén. Los productos que deje vacíos no cambian.",
    success: "Recuento guardado",
    createdNotice:
      "{{sessionNumber}}: {{lineCount}} producto(s) contados, valor de la diferencia {{netVariance}}. Las existencias cambian al corregirlas.",
    submitAction: "Guardar recuento",
    postNowAction: "Corregir existencias y contabilidad",
    backToList: "Todos los inventarios",
    accountsSection: "Fecha, cuentas y notas",
    addLine: "Añadir otro producto",
    removeLine: "Eliminar",
    countHint: "Escriba lo que ha contado. Deje vacío lo que no haya contado.",
    allMatch: "Todo coincide",
    summary: "{{count}} de {{total}} productos contados, diferencia {{value}}",
    pickWarehouse: "Elija un almacén para ver sus productos.",
    noStock:
      "Este almacén aún no tiene existencias. Añada los productos que haya encontrado.",
    defaultAccount: "Cuenta estándar",
    uncountedOnly: "Solo productos pendientes de contar",
    noMatchingRows: "Ningún producto coincide con estos filtros.",
    searchProducts: "Buscar producto o referencia",
  },
  post: {
    accountsSection: "Cuentas",
    title: "Corregir existencias y contabilidad",
    titleShort: "Corregir existencias y contabilidad",
    description:
      "Las existencias pasan a las cantidades contadas y la diferencia se contabiliza.",
    success: "Existencias y contabilidad corregidas",
    postedNotice:
      "{{sessionNumber}}: {{adjustedLineCount}} producto(s) corregidos, valor de la diferencia {{netVariance}}.",
    replayNotice:
      "Repetición idempotente: se devolvió el resultado contabilizado existente de {{sessionNumber}}.",
    submitAction: "Corregir existencias y contabilidad",
    openJournal: "Ver asiento contable",
    backToList: "Todos los inventarios",
    consequence:
      "Las existencias cambian a las cantidades contadas y la diferencia de valor se contabiliza. No se puede deshacer.",
  },
  fields: {
    id: "ID de sesión",
    sessionId: "Sesión de inventario",
    companyId: "Empresa",
    warehouseId: "Almacén",
    warehouseName: "Almacén",
    sessionNumber: "Número",
    asOfDate: "Fecha",
    currency: "Moneda",
    status: "Estado",
    inventoryAssetAccountId: "Cuenta de existencias",
    varianceAccountId: "Cuenta para la diferencia",
    varianceJournalEntryId: "Asiento de diferencias",
    varianceJournalEntryNumber: "Asiento contable",
    notes: "Notas",
    idempotencyKey: "Clave de idempotencia",
    lines: "Líneas de recuento",
    productId: "Producto",
    productName: "Producto",
    binId: "Ubicación",
    lotId: "Lote de coste",
    systemQty: "Esperado",
    countedQty: "Contado",
    varianceQty: "Diferencia",
    unitCostCents: "Coste unitario (céntimos)",
    varianceValueCents: "Valor diferencia (céntimos)",
    netVarianceValue: "Valor de la diferencia",
    reason: "Motivo",
    lineCount: "Productos",
    varianceLineCount: "Productos con diferencia",
    adjustedLineCount: "Productos corregidos",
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
    currency: "Moneda de la empresa",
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
      "La empresa no tiene cuenta de existencias o de coste de ventas. Elija ambas cuentas o créelas en el plan contable.",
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
