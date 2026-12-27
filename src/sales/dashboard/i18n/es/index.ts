import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ventas",
  tags: {
    sales: "ventas",
    dashboard: "panel",
  },
  get: {
    title: "Resumen de ventas",
    titleShort: "Resumen",
    description:
      "Presupuestos abiertos, pedidos por entregar y por facturar y lo que ha vendido este mes.",
    companyId: {
      label: "Empresa",
      description: "La empresa cuyas ventas quiere ver.",
    },
    response: {
      selectedCompanyId: "Empresa",
      canWrite: "Puede crear presupuestos y pedidos",
      openQuoteCount: "Presupuestos abiertos",
      toDeliverCount: "Por entregar",
      toInvoiceCount: "Por facturar",
      confirmedThisMonthCount: "Pedidos este mes",
      moneyByCurrency: "Importes por moneda",
      salesByMonth: "Ventas por mes este año",
      recent: "Últimos pedidos y presupuestos",
    },
    widget: {
      workQueue: "Tareas de ventas",
      invoiceWork: "{{count}} pedidos por facturar",
      invoiceWorkHelp: "Revisa el pedido y crea su factura.",
      reviewOrders: "Revisar pedidos",
      invoices: "Facturas",
      requests: "Solicitudes",
      drafts: "Pedidos en borrador",
      openRequest: "Abrir solicitud",
      allRequests: "Todas las solicitudes",
      reviewOrder: "Revisar pedido",
      loading: "Cargando sus ventas...",
      noCompany:
        "Todavía no pertenece a ninguna empresa. Cree una o pida una invitación.",
      kpiOpenQuotes: "Presupuestos abiertos",
      kpiToDeliver: "Por entregar",
      kpiToInvoice: "Por facturar",
      kpiConfirmedThisMonth: "Pedidos este mes",
      openQuotesValue: "Presupuestado, aún sin pedido",
      salesThisMonth: "Vendido este mes",
      recent: "Últimos pedidos y presupuestos",
      noRecent:
        "Aún no hay presupuestos ni pedidos. Empiece con un presupuesto.",
      colNumber: "Número",
      colKind: "Tipo",
      colCustomer: "Cliente",
      colDate: "Fecha",
      colTotal: "Total",
      kindQuote: "Presupuesto",
      kindOrder: "Pedido",
      newQuote: "Nuevo presupuesto",
      newOrder: "Nuevo pedido",
      allOrders: "Todos los pedidos",
      allQuotes: "Todos los presupuestos",
      salesByMonth: "Ventas por mes (este año)",
      noSalesThisYear: "Todavía no hay ventas este año.",
      colMonth: "Mes",
      colSales: "Ventas",
      allSales: "Todas las ventas",
    },
    errors: {
      validation: {
        title: "Revise los datos",
        description: "El identificador de la empresa no es válido.",
      },
      unauthorized: {
        title: "Inicie sesión primero",
        description: "Inicie sesión para ver sus ventas.",
      },
      forbidden: {
        title: "Sin acceso a esta empresa",
        description: "No es miembro de esta empresa.",
      },
      conflict: {
        title: "Los datos han cambiado",
        description:
          "Algo cambió durante la carga. Vuelva a cargar el resumen.",
      },
      server: {
        title: "No se pudieron cargar sus ventas",
        description:
          "El servidor no pudo cargar el resumen. Inténtelo de nuevo.",
      },
      unknown: {
        title: "Algo salió mal",
        description: "No se pudo cargar el resumen. Inténtelo de nuevo.",
      },
      network: {
        title: "Sin conexión",
        description: "Compruebe su conexión a internet e inténtelo de nuevo.",
      },
      notFound: {
        title: "Empresa no encontrada",
        description: "Esta empresa no existe o se ha eliminado.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarde o descarte primero sus cambios.",
      },
    },
    success: {
      title: "Resumen de ventas cargado",
      description: "Sus presupuestos y pedidos actuales.",
    },
  },
};
