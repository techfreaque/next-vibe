import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    vision: "Visión",
    ai: "IA",
  },
  post: {
    title: "Describe Video",
    titleShort: "Describe Video",
    dynamicTitle: "Describe: {{filename}}",
    description:
      "Descubre con palabras qué pasa en un vídeo. Lo mira el modelo de visión de tus ajustes.",
    aiDescription:
      "Describe un vídeo con el modelo de visión que elegiste en los ajustes. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo. Solo admite fileUrl y context: no existe el campo model y una llamada no puede elegir otro modelo.",
    fileUrl: {
      label: "Video URL",
      description:
        "El archivo de vídeo: una videoUrl o la ruta de un adjunto de este chat, o un enlace directo a un archivo MP4 o WebM. Una página que muestra un vídeo (TikTok, YouTube, una publicación) no es un archivo.",
    },
    context: {
      label: "Contexto",
      description: "Contexto opcional para guiar la descripción",
      placeholder: "Describir este video enfocado en...",
    },
    submitButton: {
      label: "Describe Video",
      loadingText: "Describiendo...",
    },
    response: {
      text: "Descripción",
      model: "Modelo utilizado",
      creditCost: "Créditos utilizados",
    },
    errors: {
      validation_failed: {
        title: "Error de validación",
        description: "Por favor, proporcione un vídeo válido URL",
      },
      network_error: {
        title: "Error de red",
        description: "No conectado al servicio de visión",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Por favor, inicie sesión para usar esta característica",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Usted no tiene permiso para usar esta característica",
      },
      not_found: {
        title: "No encontrado",
        description: "El video no fue encontrado",
      },
      server_error: {
        title: "Error del servidor",
        description:
          "Un error inesperado ocurrió durante la descripción de vídeo",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      unsaved_changes: {
        title: "Cambios sin guardar",
        description: "Por favor, guarde sus cambios antes de describir",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
      noVisionModel: "No se configura ningún modelo de visión de vídeo",
      inlineVideoSizeLimit:
        "El video es demasiado grande para enviarlo al modelo de visión.",
      descriptionFailed: "No se pudo describir el vídeo: {{error}}",
      contentRefused:
        "{{model}} se negó a describir este vídeo. Estos modelos pueden describirlo: {{models}}. Pide al usuario que elija uno como modelo de vídeo y vuelve a intentarlo.",
      pickedModelUnavailable:
        "Tu modelo de vídeo {{model}} no puede usarse aquí ahora mismo. Estos modelos describen vídeos: {{models}}. Elige uno y vuelve a intentarlo.",
      insufficientCredits:
        "Créditos insuficientes. Saldo: {{balance}}, mínimo requerido: {{minimum}}.",
      balanceCheckFailed: "No se pudo comprobar tu saldo de créditos",
      unplayableVideo:
        "Este archivo no tiene imagen de vídeo reproducible (solo audio o un vídeo sin fotogramas), así que no se puede describir. Envía un MP4 o WebM con imágenes reales.",
      stillImageNotVideo:
        "Este archivo es una imagen fija, no un vídeo. Para imágenes usa describe_image.",
      webPageNotVideo:
        "Este enlace devolvió una página web, no un archivo de vídeo. Pasa una URL directa de MP4 o WebM, o pide al usuario que suba el vídeo.",
      creditsFailed: "No se pudieron descontar los créditos",
    },
    success: {
      title: "Video Descrito",
      description: "El vídeo ha sido descrito con éxito",
    },
  },
};
