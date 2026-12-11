import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pago",
    bill: "factura de proveedor",
  },
  billId: {
    label: "Factura",
    description: "Factura que se liquida con el anticipo del proveedor",
  },
  amount: {
    label: "Importe a aplicar",
    description:
      "Déjalo vacío para aplicar todo lo que permitan la factura y el anticipo.",
    placeholder: "0,00",
  },
  appliedAt: {
    label: "Fecha",
    description: "Fecha contable de la liquidación",
  },
  response: {
    currency: "Moneda",
    openAmount: "Pendiente",
    availableAdvance: "Anticipo restante del proveedor",
    hasSupplier: "Proveedor vinculado",
    appliedAmount: "Aplicado",
  },
  get: {
    title: "Anticipo a proveedor",
    titleShort: "Anticipo",
    description:
      "Importe pendiente de esta factura y el anticipo que el proveedor aún tiene a tu favor.",
    success: {
      title: "Anticipo cargado",
      description: "Anticipo del proveedor cargado",
    },
  },
  post: {
    title: "Aplicar anticipo a proveedor",
    titleShort: "Aplicar anticipo",
    description:
      "Liquida esta factura con dinero que pagaste al proveedor por adelantado o de más en una factura anterior.",
    success: {
      title: "Anticipo aplicado",
      description: "La factura se liquidó con el anticipo del proveedor",
    },
  },
  errors: {
    requestKeyConflict: "Esta clave ya pertenece a otra solicitud.",
    validation: {
      title: "Revisa los datos",
      description: "Algunos campos no son válidos",
    },
    network: {
      title: "Error de red",
      description: "Revisa tu conexión",
    },
    unauthorized: {
      title: "Sesión no iniciada",
      description: "Inicia sesión para gestionar facturas",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "Necesitas el rol de contable para liquidar facturas",
    },
    notFound: {
      title: "Factura no encontrada",
      description: "Esta factura no existe",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo aplicar el anticipo",
    },
    unknown: {
      title: "Error desconocido",
      description: "Se produjo un error inesperado",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
    conflict: {
      title: "No se puede liquidar la factura",
      description:
        "Solo las facturas aprobadas con importe pendiente admiten un anticipo",
    },
    amountPrecision:
      "Introduce un importe positivo con dos decimales como máximo.",
    notOpen:
      "Solo las facturas aprobadas con importe pendiente admiten un anticipo.",
    noSupplier: "Esta factura no indica proveedor. Añádelo primero.",
    noAdvance: "Este proveedor no tiene anticipos tuyos en esta moneda.",
    moreThanOpen: "El importe supera lo pendiente de la factura.",
    moreThanAdvance:
      "El importe supera el anticipo que el proveedor aún tiene.",
    advanceAccount:
      "La empresa no tiene una cuenta activa de anticipos a proveedores. Añade una del tipo Anticipos a proveedores.",
    approvalPosting:
      "La factura necesita una deuda contabilizada antes de aplicar un anticipo.",
    posting: "Revisa la fecha, el periodo contable abierto y las cuentas.",
  },
  widget: {
    loading: "Cargando factura…",
    back: "Volver",
    details: "Aplicar anticipo",
    submit: "Aplicar anticipo",
    applied: "{{amount}} aplicado. Quedan {{open}} pendientes.",
    settled: "Factura liquidada con el anticipo.",
    open: "Pendiente: {{amount}}",
    available: "Anticipo restante: {{amount}}",
    noAdvanceTitle: "No hay anticipo para aplicar",
    noAdvanceMessage:
      "Si pagas a un proveedor más que la factura, registra el pago con la opción de guardar el exceso como anticipo.",
    apply: "Aplicar anticipo",
    viewBill: "Ver factura",
    retry: "Reintentar",
  },
  enums: {
    billStatus: {
      DRAFT: "Borrador",
      RECEIVED: "Recibida",
      APPROVED: "Aprobada",
      PAID: "Pagada",
      DISPUTED: "En disputa",
      VOIDED: "Anulada",
    },
  },
  requestKey: {
    label: "Clave de solicitud",
    description:
      "Envía la misma clave para reintentar sin registrar dos veces. Usa una clave nueva para la siguiente.",
  },
};
