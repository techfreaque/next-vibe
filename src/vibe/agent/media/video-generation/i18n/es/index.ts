import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    generation: "Generación",
    ai: "IA",
  },
  post: {
    capabilities: {
      textOnly: "Solo texto",
      startFrame: "Imagen inicial",
      startEndFrame: "Imagen inicial y final",
      startFrameRequired: "Requiere imagen inicial",
      guideImages: "Imágenes de referencia",
      sourceVideo: "Edita un vídeo",
      audio: "Pista de audio",
      maxSeconds: "Hasta {{seconds}} s",
      uncensored: "Sin censura",
      open: "Moderación ligera",
      mainstream: "Moderado",
      removeFrames: "Quitar imágenes",
      textOnlyWithImage:
        "{{model}} solo acepta texto. Quita la imagen o elige un modelo que acepte una imagen inicial.",
      noEndFrameWithImage:
        "{{model}} no acepta imagen final. Quítala o elige un modelo con imagen inicial y final.",
    },
    title: "Generar vídeo",
    titleShort: "Generar vídeo",
    dynamicTitle: "Video: {{prompt}}",
    description:
      "Usa el id exacto que devuelve models (modelType=video). Omite model para usar tu opción predeterminada. Generar un vídeo de un mensaje de texto. Utilice la herramienta de modelos (modelType =video) para ver todos los modelos de vídeo con sus capacidades: supportedDurations (longitudes de clip válidas en segundos), supportedAspectRatios, supportedFrameImages (first_frame / last_frame = soporte de imagen a vídeo). Pase frameReferences para dirigir el vídeo: el papel 'primero' marca el marco de apertura y el rol 'último' marca el marco de cierre, tanto MUST sea URLs de imagen (sólo en modelos con soporte last_frame); el papel 'referencia' (o ningún papel) alimenta una imagen guía, audio o activo de vídeo. Pase negativePrompt en modelos que lo soportan. Devuelve videoUrl. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo.",
    form: {
      title: "Generación de video",
      description: "Ingrese un impulso para generar un vídeo",
    },
    prompt: {
      label: "Prompt",
      description: "Describir el vídeo que desea generar",
      placeholder:
        "Un tiro cinematográfico de un lago de montaña al atardecer...",
    },
    model: {
      label: "Modelo",
      description:
        "Modelo de vídeo id. Deja en blanco por defecto del usuario. Utilice la herramienta de modelos (modelType =video) para navegar por los modelos y sus capacidades.",
    },
    duration: {
      label: "Duración",
      description: "Longitud del clip de vídeo generado",
      short: "Corto (~5s)",
      medium: "Medio (~10s)",
      long: "Largo (~15s)",
    },
    aspectRatio: {
      label: "Aspect Ratio",
      description:
        'Proporción del vídeo. Déjalo en blanco para el predeterminado guardado en el Studio; "auto" no envía ninguna y decide el modelo.',
    },
    resolution: {
      label: "Resolución",
      description: "Resolución de vídeo de salida",
    },
    frameReferences: {
      label: "Referencias del marco",
      description:
        "Cada referencia tiene el formato { url, role }. Pasa URL directas de archivos multimedia, rutas de archivos adjuntos del chat o rutas subidas a Cortex, no enlaces a páginas web. Copia la URL o ruta completa tal cual: un nombre de archivo por sí solo no es un enlace. Usa una URL de imagen con 'first' para el fotograma inicial o con 'last' para el final. Consulta supportedFrameImages del modelo elegido en models (modelType=video). Usa 'reference' o deja el rol vacío para aportar una imagen, un audio o un vídeo de referencia. Para el audio y el vídeo, inputs debe incluir 'audio' o 'video', respectivamente.",
      placeholder: "https://example.com/first-frame.jpg",
    },
    negativePrompt: {
      label: "Prompt negativo",
      description:
        "Qué excluir del vídeo. Sólo enviado a modelos que aceptan negative_prompt o negativePrompt. ignorado de otra manera.",
      placeholder: "borroso, de baja calidad, distorsionado...",
    },

    download: "Descargar",
    generatingNote: "Generación de vídeo puede tardar 1-3 minutos",
    backButton: {
      label: "Atrás",
    },
    submitButton: {
      text: "Generar vídeo",
      label: "Generar vídeo",
      loadingText: "Generando...",
    },
    response: {
      videoUrl: "Generado en vídeo URL",
      creditCost: "Créditos utilizados",
      durationSeconds: "Duración en segundos",
      jobId: "Async job ID",
    },
    errors: {
      promptTooLong:
        "{{model}} acepta prompts de hasta {{limit}} caracteres. El tuyo tiene {{length}}. Acórtalo o elige un modelo con un límite mayor.",
      referenceNotImage:
        "El enlace de {{host}} abre una página web, no un archivo de imagen. Usa un enlace directo a la imagen (clic derecho, copiar dirección de la imagen) o sube la imagen.",
      referenceUnreachable:
        "El enlace de imagen de {{host}} no carga (HTTP {{status}}). Revisa el enlace o sube la imagen. No se te ha cobrado nada.",
      modelDiscontinued:
        "Su proveedor retiró {{model}} y ya no genera. Elige otro modelo de vídeo. No se te ha cobrado nada.",
      referenceStagingFailed:
        "El proveedor de vídeo no pudo recibir la imagen de entrada. Inténtalo de nuevo o elige otro modelo de vídeo. No se te ha cobrado nada.",
      referenceUnavailable:
        "La imagen de entrada no está disponible. Fue borrado, o pertenece a un chat que no puede abrir. Utilice una imagen de este chat o subirla de nuevo.",
      validation_failed: {
        title: "Error de validación",
        description: "Por favor, compruebe el aviso y la configuración",
      },
      network_error: {
        title: "Error de red",
        description: "Failed to connect to video generation service",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Por favor, ingrese para generar vídeos",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Usted no tiene permiso para usar esta característica",
      },
      not_found: {
        title: "No encontrado",
        description: "No se encontró el modelo solicitado",
      },
      server_error: {
        title: "Error del servidor",
        description:
          "Un error inesperado ocurrió durante la generación de video",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      unsaved_changes: {
        title: "Cambios sin guardar",
        description: "Por favor, guarde sus cambios antes de generar",
      },
      conflict: {
        title: "Conflicto",
        description: "Un conflicto ocurrió durante la generación de vídeo",
      },
      notAVideoModel:
        "El modelo seleccionado no admite la generación de vídeo. Por favor, seleccione un modelo de vídeo.",
      notConfigured:
        "{{label}} no está configurado. Añadir {{envKey}} a tu archivo.env. Obtener su llave en {{url}}",
      providerUnsupported: "{{label}} no está soportado todavía",
      pickedModelUnavailable:
        "{{model}} no puede crear vídeos ahora mismo: ningún proveedor lo ofrece. Modelos que sí pueden: {{models}}. Elige uno y vuelve a intentarlo.",
      modelUnavailable:
        "Este modelo no está disponible temporalmente. Escoge otro modelo.",
      insufficientCredits:
        "Créditos insuficientes. Saldo: {{balance}}, mínimo requerido: {{minimum}}.",
      balanceCheckFailed: "Fallado para comprobar su saldo de crédito",
      unsupportedDuration:
        "El modelo {{model}} no soporta la duración {{duration}}. Duración soportada: {{supported}}",
      unsupportedAspectRatio:
        "Modelo {{model}} no soporta relación de aspecto {{aspectRatio}}. Coeficientes compatibles: {{supported}}",
      unsupportedResolution:
        "El modelo {{model}} no admite la resolución {{resolution}}. Resoluciones apoyadas: {{supported}}",
      generationFailed: "La generación de vídeo falló: {{error}}",
      providerError: "Error del proveedor de vídeo: {{error}}",
      noVideoUrl: "No se devolvió ningún vídeo URL del proveedor",
      generationFailedUnknown:
        "La generación de vídeo falló y el proveedor no dio ninguna razón",
      providerErrorUnknown:
        "El proveedor de vídeo falló sin un mensaje de error",
      nonJsonResponse:
        "El proveedor de vídeo devolvió una respuesta no JSON (HTTP {{status}}): {{body}}",
      providerHttpError:
        "proveedor de vídeo devuelto HTTP {{status}} : {{body}}",
      jobFailedStatus: "Trabajo de vídeo terminado con el estado: {{status}}",
      requestAborted: "La generación de vídeo fue abortada",
      requestTimedOut: "Tiempo de espera para la generación de vídeo",
      providerPolicyRefused:
        "El proveedor de video rechazó la solicitud por sus normas de contenido. No se cobraron créditos.",
      providerPolicyRefusedTool:
        "El proveedor de video rechazó la solicitud por sus normas de contenido. No se cobraron créditos. Explica el motivo del rechazo. Antes de volver a intentarlo, espera a que la persona indique qué cambiar.",
      contentRejected:
        "El filtro de contenido del proveedor de vídeo rechazó este prompt: {{error}}. Este modelo volverá a rechazar el mismo prompt, así que no lo envíes sin cambios. Modelos con menos filtros: {{models}}. Ofrece uno al usuario o reformula el prompt. No se te cobró nada.",
      contentRejectedNoAlternative:
        "El filtro de contenido del proveedor de vídeo rechazó este prompt: {{error}}. Este modelo volverá a rechazar el mismo prompt, así que no lo envíes sin cambios. Reformula el prompt. No se te cobró nada.",
      providerAccountUnavailable:
        "Este modelo no está disponible ahora mismo por un problema de nuestra parte. Elige otro modelo o inténtalo más tarde. No se te ha cobrado ningún crédito.",
      providerOutage:
        "El proveedor de vídeo está descargado o sobrecargado ahora mismo: {{error}}. Esto es una salida, no una negativa. Inténtalo de nuevo en un minuto o elige otro modelo. No te acusaron.",
      consentRequired:
        "El proveedor de vídeo quiere una confirmación de consentimiento para las caras reales en la entrada: {{error}}. Use una imagen sin la cara de una persona real, o elija otro modelo de vídeo. No te acusaron.",
      storageFailed:
        "El vídeo se generó pero no se pudo guardar. No te acusaron. Inténtalo de nuevo.",
      creditsFailed:
        "Fallado para deducir créditos para la generación de vídeo",
      referenceImagesUnsupported:
        "{{model}} solo admite una imagen, que usa como primer fotograma. Envía una sola imagen o elige un modelo de vídeo que acepte varias. No se te ha cobrado nada.",
      audioReferenceUnsupported:
        "{{model}} no admite audio como referencia. Consulta inputs en models (modelType=video) y elige un modelo que admita 'audio' o quita el audio. No se te ha cobrado nada.",
      videoReferenceUnsupported:
        "{{model}} no admite vídeo como referencia. Consulta inputs en models (modelType=video) y elige un modelo que admita 'video' o quita el vídeo de referencia. No se te ha cobrado nada.",
      imageRequiredForModel:
        "{{model}} anima una imagen. Añade una imagen inicial y vuelve a generar.",
      inputMediaRequired:
        "Este modelo requiere una imagen de entrada URL. Pruebe un enlace de imagen para animarlo.",
      imageInputUnsupported:
        "El modelo de vídeo {{model}} rechazó la imagen. Elige un modelo que acepte una imagen inicial (el parámetro model de generate_video indica qué acepta cada modelo) o quita la imagen.",
      modelTextOnly:
        "{{model}} solo acepta texto, sin imagen inicial. Modelos que aceptan una imagen inicial: {{models}}. Quita la imagen o elige uno de ellos. No se te ha cobrado nada.",
      modelNoEndFrame:
        "{{model}} acepta una imagen inicial, pero no una final. Modelos con imagen inicial y final: {{models}}. Quita la imagen final o elige uno de ellos. No se te ha cobrado nada.",
    },
    success: {
      title: "Video Generado",
      description: "Su vídeo se ha generado con éxito",
    },
  },
};
