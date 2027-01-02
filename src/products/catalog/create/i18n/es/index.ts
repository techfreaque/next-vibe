import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Servicio",
      physical: "Mercancía",
      digital: "Digital",
    },
  },
  variants: {
    title: "Tallas y precios",
    add: "Añadir tallas",
    name: "Talla",
    price: "Precio por unidad",
    addMore: "Añadir otra talla",
    remove: "Quitar talla",
    single: "Usar un solo precio",
    nameError: "Pon un nombre distinto a cada talla.",
    priceError: "Introduce un precio igual o superior a cero.",
    saved:
      "Guardaste {{count}} tallas, cada una con su precio de venta. Ya puedes registrar las existencias de cada talla.",
  },
  tags: {
    products: "Productos",
    catalog: "Catálogo",
    create: "Crear",
  },
  opening: {
    piece: "unidad",
    quantity: "Existencias iniciales",
    warehouse: "Almacén para las existencias iniciales",
    more: "Más datos",
    saved: "Hay {{quantity}} en el almacén. El producto está guardado.",
    viewStock: "Ver existencias",
    warehouseError:
      "Las existencias iniciales necesitan un almacén activo de tu empresa.",
    quantityError:
      "Introduce una cantidad a partir de 0 con hasta cuatro decimales.",
    priceHint: "Por unidad, sin impuestos",
    nameExample: "p. ej., Taza de cerámica",
  },
  post: {
    title: "Nuevo producto",
    titleShort: "Nuevo producto",
    description: "Añadir un producto o servicio a tu catálogo.",
    name: {
      label: "Nombre del producto",
      description: "Nombre del producto o servicio",
      placeholder: "Paquete de diseño web",
    },
    productDescription: {
      label: "Descripción",
      description: "Breve descripción de lo que el producto o servicio incluye",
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
      description: "Ya sea un servicio, bien físico o elemento digital",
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
      description: "Código de moneda ISO de 3 letras",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "IVA",
      description:
        "Se usa en presupuestos y facturas nuevos. En decimal: 0.19 para el 19 %",
      placeholder: "0.19",
    },
    companyId: {
      label: "Empresa",
      description: "Asocia este producto con una empresa",
    },
    categoryId: {
      label: "Categoría",
      description: "Agrupa tus productos en las listas",
    },
    imageUrl: {
      label: "Imagen URL",
      description: "URL a una imagen de producto",
      placeholder: "https://example.com/product.jpg",
    },
    isSubscription: {
      label: "Producto de suscripción",
      description: "Cobra a los clientes de forma periódica",
    },
    billingInterval: {
      label: "Intervalo de facturación",
      description: "Cuantas veces se cobran los clientes",
      placeholder: "Seleccionar intervalo",
      monthly: "Mensual",
      yearly: "Anual",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Revisa los campos del formulario y vuelve a intentarlo",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para crear un producto",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para crear este producto",
      },
      conflict: {
        title: "Ya existe.",
        description: "Un producto con este SKU ya existe",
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
        description: "No se encontró el recurso",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Producto creado",
      description: "Tu producto ya está en el catálogo.",
    },
    response: {
      id: "Producto ID",
      name: "Nombre del producto",
    },
    widget: {
      save: "Guardar producto",
      otherRate: "Otro tipo",
      viewProduct: "Ver producto",
      backToList: "Volver a Productos",
      back: "Atrás",
    },
  },
};
