import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Presupuesto",
  tags: { payment: "pago", estimate: "presupuesto", invoice: "factura" },
  post: {
    title: "Crear factura desde un presupuesto",
    titleShort: "Crear factura",
    description:
      "Crea un borrador de factura a partir de un presupuesto aceptado.",
    form: {
      title: "Crear factura",
      description:
        "Crea un borrador de factura con las líneas del presupuesto.",
    },
    response: {
      success: "Borrador de factura creado",
      message: "Mensaje de estado",
      invoiceId: "ID de la factura creada",
    },
    errors: {
      orderExists:
        "No hay nada que facturar en el pedido {{orderNumber}}: los productos se facturan una vez entregados. Abre el pedido para ver qué falta.",
      reconcile:
        "La suma de las líneas difiere del total del presupuesto. Duplica el presupuesto para revisar y corregir el borrador.",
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
        description: "Presupuesto no encontrado",
      },
      conflict: {
        title: "Conflicto",
        description: "Solo puedes facturar presupuestos enviados o aceptados.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Borrador de factura creado",
      description:
        "Se ha creado una factura en borrador a partir del presupuesto.",
    },
  },
  estimateId: {
    label: "ID del presupuesto",
    description: "Presupuesto a partir del cual quieres facturar.",
  },
  widget: {
    back: "Atrás",
    submit: "Crear factura",
    converted: "Factura creada a partir de este presupuesto.",
    savedDraftNumber: "Borrador de factura n.º {{number}} creado",
    savedDraft: "Borrador de factura creado",
    convertedNumber: "Creado a partir del presupuesto {{number}}.",
    viewInvoice: "Abrir borrador de factura",
    convertNote:
      "Se creará un borrador de factura con las mismas líneas. El presupuesto quedará marcado como facturado.",
  },
};
