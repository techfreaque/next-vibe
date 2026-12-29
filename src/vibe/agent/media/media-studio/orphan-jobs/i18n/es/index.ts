import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Mantenimiento",
  },
  post: {
    title: "Limpiador de huérfanos de Studio",
    titleShort: "Huérfanos de Studio",
    description:
      "Cierra vídeos, canciones y sonidos de Studio que quedaron «en curso» tras caerse el proceso del servidor. Primero pregunta al proveedor: un trabajo terminado se entrega gratis y uno muerto acaba como fallido. Nunca cobra.",
    container: {
      title: "Limpiador de huérfanos de Studio",
      description: "Ver o cerrar ejecuciones de Studio atascadas",
    },
    fields: {
      thresholdMinutes: {
        label: "Umbral (min)",
        description:
          "Solo filas más antiguas; nunca por debajo del sondeo en vivo más largo",
      },
      providerRunningCapMinutes: {
        label: "Límite de consulta de audio (min)",
        description:
          "Sigue consultando la música y los efectos de sonido hasta este límite de antigüedad si el proveedor aún indica que están en curso.",
      },
      batchSize: {
        label: "Máx. filas",
        description: "Límite de filas cerradas por ejecución",
      },
      dryRun: {
        label: "Simulación",
        description: "Solo lista las filas atascadas, sin cambiar nada",
      },
    },
    response: {
      candidates: "Filas atascadas",
      recovered: "Recuperadas gratis",
      waiting: "Pendientes de confirmación del proveedor",
      failed: "Marcadas como fallidas",
      generationIds: "IDs de generación",
      executionTimeMs: "Tiempo de ejecución (ms)",
    },
    success: {
      title: "Barrido terminado",
      description: "Ejecuciones de Studio atascadas cerradas",
    },
  },
  errors: {
    server: {
      title: "Error del barrido",
      description: "El barrido de huérfanos de Studio falló",
    },
  },
  task: {
    name: "Limpiador de huérfanos de Studio",
    description:
      "Cada minuto: termina los archivos de chats cuyo proceso se cerró y cierra ejecuciones de Studio atascadas",
  },
};
