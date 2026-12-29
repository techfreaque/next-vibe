import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Presupuesto",
  tags: { payment: "pago", estimate: "presupuesto", lines: "líneas" },
  post: {
    title: "Quitar línea del presupuesto",
    titleShort: "Quitar la línea",
    description: "Quita una línea de un presupuesto en borrador.",
    form: {
      title: "Quitar línea del presupuesto",
      description: "Quita esta línea del presupuesto.",
    },
    response: {
      estimateId: "Presupuesto",
      success: "Operación completada",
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
        description: "Artículo de línea no encontrado",
      },
      conflict: {
        title: "Conflicto",
        description:
          "Solo puedes eliminar líneas de un presupuesto en borrador.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Línea eliminada",
      description: "Línea eliminada del presupuesto.",
    },
  },
  lineId: {
    label: "ID de la línea",
    description: "Línea que quieres quitar.",
  },
  widget: {
    lineTotal: "Total de la línea",
    back: "Atrás",
    submit: "Quitar la línea",
    removed: "Línea eliminada del presupuesto.",
    confirmTitle: "¿Quitar esta línea?",
    confirmDescription:
      "La línea se eliminará del presupuesto y se recalcularán los totales.",
    confirmButton: "Quitar línea",
    cancelButton: "Cancelar",
  },
};
