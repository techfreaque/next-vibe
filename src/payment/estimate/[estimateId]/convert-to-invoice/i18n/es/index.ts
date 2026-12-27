import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Estimación",
  tags: { payment: "pago", estimate: "Estimaciones", invoice: "factura" },
  post: {
    title: "Convertir Estimación en Factura",
    titleShort: "Convertir en Invoice",
    description: "Convertir una estimación aceptada en un proyecto de factura",
    form: {
      title: "Convertir en Invoice",
      description: "Convertir esta estimación en una factura",
    },
    response: {
      success: "Convertirse en factura",
      message: "Mensaje de Estado",
      invoiceId: "Invocación creada ID",
    },
    errors: {
      orderExists:
        "No hay nada que facturar en el pedido {{orderNumber}}: los productos se facturan una vez entregados. Abra el pedido para ver qué falta.",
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
        description: "Estimación no encontrada",
      },
      conflict: {
        title: "Conflicto",
        description:
          "La estimación debe estar en el estado SENT o ACCEPTED para convertir",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin salvar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Estimación convertida a factura",
    },
  },
  estimateId: {
    label: "Estimación ID",
    description: "La estimación para convertir",
  },
  widget: {
    back: "Atrás",
    submit: "Convertir en Invoice",
    converted: "Factura creada a partir de esta estimación.",
    savedDraftNumber: "Borrador de factura n.º {{number}} creado",
    savedDraft: "Borrador de factura creado",
    convertedNumber: "Creado a partir del presupuesto {{number}}.",
    viewInvoice: "Abrir borrador de factura",
    convertNote:
      "Se creará un proyecto de factura con los mismos artículos. La estimación se marcará como convertido.",
  },
};
