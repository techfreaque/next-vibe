import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { tax: "Impuestos", vatReturn: "Declaración de IVA" },
  title: "Borrador de declaración de IVA",
  titleShort: "Borrador IVA",
  description:
    "Prepara el borrador de IVA y exporta los datos para revisarlos.",
  company: {
    label: "Empresa",
    description: "La empresa para la que se prepara la declaración",
  },
  workflow: {
    filingDue:
      "Presenta la declaración a más tardar el {{date}} (plazo habitual).",
    excludedNotice:
      "Faltan {{amount}} de impuesto en el borrador. Revisa los justificantes señalados.",
    openOriginals: "Abrir justificantes originales",
    handOver: "Pasar asientos y justificantes (DATEV)",
    documents: "Ver facturas y justificantes",
    adviser: "Para tu asesor fiscal",
    overview: "Resumen",
    detail: "Declaración y presentación",
    scope:
      "Estos son los justificantes registrados en el período. El impuesto de algunas compras se calcula aparte. Los importes excluidos están señalados.",
    empty: "No hay justificantes que coincidan.",
    search: "Busca por número de justificante",
    more: "Ver más justificantes",
    file: "Descargar tabla para tu asesor fiscal",
    saved:
      "La tabla está lista para descargar. Entrégasela a tu asesor fiscal con los justificantes originales y revisa los puntos señalados. Aún queda por presentar la declaración.",
    draft: "Borrador · revisa el importe antes de pagar",
    source: "Tipo de justificante",
    date: "Fecha de cómputo",
    tax: "Importe del impuesto",
    excluded: "Excluido del borrador",
    separate: "Impuesto calculado aparte",
    fileTooLarge:
      "La tabla es demasiado grande. Descarga la tabla de la declaración y revisa los justificantes por separado.",
    reference: "Número de justificante",
    taxBase: "Importe antes de impuestos",
    noPayment: "No hay nada que pagar",
    periodError: "Elige un período válido.",
  },
  period: {
    label: "Periodo",
    description:
      "Mes o trimestre. Las pequeñas empresas alemanas también pueden indicar el año natural.",
    month: "{{month}} {{year}}",
    quarter: "T{{quarter}} {{year}}",
  },
  disclaimer:
    "Revisa los importes antes de presentar la declaración en el portal tributario.",
  summary: "{{company}}, del {{from}} al {{to}}",
  formats: {
    DE_UST_ANNUAL: "Declaración anual del IVA alemán",
    SK_DPH: "Hoja de cálculo del IVA eslovaco (modelo DPHv25)",
    DE_USTVA: "Declaración periódica de IVA alemana (UStVA)",
    DE_EUR_SMALL_BUSINESS: "Resumen EÜR (exención § 19 UStG)",
    AT_UVA: "Declaración de IVA austriaca (U30)",
    AT_EA_SMALL_BUSINESS: "Resumen de ingresos y gastos (§ 6 ap. 1 Z 27 UStG)",
    GENERIC_VAT: "Resumen de IVA por tipo",
  },
  dueByFormat: {
    DE_UST_ANNUAL:
      "Introduce las cifras en la declaración anual del IVA en Mein ELSTER. Aún se restan tus pagos a cuenta.",
    SK_DPH: "Vence el día 25 del mes siguiente, por vía electrónica.",
    DE_USTVA: "Vence el día 10 del mes siguiente mediante ELSTER.",
    DE_EUR_SMALL_BUSINESS: "Resumen anual EÜR con la declaración de renta.",
    AT_UVA: "Vence el día 15 del segundo mes siguiente mediante FinanzOnline.",
    AT_EA_SMALL_BUSINESS: "Resumen anual para pequeñas empresas.",
    GENERIC_VAT: "Consulta el plazo oficial de tu administración tributaria.",
  },
  smallBusiness: {
    title: "No se requiere declaración de IVA (régimen de pequeña empresa)",
    body: {
      DE_UST_ANNUAL: "",
      SK_DPH: "Esta empresa no está dada de alta en el IVA.",
      DE_USTVA: "No se requiere UStVA periódica.",
      DE_EUR_SMALL_BUSINESS:
        "La exención del § 19 cubre tus ventas. Declara el IVA del § 13b en los periodos en que se devengue. El resumen EÜR aparece abajo.",
      AT_UVA: "No se requiere UVA periódica.",
      AT_EA_SMALL_BUSINESS:
        "Esta empresa aplica la exención del § 6 ap. 1 Z 27 UStG. Abajo puedes ver el resumen de ingresos y gastos.",
      GENERIC_VAT: "No se requiere declaración de IVA para este régimen.",
    },
  },
  xmlSection: {
    SK_DPH: "Declaración de control (KV DPH)",
    DE_USTVA: "XML ELSTER UStVA",
    DE_EUR_SMALL_BUSINESS: "Exportación XML",
    AT_UVA: "XML FinanzOnline UVA (U30)",
    AT_EA_SMALL_BUSINESS: "Exportación XML",
    GENERIC_VAT: "Exportación XML",
  },
  enums: {
    vatXmlValidation: {
      noXml: "Este informe solo está disponible en CSV.",
      portalUpload:
        "Descarga el archivo, entra en Mein ELSTER, abre la declaración provisional del IVA (UStVA) y elige subir datos del formulario. El portal rellena los campos y los comprueba. Compara las cifras y envía la declaración desde allí. Antes no está presentada.",
      draftOnly: "Puedes descargar un borrador XML sin validar para revisarlo.",
      unsupportedPeriod:
        "No hay un esquema XML disponible para este periodo. Usa el formulario correspondiente.",
      validatorUnavailable:
        "El servicio de validación XML no está disponible. Vuelve a intentarlo más tarde.",
      schemaUnavailable:
        "El esquema XML local no está disponible. Vuelve a intentarlo más tarde.",
      invalid:
        "El XML no cumple el esquema XSD. Revisa los datos de la empresa y las operaciones.",
      valid:
        "El XML cumple el esquema XSD. Revisa los importes antes de presentarlo.",
    },
  },
  headline: {
    title: "De un vistazo",
    outputVat: "IVA repercutido",
    outputVatHint: "Cobrado a clientes, con inversión del sujeto pasivo",
    inputVat: "IVA soportado deducible",
    inputVatHint: "Deducible de facturas de proveedor",
    netDue: "IVA a pagar",
    refund: "IVA a devolver",
  },
  reconciliation: {
    openDocument: "Abrir documento",
    hide: "Ocultar",
    show: "Mostrar",
    uncheckedHint:
      "Se contabilizaron sin sus datos fiscales, por ejemplo al importarlos. Sus importes están en la declaración. Compara el IVA con el documento original.",
    unchecked: "No se pudieron comprobar solos: {{count}}",
    differences: "No cuadran: {{count}}",
    allGood: "Todos los documentos coinciden con la contabilidad.",
    title: "Comprobación antes de presentar",
    summary: "Revisa {{affected}} de {{checked}} documentos.",
    empty:
      "No hay justificantes de facturas de venta o compra contabilizadas en este período.",
    scope: "El IVA de cada factura se compara con lo contabilizado.",
    profileUnavailable:
      "Esta empresa no dispone de un perfil de IVA específico para su país.",
    sourceDelta: "Diferencias en facturas {{amount}}",
    inputDelta: "Diferencias de IVA soportado {{amount}}",
    outputDelta: "Diferencias de IVA repercutido {{amount}}",
    reversal: "Reversión",
    taxDate: "Fecha fiscal {{date}}",
    line: "Línea {{number}}",
    openJournal: "Abrir asiento",
    document: {
      invoice: "Factura de venta",
      creditNote: "Factura rectificativa",
      bill: "Factura de proveedor",
      expenseReport: "Informe de gastos",
      supplierCreditNote: "Nota de crédito del proveedor",
    },
    reason: {
      sourceAmount: "El IVA de esta línea no es cantidad × precio × tipo.",
      postedAmount: "La contabilidad tiene un IVA distinto al del documento.",
      unresolvedRate: "¿Es correcto este tipo de IVA para el país y la fecha?",
      missingHistory: "Este documento no tiene datos fiscales guardados.",
      missingLines: "Este documento no tiene líneas que comprobar.",
      sourceTotals: "Las líneas no suman el total del documento.",
      missingPosting: "Este documento aún no está contabilizado.",
      postingLink: "Comprueba la relación entre la factura y el asiento.",
      postingPeriod:
        "La fecha del asiento queda fuera del período contable asignado.",
      postingCurrency:
        "El IVA se contabilizó en una moneda distinta de la que figura en el justificante.",
      reversalLink: "Comprueba el vínculo con el asiento original.",
      reverseCharge:
        "Confirma la base, el tipo, la fecha o el derecho a deducción por inversión del sujeto pasivo.",
      reversalAmount:
        "La reversión del IVA difiere de los movimientos originales.",
    },
    amount: {
      source: "Calculado {{expected}} · Registrado {{actual}}",
      input: "IVA soportado previsto {{expected}} · Contabilizado {{actual}}",
      output:
        "IVA repercutido previsto {{expected}} · Contabilizado {{actual}}",
      review: "Previsto {{expected}} · Registrado {{actual}}",
    },
  },
  xmlValidation: {
    title: "Archivo XML de presentación",
    schema: "Esquema",
    worksheetOutOfPeriod:
      "La hoja sigue el modelo DPHv25, vigente desde julio de 2025. Consulta el formulario que corresponde al periodo seleccionado.",
  },
  lines: {
    title: "Casillas de la declaración",
    line: "Casilla",
    meaning: "Concepto",
    rate: "Tipo",
    form: {
      deKz81: "Ventas gravadas al 19 %",
      deKz86: "Ventas gravadas al 7 %",
      deKz41: "Entregas exentas de bienes a empresas de la UE",
      deKz43: "Otras ventas exentas con derecho a deducción (exportaciones)",
      deKz21: "Servicios a empresas de la UE, no sujetos en Alemania",
      deKz45:
        "Otras ventas que tributan en el extranjero (clientes fuera de la UE, OSS)",
      deKz48: "Ventas exentas sin derecho a deducción",
      deKz46: "Servicios de proveedores de la UE (el IVA lo pagas tú)",
      deKz84:
        "Otras compras en las que pagas tú el IVA (inversión del sujeto pasivo)",
      deKz66: "IVA soportado en facturas de proveedores",
      deKz67: "IVA soportado en compras con inversión del sujeto pasivo",
      deKz83: "IVA a pagar o a devolver",
      deKz816: "IVA del año antes de restar los pagos a cuenta",
      deKz846: "Servicios de proveedores de la UE (el IVA lo pagas tú)",
      deKz877:
        "Otras compras en las que pagas tú el IVA (inversión del sujeto pasivo)",
      deZeile74:
        "Total de IVA por inversión del sujeto pasivo antes de pagos a cuenta",
      eurRevenue: "Total de ingresos de la actividad",
      eurExpenses: "Total de gastos de la actividad",
      eurResult: "Beneficio o pérdida",
      atKz000: "Importe neto total de todas las ventas",
      atKz011: "Exportaciones exentas",
      atKz017: "Entregas exentas de bienes a empresas de la UE",
      atKz022: "Ventas al tipo general del 20 %",
      atKz029: "Ventas al tipo reducido del 10 %",
      atKz006: "Ventas al tipo reducido del 13 %",
      atKz057: "IVA que debes por compras con inversión del sujeto pasivo",
      atKz060: "Total de IVA soportado",
      atKz095: "IVA a pagar o a devolver",
      outRate: "Ventas gravadas al {{rate}} %",
      outZero: "Ventas a tipo cero, exportaciones y ventas exentas",
      reverseCharge:
        "Compras en las que pagas tú el IVA (inversión del sujeto pasivo)",
      outTotal: "Total de IVA repercutido",
      inputVat: "IVA soportado deducible",
      netPayable: "IVA a pagar",
      netRefundable: "IVA a devolver",
    },
    base: "Base imponible",
    amount: "Importe",
    r01: "Base imponible al 19 %",
    r02: "IVA al 19 %",
    r01a: "Base imponible al 5 %",
    r02a: "IVA al 5 %",
    r03: "Base imponible al 23 %",
    r04: "IVA al 23 %",
    r09: "Inversión del sujeto pasivo, base al 19 % (tú pagas el impuesto)",
    r10: "Inversión del sujeto pasivo, IVA al 19 %",
    r09a: "Inversión del sujeto pasivo, base al 5 %",
    r10a: "Inversión del sujeto pasivo, IVA al 5 %",
    r09b: "Inversión del sujeto pasivo, base al 23 %",
    r10b: "Inversión del sujeto pasivo, IVA al 23 %",
    r13: "Operaciones exentas",
    r14: "de las cuales entregas intracomunitarias de bienes (§ 43)",
    r15: "de las cuales exportaciones (§§ 46, 47)",
    r17: "Total IVA devengado",
    r18: "IVA soportado deducible al 19 %",
    r18a: "IVA soportado deducible al 5 %",
    r19: "IVA soportado deducible al 23 %",
    r20: "de las cuales facturas nacionales al 19 %",
    r20a: "de las cuales facturas nacionales al 5 %",
    r21: "de las cuales facturas nacionales al 23 %",
    r24: "Rectificaciones de base (facturas rectificativas, § 25)",
    r25: "Rectificaciones de IVA (facturas rectificativas, § 25)",
    r28: "Rectificación del IVA deducido (§ 53)",
    r32: "IVA a ingresar",
    r33: "IVA a devolver (exceso de deducción)",
  },
  sections: {
    title: "Declaración de control",
    section: "Sección",
    count: "Filas",
    A1: "A.1 Facturas emitidas a sujetos pasivos",
    A2: "A.2 Facturas emitidas con inversión del sujeto pasivo nacional",
    B1: "B.1 Facturas recibidas, tú pagas el impuesto",
    B2: "B.2 Facturas nacionales recibidas con deducción",
    B31: "B.3.1 Facturas simplificadas recibidas (total)",
    C1: "C.1 Facturas rectificativas emitidas",
    C2: "C.2 Facturas rectificativas recibidas",
    D1: "D.1 Ventas de caja fiscal",
    D2: "D.2 Otras entregas (clientes sin NIF-IVA)",
  },
  warnings: {
    direction: {
      sales: "Facturas emitidas",
      posSales: "Ventas en caja",
      creditNotes: "Facturas rectificativas",
      purchases: "Facturas de proveedor",
      reverseCharge: "Inversión del sujeto pasivo",
      nonDeductible: "No deducible",
    },
    noRate: "sin tipo de IVA",
    rowAmounts: "{{net}} netos, {{tax}} de IVA",
    unclassifiedReverseCharge:
      "Antes de declarar, comprueba la base en EUR y el país del proveedor en {{count}} apuntes de inversión del sujeto pasivo.",
    noVatId:
      "La empresa no tiene un NIF-IVA válido registrado. Añádelo antes de presentar la declaración.",
    taxNumberState:
      "El número fiscal no encaja con el estado federado de la empresa, o falta el estado. Revisa ambos en los datos de la empresa y crearemos el archivo para ELSTER.",
    noTaxId:
      "La empresa no tiene un número de identificación fiscal registrado. Añádelo antes de exportar.",
    customerVatIds:
      "{{count}} facturas a clientes sin NIF-IVA se declaran en D.2.",
    unmappedRates:
      "{{count}} importes llevan un tipo de IVA que no tiene casilla en esta declaración. Faltan en las cifras de abajo.",
    b32Required:
      "El IVA deducido de las facturas simplificadas ha llegado a 3.000 EUR. Detállalo por proveedor en B.3.2 antes de presentar la declaración.",
    waitingCorrections:
      "Facturas pagadas con descuento sin factura rectificativa: {{count}}. El IVA se devuelve cuando llegue. Introdúcela en la factura.",
    correctionsWithoutDocument:
      "Rectificaciones de IVA contabilizadas sin factura rectificativa: {{count}}. Cuentan en esta declaración, pero no aparecen en el estado de control.",
    exemptDocuments:
      "{{count}} documentos de venta se emitieron sin IVA con el régimen anterior. Contabiliza el IVA de ventas pasadas en el régimen de IVA de la empresa; si no, falta aquí.",
    taxWithoutDocument:
      "Asientos con IVA pero sin factura en el sistema: {{count}}. Su impuesto falta en el importe de arriba. Añade la factura o consulta con tu asesoría cómo declararlos.",
    missingRates:
      "Falta el tipo de cambio de {{count}} meses con ventas en otra moneda. No aparecen abajo. Carga antes los tipos del BCE.",
  },
  actions: {
    downloadValidatedXml: "Descargar XML validado",
    downloadPortalXml: "Descargar archivo para ELSTER",
    copyPortalXml: "Copiar archivo para ELSTER",
    downloadDraftXml: "Descargar borrador XML",
    copyValidatedXml: "Copiar XML validado",
    copyDraftXml: "Copiar borrador XML",
    downloadEur: "Descargar EÜR en CSV",
    openFilings: "Abrir registro de presentaciones",
    openPortal: "Abrir {{portal}}",
    downloadXml: "Descargar XML",
    downloadCsv: "Descargar CSV",
    openCompanySettings: "Abrir ajustes de empresa",
    showXml: "Mostrar XML",
    hideXml: "Ocultar XML",
    copy: "Copiar",
    copied: "Copiado",
    copyError: "No se pudo copiar. Selecciona el texto y cópialo manualmente.",
    openLedgerVat: "Abrir IVA contabilizado",
    openJournal: "Abrir libro diario",
  },
  back: "Volver",
  loading: "Preparando borrador de IVA…",
  pickCompany:
    "Elige una empresa para preparar su borrador de declaración de IVA.",
  empty: "No hay documentos relevantes en este periodo.",
  errors: {
    validation: {
      title: "Solicitud no válida",
      description: "Elige una empresa y un mes o trimestre válido.",
    },
    unauthorized: {
      title: "Inicio de sesión necesario",
      description: "Inicia sesión para preparar declaraciones de IVA.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "No eres miembro de esta empresa.",
    },
    notFound: {
      title: "Empresa no encontrada",
      description: "La empresa no existe o está inactiva.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Los datos cambiaron durante la preparación. Inténtalo de nuevo.",
    },
    server: {
      title: "Declaración no preparada",
      description:
        "No se pudo preparar la declaración de IVA. Inténtalo de nuevo.",
    },
    network: {
      title: "Error de red",
      description: "Comprueba tu conexión e inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo salió mal. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero tus cambios.",
    },
  },
  success: {
    title: "Declaración de IVA preparada",
    description:
      "Las casillas y los archivos de exportación reflejan los documentos guardados.",
  },
};
