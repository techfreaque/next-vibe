import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    voices: "Voces",
    voiceClone: "Clonación de voz",
  },

  list: {
    title: "Mis voces",
    titleShort: "Mis voces",
    description:
      "Tus voces clonadas. Cada una lee cualquier texto con la voz de su clip de referencia. En texto a voz, usa el id de la voz como customVoiceId.",
    response: {
      consent: "Consentimiento",
      voices: "Voces",
      readAloudVoiceId: "Voz para leer las respuestas del chat",
      creditsPer1000Characters: "Créditos por cada 1000 caracteres",
    },
    success: {
      title: "Voces cargadas",
      description: "Tus voces guardadas",
    },
  },

  upload: {
    title: "Clonar voz",
    titleShort: "Clonar voz",
    description:
      "Guarda una voz a partir de un clip de audio de 5 a 90 segundos (subida o adjunto del chat/ruta de Cortex). Una persona debe confirmar el consentimiento una vez; una IA no puede hacerlo por ella.",
    fields: {
      name: {
        label: "Nombre de la voz",
        description: "Así aparecerá la voz en tus listas.",
        placeholder: "Mi voz de narrador",
      },
      fileUrl: {
        label: "Ruta o URL del archivo de audio",
        description:
          "URL de un adjunto del chat o ruta de Cortex (/uploads/..., /gens/..., /documents/...). De 5 a 90 segundos, MP3, WAV, M4A, OGG, WebM o FLAC, hasta 10 MB.",
        placeholder: "/uploads/audio/clip.mp3",
      },
      fileUpload: {
        title: "Clip de referencia",
        description: "MP3, WAV, M4A, OGG, WebM o FLAC, hasta 10 MB.",
      },
      files: {
        label: "Clip de audio",
        description:
          "Una sola persona hablando con claridad, sin música. Lo ideal son 10 a 30 segundos.",
      },
      sampleSeconds: {
        label: "Duración del clip (segundos)",
        description: "Se mide en tu navegador antes de subirlo.",
      },
      consent: {
        label: "Confirmo el consentimiento de la voz",
        description:
          "Obligatorio antes de tu primera subida: la voz es tuya o tienes el permiso explícito de quien habla.",
      },
    },
    response: {
      id: "Id de la voz",
      customVoiceId: "Id de la voz personalizada",
      name: "Nombre de la voz",
      sampleSeconds: "Duración del clip (segundos)",
      consentRequired: "Consentimiento requerido",
      consentUrl: "URL de Speech Studio",
      message: "Mensaje",
      pendingName: "Nombre de voz pendiente",
      pendingFileUrl: "Archivo de audio pendiente",
      pendingTranscript: "Transcripción pendiente",
    },
    success: {
      title: "Voz guardada",
      description:
        "Elígela en el estudio de voz o para leer las respuestas del chat.",
    },
  },

  update: {
    title: "Editar voz",
    titleShort: "Editar voz",
    description:
      "Cambia el nombre de una de tus voces o elígela para leer en voz alta las respuestas del chat.",
    fields: {
      id: {
        label: "Id de la voz",
        description: "La voz que quieres cambiar.",
      },
      name: {
        label: "Nombre de la voz",
        description: "Nuevo nombre de la voz.",
      },
      readAloud: {
        label: "Leer las respuestas del chat con esta voz",
        description: "Solo una voz puede leer tus respuestas del chat.",
      },
    },
    response: {
      message: "Resultado",
    },
    success: {
      title: "Voz actualizada",
      description: "Tu cambio está guardado.",
    },
    saved: "Voz actualizada.",
  },

  remove: {
    title: "Eliminar voz",
    titleShort: "Eliminar voz",
    description:
      "Borra la voz y su clip de referencia para siempre. El audio que ya creaste se conserva.",
    fields: {
      id: {
        label: "Id de la voz",
        description: "La voz que quieres eliminar.",
      },
    },
    response: {
      message: "Resultado",
    },
    success: {
      title: "Voz eliminada",
      description: "La voz y su clip ya no existen.",
    },
    deleted: "Voz eliminada.",
  },

  block: {
    title: "Bloquear voz",
    titleShort: "Bloquear voz",
    description:
      "Solo para administradores. Una voz bloqueada deja de hablar y su propietario ve el motivo.",
    fields: {
      id: {
        label: "Id de la voz",
        description: "La voz que quieres bloquear o desbloquear.",
      },
      blocked: {
        label: "Bloqueada",
        description: "Activado bloquea la voz; desactivado quita el bloqueo.",
      },
      reason: {
        label: "Motivo",
        description: "Lo verá el propietario de la voz.",
        placeholder: "Denunciada por suplantación de identidad",
      },
    },
    response: {
      message: "Resultado",
    },
    success: {
      title: "Bloqueo guardado",
      description: "El estado del bloqueo está actualizado.",
    },
    blockedDone: "Voz bloqueada.",
    unblockedDone: "Bloqueo retirado.",
  },

  consent: {
    title: "Antes de tu primera voz",
    text: "Esta voz es mía, o la persona a quien pertenece me dio permiso explícito para clonarla. No la usaré para suplantar, engañar ni acosar a nadie. unbottled.ai guarda esta confirmación con la hora, mi cuenta y mi dirección IP, y puede bloquear las voces que se usen de forma indebida.",
    accept: "Lo confirmo",
    confirmAndClone: "Confirmar y clonar voz",
    cloneNow: "Clonar voz",
    readyTitle: "Listo para clonar la voz",
    aiMessage:
      "El consentimiento para clonar voces se requiere una vez y debe confirmarlo el usuario. Ahora se muestra una tarjeta de consentimiento en el chat para que pueda confirmar con un clic y completar la clonación al instante. No intentes aceptar el consentimiento por el usuario ni le pidas descargar y volver a subir el archivo. También puede gestionar sus voces en {{url}}.",
  },

  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o alguno no es válido.",
    },
    unauthorized: {
      title: "Inicia sesión para usar tus voces",
      description: "Para clonar voces necesitas una cuenta.",
    },
    forbidden: {
      title: "No permitido",
      description: "No puedes cambiar esta voz.",
    },
    notFound: {
      title: "Voz no encontrada",
      description: "Se eliminó o pertenece a otra persona.",
    },
    server: {
      title: "Algo falló de nuestro lado",
      description: "Vuelve a intentarlo en un momento.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Vuelve a intentarlo en un momento.",
    },
    network: {
      title: "Sin conexión",
      description: "Revisa tu conexión y vuelve a intentarlo.",
    },
    conflict: {
      title: "Ya existe",
      description: "Este cambio choca con tus voces guardadas.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Primero guarda o descarta tus cambios.",
    },
    consentRequired:
      "Primero confirma el consentimiento: la voz es tuya o tienes el permiso de quien habla.",
    consentRequiredWithLink:
      "Confirma el consentimiento de clonación de voz una vez en {{url}} antes de clonar una voz desde CLI o MCP.",
    fileMissing: "Elige un clip de audio.",
    fileNotFound:
      "No se encontró el archivo de audio o no tienes acceso. Usa un archivo de tu chat o una ruta propia de Cortex (/uploads/..., /gens/..., /documents/...). Los enlaces a otros sitios no sirven aquí.",
    fileTooLarge: "El clip pesa más de 10 MB.",
    fileTooSmall: "El clip es demasiado pequeño para contener una voz.",
    unsupportedType:
      "Este tipo de archivo no es compatible. Usa MP3, WAV, M4A, OGG, WebM o FLAC.",
    clipTooShort:
      "El clip dura {{length}} segundos. Para crear una voz hacen falta al menos {{seconds}} segundos hablados. Usa una grabación más larga de la misma persona.",
    tooShort: "El clip dura menos de {{seconds}} segundos.",
    tooLong: "El clip dura más de {{seconds}} segundos.",
    limitReached: "Ya tienes {{max}} voces, el máximo. Elimina una primero.",
    uploadFailed: "No se pudo guardar el clip. Vuelve a intentarlo.",
    blocked: "Esta voz está bloqueada: {{reason}}",
    blockedNoReason: "Esta voz se bloqueó por uso indebido.",
    sampleMissing: "Falta el clip de referencia de esta voz. Vuelve a subirlo.",
  },

  recording: {
    start: "Grabar",
    again: "Volver a grabar",
    active: "Grabando",
    elapsed: "{{seconds}} / {{max}} s",
    stop: "Detener",
    discard: "Descartar",
    preparing: "Preparando la grabación…",
    failed: "No se pudo preparar la grabación. Inténtalo de nuevo.",
  },
  widget: {
    transcript: "Transcripción",
    loading: "Cargando tus voces",
    loadFailed: "No se pudieron cargar tus voces.",
    retry: "Reintentar",
    back: "Volver",
    signIn: "Inicia sesión para clonar una voz",
    signInHint:
      "Clonar voces requiere una cuenta, así cada voz tiene un propietario confirmado.",
    emptyTitle: "Aún no tienes voces",
    emptyHint:
      "Sube de 10 a 30 segundos de una persona hablando. Después esa voz puede leer cualquier texto.",
    addVoice: "Añadir una voz",
    cloneThisVoice: "Clonar esta voz",
    measuring: "Midiendo el clip",
    duration: "{{seconds}} s",
    durationUnknown: "No se pudo leer la duración. Usa MP3 o WAV.",
    save: "Guardar voz",
    saving: "Guardando",
    cancel: "Cancelar",
    price: "{{credits}} créditos por cada 1000 caracteres",
    seconds: "Clip de {{seconds}} s",
    created: "Añadida el {{date}}",
    blockedBadge: "Bloqueada",
    readAloudBadge: "Lee las respuestas del chat",
    useForReadAloud: "Leer respuestas del chat",
    stopReadAloud: "Dejar de leer respuestas",
    delete: "Eliminar",
    deleteTitle: "¿Eliminar {{name}}?",
    deleteDescription:
      "La voz y su clip de referencia se borran para siempre. El audio que ya creaste se conserva.",
    deleteConfirm: "Eliminar voz",
    voiceId: "Id de la voz: {{id}}",
    count: "{{count}} de {{max}} voces",
    consentAccepted: "Consentimiento confirmado el {{date}}",
  },

  picker: {
    label: "Tus voces",
    none: "Sin voz clonada",
    manage: "Gestionar mis voces",
    hide: "Ocultar mis voces",
    hint: "Clona una voz con un clip corto y luego elígela aquí.",
  },
};
