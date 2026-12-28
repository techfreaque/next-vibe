import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    intercompany: "Intragrupo",
  },
  fields: {
    companyId: "Empresa",
    partnerCompanyId: "Empresa vinculada",
    partnerCompanyIdHint: "Otra empresa del mismo propietario.",
    receivableAccountId: "Deudor del grupo",
    receivableAccountIdHint:
      "Cuenta de activo para lo que la empresa vinculada debe a esta empresa.",
    payableAccountId: "Acreedor del grupo",
    payableAccountIdHint:
      "Cuenta de pasivo para lo que esta empresa debe a la vinculada. Puede ser la misma cuenta de compensación.",
    currency: "Moneda",
    date: "Fecha",
    datePlaceholder: "AAAA-MM-DD",
    amount: "Importe",
    description: "Concepto",
    offsetAccountId: "Contrapartida (esta empresa)",
    partnerOffsetAccountId: "Contrapartida (vinculada)",
    transactionId: "Asiento intragrupo",
    from: "Desde",
    asOf: "A fecha de",
  },
  links: {
    title: "Empresas vinculadas",
    titleShort: "Empresas vinculadas",
    description:
      "Asigna a cada otra empresa del mismo propietario una cuenta deudora y una acreedora. Un asiento entre dos empresas necesita la asignación en ambos lados.",
    success: "Empresas cargadas",
    partners: "Empresas vinculadas",
    show: "Ver empresas",
    empty: "No hay otra empresa de este propietario",
    emptyHint:
      "La contabilidad intragrupo necesita al menos dos empresas del mismo propietario en las que seas miembro.",
    state: "Estado",
    notMapped: "Sin asignar",
    ready: "Lista",
    partnerMissing: "Falta el lado de la vinculada",
    edit: "Asignar cuentas",
  },
  linkSave: {
    title: "Asignar una empresa vinculada",
    titleShort: "Asignación",
    description:
      "Elige las cuentas del plan contable de esta empresa que recogen el saldo con la vinculada.",
    success: "Asignación guardada",
    submit: "Guardar asignación",
  },
  post: {
    title: "Asiento intragrupo",
    titleShort: "Nuevo asiento intragrupo",
    description:
      "Contabiliza las dos empresas a la vez: esta empresa registra un derecho de cobro y la vinculada una deuda. O se contabilizan ambos asientos o ninguno.",
    success: "Ambas empresas contabilizadas",
    submit: "Contabilizar ambas",
    companyHint: "La empresa que factura o presta.",
    partnerHint: "La empresa que debe el importe.",
    amountHint: "Importe positivo en la moneda del asiento.",
    currencyHint: "Vacío significa la moneda de esta empresa.",
    descriptionHint: "Aparece en ambos asientos.",
    offsetHint: "Cuenta de ingresos, banco u otra de esta empresa.",
    partnerOffsetHint: "Cuenta de gastos, banco u otra de la vinculada.",
    companyEntry: "Asiento en esta empresa",
    partnerEntry: "Asiento en la vinculada",
    entryDescription: "Intragrupo {{partner}}: {{text}}",
    sectionCompanies: "Empresas",
    sectionAmount: "Importe",
    sectionAccounts: "Contrapartidas",
  },
  list: {
    title: "Asientos intragrupo",
    titleShort: "Asientos intragrupo",
    description:
      "Todos los asientos espejo de esta empresa con sus vinculadas, del más reciente al más antiguo.",
    success: "Asientos cargados",
    transactions: "Asientos",
    show: "Ver asientos",
    empty: "Aún no hay asientos intragrupo",
    emptyHint: "Crea uno con «Nuevo asiento intragrupo».",
    direction: {
      receivable: "A cobrar",
      payable: "A pagar",
    },
    directionLabel: "Lado",
    entry: "Asiento",
    reversed: "Anulado",
    otherCompany: "Otra empresa",
  },
  reverse: {
    title: "Anular un asiento intragrupo",
    titleShort: "Anular",
    description:
      "Anula los dos asientos de una operación espejo en un solo paso.",
    success: "Ambos asientos anulados",
    submit: "Anular ambos asientos",
    dateHint:
      "Vacío significa hoy. Debe caer en un periodo abierto en ambas empresas.",
    entryDescription: "Anulación: {{text}}",
    which: "Asiento",
    choose: "Elija un asiento",
    noneTitle: "No hay nada que anular",
    noneBody:
      "Esta empresa no tiene ningún asiento abierto con otra de sus empresas.",
  },
  elimination: {
    title: "Eliminación intragrupo",
    titleShort: "Eliminación",
    description:
      "Para la consolidación: comprueba que cada par de empresas coincide en su saldo y lista los ajustes que eliminan saldos, ingresos y gastos intragrupo.",
    success: "Eliminación lista",
    show: "Ver eliminación",
    companyHint:
      "Cualquier empresa del grupo. Se incluyen todas las empresas del mismo propietario que puedes abrir.",
    fromHint:
      "Inicio del periodo para ingresos y gastos. Vacío significa 1 de enero.",
    asOfHint: "Fecha de los saldos. Vacío significa hoy.",
    companies: "Empresas",
    hiddenCompanies: "Empresas sin acceso",
    pairs: "Saldos por par de empresas",
    balanceLines: "Eliminar saldos",
    resultLines: "Eliminar ingresos y gastos",
    openDifferences: "Diferencias abiertas",
    noLines: "Nada que eliminar",
    noLinesHint: "No hay importes intragrupo en este periodo.",
    debit: "Debe",
    credit: "Haber",
    account: "Cuenta",
    differences: "{{count}} pares de empresas no cuadran",
    allMatched: "Todos los pares de empresas cuadran",
    scope: "{{count}} empresas, de {{from}} a {{asOf}}",
    hidden:
      "Empresas de este propietario que quedan fuera porque no eres miembro: {{count}}",
    noPairs: "No hay pares asignados",
    noPairsHint: "Asigna primero las empresas vinculadas.",
    pair: "Empresas",
    companyView: "Primera empresa",
    partnerView: "Segunda empresa",
    difference: "Diferencia",
    status: {
      matched: "Cuadra",
      mismatch: "Diferencia",
      linkMissing: "Un lado sin asignar",
      currency: "Monedas distintas",
    },
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o no son válidos.",
    },
    network: {
      title: "Problema de conexión",
      description: "La solicitud no llegó al servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para usar la contabilidad intragrupo.",
    },
    forbidden: {
      title: "Sin permiso",
      description: "No eres miembro de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "Este asiento intragrupo no existe.",
    },
    server: {
      title: "Error intragrupo",
      description: "No se pudo completar la solicitud. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Algo salió mal",
      description: "Se produjo un error inesperado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta tus cambios primero.",
    },
    conflict: {
      title: "Cambiado mientras tanto",
      description: "Otra persona lo cambió. Recarga e inténtalo de nuevo.",
    },
    partnerNotInGroup:
      "La vinculada debe ser otra empresa del mismo propietario en la que seas miembro.",
    accountNotInCompany:
      "Ambas cuentas deben ser cuentas activas y de movimiento de esta empresa.",
    receivableNotAsset: "La cuenta deudora debe ser de activo.",
    payableNotBalance: "La cuenta acreedora debe ser de pasivo o de activo.",
    bookBoth:
      "Necesitas permisos de propietario, administrador o contable en ambas empresas.",
    linkMissing: "Asigna primero las cuentas intragrupo en {{company}}.",
    offsetNotInCompany:
      "La contrapartida debe ser una cuenta activa y de movimiento de {{company}}.",
    noOpenPeriod: "{{company}} no tiene un periodo abierto para {{date}}.",
    noOpenPeriodPlain:
      "Una de las empresas no tiene un periodo abierto para {{date}}.",
    postFailed:
      "No se pudieron contabilizar los asientos. Revisa las cuentas y el tipo de cambio.",
    alreadyReversed: "Este asiento ya está anulado.",
    fromAfterAsOf:
      "La fecha de inicio no puede ser posterior a la de los saldos.",
  },
};
