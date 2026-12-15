import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pago", invoice: "factura" },
  invoiceId: {
    label: "Factura",
    description: "Factura a liquidar con el anticipo del cliente",
  },
  amount: {
    label: "Importe a aplicar",
    description:
      "Déjalo vacío para aplicar todo lo que permitan la factura y el anticipo.",
    placeholder: "0,00",
  },
  appliedAt: { label: "Fecha", description: "Fecha contable de la aplicación" },
  response: {
    currency: "Moneda",
    openAmount: "Pendiente",
    availableAdvance: "Anticipo del cliente disponible",
    hasCustomer: "Cliente vinculado",
    appliedAmount: "Aplicado",
  },
  get: {
    title: "Anticipo del cliente",
    titleShort: "Anticipo",
    description:
      "Importe pendiente de esta factura y anticipo que le queda al cliente por aplicar.",
    success: {
      title: "Anticipo cargado",
      description: "Anticipo del cliente cargado",
    },
  },
  post: {
    title: "Aplicar anticipo del cliente",
    titleShort: "Aplicar anticipo",
    description:
      "Liquida esta factura con dinero que el cliente pagó por adelantado o de más en una factura anterior.",
    success: {
      title: "Anticipo aplicado",
      description: "La factura se liquidó con el anticipo del cliente",
    },
  },
  errors: {
    requestKeyConflict: "Esta clave ya pertenece a otra solicitud.",
    validation: {
      title: "Revisa los datos",
      description: "Algunos campos no son válidos",
    },
    network: { title: "Error de red", description: "Revisa tu conexión" },
    unauthorized: {
      title: "Sesión no iniciada",
      description: "Inicia sesión para gestionar facturas",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "Necesitas permiso para gestionar esta factura",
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
        "Solo las facturas abiertas con importe pendiente admiten un anticipo",
    },
    amountPrecision:
      "Introduce un importe positivo con dos decimales como máximo.",
    ledgerRequired:
      "Los anticipos requieren una factura vinculada a la contabilidad de una empresa.",
    notOpen:
      "Solo las facturas abiertas con importe pendiente admiten un anticipo.",
    noCustomer: "Esta factura no indica cliente. Vincula primero un contacto.",
    noAdvance: "Este cliente ya no tiene anticipo en esta moneda.",
    moreThanOpen: "El importe supera el pendiente de la factura.",
    moreThanAdvance: "El importe supera el anticipo disponible del cliente.",
    advanceAccount:
      "Esta empresa no tiene una cuenta activa de anticipos de clientes. Crea una con el tipo Anticipos de clientes.",
    issuancePosting:
      "La factura necesita un derecho de cobro contabilizado antes de aplicar un anticipo.",
    posting: "Revisa la fecha, el periodo contable abierto y las cuentas.",
  },
  widget: {
    loading: "Cargando factura…",
    back: "Volver",
    details: "Aplicar anticipo",
    submit: "Aplicar anticipo",
    applied: "{{amount}} aplicado. Quedan pendientes {{open}}.",
    settled: "Factura liquidada con el anticipo.",
    open: "Pendiente: {{amount}}",
    available: "Anticipo disponible: {{amount}}",
    noAdvanceTitle: "No hay anticipo que aplicar",
    noAdvanceMessage:
      "Cuando un cliente pague más que la factura, registra el pago con la opción de guardar el exceso como anticipo del cliente.",
    apply: "Aplicar anticipo",
    viewInvoice: "Ver factura",
    retry: "Reintentar",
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
  requestKey: {
    label: "Clave de solicitud",
    description:
      "Envía la misma clave para reintentar sin registrar dos veces. Usa una clave nueva para la siguiente.",
  },
};
