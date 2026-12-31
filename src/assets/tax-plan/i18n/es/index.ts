import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Activos fijos",
    taxPlan: "Depreciación fiscal",
  },
  method: {
    STRAIGHT_LINE: "Línea recta",
    ACCELERATED: "Acelerada (SK §28)",
  },
  group: {
    GROUP_0: "Grupo 0 (2 años)",
    GROUP_1: "Grupo 1 (4 años)",
    GROUP_2: "Grupo 2 (6 años)",
    GROUP_3: "Grupo 3 (8 años)",
    GROUP_4: "Grupo 4 (12 años)",
    GROUP_5: "Grupo 5 (20 años)",
    GROUP_6: "Grupo 6 (40 años)",
    CUSTOM: "Vida útil personalizada",
  },
  country: {
    SK: "Eslovaquia (Ley 595/2003)",
    DE: "Alemania (EStG / AfA)",
    AT: "Austria (EStG)",
    XX: "Línea recta genérica",
  },
  bookSource: {
    POSTED: "Depreciación contabilizada",
    BOOK_PLAN: "Plan contable",
    NONE: "Sin depreciación contable",
  },
  adjustment: {
    ADD_BACK: "Adición a base imponible",
    DEDUCTION: "Deducción de base imponible",
    NEUTRAL: "Sin diferencia",
  },
  status: {
    DRAFT_NEEDS_ACCOUNTANT_REVIEW: "Borrador - requiere revisión contable",
    ACTIVE: "Activo",
    INTERRUPTED: "Suspendido",
    UNCONFIGURED: "Sin configurar",
  },
  fields: {
    companyId: "Empresa",
    assetId: "Activo fijo",
    fiscalYear: "Ejercicio fiscal",
    countryProfile: "Perfil de país",
    taxGroup: "Grupo fiscal",
    usefulLifeYears: "Vida útil (años)",
    taxMethod: "Método fiscal",
    taxCostBasisCents: "Base fiscal (centavos)",
    taxStartYear: "Año de inicio",
    taxStartMonth: "Mes de inicio (1–12)",
    interruptedYears: "Años suspendidos",
    notes: "Notas",
    verificationStatus: "Estado de verificación",
    disclaimer: "Aviso legal",
    reconciliationSummary: "Resumen de conciliación",
    assets: "Activos",
    schedule: "Plan fiscal",
    taxCostBasis: "Base fiscal",
  },
  placeholders: {
    interruptedYears: "Años separados por comas (ej. 2027, 2028)",
    notes: "Evidencia de clasificación o nota del contador",
  },
  list: {
    title: "Depreciación fiscal y conciliación contable vs. fiscal",
    titleShort: "Depreciación fiscal",
    description:
      "Planes fiscales por país, suspensiones legales y conciliación anual contable vs. fiscal.",
    success: "Planes de depreciación fiscal cargados",
    back: "Volver",
    configureAction: "Configurar perfil fiscal",
    lifecycleAction: "Asientos de ciclo de vida",
    disclaimerTitle: "Se requiere aprobación del contador",
    reconciliationTitle: "Conciliación anual contable vs. fiscal",
    scheduleTitle: "Plan anual de depreciación fiscal",
    selectAssetPrompt:
      "Selecciona un activo para inspeccionar su plan anual de depreciación fiscal.",
    emptyTitle: "No hay activos fijos en esta empresa",
    emptyDescription:
      "Crea primero los activos fijos y luego configura sus perfiles fiscales.",
    noProfileYet: "Aún no se ha configurado un perfil fiscal para este activo.",
    metrics: {
      totalBook: "Depreciación contable",
      totalTax: "Depreciación fiscal",
      netDelta: "Diferencia contable − fiscal",
      configured: "Activos con plan fiscal",
      allAssets: "Activos en total: {{count}}",
    },
    columns: {
      asset: "Activo",
      profile: "Grupo y método",
      bookCharge: "Contable",
      taxCharge: "Fiscal",
      delta: "Delta C − F",
      adjustment: "Impacto fiscal",
      actions: "Acciones",
    },
    scheduleColumns: {
      year: "Año",
      activeYear: "Año activo",
      openingValue: "Valor inicial",
      improvement: "Mejora técnica",
      taxCharge: "Cargo fiscal",
      accumulated: "Acumulado",
      closingValue: "Valor final",
      status: "Estado",
    },
  },
  configure: {
    title: "Configurar perfil fiscal de depreciación",
    titleShort: "Perfil fiscal",
    description:
      "Define grupo fiscal, método, base de costo, inicio y años opcionales de suspensión.",
    success: "Perfil fiscal guardado",
    submitAction: "Guardar perfil fiscal",
    viewListAction: "Ver conciliación",
    previewTitle: "Vista previa determinista del plan",
    savedTitle: "Perfil fiscal guardado",
    interruptedYearsHelp:
      "Años de suspensión separados por comas (no se puede suspender en el año 1).",
  },
  errors: {
    validation: {
      title: "Perfil fiscal no válido",
      description:
        "Verifica perfil de país, grupo, método, inicio y años suspendidos.",
    },
    unauthorized: {
      title: "Inicio de sesión requerido",
      description: "Inicia sesión para gestionar planes fiscales.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "Se requiere el rol de contador para configurar perfiles fiscales.",
    },
    notFound: {
      title: "Activo no encontrado",
      description: "El activo seleccionado no existe en esta empresa.",
    },
    conflict: {
      title: "Conflicto de configuración",
      description: "No se pudo actualizar el perfil fiscal.",
    },
    server: {
      title: "Error en el plan fiscal",
      description: "No se pudo calcular o guardar el plan fiscal.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ocurrió un error inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar en el perfil fiscal.",
    },
    invalidCostBasis: "Introduce un importe mayor que 0.",
    invalidStartYear: "El año de inicio debe estar entre 1900 y 2999.",
    invalidStartMonth: "El mes de inicio debe estar entre 1 y 12.",
    invalidUsefulLife: "La vida útil debe ser un entero entre 1 y 100 años.",
    statutoryLifeMismatch:
      "La vida útil debe coincidir con el grupo fiscal eslovaco.",
    acceleratedNotEligible:
      "La depreciación acelerada solo está permitida para los grupos eslovacos 2 y 3 (Ley 595/2003 §28).",
    interruptionYearOneForbidden:
      "No se puede suspender la depreciación fiscal en el primer año.",
    interruptionBeforeStart:
      "Los años suspendidos no pueden preceder al año de inicio.",
    invalidInterruptedYear:
      "Los años suspendidos deben ser años calendario válidos.",
  },
};
