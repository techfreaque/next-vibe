import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ventas",
  tags: {
    sales: "Ventas",
    order: "Pedido de venta",
    delivery: "Entrega",
    invoice: "Factura",
  },
  enums: {
    orderStatus: {
      draft: "Borrador",
      confirmed: "Confirmado",
      partiallyDelivered: "Entregado en parte",
      delivered: "Entregado",
      cancelled: "Cancelado",
    },
    invoiceStatus: {
      nothing: "Nada que facturar",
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
    validation: {
      title: "Revise el pedido",
      description: "Faltan algunos datos o están fuera de rango.",
    },
    unauthorized: {
      title: "Inicio de sesión necesario",
      description: "Inicie sesión para gestionar pedidos de venta.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Su rol en esta empresa no lo permite.",
    },
    notFound: {
      title: "Pedido no encontrado",
      description: "El pedido no existe o pertenece a otra empresa.",
    },
    conflict: {
      title: "No es posible en este estado",
      description:
        "El pedido ha cambiado. Vuelva a cargarlo e inténtelo de nuevo.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo guardar el pedido. Inténtelo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo ha fallado. Inténtelo de nuevo.",
    },
    network: {
      title: "Sin conexión",
      description: "Compruebe su conexión e inténtelo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarde o descarte primero sus cambios.",
    },
    invalidReference:
      "El cliente, la dirección de entrega, el almacén o el artículo no pertenecen a esta empresa.",
    invalidLine:
      "Cada línea necesita una descripción, una cantidad mayor que 0, un precio de 0 o más, un descuento de 0 a 100 % y un tipo de IVA de 0 a 100 %.",
    invalidCurrency: "Esta moneda no se admite en facturas.",
    notDraft: "Solo se pueden editar pedidos en borrador.",
    notOpen:
      "Confirme primero el pedido. Un pedido cancelado no se puede entregar ni facturar.",
    noLines: "Añada al menos una línea antes de confirmar.",
    cancelBlocked:
      "Ya se ha entregado o facturado mercancía. Ya no se puede cancelar.",
    overDelivery:
      "No puede entregar más de lo que queda pendiente en la línea.",
    noWarehouse: "Elija el almacén desde el que sale la mercancía.",
    insufficientStock:
      "No hay stock suficiente en el almacén para esta entrega.",
    noCogsAccounts:
      "Configure una cuenta de coste de las mercancías vendidas y una cuenta de existencias antes de entregar artículos inventariables.",
    posting:
      "No se pudo contabilizar el coste de las mercancías vendidas. Compruebe que el periodo contable está abierto.",
    nothingToInvoice: "En este pedido todavía no hay nada que facturar.",
    overInvoice: "No puede facturar más de lo que queda pendiente en la línea.",
    downPaymentInvalid:
      "Indique un porcentaje de anticipo mayor que 0 o un importe fijo mayor que 0, no ambos.",
    downPaymentTooLarge:
      "Los anticipos superarían el importe pendiente del pedido.",
    finalNotPositive:
      "Tras descontar los anticipos, esta factura quedaría en 0 o menos. Facture más cantidad.",
    deliveryReplay: "Este ID de entrega ya se usó con otras cantidades.",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "La empresa que vende.",
      placeholder: "Elija la empresa",
    },
    orderId: {
      label: "Pedido de venta",
      description: "El pedido con el que trabaja.",
    },
    partnerId: {
      label: "Cliente",
      description: "El cliente de sus contactos.",
      placeholder: "Elija el cliente",
    },
    deliveryPartnerId: {
      label: "Dirección de entrega",
      description:
        "Enviar a otra dirección del cliente. Si se deja vacío, se envía a la dirección del cliente.",
      placeholder: "La del cliente",
    },
    warehouseId: {
      label: "Sale de",
      description: "El almacén que entrega los artículos inventariables.",
      placeholder: "Elija el almacén",
    },
    currency: {
      label: "Moneda",
      description:
        "Moneda de precios y facturas. Si se deja vacío, se usa la moneda de la empresa.",
      placeholder: "Moneda de la empresa",
    },
    commitmentDate: {
      label: "Fecha de entrega",
      description: "La fecha comprometida con el cliente.",
      placeholder: "Elija una fecha",
    },
    customerReference: {
      label: "Referencia del cliente",
      description:
        "El número de pedido del cliente, se imprime en las facturas.",
      placeholder: "p. ej. Pedido 4711",
    },
    paymentTermsDays: {
      label: "Plazo de pago (días)",
      description:
        "Días hasta el vencimiento de las facturas. Si se deja vacío, se aplica el plazo del cliente.",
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
        "Precio neto por unidad antes del descuento. Tras elegir un producto, déjelo vacío para aplicar la tarifa del cliente.",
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
        "Envíe el mismo ID otra vez para repetir una entrega sin duplicarla.",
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
      description: "Si se deja vacío, se aplica el plazo de pago del pedido.",
      placeholder: "Elija una fecha",
    },
  },
  response: {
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
      "Indique qué ha pedido el cliente, con precios, descuentos e IVA. Queda como borrador hasta que lo confirme.",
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
      "Pedidos de venta por cliente, estado de entrega y de facturación.",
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
      noLines: "Aún no hay líneas. Añada el primer artículo o servicio.",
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
      "Cambie el cliente, las fechas, las condiciones o las notas de un pedido en borrador.",
    success: {
      title: "Pedido guardado",
      description: "Sus cambios están guardados.",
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
    description: "Añada un artículo o servicio a un pedido en borrador.",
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
    description: "Quite una línea de un pedido en borrador.",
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
      "Confirme un pedido en borrador. Las líneas quedan bloqueadas y el pedido se puede entregar y facturar.",
    success: {
      title: "Pedido confirmado",
      description: "Ya puede entregarlo y facturarlo.",
    },
    widget: {
      consequence:
        "Las líneas y los precios quedan bloqueados. A partir de ahora puede entregar y facturar.",
      blocked:
        "Solo se pueden confirmar pedidos en borrador con al menos una línea.",
    },
  },
  orderCancel: {
    title: "Cancelar pedido",
    titleShort: "Cancelar",
    description: "Cancele un pedido que aún no tiene entregas ni facturas.",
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
      "Entregue todas o parte de las cantidades pendientes. La mercancía sale del almacén y se contabiliza el coste de las mercancías vendidas.",
    success: {
      title: "Entrega registrada",
      description:
        "La salida de stock y el coste de las mercancías vendidas están contabilizados.",
    },
    widget: {
      open: "pendiente",
      submit: "Registrar entrega",
      nothingOpen: "Todo el pedido está entregado.",
      consequence:
        "Los artículos inventariables salen del almacén a su coste medio. Ese coste se contabiliza como coste de las mercancías vendidas.",
    },
  },
  orderInvoice: {
    title: "Facturar pedido",
    titleShort: "Facturar",
    description:
      "Cree un borrador de factura para cantidades entregadas, un anticipo o cantidades elegidas. Los anticipos se descuentan en la factura final.",
    success: {
      title: "Borrador de factura creado",
      description: "Revíselo y envíelo desde la factura.",
    },
    widget: {
      submit: "Crear borrador de factura",
      openInvoice: "Abrir factura",
      open: "pendiente",
      downPaymentDeduction: "Anticipo descontado",
      downPaymentLine: "Anticipo",
      downPaymentHint:
        "Indique un porcentaje o un importe neto fijo. El IVA se añade según los tipos del pedido.",
      nothingOpen: "No hay nada que facturar.",
    },
  },
};
