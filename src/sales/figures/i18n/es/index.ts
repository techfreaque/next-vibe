import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    commissionWarnings: "Comisión: qué revisar",
    commission: "Comisión ganada",
  },
  tags: {
    sales: "ventas",
  },
  get: {
    title: "Cifras de ventas",
    titleShort: "Cifras",
    description:
      "Presupuestos abiertos, pedidos, ventas y documentos pendientes, en cifras para los paneles.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "Elige la empresa cuyas ventas quieres ver.",
      },
      range: "Periodo",
      figures: "Solo estas cifras",
    },
    figures: {
      commissionAttribution: "Ventas detrás de la comisión",
      commissionSummary: "Comisión por moneda",
      productProfit: {
        label: "Lo que queda tras la compra",
        unknown:
          "Aún no se puede clasificar ningún producto. Añade abajo los precios de compra que faltan.",
        description:
          "Compara lo que queda después de la compra, por moneda. Usamos primero los costes registrados y estimamos los que faltan con el precio de compra por unidad. Los productos sin resultado quedan al final. No se descuentan el alquiler ni los sueldos.",
        sales: "Ventas sin impuestos",
        cost: "Costes de compra registrados",
        missing: "Falta el precio de compra",
        amount: "Importe restante",
        basis: "Base del cálculo",
        estimated: "Estimado",
        recorded: "Costes registrados",
        foreignCurrency: "Venta en otra moneda",
        addPrice: "Añadir precio de compra",
        editPrice: "Cambiar precio de compra",
      },
      productRevenue: {
        label: "Ingresos por ventas antes de impuestos y después de abonos",
        description:
          "Ordena los productos por moneda según las ventas de factura y caja contabilizadas en el periodo elegido, menos los abonos y reembolsos. No incluye costes. Los abonos sin producto se muestran aparte.",
        product: "Producto",
        rank: "Puesto",
        unallocated: "Abonos sin producto",
      },
      openQuotes: {
        label: "Presupuestos abiertos",
      },
      quotedAmount: {
        label: "Presupuestado, aún sin pedido",
      },
      ordersToShip: {
        label: "Por entregar",
      },
      ordersToInvoice: {
        label: "Pedidos de venta por facturar",
      },
      confirmedOrders: {
        label: "Pedidos de venta confirmados",
      },
      soldAmount: {
        label: "Importe vendido",
      },
      salesByMonth: {
        label: "Ventas por mes",
      },
      requestList: {
        label: "Solicitudes de clientes",
      },
      draftOrderList: {
        label: "Pedidos de venta en borrador",
      },
      orderToInvoiceList: {
        label: "Qué pedidos de venta facturar",
      },
      latestDocuments: {
        label: "Últimos pedidos y presupuestos",
      },
      commission: {
        label: "Comisión",
        description: "Lo que ganan tus vendedores en el periodo",
      },
      commissionByPerson: {
        label: "Comisión por vendedor",
        description: "Ventas y comisión de cada persona en el periodo",
      },
    },
    columns: {
      salesperson: "Vendedor",
      number: "Número",
      kind: "Tipo",
      customer: "Cliente",
      date: "Fecha",
      total: "Total",
      sales: "Ventas",
      request: "Solicitud",
      stage: "Etapa",
      status: "Estado",
      value: "Valor",
    },
    kinds: {
      quote: "Presupuesto",
      order: "Pedido",
    },
    links: {
      quotes: "Todos los presupuestos",
      orders: "Todos los pedidos",
      sales: "Todas las ventas",
      requests: "Todas las solicitudes",
    },
    errors: {
      validation: {
        title: "Revisa los datos",
        description: "El identificador de la empresa no es válido.",
      },
      unauthorized: {
        title: "Inicia sesión primero",
        description: "Inicia sesión para ver tus ventas.",
      },
      forbidden: {
        title: "Sin acceso a esta empresa",
        description: "No eres miembro de esta empresa.",
      },
      conflict: {
        title: "Los datos han cambiado",
        description:
          "Los datos cambiaron durante la carga. Vuelve a cargar el resumen.",
      },
      server: {
        title: "No se pudieron cargar tus ventas",
        description:
          "El servidor no pudo cargar el resumen. Inténtalo otra vez.",
      },
      unknown: {
        title: "Algo salió mal",
        description: "No se pudo cargar el resumen. Inténtalo otra vez.",
      },
      network: {
        title: "Sin conexión",
        description: "Comprueba tu conexión a internet e inténtalo otra vez.",
      },
      notFound: {
        title: "Empresa no encontrada",
        description: "Esta empresa no existe o se ha eliminado.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarda o descarta primero tus cambios.",
      },
    },
    success: {
      title: "Resumen de ventas cargado",
      description: "Tus presupuestos y pedidos actuales.",
    },
  },
};
