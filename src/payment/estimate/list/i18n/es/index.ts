import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Presupuesto",
  tags: {
    payment: "pago",
    estimate: "presupuesto",
    list: "lista",
  },
  get: {
    title: "Presupuestos",
    titleShort: "Presupuestos",
    description:
      "Busca por referencia, cliente, correo, título o ID del presupuesto. Filtra por empresa o estado.",
    form: {
      title: "Filtrar presupuestos",
      description:
        "Filtra los presupuestos y elige cuántos mostrar por página.",
    },
    response: {
      totalCount: "Total de presupuestos",
      id: "ID del presupuesto",
      estimateNumber: "Número de presupuesto",
      status: "Estado",
      customerId: "ID del cliente",
      customerName: "Nombre del cliente",
      currency: "Moneda",
      total: "Total",
      validUntil: "Válido hasta",
      lineCount: "Número de líneas",
      createdAt: "Fecha de creación",
      updatedAt: "Última modificación",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros inválidos",
      },
      server: {
        title: "Error del servidor",
        description: "Error del servidor interno",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Ocurrió un error de red",
      },
      forbidden: { title: "Acceso denegado", description: "Acceso denegado" },
      notFound: {
        title: "No encontrado",
        description: "Compañía no encontrada",
      },
      conflict: { title: "Conflicto", description: "Se produjo un conflicto" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Presupuestos cargados",
    },
  },
  enums: {
    estimateStatus: {
      DRAFT: "Borrador",
      SENT: "Enviado",
      ACCEPTED: "Aceptado",
      DECLINED: "Rechazado",
      EXPIRED: "Caducado",
      CONVERTED: "Facturado",
    },
  },
  companyId: {
    label: "ID de la empresa",
    description: "Filtro por empresa",
    placeholder: "Introduce el ID de la empresa",
  },
  search: {
    label: "Buscar",
    description: "Número de presupuesto, cliente, título o importe",
    placeholder: "Número de presupuesto, cliente, título o importe",
  },
  status: {
    label: "Estado",
    description: "Filtro por estado",
    placeholder: "Todos los estados",
  },
  partnerId: {
    label: "Contacto",
    description: "Mostrar solo los documentos de este cliente.",
  },
  customerId: {
    label: "ID del cliente",
    description: "Filtro por cliente",
    placeholder: "Introduce el ID del cliente",
  },
  page: {
    label: "Página",
    description: "Número de página",
  },
  pageSize: {
    label: "Resultados por página",
    description: "Elementos por página",
  },
  widget: {
    presetWaiting: "Pendientes de respuesta",
    presetToInvoice: "Aceptados, sin facturar",
    filters: "Filtros",
    pageCount: "Total de páginas",
    back: "Atrás",
    title: "Presupuestos",
    newEstimate: "Nuevo presupuesto",
    loading: "Cargando presupuestos…",
    noEstimates: "Todavía no hay presupuestos.",
    noEstimatesHint: "Crea tu primer presupuesto.",
    empty: {
      title: "Todavía no hay presupuestos.",
      hint: "Crea tu primer presupuesto.",
      cta: "Nuevo presupuesto",
    },
    valid: "Válido hasta",
    lines: "líneas",
    line: "línea",
    view: "Ver",
    status: {
      draft: "Borrador",
      sent: "Enviado",
      accepted: "Aceptado",
      declined: "Rechazado",
      expired: "Caducado",
      converted: "Facturado",
    },
  },
};
