import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    replenishment: "reaprovisionamiento",
    reorderRule: "punto de pedido",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "La empresa cuyo stock repone.",
      placeholder: "Seleccione una empresa",
    },
    warehouseId: {
      label: "Almacén",
      description: "El almacén para el que se pide la mercancía.",
      placeholder: "Seleccione un almacén",
    },
    productId: {
      label: "Producto",
      description: "El producto al que se aplica la regla.",
      placeholder: "Seleccione un producto",
    },
    vendorId: {
      label: "Proveedor",
      description: "Mostrar solo los productos que se piden a este proveedor.",
      placeholder: "Seleccione un proveedor",
    },
    noVendor: {
      label: "Sin proveedor",
      description:
        "Mostrar solo los productos sin un precio de proveedor válido.",
    },
    search: {
      label: "Buscar",
      description: "Nombre del producto, SKU o almacén.",
      placeholder: "Buscar productos",
    },
    reorderPoint: {
      label: "Stock mínimo",
      description:
        "Volver a pedir cuando la previsión (en stock menos reservado más pedido) baje de este valor. Vacío elimina la regla.",
      placeholder: "20",
    },
    reorderQuantity: {
      label: "Cantidad a pedir",
      description:
        "Lo mínimo que se pide. Si falta más para llegar al stock mínimo, el reaprovisionamiento pide más.",
      placeholder: "50",
    },
    stockLevelIds: {
      label: "Filas a pedir",
      description:
        "Las filas del informe que se piden. Vacío pide todas las filas con proveedor.",
    },
  },
  response: {
    id: "ID",
    productName: "Producto",
    sku: "SKU",
    warehouseName: "Almacén",
    onHand: "En stock",
    reserved: "Reservado",
    onOrder: "Pedido",
    projected: "Previsión",
    reorderPoint: "Mínimo",
    reorderQuantity: "Cantidad a pedir",
    suggestedQuantity: "A pedir",
    vendorName: "Proveedor",
    unitPrice: "Precio unitario",
    currency: "Moneda",
    leadTimeDays: "Plazo de entrega (días)",
    expectedDate: "Llegada prevista",
    noVendor: "Sin proveedor",
    canWrite: "Editable",
    hasRule: "Con regla",
  },
  report: {
    title: "Reaprovisionamiento",
    titleShort: "Reaprovisionamiento",
    description:
      "Productos cuya previsión está por debajo del mínimo, con la cantidad a pedir, el proveedor y la llegada prevista.",
    success: {
      title: "Reaprovisionamiento cargado",
      description: "Hay que pedir estos productos.",
    },
    widget: {
      orderAll: "Pedir todo",
      order: "Pedir",
      empty:
        "No hay nada que reponer. Todos los productos con regla están por encima de su mínimo.",
      noVendor: "Sin proveedor",
      noCompany: "Aún no pertenece a ninguna empresa.",
      onOrderNote:
        "«Pedido» cuenta los pedidos de compra abiertos, borradores incluidos, así que pedir dos veces no duplica la cantidad.",
      presetNoVendor: "Sin proveedor",
      rules: "Reglas de reaprovisionamiento",
      vendorPrices: "Tarifas de proveedores",
      leadTime: "{{days}} días",
    },
  },
  order: {
    title: "Pedir reaprovisionamiento",
    titleShort: "Pedir",
    description:
      "Crea borradores de pedido de compra con las cantidades sugeridas: uno por proveedor, almacén y moneda, al precio del proveedor.",
    consequence:
      "Los borradores no se envían. Revíselos y envíelos desde Compras.",
    success: {
      title: "Borradores de pedido de compra creados",
      description: "Revíselos y envíelos desde Compras.",
    },
    response: {
      orders: "Borradores de pedido de compra",
      poId: "Pedido de compra",
      poNumber: "Número de pedido",
      vendorName: "Proveedor",
      warehouseName: "Almacén",
      lineCount: "Líneas",
      total: "Total",
      currency: "Moneda",
      withoutVendor: "Sin pedir: no hay proveedor",
    },
    widget: {
      created: "{{count}} borradores de pedido de compra creados",
      none: "Nada que pedir. Todos los productos con regla están cubiertos.",
      open: "Abrir",
      skipped: "Omitidos, añada antes un precio de proveedor:",
    },
  },
  reorderRuleList: {
    title: "Reglas de reaprovisionamiento",
    titleShort: "Reglas de reposición",
    description:
      "Stock mínimo y cantidad a pedir por producto y almacén. El reaprovisionamiento propone pedidos a partir de estas reglas.",
    success: {
      title: "Reglas cargadas",
      description: "Las reglas de reaprovisionamiento están al día.",
    },
    widget: {
      add: "Añadir regla",
      edit: "Editar",
      remove: "Quitar",
      empty:
        "Aún no hay reglas. Añada una para que el reaprovisionamiento sepa cuándo pedir.",
      noCompany: "Aún no pertenece a ninguna empresa.",
      below: "Bajo mínimo",
    },
  },
  reorderRuleSet: {
    title: "Definir regla de reaprovisionamiento",
    titleShort: "Regla de reposición",
    description:
      "Defina el stock mínimo y la cantidad a pedir de un producto en un almacén.",
    success: {
      title: "Regla guardada",
      description:
        "El reaprovisionamiento usa el nuevo mínimo y la nueva cantidad a pedir.",
    },
  },
  widget: {
    back: "Volver",
    cancel: "Cancelar",
    save: "Guardar regla",
  },
  errors: {
    validation: {
      title: "Revise los datos",
      description: "Falta algún campo o no es válido.",
    },
    network: {
      title: "Problema de conexión",
      description: "No se pudo conectar con el servidor. Inténtelo de nuevo.",
    },
    unauthorized: {
      title: "Inicie sesión",
      description: "Inicie sesión para gestionar el reaprovisionamiento.",
    },
    forbidden: {
      title: "Sin acceso",
      description:
        "Necesita permiso de escritura en el inventario de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "Este registro no existe o pertenece a otra empresa.",
    },
    server: {
      title: "Error del servidor",
      description: "La solicitud ha fallado. Inténtelo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo ha fallado. Inténtelo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarde o descarte primero sus cambios.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Los datos han cambiado mientras tanto. Recargue e inténtelo de nuevo.",
    },
    noVendor:
      "No hay precio de proveedor para: {{products}}. Añada primero un precio de proveedor y vuelva a pedir.",
    warehouseNotFound:
      "Este almacén no existe, está inactivo o pertenece a otra empresa.",
    productNotFound: "Este producto no existe o pertenece a otra empresa.",
    invalidRule: "La cantidad a pedir necesita un stock mínimo.",
    noCompany: "Aún no pertenece a ninguna empresa.",
    orderFailed:
      "No se pudo crear el borrador de pedido para {{vendor}}: {{reason}}",
  },
};
