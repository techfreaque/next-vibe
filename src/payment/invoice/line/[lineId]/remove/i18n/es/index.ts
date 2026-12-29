import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturación",
  tags: {
    payment: "pago",
    invoice: "factura",
    lines: "líneas",
  },
  post: {
    title: "Quitar línea de la factura",
    titleShort: "Quitar línea",
    description: "Quita una línea del borrador de una factura.",
    form: {
      title: "Quitar línea",
      description: "Elimina permanentemente esta línea de la factura",
    },
    response: {
      invoiceId: "Factura",
      success: "Línea eliminada",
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
        description: "Ocurrió un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Ocurrió un error de red",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes acceso",
      },
      notFound: {
        title: "No encontrado",
        description: "No se ha encontrado la línea",
      },
      conflict: {
        title: "Conflicto",
        description: "Solo puedes quitar líneas de un borrador",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Línea eliminada de la factura",
    },
  },
  lineId: {
    label: "ID de línea",
    description: "ID de la línea que quieres quitar",
    placeholder: "Introduce el ID de la línea",
  },
  widget: {
    lineActions: "Acciones",
    remove: "Quitar",
    removeNamed: "Quitar la línea {{description}}",
    cancel: "Cancelar",
    lineTotal: "Total de la línea",
    back: "Atrás",
    submit: "Quitar línea",
    warning: "La línea se eliminará definitivamente de la factura.",
    confirm: "Quitar línea",
    removed: "Línea eliminada",
  },
};
