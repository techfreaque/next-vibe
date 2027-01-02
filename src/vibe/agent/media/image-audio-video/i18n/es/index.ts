import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vídeo",
    audio: "Audio",
    ai: "IA",
  },
  post: {
    title: "Imagen + audio a vídeo",
    titleShort: "Imagen + audio",
    description:
      "Convierte una imagen y un audio en un vídeo, para una canción, un pódcast o un audiolibro. Gratis.",
    aiDescription:
      "Convierte una imagen y un archivo de audio en un vídeo MP4: la imagen se queda en pantalla mientras suena el audio. Sin modelo de vídeo y sin coste: los archivos solo se combinan. Ideal para capítulos de audiolibros, pódcasts o canciones con portada. Pasa imageUrl y audioUrl: las URL exactas de una imagen y un archivo de audio creados aquí o subidos por este usuario (o un enlace https público; se rechazan archivos de otras personas). Usa de forma predeterminada el perfil compacto para imagen fija (10 fps constantes, fotogramas clave cerrados cada 5 s, AAC estéreo 48 kHz a 128 kbps, faststart) para generar archivos ligeros que se reproducen sin cortes en el móvil. Los parámetros opcionales quality (compact, balanced, high), crf (0-51) y fps (5-60) permiten ajustar el equilibrio entre tamaño y nitidez. Máximo 2 horas; las imágenes grandes se reducen a 1920 px. Gratis. Devuelve videoUrl, durationSeconds, width y height. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo.",
    imageUrl: {
      label: "Imagen",
      description:
        "Enlace de la imagen que se verá. Solo tus imágenes: creadas o subidas en tus chats o en el estudio. También sirve un enlace https público.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Enlace de la pista de sonido. El vídeo dura exactamente lo mismo que este audio. También sirve un enlace https público.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    quality: {
      label: "Perfil de calidad",
      description:
        "Opcional. compact (predeterminado) genera archivos ligeros para imagen fija (10 fps, audio 128k). balanced usa 12 fps y audio 160k. high usa 25 fps y audio 192k.",
      options: {
        compact: "Compacto (archivo más pequeño, predeterminado)",
        balanced: "Equilibrado (imagen más nítida, audio 160k)",
        high: "Alto (25 fps, audio 192k)",
      },
    },
    crf: {
      label: "Calidad de vídeo (CRF)",
      description:
        "Valor opcional de 0 (sin pérdida) a 51 (tamaño mínimo). Toma el valor del perfil por defecto (30 en compact, 26 en balanced, 22 en high).",
    },
    fps: {
      label: "Fotogramas por segundo (FPS)",
      description:
        "Velocidad de fotogramas constante opcional entre 5 y 60. Toma el valor del perfil por defecto (10 en compact, 12 en balanced, 25 en high).",
    },
    backButton: {
      label: "Atrás",
    },
    submitButton: {
      label: "Crear vídeo",
      loadingText: "Creando vídeo...",
    },
    response: {
      videoUrl: "Vídeo",
      durationSeconds: "Duración en segundos",
      width: "Ancho",
      height: "Alto",
    },
    errors: {
      validation_failed: {
        title: "Revisa tus archivos",
        description: "Indica un enlace de imagen y un enlace de audio.",
      },
      network_error: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para crear un vídeo.",
      },
      forbidden: {
        title: "No permitido",
        description: "No tienes permiso para usar esta herramienta.",
      },
      not_found: {
        title: "Archivo no encontrado",
        description: "La imagen o el audio no existe o no es tuyo.",
      },
      server_error: {
        title: "Error del servidor",
        description: "Algo falló al crear el vídeo.",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "No se pudo crear el vídeo.",
      },
      unsaved_changes: {
        title: "Cambios sin guardar",
        description: "Guarda primero tus cambios.",
      },
      conflict: {
        title: "Conflicto",
        description: "Otra solicitud cambió esto al mismo tiempo.",
      },
      imageUnavailable:
        "No se pudo abrir la imagen. Usa la URL exacta de una imagen que hayas creado o subido aquí.",
      audioUnavailable:
        "No se pudo abrir el audio. Usa la URL exacta de un archivo de audio que hayas creado o subido aquí.",
      notImage:
        "El archivo de imagen no es una imagen fija. Usa PNG, JPEG o WebP.",
      notAudio:
        "El archivo de audio no tiene una pista de sonido que esta herramienta pueda leer.",
      imageTooLarge: "La imagen pesa más de {{limit}} MB.",
      audioTooLarge: "El audio pesa más de {{limit}} MB.",
      tooLong:
        "El audio dura {{minutes}} minutos. El límite es de {{limit}} minutos.",
      ffmpegMissing:
        "La creación de vídeos aún no está configurada en este servidor (falta ffmpeg).",
      muxFailed: "No se pudo crear el vídeo. Inténtalo de nuevo.",
      storeFailed: "No se pudo guardar el vídeo. Inténtalo de nuevo.",
    },
    success: {
      title: "Vídeo listo",
      description: "Tu imagen y tu audio ya son un vídeo.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Gratis",
    download: "Descargar",
    working: "Creando tu vídeo...",
  },
};
