import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    concat: "Unir",
    ai: "IA",
  },
  post: {
    title: "Unir clips de audio",
    titleShort: "Unir audio",
    dynamicTitle: "Unir {{count}} clips",
    description:
      "Une varios clips MP3 en un solo archivo, para un audiolibro o una historia larga. Gratis.",
    aiDescription:
      "Une de 2 a 50 clips MP3 en un solo archivo MP3, en el orden indicado. Sirve para convertir varias partes de texto a voz en un audiolibro o una historia. Pasa audioUrls: los valores exactos de audioUrl de clips creados aquí o subidos por este usuario (o un enlace https público; se rechazan archivos ajenos). Todos los clips deben tener la misma frecuencia de muestreo y el mismo número de canales; los clips de una misma voz siempre los tienen. Gratis. Devuelve audioUrl, durationSeconds y clipCount. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo.",
    form: {
      title: "Unir audio",
      description: "Pega los enlaces de los clips en orden de reproducción",
    },
    audioUrls: {
      label: "Clips en orden de reproducción",
      description:
        "Un enlace MP3 por línea, el primer clip arriba. Solo tus clips: archivos creados o subidos en tus chats o en el estudio. También sirve un enlace https público.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    backButton: {
      label: "Volver",
    },
    submitButton: {
      label: "Unir clips",
      loadingText: "Uniendo...",
    },
    response: {
      audioUrl: "Archivo unido",
      durationSeconds: "Duración en segundos",
      clipCount: "Clips unidos",
    },
    errors: {
      validation_failed: {
        title: "Revisa los clips",
        description: "Indica entre 2 y 50 enlaces de clips.",
      },
      network_error: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para unir clips de audio.",
      },
      forbidden: {
        title: "No permitido",
        description: "No tienes permiso para usar esta herramienta.",
      },
      not_found: {
        title: "Clip no encontrado",
        description: "Uno de los clips no existe o no es tuyo.",
      },
      server_error: {
        title: "Error del servidor",
        description: "Algo falló al unir los clips.",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "No se pudieron unir los clips.",
      },
      unsaved_changes: {
        title: "Cambios sin guardar",
        description: "Guarda primero tus cambios.",
      },
      conflict: {
        title: "Conflicto",
        description: "Otra solicitud cambió esto al mismo tiempo.",
      },
      clipUnavailable:
        "No se pudo abrir el clip {{position}}. Usa el audioUrl exacto de un clip que hayas creado o subido aquí.",
      notMp3:
        "El clip {{position}} no es un archivo MP3. Solo se pueden unir clips MP3.",
      formatMismatch:
        "El clip {{position}} es {{found}} y el clip 1 es {{expected}}. Une solo clips del mismo formato, por ejemplo de la misma voz.",
      tooLong:
        "El archivo unido duraría {{minutes}} minutos. El límite es de {{limit}} minutos.",
      tooLarge:
        "Los clips suman más de {{limit}} MB. Une menos clips de una vez.",
      storeFailed: "No se pudo guardar el archivo unido. Inténtalo de nuevo.",
    },
    success: {
      title: "Audio unido",
      description: "Tus clips ya son un solo archivo.",
    },
  },
  widget: {
    format: "{{rate}} Hz, {{channels}}",
    mono: "mono",
    stereo: "estéreo",
    clips: "{{count}} clips",
    duration: "{{minutes}}:{{seconds}}",
    free: "Gratis",
    download: "Descargar",
    joining: "Uniendo tus clips...",
  },
};
