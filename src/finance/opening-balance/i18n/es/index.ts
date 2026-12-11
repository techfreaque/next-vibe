import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Saldos de apertura",
  title: "Saldos de apertura",
  description:
    "Traiga los saldos y las facturas pendientes de su sistema anterior. Un único asiento de apertura en la fecha de arranque y las partidas abiertas listas para cobrar o pagar.",
  previewTitle: "Revisar saldos de apertura",
  previewDescription:
    "Contrasta el balance de sumas y saldos y las partidas abiertas con su plan de cuentas. No se guarda nada.",
  applyTitle: "Contabilizar saldos de apertura",
  applyDescription:
    "Contabiliza el asiento de apertura y crea de una vez las facturas pendientes de clientes y proveedores.",
  reverseTitle: "Anular saldos de apertura",
  reverseDescription:
    "Retrocede el asiento de apertura y anula las facturas importadas. Solo es posible mientras ninguna tenga cobros o pagos.",
  company: "Empresa",
  goLiveDate: "Fecha de arranque",
  goLiveHelp:
    "Primer día en que se contabiliza en este sistema. El balance de sumas y saldos recoge los saldos al cierre del día anterior.",
  trialBalance: "Balance de sumas y saldos",
  trialBalanceHelp:
    "Una fila por cuenta: accountCode, debit, credit. CSV separado por coma, punto y coma o tabulador, o un array JSON.",
  openItems: "Facturas pendientes de clientes y proveedores",
  openItemsHelp:
    "Facturas de clientes y de proveedores sin pagar el día anterior al arranque. Déjelo vacío si no hay ninguna.",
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
    help: "Introduzca el saldo de cada cuenta del día anterior al inicio. Bancos, clientes y otros activos suelen ir al Debe; préstamos, proveedores y patrimonio al Haber. Ambas columnas deben sumar lo mismo.",
    account: "Cuenta",
    chooseAccount: "Elija una cuenta",
    noAccounts:
      "Aún no hay cuentas imputables. Configure primero su plan de cuentas.",
    addRow: "Añadir cuenta",
    remove: "Quitar fila",
    balanced: "Debe y Haber cuadran",
  },
  template: {
    title: "Formato del archivo",
    help: "Separador decimal . o , sin separador de miles. Fechas en formato YYYY-MM-DD. Mantenga los nombres de columna en inglés.",
    trialBalance: "Descargar plantilla del balance",
    openItems: "Descargar plantilla de partidas abiertas",
  },
  preview: {
    label: "Resultado de la revisión",
    ready: "Listo para contabilizar",
    notReady: "Corrija los problemas indicados antes de contabilizar",
    alreadyApplied:
      "Esta misma importación ya está contabilizada. Si vuelve a contabilizarla, obtendrá la importación existente.",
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
    help: "El asiento de apertura está anulado y los documentos importados también. Puede importar de nuevo.",
    entry: "Asiento de anulación",
    voidedInvoices: "Facturas anuladas",
    removedBills: "Facturas de proveedor anuladas",
  },
  importId: "Importación",
  reverseConfirm: "Anular esta importación",
  reverseWarning:
    "Se retrocederá el asiento de apertura y se anularán todas las facturas importadas.",
  issues: {
    amount:
      "Importe no válido: debe ser un número no negativo con dos decimales como máximo.",
    unknownAccount: "Este código de cuenta no existe en el plan de cuentas.",
    notPostable:
      "Es una cuenta de agrupación o inactiva. Contabilice en una cuenta de detalle.",
    emptyTrialBalance: "El balance necesita al menos dos cuentas con saldo.",
    unbalanced: "El total del debe no cuadra con el total del haber.",
    itemType: "El tipo debe ser INVOICE o BILL.",
    itemFields:
      "El nombre del tercero y el número de documento son obligatorios.",
    itemDate:
      "La fecha de emisión debe ser válida y anterior a la fecha de arranque. El vencimiento debe ser válido o quedar vacío.",
    itemCurrency: "Esta moneda no está admitida.",
    itemRate:
      "No hay tipo de cambio para esta moneda el día anterior al arranque. Añada una columna exchangeRate.",
    itemDuplicate: "El mismo documento aparece dos veces en el archivo.",
    itemAccount:
      "El accountCode no es una cuenta de clientes (facturas) o de proveedores (facturas recibidas) en la que se pueda contabilizar.",
    itemAccountRequired:
      "El balance reparte los saldos de clientes o proveedores en más de una cuenta. Añada una columna accountCode e indique la cuenta de cada partida.",
    itemExists: "Ya existe un documento con este número en la empresa.",
    receivableMismatch:
      "Las facturas de clientes pendientes no cuadran con el saldo de clientes del balance.",
    payableMismatch:
      "Las facturas de proveedores pendientes no cuadran con el saldo de proveedores del balance.",
    reasonRequired: "Indique el motivo al aceptar una diferencia.",
    noReceivableAccount:
      "El plan de cuentas no tiene ninguna cuenta de clientes de detalle.",
    noPayableAccount:
      "El plan de cuentas no tiene ninguna cuenta de proveedores de detalle.",
    noOpenPeriod:
      "No hay ningún periodo contable abierto en la fecha de arranque. Abra uno primero.",
    alreadyImported:
      "Esta empresa ya tiene saldos de apertura contabilizados. Anule primero esa importación.",
  },
  errors: {
    validation: "Revise los campos marcados.",
    format:
      "No se ha podido leer la tabla. Revise la fila de encabezado y los separadores.",
    forbidden:
      "Solo los propietarios, administradores y contables de la empresa pueden contabilizar saldos de apertura.",
    notFound: "Esta importación de saldos de apertura no existe.",
    conflict:
      "Los saldos de apertura han cambiado mientras tanto. Revíselos de nuevo.",
    server:
      "No se han podido procesar los saldos de apertura. Inténtelo de nuevo.",
    confirm: "Confirme que ha revisado la vista previa.",
    notReady:
      "La importación tiene problemas pendientes. Revísela de nuevo y corríjalos.",
    posting:
      "No se ha podido contabilizar el asiento. Revise las cuentas y el periodo contable.",
    alreadyReversed: "Esta importación ya está anulada.",
    hasPayments:
      "Al menos un documento importado tiene un cobro, pago o abono. Anúlelos primero.",
    unsaved: "Tiene cambios sin guardar.",
  },
};
