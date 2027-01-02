import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Editar archivo",
    titleShort: "Editar archivo",
    description:
      "Cambia una parte de un archivo existente: find es el texto que está ahora y replace el que ocupa su lugar. Usa cortex-write para crear un archivo o reemplazarlo por completo.",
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
          "Texto exacto de este archivo, copiado tal como lo muestra cortex-read y lo bastante largo para que solo encaje en un sitio. Las vistas previas de archivos en tus instrucciones están recortadas y unidas con ·, así que nunca coinciden",
      },
      replace: {
        label: "Reemplazamiento",
        description:
          "Lo que queda en ese lugar. Vacío borra el texto. Para insertar algo, repite el texto de find y añádele el nuevo",
      },
      replaceAll: {
        label: "Cambiar todos los sitios",
        description:
          "Solo si debe cambiar en todos los sitios donde aparece, por ejemplo un nombre. Si no, un texto que aparece varias veces se rechaza y se muestran los sitios",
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
          "No se ha cambiado nada: {{path}} no existe y en {{roots}} ningún archivo se llama {{name}}.\n\nPara crearlo, llama a {{writeTool}} con esta ruta y el contenido completo. Para encontrar un archivo existente, llama a {{listTool}}.",
        existingFiles:
          "Archivos existentes en carpetas cercanas. Para editar uno de ellos, copia su ruta exacta.\n{{files}}",
        findPath:
          "No se ha cambiado nada: el archivo no existe.\n\nBúscalo con {{listTool}} y vuelve a intentarlo con la ruta completa.",
        candidates:
          "No se ha cambiado nada: {{path}} no existe.\n\nArchivos con el mismo nombre en otro lugar: {{candidates}}. Si te refieres a uno de ellos, edítalo con su ruta completa. Para crear {{path}}, llama a {{writeTool}} con el contenido completo.",
      },
      findNotFoundFile:
        'Texto no encontrado: "{{snippet}}" en {{path}}. No se ha cambiado nada. El archivo completo ahora:\n{{text}}\nCopia de aquí a find el texto que quieres cambiar.',
      findNotFoundClosest:
        'Texto no encontrado: "{{snippet}}" en {{path}}. No se ha cambiado nada. La parte más parecida del archivo:\n{{closest}}\nCopia de aquí a find el texto que quieres cambiar.',
      findMany:
        "Este texto aparece {{count}} veces en {{path}}. No se ha cambiado nada. Copia en find más texto de alrededor del sitio correcto para que solo encaje ahí, o envía replaceAll true para cambiarlos todos. Los sitios:\n{{places}}",
      tooLarge:
        "{{path}} es demasiado grande para editarlo aquí. No se cambió nada. Cámbialo con un comando, por ejemplo sed.",
      notText:
        "{{path}} no es texto UTF-8 y una edición lo dañaría. No se cambió nada. Cámbialo con un comando.",
      findNotFound:
        'Texto no encontrado: "{{snippet}}" en {{path}}. No se ha cambiado nada. Lee el archivo con cortex-read y vuelve a intentarlo con el texto exacto.',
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
