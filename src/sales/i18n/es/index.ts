import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Posición",
    positionNumberHelp: "Número de la posición, por ejemplo 01.020.",
    section: "Apartado",
    sectionHelp: "Apartado bajo el que va la línea.",
    unit: "Unidad",
    unitHelp:
      "Unidad de la cantidad como código UN/ECE: H87 unidad, HUR hora, DAY día, MTR metro, MTK metro cuadrado, MTQ metro cúbico, KGM kg, TNE tonelada, LTR litro, KMT km, SET juego, LS alzado, C62 uno.",
  },
  figureNames: {
    matchingOrders: "Número de pedidos de venta",
  },
  category: "Ventas",
  tags: {
    sales: "Ventas",
    order: "Pedido de venta",
    delivery: "Entrega",
    invoice: "Factura",
  },
  enums: {
    deliveryKind: { delivery: "Entrega", return: "Devolución" },
    returnSettlement: {
      credit: "Factura rectificativa",
      replace: "Enviar un reemplazo",
      stockOnly: "Solo devolver al almacén",
    },
    saleStep: {
      deal: "Oportunidad",
      quote: "Presupuesto",
      order: "Pedido",
      delivery: "Entrega",
      return: "Devolución",
      invoice: "Factura",
      creditNote: "Factura rectificativa",
    },
    saleStepStatus: {
      running: "En curso",
      won: "Ganada",
      lost: "Perdida",
      draft: "Borrador",
      withCustomer: "En manos del cliente",
      accepted: "Aceptado",
      declined: "Rechazado",
      expired: "Caducado",
      unpaid: "Abierta",
      partlyPaid: "Pagada en parte",
      paid: "Pagada",
    },
    orderStatus: {
      draft: "Borrador",
      confirmed: "Confirmado",
      partiallyDelivered: "Entregado en parte",
      delivered: "Entregado",
      cancelled: "Cancelado",
    },
    invoiceStatus: {
      nothing: "Aún nada que facturar",
      toInvoice: "Por facturar",
      partiallyInvoiced: "Facturado en parte",
      invoiced: "Facturado por completo",
    },
    invoiceKind: {
      regular: "Factura",
      downPayment: "Factura de anticipo",
    },
    invoiceMode: {
      delivered: "Cantidades entregadas",
      downPayment: "Anticipo",
      lines: "Cantidades elegidas",
    },
  },
  errors: {
    stockShort:
      "{{product}}: quieres entregar {{needed}}, pero en {{warehouse}} solo hay {{available}} disponibles.",
    stockShortElsewhere:
      "{{product}}: quieres entregar {{needed}}, pero en {{warehouse}} solo hay {{available}} disponibles. En {{other}} hay {{otherAvailable}}. Elige ese almacén o entrega menos.",
    overReturn:
      "Solo puedes recoger lo que el cliente recibió y todavía no devolvió.",
    returnReplay: "Este ID de devolución ya se usó con otras cantidades.",
    returnDraftInvoice:
      "Esta mercancía está en un borrador de factura. Emite primero la factura o elimina el borrador.",
    returnNoInvoice:
      "No hay ninguna factura que corresponda a esta mercancía. Elige «Solo devolver al almacén» y rectifica el importe en la factura.",
    validation: {
      title: "Revisa el pedido",
      description: "Faltan algunos datos o están fuera de rango.",
    },
    unauthorized: {
      title: "Inicio de sesión necesario",
      description: "Inicia sesión para gestionar tus pedidos de venta.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Tu rol en esta empresa no te permite hacerlo.",
    },
    notFound: {
      title: "Pedido no encontrado",
      description: "El pedido no existe o pertenece a otra empresa.",
    },
    conflict: {
      title: "No es posible en este estado",
      description:
        "El pedido ha cambiado. Vuelve a cargarlo e inténtalo otra vez.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo guardar el pedido. Inténtalo otra vez.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo ha fallado. Inténtalo otra vez.",
    },
    network: {
      title: "Sin conexión",
      description: "Comprueba tu conexión e inténtalo otra vez.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero tus cambios.",
    },
    invalidReference:
      "El cliente, la dirección de entrega, el almacén o el artículo no pertenecen a esta empresa.",
    invalidLine:
      "Cada línea necesita una descripción, una cantidad mayor que 0, un precio de 0 o más, un descuento de 0 a 100 % y un tipo de IVA de 0 a 100 %.",
    invalidCurrency: "Esta moneda no se admite en facturas.",
    notDraft: "Solo se pueden editar pedidos en borrador.",
    notOpen:
      "Confirma primero el pedido. Un pedido cancelado no se puede entregar ni facturar.",
    noLines: "Añade al menos una línea antes de confirmar el pedido.",
    cancelBlocked:
      "Ya se ha entregado o facturado mercancía. Ya no se puede cancelar.",
    overDelivery:
      "Puedes entregar como máximo la cantidad pendiente de la línea.",
    noWarehouse: "Elige el almacén del que vas a sacar la mercancía.",
    insufficientStock:
      "No hay stock suficiente en el almacén para esta entrega.",
    noCogsAccounts:
      "Configura una cuenta de costo de ventas y otra de inventario antes de entregar productos con control de existencias.",
    posting:
      "No se pudo contabilizar el costo de ventas. Comprueba que el periodo contable esté abierto.",
    nothingToInvoice: "En este pedido todavía no hay nada que facturar.",
    overInvoice:
      "Puedes facturar como máximo la cantidad pendiente de la línea.",
    downPaymentInvalid:
      "Para el anticipo, elige una de estas opciones: un porcentaje superior a 0 o un importe fijo superior a 0.",
    downPaymentTooLarge:
      "Los anticipos superarían el importe pendiente del pedido.",
    finalNotPositive:
      "Si descuentas los anticipos, la factura queda en 0 o menos. Factura una cantidad mayor.",
    deliveryReplay: "Este ID de entrega ya se usó con otras cantidades.",
  },
  fields: {
    returnId: {
      label: "ID de devolución",
      description:
        "Envía el mismo ID para repetir una devolución sin registrarla dos veces.",
    },
    returnLines: {
      label: "Cantidades devueltas",
      description: "Línea del pedido y cantidad que devuelve el cliente.",
    },
    returnReason: {
      label: "Motivo",
      description: "Aparece en la factura rectificativa.",
      placeholder: "p. ej. Llegó rayado",
    },
    settlement: {
      label: "¿Qué recibe el cliente?",
      description: "Una factura rectificativa, un reemplazo o nada.",
    },
    returnWarehouseId: {
      label: "Devolver a",
      description:
        "Si lo dejas vacío, la mercancía vuelve al almacén del que salió.",
    },
    recordType: {
      label: "Tipo de documento",
      description: "El documento del que partes.",
    },
    recordId: {
      label: "Documento",
      description: "ID del documento del que partes.",
    },
    companyId: {
      label: "Empresa",
      description: "La empresa que vende.",
      placeholder: "Elige la empresa",
    },
    orderId: {
      label: "Pedido de venta",
      description: "El pedido que quieres gestionar.",
    },
    partnerId: {
      label: "Cliente",
      description: "Elige un cliente de tus contactos.",
      placeholder: "Elige el cliente",
    },
    deliveryPartnerId: {
      label: "Dirección de entrega",
      description:
        "Elige otra dirección de entrega del cliente. Si dejas el campo en blanco, se usa la dirección del cliente.",
      placeholder: "La del cliente",
    },
    projectId: {
      label: "Proyecto",
      description: "El trabajo al que pertenece",
      placeholder: "Elige un proyecto",
    },
    warehouseId: {
      label: "Sale de",
      description:
        "El almacén del que salen los productos con control de existencias.",
      placeholder: "Elige el almacén",
    },
    currency: {
      label: "Moneda",
      description:
        "Elige la moneda de los precios y las facturas. Si dejas el campo en blanco, se usa la moneda de la empresa.",
      placeholder: "Moneda de la empresa",
    },
    commitmentDate: {
      label: "Fecha de entrega",
      description: "La fecha comprometida con el cliente.",
      placeholder: "Elige una fecha",
    },
    customerReference: {
      label: "Referencia del cliente",
      description: "El número de pedido del cliente aparece en las facturas.",
      placeholder: "p. ej. Pedido 4711",
    },
    paymentTermsDays: {
      label: "Plazo de pago (días)",
      description:
        "Indica en cuántos días vencen las facturas. Si dejas el campo en blanco, se aplica el plazo del cliente.",
      placeholder: "p. ej. 30",
    },
    notes: {
      label: "Notas",
      description: "Notas internas del pedido.",
      placeholder: "Opcional",
    },
    lines: {
      replaceDescription:
        "La nueva lista completa de líneas. Omítela para conservar las guardadas.",
      label: "Líneas",
      description:
        "Artículos o servicios con cantidad, precio, descuento y tipo de IVA.",
    },
    lineId: {
      label: "Línea",
      description: "La línea del pedido.",
    },
    productId: {
      label: "Artículo",
      description:
        "Artículo del catálogo. Los artículos físicos salen del almacén.",
      placeholder: "Línea de texto libre",
    },
    description: {
      label: "Descripción",
      description: "Texto que aparece en el pedido y en la factura.",
      placeholder: "p. ej. Mesa de roble 180 cm",
    },
    quantity: {
      label: "Cantidad",
      description: "Unidades pedidas.",
      placeholder: "1",
    },
    unitPrice: {
      label: "Precio unitario",
      description:
        "Precio neto por unidad antes del descuento. Después de elegir un producto, deja el campo en blanco para aplicar la tarifa del cliente.",
      placeholder: "0.00",
    },
    discountPercent: {
      label: "Descuento %",
      description: "Descuento de línea en porcentaje, aplicado antes del IVA.",
      placeholder: "0",
    },
    taxRate: {
      label: "Tipo de IVA",
      description: "Tipo de IVA en decimal, p. ej. 0.21 para el 21 %.",
      placeholder: "0.21",
    },
    status: {
      label: "Estado",
      description: "Estado de entrega del pedido.",
      placeholder: "Todos los estados",
    },
    invoiceStatus: {
      label: "Facturación",
      description: "Qué parte del pedido está facturada.",
      placeholder: "Todos",
    },
    search: {
      label: "Buscar",
      description: "Número de pedido, cliente o referencia del cliente.",
      placeholder: "Buscar pedidos",
    },
    page: { label: "Página", description: "Número de página." },
    pageSize: { label: "Por página", description: "Pedidos por página." },
    deliveryId: {
      label: "ID de entrega",
      description:
        "Reutiliza el mismo ID para volver a enviar la entrega sin duplicarla.",
    },
    deliveryLines: {
      label: "Cantidades a enviar",
      description: "Línea del pedido y cantidad que se envía ahora.",
    },
    mode: {
      label: "Qué facturar",
      description: "Cantidades entregadas, un anticipo o cantidades elegidas.",
    },
    downPaymentPercent: {
      label: "Anticipo %",
      description: "Porcentaje del importe neto del pedido.",
      placeholder: "p. ej. 30",
    },
    downPaymentAmount: {
      label: "Importe del anticipo",
      description:
        "Importe neto fijo antes de impuestos, repartido según los tipos de IVA del pedido.",
      placeholder: "p. ej. 500",
    },
    invoiceLines: {
      label: "Cantidades a facturar",
      description: "Línea del pedido y cantidad que se factura ahora.",
    },
    dueDate: {
      label: "Fecha de vencimiento",
      description:
        "Deja el campo en blanco para aplicar el plazo de pago del pedido.",
      placeholder: "Elige una fecha",
    },
  },
  response: {
    returnNumber: "Devolución",
    creditNotes: "Facturas rectificativas",
    steps: "Pasos",
    id: "ID del pedido",
    orderNumber: "Pedido",
    partnerName: "Cliente",
    status: "Estado",
    invoiceStatus: "Facturación",
    orderDate: "Fecha del pedido",
    commitmentDate: "Fecha de entrega",
    currency: "Moneda",
    subtotal: "Base imponible",
    taxAmount: "IVA",
    total: "Total",
    createdAt: "Creado",
    customerReference: "Referencia del cliente",
    projectName: "Proyecto",
    warehouseName: "Sale de",
    deliveryPartnerName: "Dirección de entrega",
    paymentTermsDays: "Plazo de pago (días)",
    estimateId: "Presupuesto",
    lines: "Líneas",
    deliveries: "Entregas",
    invoices: "Facturas",
    deliveryNumber: "Albarán",
    deliveryId: "ID de entrega",
    journalEntryId: "Asiento contable",
    totalCogs: "Coste de las mercancías vendidas",
    invoiceId: "ID de factura",
    invoiceAmount: "Total de la factura",
    invoiceKind: "Tipo",
    lineCount: "Líneas",
    canWrite: "Puede editar",
    canInvoice: "Puede facturar",
  },
  orderCreate: {
    title: "Nuevo pedido",
    titleShort: "Nuevo pedido",
    description:
      "Indica qué pidió el cliente e incluye los precios, los descuentos y el IVA. El pedido queda en borrador hasta que lo confirmes.",
    success: {
      title: "Pedido creado",
      description: "El borrador del pedido está guardado.",
    },
    widget: {
      more: "Más datos",
      addLine: "Añadir línea",
      removeLine: "Quitar",
      submit: "Crear pedido",
      openOrder: "Abrir pedido",
      back: "Volver",
      lineTotal: "Neto de la línea",
    },
  },
  orderList: {
    title: "Pedidos de venta",
    titleShort: "Pedidos",
    description:
      "Consulta los pedidos de venta por cliente, estado de entrega y estado de facturación.",
    success: {
      title: "Pedidos cargados",
      description: "La lista de pedidos está al día.",
    },
    widget: {
      newOrder: "Nuevo pedido",
      empty: "Todavía no hay pedidos de venta.",
      emptyFiltered: "Ningún pedido coincide con estos filtros.",
      clearFilters: "Quitar filtros",
      loading: "Cargando pedidos",
      back: "Volver",
      order: "pedido",
      orders: "pedidos",
      toInvoice: "Por facturar",
      presetDrafts: "Borradores",
      presetToDeliver: "Por entregar",
      presetToInvoice: "Por facturar",
      colOrder: "Pedido",
      colDate: "Fecha",
      colTotal: "Total",
      colStatus: "Estado",
      retry: "Reintentar",
    },
  },
  orderGet: {
    title: "Pedido de venta",
    titleShort: "Pedido",
    description: "Un pedido de venta con sus líneas, entregas y facturas.",
    success: {
      title: "Pedido cargado",
      description: "El pedido está al día.",
    },
    widget: {
      takeBack: "Registrar devolución",
      colReturned: "Devuelto",
      openQuote: "Abrir presupuesto",
      nextConfirm:
        "Confirma el pedido. Después puedes entregarlo y facturarlo.",
      nextAddLine: "Añade la primera línea.",
      nextDeliver: "Todavía queda mercancía por entregar.",
      nextInvoice:
        "El cliente tiene mercancía que aún no está en ninguna factura.",
      nextIssue: "El borrador de factura todavía no se ha emitido.",
      nextPayment: "El cliente todavía te debe {{amount}}.",
      select: "Abrir pedido",
      back: "Volver",
      edit: "Editar",
      addLine: "Añadir línea",
      removeLine: "Quitar",
      confirm: "Confirmar pedido",
      cancel: "Cancelar pedido",
      deliver: "Entregar",
      invoice: "Crear factura",
      tabLines: "Líneas",
      tabDeliveries: "Entregas",
      tabInvoices: "Facturas",
      noLines: "Todavía no hay líneas. Añade el primer producto o servicio.",
      noDeliveries: "Todavía no se ha entregado nada.",
      noInvoices: "Todavía no hay facturas.",
      colDescription: "Descripción",
      colQuantity: "Cant.",
      colPrice: "Precio unit.",
      colDiscount: "Dto.",
      colTax: "IVA",
      colNet: "Neto",
      colDelivered: "Entregado",
      colInvoiced: "Facturado",
      customer: "Cliente y entrega",
      orderDetails: "Pedido",
      deliveryDetails: "Entrega",
      fromQuote: "Desde presupuesto",
      openInvoice: "Abrir factura",
      printDeliveryNote: "Imprimir albarán",
      deliveryNote: "Albarán",
      deliveredOn: "Entregado el",
      cogs: "Coste contabilizado",
      shipTo: "Entregar en",
      signature: "Recibido por (nombre, firma, fecha)",
      noValue: "-",
    },
  },
  orderUpdate: {
    title: "Editar pedido de venta",
    titleShort: "Editar pedido",
    description:
      "Cambia el cliente, las fechas, las condiciones o las notas de un pedido en borrador.",
    success: {
      title: "Pedido guardado",
      description: "Tus cambios se guardaron.",
    },
    widget: {
      submit: "Guardar cambios",
      back: "Volver al pedido",
      blocked: "Solo se pueden editar pedidos en borrador.",
    },
  },
  orderLineAdd: {
    title: "Añadir línea al pedido",
    titleShort: "Añadir línea",
    description: "Añade un producto o servicio a un pedido en borrador.",
    success: {
      title: "Línea añadida",
      description: "Los totales del pedido se han actualizado.",
    },
    widget: {
      submit: "Añadir línea",
      back: "Volver al pedido",
    },
  },
  orderLineRemove: {
    title: "Quitar línea del pedido",
    titleShort: "Quitar línea",
    description: "Quita una línea de un pedido en borrador.",
    success: {
      title: "Línea quitada",
      description: "Los totales del pedido se han actualizado.",
    },
    widget: {
      consequence: "La línea se elimina y los totales se recalculan.",
      submit: "Quitar línea",
    },
  },
  orderConfirm: {
    title: "Confirmar pedido",
    titleShort: "Confirmar",
    description:
      "Confirma un pedido en borrador. Las líneas quedan bloqueadas y ya puedes entregar y facturar el pedido.",
    success: {
      title: "Pedido confirmado",
      description: "Ya puedes entregarlo y facturarlo.",
    },
    widget: {
      consequence:
        "Las líneas y los precios quedan bloqueados. A partir de ahí puedes entregar y facturar.",
      blocked:
        "Solo se pueden confirmar pedidos en borrador con al menos una línea.",
    },
  },
  orderCancel: {
    title: "Cancelar pedido",
    titleShort: "Cancelar",
    description: "Cancela un pedido que aún no tiene entregas ni facturas.",
    success: {
      title: "Pedido cancelado",
      description: "El pedido sigue en la lista como cancelado.",
    },
    widget: {
      consequence:
        "El pedido se cierra. No se entregó ni facturó nada, así que el stock y la contabilidad no cambian.",
      blocked:
        "Ya se ha entregado o facturado mercancía, por lo que el pedido no se puede cancelar.",
    },
  },
  orderDeliver: {
    title: "Entregar mercancía",
    titleShort: "Entregar",
    description:
      "Entrega todas o parte de las cantidades pendientes. La mercancía sale del almacén y se contabiliza el costo de ventas.",
    success: {
      title: "Entrega registrada",
      description:
        "Ya se contabilizaron la salida de existencias y el costo de ventas.",
    },
    widget: {
      inStock: "en almacén",
      open: "pendiente",
      submit: "Registrar entrega",
      nothingOpen: "Todo el pedido está entregado.",
      consequence: "La mercancía sale del almacén. El asiento se crea solo.",
    },
  },
  orderReturn: {
    title: "Recoger mercancía devuelta",
    titleShort: "Devolución",
    description:
      "Recoge mercancía ya entregada. Vuelve al almacén y el cliente recibe una factura rectificativa o un reemplazo.",
    success: {
      title: "Mercancía recogida",
      description: "El almacén y el pedido vuelven a cuadrar.",
    },
    widget: {
      origin: "De donde salió",
      submit: "Registrar devolución",
      open: "en manos del cliente",
      nothingOpen:
        "El cliente no tiene mercancía de este pedido que puedas recoger.",
      openCreditNote: "Abrir factura rectificativa",
      consequenceCredit:
        "La mercancía vuelve al almacén. Lo que ya esté facturado se abona.",
      consequenceReplace:
        "La mercancía vuelve al almacén. En el pedido queda otra vez pendiente para que entregues el reemplazo.",
      consequenceStock:
        "La mercancía vuelve al almacén. El cliente no recibe ningún abono.",
    },
  },
  saleTrail: {
    title: "Recorrido de una venta",
    titleShort: "Recorrido",
    description:
      "Muestra todos los documentos de una venta en orden: oportunidad, presupuesto, pedido, entregas, facturas y rectificativas.",
    success: {
      title: "Recorrido cargado",
      description: "Aquí están todos los documentos de esta venta.",
    },
    widget: { heading: "Esta venta" },
  },
  orderInvoice: {
    title: "Facturar pedido",
    titleShort: "Facturar",
    description:
      "Crea un borrador de factura para cantidades entregadas, un anticipo o las cantidades que elijas. Los anticipos se descuentan en la factura final.",
    success: {
      title: "Borrador de factura creado",
      description: "Abre la factura para revisar y enviar el borrador.",
    },
    widget: {
      submit: "Crear borrador de factura",
      openInvoice: "Abrir factura",
      open: "pendiente",
      downPaymentDeduction: "Anticipo descontado",
      downPaymentLine: "Anticipo",
      downPaymentHint:
        "Indica un porcentaje o un importe neto fijo. Se añade el IVA según los tipos del pedido.",
      nothingOpen: "No hay nada que facturar.",
    },
  },
  measurement: {
    rules: {
      none: "Descontar todos los huecos",
      vobPlaster:
        "VOB/C DIN 18350 enlucidos: huecos de hasta 2,5 m² sin descontar",
      vobPaint: "VOB/C DIN 18363 pintura: huecos de hasta 2,5 m² sin descontar",
      vobTiles:
        "VOB/C DIN 18352 alicatado: huecos de hasta 0,1 m² sin descontar",
    },
    name: "Medición en obra",
    fields: {
      sheetId: "Hoja de medición",
      orderId: "Pedido",
      orderIdHelp: "El pedido cuyas posiciones mides",
      projectId: "Proyecto",
      projectIdHelp: "Sin pedido: mide en todos los pedidos de un proyecto",
      title: "Nombre de la hoja",
      titleHelp: "Por ejemplo la planta o la parte del edificio",
      measuredOn: "Medido el",
      overMeasure: "Regla de huecos",
      overMeasureHelp:
        "Elige una regla VOB/C solo si el contrato incluye la VOB/C. Vale para m² y no se puede cambiar después.",
      entryId: "Línea de medición",
      orderLineId: "Posición",
      orderLineIdHelp:
        "La línea del pedido que mides. Déjalo vacío para una posición surgida en obra.",
      positionNumber: "Número de posición",
      description: "Qué se mide",
      unit: "Unidad",
      place: "Estancia o lugar",
      placeExample: "Baño, pared norte",
      formula: "Fórmula",
      formulaHelp: "Por ejemplo 4,20 x 2,60. Vale coma o punto.",
      openings: "Huecos a descontar",
      openingsHelp: "Uno por cada más, por ejemplo 1,01 x 2,13 + 1,20 x 1,40",
    },
    response: {
      order: "Pedido",
      project: "Proyecto",
      customer: "Cliente",
      rows: "Líneas",
      billedRows: "Líneas facturadas",
      sheets: "Hojas de medición",
      positions: "Posiciones",
      entries: "Líneas de medición",
      quantity: "Cantidad",
      deducted: "Descontado",
      positionTotal: "Total de la posición",
      filename: "Nombre del archivo",
      deleted: "Eliminado",
    },
    create: {
      title: "Nueva hoja de medición",
      description: "Empieza una medición para un pedido o un proyecto",
      submit: "Empezar a medir",
      success: "Hoja creada",
    },
    list: {
      title: "Mediciones",
      description: "Las hojas de medición de un pedido o proyecto",
      empty: "Aún no hay nada medido",
      loaded: "Hojas cargadas",
    },
    get: {
      title: "Hoja de medición",
      description: "Posiciones con estancias, fórmulas y sumas",
      loaded: "Hoja cargada",
      add: "Medir",
      pdf: "PDF para firmar",
      delete: "Eliminar hoja",
      none: "Aún sin líneas. Toca Medir para añadir la primera.",
      ordered: "Pedido",
      measured: "Medido",
      allSheets: "Todas las hojas",
      billed: "En una factura",
      edit: "Cambiar",
      remove: "Quitar",
      notDeducted: "Sin descontar",
      outsideOrder:
        "No está en el pedido. Añádela a un pedido para facturarla.",
    },
    entry: {
      title: "Medir",
      editTitle: "Cambiar línea",
      description: "Anota una medida: lugar, fórmula y huecos",
      submit: "Guardar línea",
      success: "Guardado",
      newPosition: "Otra posición",
      back: "Volver a la hoja",
    },
    entryRemove: {
      title: "Quitar línea",
      description: "Quita una línea de medición de una hoja",
      success: "Línea quitada",
    },
    delete: {
      title: "Eliminar hoja",
      description: "Elimina una hoja de medición con sus líneas",
      success: "Hoja eliminada",
      consequence: "Las líneas y sus cantidades se pierden.",
    },
    pdf: {
      title: "Medición en PDF",
      description: "La hoja en PDF con sitio para ambas firmas",
      success: "PDF creado",
      download: "Descargar PDF",
    },
    formulaErrors: {
      empty: "{{field}}: escribe un número o una fórmula.",
      character:
        "{{field}}: no se entiende «{{found}}» en el carácter {{position}}.",
      number:
        "{{field}}: «{{found}}» no es un número. Una sola coma o punto y sin separador de miles.",
      incomplete: "{{field}}: falta un número al final.",
      bracket:
        "{{field}}: un paréntesis no cuadra en el carácter {{position}}.",
      divideByZero:
        "{{field}}: división entre cero en el carácter {{position}}.",
      tooLarge: "{{field}}: la fórmula o el resultado es demasiado grande.",
      notPositive: "No queda nada: los descuentos igualan o superan la medida.",
    },
    errors: {
      billedRow: "Esta línea está en una factura. Anúlala para cambiarla.",
      orderOrProject: "Elige un pedido o un proyecto.",
      foreignLine:
        "Esta posición no pertenece al pedido o proyecto de la hoja.",
      descriptionRequired: "Indica qué mides o elige una posición.",
      nothingMeasured: "Todavía no hay nada medido en este pedido.",
      belowInvoiced:
        "{{position}}: ya hay {{invoiced}} facturado, más que lo medido ({{measured}}). Anula o rectifica antes la factura.",
    },
    invoice: {
      mode: "Cantidades medidas",
      final: "La medición está completa",
      finalHelp:
        "Las posiciones medidas quedan facturadas del todo, aunque no lleguen a lo pedido, y se descuentan los anticipos. Desactívalo para una factura parcial.",
      note: "Cantidades según medición:",
      noteLine: "{{position}}: medido {{measured}}, pedido {{ordered}}",
      now: "Se factura ahora",
      invoiced: "Facturado",
    },
  },
};
