import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilidad",
    dimensions: "Centros de coste",
    costCentres: "Centros de coste",
    reports: "Informes",
  },
  dimensionType: {
    COST_CENTRE: "Centro de coste",
    PROJECT: "Proyecto",
    DEPARTMENT: "Departamento",
  },
  assignedBy: {
    MANUAL: "Manual",
    RULE: "Regla automática",
  },
  manageActions: {
    CREATE_DIMENSION: "Añadir un centro de coste",
    UPDATE_DIMENSION: "Cambiar un centro de coste",
    DEACTIVATE_DIMENSION: "Dejar de usar un centro de coste",
    CREATE_RULE: "Añadir una regla",
    UPDATE_RULE: "Cambiar una regla",
    DELETE_RULE: "Eliminar regla",
  },
  allocateModes: {
    ALLOCATE: "Un asiento",
    AUTO_ASSIGN: "Todos los asientos que cumplen mis reglas",
  },
  manage: {
    title: "Centros de coste y departamentos",
    titleShort: "Centros de coste",
    description:
      "Consulta los ingresos y costes de cada departamento, tienda o proyecto. Las reglas clasifican los asientos nuevos.",
    saveTitle: "Centro de coste",
    saveTitleShort: "Guardar",
    saveDescription:
      "Un centro de coste reúne los ingresos y gastos de una parte de tu negocio.",
    success: "Dimensiones cargadas",
    saveSuccess: "Guardado",
    ruleDescription:
      "Los asientos que coinciden van a este centro de coste. Indica una cuenta, una palabra clave o ambas.",
  },
  allocate: {
    title: "Asignar asientos a centros de coste",
    titleShort: "Asignar a centros de coste",
    description:
      "Elige un asiento y repártelo, o aplica tus reglas a todo un período.",
    success: "Asignado",
  },
  report: {
    title: "Beneficio por centro de coste",
    titleShort: "Beneficio por centro de coste",
    description:
      "Lo que cada centro de coste ingresó, gastó y dejó, comparado con la cuenta de resultados.",
    success: "PyG por dimensión calculada",
  },
  fields: {
    companyId: "Empresa",
    dimensionType: "Tipo",
    includeInactive: "Incluir inactivas",
    action: "Acción",
    dimensionId: "Centro de coste",
    ruleId: "Regla",
    code: "Código corto",
    name: "Nombre",
    description: "Descripción",
    isActive: "En uso",
    accountId: "Contabilizado en la cuenta",
    keywordPattern: "Palabra en el texto o nombre del proveedor",
    priority: "Orden (primero el número más bajo)",
    mode: "Qué asignar",
    journalEntryLineId: "Qué línea",
    journalEntryId: "Asiento",
    includeDrafts: "También asientos en borrador",
    allocations: "Va a",
    amount: "Importe",
    percentage: "Porcentaje (%)",
    from: "Fecha inicial",
    to: "Fecha final",
    currency: "Divisa",
    canWrite: "Puedes editar",
    dimensions: "Centros de coste",
    rules: "Reglas",
    allocatedCount: "Líneas imputadas",
    skippedCount: "Líneas omitidas",
    totalRevenue: "Ingresos totales",
    totalExpenses: "Gastos totales",
    netProfit: "Resultado neto",
    reconciles: "Concilia con PyG",
    unallocated: "Sin asignar",
  },
  placeholders: {
    companyId: "Elige una empresa",
    code: "p. ej. CC-100",
    name: "p. ej. Ingeniería",
    description: "Descripción opcional",
    keywordPattern: "p. ej. Alojamiento nube",
    currency: "EUR",
    from: "AAAA-MM-DD",
    to: "AAAA-MM-DD",
  },
  widget: {
    back: "Volver",
    selectCompany: "Elige una empresa para consultar sus centros de coste.",
    noDimensions: "Aún no hay centros de coste",
    noRules: "Aún no hay reglas. Por ahora, asignas cada asiento a mano.",
    noMovements:
      "No se encontraron movimientos contabilizados en este período.",
    active: "En uso",
    inactive: "Ya no se usa",
    allTypes: "Todos los tipos",
    openReport: "Beneficio por centro de coste",
    openAllocate: "Asignar asientos",
    openManage: "Centros de coste",
    openProfitLoss: "Pérdidas y ganancias",
    newDimension: "Nuevo centro de coste",
    newRule: "Nueva regla",
    deactivateBtn: "Dejar de usar",
    deleteRuleBtn: "Eliminar",
    runAutoAssignBtn: "Asignar según mis reglas",
    saveAllocationBtn: "Asignar",
    splitHint:
      "Indica un porcentaje o un importe en cada fila. La suma debe cubrir toda la línea del asiento.",
    addSplitRow: "Repartir con otro centro de coste",
    removeRow: "Quitar",
    dimensionsSection: "Centros de coste",
    rulesSection: "Reglas que asignan asientos",
    colCode: "Código corto",
    colName: "Nombre",
    colEntry: "Entrada",
    colType: "Tipo",
    colStatus: "Estado",
    colAllocations: "Asientos",
    colAccount: "Cuenta",
    colKeyword: "Contiene la palabra",
    colPriority: "Orden",
    colRevenue: "Ingresos",
    colExpenses: "Gastos",
    colNetResult: "Lo que queda",
    colShare: "Participación",
    anyAccount: "Cualquier cuenta",
    anyKeyword: "Cualquier descripción",
    unallocatedBucket: "Sin asignar",
    companyTotal: "Toda la empresa",
    reconciled: "Coincide con la cuenta de resultados",
    discrepancy: "Difiere de la cuenta de resultados",
    periodRange: "{{from}} – {{to}}",
    drillHint: "Abre el detalle del libro mayor desde la cuenta.",
    downloadCsv: "Exportar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "Copiado",
    copyFailed: "Error al copiar",
    allocatedSummary: "{{count}} asignados, {{skipped}} sin cambios.",
    dimensionCount: "Centros de coste en uso",
    ruleCount: "Reglas",
    readOnlyHint: "Solo quien tiene el rol de contable puede cambiarlo.",
    noDimensionsHint:
      "Añade un centro por cada parte del negocio que quieras seguir por separado, como Tienda, Taller o Ventas en línea.",
    editBtn: "Cambiar",
    reactivateBtn: "Volver a usar",
  },
  validation: {
    duplicateCode: "Ya existe una dimensión con este tipo y código.",
    dimensionNotFound: "Dimensión no encontrada para esta empresa.",
    dimensionInactive: "No se puede imputar a una dimensión inactiva.",
    ruleNotFound: "Regla automática no encontrada para esta empresa.",
    ruleMatcherRequired:
      "Indica una cuenta contable o escribe una palabra clave para la regla.",
    invalidAccount:
      "La cuenta debe ser una cuenta activa imputable de esta empresa.",
    lineNotFound: "Línea de asiento no encontrada.",
    foreignResource: "El recurso pertenece a otra empresa.",
    allocationsEmpty: "Se requiere al menos una imputación de dimensión.",
    duplicateDimension:
      "Cada dimensión solo puede aparecer una vez por línea de asiento.",
    invalidAmount:
      "Los importes imputados deben ser positivos con como máximo 4 decimales.",
    invalidPercentage:
      "Los porcentajes deben estar entre 0 y 100 con como máximo 4 decimales.",
    mixedInputMode:
      "Indica importes en todas las filas, porcentajes en todas o ambos datos.",
    amountMismatch:
      "La suma de los importes imputados debe igualar exactamente el importe de la línea.",
    percentageMismatch: "Los porcentajes deben sumar exactamente 100 %.",
    amountPercentageInconsistent:
      "Los importes imputados deben coincidir con sus porcentajes.",
    invalidDateRange:
      "La fecha final debe ser igual o posterior a la fecha inicial.",
    mixedCurrency:
      "No se pueden combinar divisas distintas sin conversión a moneda funcional.",
    missingRequiredFields:
      "Faltan campos obligatorios para la acción seleccionada.",
  },
  errors: {
    unauthorized: {
      title: "Inicio de sesión requerido",
      description:
        "Debe iniciar sesión para acceder a las dimensiones contables.",
    },
    validation: {
      title: "Solicitud de dimensión no válida",
      description: "Revisa los datos e inténtalo de nuevo.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tiene permiso para ver o modificar las dimensiones de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description:
        "No se encontró la dimensión, regla o línea de asiento solicitada.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Esta operación entra en conflicto con códigos, estados o divisas existentes.",
    },
    server: {
      title: "Error del servidor",
      description: "Ocurrió un error inesperado al procesar las dimensiones.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Se produjo un error inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar en las dimensiones.",
    },
  },
};
