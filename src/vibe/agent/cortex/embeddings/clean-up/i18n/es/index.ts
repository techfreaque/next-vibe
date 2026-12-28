import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Limpiar entradas de búsqueda",
    titleShort: "Limpiar",
    description:
      "Cuenta o elimina las entradas de búsqueda de Cortex cuyo chat, archivo, skill o tarea ya no existe.",
    status: { loading: "En curso...", done: "Listo" },
    tags: { cortex: "Cortex" },
    fields: {
      dryRun: {
        label: "Solo contar",
        description:
          "Muestra lo que se eliminaría sin cambiar nada. Desactívalo para eliminar.",
      },
    },
    submitButton: { label: "Empezar", loadingText: "En curso..." },
    response: {
      done: "Eliminadas",
      counted: "Contadas, nada eliminado",
      chats: "Chats eliminados",
      uploads: "Archivos eliminados",
      results: "Mensajes de búsqueda y generación eliminados",
      skills: "Skills eliminadas",
      tasks: "Tareas eliminadas",
      renamed: "Pasadas al nombre actual del chat",
      earlierNames: "Duplicadas con un nombre anterior",
      unsure: "Se conservan: dudosas o aún necesarias",
    },
    errors: {
      validation: {
        title: "Mala entrada",
        description: "Solicitud inválida",
      },
      network: {
        title: "Sin conexión",
        description: "No puede llegar al servidor",
      },
      unauthorized: {
        title: "No está atrapado.",
        description: "Inicia sesión primero",
      },
      forbidden: {
        title: "Admin Only",
        description: "Requiere acceso de administración",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró el recurso",
      },
      server: {
        title: "Error del servidor",
        description: "Servicio de incrustación falló",
      },
      unknown: {
        title: "Error",
        description: "Algo salió mal",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guardar o descartar primero",
      },
      conflict: {
        title: "Ya corren",
        description: "Ya hay una limpieza en curso",
      },
    },
    success: {
      title: "Listo",
      description:
        "Cuenta o elimina las entradas de búsqueda de Cortex cuyo chat, archivo, skill o tarea ya no existe.",
    },
  },
};
