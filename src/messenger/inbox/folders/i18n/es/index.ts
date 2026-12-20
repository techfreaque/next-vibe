import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Listar carpetas",
  titleShort: "Carpetas",
  description: "Lista las carpetas disponibles de una cuenta de mensajería",
  tag: "Bandeja de entrada",

  container: {
    title: "Carpetas",
    description: "Carpetas disponibles para la cuenta seleccionada",
  },

  accountId: {
    label: "Cuenta",
    description: "Cuenta de mensajería cuyas carpetas quieres listar",
    placeholder: "UUID de la cuenta",
  },

  folders: {
    label: "Carpetas",
    path: { label: "Ruta" },
    name: { label: "Nombre" },
    displayName: { label: "Nombre visible" },
    specialUseType: { label: "Tipo" },
    messageCount: { label: "Mensajes" },
    unseenCount: { label: "Sin leer" },
  },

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
      detail: "No se pudieron cargar las carpetas: {{error}}",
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
    title: "Carpetas cargadas",
    description: "Carpetas obtenidas correctamente",
  },
};
