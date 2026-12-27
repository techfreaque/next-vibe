import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilidad",
    dimensions: "Dimensiones",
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
    CREATE_DIMENSION: "Crear dimensión",
    UPDATE_DIMENSION: "Actualizar dimensión",
    DEACTIVATE_DIMENSION: "Desactivar dimensión",
    CREATE_RULE: "Crear regla",
    UPDATE_RULE: "Actualizar regla",
    DELETE_RULE: "Eliminar regla",
  },
  allocateModes: {
    ALLOCATE: "Imputar línea",
    AUTO_ASSIGN: "Asignación automática",
  },
  manage: {
    title: "Dimensiones contables y centros de coste",
    titleShort: "Dimensiones",
    description:
      "Gestione centros de coste, proyectos, departamentos y reglas de asignación automática de asientos.",
    saveTitle: "Guardar dimensión o regla",
    saveTitleShort: "Guardar dimensión",
    saveDescription:
      "Cree, actualice o desactive dimensiones contables y reglas de asignación automática.",
    success: "Dimensiones cargadas",
    saveSuccess: "Cambio guardado",
  },
  allocate: {
    title: "Imputar líneas de diario a dimensiones",
    titleShort: "Imputar dimensiones",
    description:
      "Divida líneas de asiento entre centros de coste, proyectos o departamentos conservando el importe exacto, o ejecute reglas automáticas.",
    success: "Imputaciones guardadas",
  },
  report: {
    title: "PyG por centro de coste y dimensión",
    titleShort: "PyG por dimensión",
    description:
      "Ingresos, gastos y resultado neto por centro de coste, proyecto o departamento conciliado con la cuenta de resultados.",
    success: "PyG por dimensión calculada",
  },
  fields: {
    companyId: "Empresa",
    dimensionType: "Tipo de dimensión",
    includeInactive: "Incluir inactivas",
    action: "Acción",
    dimensionId: "Dimensión",
    ruleId: "Regla",
    code: "Código",
    name: "Nombre",
    description: "Descripción",
    isActive: "Activa",
    accountId: "Cuenta contable",
    keywordPattern: "Patrón de proveedor / texto",
    priority: "Prioridad",
    mode: "Modo",
    journalEntryLineId: "Línea de asiento",
    journalEntryId: "Asiento contable",
    includeDrafts: "Incluir borradores",
    allocations: "Imputaciones",
    amount: "Importe",
    percentage: "Porcentaje (%)",
    from: "Fecha inicial",
    to: "Fecha final",
    currency: "Divisa",
    canWrite: "Puede editar",
    dimensions: "Dimensiones",
    rules: "Reglas automáticas",
    allocatedCount: "Líneas imputadas",
    skippedCount: "Líneas omitidas",
    totalRevenue: "Ingresos totales",
    totalExpenses: "Gastos totales",
    netProfit: "Resultado neto",
    reconciles: "Concilia con PyG",
    unallocated: "Sin asignar",
  },
  placeholders: {
    companyId: "Seleccione una empresa",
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
    selectCompany: "Seleccione una empresa para ver las dimensiones contables.",
    noDimensions: "Aún no hay dimensiones contables definidas.",
    noRules: "Aún no hay reglas de asignación automática configuradas.",
    noMovements:
      "No se encontraron movimientos contabilizados en este período.",
    active: "Activa",
    inactive: "Inactiva",
    allTypes: "Todos los tipos",
    openReport: "PyG por dimensión",
    openAllocate: "Imputar líneas",
    openManage: "Gestionar dimensiones",
    openProfitLoss: "Pérdidas y ganancias",
    newDimension: "Nueva dimensión",
    newRule: "Nueva regla automática",
    createDimensionBtn: "Crear dimensión",
    deactivateBtn: "Desactivar",
    createRuleBtn: "Añadir regla",
    deleteRuleBtn: "Eliminar",
    runAutoAssignBtn: "Ejecutar asignación automática",
    saveAllocationBtn: "Guardar imputación",
    splitHint:
      "Usa importes o porcentajes en todos los repartos. La suma debe cubrir el apunte completo.",
    addSplitRow: "Añadir reparto",
    removeRow: "Quitar",
    dimensionsSection: "Dimensiones ({{count}})",
    rulesSection: "Reglas automáticas ({{count}})",
    colCode: "Código",
    colName: "Nombre",
    colType: "Tipo",
    colStatus: "Estado",
    colAllocations: "Imputaciones",
    colActions: "Acciones",
    colAccount: "Cuenta",
    colKeyword: "Palabra clave",
    colPriority: "Prioridad",
    colRevenue: "Ingresos",
    colExpenses: "Gastos",
    colNetResult: "Resultado neto",
    colShare: "Participación",
    anyAccount: "Cualquier cuenta",
    anyKeyword: "Cualquier descripción",
    unallocatedBucket: "Sin asignar",
    companyTotal: "Total PyG de la empresa",
    reconciled: "Conciliado con PyG",
    discrepancy: "Diferencia sin conciliar",
    periodRange: "{{from}} – {{to}}",
    drillHint: "Haga clic en una cuenta para consultar su libro mayor.",
    downloadCsv: "Exportar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "Copiado",
    copyFailed: "Error al copiar",
    allocatedSummary: "{{count}} línea(s) imputada(s) ({{skipped}} omitidas).",
    dimensionCount: "Dimensiones activas",
    ruleCount: "Reglas activas",
    readOnlyHint:
      "Se requiere rol de contable para modificar dimensiones o imputaciones.",
  },
  validation: {
    duplicateCode: "Ya existe una dimensión con este tipo y código.",
    dimensionNotFound: "Dimensión no encontrada para esta empresa.",
    dimensionInactive: "No se puede imputar a una dimensión inactiva.",
    ruleNotFound: "Regla automática no encontrada para esta empresa.",
    ruleMatcherRequired:
      "Indique una cuenta contable o una palabra clave no vacía para la regla.",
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
      "Indique importes en todas las filas, porcentajes en todas o ambos.",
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
      description: "Revise los datos enviados e inténtelo de nuevo.",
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
      description: "No se pudo conectar con el servidor. Inténtelo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Se produjo un error inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tiene cambios sin guardar en las dimensiones.",
    },
  },
};
