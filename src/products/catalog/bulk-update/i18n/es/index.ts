import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  group: {
    title: "Cambiar los precios de un grupo",
    category: "Grupo de productos",
    percent: "Cambio de precio",
    hint: "Escribe 5 para subir los precios un 5 %. Usa el signo menos para bajarlos.",
    apply: "Cambiar precios de venta",
    saved: "Se cambiaron los precios de {{count}} productos un {{change}}.",
    view: "Ver productos del grupo",
    categoryError: "Elige un grupo que tenga productos de esta empresa.",
    percentError:
      "Introduce un porcentaje mayor que −100 y de hasta 1000, distinto de cero.",
    scope:
      "Cambian los precios de venta del grupo. Los documentos anteriores conservan sus precios y siguen aplicándose las reglas de las tarifas.",
    preview: "Revisa los nuevos precios",
    before: "Precio actual",
    after: "Nuevo precio",
    example: "{{before}} → {{after}}",
  },
  tags: {
    products: "productos",
  },
  enums: {
    productType: {
      service: "Servicio",
      physical: "Producto físico",
      digital: "Digital",
    },
  },
  title: "Editar los productos seleccionados",
  titleShort: "Editar productos",
  description:
    "Cambia el mismo campo en varios productos a la vez: tipo, categoría, estado activo, unidad, moneda o tipo impositivo.",
  success: {
    title: "Productos actualizados",
    description: "Cada producto seleccionado muestra si cambió.",
  },
  fields: {
    ids: "Productos",
    type: "Tipo",
    categoryId: "Categoría",
    isActive: "Activo",
    isActiveHint:
      "Los productos inactivos siguen en documentos anteriores, pero ya no aparecen en los nuevos.",
    unit: "Unidad",
    unitPlaceholder: "p. ej. unidad, hora, kg",
    currency: "Moneda",
    defaultTaxRate: "Tipo impositivo por defecto",
    defaultTaxRateHint: "Como fracción: 0,2 equivale al 20 %.",
  },
  response: {
    updated: "Cambiados",
    failed: "Sin cambios",
    results: "Resultado por producto",
  },
  errors: {
    noChange: "Elige el campo que quieras cambiar.",
    validation: {
      title: "Revisa el valor",
      description: "Falta el valor o tiene un formato incorrecto.",
    },
    network: {
      title: "Sin conexión",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Los productos pertenecen a una cuenta.",
    },
    forbidden: {
      title: "No permitido",
      description:
        "Para cambiar productos de la empresa necesita permisos de administrador.",
    },
    notFound: {
      title: "No encontrado",
      description: "Algunos productos no existen.",
    },
    server: {
      title: "Error del servidor",
      description: "Algo ha fallado. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Inténtalo de nuevo o recarga la página.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero tus cambios.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Se ha guardado otro cambio antes. Recarga la página y vuelve a intentarlo.",
    },
  },
};
