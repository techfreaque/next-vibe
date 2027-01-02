import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vídeo",
    audio: "Audio",
    ai: "IA",
  },
  post: {
    title: "Extraer audio de un vídeo",
    titleShort: "Extraer audio",
    dynamicTitle: "Extraer audio en {{format}}",
    description: "Guarda el sonido de un vídeo como archivo de audio. Gratis.",
    aiDescription:
      "Guarda la pista de sonido de un vídeo como archivo de audio. Si la pista es AAC (.m4a) o MP3 (.mp3), se copia tal cual, sin pérdida de calidad; cualquier otro códec se recodifica a AAC .m4a a 192 kbps. Pon format en mp3 si el archivo va a concat_audio (solo une MP3), o en m4a para obtener siempre AAC. Pasa inputVideoUrl: la URL exacta de un vídeo creado o subido aquí (o un enlace https público; los archivos de otras personas se rechazan). Si el vídeo no tiene pista de sonido, devuelve un mensaje claro. Hasta 2 horas de audio y 500 MB de vídeo. Gratis, sin IA. Devuelve audioUrl, durationSeconds, codec, sourceCodec y reencoded. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo.",
    inputVideoUrl: {
      label: "Vídeo",
      description:
        "Enlace a tu vídeo: un clip que creaste o subiste en tus chats o en el estudio.",
      placeholder: "/api/es-ES/vibe/agent/chat/threads/files/...mp4",
    },
    format: {
      label: "Formato de audio",
      description:
        "Conserva la pista original o escribe siempre MP3 o M4A (AAC).",
      options: {
        auto: "Original (AAC o MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    backButton: {
      label: "Atrás",
    },
    submitButton: {
      label: "Extraer audio",
      loadingText: "Extrayendo...",
    },
    response: {
      audioUrl: "Archivo de audio",
      durationSeconds: "Duración en segundos",
      codec: "Códec",
      sourceCodec: "Códec de origen",
      reencoded: "Recodificado",
    },
    errors: {
      validation_failed: {
        title: "Revisa el enlace del vídeo",
        description: "Indica el enlace de un vídeo que creaste o subiste aquí.",
      },
      network_error: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para extraer audio.",
      },
      forbidden: {
        title: "No permitido",
        description: "No tienes permiso para usar esta herramienta.",
      },
      not_found: {
        title: "Vídeo no encontrado",
        description: "El vídeo no existe o no es tuyo.",
      },
      server_error: {
        title: "Error del servidor",
        description: "Algo falló al extraer el audio.",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "No se pudo extraer el audio.",
      },
      unsaved_changes: {
        title: "Cambios sin guardar",
        description: "Guarda primero tus cambios.",
      },
      conflict: {
        title: "Conflicto",
        description: "Otra solicitud cambió esto al mismo tiempo.",
      },
      videoUnavailable:
        "No se pudo abrir el vídeo. Usa la videoUrl exacta de un clip que creaste o subiste aquí.",
      notVideo:
        "Este archivo no es un vídeo que esta herramienta pueda leer. Usa un MP4 u otro clip de vídeo.",
      noAudioTrack:
        "Este vídeo no tiene pista de sonido, así que no hay audio que extraer.",
      tooLong:
        "La pista de sonido dura {{minutes}} minutos. El límite es {{limit}} minutos.",
      tooLarge: "El vídeo pesa más de {{limit}} MB.",
      ffmpegMissing:
        "La extracción de audio aún no está configurada en este servidor (falta ffmpeg).",
      extractFailed: "No se pudo extraer el audio. Inténtalo de nuevo.",
      storeFailed:
        "No se pudo guardar el archivo de audio. Inténtalo de nuevo.",
    },
    success: {
      title: "Audio extraído",
      description: "Tu archivo de audio está listo.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    free: "Gratis",
    download: "Descargar",
    extracting: "Extrayendo la pista de sonido...",
    copied: "Pista original, sin pérdida de calidad",
    reencoded: "Recodificado desde {{codec}}",
  },
};
