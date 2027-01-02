import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "compras",
    vendorPrice: "tarifa proveedor",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "La empresa cuyos precios de proveedores gestionas.",
      placeholder: "Elige una empresa",
    },
    vendorId: {
      label: "Proveedor",
      description: "El proveedor que te vende este producto.",
      placeholder: "Elige un proveedor",
    },
    productId: {
      label: "Producto",
      description: "El producto que compras a este proveedor.",
      placeholder: "Elige un producto",
    },
    vendorProductCode: {
      label: "Referencia del proveedor",
      description:
        "El código de artículo propio del proveedor. Aparece en el pedido.",
      placeholder: "p. ej. ACM-4711",
    },
    vendorProductName: {
      label: "Descripción del proveedor",
      description: "El nombre que usa el proveedor para este producto.",
      placeholder: "p. ej. Silla de oficina, negra",
    },
    currency: {
      label: "Moneda",
      description: "Moneda del precio. Por defecto, la del proveedor.",
      placeholder: "EUR",
    },
    price: {
      label: "Precio unitario",
      description: "Precio neto por unidad a partir de esta cantidad.",
      placeholder: "0.00",
    },
    minQuantity: {
      label: "Cantidad mínima",
      description:
        "El precio se aplica a partir de esta cantidad. El reaprovisionamiento nunca pide menos.",
      placeholder: "1",
    },
    leadTimeDays: {
      label: "Plazo de entrega (días)",
      description: "Días desde el pedido hasta la entrega.",
      placeholder: "0",
    },
    isPreferred: {
      label: "Proveedor preferente",
      description:
        "El reaprovisionamiento pide primero a este proveedor. Solo puede haber un proveedor preferente por producto.",
    },
    validFrom: {
      label: "Válido desde",
      description:
        "Primer día en que se aplica el precio. Vacío: ya está vigente.",
    },
    validTo: {
      label: "Válido hasta",
      description:
        "Último día en que se aplica el precio. Vacío: sin fecha de fin.",
    },
    search: {
      label: "Buscar",
      description: "Proveedor, producto o referencia del proveedor.",
      placeholder: "Buscar precios",
    },
    includeArchived: {
      label: "Mostrar archivados",
      description: "Incluir también los precios archivados.",
    },
    priceId: {
      label: "Precio del proveedor",
      description: "El precio del proveedor que quieres cambiar.",
    },
  },
  response: {
    id: "ID",
    vendorName: "Proveedor",
    productName: "Producto",
    isActive: "Activo",
    canWrite: "Editable",
    total: "Precios",
  },
  list: {
    title: "Tarifas de proveedores",
    titleShort: "Tarifas de proveedores",
    description:
      "Cuánto cobra cada proveedor por producto, a partir de qué cantidad y en cuánto tiempo entrega.",
    success: {
      title: "Tarifas de proveedores cargadas",
      description: "Los precios de los proveedores están al día.",
    },
    widget: {
      import: "Importar DATANORM",
      add: "Añadir precio de proveedor",
      edit: "Editar",
      archive: "Archivar",
      empty:
        "Aún no hay precios de proveedor. Añade uno para que se use en los pedidos y en la reposición de existencias.",
      preferred: "Preferente",
      archived: "Archivado",
      expired: "Caducado",
      fromQuantity: "desde {{quantity}}",
      leadTime: "{{days}} días",
      validRange: "del {{from}} al {{to}}",
      validFromOnly: "desde el {{from}}",
      validToOnly: "hasta el {{to}}",
      always: "Sin límite",
      noCompany: "Todavía no perteneces a ninguna empresa.",
      panelTitle: "Tarifas de proveedores",
    },
  },
  create: {
    title: "Añadir precio de proveedor",
    titleShort: "Nuevo precio",
    description:
      "Registra el precio de un producto de un proveedor. Se usará en los pedidos y en la reposición de existencias.",
    success: {
      title: "Precio de proveedor guardado",
      description:
        "Las nuevas líneas de pedido de este producto usan este precio.",
    },
  },
  update: {
    title: "Editar precio de proveedor",
    titleShort: "Editar precio",
    description:
      "Cambia el precio, la cantidad, el plazo de entrega o la vigencia.",
    success: {
      title: "Precio de proveedor actualizado",
      description: "El cambio se aplica a las nuevas líneas de pedido.",
    },
  },
  archive: {
    title: "Archivar precio de proveedor",
    titleShort: "Archivar",
    description: "Dejar de usar este precio en pedidos nuevos.",
    consequence:
      "Los pedidos de compra existentes conservan sus precios. Las líneas nuevas y el reaprovisionamiento ignoran este precio.",
    success: {
      title: "Precio de proveedor archivado",
      description: "Los pedidos nuevos ya no usan este precio.",
    },
  },
  widget: {
    back: "Volver",
    cancel: "Cancelar",
    create: "Guardar precio",
    save: "Guardar cambios",
    more: "Código del proveedor, cantidad mínima y fechas",
  },
  datanorm: {
    title: "Importar un catálogo DATANORM",
    titleShort: "DATANORM",
    description:
      "Carga artículos, precios y familias de tu mayorista. Ves lo que cambia antes de guardar.",
    enter: "Importar",
    entered: "Importado",
    version: "Versión DATANORM",
    articles: "Artículos",
    changeNew: "Nuevos",
    changePrice: "Precio nuevo",
    changeSame: "Sin cambios",
    changeArchived: "Archivados",
    changeNumber: "Nuevo número",
    charset: "Juego de caracteres",
    charsets: {
      utf8: "UTF-8",
      windows1252: "Windows (ANSI)",
      dos: "DOS (850/437)",
    },
    noteCharset:
      "Leído como {{charset}}. Revise las diéresis en la lista de abajo.",
    tiers: "Precios por cantidad",
    categories: "Familias de artículos",
    unknown: "Artículos desconocidos",
    withoutPrice: "Sin precio",
    withoutListPrice: "Sin precio de tarifa",
    withoutDiscount: "Sin descuento",
    missingGroups: "Grupos sin descuento",
    unreadable: "Líneas ilegibles",
    choose: "Elegir archivos",
    other: "Elegir otros archivos",
    done: "El catálogo está importado.",
    show: "Ver precios del proveedor",
    summary: "Resultado",
    check: "Lo que va a cambiar",
    nothing: "No cambia nada.",
    noteDiscount:
      "Con tarifa pero sin descuento, los nuevos se guardan a precio de tarifa: {{count}} (grupos: {{groups}}). Añade el archivo .RAB para obtener tu precio.",
    noteListPrice:
      "Artículos nuevos sin tarifa, su precio de venta queda en 0 hasta que lo fijes: {{count}}.",
    notePrice: "Artículos nuevos sin precio, omitidos: {{count}}.",
    noteUnknown:
      "Líneas de precio de artículos que este proveedor aún no ha enviado: {{count}}. Importa primero DATANORM.001.",
    noteUnreadable: "Líneas ilegibles, omitidas: {{count}} ({{lines}})",
    noteKept:
      "Los nombres y precios de venta de tus productos actuales no cambian.",
    unit: "Unidad",
    listPrice: "Precio de tarifa",
    yourPrice: "Tu precio",
    change: "Cambio",
    more: "Se muestran los primeros {{count}} artículos.",
    import: "Importar ahora",
    entering: "Importando…",
    files: {
      label: "Archivos DATANORM",
      description:
        "Los archivos del mayorista: DATANORM.001 y, si los tienes, .RAB, .WRG y DATPREIS. Selecciónalos todos a la vez.",
    },
    success: {
      title: "Archivos leídos",
      description: "El resultado muestra lo que cambió.",
    },
    errors: {
      tooLarge:
        "Los archivos son demasiado grandes o demasiados. Importa menos a la vez.",
      notDatanorm: "No son archivos DATANORM 4 o 5.",
      noArticles: "Los archivos no contienen artículos ni precios.",
      partial:
        "La importación se detuvo a medias. Importa otra vez los mismos archivos: nada se añade dos veces.",
      tooMany: "Más de {{max}} artículos. Importa el catálogo por partes.",
    },
  },
  errors: {
    validation: {
      title: "Revisa el precio",
      description: "Falta algún campo o no es válido.",
    },
    network: {
      title: "Problema de conexión",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description:
        "Inicia sesión para gestionar los precios de los proveedores.",
    },
    forbidden: {
      title: "Sin acceso",
      description:
        "Necesitas permiso para modificar las compras de esta empresa.",
    },
    notFound: {
      title: "Precio de proveedor no encontrado",
      description:
        "Este precio de proveedor no existe o pertenece a otra empresa.",
    },
    server: {
      title: "Error del servidor",
      description:
        "No se pudo guardar el precio del proveedor. Inténtalo de nuevo.",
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
        "El precio cambió mientras tanto. Recarga la página e inténtalo de nuevo.",
    },
    vendorNotFound:
      "Este proveedor no existe, está inactivo o pertenece a otra empresa.",
    productNotFound: "Este producto no existe o pertenece a otra empresa.",
    invalidValidity:
      "La fecha de fin debe ser igual o posterior a la fecha de inicio.",
    noCompany: "Todavía no perteneces a ninguna empresa.",
  },
};
