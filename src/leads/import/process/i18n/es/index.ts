import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  import: {
    process: {
      tag: "Proceso de importación",
      post: {
        title: "Trabajos de importación de procesos",
        titleShort: "Importación de procesos",
        description: "Proceso pendiente de trabajo de importación CSV",
        container: {
          title: "Configuración del Proceso de Importación",
          description: "Configurar los parámetros del proceso de importación",
        },
        fields: {
          maxJobsPerRun: {
            label: "Max Jobs Per Run",
            description: "Número máximo de empleos para procesar por carrera",
          },
          maxRetriesPerJob: {
            label: "Max Retries Per Job",
            description: "Número máximo de retries por trabajo",
          },
          dryRun: {
            label: "Dry Run",
            description: "Corre sin hacer cambios",
          },
          selfTaskId: {
            label: "Self Task ID",
            description:
              "Tareas internas ID para autolimpieza después del procesamiento",
          },
        },
        response: {
          jobsProcessed: "Empleos procesados",
          totalRowsProcessed: "Total Rows Processed",
          successfulImports: "Importaciones exitosas",
          failedImports: "Importaciones fallidas",
        },
        errors: {
          unauthorized: {
            title: "Se requiere autenticación",
            description: "Inicia sesión para continuar",
          },
          forbidden: {
            title: "Acceso denegado",
            description: "No tienes acceso",
          },
          server: {
            title: "Error del servidor",
            description: "Se produjo un error al procesar las importaciones",
          },
          unknown: {
            title: "Error desconocido",
            description: "Ocurrió un error desconocido",
          },
          validation: {
            title: "Error de validación",
            description: "Parámetros de solicitud no válidos",
          },
        },
        success: {
          title: "Procesamiento de Importación Completa",
          description: "Importar trabajos procesados con éxito",
        },
      },
    },
  },
};
