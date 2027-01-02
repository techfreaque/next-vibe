import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Servicio",
      physical: "Mercancía",
      digital: "Digital",
    },
  },
  tags: {
    products: "Productos",
    catalog: "Catálogo",
    update: "Actualización",
  },
  patch: {
    title: "Editar producto",
    titleShort: "Editar producto",
    description: "Actualizar campos en un producto de catálogo existente.",
    purchasePrice: {
      title: "Precio de compra",
      label: "Precio de compra por unidad",
      description:
        "Indica lo que pagas por unidad sin impuestos. La clasificación lo usa para estimar los costes de compra que faltan.",
      invalid: "Introduce un precio de compra válido, igual o mayor que cero.",
      currencyChanged:
        "Ha cambiado la moneda del producto. Vuelve al informe e introduce el precio de nuevo.",
      save: "Guardar precio de compra",
      saved: "Precio de compra guardado",
      next: "Consulta la nueva clasificación. Añade los precios de los demás productos que aún no los tienen.",
      back: "Ver clasificación",
    },
    productId: {
      label: "Producto ID",
      description: "El ID del producto para actualizar",
    },
    name: {
      label: "Nombre del producto",
      description: "Nombre actualizado para el producto",
      placeholder: "Paquete de diseño web",
    },
    productDescription: {
      label: "Descripción",
      description: "Descripción actualizada del producto",
      placeholder: "Diseño completo del sitio web incluyendo hasta 5 páginas",
    },
    sku: {
      label: "Referencia",
      description: "Tu propio código para este producto",
      placeholder: "WD-001",
    },
    ean: {
      label: "EAN",
      description: "El número del código de barras del artículo (EAN/GTIN)",
      placeholder: "4012345678901",
    },
    type: {
      label: "Tipo de producto",
      description: "Tipo de producto actualizado",
      placeholder: "Elige el tipo de producto",
    },
    unit: {
      label: "Unidad",
      description: "A qué se refiere el precio: hora, pieza, licencia",
      placeholder: "hora",
    },
    basePrice: {
      label: "Precio neto",
      description: "Sin IVA, por unidad",
      placeholder: "150.00",
    },
    currency: {
      label: "Moneda",
      description: "Código ISO de tres letras de la moneda",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "IVA",
      description:
        "Se usa en presupuestos y facturas nuevos. En decimal: 0.19 para el 19 %",
      placeholder: "0.19",
    },
    categoryId: {
      label: "Categoría",
      description: "Agrupa tus productos en las listas",
    },
    imageUrl: {
      label: "Imagen URL",
      description: "Nueva URL de la imagen del producto",
      placeholder: "https://example.com/product.jpg",
    },
    isActive: {
      label: "Activa",
      description: "Si el producto está disponible en el catálogo",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Revisa los campos y vuelve a intentarlo",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para actualizar un producto",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para actualizar este producto",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
      server: {
        title: "Error del servidor",
        description: "Algo salió mal en nuestro extremo. inténtalo de nuevo",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      network: {
        title: "Error de red",
        description: "Revisa tu conexión y vuelve a intentarlo",
      },
      notFound: {
        title: "No encontrado",
        description: "Producto no encontrado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Los cambios están guardados.",
      description: "Los detalles del producto han sido guardados.",
    },
    response: {
      id: "Producto ID",
      name: "Nombre del producto",
    },
    widget: {
      save: "Guardar cambios",
      catalogCompany: "Empresa del catálogo",
      billingCadence: "Frecuencia de facturación",
      oneTime: "Compra única",
      personalCatalog: "Catálogo personal",
      companyUnavailable: "Nombre de la empresa no disponible",
      couldNotLoad: "No se pudo cargar el producto.",
      retry: "Reintentar",
      backToList: "Volver a Productos",
      back: "Atrás",
    },
  },
};
