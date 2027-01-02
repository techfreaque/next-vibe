import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  messageRestore: {
    title: "Restaurar mensaje público",
    description:
      "Restaura un mensaje de usuario eliminado con datos verificados y vuelve a vincular su respuesta.",
    authorId: "ID original del autor",
    authorName: "Nombre público original del autor",
    createdAt: "Fecha y hora originales (ISO 8601)",
    parentId: "ID del mensaje anterior (en blanco si es el primero)",
    childId: "Respuesta que se volverá a vincular",
    attachmentId: "ID de la imagen guardada (opcional)",
    auditReference: "Referencia de auditoría",
    conflict:
      "El hilo, la respuesta o la imagen ya no coincide con los datos de restauración.",
    failed: "No se pudo restaurar el mensaje.",
    success: "Mensaje restaurado",
  },
  attachmentModeration: {
    messageId: "ID del mensaje",
    removeImage: "Retirar imagen",
    imageRemoved: "Imagen retirada por moderación",
    attachmentRemoved: "Adjunto retirado por moderación",
    illegal: "Contenido ilegal",
    sexualMinors: "Contenido sexual con menores de edad",
    copyright: "Derechos de autor",
    privacy: "Privacidad",
    other: "Otro motivo",
    title: "Retirar adjuntos",
    description:
      "Elimina permanentemente los archivos adjuntos a un mensaje público. El mensaje y el hilo se conservan.",
    attachment: "Adjunto",
    all: "Todos los adjuntos",
    reason: "Motivo",
    note: "Nota (opcional, visible en el registro del mensaje)",
    submit: "Retirar",
    submitting: "Retirando…",
    success: "Adjuntos retirados",
    successDescription: "Se retiraron los adjuntos seleccionados.",
    notFound: "No se encontró el mensaje o el adjunto.",
    forbidden: "No tienes permiso para moderar este mensaje.",
    failed: "No se pudieron retirar los adjuntos.",
    canModerate: "Moderar mensajes públicos",
  },
  category: "Chat",
  config: {
    folders: {
      private: "Chats privados",
      shared: "Chats compartidos",
      public: "Charlas públicas",
      incognito: "Incognito Chats",
      background: "Temas de fondo",
      remote: "Chates remotos",
    },
  },
  tags: {
    messages: "Mensajes",
  },
  generationProgress: {
    thinking: "Pensando…",
    waitsForChoice: "En pausa. Esperando tu elección abajo.",
    notArrived:
      "Tu mensaje aún no ha llegado. La conexión no responde, seguimos intentándolo.",
    receiving: "Recibiendo la respuesta…",
    spentSoFar: "Gastado hasta ahora: {{cost}} créditos",
  },
  loadingOlderMessages: "Cargando mensajes antiguos...",
  loadingNewerMessages: "Cargando mensajes más recientes...",
  scrollUpForOlderMessages: "Desplazarse para mensajes antiguos",
  showOlderMessages: "Mostrar mensajes más antiguos",
  showNewerMessages: "Mostrar mensajes nuevos",
  transcribing: "Transcribiendo audio...",
  uploadingAttachments: "Carga de archivos...",
  attachmentNotStored:
    "Ya no está guardado en este dispositivo (almacenamiento del navegador lleno)",
  gapFill: {
    transcribingAudio: "Transcribiendo audio...",
    analyzingImage: "Analizando la imagen...",
    describingVideo: "Describiendo video...",
    processingMedia: "Procesando los medios...",
    variantUsing: "via {{model}}",
    variantCost: "{{cost}} créditos",
    transcription: "Transcripción",
    imageDescription: "Descripción de imagen",
    videoDescription: "Descripción del vídeo",
    showTranscription: "Mostrar transcripción",
    hideTranscription: "Ocultar la transcripción",
    showImageDescription: "Mostrar descripción de la imagen",
    hideImageDescription: "Ocultar descripción de la imagen",
    showVideoDescription: "Mostrar la descripción de vídeo",
    hideVideoDescription: "Ocultar descripción de vídeo",
  },
  errorCode: "Código de error",
  errorActions: {
    busyAfterOutput:
      "El modelo se saturó mientras respondía. Tu progreso quedó guardado. Selecciona Continuar para retomar la respuesta.",
    retry: "Reintentar",
    tryAnotherModel: "Prueba otro modelo",
    continue: "Continuar",
    /** Sent as the user message when Continue is pressed */
    continuePrompt: "Continúa",
    /** Sent instead when the turn ended right after tools: no replay */
    continueAfterToolsPrompt:
      "Terminaste tu último turno justo después de ejecutar herramientas. Sus resultados están guardados arriba. No las ejecutes de nuevo. Responde con esos resultados y sigue con el siguiente paso.",
  },
  answerNotStarted: {
    label: "La respuesta no empezó",
    hint: "Tu mensaje está guardado. Reinténtalo para iniciar la respuesta.",
  },
  streamInterrupted: {
    label: "Se detuvo la generación",
    hint: "Respuesta parcial salvada. Envía un nuevo mensaje para continuar.",
  },
  contentFiltered: {
    label: "Filtro de contenido del proveedor",
  },
  errorFeedback: {
    autoReported: "Error reportado automáticamente",
    helpFix: "Ayúdanos a arreglar esto.",
    autoContext: "[Informe de error generado por auto]",
    errorLabel: "Error",
    causeLabel: "Causa",
    userContextLabel: "Añadir más contexto aquí (opcional)",
    separator: "·",
  },
  compacting: {
    title: "Historia compactada",
    loading: "Historia compacta...",
    summarizing: "Resumiendo conversación...",
  },
  get: {
    title: "Lista de mensajes de pan",
    titleShort: "Mensajes",
    description:
      "Lee una página de mensajes del chat, empezando por los más recientes. content es el texto de la respuesta, reasoning el razonamiento previo del modelo.",
    pagination: {
      before: "Antes del mensaje con este ID",
      after: "Después del mensaje con este ID",
      limit: "Mensajes por página",
    },
    container: {
      title: "Mensajes",
      description: "Lista de mensajes de texto",
    },
    threadId: {
      label: "ID del hilo",
      description: "ID del hilo para recuperar mensajes de",
    },
    rootFolderId: {
      label: "Carpeta raíz",
      description:
        "Carpeta raíz del hilo. Los chats de incógnito nunca se guardan en el servidor, así que sus mensajes no se pueden listar.",
    },
    leafMessageId: {
      label: "Mensaje de la hoja ID",
      description: "Mensaje de hoja de rama actual ID",
    },
    response: {
      title: "Respuesta de mensajes",
      description: "Lista de mensajes en el hilo",
      messages: {
        message: {
          title: "Mensaje",
          id: {
            content: "Mensaje ID",
          },
          threadId: {
            content: "ID del hilo",
          },
          role: {
            content: "Función",
          },
          content: {
            content: "Contenido",
          },
          parentId: {
            content: "Mensaje de Padre ID",
          },
          authorId: {
            content: "Autor ID",
          },
          isAI: {
            content: "Es AI",
          },
          model: {
            content: "Modelo",
          },
          skill: {
            content: "Habilidad",
          },
          tokens: {
            content: "Tokens",
          },
          sequenceId: {
            content: "Secuencia ID",
          },

          toolCalls: {
            content: "Llamadas de herramienta",
          },
          createdAt: {
            content: "Creado en",
          },
          updatedAt: {
            content: "Actualizado en",
          },
        },
      },
    },
    errors: {
      storedUnreadable: {
        title:
          "Tu navegador no puede leer ahora los mensajes guardados de este chat. Prueba a reiniciarlo. Puedes seguir escribiendo aquí: los mensajes anteriores no se sobrescriben.",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Debes estar conectado para ver mensajes",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para ver estos mensajes",
        incognitoNotAllowed:
          "El historial de incógnito se guarda localmente. Abre el chat en el dispositivo y en la aplicación o el navegador donde lo iniciaste.",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró la conversación",
      },
      server: {
        title: "Error del servidor",
        description: "Se produjo un error de servidor interno",
        detail: "Error del servidor: {{error}}",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
    },
    success: {
      title: "Operación completada",
      description: "Mensajes recuperados con éxito",
    },
  },
  post: {
    title: "Crear mensaje",
    titleShort: "Crear mensaje",
    description: "Crear un nuevo mensaje en un hilo de chat",
    form: {
      title: "Nuevo mensaje",
      description: "Crear un mensaje en el hilo",
    },
    sections: {
      message: {
        title: "Detalles del mensaje",
        description: "Contenido y configuración del mensaje",
      },
    },
    threadId: {
      label: "ID del hilo",
      description: "ID del hilo para añadir mensaje a",
    },
    rootFolderId: {
      label: "Carpeta raíz",
      description:
        "Carpeta de raíz del hilo (utilizada para la routa del cliente)",
    },
    id: {
      label: "Mensaje ID",
      description: "Mensaje generado por el cliente ID",
    },
    content: {
      label: "Contenido",
      description: "Contenido del mensaje",
      placeholder: "Escribe el contenido del mensaje...",
    },
    role: {
      label: "Función",
      description: "Función del mensaje (usuario, asistente, sistema)",
    },
    parentId: {
      label: "Mensaje de Padre",
      description: "Mensaje de Padre ID para ramificación",
    },
    model: {
      label: "Modelo",
      description: "Modelo AI para la respuesta",
    },
    skill: {
      label: "Habilidad",
      description: "AI habilidad/persona para el mensaje",
    },
    metadata: {
      label: "Metadatos",
      description: "Metadatos de mensajes (apegos, fichas, etc.)",
    },
    response: {
      title: "Mensaje creado",
      description: "Nuevos detalles del mensaje creado",
      message: {
        title: "Mensaje",
        id: {
          content: "Mensaje ID",
        },
        threadId: {
          content: "ID del hilo",
        },
        role: {
          content: "Función",
        },
        content: {
          content: "Contenido",
        },
        parentId: {
          content: "Mensaje de Padre ID",
        },
        createdAt: {
          content: "Creado en",
        },
        updatedAt: {
          content: "Actualizado en",
        },
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Datos de mensajes inválidos proporcionados",
        parentNotFound: "Mensaje para padres no encontrado",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Debes estar conectado para crear mensajes",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para crear mensajes",
        incognitoNotAllowed:
          "Los hilos de incógnito no se pueden acceder en el servidor",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró la conversación",
      },
      server: {
        title: "Error del servidor",
        description: "Se produjo un error de servidor interno",
        detail: "Error del servidor: {{error}}",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
      createFailed: {
        title: "No se pudo crear el mensaje",
        description: "Se produjo un error al crear el mensaje",
      },
    },
    success: {
      title: "Operación completada",
      description: "Mensaje creado con éxito",
    },
  },
  enums: {
    role: {
      user: "Usuario",
      assistant: "Assistant",
    },
  },
  debugView: {
    systemPromptTitle: "Prompt del sistema",
    copied: "¡Copiado!",
    systemMessageHint: "Mensaje del sistema (hidden de los usuarios)",
    systemPromptLabel: "impulso del sistema · plomo · caché",
    upcomingContextLabel: "próximo contexto asistente · último mensaje",
  },
  widget: {
    common: {
      send: "Enviar",
      sending: "Enviando…",
      cancel: "Cancelar",
      close: "Cerrar",
      copyButton: {
        copied: "¡Copiado!",
        copyFailed: "Copia bloqueada",
        copyToClipboard: "Copiado para el portapapeles",
        copyAsMarkdown: "Copiar como Marcador",
        copyAsText: "Copiar como texto llano",
      },
      viewModeToggle: {
        linearView: "Vista lineal",
        threadedView: "Vista desenfrenada",
        flatView: "Vista plana",
        debugView: "Vista de Debug",
      },
      userMessageActions: {
        branch: "Subdivisión",
        retry: "Reintentar",
        deleteMessage: "Borrar el mensaje",
        cancelLoading: "Carga cancelada",
        stopAudio: "Para el audio",
        playAudio: "Reproduce audio (créditos {{cost}})",
      },
      assistantMessageActions: {
        answerAsAI: "Respuesta como AI",
        cancelLoading: "Carga cancelada",
        stopAudio: "Para el audio",
        playAudio: "Reproduce audio (créditos {{cost}})",
        actualCostUsed: "Costo real utilizado",
        credits: "Créditos",
        creditsAcrossTurns: "créditos de varios turnos",
        tokens: "Tokens",
        tokensUsed: "Tokens usados",
        inputTokens: "Input",
        outputTokens: "Producto",
        cachedTokens: "Caché",
        cachedPercent: "{{percent}} % caché",
        cachedPercentTitle:
          "{{percent}} % de las fichas de entrada se sirvieron de caché, reduciendo coste",
        cached: "caché",
        pipeline: "Pipeline",
        timeToFirstToken: "{{seconds}} s to first token",
        timeToFirstTokenTitle: "Hora de la primera señal",
        streamingTime: "{{seconds}} s streaming",
        streamingTimeTitle: "Duración total de la transmisión",
        cacheWriteTokens: "Cache escribo",
        cacheWrite: "{{tokens}} escrito a cache",
        cacheWriteTitle:
          "{{tokens}} tokens written to cache this request (billed at cache writing rate)",
        deleteMessage: "Borrar el mensaje",
        upvote: "Subtítulos",
        downvote: "Voto negativo",
      },
      generatedMediaActions: {
        copy: "Copiar",
        copied: "Copiado",
        download: "Descargar",
        showPrompt: "Mostrar el aviso",
        hidePrompt: "Ocultar el impulso",
      },
    },
    messages: {
      assistant: "Assistant",
      anonymous: "Anónimo",
      you: "Tú.",
      edited: "editado",
      branch: {
        previous: "rama anterior",
        next: "Siguiente rama",
      },
      authorWithId: "{{name}} ({{id}})",
    },
    linearView: {
      answerModal: {
        title: "Respuesta como AI",
        description: "Generar una respuesta AI a este mensaje",
        inputPlaceholder: "Añadir contexto para el AI...",
        confirmLabel: "Generar",
      },
      retryModal: {
        title: "Entrada con diferente modelo",
        description: "Regenerar esta respuesta con un modelo diferente",
        confirmLabel: "Retrocedimiento",
      },
    },
    threadedView: {
      replyModal: {
        title: "Responder",
        description: "Enviar un mensaje en respuesta a este post",
        inputPlaceholder: "Escribe tu respuesta...",
        confirmLabel: "Responder",
      },
      actions: {
        reply: "Responder",
        replyToMessage: "Respuesta a este mensaje",
        branch: "Subdivisión",
        branchMessage: "Editar la rama",
        retry: "Reintentar",
        retryWithDifferent: "Entrada con diferente modelo",
        answerAsAI: "Respuesta como AI",
        generateAIResponse: "Generar respuesta AI",
        cancelLoading: "Carga cancelada",
        stop: "Para.",
        stopAudio: "Para el audio",
        playAudio: "Reproduce audio (créditos {{cost}})",
        delete: "Eliminar",
        deleteMessage: "Borrar el mensaje",
        share: "Compartir",
        copyPermalink: "Copiar Permalink",
        upvote: "Subtítulos",
        downvote: "Voto negativo",
        play: "Jugar",
        cancel: "Cancelar",
        parent: "Ve con el padre.",
      },
      answerModal: {
        title: "Respuesta como AI",
        description: "Generar una respuesta AI a este mensaje",
        inputPlaceholder: "Añadir contexto para el AI...",
        confirmLabel: "Generar",
      },
      retryModal: {
        title: "Entrada con diferente modelo",
        description: "Regenerar esta respuesta con un modelo diferente",
        confirmLabel: "Retrocedimiento",
      },
      anonymous: "Anónimo",
      assistantFallback: "Assistant",
      userFallback: "Usuario",
      youLabel: "Tú.",
      authorWithId: "{{name}} ({{id}})",
      reply: "respuesta",
      replies: "respuestas",
      expandReplies: "Respuestas",
      collapseReplies: "Respuestas de colapso",
      continueThread: "Continuar el hilo ({{count}} {{replyText}})",
    },
    flatView: {
      replyModal: {
        title: "Responder",
        description: "Enviar un mensaje en respuesta a este post",
        inputPlaceholder: "Escribe tu respuesta...",
        confirmLabel: "Responder",
      },
      actions: {
        reply: "Responder",
        replyToMessage: "Respuesta a este mensaje",
        branch: "Subdivisión",
        branchMessage: "Editar la rama",
        retry: "Reintentar",
        retryWithDifferent: "Entrada con diferente modelo",
        answerAsAI: "Respuesta como AI",
        generateAIResponse: "Generar respuesta AI",
        delete: "Eliminar",
        deleteMessage: "Borrar el mensaje",
        copyReference: "Copia de la referencia",
        upvote: "Subtítulos",
        downvote: "Voto negativo",
      },
      answerModal: {
        title: "Respuesta como AI",
        description: "Generar una respuesta AI a este mensaje",
        inputPlaceholder: "Añadir contexto para el AI...",
        confirmLabel: "Generar",
      },
      retryModal: {
        title: "Entrada con diferente modelo",
        description: "Regenerar esta respuesta con un modelo diferente",
        confirmLabel: "Retrocedimiento",
      },
      anonymous: "Anónimo",
      assistantFallback: "Assistant",
      youLabel: "Tú.",
      replyingTo: "Responder a",
      replies: "Respuestas:",
      clickToCopyRef: "Clic para copiar referencia",
      postsById: "{{count}} publicaciones de este ID",
      idLabel: "ID: {{id}}",
    },
    debugView: {
      systemMessageHint: "Mensaje del sistema (hidden de los usuarios)",
    },
    userProfile: {
      recentPosts: "Puestos recientes",
      noPostsYet: "Todavía no hay puestos",
      postCount: "Puestos de {{count}}",
    },
    screenshot: {
      capture: "Captura de pantallas",
      capturing: "Capturing...",
    },
    shareDialog: {
      title: "Compartir hilo",
    },
    messageEditor: {
      filesMissingRetry:
        "No se pudo cargar un archivo de este mensaje. Si lo intentas ahora, irá sin él.",
      filesMissing:
        "No se pudo cargar un archivo de este mensaje. Vuelve a añadirlo o envía otra vez para continuar sin él.",
      titles: {
        branch: "Editar la rama",
        reply: "Responder",
        cancel: "Cancelar",
      },
      hint: {
        branch: "Editar crea una nueva rama",
        reply: "Escribe tu respuesta",
      },
    },
    input: {
      keyboardShortcuts: {
        press: "Prensa",
        enter: "Entra",
        shiftEnter: "Shift+Enter",
        forNewLine: "para nueva línea",
      },
    },
    voiceMode: {
      callMode: "Modo de llamada",
      callModeDescription: "AI responderá con voz",
      tapToRecord: "Pulse para grabar",
    },
    steps: {
      thinking: "Pensando",
      working: "Trabajando",
      runningTool: "Usando {{tool}}",
      thoughtProcess: "Razonamiento",
      thoughtFor: "Pensó durante {{duration}}",
      usedTools_one: "Usó {{count}} herramienta",
      usedTools_other: "Usó {{count}} herramientas",
      usedToolsIn_one: "Usó {{count}} herramienta en {{duration}}",
      usedToolsIn_other: "Usó {{count}} herramientas en {{duration}}",
      failed_one: "{{count}} falló",
      failed_other: "{{count}} fallaron",
      declined_one: "{{count}} rechazado",
      declined_other: "{{count}} rechazados",
      stopped_one: "{{count}} detenido",
      stopped_other: "{{count}} detenidos",
      // What a run of tool calls did, by kind and plural form.
      results: {
        filesChecked: {
          one: "{{count}} archivo revisado",
          few: "{{count}} archivos revisados",
          other: "{{count}} archivos revisados",
        },
        findings: {
          one: "{{count}} hallazgo",
          few: "{{count}} hallazgos",
          other: "{{count}} hallazgos",
        },
        filesChanged: {
          one: "{{count}} archivo modificado",
          few: "{{count}} archivos modificados",
          other: "{{count}} archivos modificados",
        },
        deleted: {
          one: "{{count}} elemento borrado",
          few: "{{count}} elementos borrados",
          other: "{{count}} elementos borrados",
        },
        moved: {
          one: "{{count}} elemento movido",
          few: "{{count}} elementos movidos",
          other: "{{count}} elementos movidos",
        },
        images: {
          one: "{{count}} imagen",
          few: "{{count}} imágenes",
          other: "{{count}} imágenes",
        },
        videos: {
          one: "{{count}} vídeo",
          few: "{{count}} vídeos",
          other: "{{count}} vídeos",
        },
        tracks: {
          one: "{{count}} pista de música",
          few: "{{count}} pistas de música",
          other: "{{count}} pistas de música",
        },
        filesRead: {
          one: "{{count}} archivo leído",
          few: "{{count}} archivos leídos",
          other: "{{count}} archivos leídos",
        },
        pagesRead: {
          one: "{{count}} página leída",
          few: "{{count}} páginas leídas",
          other: "{{count}} páginas leídas",
        },
        searches: {
          one: "{{count}} búsqueda",
          few: "{{count}} búsquedas",
          other: "{{count}} búsquedas",
        },
        codeRuns: {
          one: "{{count}} ejecución de código",
          few: "{{count}} ejecuciones de código",
          other: "{{count}} ejecuciones de código",
        },
      },
      done: "Listo",
      show: "Ver pasos",
      hide: "Ocultar pasos",
      durationSeconds: "{{seconds}} s",
      durationMinutes: "{{minutes}} min {{seconds}} s",
    },
    batchToolConfirmation: {
      title: "Confirma las llamadas de herramientas por lotes",
    },
    queue: {
      badge: "En cola",
      cancelTooltip: "Eliminar de la cola y restaurar a la entrada",
      nextStep: "El modelo lo leerá en su siguiente paso",
      afterReply: "Se envía después de esta respuesta",
      addedToReply: "Incluido en la respuesta",
    },
  },
  flatView: {
    timestamp: {
      sun: "Sol",
      mon: "Mon",
      tue: "Tue",
      wed: "Wed",
      thu: "Thu",
      fri: "Fri.",
      sat: "Sat",
      format:
        "{{month}}/{{day}}/{{year}}({{dayName}}){{hours}}:{{mins}}:{{secs}}",
    },
  },
};
