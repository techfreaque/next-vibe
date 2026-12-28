import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  back: "Volver",
  save: "Guardar",
  fields: {
    company: "Empresa",
    year: "Año natural",
    month: "Mes",
    monthHelp: "Deja el campo vacío para ver el año completo.",
    page: "Página",
    id: "ID del registro",
    cashDate: "Fecha de cobro o pago",
    classification: "Clasificación",
    amount: "Importe",
    amountHelp:
      "Introduce un importe positivo con un máximo de cuatro decimales. Usa un punto decimal.",
    currency: "Código de moneda",
    reference: "Referencia del justificante",
    referenceHelp:
      "Indica la referencia de un recibo, movimiento bancario o documento. Usa una distinta para cada pago o partida.",
    from: "Desde",
    until: "Antes de",
    method: "Método de registro",
    wholeYear: "Todo el año",
  },
  methods: {
    actual: "Gastos reales",
    flatRate: "Deducción a tanto alzado",
  },
  classes: {
    taxableIncome: "Ingreso sujeto a impuesto",
    otherIncome: "Otros ingresos",
    deductible: "Gasto deducible",
    nonDeductible: "Gasto no deducible",
    paidContribution: "Cotizaciones pagadas deducibles",
  },
  list: {
    title: "Registros fiscales",
    description:
      "Registra los cobros y pagos. Consulta los totales por mes o por año natural.",
    ledger:
      "El método se aplica a los apuntes manuales. Las facturas, el banco y la caja siguen usando el libro contable habitual.",
    total: "Registros encontrados",
    legalSources: "Texto legal oficial",
    sourceLink: "Ley eslovaca del impuesto sobre la renta, versión {{version}}",
    transactions: "Cobros y pagos",
    recordCount: "Registros encontrados: {{count}}",
    chooseCompany: "Selecciona la empresa cuyos registros quieres consultar.",
    empty: "Todavía no hay registros en este periodo",
    emptyHint:
      "Añade cada cobro y pago con su fecha y la referencia del justificante.",
    noMethod: "Elige el método de registro para este año.",
    summary: "Totales por moneda",
    income: "Total de ingresos cobrados",
    taxableIncome: "Ingresos sujetos a impuesto cobrados",
    flatRateConditional:
      "El perfil de Eslovaquia contempla la deducción a tanto alzado de 2026 para las personas físicas que cumplan los requisitos.",
    flatRateUnverified:
      "No se han verificado las reglas de deducción a tanto alzado para el país de esta empresa y el año elegido. Puedes registrar los gastos reales manualmente.",
    estimate: "Estimación anual a tanto alzado",
    estimateScope:
      "La estimación se basa en los pagos introducidos y en tu confirmación. Usa los registros completos para preparar la declaración.",
    estimateBlocked:
      "No se puede calcular la estimación. Revisa el perfil del país y comprueba si hay cobros o cotizaciones que exijan una conversión verificada a euros.",
    annualOnly: "Borra el mes para ver la estimación anual a tanto alzado.",
    allowance: "Importe a tanto alzado",
    deduction: "Deducción total estimada",
  },
  method: {
    title: "Elegir método de registro",
    description:
      "Elige el método una vez por cada año natural. Registra aquí los cobros y pagos.",
    confirmEligibility:
      "Confirmo que cumplo los requisitos de todo el año elegido",
    eligibilityDetails:
      "Confirma que eres una persona física con ingresos del § 6, apartado 1 o 2, en un ejercicio fiscal ordinario que coincide con el año natural, que como máximo has sido sujeto pasivo del IVA durante parte del año y que aplicarás la deducción a tanto alzado a esos ingresos.",
    eligibilityReference: "Justificante de los requisitos",
    saved: "Método de registro guardado",
  },
  entry: {
    title: "Añadir cobro o pago",
    description:
      "Usa el día del cobro o pago e indica la referencia del justificante.",
    eligibleIncomeHelp:
      "Incluye solo ingresos sujetos a impuesto del § 6, apartado 1 o 2.",
    contributionHelp:
      "Usa esta categoría para las cotizaciones obligatorias de seguridad social o de salud que hayas pagado y documentado, relacionadas con ingresos que cumplen los requisitos y que no hayas deducido en un período anterior.",
    saved: "Movimiento guardado",
  },
  errors: {
    invalid: "Revisa la fecha, el importe y el justificante.",
    forbidden:
      "Debes ser miembro activo de la empresa y tener permiso para esta acción.",
    methodRequired:
      "Un administrador de la empresa debe elegir el método de registro para el año del pago.",
    methodConflict:
      "Ya existe otra elección u otro justificante para este año.",
    server: "No se han podido procesar los registros fiscales.",
    unsaved: "Guarda o descarta los cambios antes de salir.",
    profile:
      "La deducción a tanto alzado no está disponible para el país de esta empresa y el año elegido.",
    eligibility:
      "Confirma los requisitos de la deducción e indica un justificante.",
    classification:
      "Esta clasificación no está disponible para el método elegido.",
    centPrecision:
      "Usa como máximo dos decimales para los ingresos y cotizaciones elegibles en EUR.",
  },
};
