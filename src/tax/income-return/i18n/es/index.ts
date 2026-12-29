import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Declaración del impuesto sobre la renta",
  description:
    "Prepara una hoja de trabajo con la contabilidad o el registro de caja y documenta los datos pendientes.",
  worksheet: "Hoja de trabajo fiscal",
  xmlWithheld: "Esta hoja no tiene un archivo XML para presentar.",
  instructions: "Instrucciones oficiales",
  download: "Descargar hoja",
  copy: "Copiar hoja",
  copied: "Hoja copiada",
  copyError: "No se pudo copiar la hoja",
  trace: "Importes y fuentes",
  remaining: "Comprobaciones antes de presentar",
  template: "Insertar plantilla de justificantes",
  personalHelp:
    "Solo el titular activo de la empresa puede preparar una hoja personal. Usa referencias de documentos sin identificadores personales.",
  prepare: "Preparar hoja",
  fields: {
    company: "Empresa",
    year: "Año fiscal natural",
    taxpayer: "Contribuyente",
    kind: "Tipo de declaración",
    evidence: "Justificantes",
    evidenceHelp:
      "Datos JSON opcionales. Usa una referencia única de documento y partida para cada importe. Una lista vacía con referencia de revisión confirma un cero. Para gastos a tanto alzado, usa flat, el estado de IVA none o partYear y las referencias de elegibilidad y cotizaciones pagadas.",
  },
  kind: {
    original: "Declaración original",
    corrective: "Rectificativa antes del vencimiento",
    supplementary: "Complementaria después del vencimiento",
  },
  taxpayer: {
    corporation: "Persona jurídica",
    self: "Mis ingresos como autónomo",
  },
  errors: {
    forbidden: "No tienes acceso a esta empresa o contribuyente.",
    invalid: "Revisa el ámbito, los años y las referencias duplicadas.",
    evidence: "Revisa el formato, los importes y las referencias obligatorias.",
    server: "No se pudo preparar la hoja fiscal.",
  },
  sources: {
    ledger: "Contabilidad registrada",
    register: "Registro fiscal de caja",
    document: "Referencia del justificante",
    calculation: "Cálculo",
    law: "Norma legal",
  },
  lines: {
    postedRevenue: "Ingresos contabilizados",
    postedExpenses: "Gastos contabilizados",
    postedResult: "Resultado contabilizado",
    profitBeforeTax: "Resultado contable antes de impuestos",
    adjustment: "Ajuste fiscal",
    taxBase: "Base imponible antes de pérdidas",
    currentLoss: "Pérdida fiscal del ejercicio",
    priorLoss: "Pérdida anterior deducible",
    afterLoss: "Base tras compensar pérdidas",
    taxableRevenue: "Ingresos imponibles para determinar el tipo",
    corporateRate: "Tipo del impuesto sobre sociedades",
    computedTax: "Impuesto antes de beneficios y créditos",
    minimumTax: "Impuesto mínimo aplicable",
    taxAdvances: "Pagos a cuenta justificados",
    settlementBeforeOtherCredits:
      "Saldo antes de otros créditos e impuestos especiales",
    cashIncome: "Cobros imponibles en el registro de caja",
    cashExpenses: "Gastos deducibles registrados",
    unclassifiedIncome: "Otros cobros por clasificar",
    flatExpense: "Gastos a tanto alzado",
    paidInsurance: "Cotizaciones obligatorias pagadas",
    businessBase: "Base de la actividad antes de reducciones",
    businessLoss: "Pérdida fiscal de la actividad",
    businessRate: "Tipos para ingresos de actividad económica",
    businessBracketCeiling:
      "Límite de la base imponible de la actividad para el tramo del 19 %",
  },
  blockers: {
    ledgerPeriods:
      "Comprueba que la fecha de cada asiento contable corresponde al periodo y a la empresa asignados.",
    ledgerBalance:
      "Comprueba que el debe y el haber de cada asiento contable cuadran en la moneda funcional.",
    ledgerTaxAccounts:
      "Revisa las cuentas del impuesto y los traspasos de beneficios o pérdidas a los socios.",
    corporatePeriod:
      "Documenta las fechas exactas del período fiscal. El cálculo abarca del 1 de enero al 31 de diciembre.",
    cashVatConflict:
      "Concilia el estado de IVA declarado con los regímenes registrados por la empresa durante todo el año.",
    unsupportedCountry:
      "El perfil del país aporta los datos de origen. Consigue el formulario y los tipos locales.",
    unsupportedYear:
      "Usa el formulario y las reglas del año seleccionado. El cálculo eslovaco cubre 2025.",
    nonCalendar:
      "Pide a un asesor que revise la declaración del ejercicio fiscal no natural.",
    corporateScope:
      "Acredita la condición de sociedad residente eslovaca de régimen ordinario con contabilidad de partida doble.",
    openBooks:
      "Regulariza los asientos pendientes y cierra todos los períodos contables del año.",
    ledgerReview:
      "Incluye la referencia de la revisión final del mayor y confirma las cuentas del impuesto.",
    mixedCurrency:
      "Concilia las divisas y confirma los importes en la moneda funcional.",
    noLedger:
      "Contabiliza y concilia los ingresos y gastos del ejercicio seleccionado.",
    reconciliation:
      "Documenta todos los ajustes y revisa regímenes especiales, beneficios, partidas extranjeras y deducciones.",
    revenueReview:
      "Concilia los ingresos imponibles de la línea 560 por separado de los contables.",
    lossReview:
      "Aporta las declaraciones presentadas y confirma las pérdidas pendientes o un importe cero.",
    lossEligibility:
      "Consulta las pérdidas caducadas, especiales o de un ejercicio parcial con un asesor.",
    minimumTaxReview:
      "Justifica el mínimo normal, reducido a la mitad o exento.",
    advancesReview:
      "Concilia los pagos a cuenta con los justificantes y confirma las devoluciones o el saldo cero.",
    corporateFiling:
      "Pide a un asesor que revise la identidad, todos los apartados y los anexos exigidos en el portal oficial.",
    cashReview:
      "Identifica al contribuyente y concilia todos los ingresos de la actividad y el método de gastos.",
    noCashMethod:
      "Comprueba el método anual y los movimientos de caja de esta empresa.",
    cashMethodMismatch:
      "Concilia el método de registro y el país antes del cálculo.",
    cashInsuranceOverlap:
      "Usa una sola fuente de cotizaciones pagadas, el registro o los justificantes separados.",
    personalEmployment:
      "Reúne certificados de rendimientos del trabajo y retenciones del § 5.",
    personalRentalRoyalties:
      "Revisa alquileres y derechos de autor del § 6, apartados 3 y 4.",
    personalCapital: "Revisa los rendimientos del capital del § 7.",
    personalOther:
      "Revisa los demás ingresos personales sujetos a impuesto del § 8.",
    personalForeignSpecial:
      "Revisa los ingresos del extranjero, los dividendos y las bases especiales.",
    personalAllowances:
      "Revisa reducciones, créditos, deducciones, beneficios y compensaciones de impuestos extranjeros.",
    personalFiling:
      "Completa la identidad, los apartados personales y los anexos exigidos en el portal oficial.",
    previousReturn:
      "Indica la última declaración del mismo contribuyente y año.",
    correctiveFiling:
      "Confirma el plazo y compara la rectificativa con la última declaración presentada.",
    supplementaryFiling:
      "Registra la fecha de detección y concilia los cambios con la última liquidación.",
  },
};
