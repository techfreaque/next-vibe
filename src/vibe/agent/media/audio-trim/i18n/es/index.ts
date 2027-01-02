import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    trim: "Recortar",
    ai: "IA",
  },
  post: {
    title: "Recortar audio",
    titleShort: "Recortar audio",
    dynamicTitle: "Recortar de {{start}} a {{end}}",
    description:
      "Recorta una grabación a la parte que necesitas o conviértela a MP3. Gratis.",
    aiDescription:
      "Recorta un archivo de audio a un tramo con startMs y endMs (milisegundos desde el inicio; 90 s = 90000). Los archivos AAC (.m4a) y MP3 se cortan copiando el flujo, sin pérdida de calidad y con precisión de un fotograma de audio (unos 25 ms); otros códecs, reencode=true o un cambio de formato recodifican con precisión de muestra a AAC .m4a o MP3 a 192 kbps. Pon format en mp3 si el resultado va a concat_audio (solo une MP3). Pasa inputAudioUrl: la audioUrl exacta de un archivo creado o subido aquí (o un enlace https público; los archivos de otras personas se rechazan). También sirve un vídeo: se recorta su pista de sonido. Para recortar, indica startMs (0 por defecto), endMs (el final del archivo por defecto) o ambos. Para convertir toda la pista, elige mp3 o m4a en format y deja los dos tiempos en blanco. Máximo 2 horas. Gratis, sin IA. Devuelve audioUrl, durationSeconds, durationMs, trimmedStartMs, trimmedEndMs, codec y reencoded. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo.",
    inputAudioUrl: {
      label: "Audio",
      description:
        "Enlace a tu archivo de audio: voz, música o una pista de sonido de tus chats o del estudio.",
      placeholder: "/api/es-ES/vibe/agent/chat/threads/files/...mp3",
    },
    startMs: {
      label: "Inicio (ms)",
      description:
        "Inicio en milisegundos (p. ej. 12500 para 12,5 s). Déjalo vacío para empezar en 0.",
    },
    endMs: {
      label: "Fin (ms)",
      description:
        "Fin en milisegundos (p. ej. 95000 para 1:35). Déjalo vacío para llegar hasta el final.",
    },
    format: {
      label: "Formato de audio",
      description:
        "Conserva el códec original o escribe siempre MP3 o M4A (AAC).",
      options: {
        auto: "Original (AAC o MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    reencode: {
      label: "Corte exacto a la muestra",
      description:
        "Recodifica para que el corte caiga en el milisegundo exacto y no en el fotograma de audio más cercano.",
    },
    backButton: {
      label: "Atrás",
    },
    submitButton: {
      label: "Recortar audio",
      loadingText: "Recortando...",
    },
    response: {
      audioUrl: "Audio recortado",
      durationSeconds: "Duración en segundos",
      durationMs: "Duración en milisegundos",
      trimmedStartMs: "Inicio (ms)",
      trimmedEndMs: "Fin (ms)",
      codec: "Códec",
      reencoded: "Recodificado",
    },
    errors: {
      validation_failed: {
        title: "Revisa el tramo",
        description:
          "Indica un enlace de audio y valores válidos de startMs / endMs.",
      },
      network_error: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para recortar audio.",
      },
      forbidden: {
        title: "No permitido",
        description: "No tienes permiso para usar esta herramienta.",
      },
      not_found: {
        title: "Audio no encontrado",
        description: "El archivo de audio no existe o no es tuyo.",
      },
      server_error: {
        title: "Error del servidor",
        description: "Algo falló al recortar el audio.",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "No se pudo recortar el audio.",
      },
      unsaved_changes: {
        title: "Cambios sin guardar",
        description: "Guarda primero tus cambios.",
      },
      conflict: {
        title: "Conflicto",
        description: "Otra solicitud cambió esto al mismo tiempo.",
      },
      audioUnavailable:
        "No se pudo abrir el archivo de audio. Usa la audioUrl exacta de un archivo que creaste o subiste aquí.",
      notAudio:
        "Este archivo no tiene sonido que la herramienta pueda leer. Usa MP3, M4A, WAV o un vídeo con sonido.",
      boundsMissing:
        "Indica startMs o endMs para recortar un tramo. Para convertir toda la pista, elige mp3 o m4a en format.",
      endBeforeStart: "endMs debe ser mayor que startMs.",
      startPastEnd:
        "El inicio {{start}} está en el final del audio o después ({{duration}}).",
      endPastEnd:
        "El fin {{end}} está después del final del audio ({{duration}}).",
      tooLong:
        "El audio recortado duraría {{minutes}} minutos. El límite es {{limit}} minutos.",
      tooLarge: "El archivo pesa más de {{limit}} MB.",
      ffmpegMissing:
        "El recorte de audio aún no está configurado en este servidor (falta ffmpeg).",
      trimFailed: "No se pudo recortar el audio. Inténtalo de nuevo.",
      storeFailed: "No se pudo guardar el audio recortado. Inténtalo de nuevo.",
    },
    success: {
      title: "Audio recortado",
      description: "Tu audio recortado está listo.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Gratis",
    download: "Descargar",
    trimming: "Recortando tu audio...",
    copied: "Copia del flujo, sin pérdida",
    reencoded: "Recodificado con precisión de muestra",
  },
};
