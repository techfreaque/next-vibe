import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Editar archivo",
    titleShort: "Editar archivo",
    description:
      "Edita una parte de un archivo existente. Indica siempre path. Para sustituir texto, envía find y replace juntos. Para reemplazar un intervalo de líneas, envía startLine, endLine y newContent. Usa cortex-write para crear un archivo o reemplazarlo por completo.",
    dynamicTitle: "Editado {{path}}",
    plannedTitle: "Editar {{path}}",
    status: {
      loading: "Editando...",
      done: "Editado",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Camino",
        description: "Que archivo para editar",
      },
      find: {
        label: "Encontrar",
        description:
          "Texto exacto de este archivo, copiado tal como lo muestra cortex-read. Las vistas previas de archivos en tus instrucciones están recortadas y unidas con ·, así que nunca coinciden. Se reemplazan todas las coincidencias (no hace falta replace_all)",
      },
      replace: {
        label: "Reemplazamiento",
        description: "Reemplazarlo con esto",
      },
      startLine: {
        label: "Desde la línea",
        description:
          "Primera línea a reemplazar. Envía siempre endLine con ella; el mismo número reemplaza una sola línea.",
      },
      endLine: {
        label: "To Line",
        description:
          "Última línea a reemplazar, incluida. Obligatoria con startLine; el mismo número que startLine reemplaza una línea.",
      },
      newContent: {
        label: "Nuevo contenido",
        description:
          "Texto que sustituirá un intervalo de líneas. Envía startLine y endLine junto con newContent. Usa cortex-write para reemplazar el archivo completo.",
      },
    },
    submitButton: {
      label: "Aplicar",
      loadingText: "Aplicando...",
    },
    response: {
      path: { content: "Camino" },
      size: { text: "Tamaño" },
      replacements: { text: "Cambios" },
      updatedAt: { content: "Actualizado" },
      revisionId: { content: "Revisión" },
      diff: { content: "Cambios" },
      pinned: { text: "Fijado" },
      pinFits: { text: "Cabe en el prompt" },
      note: { content: "Nota sobre la fijación" },
    },
    errors: {
      validation: {
        title: "Mala entrada",
        description: "Compruebe la ruta y encontrar / reemplazar",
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
        title: "No hay acceso",
        description: "No puedo editar esto.",
      },
      notFound: {
        title: "No encontrado",
        description: "El archivo no existe",
        noSuchName:
          "No hay ningún archivo llamado {{name}} en {{roots}}. Para crearlo, llama a {{writeTool}} con la ruta {{path}}. Para encontrar un archivo existente, llama a {{listTool}}.",
        existingFiles:
          "Los siguientes archivos ya están en esta carpeta. Para editar uno de ellos, copia su ruta exacta.\n{{files}}",
        findPath:
          "Archivo no encontrado. Búscalo con {{listTool}} y vuelve a intentarlo con la ruta completa.",
        candidates:
          "No hay ningún archivo en {{path}}. Archivos llamados {{name}}: {{candidates}}. Vuelve a editar con la ruta completa del que buscas.",
      },
      findNotFoundClosest:
        'Texto no encontrado: "{{snippet}}" en {{path}}. Las líneas más parecidas del archivo:\n{{closest}}\nReintenta con el texto exacto de estas líneas o sustitúyelas con startLine {{startLine}} y endLine {{endLine}}.',
      findNotFound:
        'Texto no encontrado: " {{snippet}}" en {{path}}. Lea el archivo con corteza-read, y luego vuelva a entrar con el texto exacto.',
      lineRangeOutOfBounds:
        "El rango de líneas {{startLine}}-{{endLine}} está fuera de los límites. El archivo tiene {{lineCount}} líneas.",
      missingEditStrategy:
        "Proporcione encontrar + reemplazar, o startLine + endLine + newContent. Recibido: {{provided}}. Para reemplazar todo el archivo, usa {{writeTool}}.",
      noParamsProvided: "nada",
      server: { title: "Error del servidor", description: "Algo rompió." },
      unknown: { title: "Error", description: "Algo salió mal" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guardar o descartar primero",
      },
      conflict: {
        title: "Conflicto",
        description: "El archivo cambió mientras se editaba",
      },
    },
    success: {
      title: "Editado",
      description: "Cambios salvados",
    },
  },
};
