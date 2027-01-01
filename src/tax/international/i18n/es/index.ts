import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "impuestos",
    vat: "IVA",
    oss: "OSS",
    withholding: "retención en origen",
  },
  enums: {
    scheme: {
      union: "Régimen de la Unión (OSS)",
      nonUnion: "Régimen exterior a la Unión (OSS)",
      import: "Régimen de importación (IOSS)",
    },
    incomeType: {
      dividends: "Dividendos",
      interest: "Intereses",
      royalties: "Cánones y licencias",
      services: "Servicios de no residentes",
      other: "Otras rentas",
    },
    direction: {
      withheld: "Nosotros retuvimos el impuesto",
      suffered: "Nos retuvieron el impuesto",
    },
    basis: {
      statutory: "Tipo legal",
      treaty: "Tipo del convenio",
      exempt: "Exenta",
      manual: "Tipo introducido a mano",
    },
    status: {
      open: "Pendiente",
      remitted: "Ingresada en Hacienda",
      credited: "Deducida en nuestra declaración",
      cancelled: "Anulada",
    },
    exclusion: {
      domestic: "Venta nacional",
      b2b: "Cliente empresa con NIF-IVA",
      outsideScheme: "Fuera de este régimen",
      notTaxed: "Sin IVA",
      noCountry: "Falta el país del cliente",
    },
  },
  fields: {
    companyId: "Empresa",
    scheme: "Régimen",
    period: "Periodo",
    periodHelp:
      "Trimestre, p. ej. 2026-Q3. Régimen de importación: mes, p. ej. 2026-10.",
    country: "Estado miembro",
    rate: "Tipo de IVA",
    standardRate: "Tipo general allí",
    documents: "Documentos",
    net: "Base imponible",
    vat: "IVA",
    rows: "Entregas",
    corrections: "Rectificaciones de periodos anteriores",
    correctedPeriod: "Rectifica",
    excluded: "Excluidos",
    threshold: "Umbral de la UE",
    thresholdExceeded: "Por encima del umbral de 10.000 EUR",
    csv: "Exportar (CSV)",
    legalBasis: "Base legal",
    totalVat: "IVA a ingresar",
    direction: "Tipo",
    counterparty: "Perceptor o pagador",
    payeeName: "A quién pagaste o quién te pagó",
    counterpartyCountry: "País de residencia",
    counterpartyCountryHelp:
      "Dónde tiene la otra parte su residencia fiscal, por ejemplo US o CZ.",
    incomeType: "Tipo de renta",
    paymentDate: "Fecha de pago",
    currency: "Moneda",
    gross: "Importe bruto",
    treatyRatePercent: "Tipo del convenio (%)",
    treatyRateHelp:
      "Solo con un certificado de residencia fiscal válido del perceptor.",
    exempt: "Exenta (directiva UE o resolución)",
    nonCooperative: "Perceptor en una jurisdicción no cooperativa",
    manualRatePercent: "Tipo retenido (%)",
    manualRateHelp:
      "Para retenciones que te practicaron, o si tu país no fija un tipo legal para esta renta.",
    certificateRef: "Referencia del certificado o de la resolución",
    sourceDocumentId: "Factura recibida o emitida",
    basis: "Fundamento",
    appliedRate: "Tipo",
    withheld: "Retención",
    netPaid: "Pagado",
    dueDate: "Vencimiento",
    status: "Estado",
    settledOn: "Pagado o deducido el",
    settlementRef: "Referencia del pago o de la declaración",
    correctsRecordId: "Registro que se corrige",
    correctsRecordIdHelp: "El registro erróneo al que sustituye este.",
    correctionReason: "¿Qué estaba mal?",
    correctionReasonHelp:
      "Queda junto al registro para que en una revisión se vea el motivo.",
    year: "Año",
    records: "Registros",
    toRemit: "Pendiente de ingresar en Hacienda",
    remitted: "Ingresada en Hacienda",
    creditable: "Retenciones soportadas deducibles",
    profileId: "Reglas del país",
  },
  oss: {
    title: "Declaración OSS e IOSS",
    titleShort: "OSS / IOSS",
    description:
      "El IVA de tus ventas a consumidores de otros países de la UE, por país y tipo, con las rectificaciones de periodos anteriores y un CSV para la ventanilla única.",
    success: "Cifras OSS listas",
    currentPeriod: "Período actual",
    openCustomers: "Abrir clientes",
    missingCountry:
      "En {{count}} ventas falta el país del cliente. Añádelo en esos clientes o aquí puede faltar IVA.",
    noSupplies:
      "Sin ventas a consumidores de otros países de la UE en este periodo.",
    rateMismatch:
      "El tipo no coincide con el general. Comprueba que se aplica un tipo reducido.",
  },
  withholdingList: {
    title: "Registro de retenciones",
    titleShort: "Retenciones",
    description:
      "Las retenciones practicadas en pagos al extranjero que aún debes ingresar y las que te practicaron y puedes deducir.",
    success: "Registro cargado",
    empty: "Todavía no hay retenciones registradas.",
    emptyHint:
      "Impuesto que se retiene en pagos al extranjero. Registra un pago y verás el tipo, el impuesto y el vencimiento.",
    add: "Registrar un pago",
  },
  withholdingGet: {
    title: "Registro de retención",
    titleShort: "Registro",
    description:
      "Un pago con el impuesto retenido, su vencimiento y si ya está liquidado.",
    success: "Registro cargado",
    markPaid: "Marcar como ingresada",
    markCredited: "Marcar como deducido",
    markOffset: "Marcar como compensado",
    correct: "Corregir",
    reverse: "Anular registro",
    reversedOn: "Anulado el {{date}}",
    counterEntry: "Contraasiento",
    counterEntryHelp:
      "Revierte un registro que ya estaba liquidado. Hacienda te debe este importe o lo compensa.",
    openCounterEntry: "Abrir el contraasiento",
    originalEntry: "Abrir el registro original",
    replacedEntry: "Abrir el registro sustituido",
    correctedEntry: "Abrir el registro corregido",
  },
  withholdingCreate: {
    title: "Registrar una retención",
    titleShort: "Registrar",
    description:
      "Indica el pago. El tipo sale de las reglas de tu país, de un convenio para evitar la doble imposición o de una exención; la retención y el vencimiento se calculan solos.",
    success: "Retención registrada",
    submit: "Registrar",
  },
  withholdingCorrect: {
    title: "Corregir el registro",
    description:
      "Corrige los datos y guarda. El registro anterior sigue visible como anulado. Si ya ingresaste o dedujiste la retención, un asiento de reversión compensa el importe y solo queda pendiente la diferencia.",
    submit: "Guardar corrección",
  },
  withholdingReverse: {
    title: "Anular este registro",
    titleShort: "Anular",
    description:
      "Si la retención sigue pendiente, se anula el registro. Si ya se ingresó o dedujo, el registro se conserva y un asiento de reversión compensa el importe. No se borra nada.",
    success: "Registro anulado",
    submit: "Anular registro",
  },
  withholdingRemit: {
    title: "Marcar como ingresada o deducida",
    titleShort: "Liquidar",
    description:
      "Indica cuándo llegó la retención a Hacienda, o en qué declaración dedujiste la retención que te practicaron.",
    success: "Registro liquidado",
    submit: "Guardar",
  },
  draft: {
    title: "Borrador para tu asesor fiscal",
    notice:
      "Los tipos y las reglas son un borrador. Pide a tu asesor fiscal que los revise antes de declarar o pagar.",
  },
  errors: {
    validation: {
      title: "Datos no válidos",
      description: "Revisa los campos e inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Sesión no iniciada",
      description: "Inicia sesión para usar los registros fiscales.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Tu rol en esta empresa no lo permite.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró la empresa o el registro.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Los datos han cambiado entretanto. Recarga e inténtalo de nuevo.",
    },
    network: {
      title: "Error de red",
      description: "No se puede conectar con el servidor. Inténtalo de nuevo.",
    },
    server: {
      title: "Error del servidor",
      description:
        "Algo ha fallado por nuestra parte. Inténtalo de nuevo en un momento.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Se ha producido un error inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta los cambios antes de salir.",
    },
    noCountry: "Indica primero el país de la empresa.",
    periodFormat:
      "Usa un trimestre como 2026-Q3, o un mes como 2026-10 en el régimen de importación.",
    schemeNotApplicable:
      "Este régimen no se aplica a una empresa establecida en {{country}}.",
    tooMany: "Demasiados documentos en este periodo. Elige uno más corto.",
    noRate:
      "{{country}} no fija un tipo legal para esta renta. Introduce el tipo retenido.",
    treatyAboveStatutory:
      "El tipo del convenio no puede superar el tipo legal.",
    certificateRequired:
      "Un tipo de convenio o una exención exige la referencia del certificado de residencia fiscal o de la resolución.",
    manualRateRequired: "Introduce el tipo que te retuvo el pagador.",
    notConfigured:
      "Las reglas de retención para {{country}} aún no están configuradas. Introduce a mano el tipo retenido.",
    alreadySettled: "Este registro ya está liquidado.",
    reasonRequired: "Indica qué estaba mal en el registro anterior.",
    alreadyReversed: "Este registro ya está anulado o es un contraasiento.",
  },
};
