import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vídeo",
    audio: "Audio",
    ai: "IA",
  },
  post: {
    title: "Vídeo + Audio",
    titleShort: "Vídeo + Audio",
    description:
      "Añade música o una voz a un vídeo, o cambia su sonido. Gratis.",
    aiDescription:
      "Combina un clip de vídeo y una pista de audio en un solo MP4 (H.264 + AAC estéreo 48 kHz con faststart). Úsalo para añadir música o locución a vídeos sin sonido o para reemplazar o mezclar con el audio original. Pasa inputVideoUrl y audioUrl de tus archivos. Opciones: audioMode (replace/mix), audioVolume (0-4), videoAudioVolume (0-4), audioFit (trim/loop). Máx. 30 minutos. Gratis, sin IA. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo.",
    inputVideoUrl: {
      label: "Vídeo",
      description:
        "Enlace a tu clip de vídeo: un archivo creado o subido en tus chats o en el estudio.",
      placeholder: "/api/es-ES/vibe/agent/chat/threads/files/...mp4",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Enlace a tu pista de audio (música, voz o efecto de sonido).",
      placeholder: "/api/es-ES/vibe/agent/chat/threads/files/...mp3",
    },
    audioMode: {
      label: "Modo de audio",
      description:
        "Reemplazar elimina el sonido original del vídeo. Mezclar combina el nuevo audio con el sonido existente.",
      options: {
        replace: "Reemplazar audio del vídeo (predeterminado)",
        mix: "Mezclar con el audio del vídeo",
      },
    },
    audioFit: {
      label: "Ajustar audio al vídeo",
      description:
        "Recortar corta el audio largo (o rellena con silencio). Repetir reproduce en bucle un audio corto hasta el final del vídeo.",
      options: {
        trim: "Recortar / rellenar a la duración del vídeo (predeterminado)",
        loop: "Repetir audio en bucle para el vídeo",
      },
    },
    audioVolume: {
      label: "Volumen del audio añadido",
      description:
        "Multiplicador de volumen para la pista añadida (0 a 4, predeterminado 1.0, p. ej. 0.3 para música de fondo).",
    },
    videoAudioVolume: {
      label: "Volumen del audio original",
      description:
        "Multiplicador de volumen para el audio original al mezclar (0 a 4, predeterminado 1.0).",
    },
    backButton: {
      label: "Volver",
    },
    submitButton: {
      label: "Combinar vídeo y audio",
      loadingText: "Combinando...",
    },
    response: {
      videoUrl: "Vídeo combinado",
      durationSeconds: "Duración en segundos",
      width: "Ancho",
      height: "Alto",
      appliedAudioMode: "Modo de audio",
      mixedExistingAudio: "Mezclado con el audio original",
      reencodedVideo: "Vídeo recodificado",
    },
    errors: {
      validation_failed: {
        title: "Revisa tus archivos",
        description:
          "Indica un enlace de vídeo, un enlace de audio y opciones válidas.",
      },
      network_error: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor.",
      },
      unauthorized: {
        title: "Inicio de sesión requerido",
        description: "Inicia sesión para combinar vídeo y audio.",
      },
      forbidden: {
        title: "No permitido",
        description: "No tienes permiso para usar esta herramienta.",
      },
      not_found: {
        title: "Archivo no encontrado",
        description: "El vídeo o el audio no existe o no es tuyo.",
      },
      server_error: {
        title: "Error del servidor",
        description: "Algo falló al combinar vídeo y audio.",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "No se pudieron combinar el vídeo y el audio.",
      },
      unsaved_changes: {
        title: "Cambios sin guardar",
        description: "Guarda tus cambios primero.",
      },
      conflict: {
        title: "Conflicto",
        description: "Otra solicitud modificó esto al mismo tiempo.",
      },
      videoUnavailable:
        "No se pudo abrir el vídeo. Usa la URL exacta de un vídeo creado o subido aquí.",
      audioUnavailable:
        "No se pudo abrir el audio. Usa la URL exacta de un archivo de audio creado o subido aquí.",
      notVideo: "El archivo de vídeo no es un vídeo legible. Usa un clip MP4.",
      notAudio: "El archivo de audio no contiene una pista de sonido legible.",
      videoTooLarge: "El vídeo supera los {{limit}} MB.",
      audioTooLarge: "El audio supera los {{limit}} MB.",
      tooLong:
        "El vídeo dura {{minutes}} minutos. El límite es de {{limit}} minutos.",
      ffmpegMissing:
        "La mezcla de vídeo aún no está configurada en este servidor (falta ffmpeg).",
      muxFailed: "No se pudieron combinar vídeo y audio. Inténtalo de nuevo.",
      storeFailed: "No se pudo guardar el vídeo combinado. Inténtalo de nuevo.",
    },
    success: {
      title: "Vídeo listo",
      description: "Tu vídeo y audio ya están combinados.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Gratis",
    download: "Descargar",
    working: "Combinando vídeo y audio...",
    replaced: "Pista de audio añadida (AAC)",
    mixed: "Mezclado con el audio original (AAC)",
  },
};
