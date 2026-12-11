import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
    dateFrom: "Fecha de factura desde",
    dateTo: "Fecha de factura hasta",
    needsReview: "Por revisar",
    dueWeek: "Vencen en los próximos 7 días",
  },
  tags: {
    payment: "pago",
    bill: "factura",
    ap: "cuentas pagaderas",
  },
  get: {
    title: "Proveedor de cuentas",
    titleShort: "Proveedor de cuentas",
    description:
      "Cuentas de búsqueda pagadas por número de factura, nombre del proveedor o factura ID, y filtro por compañía o estado.",
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de filtro",
      },
      unauthorized: {
        title: "No se registró",
        description: "Inicie sesión para ver las facturas",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Usted no es miembro de esta empresa",
      },
      conflict: { title: "Conflicto", description: "Conflicto de datos" },
      server: {
        title: "Error del servidor",
        description: "No podía cargar las facturas",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      network: { title: "Error de red", description: "Comprueba tu conexión" },
      notFound: {
        title: "No encontrado",
        description: "Compañía no encontrada",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Bills cargados",
      description: "Facturas de proveedores recuperadas",
    },
    response: {
      totalCount: "Total",
      id: "ID",
      supplierName: "Proveedor",
      billNumber: "Bill.",
      billDate: "Fecha del proyecto",
      dueDate: "Fecha prevista",
      currency: "Moneda",
      billTotal: "Monto",
      openAmount: "Pendiente",
      openShort: "{{amount}} pendiente",
      status: "Situación",
      createdAt: "Creado",
    },
  },
  companyId: {
    label: "Company",
    description: "Filtro por empresa",
    placeholder: "Company UUID",
  },
  search: {
    label: "Documentos de búsqueda",
    description:
      "Cuentas de búsqueda pagadas por número de factura, nombre del proveedor o factura ID, y filtro por compañía o estado.",
    placeholder: "Número de factura o proveedor",
  },
  status: {
    label: "Situación",
    description: "Filtro por estado de factura",
    placeholder: "Cualquier condición",
  },
  page: { label: "Página", description: "Número de página" },
  pageSize: { label: "Por página", description: "Resultados por página" },
  enums: {
    billStatus: {
      DRAFT: "Proyecto",
      RECEIVED: "Recibidos",
      APPROVED: "Aprobados",
      PAID: "Pagado",
      DISPUTED: "Controversias",
      VOIDED: "Anulada",
    },
  },
  widget: {
    incomingBills: "Facturas recibidas por correo",
    filters: "Filtros",
    pageCount: "Páginas totales",
    back: "Atrás",
    title: "Proveedor de cuentas",
    newBill: "Bill.",
    loading: "Carga de billetes...",
    empty: {
      title: "No hay facturas de proveedores",
      hint: "Registre una factura cuando reciba una factura de un proveedor.",
      cta: "Bill.",
    },
    company: {
      select: "Select Company",
      selected: "Compañía seleccionada",
    },
    due: "Sumas",
    overdue: "Atrasados",
    view: "Vista",
  },
};
