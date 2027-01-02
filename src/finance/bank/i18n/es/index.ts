import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    progress: "Movimientos conciliados hasta ahora",
    total: "Todos los movimientos bancarios",
    matched: "Movimientos bancarios conciliados",
    open: "Movimientos bancarios sin conciliar",
  },
  workList: {
    start: "Revisar pagos ({{count}})",
    process: "Revisar o registrar",
    accepted: "Aceptadas: {{count}}",
    overview: "{{open}} pendientes · {{done}} asignados · {{total}} en total",
    check: "Revisar",
    none: "Todavía no hay coincidencias",
    maybe: "Podría ser: {{target}}",
    suggestion: "Propuesta de conciliación",
    accept: "Aceptar",
    acceptMany: "Aceptar {{count}} propuestas",
    review: "Revisar propuesta",
    reviewDetails: "Ver detalles de la asignación",
    confirmOne:
      "Comprueba el movimiento y la asignación propuesta. Si el registro ya existe, se vinculará.",
    confirmSummary:
      "Cada movimiento marcado se vincula con el asiento que ves. Lo que ya está contabilizado no se contabiliza otra vez. Desmarca lo que no encaje. Puedes deshacerlo justo después.",
    partial:
      "Se aceptaron {{count}}. Hay {{remaining}} que han cambiado y siguen pendientes de revisión.",
    target: {
      journal_line: "Registro existente: {{target}}",
      invoice: "Cobro de la factura {{target}}",
      bill: "Pago de la factura de proveedor {{target}}",
    },
  },
  adjustment: {
    confirmHint:
      "Confirma la conciliación para vincular el movimiento bancario y contabilizar los ajustes indicados.",
    autoMatch: "Conciliar automáticamente los pagos verificados a proveedores",
    autoMatched: "Conciliados automáticamente",
    followup: "Seguimiento del movimiento",
    followupHint:
      "Revisa un borrador de proveedor o anula una conciliación confirmada.",
    vendor: "Proveedor",
    expenseAccount: "Cuenta de gastos",
    reversalDate: "Fecha de reversión (AAAA-MM-DD)",
    reason: "Motivo de la anulación",
    openDraft: "Abrir factura de proveedor",
    settings: "Reglas de conciliación",
    settingsHint:
      "Decide cuándo un movimiento bancario se puede conciliar con una factura.",
    settingsSaved: "Reglas guardadas",
    save: "Guardar ajustes",
    foreignCurrency: "Moneda de las facturas",
    absTolerance: "Diferencia máxima en importe",
    bpsTolerance: "Diferencia máxima en centésimas de punto (100 = 1 %)",
    days: "Días entre factura y pago",
    gainAccount: "Contabilizar ganancias de cambio en",
    lossAccount: "Contabilizar pérdidas de cambio en",
    feeAccount: "Contabilizar comisiones bancarias en",
    invalidSettings:
      "Revisa el par de divisas, los límites y las cuentas activas de la empresa.",
    description: "Ajuste de conciliación {{reference}}",
    unavailable:
      "No se pudo contabilizar el ajuste. Revisa la fecha, el período abierto y las cuentas.",
    journal: "Asiento contable de ajuste",
    kind: "Tipo de conciliación",
    fxDifference: "Ganancia o pérdida de cambio",
    release: "Deshacer asignación",
    releaseHint:
      "Desvincula la línea y revierte el ajuste en un período abierto.",
    releaseSuccess: "Conciliación anulada",
    draft: "Crear una factura de proveedor",
    draftHint:
      "Usa el importe contabilizado como justificante provisional. Añade la factura original antes de deducir impuestos.",
    draftReady: "Borrador de factura de proveedor listo",
    confirmDraft: "Crear borrador provisional",
    sourceMemo:
      "Justificante bancario {{reference}}. Factura original pendiente.",
    otherCurrency: "Pagos en otra moneda",
    otherCurrencyHint:
      "Solo hace falta si se pagan facturas en una moneda distinta a la de tu cuenta.",
  },
  statement: {
    textColumnHint:
      "Elige la columna que indica quién paga o el concepto. Sin ella, los pagos no se pueden asociar a facturas.",
    changeFormat: "Cambiar el formato",
    readAs: "Archivo reconocido. ¿Fechas o importes incorrectos?",
    otherFile: "Elegir otro archivo",
    dropHint:
      "Arrastra aquí el extracto de tu banco en CSV, CAMT.053, MT940 o PDF. El formato se reconoce automáticamente.",
    projected: "Listas para importar",
    localPreview:
      "La vista previa muestra fechas e importes antes del filtro de privacidad.",
    screenedOut: "Excluidas por el filtro de privacidad",
    screenedOutCount:
      "El filtro de privacidad dejó {{count}} líneas fuera del registro bancario.",
    format: "Formato del extracto",
    mapping: "Asignación de columnas",
    preview: "Vista previa de la importación",
    previewSuccess: "Vista previa de la importación",
    invalid:
      "El formato seleccionado no permite leer el extracto (fila {{row}}).",
    decimal: "Separador decimal",
    dotDecimal: "Punto decimal",
    commaDecimal: "Coma decimal",
    unmapped: "Sin columna",
    overlap:
      "Posible solapamiento con otro extracto. Revisa las referencias bancarias originales.",
    columns: {
      counterpartyIban: "IBAN de la contraparte",
      id: "Referencia bancaria",
      date: "Fecha contable",
      valueDate: "Fecha valor",
      amount: "Importe contabilizado",
      currency: "Divisa de contabilización",
      nativeAmount: "Importe original",
      nativeCurrency: "Divisa original",
      feeAmount: "Comisión documentada",
      feeCurrency: "Divisa de la comisión",
      description: "Descripción",
      counterparty: "Contraparte",
      status: "Estado",
    },
    formats: {
      normalized: "CSV estándar",
      c24: "CSV de C24",
      revolut: "CSV de Revolut personal",
      revolutBusiness: "CSV de Revolut Business",
      mapped: "CSV personalizado",
      camt053: "CAMT.053",
      mt940: "MT940",
      pdf: "Extracto PDF",
    },
    pdfFile: "Extracto bancario en PDF",
    pdfSummary: "Extracto PDF analizado",
    pdfPages: "Páginas",
    pdfAccount: "Cuenta del extracto",
    pdfRows: "Movimientos extraídos",
    pdfReadyHint:
      "PDF cargado. Revisa en la vista previa las páginas, saldos y movimientos extraídos antes de importar.",
  },
  tags: {
    bank: "banca",
    reconciliation: "conciliación",
  },
  fields: {
    exactAmount: "Importe exacto",
    status: "Estado",
    company: "Empresa",
    account: "Cuenta bancaria",
    csv: "Extracto bancario",
    line: "Movimiento bancario",
    transactionId: "ID de transacción",
    bookedDate: "Fecha contable",
    amount: "Importe",
    currency: "Moneda",
    journalLine: "Línea contable",
    entryNumber: "Asiento contable",
    description: "Descripción",
    journalDate: "Fecha del asiento",
    confirm: "Confirma la conciliación",
    confirmDescription: "No se guarda nada hasta que el valor sea true.",
    imported: "Importados",
    skipped: "Duplicados omitidos",
    matchedAt: "Conciliado el",
    page: "Página",
    pageSize: "Líneas por página",
    visibleTotal: "Movimientos que coinciden",
    total: "Total",
  },
  ui: {
    exactMatch: "Coincidencia exacta",
    csvFormat: "Separador de columnas",
    commaFormat: "Coma",
    semicolonFormat: "Punto y coma",
    sameDay: "Mismo importe y fecha",
    upload: "Elegir archivo del extracto",
    pasteCsv: "Pegar texto del extracto",
    supportedFormat: "Formatos compatibles",
    mapping: "Asignar columnas",
    chooseColumn: "Elegir columna del CSV",
    preview: "Vista previa (primeros 5 movimientos)",
    matchRow: "Asignar",
    unmatched: "Pendiente",
    matched: "Conciliado",
    allLines: "Todos",
    splitMatched: "Dividido",
    selectAccount: "Abrir cuenta",
    csvHelp:
      "Elige un extracto bancario o asigna las columnas CSV. La fecha contable y el importe con signo son obligatorios.",
    pdfHelp:
      "La importación PDF admite extractos multipágina con capa de texto que incluyan saldo inicial y final, periodo, moneda y filas con fecha e importe.",
    unsupported:
      "Usa CSV, CAMT.053 XML, texto MT940 o extractos PDF con capa de texto. No se admiten PDF escaneados solo como imagen ni hojas de cálculo.",
    chooseBankAccount: "Elige una cuenta bancaria",
    chooseBankAccountHint:
      "Abre una cuenta para ver los movimientos que quedan por asignar.",
    chooseScope: "Selecciona una empresa y una cuenta bancaria activa.",
    chooseScopeHint:
      "Elige una empresa y una cuenta bancaria arriba, o conecta un banco para importar extractos.",
    chooseScopeHintImport:
      "Aquí ves los movimientos de una cuenta bancaria y los concilias con tus facturas y las de proveedores. Elige la cuenta arriba y sube un extracto de tu banco: CSV, CAMT.053, MT940 o PDF.",
    allMatchedTitle: "Todos los movimientos del extracto están conciliados",
    allMatchedHint:
      "Cada movimiento importado en esta cuenta ya está conciliado. Cambia a Todos para revisar los movimientos conciliados.",
    showAllLines: "Ver todos los movimientos",
    pickLineTitle: "Elige un movimiento bancario para conciliar",
    pickLineHint:
      "Abre los movimientos bancarios y elige una línea pendiente de conciliar.",
    search: "Buscar",
    searchPlaceholder: "Nombre, texto, referencia o importe",
    noMatchedLines: "No hay movimientos conciliados en este extracto",
    noSearchResults: "Ningún movimiento coincide con la búsqueda",
    downloadPage: "Descargar esta página en CSV",
    clearSearch: "Borrar búsqueda",
    noAccounts: "Aún no hay una cuenta bancaria en tu contabilidad",
    noAccountsHint:
      "Configura tu contabilidad o añade allí una cuenta bancaria antes de importar un extracto.",
    openAccounting: "Abrir Contabilidad",
    noTransactions: "Todavía no hay movimientos bancarios",
    empty: "No hay movimientos por conciliar",
    emptyHint: "Importa un extracto para empezar.",
    review: "Revisar coincidencias",
    noCandidates: "No hay líneas contables que coincidan",
    noCandidatesHint:
      "Comprueba la cuenta bancaria, la moneda y el importe del asiento.",
    alreadyMatched: "Este movimiento ya está conciliado.",
    importShort: "Importar",
    importAction: "Importar extracto",
    connectionsAction: "Bancos conectados",
    listAction: "Mostrar movimientos bancarios",
    back: "Volver",
    previous: "Anterior",
    next: "Siguiente",
    matchAction: "Conciliar este asiento",
    confirmHint:
      "El vínculo registra quién confirmó la conciliación. No genera asientos ni mueve dinero.",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description:
        "Selecciona una empresa y una cuenta bancaria activa que admita asientos en su moneda.",
    },
    network: {
      title: "Error de red",
      description: "Comprueba la conexión e inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Acceso requerido",
      description: "Inicia sesión para conciliar extractos bancarios.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "Tu rol en la empresa no permite esta acción.",
    },
    notFound: {
      title: "Cuenta o movimiento no disponible",
      description: "Comprueba la empresa y la cuenta bancaria seleccionadas.",
    },
    server: {
      title: "No se pudo completar la operación bancaria",
      description:
        "Inténtalo de nuevo. Si la operación falla, los datos quedan intactos.",
    },
    unknown: {
      title: "Error bancario inesperado",
      description: "Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tus cambios siguen en el formulario.",
    },
    conflict: {
      title: "Conflicto de conciliación",
      description: "Actualiza el extracto y revisa el asiento seleccionado.",
    },
  },
  balances: {
    overview: "Cuentas y totales",
    title: "Saldos del extracto",
    ledgerComparison: "Comparación contable",
    period: "Periodo del extracto",
    allImports: "Todos los extractos",
    verified: "Saldos del extracto verificados",
    unverifiedHint:
      "Esta importación no tiene saldos de apertura y cierre verificados. Aun así, puedes conciliar sus movimientos.",
    bankOpening: "Saldo bancario de apertura",
    ledgerOpening: "Saldo contable de apertura",
    openingDifference: "Diferencia de apertura",
    bankClosing: "Saldo bancario de cierre",
    ledgerClosing: "Saldo contable de cierre",
    closingDifference: "Diferencia de cierre",
    openingLedger: "Revisar asientos anteriores",
    periodLedger: "Revisar asientos del periodo",
    reviewUnmatched: "Revisar movimientos sin conciliar",
    differenceHint:
      "La diferencia es el saldo bancario menos el saldo contable. Si los saldos de apertura difieren, revisa los asientos anteriores.",
  },
  check: {
    balanceDetails:
      "Revisa las fechas y las monedas del extracto. Para verificar los saldos hacen falta días contables completos.",
    balanceMismatch:
      "El saldo de apertura más los movimientos contabilizados no coincide con el saldo de cierre. Busca movimientos omitidos o duplicados en el extracto original.",
    balanceOverlap:
      "El periodo se solapa con un extracto verificado. Compara las fechas, los saldos y los movimientos antes de volver a importar.",
    balanceContinuity:
      "El saldo de cierre difiere del saldo de apertura del siguiente extracto. Revisa ambos extractos.",
    duplicateStatementLines:
      "Hay un identificador de movimiento repetido. Revisa el archivo original antes de importarlo.",
    pdfFormat: "Sube un archivo PDF de extracto bancario válido.",
    pdfSize: "Usa un extracto PDF de hasta 4 MB y 100 páginas.",
    pdfScanned:
      "PDF ilegible o escaneado: se requiere una capa de texto seleccionable.",
    pdfIncompletePages:
      "Faltan una o más páginas en el extracto PDF. Sube el extracto completo con todas sus páginas.",
    pdfUnsupportedLayout:
      "No se pudieron extraer los saldos y movimientos de este diseño PDF. Revisa el saldo inicial, el saldo final, las fechas y los importes con signo.",
    encoding: "Guarda el archivo como CSV en UTF-8.",
    mappingHeader:
      "Elige el separador y usa una cabecera con al menos cuatro columnas con nombre.",
    mapping: "Elige una columna distinta para cada campo requerido.",
    columns: "La fila {{row}} debe tener las mismas columnas que la cabecera.",
    value: "La fila {{row}} contiene un valor no válido en {{field}}.",
    size: "Usa un CSV de hasta 256 KB y 1000 filas de datos.",
    header: "Usa exactamente las cabeceras transactionId,date,amount,currency.",
    empty: "Añade al menos una fila de transacción.",
    row: "Revisa el identificador, la fecha, el importe con signo y la moneda de la fila {{row}}.",
    duplicate:
      "La fila {{row}} repite un identificador de transacción con datos distintos.",
    storedDuplicate:
      "Un movimiento guardado ya usa ese identificador con datos distintos.",
    currency: "Todas las filas deben usar la moneda de la empresa.",
    journalTaken: "La línea contable seleccionada ya está conciliada.",
    journalMatch:
      "Elige una línea contabilizada sin conciliar que coincida en cuenta bancaria, importe y moneda.",
    confirmation:
      "No se ha guardado nada. Repite la misma llamada con confirm en true.",
    splitTotalMismatch:
      "Las partidas divididas deben sumar exactamente el importe del movimiento bancario.",
    discountAccount:
      "La cuenta {{code}} para descuentos recibidos está desactivada. Actívala en el plan de cuentas y vuelve a asignar la línea.",
    splitMissingRate:
      "No hay tipo de cambio de {{from}} a {{to}} para el {{date}}. Añádelo en tipos de cambio y vuelve a dividir la línea.",
    splitTargetInvalid:
      "Comprueba que cada factura de cliente, factura de proveedor o cuenta pertenece a esta empresa y admite el tipo de movimiento: cobro o pago.",
  },
  reconciliation: {
    statusTitle: "Estado de conciliación",
    accountsTitle: "Estado de cuentas bancarias",
    unmatchedLines: "Pendientes",
    matchedLines: "Conciliados",
    statementNet: "Neto del extracto bancario",
    ledgerBalance: "Saldo contable",
    difference: "Diferencia",
  },
  autoMatch: {
    withDiscount: "Descuento de {{amount}} aplicado",
    blocked: {
      discount:
        "La cuenta {{code}} para descuentos recibidos está desactivada. Actívala en el plan contable y luego acepta la coincidencia.",
      fee: "La cuenta {{code}} para comisiones bancarias está desactivada. Actívala en el plan contable y luego acepta la coincidencia.",
      gain: "La cuenta {{code}} para diferencias de cambio positivas está desactivada. Actívala en el plan contable y luego acepta la coincidencia.",
      loss: "La cuenta {{code}} para diferencias de cambio negativas está desactivada. Actívala en el plan contable y luego acepta la coincidencia.",
    },
    undoReason: "Sugerencia aceptada y deshecha",
    undoChanged:
      "Uno de estos movimientos cambió. No se deshizo nada. Abre el movimiento y elimina la asignación desde allí.",
    undone: "Deshechos: {{count}}. Los movimientos vuelven a estar pendientes.",
    undo: "Deshacer",
    title: "Coincidencias sugeridas",
    description:
      "Estos movimientos coinciden claramente con una factura de cliente, una factura de proveedor o un asiento contable. Revisa las propuestas y acéptalas juntas.",
    success: "Conciliación automática completada",
    action: "Conciliar automáticamente",
    dryRun: "Solo vista previa",
    previewAction: "Previsualizar",
    applyAction: "Aplicar conciliaciones",
    previewBanner: "Vista previa: {{count}} coincidencias inequívocas.",
    appliedBanner:
      "{{count}} movimientos bancarios conciliados automáticamente.",
    skippedHint:
      "{{count}} movimientos ambiguos omitidos para revisión manual.",
    matchedCount: "Conciliados",
    invoiceMatches: "Facturas",
    billMatches: "Facturas de proveedor",
    journalMatches: "Líneas de asientos contables",
    skippedAmbiguous: "Movimientos sin coincidencia clara",
    items: "Elementos conciliados",
    targetType: "Tipo",
    targetLabel: "Destino",
    basisLabel: "Criterio",
    emptyTitle: "No se encontraron coincidencias automáticas",
    emptyHint:
      "Asigna a mano los movimientos abiertos o permite más días entre factura y pago en las reglas de conciliación.",
    targets: {
      journal_line: "Línea contable",
      invoice: "Factura",
      bill: "Factura de proveedor",
    },
    basis: {
      reference: "Misma referencia",
      iban: "Mismo número de cuenta bancaria",
      amount_date: "Mismo importe, fecha cercana",
      fx_tolerance: "Pequeña diferencia de comisión o cambio",
    },
  },
  split: {
    title: "Repartir un pago",
    description:
      "¿Un pago para varias facturas? Indica qué parte corresponde a cada una.",
    success: "El pago está asignado",
    openAction: "Dividir",
    allocations: "¿Para qué era el dinero?",
    count: "Partidas",
    remaining: "Sin repartir",
    selectTarget: "Elegir",
    nothingOpen: "No hay nada pendiente",
    addRow: "Añadir otra factura o cuenta",
    removeRow: "Eliminar",
    confirmAction: "Guardar el reparto",
    documentCandidates: "Facturas de clientes y proveedores pendientes de pago",
    types: {
      journal_line: "Asiento existente",
      invoice: "Factura de cliente",
      bill: "Factura de proveedor",
      account: "Cuenta",
    },
    missing: {
      target: "Elige en cada fila para qué era el dinero.",
      amount: "Escribe un importe en cada fila.",
      rest: "Quedan {{amount}} por repartir.",
      tooMuch: "Has repartido {{amount}} de más.",
    },
  },
  import: {
    title: "Importar extracto bancario",
    description: "Importa los movimientos de una cuenta desde un archivo.",
    success: "Extracto procesado",
  },
  list: {
    title: "Movimientos bancarios",
    description:
      "Revisa los movimientos importados y vincúlalos con asientos contables ya registrados.",
    success: "Movimientos bancarios cargados",
  },
  candidates: {
    title: "Conciliar movimiento bancario",
    description:
      "Confirma la sugerencia o contabiliza el movimiento de otra forma.",
    success: "Asientos correspondientes cargados",
  },
  match: {
    title: "Confirmar conciliación bancaria",
    description:
      "Vincula este movimiento bancario con el asiento contable ya registrado.",
    success: "Movimiento bancario conciliado",
  },
  reconcile: {
    linkDocument: "Vincular factura",
    undoBooking: "Deshacer el registro",
    chooseDocument: "Elegir una factura o dividir el pago",
    moreOptions: "Más",
    others: "Ver otros documentos pendientes ({{count}})",
    progress: "{{done}} de {{total}} conciliados",
    list: "Volver a los pagos pendientes",
    linkedEntry: "Asiento vinculado",
    moneyIn: "{{amount}} de {{name}}: vinculado a {{target}}.",
    moneyOut: "{{amount}} a {{name}}: vinculado a {{target}}.",
    linked: "Vinculado a {{target}}",
    booked: "Registrado en «{{target}}»",
    show: "Ver",
    open: "Abrir",
    openEntry: "Ver registro guardado",
    linkedTo: "Vinculado al registro {{entry}}",
    undoHint:
      "Este pago volverá a estar pendiente. Las anotaciones creadas al guardarlo se anularán con fecha de hoy.",
    undoReason: "Conciliado por error",
    undone: "El pago vuelve a estar pendiente.",
    linksOnly:
      "Este asiento ya existe. Al confirmar solo se vincula, nada se contabiliza dos veces.",
    undoOtherDate: "Anular con otra fecha",
    nextLine: "Siguiente movimiento",
    allDone: "Todos los movimientos de esta cuenta están conciliados.",
    splitWhy:
      "No se puede asignar en un solo paso. Al dividir, esta coincidencia ya está puesta; tú añades el resto.",
    suggested: "Posible coincidencia",
    noSuggestionHint:
      "Aún no hay una anotación en tus libros que coincida. ¿A qué corresponde este movimiento?",
    confirm: "Confirmar conciliación",
    skip: "Saltar",
    otherwise: "Sin factura ni justificante",
    backToList: "Volver a los movimientos",
    undoing: "Deshaciendo asignación…",
    chooseCategory: "Elige a qué corresponde el pago para poder registrarlo.",
    suggestedCategory:
      "La descripción del pago coincide con esta categoría. Puedes cambiarla.",
    bookTo: "Elige el concepto",
    book: "Registrar pago",
    private: "Privado ({{account}})",
    createDrawing:
      "¿Era un movimiento personal? Crea una cuenta para registrarlo.",
    ownerDrawings: "Retiros del titular",
    privateDescription: "Uso privado",
    enterKey: "Intro",
    keys: "Teclas: Intro confirma, las flechas cambian la coincidencia, P contabiliza como privado, S divide, N salta.",
    reasons: {
      amount: "Mismo importe",
      date: "Fecha a 3 días o menos",
      counterparty: "Coincide la contraparte",
      reference: "Referencia en el texto",
    },
  },
};
