import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Desactivar cuenta",
    titleShort: "Desactivar",
    description:
      "Desactiva una cuenta. Las cuentas del sistema y las que tienen apuntes en el diario no se pueden desactivar.",
    accountId: {
      label: "Cuenta",
      description: "Cuenta que quieres desactivar",
      placeholder: "Selecciona una cuenta",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Acceso requerido",
      },
      validation: {
        title: "Error de validación",
        description: "ID de cuenta no válido",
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
        title: "La cuenta tiene movimientos",
        description: "No puedes desactivar una cuenta con apuntes en el diario",
      },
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
      title: "Cuenta desactivada",
      description: "La cuenta ya está inactiva",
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
  description: "Desactiva una cuenta sin eliminarla.",
  category: "Plan contable",
  tag: "Cuenta",
};
