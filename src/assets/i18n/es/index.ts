import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    acquisitionCostByCurrency: "Precio de compra de los activos sin IVA",
  },
  list: {
    empty: "Aún no hay activos",
    emptyHint: "Registra una compra para generar el plan de amortización.",
    title: "Registro de activos fijos",
    description:
      "Consulta los activos de la empresa y sus planes de amortización contable.",
  },
  detail: {
    title: "Ficha del activo",
    description:
      "Consulta los datos del activo, su valor contable previsto y el estado de la verificación fiscal.",
  },
  create: {
    title: "Añadir un activo fijo",
    description:
      "Registra los bienes que tu empresa compra para usarlos durante años. Indica el precio, la ubicación y la persona responsable. Podrás añadir la amortización más adelante.",
    submit: "Añadir activo",
    book: "Contabilizar la compra",
  },
  edit: {
    title: "Editar activo",
    description:
      "Corrige los datos de adquisición antes de la puesta en servicio. Durante el uso puedes cambiar el nombre, la ubicación y la persona responsable.",
    submit: "Guardar",
  },
  commission: {
    title: "Poner en servicio",
    description:
      "Fija el inicio de la amortización contable, la vida útil y el valor residual. La puesta en servicio bloquea estos datos.",
  },
  retire: {
    title: "Dar de baja el activo",
    description:
      "Indica la fecha y el motivo de la baja. La amortización contable se calcula hasta el día anterior.",
  },
  fields: {
    companyId: "Empresa",
    id: "ID del activo",
    inventoryNumber: "Número de inventario",
    name: "Nombre del activo",
    acquisitionCost: "Precio de compra sin IVA",
    currency: "Moneda",
    acquiredOn: "Comprado el",
    location: "Ubicación",
    responsiblePerson: "Persona responsable",
    status: "Estado",
    commissionedOn: "Fecha de puesta en servicio",
    depreciationStartOn: "Inicio de la amortización contable",
    usefulLifeMonths: "Vida útil en meses",
    residualValue: "Valor residual",
    retiredOn: "Fecha de baja",
    retirementReason: "Motivo de la baja",
    revision: "Versión de la ficha",
    search: "Buscar por nombre o número de inventario",
    page: "Página",
    pageSize: "Activos por página",
    total: "Activos encontrados",
    depreciableBase: "Base amortizable",
    terminalNetBookValue: "Valor contable al final del plan",
    periodStart: "Primer día de devengo",
    periodEnd: "Último día de devengo",
    fiscalYearStartOn: "Inicio del ejercicio",
    depreciation: "Amortización",
    accumulatedDepreciation: "Amortización acumulada",
    netBookValue: "Valor contable neto",
    countryProfile: "Perfil del país",
    taxVerification: "Verificación de la amortización fiscal",
  },
  status: {
    acquired: "Adquirido",
    commissioned: "En servicio",
    retired: "Dado de baja",
  },
  tax: {
    needsVerification: "El tratamiento fiscal eslovaco requiere verificación",
    unavailable: "No hay un plan fiscal verificado para este perfil de país",
  },
  book: {
    title: "Plan de amortización contable",
    policy:
      "Amortización lineal por día natural desde la fecha elegida. Los importes mensuales se calculan con redondeo acumulado a cuatro decimales.",
    awaiting: "El plan se muestra cuando el activo entra en servicio.",
  },
  format: {
    date: "Usa AAAA-MM-DD.",
    amount: "Usa un punto y hasta cuatro decimales.",
    currency: "Escribe un código de tres letras, como EUR.",
  },
  feedback: {
    done: "Guardado",
    loaded: "Datos cargados",
    empty: "No hay activos que coincidan.",
    pickCompany: "Elige una empresa para ver sus activos.",
    missing: "No se encontró el activo en esta empresa.",
    duplicate: "Esta empresa ya utiliza ese número de inventario.",
    stale: "El activo ha cambiado. Vuelve a abrir la ficha antes de guardar.",
    state: "El estado actual del activo impide esta acción.",
    frozen:
      "El coste, la moneda y la fecha de adquisición quedan bloqueados tras la puesta en servicio.",
    commissionDate:
      "La puesta en servicio debe coincidir con la adquisición o ser posterior. La amortización contable empieza el día de la puesta en servicio o después.",
    residual: "El valor residual no puede superar el coste de adquisición.",
    lowValueExpensed:
      "Este activo se llevó a gasto como activo de bajo valor. Sigue inventariado, pero no puede ponerse en servicio para amortizarlo.",
    retireDate:
      "La baja debe coincidir con la puesta en servicio o ser posterior.",
    fiscal:
      "Configura primero un mes de inicio del ejercicio válido para la empresa.",
    validation: "Revisa los datos del activo.",
    signIn: "Inicia sesión para acceder al registro.",
    forbidden: "Tu rol en la empresa no permite esta acción.",
    error: "El registro no pudo completar la solicitud.",
    network: "Comprueba la conexión e inténtalo de nuevo.",
    unsaved: "Tienes cambios sin guardar.",
  },
  workflow: {
    bookDepreciation: "Registrar la pérdida de valor en la contabilidad",
    options: "Más datos",
    view: "Ver el bien",
    amountError:
      "Introduce un precio mayor que cero con hasta cuatro decimales.",
    purchaseSaved: "{{name}} guardado por {{amount}}",
    purchaseNext:
      "Indica cuánto tiempo lo usarás para ver su valor futuro. Aún queda registrar la compra en la contabilidad.",
    plan: "Prever su valor",
    durationHelp:
      "¿Cuánto tiempo lo usarás? Indica los meses. Por ejemplo, 36 para tres años.",
    showValue: "Guardar y ver el valor",
    planSaved: "Previsión de valor guardada",
    planNext: "El bien ya está en uso. Ábrelo para ver toda la evolución.",
    yearEnd: "Valor contable estimado a {{date}}",
    yearEndHelp:
      "Es el valor en tu contabilidad tras la reducción prevista por el uso. El precio de venta puede ser distinto.",
    recordSale: "Anotar una venta",
    sold: "Vendido",
    endSaved: "Fin de uso registrado",
    endNext: "Puedes registrar la operación en la contabilidad por separado.",
    bookSale: "Contabilizar la venta",
    purchaseDetails: "Datos de la compra",
    monthByMonth: "Valor mes a mes",
    useFrom: "En uso desde el {{date}}",
  },
  navigation: {
    previous: "Página anterior",
    next: "Página siguiente",
  },
};
