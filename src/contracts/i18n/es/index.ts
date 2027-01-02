import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    profitabilityContracts: "Beneficio por contrato",
    profitabilityMargin: "Margen de los contratos",
    profitabilityCost: "Coste de los contratos",
    profitabilityRevenue: "Ingresos por contratos",
    priceCheckDifferences: "Facturas que difieren del contrato",
    priceCheckAudit: "Estado de los precios de contrato",
  },
  figures: {
    title: "Datos de contratos",
    monthlyOutgoingCosts: "Costes mensuales de proveedores",
    monthlyScope:
      "Los totales corresponden a toda tu empresa. La búsqueda y los filtros no los cambian.",
    description:
      "Compromisos mensuales con proveedores en la moneda de cada contrato. Los contratos activos y los borradores se muestran por separado. Se omiten los contratos finalizados.",
    active: "Contratos activos",
    draft: "Borradores de contratos",
    activeMissing: "Activos sin importe",
    draftMissing: "Borradores sin importe",
    range: "Periodo",
  },
  enums: {
    kind: {
      customer: "Contrato con cliente",
      vendor: "Contrato con proveedor",
    },
    status: {
      draft: "Borrador",
      active: "En vigor",
      expired: "Vencido",
      terminated: "Rescindido",
    },
    action: {
      activate: "Firmar y activar",
      renew: "Renovar",
      terminate: "Rescindir",
    },
    milestoneStatus: {
      open: "Abierto",
      done: "Cumplido",
      invoiced: "Facturado",
      cancelled: "Cancelado",
    },
    milestoneAction: {
      complete: "Marcar como cumplido",
      invoice: "Crear factura",
      cancel: "Cancelar",
      reopen: "Reabrir",
    },
    documentType: {
      invoice: "Factura",
      bill: "Factura de proveedor",
    },
    documentState: {
      draft: "Borrador",
      open: "Pendiente",
      paid: "Pagada",
      disputed: "En disputa",
      cancelled: "Anulada",
    },
    expiry: {
      openEnded: "Sin fecha de fin",
      running: "Vigente",
      actNow: "Requiere decisión",
      noticePassed: "Plazo de preaviso vencido",
      ended: "Finalizado",
    },
    deviation: {
      above: "Por encima del precio pactado",
      below: "Por debajo del precio pactado",
      notInContract: "No figura en el contrato",
    },
  },
  tags: {
    contracts: "contratos",
  },
  revisions: {
    created: "Borrador de contrato creado",
    activated: "Firmado y activado",
    termsChanged: "Condiciones o precios modificados",
    renewed: "Renovado",
    autoRenewed: "Prorrogado automáticamente",
    expired: "Vencido",
    terminated: "Rescindido",
  },
  fields: {
    monthlyAmount: "Importe mensual",
    search: "Buscar contratos",
    companyId: "Empresa",
    kind: "Tipo",
    status: "Estado",
    needsAction: "Solo contratos pendientes de decisión",
    needsActionHint:
      "El plazo para comunicar la baja está a punto de vencer o ya ha vencido.",
    contracts: "Contratos",
    contractNumber: "Número",
    title: "Nombre",
    titlePlaceholder: "p. ej. Hosting y soporte 2027",
    partner: "Cliente o proveedor",
    partnerHint: "El cliente o proveedor con el que firmas el contrato.",
    project: "Proyecto",
    projectHint:
      "Opcional. Sus horas, costes y facturas se imputan a este contrato.",
    startDate: "Fecha de inicio",
    endDate: "Fecha de fin",
    endDateHint: "Déjalo vacío si el contrato es indefinido.",
    openEnded: "Indefinido",
    datePlaceholder: "YYYY-MM-DD",
    noticeDays: "Preaviso (días)",
    noticeDaysHint:
      "Con cuántos días de antelación al fin hay que comunicar la rescisión.",
    noticeDeadline: "Fecha límite de preaviso",
    reminderDays: "Avisarme (días antes del plazo)",
    reminderDaysHint:
      "Los propietarios y administradores recibirán el aviso con esta antelación.",
    autoRenew: "Prórroga automática",
    autoRenewHint:
      "Si nadie lo rescinde a tiempo, el contrato se prorroga otro periodo.",
    renewalMonths: "Duración de la prórroga (meses)",
    currency: "Moneda",
    currencyHint: "Si lo dejas en blanco, se usa la moneda de tu empresa.",
    totalValue: "Importe del contrato",
    totalValueHint:
      "Importe total pactado para toda la vigencia del contrato, si procede.",
    tolerance: "Margen de tolerancia de precio (%)",
    toleranceHint:
      "Solo se señalan los precios facturados que se desvían del precio pactado más allá de este margen.",
    terms: "Condiciones",
    termsHint:
      "Cláusulas clave: alcance, niveles de servicio, condiciones de pago.",
    prices: "Precios pactados",
    item: "Concepto",
    unit: "Unidad",
    unitPrice: "Precio unitario",
    product: "Producto",
    milestones: "Hitos",
    milestoneTitle: "Hito",
    dueDate: "Fecha prevista",
    amount: "Importe",
    amountHint: "Importe neto que se factura al alcanzar el hito.",
    documents: "Facturas emitidas y recibidas",
    revisions: "Historial",
    expiry: "Plazo",
    version: "Versión",
    owner: "Responsable",
    action: "Acción",
    newEndDate: "Nueva fecha de fin",
    newEndDateHint:
      "Si lo dejas en blanco, la prórroga se añade a la fecha de fin actual.",
    effectiveDate: "Finaliza el",
    effectiveDateHint: "Si lo dejas en blanco, el contrato termina hoy.",
    note: "Nota",
    noteHint: "Indica el motivo si vas a rescindir el contrato.",
    taxRate: "Tipo de IVA (%)",
    taxRateHint: "Vacío = tipo general de tu país.",
    invoice: "Factura",
    bill: "Factura de proveedor",
    from: "Desde",
    to: "Hasta",
  },
  list: {
    title: "Contratos",
    titleShort: "Contratos",
    description:
      "Todos los contratos con clientes y proveedores, con su fecha de fin, plazo de preaviso e importe.",
    success: "Contratos cargados",
    new: "Nuevo contrato",
    open: "Abrir",
    empty: "Aún no hay contratos",
    emptyMessage:
      "Añade tu primer contrato y te avisaremos antes de que venza el preaviso.",
    active: "Contratos en vigor",
    actNow: "Pendientes de decisión",
    noticeBy: "Avisar antes de que termine el {{date}}",
    openEnded: "Indefinido",
    customers: "Con clientes",
    suppliers: "Con proveedores",
  },
  create: {
    moreDetails: "Otros datos del contrato",
    draftSaved: "Contrato guardado como borrador",
    openContract: "Abrir contrato",
    noDeadline:
      "Sin fecha de finalización, no hay un último día para avisar de la cancelación.",
    savedAmount: "Importe mensual: {{amount}}.",
    savedDeadline: "Avisa de la cancelación antes de que termine el {{date}}.",
    title: "Nuevo contrato",
    titleShort: "Nuevo contrato",
    description:
      "Indica con quién firmas el contrato, cuánto dura y qué habéis pactado. Quedará en borrador hasta que lo firme un propietario o administrador.",
    success: "Borrador de contrato creado",
    submit: "Guardar borrador",
    next: "Ábrelo para firmarlo y activarlo.",
    who: "Partes y objeto del contrato",
    term: "Vigencia y preaviso",
    money: "Importe y condiciones",
    addPrice: "Añadir precio",
    addMilestone: "Añadir hito",
    remove: "Quitar",
  },
  detail: {
    title: "Contrato",
    titleShort: "Contrato",
    description:
      "Consulta las condiciones, los precios pactados, los hitos, las facturas vinculadas y la rentabilidad del contrato.",
    success: "Contrato cargado",
    signed: "Firmado",
    renewsEvery: "Cada {{months}} meses",
    noRenewal: "No",
    autoRenewWarning:
      "Si no lo rescindes antes de esa fecha, se prorroga otro periodo.",
    endWarning: "Decide antes del vencimiento si lo renuevas.",
    noPricesHint:
      "Introduce los precios pactados en «Cambiar condiciones» para comprobar si coinciden con los de las facturas.",
    noMilestonesHint:
      "Añade las entregas y los pagos parciales que quieras seguir.",
    noDocumentsHint:
      "Vincula las facturas emitidas y recibidas de este contrato para ver su beneficio.",
    overdue: "vencido",
    linkBill: "Vincular factura de proveedor",
    total: "Total",
    customer: "Cliente",
    supplier: "Proveedor",
    result: "Resultado",
  },
  status: {
    title: "Firmar, renovar o rescindir",
    titleShort: "Estado del contrato",
    description:
      "Firma el contrato para activarlo, amplía su vigencia al renovarlo o indica el motivo de la rescisión.",
    success: "Contrato actualizado",
    submit: "Aplicar",
  },
  terms: {
    title: "Cambiar condiciones",
    titleShort: "Cambiar condiciones",
    description:
      "Cambia fechas, preaviso, importe o precios. En un contrato firmado se crea una versión nueva y la anterior queda en el historial.",
    success: "Condiciones guardadas",
    submit: "Guardar condiciones",
    pricesHint:
      "Esta lista sustituye todos los precios pactados. Para retirar un precio, elimina su línea.",
    noteHint: "Qué ha cambiado y por qué, p. ej. actualización según IPC.",
  },
  milestoneAdd: {
    title: "Añadir hito",
    titleShort: "Añadir hito",
    description: "Una entrega o un pago parcial. Puedes indicar un importe.",
    success: "Hito añadido",
    submit: "Añadir hito",
  },
  milestone: {
    title: "Actualizar hito",
    titleShort: "Hito",
    description:
      "Márcalo como cumplido, factúralo, cancélalo o reábrelo. Al facturarlo se crea un borrador de factura para el cliente.",
    actionHint:
      "Si el hito tiene importe y el contrato es con un cliente, puedes crear una factura. Si el contrato es con un proveedor, vincula su factura.",
    success: "Hito actualizado",
    submit: "Aplicar",
    invoiceNumber: "Borrador de factura",
    invoiceNext: "Revísalo en Facturación y envíalo.",
  },
  documents: {
    title: "Vincular factura",
    titleShort: "Vincular factura",
    description:
      "Las facturas vinculadas se tienen en cuenta al calcular los ingresos y costes del contrato y al comprobar los precios pactados.",
    success: "Vínculos actualizados",
    submit: "Guardar",
    invoiceHint: "Una factura emitida al cliente de este contrato.",
    billHint:
      "Una factura de proveedor. En un contrato con cliente cuenta como coste directo.",
    milestoneHint: "Si la factura corresponde a un hito, selecciónalo aquí.",
    unlink: "Quitar vínculo",
    linkedCount: "Documentos vinculados",
  },
  profitability: {
    title: "Rentabilidad de contratos",
    titleShort: "Rentabilidad",
    description:
      "Ingresos, costes y margen por contrato en la moneda de tu empresa. Los ingresos son las facturas pendientes y pagadas menos las rectificativas; los costes, las facturas de proveedor vinculadas más las horas registradas en el proyecto vinculado.",
    success: "Rentabilidad calculada",
    revenue: "Ingresos",
    cost: "Costes",
    billCost: "Facturas de proveedor",
    labourCost: "Horas",
    margin: "Margen",
    marginRate: "Margen %",
    remaining: "Pendiente de facturar",
    emptyMessage: "Ningún contrato coincide con el filtro.",
    incomplete: "Faltan algunos datos",
    incompleteDetail:
      "{{documents}} documentos en moneda extranjera no tienen tipo de cambio contabilizado y {{hours}} horas no tienen coste por hora. Quedan fuera del cálculo.",
  },
  priceCheck: {
    title: "Control de precios pactados",
    titleShort: "Control de precios",
    description:
      "Detecta las líneas de factura con precios distintos a los pactados. Revisa las facturas vinculadas y las demás facturas del cliente o proveedor durante la vigencia del contrato.",
    success: "Precios revisados",
    overpaid: "Proveedores por encima del contrato",
    underbilled: "Clientes por debajo del contrato",
    differences: "Diferencias de precio",
    empty: "Sin diferencias de precio",
    emptyMessage: "Todas las líneas revisadas coinciden con el precio pactado.",
    auditHint:
      "También puedes revisar estas diferencias en Contabilidad y cerrar cada una con una nota.",
    document: "Documento",
    date: "Fecha",
    deviation: "Diferencia",
    agreed: "Pactado",
    billed: "Facturado",
    ratio: "Desviación",
    impact: "Efecto",
    notLinked: "sin vincular",
  },
  expiry: {
    title: "Plazos de contratos",
    titleShort: "Plazos",
    description:
      "Avisa a los responsables antes de que venza el preaviso, prorroga los contratos con prórroga automática y cierra los vencidos. Se ejecuta cada mañana.",
    taskDescription:
      "A diario: avisar antes del fin del preaviso y renovar o dar por vencidos los contratos.",
    success: "Revisión de plazos terminada",
    submit: "Ejecutar ahora",
    companyHint: "Vacío = todas las empresas.",
    asOf: "Fecha de referencia",
    asOfHint: "Vacío = hoy.",
    dryRun: "Simulación",
    dryRunHint: "Muestra qué pasaría sin cambiar nada.",
    checked: "Contratos revisados",
    reminded: "Avisos",
    renewed: "Renovados",
    expired: "Vencidos",
    notifications: "Notificaciones enviadas",
    steps: "Resultado",
    nothing: "Nada pendiente",
    nothingHint:
      "Ningún contrato ha llegado a una fecha de aviso, prórroga o fin.",
    outcome: {
      remind: "Aviso enviado",
      renew: "Renovado",
      expire: "Vencido",
    },
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan algunos valores o no son válidos.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para trabajar con contratos.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Tu rol en esta empresa no lo permite.",
    },
    notFound: {
      title: "No encontrado",
      description: "Este contrato no existe o pertenece a otra empresa.",
    },
    server: {
      title: "Error del servidor",
      description: "Algo ha fallado por nuestra parte. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ha ocurrido algo inesperado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Primero guarda o descarta los cambios.",
    },
    conflict: {
      title: "Ahora no es posible",
      description:
        "Alguien ha cambiado el contrato mientras tanto. Recarga e inténtalo de nuevo.",
    },
    endBeforeStart: "La fecha de fin es anterior a la de inicio.",
    renewalNeedsEnd:
      "La prórroga automática necesita una fecha de fin y una duración de prórroga en meses.",
    partnerNotFound: "Este contacto no pertenece a la empresa.",
    projectNotFound: "Este proyecto no pertenece a la empresa.",
    signRole:
      "Solo propietarios y administradores pueden firmar, renovar, rescindir o cambiar condiciones ya firmadas.",
    onlyDraftActivates: "Solo se puede firmar un borrador.",
    endPassed: "La fecha de fin ya ha pasado. Cambia primero las condiciones.",
    onlyRunningRenews: "Solo se pueden renovar contratos en vigor o vencidos.",
    openEndedRenew: "Un contrato indefinido no necesita renovación.",
    newEndTooEarly:
      "La nueva fecha de fin debe ser posterior a la actual y no puede estar en el pasado.",
    alreadyEnded: "Este contrato ya ha finalizado.",
    reasonRequired: "Indica por qué termina el contrato.",
    vendorMilestoneBill:
      "Vincula la factura de proveedor que corresponda a este hito.",
    invoiceNeedsActive: "Firma el contrato antes de facturar hitos.",
    milestoneNeedsAmount: "Indica el importe del hito antes de facturarlo.",
    currencyNotInvoiceable: "No se pueden emitir facturas en esta moneda.",
    milestoneNotOpen: "Este hito ya está facturado o cancelado.",
    milestoneInvoiced:
      "Este hito está facturado. Quita primero el vínculo con la factura.",
    pickOneDocument:
      "Elige una factura emitida o una factura de proveedor, no ambas.",
    invoiceOnVendorContract:
      "Para este contrato, vincula una factura de proveedor. Las facturas emitidas se vinculan a contratos con clientes.",
    documentNotFound: "Este documento no pertenece a la empresa.",
    otherPartner: "Este documento es de otro cliente o proveedor.",
    linkedElsewhere: "Este documento ya está vinculado a otro contrato.",
  },
};
