import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Saldos de apertura",
  title: "Saldos de apertura",
  description:
    "Trae los saldos y las facturas pendientes de tu sistema anterior. Tendrás un solo asiento de apertura en la fecha de arranque y podrás cobrar o pagar las partidas abiertas.",
  bank: {
    title: "Anota el saldo inicial del banco",
    help: "Indica el dinero que ya has ingresado en la cuenta de tu negocio. Si vienes de otra contabilidad, usa la importación completa.",
    account: "Cuenta bancaria",
    funding: "¿De dónde viene el dinero?",
    fundingHelp:
      "Elige si te comprometiste a poner ese dinero al crear la empresa o si lo aportaste después como dinero extra.",
    foundingMoney: "Dinero comprometido al crear la empresa ({{account}})",
    additionalMoney: "Dinero propio aportado de más ({{account}})",
    ownerFunds: "Dinero propio aportado ({{account}})",
    chooseFunding: "Elige el tipo de aportación",
    chooseAccount: "Elige la cuenta bancaria",
    amount: "Importe en el banco",
    amountError: "Introduce un importe mayor que cero, por ejemplo, 125,50.",
    date: "Saldo a fecha de",
    dateError: "Indica la fecha a la que corresponde el importe.",
    save: "Guardar saldo inicial",
    saved: "Saldo bancario guardado: {{amount}}",
    next: "A continuación, añade los productos que ya tienes en almacén y prepara tu primera factura.",
    stock: "Anotar existencias",
    loadError: "No se pudieron cargar las cuentas bancarias",
    retry: "Reintentar",
    unavailable: "Falta configurar la cuenta bancaria",
    unavailableHint:
      "Prepara la contabilidad para poder anotar el dinero que tienes en el banco.",
    fullImport: "Importar saldos y facturas pendientes de pago",
  },
  previewTitle: "Revisar saldos de apertura",
  previewDescription:
    "La vista previa compara el balance de sumas y saldos y las partidas abiertas con tu plan de cuentas. No guarda nada.",
  applyTitle: "Contabilizar saldos de apertura",
  applyDescription:
    "Contabiliza el asiento de apertura y crea de una vez las facturas pendientes de clientes y proveedores.",
  reverseTitle: "Anular saldos de apertura",
  reverseDescription:
    "Anula las facturas importadas y revierte el asiento de apertura. Solo puedes hacerlo si aún no has registrado cobros ni pagos de esas facturas.",
  company: "Empresa",
  goLiveDate: "Fecha de arranque",
  goLiveHelp:
    "Primer día en que se contabiliza en este sistema. El balance de sumas y saldos recoge los saldos al cierre del día anterior.",
  trialBalance: "Balance de sumas y saldos",
  trialBalanceHelp:
    "Una fila por cuenta: accountCode, debit, credit. CSV separado por coma, punto y coma o tabulador, o un array JSON.",
  openItems: "Facturas pendientes de clientes y proveedores",
  openItemsHelp:
    "Facturas de clientes y proveedores sin pagar el día anterior al arranque. Deja el campo vacío si no hay ninguna.",
  acceptDifference: "Aceptar una diferencia de cuadre",
  acceptDifferenceHelp:
    "Contabilizar aunque las partidas abiertas no cuadren con el saldo de clientes o proveedores.",
  differenceReason: "Motivo de la diferencia",
  confirmed: "He revisado la vista previa",
  confirm: "Contabilizar saldos de apertura",
  check: "Revisar",
  cancel: "Cancelar",
  file: "Cargar archivo",
  editor: {
    manual: "Introducir saldos",
    paste: "Pegar o subir un archivo",
    help: "Introduce el saldo de cada cuenta del día anterior al inicio. Bancos, clientes y otros activos suelen ir al Debe. Préstamos, proveedores y patrimonio van al Haber. Ambas columnas deben sumar lo mismo.",
    account: "Cuenta",
    chooseAccount: "Elige una cuenta",
    noAccounts:
      "Aún no hay cuentas que admitan asientos. Configura primero tu plan de cuentas.",
    addRow: "Añadir cuenta",
    remove: "Quitar fila",
    balanced: "Debe y Haber cuadran",
  },
  template: {
    title: "Formato del archivo",
    help: "Usa punto o coma como separador decimal, sin separador de miles. Escribe las fechas en formato YYYY-MM-DD y conserva los nombres de las columnas en inglés.",
    trialBalance: "Descargar plantilla del balance",
    openItems: "Descargar plantilla de partidas abiertas",
  },
  preview: {
    label: "Resultado de la revisión",
    ready: "Listo para contabilizar",
    notReady: "Corrige estos errores antes de contabilizar",
    alreadyApplied:
      "Esta importación ya está contabilizada. Si vuelves a contabilizarla, se mostrará la importación existente.",
    accounts: "Cuentas",
    items: "Partidas abiertas",
    totals: "Totales",
    debit: "Debe",
    credit: "Haber",
    difference: "Diferencia",
    accountCode: "Cuenta",
    accountName: "Nombre",
    type: "Tipo",
    partner: "Tercero",
    partnerMatched: "Vinculado a un contacto existente",
    partnerNew:
      "Sin contacto coincidente: el nombre se conserva en el documento",
    documentNumber: "Número",
    issueDate: "Emisión",
    dueDate: "Vencimiento",
    openAmount: "Pendiente",
    functionalAmount: "En moneda de la empresa",
    exchangeRate: "Cambio",
    receivable: "Cuentas a cobrar",
    payable: "Cuentas a pagar",
    ledger: "Balance de sumas y saldos",
    itemsTotal: "Partidas abiertas",
    row: "Fila",
    importKey: "Clave de importación",
  },
  itemType: {
    INVOICE: "Factura de cliente",
    BILL: "Factura de proveedor",
  },
  receipt: {
    label: "Saldos de apertura contabilizados",
    help: "El asiento de apertura está contabilizado. Las partidas abiertas se cobran, pagan, concilian y reclaman como cualquier otro documento.",
    entry: "Asiento de apertura",
    invoices: "Facturas de clientes",
    bills: "Facturas de proveedores",
    alreadyApplied: "Ya contabilizado: esta es la importación existente.",
  },
  imports: {
    label: "Importaciones",
    empty: "Esta empresa aún no tiene saldos de apertura contabilizados.",
    goLive: "Fecha de arranque",
    entry: "Asiento de apertura",
    reversal: "Asiento de anulación",
    documents: "Documentos",
    debitTotal: "Total debe",
    reason: "Diferencia aceptada",
  },
  status: {
    posted: "Contabilizado",
    reversed: "Anulado",
  },
  result: {
    label: "Anulación",
    help: "El asiento de apertura y los documentos importados están anulados. Puedes repetir la importación.",
    entry: "Asiento de anulación",
    voidedInvoices: "Facturas anuladas",
    removedBills: "Facturas de proveedor anuladas",
  },
  importId: "Importación",
  reverseConfirm: "Anular esta importación",
  reverseWarning:
    "Se revertirá el asiento de apertura y se anularán todas las facturas importadas.",
  issues: {
    amount:
      "Importe no válido: debe ser un número no negativo con dos decimales como máximo.",
    unknownAccount: "Este código de cuenta no existe en el plan de cuentas.",
    notPostable:
      "Es una cuenta de agrupación o está inactiva. Elige una cuenta de detalle.",
    emptyTrialBalance: "El balance necesita al menos dos cuentas con saldo.",
    unbalanced: "El total del debe no cuadra con el total del haber.",
    itemType: "El tipo debe ser INVOICE o BILL.",
    itemFields:
      "El nombre del tercero y el número de documento son obligatorios.",
    itemDate:
      "La fecha de emisión debe ser válida y anterior a la fecha de arranque. El vencimiento debe ser válido o quedar vacío.",
    itemCurrency: "Esta moneda no está admitida.",
    itemRate:
      "No hay tipo de cambio para esta moneda el día anterior al arranque. Añade una columna exchangeRate.",
    itemDuplicate: "El mismo documento aparece dos veces en el archivo.",
    itemAccount:
      "El accountCode no es una cuenta de clientes (facturas) o de proveedores (facturas recibidas) en la que se pueda contabilizar.",
    itemAccountRequired:
      "El balance reparte los saldos de clientes o proveedores entre varias cuentas. Añade una columna accountCode e indica la cuenta de cada partida.",
    itemExists: "Ya existe un documento con este número en la empresa.",
    receivableMismatch:
      "Las facturas de clientes pendientes no cuadran con el saldo de clientes del balance.",
    payableMismatch:
      "Las facturas de proveedores pendientes no cuadran con el saldo de proveedores del balance.",
    reasonRequired: "Indica el motivo por el que aceptas la diferencia.",
    noReceivableAccount:
      "El plan de cuentas no tiene ninguna cuenta de clientes de detalle.",
    noPayableAccount:
      "El plan de cuentas no tiene ninguna cuenta de proveedores de detalle.",
    noOpenPeriod:
      "No hay ningún periodo contable abierto en la fecha de arranque. Abre primero el periodo correspondiente.",
    alreadyImported:
      "Esta empresa ya tiene saldos de apertura contabilizados. Anula primero esa importación.",
  },
  errors: {
    validation: "Revisa los campos marcados.",
    format:
      "No se pudo leer la tabla. Revisa la fila de encabezado y los separadores.",
    forbidden:
      "Solo los propietarios, administradores y contables de la empresa pueden contabilizar saldos de apertura.",
    notFound: "Esta importación de saldos de apertura no existe.",
    conflict:
      "Los saldos de apertura cambiaron mientras tanto. Revísalos de nuevo.",
    server:
      "No se pudieron procesar los saldos de apertura. Inténtalo de nuevo.",
    confirm: "Confirma que revisaste la vista previa.",
    notReady:
      "La importación tiene problemas pendientes. Revísela de nuevo y corríjalos.",
    posting:
      "No se pudo contabilizar el asiento. Revisa las cuentas y el periodo contable.",
    alreadyReversed: "Esta importación ya está anulada.",
    hasPayments:
      "Al menos un documento importado tiene un cobro, un pago o un abono. Anula primero ese movimiento.",
    unsaved: "Tienes cambios sin guardar.",
  },
};
