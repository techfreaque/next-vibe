import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Guardar medios en Cortex",
    titleShort: "Guardar en Cortex",
    description:
      "Conserva una imagen, un vídeo o un audio para siempre, aunque borres el chat de origen.",
    aiDescription:
      "Guarda para siempre un archivo generado o subido. /gens/ y /uploads/ son colecciones automáticas ligadas a los chats: al borrar un chat se borran sus medios. Esta herramienta guarda una copia independiente del archivo y escribe un archivo de Cortex que la muestra (carpeta por defecto /documents/media/). Borrar el chat más tarde no afecta a la copia. Pasa source: una ruta /gens/ o /uploads/ de cortex-list, o la URL exacta del archivo guardado (imageUrl, audioUrl, videoUrl) de un archivo creado o subido aquí. path opcional: dónde va el archivo de Cortex, dentro de /documents/ o /memories/, terminado en .md. title opcional. No disponible en chats de incógnito. Devuelve path, link (ponlo en una nota para apuntar al archivo; sigue valiendo si se mueve o cambia de nombre) y mediaUrl (usa mediaUrl como entrada para otras herramientas de medios). Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo. Usa la ruta de Cortex para borrar la copia. Para comprobarla antes, usa cortex-preview con change=delete.",
    dynamicTitle: "Guardado en {{path}}",
    status: {
      loading: "Guardando...",
      done: "Guardado",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      source: {
        label: "Archivo a guardar",
        description:
          "Una ruta /gens/ o /uploads/, o la URL guardada de uno de tus archivos",
        placeholder: "/gens/images/2026-12/red-fox-...md",
      },
      path: {
        label: "Guardar como",
        description:
          "Archivo de Cortex dentro de /documents/ o /memories/. Vacío: /documents/media/<name>.md",
        placeholder: "/documents/media/red-fox.md",
      },
      title: {
        label: "Título",
        description:
          "Encabezado del archivo de Cortex. Vacío: el prompt o el nombre del archivo",
      },
    },
    submitButton: {
      label: "Guardar en Cortex",
      loadingText: "Guardando...",
    },
    response: {
      path: { content: "Ruta de Cortex" },
      link: { content: "Enlace para notas" },
      mediaUrl: { content: "URL del archivo" },
      mimeType: { content: "Tipo" },
      size: { text: "Tamaño" },
    },
    errors: {
      validation: {
        title: "Revisa los datos",
        description:
          "Indica una ruta /gens/ o /uploads/, o la URL de un archivo guardado",
      },
      network: {
        title: "Sin conexión",
        description: "No se puede conectar con el servidor",
      },
      unauthorized: {
        title: "No has iniciado sesión",
        description: "Inicia sesión primero",
      },
      forbidden: {
        title: "No permitido",
        description: "Este archivo no se puede guardar en tu Cortex",
      },
      notFound: {
        title: "Archivo no encontrado",
        description: "El archivo no existe o no es tuyo",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo guardar",
      },
      unknown: { title: "Error", description: "Algo salió mal" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarda o descarta primero",
      },
      conflict: {
        title: "Nombre ocupado",
        description: "Ya existe un archivo de Cortex en esta ruta",
      },
      sourceNotFound:
        "No se encontró el archivo. Usa una ruta /gens/ o /uploads/ de cortex-list, o la URL exacta de un archivo que hayas creado o subido.",
      incognito:
        "Los medios de incógnito nunca se guardan en tu cuenta. Abre el archivo en un chat normal para conservarlo.",
      tooLarge: "El archivo pesa más de {{limit}} MB.",
      destinationNotWritable:
        "Guarda el archivo dentro de /documents/ o /memories/, por ejemplo /documents/media/name.md.",
      destinationExists:
        "{{path}} ya existe. Elige otra ruta o deja el campo vacío.",
      storeFailed: "No se pudo guardar la copia. Inténtalo de nuevo.",
    },
    success: {
      title: "Guardado en Cortex",
      description: "El archivo se queda aunque borres su chat",
    },
    widget: {
      deleteHint:
        "Usa la ruta de Cortex para borrar la copia. Para comprobarla antes, usa cortex-preview con change=delete.",
      keptHint:
        "Esta copia es tuya: borrar el chat del que viene no la elimina.",
      open: "Abrir en Cortex",
    },
  },
};
