import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Riesgo de pagos anteriores",
    titleShort: "Riesgo de pagos",
    description:
      "Evalúa los pagos anteriores con tarjeta en Whop según las reglas vigentes.",
    tag: "Pagos",
    submit: "Evaluar un lote",
    fields: {
      limit: {
        label: "Tamaño del lote",
        description: "Máximo de pagos por ejecución",
      },
    },
    response: {
      rulesVersion: "Versión de las reglas",
      scored: "Evaluados en esta ejecución",
      remaining: "Pendientes",
      low: "Bajo",
      highUnclear: "Revisión de identidad",
      clear: "Riesgo evidente",
    },
    errors: {
      unauthorized: {
        title: "Inicio de sesión obligatorio",
        description: "Inicia sesión con una cuenta de administrador.",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Se requieren permisos de administrador.",
      },
      server: {
        title: "Error en la evaluación",
        description:
          "No se pudo completar la evaluación del riesgo de los pagos.",
      },
      unknown: {
        title: "Error inesperado",
        description: "Vuelve a ejecutar el lote.",
      },
      validation: {
        title: "Datos no válidos",
        description: "Revisa el tamaño del lote.",
      },
    },
    success: {
      title: "Lote completado",
      description:
        "Las evaluaciones de pagos anteriores están listas para revisar.",
    },
  },
  task: {
    name: "Riesgo de pagos anteriores",
    description:
      "Evalúa los pagos anteriores con tarjeta en Whop según las reglas vigentes.",
  },
};
