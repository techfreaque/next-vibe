import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Facturas de esta lista",
  },
  unpaid: "Pendientes de pago",
  category: "Facturación",
  tags: {
    payment: "pago",
    invoice: "factura",
  },
  get: {
    title: "Facturas de clientes",
    titleShort: "Facturas de clientes",
    description:
      "Busca por número de documento, ID de factura o ID de cliente. Filtra por empresa o estado.",
    form: {
      title: "Filtros de facturas",
      description: "Filtrar la lista de facturas",
    },
    response: {
      customerName: "Cliente",
      total: "Total",
      invoices: "Facturas",
      id: "ID de factura",
      invoiceSequenceNumber: "Número de factura",
      customerId: "ID de cliente",
      currency: "Moneda",
      status: "Estado",
      amount: "Importe",
      invoiceDate: "Fecha de factura",
      dueDate: "Vencimiento",
      notes: "Notas",
      lineCount: "Número de líneas",
      amountPaid: "Importe pagado",
      amountDue: "Importe pendiente",
      isOverdue: "Vencida",
      createdAt: "Fecha de creación",
      updatedAt: "Última actualización",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de filtro inválidos",
      },
      server: {
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Ocurrió un error de red",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Tienes que ser miembro de esta empresa",
      },
      notFound: {
        title: "No encontrado",
        description: "Empresa no encontrada",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Se ha cargado la lista de facturas",
    },
  },
  enums: {
    invoiceStatus: {
      draft: "Borrador",
      open: "Pendiente",
      paid: "Pagada",
      void: "Anulada",
      uncollectible: "Incobrable",
    },
  },
  companyId: {
    label: "ID de empresa",
    description: "Filtra las facturas de esta empresa",
    placeholder: "Introduce el ID de empresa",
  },
  search: {
    label: "Buscar documentos",
    description: "Número de factura, cliente o importe",
    placeholder: "N.º, cliente, importe",
  },
  status: {
    label: "Estado",
    description:
      "Filtra por estado o muestra las facturas vencidas con saldo pendiente.",
    placeholder: "Todos los estados",
  },
  partnerId: {
    label: "Contacto del cliente",
    description: "Mostrar solo los documentos de este cliente.",
  },
  customerId: {
    label: "ID de cliente",
    description: "Filtro por cliente",
    placeholder: "Introduce el ID del cliente",
  },
  page: {
    label: "Página",
    description: "Número de página",
  },
  pageSize: {
    label: "Por página",
    description: "Resultados por página",
  },
  widget: {
    creditNote: "Nota de crédito",
    creditable: "Elige la factura que quieres rectificar",
    noCreditable: "No hay facturas con importes pendientes de abonar.",
    filters: "Filtros",
    partlyPaid: "Pagada en parte",
    pageCount: "Total de páginas",
    title: "Facturas de clientes",
    newInvoice: "Nueva factura",
    loading: "Cargando facturas...",
    noInvoices: "Todavía no hay facturas.",
    noInvoicesHint: "Crea tu primera factura para empezar.",
    overdue: "Vencida",
    due: "Vence",
    lines: "líneas",
    line: "línea",
    view: "Ver",
    back: "Atrás",
    empty: {
      title: "Todavía no hay facturas.",
      hint: "Crea tu primera factura para empezar.",
      cta: "Nueva factura",
    },
    status: {
      draft: "Borrador",
      open: "Pendiente",
      paid: "Pagada",
      void: "Anulada",
      uncollectible: "Incobrable",
    },
  },
};
