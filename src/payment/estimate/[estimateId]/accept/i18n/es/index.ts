import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Presupuesto",
  tags: { payment: "pago", estimate: "presupuesto" },
  post: {
    title: "Registrar aceptación del presupuesto",
    titleShort: "Registrar aceptación",
    description: "Indica que el cliente ha aceptado el presupuesto.",
    form: {
      title: "Registrar aceptación del presupuesto",
      description: "Indica que el cliente ha aceptado el presupuesto.",
    },
    response: {
      success: "Presupuesto aceptado",
      message: "Mensaje de estado",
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
        description: "Presupuesto no encontrado",
      },
      partner:
        "El contacto del cliente está archivado o pertenece a otra empresa, o algún producto no está en el catálogo de esta empresa. Corrige el presupuesto antes de continuar.",
      conflict: {
        title: "Conflicto",
        description: "Esta acción no está disponible en el estado actual",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Presupuesto aceptado",
      description: "Se ha registrado la aceptación del cliente.",
    },
  },
  estimateId: {
    label: "ID del presupuesto",
    description: "Presupuesto cuya aceptación quieres registrar.",
  },
  widget: {
    cancel: "Cancelar",
    loading: "Cargando presupuesto",
    unavailable:
      "Por ahora no puedes crear un pedido a partir de este presupuesto.",
    total: "Total",
    back: "Atrás",
    submit: "Registrar aceptación",
    accepted: "Presupuesto marcado como aceptado.",
    orderCreated: "Pedido {{orderNumber}} creado y confirmado.",
    openOrder: "Abrir pedido",
    confirmOrder:
      "Registra la aceptación del cliente y crea el pedido confirmado.",
    createOrder: "Crear pedido",
    confirmMessage:
      "El presupuesto quedará marcado como aceptado por el cliente.",
  },
};
