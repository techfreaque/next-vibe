import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Editar archivo",
    titleShort: "Editar archivo",
    description:
      "Edita parte de un archivo. Incluye siempre path. Para sustituir texto, usa find y replace juntos. Para sustituir un rango de líneas, usa startLine, endLine y newContent juntos. El archivo ya debe existir; para crear uno, usa cortex-write.",
    dynamicTitle: "Editado {{path}}",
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
        description: "Empieza en este número de línea",
      },
      endLine: {
        label: "To Line",
        description: "Fin en este número de línea",
      },
      newContent: {
        label: "Nuevo contenido",
        description: "Pon esto en lugar de esas líneas",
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
        "Gama de línea {{startLine}} - {{endLine}} está fuera de límites. El archivo tiene líneas {{lineCount}}.",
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
