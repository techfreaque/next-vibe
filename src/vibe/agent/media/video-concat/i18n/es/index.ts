import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vídeo",
    concat: "Unir",
    ai: "IA",
  },
  post: {
    title: "Unir clips de vídeo",
    titleShort: "Unir vídeos",
    dynamicTitle: "Unir {{count}} clips",
    description:
      "Une tus clips en un solo vídeo, con transiciones si quieres. Gratis.",
    aiDescription:
      "Une de 1 a 20 clips de vídeo en un solo archivo MP4, en el orden indicado, o recodifica un único clip para reducir su tamaño. Pasa videoUrls: los valores videoUrl exactos de clips creados aquí o subidos por este usuario (o un enlace https público; se rechazan archivos de otras personas). Los clips MP4 compatibles se unen sin pérdida de calidad; los clips distintos, las transiciones o las recodificaciones se codifican en H.264 CFR + AAC estéreo 48 kHz con faststart. Los parámetros opcionales transition (none por defecto, crossfade, fadeToBlack) y transitionDuration (0,1 a 5 segundos, 0,5 por defecto) añaden transiciones suaves de vídeo y audio entre clips y activan la recodificación. Los parámetros opcionales quality (compact para imagen fija o tamaño mínimo, balanced por defecto, high), crf (0-51) y fps (5-60) activan la recodificación. Máximo 30 minutos en total. Gratis. Devuelve videoUrl, durationSeconds, clipCount y reencoded. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo.",
    videoUrls: {
      label: "Clips en orden de reproducción",
      description:
        "Un enlace de vídeo por línea, el primer clip arriba. Tus clips de los chats o del estudio, o enlaces https públicos.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    reencode: {
      label: "Recodificar el vídeo",
      description:
        "Regenera las marcas de tiempo y crea un MP4 en H.264. Si envías un solo clip, siempre se recodifica.",
    },
    quality: {
      label: "Perfil de calidad",
      description:
        "Opcional. compact reduce al máximo el tamaño para vídeos de imagen fija o narración (10 fps, ajuste para imagen fija, audio 128k). balanced (predeterminado) sirve para clips generales (audio 128k). high conserva el máximo detalle (audio 192k). Al elegir un perfil, se recodifica el vídeo.",
      options: {
        compact: "Compacto (archivo mínimo, imagen fija)",
        balanced: "Equilibrado (vídeo general, predeterminado)",
        high: "Alto (máximo detalle, audio 192k)",
      },
    },
    crf: {
      label: "Calidad de vídeo (CRF)",
      description:
        "Valor opcional de 0 (sin pérdida) a 51 (tamaño mínimo). Toma el valor del perfil por defecto (30 en compact, 23 en balanced, 18 en high). Al fijar un valor, se recodifica el vídeo.",
    },
    fps: {
      label: "Fotogramas por segundo (FPS)",
      description:
        "Velocidad de fotogramas constante opcional entre 5 y 60. Usa por defecto la del primer clip (o 10 fps en compact). Al fijar un valor, se recodifica el vídeo.",
    },
    transition: {
      label: "Transición entre clips",
      description:
        "Opcional. none (predeterminado) corta directamente entre clips. crossfade funde un clip con el siguiente. fadeToBlack hace un fundido a negro y vuelve a abrir. Cualquier transición recodifica el vídeo.",
      options: {
        none: "Ninguna (corte directo, predeterminado)",
        crossfade: "Fundido encadenado (Crossfade)",
        fadeToBlack: "Fundido a negro",
      },
    },
    transitionDuration: {
      label: "Duración de la transición (segundos)",
      description:
        "Duración opcional de cada transición de 0,1 a 5 segundos (0,5 por defecto). Se acorta automáticamente en clips muy breves para evitar solapamientos.",
    },
    backButton: {
      label: "Atrás",
    },
    submitButton: {
      label: "Unir clips",
      loadingText: "Uniendo...",
    },
    response: {
      videoUrl: "Archivo final",
      durationSeconds: "Duración en segundos",
      clipCount: "Clips unidos",
      reencoded: "Recodificado",
    },
    errors: {
      validation_failed: {
        title: "Revisa tus clips",
        description: "Indica entre 1 y 20 enlaces de clips.",
      },
      network_error: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para unir clips de vídeo.",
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
        "No se pudo abrir el clip {{position}}. Usa la videoUrl exacta de un clip que hayas creado o subido aquí.",
      notVideo:
        "El clip {{position}} no es un archivo de vídeo que esta herramienta pueda leer. Usa clips MP4.",
      stillImage:
        "El clip {{position}} es una imagen fija, no un vídeo. Convierte primero cada imagen en un clip con image_audio_to_video y luego une los clips.",
      tooLong:
        "El vídeo final duraría {{minutes}} minutos. El límite es de {{limit}} minutos.",
      tooLarge:
        "Los clips suman más de {{limit}} MB. Une menos clips a la vez.",
      ffmpegMissing:
        "La unión de vídeos aún no está configurada en este servidor (falta ffmpeg).",
      joinFailed:
        "No se pudieron unir los clips. Inténtalo de nuevo o une menos clips.",
      storeFailed: "No se pudo guardar el vídeo final. Inténtalo de nuevo.",
    },
    success: {
      title: "Vídeo unido",
      description: "Tus clips ya son un solo vídeo.",
    },
  },
  widget: {
    clips: "{{count}} clips",
    duration: "{{minutes}}:{{seconds}}",
    free: "Gratis",
    download: "Descargar",
    joining: "Uniendo tus clips...",
    copied: "Unido sin recodificar",
    reencoded: "Recodificado a H.264 + AAC",
  },
};
