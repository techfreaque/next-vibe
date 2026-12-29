import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "productos",
  },
  enums: {
    productType: {
      service: "Servicio",
      physical: "Física",
      digital: "Digital",
    },
  },
  title: "Editar los productos seleccionados",
  titleShort: "Editar productos",
  description:
    "Cambie un campo en muchos productos a la vez: tipo, categoría, activo, unidad, moneda o tipo impositivo.",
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
      title: "Revise el valor",
      description: "Falta el valor o tiene un formato incorrecto.",
    },
    network: {
      title: "Sin conexión",
      description: "No se pudo conectar con el servidor. Inténtelo de nuevo.",
    },
    unauthorized: {
      title: "Inicie sesión",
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
      description: "Algo falló de nuestro lado. Inténtelo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Inténtelo de nuevo o recargue la página.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarde o descarte primero sus cambios.",
    },
    conflict: {
      title: "Conflicto",
      description: "Otro cambio llegó antes. Recargue e inténtelo de nuevo.",
    },
  },
};
