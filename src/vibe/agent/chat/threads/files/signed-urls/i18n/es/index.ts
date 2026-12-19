import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    files: "Archivos",
  },
  post: {
    title: "Enlaces firmados a archivos",
    description:
      "Enlaces de corta duración a archivos del chat para reproductores y descargas que no pueden usar tu sesión.",
    container: {
      title: "Enlaces firmados a archivos",
      description:
        "Enlaces de corta duración a archivos del chat para reproductores y descargas que no pueden usar tu sesión.",
    },
    paths: {
      label: "Rutas de archivo",
      description:
        "Rutas de almacenamiento de los archivos del chat que muestra la página.",
    },
    response: {
      urls: "Enlaces firmados",
    },
    success: {
      title: "Enlaces listos",
      description: "Cada enlace funciona durante una hora.",
    },
    errors: {
      validation: {
        title: "Solicitud no válida",
        description: "Envía entre 1 y 50 rutas de archivo.",
      },
      network: {
        title: "Conexión perdida",
        description: "Revisa tu conexión y vuelve a intentarlo.",
      },
      unauthorized: {
        title: "Sesión no iniciada",
        description: "Recarga la página y vuelve a intentarlo.",
      },
      forbidden: {
        title: "Sin acceso",
        description: "No puedes abrir estos archivos.",
      },
      notFound: {
        title: "No encontrado",
        description: "Estos archivos ya no existen.",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudieron crear los enlaces. Vuelve a intentarlo.",
      },
      unknown: {
        title: "Error desconocido",
        description: "Algo salió mal. Vuelve a intentarlo.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarda primero tus cambios.",
      },
      conflict: {
        title: "Conflicto",
        description: "Recarga la página y vuelve a intentarlo.",
      },
    },
  },
};
