import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    periodKind: {
      year: "Años",
      quarter: "Trimestres",
      month: "Meses",
    },
    direction: {
      improving: "Mejora",
      worsening: "Empeora",
      stable: "Estable",
      unknown: "Poco historial",
    },
  },
  tags: {
    ratios: "ratios financieros",
    reports: "informes",
  },
  ratios: {
    currentRatio: "Ratio de liquidez",
    quickRatio: "Prueba ácida",
    cashRatio: "Ratio de tesorería",
    grossMargin: "Margen bruto",
    operatingMargin: "Margen operativo",
    netMargin: "Margen neto",
    roa: "Rentabilidad económica (ROA)",
    roe: "Rentabilidad financiera (ROE)",
    debtRatio: "Ratio de endeudamiento",
    equityRatio: "Ratio de autonomía financiera",
    debtToEquity: "Deuda sobre patrimonio",
    interestCoverage: "Cobertura de intereses",
    assetTurnover: "Rotación de activos",
    dso: "Días de cobro (DSO)",
    dpo: "Días de pago a proveedores (DPO)",
    dio: "Días de inventario (DIO)",
  },
  amounts: {
    revenue: "Ingresos",
    netProfit: "Beneficio neto",
    totalAssets: "Activo total",
    totalEquity: "Patrimonio neto",
    cash: "Caja y bancos",
  },
  history: {
    title: "Evolución de ratios",
    titleShort: "Evolución de ratios",
    description:
      "Tus ratios financieros clave por año, trimestre o mes, uno al lado del otro: variación frente al periodo anterior, media y tendencia. Los periodos guardados muestran lo que se informó en su momento.",
    success: "Evolución de ratios cargada",
    show: "Comparar",
    saveSnapshot: "Guardar periodos cerrados",
    toDate: "(hasta hoy)",
    savedValue: "guardado: {{value}}",
    empty: "Sin asientos en estos periodos",
    emptyMessage: "Elige más periodos o un tipo de periodo más largo.",
    formulaTitle: "Fórmulas, versión {{version}}",
    disclaimer:
      "Los ratios salen directamente de la contabilidad registrada, con las mismas fórmulas que el análisis financiero. Son cifras de gestión, no estados auditados.",
    errors: {
      mixedCurrencies:
        "La contabilidad mezcla monedas sin importes en la moneda de la empresa, así que los ratios no se pueden comparar.",
    },
  },
  snapshot: {
    title: "Guardar ratios",
    titleShort: "Guardar",
    description:
      "Congela los ratios de cada periodo cerrado junto con la versión de fórmulas usada. Los asientos posteriores en esos periodos aparecerán como diferencia.",
    success: "Ratios guardados",
    submit: "Guardar",
    result: "Guardados: {{saved}}. Ya guardados antes: {{kept}}.",
    errors: {
      nothingComplete:
        "Aún no hay ningún periodo cerrado con asientos que guardar.",
    },
  },
  fields: {
    companyId: "Empresa",
    periodKind: "Comparar por",
    periods: "Periodos",
    periodsHint: "Cuántos periodos mostrar, incluido el actual (de 2 a 12).",
    currency: "Moneda",
    formulaVersion: "Versión de fórmulas",
    columns: "Periodos",
    ratios: "Ratios",
    amounts: "Cifras base",
    ratio: "Ratio",
    amount: "Cifra",
    change: "Variación frente al periodo anterior",
    average: "Media",
    trend: "Tendencia",
    overwrite: "Sustituir valores guardados",
    overwriteHint: "Guarda las cifras actuales encima de las guardadas antes.",
    saved: "Guardados",
    kept: "Conservados",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o hay valores no válidos.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para continuar.",
    },
    forbidden: {
      title: "Sin acceso",
      description:
        "Para guardar ratios necesitas permisos de contable, administrador o propietario en esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "Esta empresa no existe.",
    },
    server: {
      title: "Algo ha fallado",
      description: "No se pudieron calcular los ratios. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ha ocurrido algo inesperado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios que aún no se han guardado.",
    },
    conflict: {
      title: "Ahora no es posible",
      description: "Los datos han cambiado. Recarga e inténtalo de nuevo.",
    },
  },
};
