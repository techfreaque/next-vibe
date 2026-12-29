import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Presupuesto",
  tags: { payment: "pago", estimate: "presupuesto" },
  post: {
    title: "Registrar rechazo del presupuesto",
    titleShort: "Registrar rechazo",
    description: "Indica que el cliente ha rechazado el presupuesto.",
    form: {
      title: "Registrar rechazo del presupuesto",
      description: "Indica que el cliente ha rechazado el presupuesto.",
    },
    response: {
      success: "Presupuesto rechazado",
      message: "Mensaje de estado",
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
      title: "Presupuesto rechazado",
      description: "Se ha registrado el rechazo del cliente.",
    },
  },
  estimateId: {
    label: "ID del presupuesto",
    description: "Presupuesto cuyo rechazo quieres registrar.",
  },
  widget: {
    loading: "Cargando presupuesto",
    unavailable: "Solo se pueden rechazar presupuestos enviados.",
    total: "Total",
    back: "Atrás",
    submit: "Registrar rechazo",
    declined: "Presupuesto marcado como rechazado.",
    confirmTitle: "¿Registrar el rechazo de este presupuesto?",
    confirmDescription:
      "El presupuesto quedará marcado como rechazado. Esta acción es definitiva.",
    confirmButton: "Registrar rechazo",
    cancelButton: "Cancelar",
  },
};
