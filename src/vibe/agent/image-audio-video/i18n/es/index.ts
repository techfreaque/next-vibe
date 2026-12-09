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
      "Convierte una imagen y un archivo de audio en un vídeo MP4: la imagen se queda en pantalla mientras suena el audio. Sin modelo de vídeo y sin coste: los archivos solo se combinan. Ideal para capítulos de audiolibros, pódcasts o canciones con portada. Pasa imageUrl y audioUrl: las URL exactas de una imagen y un archivo de audio creados aquí o subidos por este usuario (se rechazan archivos de otras personas y enlaces externos). El vídeo es H.264 + AAC y dura lo mismo que el audio (máximo 2 horas); las imágenes grandes se reducen a 1920 px. Gratis. Devuelve videoUrl, durationSeconds, width y height.",
    imageUrl: {
      label: "Imagen",
      description:
        "Enlace de la imagen que se verá. Solo tus imágenes: creadas o subidas en tus chats o en el estudio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Enlace de la pista de sonido. El vídeo dura exactamente lo mismo que este audio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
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
