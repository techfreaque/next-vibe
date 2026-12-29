import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Notas a los Estados Financieros y Aplicación de Resultados",
  titleShort: "Notas EF",
  description:
    "Borrador prellenado de notas a los estados financieros y propuesta de distribución de resultados a partir del libro mayor, activos fijos, patrimonio y régimen fiscal.",
  saveTitle: "Guardar borrador de notas",
  saveTitleShort: "Guardar notas",
  saveDescription:
    "Registrar políticas contables, contingencias y propuesta de distribución de resultados para revisión contable y aprobación societaria.",
  status: {
    draft: "Borrador",
    reviewed: "Revisado",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "Empresa para la cual ensamblar las notas",
      placeholder: "Seleccionar empresa",
    },
    fiscalYear: {
      label: "Ejercicio fiscal",
      description: "Año fiscal de las notas",
      placeholder: "2026",
    },
    currency: {
      label: "Moneda",
      placeholder: "Automática",
    },
    status: {
      label: "Estado del borrador",
      description: "Estado de revisión de las notas",
    },
    expectedRevision: {
      label: "Revisión esperada",
    },
    accountingPoliciesSummary: {
      label: "Resumen de políticas contables",
      description:
        "Base de preparación, métodos de valoración, depreciación y reconocimiento de ingresos",
      placeholder:
        "Describa criterios de medición, depreciación, inventarios y moneda extranjera...",
    },
    goingConcernNote: {
      label: "Evaluación de empresa en marcha",
      description:
        "Evaluación de la capacidad de la entidad para continuar operando",
      placeholder:
        "Confirma el principio de empresa en funcionamiento e indica si hay incertidumbres significativas.",
    },
    subsequentEventsNote: {
      label: "Hechos posteriores al cierre",
      description: "Hechos materiales ocurridos después de la fecha de balance",
      placeholder: "Describe los hechos relevantes posteriores al cierre.",
    },
    contingentLiabilitiesNote: {
      label: "Pasivos contingentes y compromisos fuera de balance",
      description: "Garantías, litigios pendientes, arrendamientos o prendas",
      placeholder: "Revele garantías, litigios u obligaciones contingentes...",
    },
    profitDispositionResolution: {
      label: "Propuesta de aplicación del resultado (Cuenta 431)",
      description:
        "Asignación propuesta a reserva legal, resultados acumulados, dividendos o compensación de pérdidas",
    },
  },
  response: {
    disclaimer: "Aviso legal",
    entity: "Identificación de la entidad",
    governance: "Períodos y gobierno",
    keyBalances: "Saldos clave de posición financiera",
    fixedAssets: "Detalle de activos fijos",
    equitySummary: "Resumen de cambios en el patrimonio",
    persistedNote: "Notas guardadas",
    markdownExport: "Exportación Markdown",
    jsonExport: "Paquete JSON",
    id: "ID de nota",
    companyId: "ID de empresa",
    fiscalYear: "Ejercicio fiscal",
    status: "Estado",
    revision: "Revisión",
    updatedAt: "Última actualización",
  },
  widget: {
    selectCompany:
      "Elige una empresa para preparar la memoria de sus estados financieros.",
    back: "Volver",
    editNotes: "Editar notas y distribución",
    openEquityChanges: "Abrir Cambios en el Patrimonio",
    openStatements: "Estados Estatutarios",
    downloadMarkdown: "Descargar Markdown",
    copyMarkdown: "Copiar Markdown",
    copiedMarkdown: "Markdown copiado",
    downloadJson: "Descargar JSON",
    copyJson: "Copiar JSON",
    copiedJson: "JSON copiado",
    copyFailed: "No se pudo copiar. Inténtalo de nuevo.",
    disclaimerTitle: "Borrador de notas: pendiente de revisión y aprobación",
    disclaimerBody:
      "La memoria y la propuesta de aplicación del resultado son borradores. Requieren la revisión del asesor contable y la aprobación del órgano competente antes de su presentación oficial.",
    sectionEntity: "1. Identificación de la entidad y marco normativo",
    sectionPolicies:
      "2. Políticas contables significativas y empresa en marcha",
    sectionBalances: "3. Saldos clave del estado de situación financiera",
    sectionFixedAssets: "4. Activos fijos y depreciación acumulada",
    sectionEquity: "5. Resumen de evolución del patrimonio",
    sectionDisposition: "6. Propuesta de aplicación de resultados (Cuenta 431)",
    sectionContingencies: "7. Hechos posteriores y pasivos contingentes",
    sectionMarkdownPreview: "Vista previa del borrador Markdown",
    companyName: "Razón social",
    countryProfile: "Perfil de país",
    framework: "Marco contable",
    currency: "Moneda",
    fiscalWindow: "Período fiscal",
    taxRegime: "Régimen fiscal activo",
    taxId: "ID fiscal",
    registrationNumber: "Número de registro",
    vatNumber: "NIF / IVA",
    address: "Domicilio social",
    notRecorded: "No registrado",
    periodsSummary: "Períodos contables",
    periodsValue:
      "{{closed}} cerrados / {{locked}} bloqueados / {{open}} abiertos (total {{total}})",
    draftEntries: "Asientos borrador sin contabilizar",
    governanceWarning:
      "Revisa antes de finalizar: {{openPeriods}} período(s) abierto(s), {{drafts}} borrador(es) sin contabilizar.",
    cashAndBank: "Efectivo y bancos",
    accountsReceivable: "Cuentas por cobrar",
    inventory: "Inventarios",
    fixedAssetsNet: "Activos fijos (neto)",
    accountsPayable: "Cuentas por pagar",
    totalDebt: "Deuda corto y largo plazo",
    totalAssets: "Activos totales",
    totalLiabilities: "Pasivos totales",
    totalEquity: "Patrimonio total",
    totalRevenue: "Ingresos totales",
    totalExpenses: "Gastos totales",
    netIncome: "Resultado neto",
    assetRegisterCount: "Activos registrados",
    assetRegisterActive: "Activos / en uso",
    assetRegisterRetired: "Retirados",
    registerGross: "Costo bruto (registro)",
    registerAccumDepr: "Depreciación acum. (registro)",
    registerNetBook: "Valor neto (registro)",
    glGross: "Activos fijos bruto (Mayor)",
    glAccumDepr: "Depreciación acum. (Mayor)",
    glNetBook: "Activos fijos neto (Mayor)",
    openingEquity: "Patrimonio inicial",
    capitalMovements: "Movimientos de capital",
    dividendsDistributions: "Dividendos y distribuciones",
    reserveMovements: "Reservas y ajustes",
    closingEquity: "Patrimonio final",
    reconciled: "Conciliado",
    discrepancy: "Diferencia",
    resolutionDate: "Fecha de resolución",
    competentBody: "Órgano competente",
    netResult: "Resultado neto a asignar",
    toLegalReserve: "A reserva legal",
    toRetainedEarnings: "A resultados acumulados",
    toDividends: "A dividendos",
    toLossCoverage: "A compensación de pérdidas",
    dispositionNotes: "Notas de la resolución",
    allocatedTotal: "Total asignado",
    allocationDifference: "Diferencia sin asignar",
    allocationBalanced: "Asignación cuadrada",
    allocationUnbalanced: "La asignación no iguala el resultado neto",
    noDispositionYet:
      "Aún no se ha registrado una propuesta de aplicación de resultados para este ejercicio.",
    noPolicyRecorded: "Aún no se han registrado políticas contables.",
    noGoingConcernRecorded:
      "Aún no se ha registrado evaluación de negocio en marcha.",
    noSubsequentEvents: "No se han revelado hechos posteriores.",
    noContingentLiabilities: "No se han revelado pasivos contingentes.",
    includeDisposition: "Incluir propuesta de distribución de resultados",
    saveDraft: "Guardar borrador",
    savedBanner:
      "Borrador guardado (revisión {{revision}}). No se contabilizó ningún asiento.",
    revisionLabel: "Revisión #{{revision}}",
    unsavedDraft: "Borrador automático sin guardar",
  },
  tags: {
    ledger: "Libro mayor",
    statements: "Estados financieros",
    notes: "Notas y distribución",
  },
  errors: {
    unauthorized: {
      title: "No autorizado",
      description: "Autenticación requerida para acceder a las notas.",
    },
    validation: {
      title: "Parámetros inválidos",
      description:
        "Revisa la empresa, el ejercicio fiscal y los importes asignados.",
    },
    dispositionUnbalanced:
      "La suma de la distribución debe coincidir exactamente con el resultado neto.",
    staleRevision:
      "Otra persona actualizó la memoria. Vuelve a cargarla antes de guardar.",
    forbidden: {
      title: "Acceso denegado",
      description: "Permisos insuficientes para estas notas.",
    },
    server: {
      title: "Error al procesar notas",
      description: "Ocurrió un error inesperado.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error desconocido.",
    },
    conflict: {
      title: "Conflicto",
      description: "Monedas mixtas en el mayor o revisión desactualizada.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo contactar con el servidor.",
    },
    notFound: {
      title: "Empresa no encontrada",
      description: "No se encontró la empresa solicitada.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Hay cambios sin guardar.",
    },
  },
  success: {
    loadedTitle: "Notas ensambladas",
    loadedDescription: "Borrador ensamblado desde libro mayor y activos fijos.",
    savedTitle: "Notas guardadas",
    savedDescription: "Borrador de notas y aplicación de resultados guardado.",
  },
};
