import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    requisitionStatus: {
      submitted: "Pendiente de aprobación",
      approved: "Aprobada",
      rejected: "Rechazada",
      sourcing: "Pidiendo presupuestos",
      ordered: "Pedida",
      cancelled: "Cancelada",
    },
    requisitionDecision: {
      approve: "Aprobar",
      reject: "Rechazar",
      cancel: "Retirar la solicitud",
    },
    convertTarget: {
      order: "Pedido de compra",
      rfq: "Solicitud de presupuesto",
    },
    rfqStatus: {
      open: "Abierta",
      awarded: "Adjudicada",
      cancelled: "Cancelada",
    },
    rfqVendorStatus: {
      invited: "Invitado",
      quoted: "Presupuesto recibido",
      declined: "Ha declinado",
    },
    vendorRating: {
      good: "Bueno",
      watch: "En observación",
      atRisk: "En riesgo",
      noData: "Datos insuficientes",
    },
  },
  tags: {
    purchasing: "compras",
    requisitions: "solicitudes de compra",
    rfqs: "presupuestos",
    performance: "evaluación de proveedores",
  },
  requisitions: {
    list: {
      title: "Solicitudes de compra",
      titleShort: "Solicitudes",
      description:
        "Qué quiere comprar el equipo, quién lo aprueba y en qué quedó.",
      success: "Solicitudes de compra cargadas",
      show: "Ver solicitudes",
      new: "Nueva solicitud",
      empty: "No hay solicitudes de compra",
      emptyMessage:
        "Las solicitudes aparecen aquí en cuanto alguien pide comprar algo.",
      open: "Abrir",
    },
    create: {
      title: "Nueva solicitud de compra",
      titleShort: "Nueva solicitud",
      description:
        "Indica qué necesitas y por qué. Un propietario o administrador la aprueba antes de pedir nada.",
      success: "Solicitud enviada",
      submit: "Enviar para aprobación",
      next: "Ahora decide un propietario o administrador.",
      what: "Qué necesitas",
      addLine: "Añadir artículo",
      removeLine: "Quitar artículo",
    },
    detail: {
      title: "Solicitud de compra",
      titleShort: "Solicitud",
      description: "Pida a un proveedor o pregunte antes precios a varios.",
      success: "Solicitud de compra cargada",
      toOrder: "Crear pedido de compra",
      toRfq: "Pedir presupuestos",
      openOrder: "Abrir pedido",
      openRfq: "Abrir solicitud de presupuesto",
      waiting:
        "Esperando a un propietario o administrador. No puedes aprobar tu propia solicitud.",
    },
    decide: {
      title: "Decidir sobre la solicitud",
      titleShort: "Decisión",
      description:
        "Aprueba o rechaza la solicitud. Si la rechazas, indica un motivo que el solicitante pueda leer.",
      success: "Decisión guardada",
      submit: "Guardar decisión",
    },
    convert: {
      title: "Convertir en pedido",
      titleShort: "Siguiente paso",
      description:
        "Pide ya a un proveedor, o compara antes los precios de varios.",
      success: "Creado",
      submit: "Crear",
      orderNext:
        "El pedido de compra es un borrador. Revísalo y envíalo al proveedor.",
      rfqNext:
        "Invita a proveedores e introduce sus precios a medida que respondan.",
    },
  },
  rfqs: {
    list: {
      title: "Solicitudes de presupuesto",
      titleShort: "Solicitudes de presupuesto",
      description:
        "Pide precios a varios proveedores, compara las respuestas y compra al mejor.",
      success: "Solicitudes de presupuesto cargadas",
      show: "Ver solicitudes de presupuesto",
      new: "Nueva solicitud de presupuesto",
      empty: "No hay solicitudes de presupuesto",
      emptyMessage: "Crea una o parte de una solicitud de compra aprobada.",
      open: "Abrir",
    },
    create: {
      title: "Nueva solicitud de presupuesto",
      titleShort: "Nueva solicitud de presupuesto",
      description:
        "Enumera lo que quieres presupuestar. Después invita a proveedores y registra cada respuesta.",
      success: "Solicitud de presupuesto creada",
      submit: "Crear solicitud de presupuesto",
      next: "Ahora invita a los proveedores.",
      what: "Qué hay que presupuestar",
      addLine: "Añadir artículo",
      removeLine: "Quitar artículo",
    },
    detail: {
      title: "Solicitud de presupuesto",
      titleShort: "Solicitud de presupuesto",
      description:
        "Proveedores invitados, sus respuestas y los precios de cada artículo.",
      success: "Solicitud de presupuesto cargada",
      invite: "Invitar proveedor",
      compare: "Ver comparación",
      compareAndAward: "Comparar y adjudicar",
      enterQuote: "Introducir presupuesto",
      updateQuote: "Actualizar presupuesto",
      noVendors:
        "Aún no has invitado a ningún proveedor. Invita al menos a dos para comparar precios.",
    },
    invite: {
      title: "Invitar proveedor",
      titleShort: "Proveedor",
      description:
        "Añade un proveedor a la solicitud de presupuesto. Envíale la lista de artículos como sueles hacerlo.",
      success: "Proveedor invitado",
      submit: "Invitar",
    },
    quote: {
      title: "Registrar presupuesto",
      titleShort: "Respuesta del proveedor",
      description:
        "Introduce los precios que te ha enviado el proveedor. Si vuelves a guardar, se sustituye la respuesta anterior.",
      success: "Presupuesto guardado",
      submit: "Guardar presupuesto",
    },
    compare: {
      title: "Comparación de presupuestos",
      titleShort: "Comparación",
      description:
        "Presupuestos completos y aún vigentes, ordenados por precio, plazo de entrega e historial del proveedor.",
      success: "Comparación cargada",
      recalculate: "Recalcular",
      award: "Adjudicar",
      awardTo: "Adjudicar a",
      expired: "vencido",
      partial: "{{count}} artículos con precio",
      noneComplete:
        "Ningún presupuesto cubre todavía todos los artículos, así que no se puede ordenar.",
      empty: "Aún no hay respuestas",
      emptyMessage:
        "Primero introduce los presupuestos de los proveedores en la solicitud de presupuesto.",
      changeWeights: "Cambiar qué cuenta más",
    },
    award: {
      title: "Adjudicar presupuesto",
      titleShort: "Adjudicación",
      description:
        "Crea un borrador de pedido de compra con los precios presupuestados y cierra la solicitud de presupuesto.",
      success: "Adjudicado",
      submit: "Adjudicar y crear pedido",
      next: "{{count}} precios guardados en la tarifa del proveedor.",
    },
  },
  performance: {
    title: "Rendimiento de proveedores",
    titleShort: "Evaluación de proveedores",
    description:
      "Si cada proveedor entrega a tiempo, sirve los pedidos completos, factura bien y responde a las solicitudes de presupuesto.",
    success: "Rendimiento de proveedores cargado",
    show: "Ver",
    editRules: "Reglas de puntuación",
    empty: "Sin actividad de proveedores",
    emptyMessage:
      "Las puntuaciones aparecen cuando en el periodo hay pedidos enviados, recibidos o facturados.",
    rulesSummary:
      "Puntualidad {{onTime}}, entregas completas {{fill}}, facturación {{bill}}, presupuestos {{response}}",
    thresholds:
      "En riesgo por debajo de {{atRisk}}, en observación por debajo de {{watch}}",
    filter: "Filtro",
  },
  rules: {
    title: "Reglas de puntuación de proveedores",
    titleShort: "Reglas",
    description:
      "Los pesos deciden cuánto cuenta cada criterio. Solo importa la proporción entre ellos.",
    success: "Reglas de puntuación guardadas",
    submit: "Guardar reglas",
    supplierSection: "Puntuación del proveedor",
    quoteSection: "Comparación de presupuestos",
  },
  fields: {
    companyId: "Empresa",
    status: "Estado",
    mine: "Solo mis solicitudes",
    requisitions: "Solicitudes de compra",
    requisitionNumber: "Solicitud",
    title: "Título",
    titlePlaceholder: "p. ej. Portátiles para el nuevo equipo de soporte",
    requestedBy: "Solicitado por",
    neededBy: "Necesario para",
    estimatedTotal: "Total estimado",
    result: "Resultado",
    justification: "Por qué hace falta",
    justificationHint: "Ayuda a quien aprueba a decidir rápido.",
    datePlaceholder: "AAAA-MM-DD",
    suggestedVendor: "Proveedor preferido",
    suggestedVendorHint: "Opcional. Se usa cuando la solicitud pasa a pedido.",
    currency: "Moneda",
    currencyHint: "Vacío usa la moneda de la empresa.",
    lines: "Artículos",
    item: "Artículo",
    quantity: "Cantidad",
    unit: "Unidad",
    estimatedUnitPrice: "Precio unitario estimado",
    product: "Producto",
    decidedBy: "Decidido por",
    decision: "Decisión",
    decisionNote: "Motivo",
    decisionNoteHint: "Obligatorio si rechazas.",
    target: "Siguiente paso",
    targetHint:
      "Un pedido de compra a un proveedor, o una solicitud de presupuesto a varios.",
    vendor: "Proveedor",
    vendorConvertHint:
      "Obligatorio para un pedido de compra. En una solicitud de presupuesto, se invita a este proveedor.",
    responseDue: "Plazo de respuesta",
    responseDueHint: "Último día para que respondan los proveedores.",
    documentNumber: "Número",
    rfqs: "Solicitudes de presupuesto",
    rfqNumber: "Solicitud de presupuesto",
    answers: "Respuestas",
    awardedVendor: "Adjudicado a",
    rfqNotes: "Notas para los proveedores",
    rfqNotesHint:
      "Dirección de entrega, especificaciones, todo lo que influya en el precio.",
    vendors: "Proveedores",
    vendorsHint:
      "IDs de los proveedores que se invitan ya. También puedes invitarlos más tarde.",
    invited: "Invitados",
    inviteHint: "Solo proveedores activos de esta empresa.",
    quoteVendorHint: "Un proveedor no invitado se añade automáticamente.",
    declined: "El proveedor ha declinado",
    declinedHint: "Márcalo si el proveedor no va a presupuestar.",
    validUntil: "Válido hasta",
    leadTimeDays: "Días de entrega",
    leadTimeHint: "Días desde el pedido hasta la entrega.",
    prices: "Precios unitarios",
    pricesHint:
      "Un precio por artículo. Deja vacío el artículo que el proveedor no haya presupuestado.",
    quoteNotes: "Notas",
    quoteTotal: "Total",
    quotedLines: "Artículos con precio",
    revision: "Revisión",
    priceWeight: "Precio",
    leadTimeWeight: "Plazo de entrega",
    performanceWeight: "Historial",
    weightHint: "Vacío usa las reglas de puntuación de la empresa.",
    weights: "Pesos",
    rankings: "Clasificación",
    bestPerLine: "Mejor precio por artículo",
    recommended: "Recomendado",
    score: "Puntuación",
    unitPrice: "Precio unitario",
    amount: "Importe",
    awardVendorHint: "El proveedor cuyo presupuesto gana.",
    savePrices: "Guardar precios en la tarifa",
    savePricesHint:
      "Los precios presupuestados de productos del catálogo pasan a ser los precios de este proveedor.",
    awardNote: "Nota",
    awardNoteHint:
      "Por qué ganó este proveedor. Se guarda en la solicitud de presupuesto.",
    pricesSaved: "Precios guardados",
    from: "Desde",
    fromHint: "Vacío equivale a los últimos doce meses.",
    to: "Hasta",
    vendorFilterHint: "Vacío muestra todos los proveedores con actividad.",
    series: "Por mes",
    rules: "Reglas de puntuación",
    period: "Periodo",
    thresholds: "Umbrales de valoración",
    rating: "Valoración",
    onTimeRate: "A tiempo",
    fillRate: "Completas",
    billAccuracyRate: "Facturas correctas",
    responseRate: "Presupuestos respondidos",
    avgLeadTimeDays: "Días medios de entrega",
    orders: "Pedidos / entregas",
    month: "Mes",
    deliveries: "Entregas",
    onTimeWeight: "Peso de la puntualidad",
    fillRateWeight: "Peso de las entregas completas",
    billAccuracyWeight: "Peso de la facturación correcta",
    responseWeight: "Peso de las respuestas a presupuestos",
    atRiskBelow: "En riesgo por debajo de",
    watchBelow: "En observación por debajo de",
    quotePriceWeight: "Peso del precio",
    quoteLeadTimeWeight: "Peso del plazo de entrega",
    quotePerformanceWeight: "Peso del historial",
    fromProducts: "De sus productos",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o no son válidos.",
    },
    network: {
      title: "Error de red",
      description: "No se puede contactar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para continuar.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "No tienes el rol necesario en esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "Esta solicitud no existe o pertenece a otra empresa.",
    },
    server: {
      title: "Algo salió mal",
      description: "El cambio no se guardó. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ha pasado algo inesperado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios que aún no se han guardado.",
    },
    conflict: {
      title: "Ahora no es posible",
      description:
        "El registro cambió o no está en el estado correcto. Recarga e inténtalo de nuevo.",
    },
    noLines: "Añade al menos un artículo.",
    vendorInvalid: "Este proveedor no pertenece a la empresa o está inactivo.",
    productInvalid: "Uno de los productos no pertenece a la empresa.",
    approverOnly: "Solo un propietario o administrador puede hacer esto.",
    selfApproval:
      "No puedes aprobar ni rechazar tu propia solicitud. Pídeselo a otro propietario o administrador.",
    notWaiting: "Esta solicitud ya no está pendiente de decisión.",
    reasonRequired:
      "Indica un motivo para que el solicitante sepa qué cambiar.",
    requisitionClosed: "Esta solicitud ya está cerrada.",
    notApproved: "Solo se pueden pedir las solicitudes aprobadas.",
    vendorRequired: "Elige un proveedor para el pedido de compra.",
    priceMissing:
      "No hay precio para {{item}}. Añade antes una estimación o un precio del proveedor.",
    amountOutOfRange: "El importe de una línea es demasiado alto.",
    rfqClosed: "Esta solicitud de presupuesto está cerrada.",
    lineInvalid:
      "Un precio apunta a un artículo que no está en esta solicitud de presupuesto.",
    noPrices:
      "Introduce al menos un precio o marca que el proveedor ha declinado.",
    quoteIncomplete:
      "Solo puede ganar un proveedor que haya presupuestado todos los artículos.",
    rangeInvalid: "La fecha de inicio es posterior a la fecha de fin.",
    weightsZero: "En cada grupo, al menos un peso debe ser mayor que 0.",
    thresholdOrder:
      "El umbral de riesgo no puede ser mayor que el de observación.",
  },
};
