import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vídeo",
    trim: "Recortar",
    ai: "IA",
  },
  post: {
    title: "Recortar vídeo",
    titleShort: "Recortar vídeo",
    dynamicTitle: "Recortar {{start}} a {{end}}",
    description: "Recorta un vídeo a la parte que necesitas. Gratis.",
    aiDescription:
      "Recorta un clip de vídeo con precisión de milisegundos usando startMs y endMs. Copia el flujo sin recodificar solo cuando ambos cortes caen exactamente en fotogramas clave de un MP4 H.264 sin B-frames; de lo contrario recodifica con precisión de fotograma a CFR H.264 + AAC estéreo 48 kHz con faststart. Pasa inputVideoUrl de un vídeo tuyo. Máx. 30 minutos. Gratis, sin IA. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo.",
    inputVideoUrl: {
      label: "Vídeo",
      description:
        "Enlace de tu vídeo: un clip creado o subido en tus chats o en el estudio.",
      placeholder: "/api/es-ES/vibe/agent/chat/threads/files/...mp4",
    },
    startMs: {
      label: "Inicio (ms)",
      description:
        "Tiempo inicial en milisegundos (p. ej. 1250 para 1,25 s). Déjalo vacío para empezar en 0 ms.",
    },
    endMs: {
      label: "Fin (ms)",
      description:
        "Tiempo final en milisegundos (p. ej. 4500 para 4,5 s). Déjalo vacío para llegar hasta el final.",
    },
    reencode: {
      label: "Forzar recodificación",
      description:
        "Recodificar siempre con precisión de fotograma a H.264 + AAC incluso en fotogramas clave.",
    },
    backButton: {
      label: "Volver",
    },
    submitButton: {
      label: "Recortar vídeo",
      loadingText: "Recortando...",
    },
    response: {
      videoUrl: "Vídeo recortado",
      durationSeconds: "Duración en segundos",
      durationMs: "Duración en milisegundos",
      trimmedStartMs: "Inicio (ms)",
      trimmedEndMs: "Fin (ms)",
      width: "Ancho",
      height: "Alto",
      reencoded: "Recodificado",
    },
    errors: {
      validation_failed: {
        title: "Revisa el rango de recorte",
        description:
          "Indica un enlace de vídeo y valores válidos de startMs / endMs.",
      },
      network_error: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor.",
      },
      unauthorized: {
        title: "Inicio de sesión requerido",
        description: "Inicia sesión para recortar vídeos.",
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
        description: "Algo falló al recortar el vídeo.",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "No se pudo recortar el vídeo.",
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
        "No se pudo abrir el vídeo. Usa la videoUrl exacta de un clip creado o subido aquí.",
      notVideo: "Este archivo no es un vídeo legible. Usa un clip MP4.",
      boundsMissing:
        "Indica al menos startMs o endMs para definir el rango de recorte.",
      endBeforeStart: "endMs debe ser mayor que startMs.",
      startPastEnd:
        "El inicio {{start}} está en el final o después del final del vídeo ({{duration}}).",
      endPastEnd: "El fin {{end}} supera la duración del vídeo ({{duration}}).",
      tooLong:
        "El clip recortado duraría {{minutes}} minutos. El límite es de {{limit}} minutos.",
      tooLarge: "El vídeo supera los {{limit}} MB.",
      ffmpegMissing:
        "El recorte de vídeo aún no está configurado en este servidor (falta ffmpeg).",
      trimFailed: "No se pudo recortar el vídeo. Inténtalo de nuevo.",
      storeFailed: "No se pudo guardar el vídeo recortado. Inténtalo de nuevo.",
    },
    success: {
      title: "Vídeo recortado",
      description: "Tu clip recortado está listo.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Gratis",
    download: "Descargar",
    trimming: "Recortando tu vídeo...",
    copied: "Copia exacta sin recodificar",
    reencoded: "Recodificado por fotograma",
  },
};
