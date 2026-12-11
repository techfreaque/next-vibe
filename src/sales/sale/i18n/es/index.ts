import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ventas",
  tags: {
    sales: "ventas",
    register: "registro de ventas",
  },
  enums: {
    channel: {
      website: "Web",
      pos: "Caja de tienda",
      invoice: "Factura",
    },
    kind: {
      sale: "Venta",
      refund: "Reembolso",
    },
  },
  list: {
    title: "Todas las ventas",
    titleShort: "Todas las ventas",
    description:
      "Cada venta y cada reembolso en una sola lista: pagos en la web, facturas y caja de tienda, con la fecha del cobro.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "La empresa cuyas ventas quiere ver.",
      },
      search: {
        label: "Buscar",
        description: "Número o nombre del cliente.",
        placeholder: "Número o cliente",
      },
      channel: {
        label: "Canal",
        description: "Dónde se hizo la venta.",
        placeholder: "Todos los canales",
      },
      kind: {
        label: "Tipo",
        description: "Ventas o reembolsos.",
        placeholder: "Ventas y reembolsos",
      },
      from: { label: "Desde", description: "Primer día (fecha de factura)." },
      to: { label: "Hasta", description: "Último día (fecha de factura)." },
      page: { label: "Página", description: "Número de página." },
      pageSize: { label: "Por página", description: "Filas por página." },
    },
    response: {
      total: "Número de ventas",
      currentPage: "Página",
      pageSizeApplied: "Por página",
      pageCount: "Páginas",
      selectedCompanyId: "Empresa",
      sales: "Ventas",
      id: "ID",
      source: "Documento",
      day: "Fecha",
      number: "Número",
      customerName: "Cliente",
      channel: "Canal",
      provider: "Proveedor de pago",
      kind: "Tipo",
      currency: "Moneda",
      amount: "Importe",
      totals: "Totales por moneda",
    },
    widget: {
      loading: "Cargando ventas...",
      empty: "No hay ventas en este periodo.",
      emptyHint:
        "Los pagos en la web, las facturas y las ventas en caja aparecen aquí el día del pago.",
      noMatch: "Ninguna venta coincide con estos filtros.",
      count: "{{shown}} de {{total}} ventas",
      previous: "Anterior",
      next: "Siguiente",
      pageOf: "Página {{page}} de {{pages}}",
      noCustomer: "Sin cliente",
      presetThisYear: "Este año",
      presetRefunds: "Reembolsos",
      presetWebsite: "Web",
      all: "Todo",
    },
    errors: {
      validation: {
        title: "Revise los datos",
        description: "Un valor de filtro no es válido.",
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
        title: "Los datos cambiaron",
        description: "Algo cambió durante la carga. Recargue la lista.",
      },
      server: {
        title: "No se cargaron las ventas",
        description:
          "El servidor no pudo cargar las ventas. Inténtelo de nuevo.",
      },
      unknown: {
        title: "Algo salió mal",
        description: "No se pudieron cargar las ventas. Inténtelo de nuevo.",
      },
      network: {
        title: "Sin conexión",
        description: "Revise su conexión a internet e inténtelo de nuevo.",
      },
      notFound: {
        title: "Empresa no encontrada",
        description: "Esta empresa no existe o fue eliminada.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarde o descarte primero sus cambios.",
      },
    },
    success: {
      title: "Ventas cargadas",
      description: "Todas las ventas y reembolsos del periodo.",
    },
  },
};
