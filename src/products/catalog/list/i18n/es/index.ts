import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  sales: {
    title: "Ventas y beneficio por producto",
    period: "Periodo",
    description:
      "Compara las ventas y consulta qué queda tras restar los costes de producto registrados.",
    noCompany: "Elige una empresa para ver cuánto ingresó por cada producto.",
  },
  tags: {
    products: "Productos",
    catalog: "Catálogo",
    list: "Lista",
  },
  enums: {
    productType: {
      service: "Servicio",
      physical: "Mercancía",
      digital: "Digital",
    },
  },
  get: {
    title: "Productos",
    titleShort: "Productos",
    description:
      "Consulta todos los productos de tu catálogo. Filtra por empresa, categoría, tipo o estado.",
    companyId: {
      label: "Empresa",
      description: "Filtrar productos pertenecientes a esta empresa",
    },
    categoryId: {
      label: "Categoría",
      description: "Filtros para productos en esta categoría",
    },
    type: {
      label: "Tipo de producto",
      description: "Filtro por servicio, físico o digital",
      placeholder: "Todos los tipos",
    },
    isActive: {
      label: "Únicamente activo",
      description: "Mostrar sólo productos activos",
    },
    page: {
      label: "Página",
      description: "Número de página (fotos a 1)",
    },
    pageSize: {
      label: "Por página",
      description: "Resultados por página (max 100)",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Revisa los filtros y vuelve a intentarlo",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para ver tu catálogo",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para ver este catálogo",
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
        description: "No se han encontrado productos",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Productos Conseguidos",
      description: "Aquí tienes los productos de tu catálogo.",
    },
    customFilters: "Filtros de campos propios",
    response: {
      defaultTaxRate: "Tipo de IVA del producto",
      custom: "Campos propios",
      customFields: "Definiciones de campos propios",
      id: "Producto ID",
      name: "Nombre del producto",
      type: "Tipo",
      sku: "SKU",
      basePrice: "Precio básico",
      currency: "Moneda",
      unit: "Dependencia",
      isActive: "Activa",
      isSubscription: "Suscripción",
      billingInterval: "Frecuencia de facturación",
      categoryId: "Categoría",
      createdAt: "Creado",
      total: "Total",
    },
    widget: {
      checkout: "Ofertas de pago de la plataforma",
      checkoutHint:
        "Consulta los planes, los paquetes y sus precios en este mercado. Para vincular la venta con la contabilidad, elige un producto de tu empresa y configura su oferta de pago.",
      checkoutReference: "Referencia de pago",
      checkoutCredits: "Créditos incluidos",
      oneTime: "Precio único",
      searchPage: "Nombre, código de artículo o precio base",
      noMatches: "No hay productos que coincidan en esta página",
      retry: "Reintentar",
      previous: "Anterior",
      next: "Siguiente",
      status: "Estado",
      import: "Importar",
      addProduct: "Añadir producto",
      active: "Activa",
      inactive: "Inactivo",
      empty:
        "No hay productos que coincidan. Ajusta los filtros o añade un producto.",
      columnProduct: "Producto",
      columnTypePrice: "Tipo / Precio / Estado",
      filterLoad: "Carga",
      filterAllTypes: "Todos los tipos",
      filterActiveOnly: "Activo solamente",
      filterAllStatus: "Situación general",
      recurring: "Recurriendo",
      billingMonthly: "Mensual",
      billingYearly: "Anual",
      navCategories: "Categorías",
      navTaxRates: "Tipos de IVA",
      back: "Atrás",
      count: "{{count}} productos",
      countOne: "1 producto",
      columnSku: "SKU",
      columnPrice: "Precio",
      emptyTitle: "Aún no hay productos",
      emptyMessage:
        "Aquí están los productos y servicios que vendes. Facturas, TPV y compras toman de ellos precio, unidad e IVA.",
      clearFilters: "Quitar filtros",
    },
  },
};
