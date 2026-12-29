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
