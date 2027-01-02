import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vídeo",
    frame: "Fotograma",
    image: "Imagen",
  },
  post: {
    title: "Guardar un fotograma del vídeo",
    titleShort: "Fotograma",
    dynamicTitleAt: "Fotograma en {{timestamp}}",
    dynamicTitleFirst: "Primer fotograma",
    description:
      "Guarda un fotograma de un vídeo como imagen, por ejemplo para empezar con él el siguiente clip. Gratis.",
    aiDescription:
      "Guarda un fotograma de un vídeo como imagen: el último (por defecto), el primero o el de un momento concreto. El último fotograma sirve de fotograma inicial para el siguiente clip de generate_video, así encadenas clips en una escena más larga. Pasa videoUrl: la videoUrl exacta de un clip creado aquí o subido por este usuario (o un enlace https público; se rechazan archivos ajenos). Opcional: position (last, first, timestamp), timestamp (segundos o m:ss, p. ej. 14.9 o 0:14.9) y format (webp por defecto, jpeg, png sin pérdida). Gratis, sin IA. Devuelve imageUrl (se usa como frameReferences [{url, role: first}] en generate_video), timestampSeconds, videoDurationSeconds, width y height. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo.",
    videoUrl: {
      label: "Vídeo",
      description:
        "Enlace a tu vídeo: un clip creado o subido en tus chats o en el estudio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    position: {
      label: "Fotograma",
      description:
        "El último fotograma arranca el siguiente clip. El primero muestra el inicio. Momento toma el fotograma del tiempo que indiques.",
      options: {
        last: "Último fotograma",
        first: "Primer fotograma",
        timestamp: "En un momento concreto",
      },
    },
    timestamp: {
      label: "Momento",
      description: "Segundos o minutos:segundos, p. ej. 14,9 o 0:14,9.",
      placeholder: "0:14.9",
    },
    format: {
      label: "Formato de imagen",
      description:
        "WebP pesa poco. PNG conserva cada píxel. JPEG se abre en cualquier programa.",
      options: {
        webp: "WebP (más ligero)",
        png: "PNG (sin pérdida)",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Atrás",
    },
    submitButton: {
      label: "Guardar fotograma",
      loadingText: "Guardando...",
    },
    response: {
      imageUrl: "Fotograma",
      timestampSeconds: "Tomado en (segundos)",
      videoDurationSeconds: "Duración del vídeo (segundos)",
      width: "Ancho",
      height: "Alto",
    },
    errors: {
      validation_failed: {
        title: "Revisa los datos",
        description: "Indica un enlace de vídeo y un momento válido.",
      },
      network_error: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para guardar fotogramas.",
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
        description: "Algo falló al guardar el fotograma.",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "No se pudo guardar el fotograma.",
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
        "No se pudo abrir el vídeo. Usa la videoUrl exacta de un clip creado o subido aquí.",
      notVideo:
        "Este archivo no es un vídeo que esta herramienta pueda leer. Usa un clip MP4.",
      badTimestamp:
        "{{timestamp}} no es un momento válido. Usa segundos o minutos:segundos, p. ej. 14,9 o 0:14,9.",
      timestampMissing:
        "Indica un momento, p. ej. 0:14,9, o elige el primer o el último fotograma.",
      pastEnd:
        "{{timestamp}} queda después del final del vídeo. El vídeo dura {{duration}}.",
      tooLarge: "El vídeo supera los {{limit}} MB.",
      ffmpegMissing:
        "La exportación de fotogramas aún no está configurada en este servidor (falta ffmpeg).",
      extractFailed:
        "No se pudo leer el fotograma de este vídeo. Inténtalo de nuevo.",
      storeFailed: "No se pudo guardar el fotograma. Inténtalo de nuevo.",
    },
    success: {
      title: "Fotograma guardado",
      description: "El fotograma está guardado como imagen.",
    },
  },
  widget: {
    saveFrame: "Guardar fotograma",
    saveFrameHint:
      "Guarda el último fotograma, el primero o el de un momento concreto como imagen",
    takenAt: "En {{timestamp}} de {{duration}}",
    size: "{{width}} x {{height}}",
    free: "Gratis",
    download: "Descargar",
    extracting: "Leyendo el fotograma...",
    useAsStart: "Empezar un clip nuevo con él",
  },
};
