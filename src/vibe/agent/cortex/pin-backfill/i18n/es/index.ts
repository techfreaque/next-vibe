import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Mantenimiento" },
  post: {
    title: "Fijar archivos de reglas guardados",
    titleShort: "Fijar reglas",
    description:
      "Fija los archivos de reglas que se guardaron en Cortex antes de que se fijaran solos, para que sus reglas lleguen a cada conversación. Los que alguien desfijó o archivó no cambian. El modo de prueba solo cuenta.",
    container: {
      title: "Archivos de reglas",
      description: "Contar o fijar los archivos de reglas sin fijar",
    },
    fields: {
      dryRun: {
        label: "Solo prueba",
        description: "Cuenta los archivos y no cambia nada",
      },
      userId: {
        label: "ID de cuenta",
        description: "Solo esta cuenta. Vacío: todas",
      },
    },
    response: {
      files: "Archivos sin fijar",
      users: "Cuentas",
      filesOverLimit: "Archivos por encima del límite del prompt",
      filesPinned: "Archivos fijados",
    },
    success: { title: "Listo", description: "Archivos de reglas revisados" },
  },
  errors: {
    server: {
      title: "No se pudo fijar",
      description: "No se pudieron fijar los archivos de reglas",
    },
  },
};
