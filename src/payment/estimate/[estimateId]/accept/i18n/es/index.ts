import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Estimación",
  tags: { payment: "pago", estimate: "Estimaciones" },
  post: {
    title: "Estimación",
    titleShort: "Estimación",
    description: "Estimación de la marca aceptada por el cliente",
    form: {
      title: "Estimación",
      description: "Estimación de la marca aceptada por el cliente",
    },
    response: {
      success: "Operación completada",
      message: "Mensaje de Estado",
      orderId: "ID del pedido",
      orderNumber: "Pedido de venta",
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
        description: "Estimación no encontrada",
      },
      partner:
        "El contacto del cliente está archivado o pertenece a otra empresa, o un producto no está en el catálogo de esta empresa. Corrija primero el presupuesto.",
      conflict: {
        title: "Conflicto",
        description: "Esta acción no está disponible en el estado actual",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin salvar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Estimación de la marca aceptada por el cliente",
    },
  },
  estimateId: {
    label: "Estimación ID",
    description: "La estimación para actuar en",
  },
  widget: {
    cancel: "Cancelar",
    loading: "Cargando presupuesto",
    unavailable: "Solo se pueden aceptar presupuestos enviados.",
    total: "Total",
    back: "Atrás",
    submit: "Estimación",
    accepted: "Estimación marcada como aceptada.",
    orderCreated: "Pedido {{orderNumber}} creado y confirmado.",
    openOrder: "Abrir pedido",
    confirmMessage: "Esto marcará la estimación aceptada por el cliente.",
  },
};
