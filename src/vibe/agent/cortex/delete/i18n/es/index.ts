import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  delete: {
    title: "Eliminar",
    titleShort: "Eliminar el archivo",
    description:
      "Mueve un archivo o una carpeta a la papelera, de donde se puede recuperar. Las skills y los archivos de un equipo conectado se eliminan para siempre.",
    dynamicTitle: "Suprimido {{path}}",
    plannedTitle: "Eliminar {{path}}",
    status: {
      loading: "Eliminar...",
      done: "Suprimidos",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Camino",
        description:
          "Ruta exacta de Cortex. Con cortex-preview y change=delete puedes comprobar antes una ruta, un enlace de Cortex o una URL de archivo.",
      },
      recursive: {
        label: "Incluir contenidos",
        description: "También eliminar todo dentro",
      },
    },
    submitButton: {
      preview: "Comprobar el borrado",
      label: "Eliminar",
      loadingText: "Eliminar...",
    },
    response: {
      path: { content: "Camino" },
      usedIn: { content: "Sigue enlazado en" },
      nodesDeleted: { text: "Suprimidos" },
    },
    errors: {
      invalidPath:
        "La ruta no es válida. Usa {{listTool}} para encontrar la ruta exacta del elemento que quieres eliminar.",
      recursiveRequired:
        "Para eliminar una carpeta, también debes eliminar su contenido. Usa recursive con el valor true solo si quieres borrar todo lo que contiene.",
      validation: { title: "Mala entrada", description: "Compruebe el camino" },
      network: {
        title: "Sin conexión",
        description: "No puede llegar al servidor",
      },
      unauthorized: {
        title: "No está atrapado.",
        description: "Inicia sesión primero",
      },
      rootFolder:
        "{{path}} es una carpeta principal y no se borra. Borra los archivos y carpetas que contiene: {{listTool}} te los muestra.",
      readOnly:
        "{{path}} es de solo lectura y no se puede borrar. Solo se pueden borrar archivos y carpetas de tus recuerdos y documentos.",
      forbidden: {
        title: "No hay acceso",
        description: "No puedo borrar esto.",
      },
      notFoundAt:
        "No hay nada en {{path}}. Lista su carpeta con cortex-list y usa una ruta que devuelva.",
      notFoundSimilar: "No hay nada en {{path}}. Rutas parecidas: {{paths}}",
      notFound: { title: "No encontrado", description: "Nada en este camino" },
      server: { title: "Error del servidor", description: "Algo rompió." },
      unknown: { title: "Error", description: "Algo salió mal" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guardar o descartar primero",
      },
      conflict: {
        title: "No está vacío.",
        description: "Carpeta tiene cosas en ella - uso Incluye contenido",
      },
    },
    success: {
      title: "Suprimidos",
      description: "Está en la papelera",
    },
  },
};
