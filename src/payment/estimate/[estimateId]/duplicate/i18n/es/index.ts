import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Presupuesto",
  tags: { payment: "pago", estimate: "presupuesto" },
  post: {
    title: "Duplicar presupuesto",
    titleShort: "Duplicar presupuesto",
    description: "Duplica el presupuesto para crear un borrador",
    form: {
      title: "Duplicar presupuesto",
      description: "Duplica el presupuesto para crear un borrador",
    },
    response: {
      success: "Operación completada",
      message: "Mensaje de estado",
      newEstimateId: "ID del nuevo presupuesto",
      estimateNumber: "Número del nuevo presupuesto",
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
      title: "Presupuesto duplicado",
      description: "Se ha creado un nuevo presupuesto en borrador.",
    },
  },
  estimateId: {
    label: "ID del presupuesto",
    description: "Presupuesto que quieres duplicar.",
  },
  widget: {
    cancel: "Cancelar",
    loading: "Cargando presupuesto",
    total: "Total",
    created: "Borrador {{number}} creado con las mismas líneas.",
    back: "Atrás",
    submit: "Duplicar presupuesto",
    viewDuplicate: "Abrir la copia",
    duplicateNote:
      "El nuevo borrador tendrá las mismas líneas y datos que el presupuesto original.",
  },
};
