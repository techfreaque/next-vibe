import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  yes: "Sí",
  no: "No",
  tags: {
    accounting: "Contabilidad",
    nonprofit: "Sin ánimo de lucro",
    statements: "Cuentas anuales",
  },
  enums: {
    sphere: {
      main: "Actividad principal",
      business: "Actividad empresarial",
      ideal: "Ámbito no lucrativo (ideal)",
      assetManagement: "Gestión patrimonial",
      purposeOperation: "Actividad ligada a los fines estatutarios",
      commercial: "Actividad mercantil",
      statutoryUnpaid: "Actividad estatutaria, gratuita",
      statutoryPaid: "Actividad estatutaria, retribuida",
      mission: "Actividad propia",
      trading: "Actividad comercial",
    },
    control: {
      notMarked:
        "La empresa aún no está marcada como entidad sin ánimo de lucro. Márcala en los ajustes de entidad sin ánimo de lucro.",
      sphereWithoutDimension:
        "{{sphere}} no tiene dimensión. Todos sus asientos van ahora a la actividad principal.",
      taxableProfit:
        "{{sphere}} arroja un beneficio de {{amount}}. Esta parte suele tributar en el impuesto sobre beneficios.",
      thresholdExceeded:
        "Los ingresos de {{sphere}} superan el límite anual de {{amount}}. Revisa las consecuencias fiscales con tu asesor.",
      notBalanced:
        "El activo no es igual al pasivo más los fondos propios (diferencia {{amount}}). Revisa la contabilidad antes de usar estas cuentas.",
      noCountryProfile:
        "Aún no hay reglas para el país de la empresa. Las cuentas usan un reparto general entre actividad propia y actividad comercial.",
    },
  },
  statements: {
    title: "Cuentas de entidad sin ánimo de lucro",
    titleShort: "Cuentas sin ánimo de lucro",
    description:
      "Ingresos y gastos separados por ámbito de actividad, y activo y pasivo al cierre del periodo, preparados desde tu contabilidad para una asociación, fundación u otra entidad sin ánimo de lucro.",
    submit: "Preparar cuentas",
    success: "Cuentas preparadas",
    draftNote:
      "Borrador de tu contabilidad para que lo revise un asesor. No auditado ni listo para presentar.",
    genericProfile: "Sin reglas del país registradas",
    bySphereTitle: "Resultado por ámbito de actividad",
    incomeTitle: "Ingresos y gastos",
    noMovements: "No hay asientos de ingresos ni de gastos en este periodo.",
    assetsTitle: "Activo y pasivo",
  },
  settings: {
    title: "Ajustes de entidad sin ánimo de lucro",
    titleShort: "Ajustes sin ánimo de lucro",
    description:
      "Marca la empresa como entidad sin ánimo de lucro y elige qué centro de coste o proyecto identifica cada ámbito de actividad.",
    submit: "Guardar",
    success: "Ajustes guardados",
    untagged: "Todos los asientos sin dimensión de ámbito",
    howItWorks:
      "Asigna a cada asiento la dimensión de su ámbito. Los asientos sin asignar cuentan como actividad principal. Para quitar una asignación, elige el ámbito y deja la dimensión vacía.",
  },
  fields: {
    currencyPlaceholder: "Moneda de la empresa",
    companyId: "Empresa",
    from: "Desde",
    fromHelp: "Vacío: 1 de enero de este año.",
    to: "Hasta",
    currency: "Moneda",
    currencyHelp: "Déjalo vacío para usar la moneda de la empresa.",
    reportCompanyName: "Empresa",
    reportCurrency: "Moneda",
    country: "Reglas del país",
    draft: "Borrador",
    legalBasis: "Base legal",
    isNonprofit: "Entidad sin ánimo de lucro",
    isNonprofitHelp:
      "Asociación, fundación, ONG u otra entidad que no reparte beneficios.",
    sphereDimensions: "Ámbitos y sus dimensiones",
    spheres: "Ámbitos",
    incomeAccounts: "Ingresos y gastos",
    totalRevenue: "Ingresos",
    totalExpenses: "Gastos",
    totalResult: "Resultado",
    assets: "Activo",
    liabilities: "Pasivo",
    totalAssets: "Total activo",
    totalLiabilities: "Total pasivo",
    netAssets: "Fondos propios",
    isBalanced: "Cuadra",
    controls: "Comprobaciones",
    sphere: "Ámbito de actividad",
    sphereHelp: "Solo valen los ámbitos del país de la empresa.",
    dimensionId: "Centro de coste o proyecto",
    dimensionHelp:
      "Elige por nombre. Deja el campo vacío para quitar la asignación.",
    taxable: "Suele tributar",
    code: "Código",
    name: "Cuenta",
    total: "Total",
    income: "ingresos",
    kind: "Lado",
    amount: "Importe",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan valores o alguno no es válido.",
    },
    network: {
      title: "Problema de conexión",
      description: "La solicitud no llegó al servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para usar las herramientas contables.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Tu rol en esta empresa no lo permite.",
    },
    notFound: {
      title: "No encontrado",
      description: "La empresa o la dimensión no existe aquí.",
    },
    server: {
      title: "Error del servidor",
      description: "El cálculo falló. Inténtalo más tarde.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo salió mal. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Primero guarda o descarta tus cambios.",
    },
    conflict: {
      title: "Monedas mezcladas",
      description:
        "Hay asientos en varias monedas sin importe en la moneda de la empresa. Elige una moneda.",
    },
    invalidRange: "La fecha de fin es anterior a la de inicio.",
    sphereNotInProfile:
      "Este ámbito no existe en las reglas del país de la empresa.",
  },
};
