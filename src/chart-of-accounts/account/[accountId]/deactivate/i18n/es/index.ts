import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Desactivar cuenta",
    titleShort: "Desactivar",
    description:
      "Desactiva una cuenta. Las cuentas del sistema y las que tienen apuntes en el diario no se pueden desactivar.",
    accountId: {
      label: "Cuenta",
      description: "La cuenta para desactivar",
      placeholder: "Selecciona una cuenta",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Acceso requerido",
      },
      validation: {
        title: "Error de validación",
        description: "Cuenta inválida ID",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Las cuentas del sistema no pueden desactivarse",
      },
      server: {
        title: "Error del servidor",
        description: "No se puede desactivar la cuenta",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      conflict: {
        title: "Ha habido transacciones",
        description: "No puedes desactivar una cuenta con apuntes en el diario",
      },
      network: {
        title: "Error de red",
        description: "No podía llegar al servidor",
      },
      notFound: { title: "No encontrado", description: "Cuenta no encontrada" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Cuenta desactivada",
      description: "La cuenta ahora es inactiva",
    },
    widget: {
      confirmWarning:
        "Vas a desactivar esta cuenta. Si tiene apuntes en el diario, no puedes desactivarla.",
      doneLabel: "Listo",
      confirmTitle: "¿Desactivar la cuenta?",
      confirmDescription:
        "Si desactivas esta cuenta, ya no podrás usarla en nuevos asientos. Los asientos existentes se conservan.",
      confirmButton: "Sí, desactivar",
      cancelButton: "Cancelar",
    },
  },
  title: "Cuenta desactivada",
  description: "Suave desactivar una cuenta",
  category: "Gráfico de Cuentas",
  tag: "Cuenta",
};
