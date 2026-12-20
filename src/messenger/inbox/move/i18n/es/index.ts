import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Mover mensaje",
  titleShort: "Mover mensaje",
  description: "Mueve un mensaje a otra carpeta",
  tag: "Bandeja de entrada",

  container: {
    title: "Mover mensaje",
    description: "Mueve un mensaje de una carpeta a otra",
  },

  accountId: {
    label: "Cuenta",
    description: "Cuenta de mensajería",
    placeholder: "UUID de la cuenta",
  },
  uid: {
    label: "UID del mensaje",
    description: "UID del mensaje que quieres mover",
    placeholder: "12345",
  },
  fromFolder: {
    label: "Carpeta de origen",
    description: "Ruta de la carpeta actual",
    placeholder: "INBOX",
  },
  toFolder: {
    label: "Carpeta de destino",
    description: "Ruta de la carpeta de destino",
    placeholder: "Archivo",
  },

  moved: { label: "Movido" },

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
      detail: "Error al mover el mensaje: {{error}}",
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
    title: "Mensaje movido",
    description: "El mensaje se ha movido correctamente",
  },
};
