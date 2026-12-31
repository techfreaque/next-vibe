import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pago",
  },
  get: {
    title: "Cifras de facturación",
    titleShort: "Cifras",
    description:
      "Facturas abiertas y vencidas, facturas de proveedores sin pagar, borradores y presupuestos enviados, en cifras para los paneles.",
    fields: {
      recurringSearch: "Buscar facturas recurrentes",
      companyId: {
        label: "Empresa",
        description: "La empresa para mostrar datos de panel de control",
      },
      range: "Periodo",
      figures: "Solo estas cifras",
    },
    figures: {
      recurringMonthly: {
        label: "Recurrentes: importe al mes",
        description:
          "Lo que aportan en un mes las facturas en curso. Los trimestres y años se reparten por igual.",
      },
      recurringRunning: "Recurrentes: en curso",
      recurringDueSoon: "Recurrentes: vencen en los próximos 7 días",
      recurringOverdue: "Recurrentes: pago vencido",
      openInvoices: {
        label: "Facturas abiertas",
      },
      overdueInvoices: {
        label: "Vencido de clientes",
      },
      unpaidBills: {
        label: "Facturas de proveedores sin pagar",
      },
      billsToPay: {
        label: "Facturas por pagar",
        description: "Facturas de proveedores aprobadas menos lo ya pagado",
      },
      draftInvoices: {
        label: "Borradores de factura",
        note: "Aún sin emitir",
      },
      sentQuotes: {
        label: "Presupuestos enviados",
      },
      recentInvoices: {
        label: "Facturas recientes",
      },
      recentQuotes: {
        label: "Presupuestos recientes",
      },
      billsReceived: {
        label: "Facturas recibidas",
      },
      billsSettled: {
        label: "Facturas pagadas",
      },
      recentBills: {
        label: "Últimas facturas de proveedores",
      },
      customersOverLimit: {
        label: "Clientes por encima de su límite",
        description: "Deben más que el límite de crédito fijado",
      },
      lateInstalments: {
        label: "Cuotas vencidas",
        description: "Cuotas de planes de pago activos con fecha pasada",
      },
      lateFeesApproved: "Recargos por mora aprobados",
      lateFeesWaived: "Recargos por mora no cobrados",
      lateFeeOverdueInvoices: "Facturas vencidas",
      lateFeesToApprove: {
        label: "Recargos por aprobar",
        description: "Calculados para facturas vencidas y aún sin decidir",
      },
    },
    documents: {
      one: "1 documento",
      many: "{{count}} documentos",
    },
    drafts: {
      one: "1 borrador",
      many: "{{count}} borradores",
    },
    columns: {
      supplier: "Proveedor",
      date: "Fecha",
      customer: "Cliente",
      number: "Número",
      due: "Vencimiento",
      validUntil: "Válido hasta",
      status: "Estado",
      total: "Total",
      open: "Pendiente",
    },
    noCustomer: "Sin cliente",
    unnumbered: "Borrador",
    actions: {
      send: "Enviar",
      makeInvoice: "Crear factura",
    },
    links: {
      recurring: "Facturas recurrentes",
      invoices: "Todas las facturas",
      quotes: "Presupuestos",
      bills: "Facturas de proveedores",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      network: {
        title: "Error de red",
        description: "Error de conexión de red",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Tienes que ser miembro de esta empresa",
      },
      notFound: {
        title: "No encontrado",
        description: "Compañía no encontrada",
      },
      server: {
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin salvar",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
    },
    success: {
      title: "Operación completada",
      description: "Datos de panel cargados",
    },
  },
};
