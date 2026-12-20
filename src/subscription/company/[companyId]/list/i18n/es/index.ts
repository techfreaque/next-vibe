import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    subscription: "Suscripción",
    company: "Empresa",
    list: "Lista",
  },
  get: {
    title: "Suscripciones del titular",
    titleShort: "Suscripciones del titular",
    description: "Consulta la suscripción personal del titular de la empresa.",
    companyId: {
      label: "ID de empresa",
      description: "La empresa cuyas suscripciones quieres listar",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "ID no válido",
      },
      unauthorized: {
        title: "Sesión no iniciada",
        description:
          "Inicia sesión para listar las suscripciones de la empresa",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes acceso a las suscripciones de esta empresa",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto de datos",
      },
      server: {
        title: "Error del servidor",
        description: "Algo salió mal. Inténtalo de nuevo",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      network: {
        title: "Error de red",
        description: "Revisa tu conexión e inténtalo de nuevo",
      },
      notFound: {
        title: "Empresa no encontrada",
        description: "Esta empresa no existe",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Suscripciones cargadas",
      description: "Suscripciones de la empresa recuperadas",
    },
  },
};
