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
      description: "La empresa para la que repones mercancía.",
      placeholder: "Elige una empresa",
    },
    warehouseId: {
      label: "Almacén",
      description: "El almacén para el que se pide la mercancía.",
      placeholder: "Elige un almacén",
    },
    productId: {
      label: "Producto",
      description: "El producto al que se aplica la regla.",
      placeholder: "Elige un producto",
    },
    vendorId: {
      label: "Proveedor",
      description: "Mostrar solo los productos que se piden a este proveedor.",
      placeholder: "Elige un proveedor",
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
    onOrder: "Pedido o en camino",
    projected: "Tras las entregas",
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
    title: "Qué reponer",
    titleShort: "Qué reponer",
    description: "Productos por debajo del mínimo, cuánto pedir y a quién.",
    success: {
      title: "Reaprovisionamiento cargado",
      description: "Hay que pedir estos productos.",
    },
    widget: {
      configuredQuantity: "Cantidad de pedido configurada: {{quantity}}",
      orderAll: "Pedir todo",
      order: "Pedir",
      empty:
        "No hay nada que reponer. Todos los productos con regla están por encima de su mínimo.",
      noVendor: "Sin proveedor",
      noCompany: "Aún no pertenece a ninguna empresa.",
      onOrderNote:
        "Aquí aparecen los productos con un mínimo de existencias. Se cuentan los pedidos abiertos, los borradores y los traslados en camino.",
      presetNoVendor: "Sin proveedor",
      rules: "Reglas de reaprovisionamiento",
      vendorPrices: "Tarifas de proveedores",
      leadTime: "{{days}} días",
      addPrice: "Añadir precio de proveedor",
    },
  },
  order: {
    title: "Pedir estos productos",
    titleShort: "Pedir",
    description: "Recibirás un borrador de pedido por proveedor y almacén.",
    consequence:
      "Los borradores no se envían. Revísalos y envíalos desde Compras.",
    success: {
      title: "Borradores de pedido de compra creados",
      description: "Siguiente paso: revisar y enviar desde Compras.",
    },
    response: {
      orders: "Borradores de pedido de compra",
      poId: "Pedido de compra",
      poNumber: "Número de pedido",
      vendorName: "Proveedor",
      warehouseName: "Almacén",
      lineCount: "productos",
      total: "Total",
      currency: "Moneda",
      withoutVendor: "Sin pedir: no hay proveedor",
    },
    widget: {
      net: "{{amount}} sin impuestos",
      gross: "{{amount}} con impuestos",
      createdOne: "Hay un borrador de pedido listo",
      created: "Borradores de pedido creados: {{count}}",
      none: "Nada que pedir. Todos los productos con regla están cubiertos.",
      open: "Abrir",
      skipped: "Productos omitidos. Añade primero un precio de proveedor:",
      submit: "Crear borradores de pedido",
      submitOne: "Crear borrador de pedido",
      products: {
        one: "{{count}} producto",
        few: "{{count}} productos",
        many: "{{count}} productos",
        other: "{{count}} productos",
      },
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
        "Todavía no hay reglas. Crea una para que el sistema sepa cuándo proponer un pedido.",
      noCompany: "Aún no pertenece a ninguna empresa.",
      below: "Bajo mínimo",
    },
  },
  reorderRuleSet: {
    title: "Definir regla de reaprovisionamiento",
    titleShort: "Regla de reposición",
    description:
      "Fija las existencias mínimas y la cantidad que se debe pedir de un producto en un almacén.",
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
      title: "Revisa los datos",
      description: "Falta algún campo o no es válido.",
    },
    network: {
      title: "Problema de conexión",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para gestionar el reaprovisionamiento.",
    },
    forbidden: {
      title: "Sin acceso",
      description:
        "Necesitas permiso para modificar el inventario de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "Este registro no existe o pertenece a otra empresa.",
    },
    server: {
      title: "Error del servidor",
      description: "La solicitud ha fallado. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo ha fallado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero tus cambios.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Los datos han cambiado mientras tanto. Vuelve a cargar los datos e inténtalo de nuevo.",
    },
    noVendor:
      "Falta el precio de proveedor para {{products}}. Añádelo antes de volver a hacer el pedido.",
    warehouseNotFound:
      "Este almacén no existe, está inactivo o pertenece a otra empresa.",
    productNotFound: "Este producto no existe o pertenece a otra empresa.",
    invalidRule: "La cantidad a pedir necesita un stock mínimo.",
    noCompany: "Aún no pertenece a ninguna empresa.",
    orderFailed:
      "No se pudo crear el borrador de pedido para {{vendor}}: {{reason}}",
  },
};
