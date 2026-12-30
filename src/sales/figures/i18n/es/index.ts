import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
      commissionAttribution: "Comisión por comercial",
      commissionSummary: "Total",
      productProfit: {
        unknown:
          "No se puede calcular el beneficio bruto. Ningún producto tiene costes registrados para todas sus ventas y devoluciones del periodo.",
        label: "Beneficio bruto con los costes de existencias registrados",
        description:
          "Ventas antes de impuestos y después de abonos, menos los costes de existencias registrados. El beneficio se muestra si cada venta y devolución del producto tiene un movimiento de caja asociado en la moneda de la empresa. Las facturas no enlazan directamente con esos costes. Se excluyen los gastos generales.",
        sales: "Ventas netas",
        cost: "Costes de existencias registrados",
        missing: "Ventas o devoluciones sin coste asociado",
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
        label: "Por facturar",
      },
      confirmedOrders: {
        label: "Pedidos",
      },
      soldAmount: {
        label: "Vendido",
      },
      salesByMonth: {
        label: "Ventas por mes",
      },
      requestList: {
        label: "Solicitudes",
      },
      draftOrderList: {
        label: "Pedidos en borrador",
      },
      orderToInvoiceList: {
        label: "Por facturar",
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
