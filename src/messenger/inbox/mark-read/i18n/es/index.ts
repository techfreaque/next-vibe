import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Marcar como leído",
  titleShort: "Marcar leído",
  description: "Marca un mensaje como leído o no leído",
  tag: "Bandeja de entrada",

  container: {
    title: "Marcar mensaje",
    description: "Actualiza el estado de lectura de un mensaje",
  },

  accountId: {
    label: "Cuenta",
    description: "Cuenta de mensajería",
    placeholder: "UUID de la cuenta",
  },
  uid: {
    label: "UID del mensaje",
    description: "UID del mensaje",
    placeholder: "12345",
  },
  folderPath: {
    label: "Carpeta",
    description: "Ruta de la carpeta que contiene el mensaje",
    placeholder: "INBOX",
  },
  isRead: {
    label: "Marcar como leído",
    description:
      "Actívalo para marcarlo como leído o desactívalo para dejarlo como no leído",
  },

  updated: { label: "Actualizado" },

  errors: {
    validation: {
      title: "Error de validación",
      description: "Revisa los datos introducidos",
    },
    unauthorized: {
      title: "No autorizado",
      description: "Debes iniciar sesión",
    },
    server: {
      title: "Error del servidor",
      description: "Error interno del servidor",
      detail: "No se pudo actualizar el estado de lectura: {{error}}",
    },
    unknown: { title: "Error desconocido", description: "Error inesperado" },
    forbidden: { title: "Prohibido", description: "Acceso denegado" },
    network: { title: "Error de red", description: "Error de red" },
    notFound: {
      title: "Cuenta no encontrada",
      description: "No se encontró la cuenta de mensajería",
    },
    conflict: {
      title: "Conflicto",
      description: "La solicitud entra en conflicto con datos existentes",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
  },

  success: {
    title: "Mensaje actualizado",
    description: "Estado de lectura actualizado correctamente",
  },
};
