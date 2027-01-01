import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Comprobar un nombre público",
  titleShort: "Nombre público",
  description:
    "Comprueba si un nombre público está libre. Si está ocupado, recibes nombres libres parecidos.",
  tag: "cuenta",
  fields: {
    name: {
      label: "Nombre público",
      description: "El nombre que verán los demás.",
      placeholder: "p. ej. alex_crea",
    },
    taken: "Ocupado",
    suggestions: "Nombres libres",
  },
  notice: {
    taken: "Este nombre ya está ocupado. Elige uno libre o escribe otro.",
    takenNumbered:
      "Este nombre ya está ocupado. Elige uno libre o le añadimos un número al tuyo.",
    takenOnSave: "Este nombre público ya está ocupado. Elige otro.",
  },
  errors: {
    validation: {
      title: "Error de validación",
      description: "Parámetros de solicitud no válidos",
    },
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Inicia sesión para continuar",
    },
    server: {
      title: "Error del servidor",
      description: "Se produjo un error interno en el servidor",
    },
    unknown: {
      title: "Error desconocido",
      description: "Se produjo un error desconocido",
    },
    network: {
      title: "Error de red",
      description: "Se produjo un error de red",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tienes acceso",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el recurso",
    },
    conflict: {
      title: "Conflicto",
      description: "Hay un conflicto entre los datos",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Los cambios no se guardaron",
    },
  },
  success: {
    title: "Comprobado",
    description: "Se comprobó el nombre",
  },
};
