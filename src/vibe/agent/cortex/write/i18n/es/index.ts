import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  upload: {
    title: "Subir archivo",
    description: "Coloca un archivo de tu dispositivo en una carpeta.",
    folder: "Carpeta",
    file: "Archivo",
    tooLarge: "Más grande de lo permitido",
  },
  post: {
    title: "Escriba el archivo",
    titleShort: "Escriba el archivo",
    description:
      "Guarda un archivo en /documents/ o /memories/. Indica la ruta y el contenido.",
    dynamicTitle: "Guardado: {{path}}",
    plannedTitle: "Guardar {{path}}",
    status: {
      loading: "Escribir...",
      done: "Guardado",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Camino",
        description:
          "Donde salvar. Use la raíz de su local (por ejemplo /dokumente/ para DE, /dokumenty/ para PL). Ejemplo: /documentos/notas/ideas.md. Usa guiones en lugar de % o _.",
      },
      content: {
        label: "Contenido",
        description: "Qué escribir (marcar)",
      },
      createParents: {
        label: "Crear carpetas",
        description: "Hacer carpetas perdidas a lo largo del camino",
      },
    },
    submitButton: {
      label: "Guardar",
      loadingText: "Salvando...",
    },
    response: {
      path: { content: "Camino" },
      size: { text: "Tamaño" },
      created: { text: "Nuevo archivo" },
      updated: { text: "Actualizado" },
      updatedAt: { content: "Actualizado" },
      revisionId: { content: "Revisión" },
      diff: { content: "Cambios" },
      pinned: { text: "Fijado" },
      pinFits: { text: "Cabe en el prompt" },
      note: { content: "Nota sobre la fijación" },
      downloadUrl: { content: "Enlace de descarga" },
      content: { content: "Contenido" },
    },
    errors: {
      invalidFilePath:
        "Usa una ruta corta con carpetas que tengan nombre. Evita los puntos seguidos y los caracteres de control.",
      pathWildcards: "Reemplaza los caracteres % de la ruta por guiones.",
      pathNeedsFileName:
        "Agrega un nombre de archivo a la ruta de la carpeta, por ejemplo notas.md.",
      skillNotFound:
        "Ningún skill tiene este nombre de archivo. Crea primero el skill con skill-create y luego escribe su archivo.",
      outsideWritableRoots:
        "Esta ruta está fuera de las carpetas editables de Cortex. Escribe en {{documentsRoot}} o {{memoriesRoot}}.",
      readOnlyMount:
        "Esta carpeta de Cortex es de solo lectura. Escribe en {{documentsRoot}} o {{memoriesRoot}}.",
      validation: {
        title: "Mala entrada",
        description: "Ver ruta y contenido",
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
        title: "Solo lectura",
        description: "Este camino es sólo leído",
      },
      notFound: {
        title: "Carpeta perdida",
        description: "Carpeta de pariente no existe",
      },
      server: { title: "Error del servidor", description: "Algo rompió." },
      unknown: { title: "Error", description: "Algo salió mal" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guardar o descartar primero",
      },
      conflict: {
        title: "Ya existe.",
        description: "Algo ya está ahí.",
      },
    },
    success: {
      title: "Guardado",
      description: "Archivo guardado",
    },
  },
};
