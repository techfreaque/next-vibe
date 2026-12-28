import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilidad",
    reports: "Informes",
    costs: "Costes",
  },
  enums: {
    costBehavior: {
      variable: "Coste variable",
      fixed: "Coste fijo",
      excluded: "Excluido",
    },
    costClass: {
      direct: "Coste directo",
      indirect: "Coste indirecto",
    },
    choice: {
      automatic: "Automático (según el tipo de cuenta)",
    },
    role: {
      revenue: "Ingresos",
    },
    status: {
      reached: "Punto de equilibrio alcanzado",
      notReached: "Por debajo del punto de equilibrio",
      noContribution: "Los costes variables se comen todos los ingresos",
      noRevenue: "Sin ingresos en este periodo",
    },
  },
  report: {
    title: "Punto de equilibrio y margen de contribución",
    titleShort: "Punto de equilibrio",
    description:
      "Cuántos ingresos cubren tus costes fijos, cuánto aporta cada venta y cuánto te separa de esa línea, por arriba o por abajo.",
    submit: "Calcular",
    success: "Punto de equilibrio calculado",
    suggestedNote:
      "{{count}} cuentas usan la clasificación automática. Revísalas para que las cifras reflejen cómo se comportan de verdad tus costes.",
    noMovements: "No hay asientos de ingresos ni de gastos en este periodo.",
    accountsTitle: "Cuentas del periodo",
    automatic: "automático",
  },
  classify: {
    title: "Clasificar una cuenta de gasto",
    titleShort: "Clasificar coste",
    description:
      "Marca si una cuenta es coste variable, fijo o queda fuera del punto de equilibrio, y si es coste directo o indirecto.",
    submit: "Guardar clasificación",
    success: "Clasificación guardada",
    revenueRule:
      "Las cuentas de ingresos solo se cuentan o se excluyen y no tienen tipo de coste.",
  },
  fields: {
    currencyPlaceholder: "Moneda de la empresa",
    moreOptions: "Más opciones",
    companyId: "Empresa",
    from: "Desde",
    to: "Hasta",
    currency: "Moneda",
    currencyHelp: "Déjalo vacío para la moneda de la empresa.",
    dimensionId: "Centro de coste o proyecto",
    dimensionHelp:
      "Solo los asientos asignados a esta dimensión, ponderados por su parte.",
    unitsSold: "Unidades vendidas",
    unitsSoldHelp:
      "Opcional. Añade ingreso, coste variable y margen por unidad y el punto de equilibrio en unidades.",
    accountId: "Cuenta",
    costBehavior: "Comportamiento del coste",
    costBehaviorHelp:
      "Los costes variables crecen con las ventas (mercancía, envíos, comisiones de pago). Los fijos se mantienen (alquiler, sueldos, software). Excluido: fuera de la actividad, como el impuesto sobre beneficios.",
    costClass: "Tipo de coste",
    costClassHelp:
      "Los costes directos pertenecen a un producto o encargo. Los indirectos mantienen la empresa en marcha.",
    reportCompanyName: "Empresa",
    reportCurrency: "Moneda",
    fromResponse: "Desde",
    toResponse: "Hasta",
    revenue: "Ingresos",
    variableCosts: "Costes variables",
    contributionMargin: "Margen de contribución",
    contributionMarginPercent: "Ratio de margen de contribución",
    fixedCosts: "Costes fijos",
    operatingResult: "Resultado de explotación",
    breakEvenRevenue: "Ingresos en el punto de equilibrio",
    marginOfSafety: "Margen de seguridad",
    marginOfSafetyPercent: "Margen de seguridad en % de ingresos",
    status: "Estado",
    directCosts: "Costes directos",
    indirectCosts: "Costes indirectos",
    excludedNet: "Excluido (neto)",
    unclassifiedAccounts: "Cuentas en automático",
    perUnit: "Por unidad",
    revenuePerUnit: "Ingreso por unidad",
    variableCostPerUnit: "Coste variable por unidad",
    contributionPerUnit: "Margen por unidad",
    breakEvenUnits: "Punto de equilibrio en unidades",
    accounts: "Cuentas",
    code: "Código",
    name: "Cuenta",
    role: "Tratada como",
    amount: "Importe",
    account: "Cuenta",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan valores o no son válidos.",
    },
    network: {
      title: "Problema de conexión",
      description: "La solicitud no llegó al servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicio de sesión necesario",
      description: "Inicia sesión para usar la contabilidad.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Tu rol en esta empresa no lo permite.",
    },
    notFound: {
      title: "No encontrado",
      description: "La empresa, la cuenta o la dimensión no existen aquí.",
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
      description: "Guarda o descarta primero tus cambios.",
    },
    conflict: {
      title: "Monedas mezcladas",
      description:
        "Asientos en varias monedas sin valor en la moneda de la empresa. Elige una moneda.",
    },
    invalidRange: "La fecha final es anterior a la inicial.",
    selectCompany: "Elige una empresa.",
  },
};
