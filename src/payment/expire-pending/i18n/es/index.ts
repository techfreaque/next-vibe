import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Caducar pagos pendientes",
    titleShort: "Caducar pendientes",
    description:
      "Marca como caducados los checkouts que siguen sin pagar demasiado tiempo, para que las listas de pagos y los embudos muestren cifras reales.",
    tag: "Pagos",
    container: {
      title: "Caducar pagos pendientes",
      description:
        "Los checkouts que siguen pendientes tras el corte nunca se pagaron",
    },
    fields: {
      olderThanHours: {
        label: "Más antiguos que (horas)",
        description:
          "Caducan los checkouts pendientes abiertos hace más de estas horas",
      },
      dryRun: {
        label: "Simulación",
        description: "Solo contar, sin cambiar nada",
      },
    },
    response: {
      expiredCount: "Checkouts caducados",
      dryRun: "Simulación",
    },
    errors: {
      unauthorized: {
        title: "No autorizado",
        description: "Inicia sesión como admin para ejecutarlo",
      },
      forbidden: {
        title: "Prohibido",
        description: "Solo los admins pueden caducar pagos",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudieron caducar los pagos pendientes",
      },
      unknown: { title: "Error desconocido", description: "Algo salió mal" },
      validation: {
        title: "Datos no válidos",
        description: "Revisa el número de horas",
      },
    },
    success: {
      title: "Pagos pendientes caducados",
      description: "Los checkouts antiguos quedan marcados como caducados",
    },
  },
  task: {
    name: "Caducar pagos pendientes",
    description: "Cada hora: los checkouts pendientes tras 24 horas caducan",
  },
};
