import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cleanup: {
    tag: "Mantenimiento",
    post: {
      title: "Limpieza de reclamos de idempotencia",
      titleShort: "Limpieza de reclamos",
      description:
        "Borra los reclamos de idempotencia de más de 24 horas, en lotes pequeños",
      container: {
        title: "Resultado de la limpieza",
        description: "Reclamos caducados borrados en esta ejecución",
      },
      response: {
        deleted: "Reclamos borrados",
        batches: "Lotes",
        retentionHours: "Retención (horas)",
      },
      success: {
        title: "Reclamos limpiados",
        description: "Se borraron los reclamos de idempotencia caducados",
      },
    },
    errors: {
      server: {
        title: "La limpieza falló",
        description:
          "No se pudieron borrar los reclamos de idempotencia caducados. La próxima ejecución lo vuelve a intentar.",
      },
    },
    name: "Limpieza de reclamos de idempotencia",
    description: "Borrado cada hora de los reclamos de idempotencia caducados",
  },
};
