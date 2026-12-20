import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Mantenimiento",
  },
  post: {
    title: "Purga de almacenamiento",
    titleShort: "Purga de almacenamiento",
    description:
      "Borra los archivos guardados de cuentas eliminadas y de visitantes invitados caducados. Procesa la cola de purga y no hace nada si está vacía.",
    container: {
      title: "Purga de almacenamiento",
      description: "Previsualiza o ejecuta la cola de purga",
    },
    fields: {
      auditOwnerIndex: {
        label: "Auditar el índice de propietarios",
        description:
          "Buscar archivos que el índice de propietarios haya omitido en las eliminaciones en cola",
      },
      dryRun: {
        label: "Simulación",
        description: "Cuenta los archivos afectados sin borrarlos",
      },
    },
    response: {
      pendingJobs: "Trabajos pendientes",
      completedJobs: "Trabajos completados",
      namespacesScanned: "Espacios revisados",
      filesMatched: "Archivos afectados",
      bytesMatched: "Bytes afectados",
      filesDeleted: "Archivos borrados",
      bytesDeleted: "Bytes borrados",
      failed: "Fallidos",
      scanComplete: "Escaneo completo",
      executionTimeMs: "Tiempo de ejecución (ms)",
    },
    success: {
      title: "Purga hecha",
      description: "Purga de almacenamiento terminada",
    },
  },
  errors: {
    failed: "La purga de almacenamiento falló: {{error}}",
    server: {
      title: "Error de purga",
      description: "La purga de almacenamiento falló",
    },
  },
  task: {
    auditName: "Auditoría de eliminación de archivos",
    auditDescription:
      "Revisar las eliminaciones en cola para detectar archivos omitidos por el índice de propietarios",
    name: "Purga de almacenamiento",
    description:
      "Borrado cada 15 minutos de archivos guardados de cuentas eliminadas e invitados caducados",
  },
};
