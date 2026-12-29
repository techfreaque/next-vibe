import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Editar cuenta",
    titleShort: "Editar cuenta",
    description:
      "Actualizar el nombre de la cuenta, descripción o orden. El tipo y el subtipo no pueden cambiarse en las cuentas del sistema.",
    accountId: {
      label: "Cuenta",
      description: "Cuenta que quieres editar",
      placeholder: "UUID de la cuenta",
    },
    code: {
      label: "Código",
      description: "Código de la cuenta",
    },
    type: {
      label: "Tipo",
      description: "Tipo de cuenta",
    },
    subtype: {
      label: "Subtipo",
      description: "Subtipo de la cuenta",
    },
    isSystem: {
      label: "Cuenta del sistema",
      description: "Indica si es una cuenta del sistema",
    },
    isActive: {
      label: "Activa",
      description: "Indica si la cuenta está activa",
    },
    name: {
      label: "Nombre de la cuenta",
      description: "Nombre con el que verás la cuenta en los informes",
      placeholder: "Por ejemplo. Cuentas disponibles",
    },
    accountDescription: {
      label: "Descripción",
      description: "Notas opcionales sobre el propósito de esta cuenta",
      placeholder: "Por ejemplo. Pistas de cantidades adeudadas por clientes",
    },
    sortOrder: {
      label: "Orden",
      description:
        "Orden de visualización dentro del grupo padre. los números inferiores aparecen primero",
      placeholder: "por ejemplo 10",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Acceso requerido",
      },
      validation: {
        title: "Error de validación",
        description: "Revisa los campos del formulario",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No puedes modificar los campos de una cuenta del sistema",
      },
      server: {
        title: "Error del servidor",
        description: "No se puede actualizar la cuenta",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      conflict: { title: "Conflicto", description: "Conflicto de datos" },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      notFound: { title: "No encontrado", description: "Cuenta no encontrada" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Cuenta actualizada",
      description: "Cambios guardados",
    },
    widget: {
      savedLabel: "Guardado",
      failedLabel: "Fallido",
      back: "Atrás",
      submit: "Guardar cambios",
      sectionDetails: "Detalles",
      viewAccount: "Ver Cuenta",
      successTitle: "Cambios guardados",
      successDesc: "La cuenta ha sido actualizada.",
      systemNotice: "Cuenta del sistema: tipo y subtipo están bloqueados.",
      inactiveNotice: "Esta cuenta es inactiva.",
      selectPrompt: "Elige la cuenta que quieres editar",
    },
  },
  title: "Editar cuenta",
  description: "Editar detalles de la cuenta",
  category: "Plan contable",
  tag: "Cuenta",
};
