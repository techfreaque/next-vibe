import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ventas",
  tags: {
    sales: "ventas",
    pricelist: "tarifa",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "La empresa a la que pertenece esta tarifa.",
      placeholder: "Elige una empresa",
    },
    pricelistId: {
      label: "Tarifa",
      description: "La tarifa que quieres abrir o cambiar.",
    },
    itemId: {
      label: "Regla de precio",
      description: "La regla de precio que se va a eliminar.",
    },
    name: {
      label: "Nombre",
      description: "Por ejemplo, Mayoristas o Clientes VIP.",
      placeholder: "Mayoristas",
    },
    currency: {
      label: "Moneda",
      description:
        "Solo se aplica a presupuestos, pedidos y facturas en esta moneda.",
      placeholder: "EUR",
    },
    isDefault: {
      label: "Tarifa por defecto de la empresa",
      description:
        "Se aplica a los clientes que no tienen tarifa propia. Una por moneda.",
    },
    productId: {
      label: "Producto",
      description: "Déjalo vacío para aplicar la regla a todos los productos.",
      placeholder: "Todos los productos",
    },
    minQuantity: {
      label: "A partir de",
      description: "La regla se aplica desde esta cantidad por línea.",
      placeholder: "1",
    },
    fixedPrice: {
      label: "Precio unitario fijo",
      description: "Precio neto por unidad. Indica este precio o un descuento.",
      placeholder: "80,00",
    },
    discountPercent: {
      label: "Descuento sobre precio de tarifa (%)",
      description:
        "Porcentaje que se descuenta del precio de tarifa del producto.",
      placeholder: "10",
    },
    validFrom: {
      label: "Válida desde",
      description:
        "Primer día en que se aplica. Sin fecha, se aplica desde ya.",
      placeholder: "Elige una fecha",
    },
    validTo: {
      label: "Válida hasta",
      description: "Último día en que se aplica. Sin fecha, no caduca.",
      placeholder: "Elige una fecha",
    },
    sortOrder: {
      label: "Orden",
      description: "Desempata reglas equivalentes: gana el número más bajo.",
      placeholder: "0",
    },
  },
  response: {
    id: "ID",
    name: "Nombre",
    currency: "Moneda",
    isDefault: "Por defecto",
    isActive: "Activa",
    itemCount: "Reglas",
    canWrite: "Editable",
    items: "Reglas de precio",
    product: "Producto",
    allProducts: "Todos los productos",
    minQuantity: "Desde cant.",
    price: "Precio",
    validity: "Vigencia",
    always: "Siempre",
  },
  prices: {
    title: "Lo que paga un cliente",
    titleShort: "Consultar precio",
    description:
      "Consulta qué precio se aplica a una línea de un presupuesto, pedido o factura según la tarifa del cliente y los descuentos por cantidad.",
    customer: "Cliente",
    customerHint: "Vacío = el precio sin cliente.",
    items: "Productos",
    itemsHint: "Producto y cantidad de cada línea.",
    quantity: "Cantidad",
    none: "Sin precio",
  },
  list: {
    title: "Tarifas",
    titleShort: "Tarifas",
    description:
      "Define precios por cliente y por volumen. Las líneas nuevas de presupuestos, pedidos y facturas toman el precio de la tarifa del cliente.",
    success: {
      title: "Tarifas cargadas",
      description: "Aquí tienes las tarifas de la empresa.",
    },
    widget: {
      add: "Nueva tarifa",
      empty:
        "Todavía no hay tarifas. Las líneas usan el precio de tarifa del producto.",
      defaultBadge: "Por defecto",
    },
  },
  get: {
    title: "Tarifa",
    titleShort: "Tarifa",
    description: "Las reglas de precio de una tarifa.",
    success: {
      title: "Tarifa cargada",
      description: "Aquí tienes la tarifa y sus reglas.",
    },
    widget: {
      addItem: "Añadir regla de precio",
      edit: "Editar",
      archive: "Archivar",
      remove: "Eliminar",
      noItems: "Todavía no hay reglas de precio.",
      discount: "{{percent}} % de descuento sobre el precio de tarifa",
      fromTo: "del {{from}} al {{to}}",
      from: "desde el {{date}}",
      until: "hasta el {{date}}",
      archived: "Archivada",
    },
  },
  create: {
    title: "Nueva tarifa",
    titleShort: "Nueva tarifa",
    description:
      "Ponle nombre y elige la moneda. Después añade las reglas de precio.",
    success: {
      title: "Tarifa creada",
      description: "Añade reglas de precio y luego asígnala a tus clientes.",
    },
    widget: {
      openPricelist: "Abrir tarifa",
    },
  },
  update: {
    title: "Editar tarifa",
    titleShort: "Editar",
    description:
      "Cámbiale el nombre o conviértela en la tarifa por defecto de la empresa.",
    success: {
      title: "Tarifa guardada",
      description: "Las líneas nuevas usan la tarifa modificada.",
    },
  },
  archive: {
    title: "Archivar tarifa",
    titleShort: "Archivar",
    description: "Las líneas nuevas dejarán de usar esta tarifa.",
    success: {
      title: "Tarifa archivada",
      description:
        "Las líneas nuevas usan el precio de tarifa del producto o la tarifa por defecto de la empresa.",
    },
    widget: {
      consequence:
        "Los presupuestos, pedidos y facturas existentes conservan sus precios. Los clientes con esta tarifa pasan a la tarifa por defecto de la empresa.",
    },
  },
  itemAdd: {
    title: "Añadir regla de precio",
    titleShort: "Añadir regla",
    description:
      "Define un precio fijo o un descuento sobre el precio de tarifa para un producto o para todos.",
    success: {
      title: "Regla de precio añadida",
      description: "Desde ahora se aplica a las líneas nuevas.",
    },
  },
  itemRemove: {
    title: "Eliminar regla de precio",
    titleShort: "Eliminar regla",
    description: "Quita esta regla de la tarifa.",
    success: {
      title: "Regla de precio eliminada",
      description: "Los documentos existentes conservan sus precios.",
    },
    widget: {
      consequence:
        "Los presupuestos, pedidos y facturas existentes conservan sus precios.",
    },
  },
  widget: {
    back: "Volver",
    cancel: "Cancelar",
    create: "Crear",
    save: "Guardar",
  },
  errors: {
    noCompany: "Todavía no perteneces a ninguna empresa.",
    pricelistNotFound: "Esta tarifa no existe en esta empresa.",
    itemNotFound: "Esta regla de precio no existe en esta tarifa.",
    priceOrDiscount: "Indica un precio fijo o un descuento, pero no ambos.",
    validity: "La fecha de fin no puede ser anterior a la de inicio.",
    productNotFound: "Este producto no existe en esta empresa.",
    archived: "Las tarifas archivadas no se pueden modificar.",
    invalidCurrency: "Esta moneda no está disponible.",
    validation: {
      title: "Revisa los datos",
      description: "Faltan valores o hay alguno fuera de rango.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para gestionar las tarifas.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Tu rol en esta empresa no permite modificar tarifas.",
    },
    notFound: {
      title: "No encontrada",
      description: "Esta tarifa no existe en esta empresa.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo procesar la tarifa.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo ha fallado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Primero guarda o descarta tus cambios.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Alguien ha cambiado la tarifa mientras tanto. Recarga e inténtalo otra vez.",
    },
  },
};
