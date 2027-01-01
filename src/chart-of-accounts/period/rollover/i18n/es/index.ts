import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Abrir los próximos periodos",
    titleShort: "Periodos siguientes",
    description:
      "Abre el siguiente periodo contable antes de que termine el actual, para que en el cambio de año no se rechace ningún asiento.",
    tag: "Periodo",
    submit: "Abrir ahora",
    fields: {
      dryRun: {
        label: "Prueba",
        description: "Solo mostrar lo que se abriría",
      },
    },
    response: {
      company: "Empresa",
      period: "Periodo",
      startDate: "Desde",
      endDate: "Hasta",
      failedCount: "Empresas con error",
      dryRun: "Prueba",
      none: "Cada empresa ya tiene su siguiente periodo o todavía no le toca.",
    },
    errors: {
      unauthorized: {
        title: "Sin sesión",
        description: "Inicia sesión como administrador para ejecutarlo",
      },
      forbidden: {
        title: "No permitido",
        description: "Solo los administradores pueden ejecutarlo",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudieron abrir los siguientes periodos",
      },
      unknown: { title: "Error desconocido", description: "Algo salió mal" },
    },
    success: {
      title: "Periodos revisados",
      description: "Los próximos periodos están abiertos",
    },
  },
  task: {
    name: "Abrir los próximos periodos contables",
    description:
      "Cada día: abre el siguiente periodo contable antes de que termine el actual",
  },
};
