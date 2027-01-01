import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Facturas de esta lista",
  },
  duplicates: {
    scheduled: "Revisión programada",
    current: "Coincidencias actuales",
    lastScheduled: "Última revisión programada el {{when}}",
    moreScheduled:
      "Abre las coincidencias actuales para ver la lista completa.",
    scheduleDescription:
      "Busca indicios de duplicados en facturas de proveedores.",
    companiesReviewed: "Empresas revisadas",

    report: "Revisión de duplicados",
    backToBills: "Volver a facturas",
    chooseCompany: "Elige la empresa cuyas facturas quieres revisar.",
    matches: "Facturas coincidentes",
    empty: "No se han encontrado indicios de duplicados.",
    exact: "Coincidencia exacta",
    possible: "Posible duplicado",
    sameOriginal: "El mismo original en el archivo",
    sameReference: "Mismo proveedor y número de factura",
    similarReference: "Número de factura parecido",
    sameAmountAndDate: "Mismo importe y fechas cercanas",
    noReference: "Sin número de factura",
    reversed: "Asiento revertido",
    archived: "Original archivado",
    source: {
      manual: "Registro manual",
      mailbox: "Bandeja de entrada",
      imported: "Importación contable",
      bank: "Extracto bancario",
      purchaseOrder: "Pedido de compra",
      supplierEvidence: "Justificante del proveedor",
    },
    postedConflict:
      "Ya se contabilizó una factura idéntica. Abre la revisión de duplicados para comparar los documentos.",
    previous: "Página anterior",
    next: "Página siguiente",
  },
  collection: {
    total: "Total",
    dateFrom: "Fecha de factura desde",
    dateTo: "Fecha de factura hasta",
    unpaid: "Pendientes de pago",
    needsReview: "Por revisar",
    dueWeek: "Vence en 7 días",
  },
  tags: {
    payment: "pago",
    bill: "factura",
    ap: "cuentas por pagar",
  },
  get: {
    title: "Facturas de proveedores",
    titleShort: "Facturas de proveedores",
    description:
      "Busca por número de factura, proveedor o ID de factura. Filtra por empresa o estado.",
    errors: {
      validation: {
        title: "Error de validación",
        description: "Revisa los filtros",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para ver las facturas",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No eres miembro de esta empresa",
      },
      conflict: { title: "Conflicto", description: "Conflicto de datos" },
      server: {
        title: "Error del servidor",
        description: "No se pudieron cargar las facturas",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      network: { title: "Error de red", description: "Comprueba tu conexión" },
      notFound: {
        title: "No encontrado",
        description: "Empresa no encontrada",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Facturas cargadas",
      description: "Se han cargado las facturas de proveedores",
    },
    response: {
      totalCount: "Total",
      id: "ID",
      supplierName: "Proveedor",
      billNumber: "N.º de factura",
      billDate: "Fecha de factura",
      dueDate: "Vencimiento",
      currency: "Moneda",
      billTotal: "Importe original de la factura",
      actualCost: "Coste tras los abonos",
      openAmount: "Pendiente",
      openShort: "{{amount}} pendiente",
      status: "Estado",
      createdAt: "Creado",
    },
  },
  companyId: {
    label: "Empresa",
    description: "Filtro por empresa",
    placeholder: "UUID de la empresa",
  },
  search: {
    label: "Buscar documentos",
    description: "Número de factura, proveedor o importe",
    placeholder: "N.º, proveedor, importe",
  },
  status: {
    label: "Estado",
    description: "Filtra por estado de la factura",
    placeholder: "Cualquier estado",
  },
  page: { label: "Página", description: "Número de página" },
  pageSize: { label: "Por página", description: "Resultados por página" },
  enums: {
    billStatus: {
      AWAITING_BANK: "Pagado, pendiente del banco",
      DRAFT: "Borrador",
      RECEIVED: "Recibida",
      APPROVED: "Aprobada",
      PAID: "Pagada",
      DISPUTED: "En disputa",
      VOIDED: "Anulada",
    },
  },
  widget: {
    incomingBills: "Facturas recibidas por correo",
    filters: "Filtros",
    pageCount: "Total de páginas",
    back: "Atrás",
    title: "Facturas de proveedores",
    newBill: "Registrar factura",
    loading: "Cargando facturas de proveedores…",
    empty: {
      title: "No hay facturas de proveedores",
      hint: "Registra aquí las facturas que recibas de tus proveedores.",
      cta: "Registrar factura",
    },
    company: {
      select: "Elige una empresa",
      selected: "Empresa seleccionada",
    },
    due: "Vence",
    overdue: "Vencida",
    notApproved: "Aún sin aprobar",
    view: "Ver",
  },
};
