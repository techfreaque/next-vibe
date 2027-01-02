import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Leer archivo",
    titleShort: "Leer archivo",
    description:
      "Abre cualquiera de tus archivos: notas, chats, recuerdos, skills o tareas.",
    aiDescription:
      "Abra cualquier archivo - sus notas, hilos, recuerdos, habilidades o tareas. Enlaces de descarga: muestra siempre cada uno como enlace markdown [nombre del archivo](url), nunca entre comillas invertidas ni en un bloque de código. El enlace funciona en el navegador con la sesión iniciada del usuario (cookie), al hacer clic o en una pestaña nueva; no sirve para herramientas fetch ni otras sesiones.",
    dynamicTitle: "Lea {{path}}",
    status: {
      loading: "Lectura...",
      done: "Cargado",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Ruta",
        description:
          "Qué archivo. Usa la raíz de tu idioma (por ejemplo /erinnerungen/ para DE, /wspomnienia/ para PL). Ejemplo: /documentos/notas/ideas.md. Siempre la ruta completa de un archivo desde la raíz, nunca una carpeta (usa cortex-list para carpetas) ni solo el nombre del archivo.",
      },
      startLine: {
        label: "Línea inicial",
        description: "Empieza a leer en esta línea. La primera es la 1.",
      },
      startByte: {
        label: "Byte inicial",
        description:
          "Usa el byte inicial de la página anterior para continuar dentro de una línea.",
      },
      maxLines: {
        label: "Máx. de líneas",
        description:
          "Número máximo de líneas. Déjalo vacío para ver un archivo corto completo.",
      },
      endLine: {
        label: "Línea final",
        description:
          "Lee hasta esta línea, incluida. Úsala en lugar de maxLines.",
      },
      query: {
        label: "Buscar en el archivo",
        description:
          "Muestra solo las secciones que coinciden con este texto o regex.",
      },
      download: {
        label: "Descargar",
        description: "Devuelve el archivo en sí en lugar de mostrarlo",
      },
    },
    submitButton: {
      label: "Leer",
      loadingText: "Lectura...",
    },
    download: {
      label: "Descargar el archivo",
    },
    missingDownload: {
      title: "Archivo no encontrado",
      description: "No hay ningún archivo en {{path}}.",
      filesHeading: "Archivos en {{folder}}:",
      noFiles: "{{folder}} no tiene archivos.",
      openCortex: "Abrir Cortex",
    },
    emptyFile: "Este archivo está vacío.",
    query: {
      matched:
        'Solo las secciones que coinciden con "{{query}}", las mejores primero. Quita query para leer el archivo.',
      noMatch:
        'Nada coincide con "{{query}}". Este es el archivo sin la búsqueda.',
    },
    resolvedByName:
      "No hay ningún archivo en {{requested}}. El único archivo con ese nombre es {{path}} y es el que se muestra. Usa esta ruta completa a partir de ahora.",
    partial: {
      tooLarge:
        "El archivo es más grande de lo que se muestra: esto es solo el principio. Lee otras partes con un comando, por ejemplo sed -n o tail.",
      notText:
        "Este archivo no es texto UTF-8: algunos caracteres se muestran mal. No se puede editar aquí.",
    },
    response: {
      coverage: { content: "Leído en esta conversación" },
      path: { content: "Ruta" },
      content: { content: "Contenido" },
      size: { text: "Tamaño" },
      truncated: { text: "Corto corto" },
      page: { content: "Límites de la página", next: "Seguir leyendo" },
      totalLines: { text: "Líneas" },
      readonly: { text: "Solo lectura" },
      pinned: { text: "Fijado" },
      pinFits: { text: "Cabe en el prompt" },
      nodeType: { text: "Tipo" },
      updatedAt: { content: "Actualizado" },
      lastChange: { content: "Último cambio de" },
      link: { content: "Enlace para notas" },
      links: { content: "Archivos enlazados" },
      usedIn: { content: "Se usa en" },
      downloadUrl: { content: "Enlace de descarga" },
      note: { content: "Nota" },
    },
    archive: {
      missingFile: "NO-INCLUIDOS.txt",
      missing: "Estos archivos no se pudieron leer y no están en este zip:",
    },
    errors: {
      endBeforeStart:
        "endLine {{endLine}} va antes de startLine {{startLine}}. Envía un endLine igual o posterior a startLine, o usa maxLines.",
      isDirectory:
        "{{path}} es una carpeta. Muestra sus archivos con cortex-list y luego lee uno de ellos.",
      pathEncoding:
        "Copia la ruta del archivo desde cortex-list. Conserva los espacios y evita códigos de URL como %20.",
      isDirectoryNoList:
        "{{path}} es una carpeta. Lee uno de sus archivos con su ruta completa.",
      pathEncodingNoList:
        "Usa la ruta del archivo tal como está escrita: conserva los espacios y quita códigos URL como %20.",
      validation: { title: "Mala entrada", description: "Revisa la ruta" },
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
        description: "No puedes leer esto.",
      },
      notFound: {
        title: "No encontrado",
        description: "No hay nada en esta ruta",
        noMatch:
          "No hay ningún archivo en {{path}} ni ninguno llamado {{name}}. Llama a cortex-list con la ruta {{folder}} para ver qué hay y luego lee la ruta exacta.",
        noMatchNoList:
          "No hay ningún archivo en {{path}} ni ninguno llamado {{name}}. Pide la ruta exacta o una copia del archivo.",
        nearbyFiles:
          "No hay ningún archivo en {{path}}. Archivos existentes en carpetas cercanas. Si alguno es el que buscas, léelo con su ruta exacta:\n{{files}}",
        candidates:
          "No hay ningún archivo en {{path}}. Archivos llamados {{name}}: {{candidates}}. Vuelve a leer con la ruta completa del que buscas.",
      },
      server: { title: "Error del servidor", description: "Algo rompió." },
      unknown: { title: "Error", description: "Algo salió mal" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guardar o descartar primero",
      },
      conflict: {
        title: "Conflicto",
        description: "Desigualdad de la versión",
      },
    },
    success: {
      title: "Lo tengo.",
      description: "Carga de archivos",
    },
  },
};
