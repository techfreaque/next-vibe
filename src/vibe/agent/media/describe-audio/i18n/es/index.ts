import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    analysis: "Análisis",
    ai: "IA",
  },
  post: {
    title: "Describir audio",
    titleShort: "Describir audio",
    dynamicTitle: "Escuchando: {{filename}}",
    description:
      "Descubre qué se dice o qué suena en una grabación y si se oye limpia.",
    aiDescription:
      "Escucha un archivo de audio con un modelo de IA que entiende sonido y devuelve una descripción escrita: qué se dice, voces, música, sonidos, además de un control de calidad (sonido apagado o sin brillo, saturación, ruido, artefactos, clics, palabras cortadas) con marcas de tiempo y un veredicto de una línea. Úsalo para revisar clips de texto a voz antes de unirlos con concat_audio. Pasa fileUrl: la audioUrl exacta de un archivo creado o subido aquí, o un enlace de audio HTTP(S) directo. Usa context para indicar en qué fijarse. Se cobra según el precio por token del modelo. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo. Solo admite fileUrl y context: no existe el campo model y una llamada no puede elegir otro modelo.",
    fileUrl: {
      label: "URL del audio",
      description:
        "El archivo de audio: una audioUrl o la ruta de un adjunto de este chat, o un enlace directo a un archivo de audio. Una página con reproductor (Spotify, SoundCloud, YouTube) no es un archivo.",
    },
    context: {
      label: "En qué fijarse",
      description:
        "Opcional: orienta la revisión, por ejemplo hacia un problema concreto",
      placeholder: "Comprueba si la voz suena apagada...",
    },
    submitButton: {
      label: "Describir audio",
      loadingText: "Escuchando...",
    },
    response: {
      text: "Descripción",
      model: "Modelo usado",
      creditCost: "Créditos usados",
    },
    errors: {
      authenticatedAudioLink:
        "Sube el audio aquí y usa el enlace del archivo subido, o proporciona un enlace directo al audio que no requiera iniciar sesión.",
      validation_failed: {
        title: "Revisa el enlace",
        description: "Indica un enlace de audio válido",
      },
      network_error: {
        title: "Error de red",
        description: "No se pudo conectar con el modelo de audio",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para usar esta herramienta",
      },
      forbidden: {
        title: "No permitido",
        description: "No tienes permiso para usar esta herramienta",
      },
      not_found: {
        title: "Audio no encontrado",
        description: "No se encontró el archivo de audio o no es tuyo",
      },
      server_error: {
        title: "Error del servidor",
        description: "Algo falló al escuchar el audio",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "No se pudo describir el audio",
      },
      unsaved_changes: {
        title: "Cambios sin guardar",
        description: "Guarda primero tus cambios",
      },
      conflict: {
        title: "Conflicto",
        description: "Otra solicitud cambió esto al mismo tiempo",
      },
      noVisionModel:
        "No hay ningún modelo de audio configurado para esta cuenta",
      audioPayloadTooLarge:
        "El archivo de audio es demasiado grande para {{model}}. Sube un archivo más pequeño o usa un fragmento más corto.",
      descriptionFailed: "No se pudo describir el audio: {{error}}",
      contentRefused:
        "{{model}} se negó a describir este audio. Estos modelos pueden describirlo: {{models}}. Pide al usuario que elija uno como modelo de audio y vuelve a intentarlo.",
      pickedModelUnavailable:
        "Tu modelo de audio {{model}} no puede usarse aquí ahora mismo. Estos modelos describen audio: {{models}}. Elige uno y vuelve a intentarlo.",
      insufficientCredits:
        "Créditos insuficientes. Saldo: {{balance}}, necesarios: {{minimum}}",
      balanceCheckFailed: "No se pudo comprobar tu saldo de créditos",
      creditsFailed: "No se pudieron cobrar los créditos",
    },
    success: {
      title: "Audio descrito",
      description: "Esto es lo que oyó el modelo",
    },
  },
};
