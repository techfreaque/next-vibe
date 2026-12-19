import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Mantenimiento",
  },
  post: {
    title: "Completar índice de propietarios de archivos",
    titleShort: "Índice de propietarios",
    description:
      "Recorre todos los archivos guardados y anota a qué cuenta o invitado pertenece cada uno. Así, al borrar una cuenta se encuentran sus archivos sin revisar todo el almacenamiento. Una prueba solo cuenta los archivos sin registro.",
    container: {
      title: "Índice de propietarios",
      description: "Contar o escribir los registros que faltan",
    },
    fields: {
      dryRun: {
        label: "Prueba",
        description:
          "Contar archivos sin registro de propietario, sin escribir nada",
      },
    },
    response: {
      namespacesScanned: "Carpetas revisadas",
      filesScanned: "Archivos revisados",
      ownedFiles: "Archivos con propietario",
      missingRows: "Registros que faltan",
      rowsWritten: "Registros escritos",
      scanComplete: "Revisión completa",
      executionTimeMs: "Tiempo de ejecución (ms)",
    },
    success: {
      title: "Índice completado",
      description: "Revisión del índice de propietarios terminada",
    },
  },
  errors: {
    failed: "Falló el índice de propietarios: {{error}}",
    server: {
      title: "Error del índice",
      description: "No se pudo completar el índice de propietarios",
    },
  },
};
