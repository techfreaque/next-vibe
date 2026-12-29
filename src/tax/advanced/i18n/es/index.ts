import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "impuestos",
    vat: "IVA",
    advances: "pagos a cuenta",
  },
  kind: {
    MOVABLE: "Bien mueble (máquina, vehículo, equipo)",
    IMMOVABLE: "Edificio o terreno",
  },
  frequency: {
    NONE: "Sin pagos a cuenta",
    QUARTERLY: "Trimestral",
    MONTHLY: "Mensual",
  },
  fields: {
    companyId: "Empresa",
    taxYear: "Ejercicio",
    baseYear: "Año de referencia",
    baseYearHelp:
      "Año de la última cuota liquidada en la que se basan los pagos a cuenta. Normalmente el año anterior.",
    baseTax: "Cuota del año de referencia",
    baseTaxHelp:
      "Impuesto sobre la renta liquidado para el año de referencia, antes de restar los pagos a cuenta.",
    taxableSupplies: "Operaciones sujetas",
    exemptSupplies: "Operaciones exentas sin derecho a deducción",
    provisionalPercent: "Prorrata aplicada durante el año (%)",
    provisionalPercentHelp:
      "El porcentaje deducible que aplicaste en tus autoliquidaciones de este año. Suele ser la prorrata definitiva del año anterior.",
    mixedInputVat: "IVA soportado en gastos de uso mixto",
    kind: "Tipo de bien",
    acquisitionYear: "Año de primera utilización",
    initialInputVat: "IVA soportado en la compra",
    initialDeductionPercent: "Porcentaje deducido en la compra (%)",
    adjustmentYear: "Año a revisar",
    currentDeductionPercent: "Porcentaje deducible ese año (%)",
    profileId: "Reglas del país",
    legalBasis: "Base legal",
    currency: "Moneda",
    frequency: "Periodicidad",
    upliftPercent: "Incremento (%)",
    annualAdvance: "Pagos a cuenta del año",
    instalments: "Calendario de pagos",
    number: "N.º",
    dueDate: "Vence",
    amount: "Importe",
    rawPercent: "Porcentaje exacto (%)",
    finalPercent: "Prorrata definitiva (%)",
    provisionalDeduction: "Deducido durante el año",
    finalDeduction: "Deducible del año",
    adjustment: "Regularización",
    periodYears: "Periodo de regularización (años)",
    yearNumber: "Año del periodo",
    annualShare: "IVA por año",
    changePoints: "Cambio (puntos porcentuales)",
    calculatedAdjustment: "Regularización calculada",
    belowMateriality: "Bajo el umbral de importes pequeños",
    remainingYears: "Años que quedan por revisar",
    year: "Año",
  },
  advances: {
    title: "Calendario de pagos a cuenta",
    titleShort: "Pagos a cuenta",
    description:
      "Consulta cuánto debes pagar a cuenta, con qué frecuencia y en qué fechas, según el impuesto del año anterior.",
    success: "Calendario calculado",
    calculate: "Calcular calendario",
    noAdvances: "Sin pagos a cuenta: la cuota queda por debajo del umbral.",
  },
  coefficient: {
    title: "Prorrata de deducción del IVA",
    titleShort: "Prorrata de IVA",
    description:
      "Reparte el IVA de gastos usados para operaciones sujetas y exentas y muestra la regularización de fin de año.",
    success: "Prorrata calculada",
    calculate: "Calcular prorrata",
    deductMore:
      "Deduce {{amount}} más de IVA en la última autoliquidación del año.",
    payBack: "Ingresa {{amount}} de IVA en la última autoliquidación del año.",
    noChange: "No hace falta regularizar a fin de año.",
  },
  capitalGoods: {
    asset: "Activo fijo",
    assetHelp: "Se toma del registro el año de puesta en servicio del activo.",
    openAsset: "Abrir activo fijo",
    removeAsset: "Borrar selección",
    title: "Regularización del IVA de bienes de inversión",
    titleShort: "IVA de bienes de inversión",
    description:
      "Comprueba si el IVA deducido de una máquina, vehículo o edificio debe regularizarse porque cambió su uso sujeto.",
    success: "Regularización calculada",
    calculate: "Calcular regularización",
    outsidePeriod:
      "{{year}} queda fuera del periodo de regularización. Nada que regularizar ese año.",
    belowMateriality:
      "La regularización de {{amount}} queda bajo el umbral de importes pequeños y no se contabiliza.",
    deductMore: "Deduce {{amount}} más de IVA en {{year}}.",
    payBack: "Ingresa {{amount}} de IVA en {{year}}.",
    noChange: "Uso sin cambios. Nada que regularizar en {{year}}.",
  },
  draft: {
    title: "Borrador para tu asesor fiscal",
    notice:
      "Estas cifras se basan en reglas provisionales para tu país. Pide a tu asesor fiscal que las revise antes de presentar la declaración o pagar.",
  },
  errors: {
    assetNotFound: "El activo fijo no figura en el registro de esta empresa.",
    assetFirstUseRequired:
      "Registra la fecha de puesta en servicio para usar el activo en este cálculo.",
    firstUseYearRequired:
      "Indica el año del primer uso o selecciona un activo fijo.",
    validation: {
      title: "Datos no válidos",
      description: "Revisa los campos y vuelve a intentarlo.",
    },
    unauthorized: {
      title: "Sesión no iniciada",
      description: "Inicia sesión para usar los cálculos fiscales.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tienes acceso a los cálculos fiscales de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró la empresa.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Los datos cambiaron mientras tanto. Vuelve a cargarlos e inténtalo de nuevo.",
    },
    network: {
      title: "Error de red",
      description: "No se puede conectar con el servidor. Inténtalo de nuevo.",
    },
    server: {
      title: "Error del servidor",
      description: "El cálculo falló de forma inesperada.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Se produjo un error inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta los cambios antes de salir.",
    },
    notConfigured:
      "Estos cálculos fiscales aún no están configurados para el país de esta empresa.",
    notConfiguredCurrency:
      "Estos cálculos fiscales solo sirven para empresas que llevan la contabilidad en {{currency}}.",
    noSupplies:
      "Indica operaciones sujetas o exentas por un importe superior a cero.",
    baseYearAfterTaxYear:
      "El año de referencia debe ser anterior al ejercicio.",
  },
};
