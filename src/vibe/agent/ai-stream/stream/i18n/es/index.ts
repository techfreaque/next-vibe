// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/es";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  "claude-code": "Claude Code",
  codex: "Codex",
  antigravity: "Antigravity",
  "open-code": "OpenCode",
  inferenceAccess: {
    idTitle: "Verifica tu identidad con el proveedor",
    capTitle: "Has alcanzado el límite de créditos del proveedor",
    idReason:
      "Se han usado tarjetas robadas para comprar créditos. El proveedor conectado necesita verificar tu identidad antes de procesar esta solicitud.",
    capReason:
      "El proveedor conectado limita temporalmente el gasto de créditos para prevenir el fraude con tarjetas robadas. Los créditos disponibles dentro del límite no cubren esta solicitud.",
    remaining: "Créditos disponibles dentro del límite: {{credits}}",
    unlocks: "El límite se levanta el {{date}}",
    text: "{{details}}\n{{action}}\n{{url}}",
  },
  guestTerms: {
    before: "Al enviar un mensaje, aceptas las",
    link: "condiciones de uso",
    after: ".",
  },
  category: "Agent",
  tags: {
    streaming: "Streaming",
    chat: "Chat",
    ai: "IA",
  },

  run: {
    task: {
      name: "AI Heartbeat",
      description:
        "Antecedentes Agente AI que controla la salud del sistema, trabaja a través de tareas y contacta al ser humano cuando sea necesario",
    },
    post: {
      title: "Corre AI Agente",
      titleShort: "Agente",
      dynamicTitle: "AI Run {{suffix}} : {{prompt}}",
      description:
        "Delegar una tarea a un agente especialista AI y devolver su respuesta. Para crear o editar habilidades AI/personas, siempre delegar a habilidad='skill-creator' - nunca lo intentes tú mismo. Pasar habilidad + impulso; el agente maneja todo lo demás. Créditos consumidos según modelo.",
      container: {
        title: "AI Agente Run",
        description: "Configure pre-calls and prompt for headless AI execution",
      },
      fields: {
        provider: {
          label: "Suscripción propia",
          description:
            "Usa una suscripción con la sesión iniciada en este ordenador en lugar de créditos. El nombre del modelo se refiere entonces a esa suscripción.",
        },
        cwd: {
          missing: "La carpeta {{cwd}} no existe.",
          label: "Carpeta del proyecto",
          description:
            "La carpeta donde trabaja un agente con tu propia suscripción. Vacío: una carpeta de trabajo propia. Un agente con nombre la conserva.",
        },
        sandbox: {
          label: "Qué puede hacer",
          description:
            "Qué puede hacer en este ordenador un agente con tu propia suscripción. Un agente con nombre lo conserva.",
          options: {
            readOnly: "Solo leer",
            workspaceWrite: "Cambiar archivos de la carpeta",
            fullAccess: "Todo en este ordenador",
          },
        },
        effort: {
          label: "Esfuerzo de razonamiento",
          description:
            "Cuánto piensa el modelo antes de actuar. Más esfuerzo tarda más y gasta más de tu suscripción.",
          options: {
            low: "Bajo",
            medium: "Medio",
            high: "Alto",
            xhigh: "Muy alto",
            max: "Máximo",
            ultra: "Ultra",
          },
        },
        promptFile: {
          label: "Tarea desde un archivo",
          description:
            "Un archivo de este ordenador con la tarea, por ejemplo unas instrucciones largas.",
          invalid: "Escribe la tarea o indica un archivo, no ambos.",
        },
        interactiveMode: {
          opened:
            "{{cli}} está abierto en una terminal. Si la llamada tiene una tarea, el resultado llega solo.",
          label: "Abrir en una terminal",
          description:
            "Abre el agente en una ventana de terminal de este ordenador, donde hablas tú con él.",
        },
        sessionName: "Nombre de la sesión",
        freshSession: "Iniciar una sesión nueva",
        taskTitle: "Título de la tarea",
        favoriteId: {
          label: "ID favorito",
          description:
            "Golpe de un favorito salvado (por ejemplo, 'thea-cheap'). No es una perspicacia de habilidad: utilizar el campo de habilidad para eso. Carga de habilidad, modelo y configuración de herramientas en un solo disparo. Prioridad cuando múltiples conjuntos: modelo  ⁇  favoriteId √® habilidad.",
          placeholder: "thea-cheap",
        },
        model: {
          auto: "Automático según la cuota disponible",
          label: "Modelo (sólo CLI)",
          description:
            "Anule el LLM directamente. CLI sólo. otras plataformas utilizan favoriteId o habilidad en su lugar. Rápido: claude-haiku-4.5, gemini-2.5-flash. Equilibrado: claude-sonnet-4.6, gpt-5. Potente: claude-opus-4.7. Gratis: qwen3_235b-free.",
        },
        skill: {
          label: "Habilidad",
          description:
            "Identificador de la habilidad, por ejemplo 'thea' o 'thea__uncensored'. Para un favorito usa favoriteId. Define la personalidad de la IA y su prompt de sistema. Usa 'skill-creator' para crear o editar habilidades.",
          placeholder: "predeterminado",
        },
        prompt: {
          label: "Prompt",
          description:
            "La instrucción o pregunta principal para el AI. Sea específico - el AI utilizará los resultados de preCalls como contexto si se proporciona. Incluya en este texto los enlaces a los archivos necesarios.",
          placeholder: "Ingrese su mensaje...",
        },
        instructions: {
          label: "Instrucciones del sistema extra",
          description:
            "Instrucciones adicionales opcionales anexadas al sistema. Usar para limitar el formato, tono o longitud de salida (por ejemplo: 'Sé conciso. JSON solamente.').",
          placeholder: "Sé conciso. Un párrafo máx.",
        },
        preCalls: {
          label: "Pre-Calles",
          description:
            "La herramienta llama a ejecutar antes del aviso. Los resultados se inyectan como contexto. Utilice la herramienta-ayuda para descubrir las herramientas disponibles y sus args.",
          routeId: {
            label: "Herramienta ID",
            description:
              "Alias o nombre completo de la herramienta para llamar (por ejemplo, 'web-search', ' agent_skills_GET '). Utilice la herramienta-ayuda para descubrir herramientas.",
            placeholder: "web-search",
          },
          args: {
            label: "Argumentos",
            description:
              'Args plano de valor clave para la herramienta - fusionar urlPathParams y campos corporales en un solo objeto (por ejemplo, {"query": "noticias más recientes", " maxResults ": 5}).',
          },
        },
        availableTools: {
          label: "Permitido a ejecutar",
          description:
            "Herramientas permitidas para ejecutar en esta ejecución. [] = solo texto: sin herramientas, el modelo solo escribe (ideal para borradores). Lista = restringir la ejecución a estas herramientas (más las fijadas). Omitir o null usa las herramientas de la skill o del favorito.",
          toolId: {
            label: "Herramienta ID",
            description:
              "Instrumental alias o nombre completo (por ejemplo, 'ejecute-tool', 'tool-help', 'web-search')",
          },
          requiresConfirmation: {
            label: "Requiere confirmación",
            description:
              "Pausa para la confirmación del usuario antes de ejecutar esta herramienta",
          },
        },
        pinnedTools: {
          label: "En Contexto (el modelo ve estos)",
          description:
            "Herramientas cargadas siempre en el contexto del modelo. Lista = cargar exactamente estas herramientas en el contexto (siempre ejecutables). Omitir o null usa los valores predeterminados de la skill o del favorito, o las availableTools indicadas.",
          toolId: {
            label: "Herramienta ID",
            description:
              "Instrumental alias o nombre completo para cargar en contexto",
          },
          requiresConfirmation: {
            label: "Requiere confirmación",
            description:
              "Si esta herramienta requiere confirmación del usuario antes de la ejecución",
          },
        },
        maxTurns: {
          label: "Max Turns",
          description:
            "Número máximo de pasos del modelo en esta ejecución. Déjalo en blanco para usar el límite de los ajustes del chat.",
        },
        appendThreadId: {
          label: "Thread ID (continue)",
          description:
            "UUID de un hilo existente para continuar. El nuevo mensaje se adjunta a esa conversación. Omitir para empezar un hilo nuevo.",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        rootFolderId: {
          label: "Carpeta de almacenamiento",
          description:
            "Dónde se guarda el hilo. Valores: cron (Segundo plano, el predeterminado) reúne todas las ejecuciones automáticas (Dreamer, Autopilot, tareas programadas). private es tu carpeta, shared la del equipo, public la pública e incognito no guarda nada.",
          placeholder: "cron",
          options: {
            background: "Antecedentes",
            private: "Privadas",
            shared: "Compartida",
            public: "Público",
            incognito: "Incognito (sin almacenamiento)",
          },
        },
        subFolderId: {
          label: "Subcarpeta ID",
          description:
            "UUID opcional de una subcarpeta dentro de la carpeta raíz. Para la organización manual sólo - haga NOT pasar esto al llamar ai-run programáticamente o de herramientas AI. Dejar vacío en todos los contextos automatizados/agentes.",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        excludeMemories: {
          label: "Excluir memorias",
          description:
            "Saltar inyectando recuerdos almacenados en contexto. Uso para bots públicos o tareas aisladas. Falso.",
        },
      },
      response: {
        text: "El texto de respuesta de AI (impuestos por etiquetas de pensamiento). Null si el modelo no produce salida.",
        promptTokens: "Prompt tokens consumption (input cost)",
        memoryRun: "Revisión de memoria",
        completionTokens: "Tokens de terminación generadas (gasto de salida)",
        creditCost:
          "Créditos cobrados por esta carrera. Null for incognito runs.",
        threadId:
          "Thread UUID donde se almacenaba la carrera. Null si rootFolderId era 'incognito'. Utilice esto para continuar la conversación a través de appendThreadId.",
        lastAiMessageId:
          "UUID del mensaje final de asistente. Útil para ramificar o hacer referencia a la respuesta.",
        threadTitle: "Título autogenerado para este hilo",
        threadCreatedAt: "Thread timetamp de creación (ISO 8601)",
        preCallResults: {
          title: "Resultados de llamadas previas",
          routeId: "Herramienta que se llamaba",
          succeeded: "Si la llamada tuvo éxito",
          errorMessage: "Mensaje de error si la llamada falló",
        },
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Parámetros inválidos",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Inicia sesión para continuar",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "Acceso denegado",
        },
        notFound: {
          title: "No encontrado",
          description: "Ruta o recurso no encontrado",
        },
        internal: {
          title: "Error del servidor",
          description: "Error del servidor interno durante la ejecución de AI",
        },
        network: {
          title: "Error de red",
          description: "Error de red durante la ejecución de AI",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        unsaved: {
          title: "Cambios sin guardar",
          description: "Cambios sin salvaguardar conflictos",
        },
        conflict: {
          title: "Conflicto",
          description: "Hay un conflicto entre los datos",
        },
      },
      requireFavOrSkill:
        "Proveer por lo menos uno de: favoriteId, habilidad o modelo (CLI solamente). No puede funcionar sin un modelo y habilidad resolvable.",
      skillNotFound:
        "No existe el skill '{{skill}}'. Puedes usar, por ejemplo: {{skills}}. La herramienta {{skillsTool}} los muestra todos. Un favorito guardado va en favoriteId, no en skill.",
      success: {
        title: "AI Run Complete",
        description: "El agente AI completó con éxito",
      },
      backButton: {
        label: "Atrás",
      },
    },
  },
  route: {
    debug: {
      userObject: "AI Stream Route: objeto de usuario",
      extracted: "AI Stream Route: Valores extraídos",
    },
    errors: {
      invalidJson: "JSON inválido en el cuerpo de solicitud",
      invalidRequestData: "Datos de solicitud inválidos ({{issue}})",
      nativeAgentLocalOnly:
        "{{model}} solo funciona en este equipo y en chats normales. No está disponible en incógnito ni a través de una conexión remota.",
      noNativeQuota:
        "Ningún agente instalado tiene una cuota disponible confirmada. Actualiza los datos de uso o elige un modelo.",
      nativeAgentQuotaExhausted:
        "Tu suscripción para {{model}} agotó su límite hasta {{resetsAt}}. Elige otro modelo o espera a que se renueve.",
      modelAdminOnly:
        "{{model}} no está disponible en su cuenta. Escoge otro modelo.",
      unknownLinkedModel:
        "Como no reconocemos «{{model}}», elige otro modelo para continuar.",
      modelUnavailableHere:
        "{{model}} no está disponible ahora mismo. Elige otro modelo para seguir.",
      threadPostForbidden:
        "No hay derechos de publicación en este hilo. Empieza una nueva charla para seguir adelante.",
      fileTypeNotAllowed: "Tipo de archivo no se admite: {{fileType}}",
      storedAttachmentUnavailable:
        "Un archivo adjunto ya no está disponible. Adjúntalo de nuevo y envía.",
      uncensoredApiKeyMissing: "Uncensored.ai API key no configurado",
      openrouterApiKeyMissing: "OpenRouter API key no configurado",
      fileNotSaved:
        "No se pudo guardar tu archivo, así que no se ha enviado nada. Tu texto sigue en el cuadro de mensaje.",
      messageNotSaved:
        "No se pudo guardar tu mensaje, así que no se ha enviado nada. Tu texto sigue en el cuadro de mensaje. Inténtalo de nuevo.",
      streamCreationFailed:
        "No se conecta al servicio AI. Por favor, inténtalo de nuevo.",
      unknownError: "Se produjo un error",
      creditValidationFailed: "No se ha validado el saldo de crédito",
      noIdentifier: "No se proporciona ningún identificador de usuario o plomo",
      insufficientCredits:
        "Créditos insuficientes. La solicitud cuesta {{cost}} y tu saldo es {{balance}}. Recarga o elige un modelo más económico.",
      noResponseBody: "No response body received from stream",
      authenticationRequired:
        "Por favor inicie sesión para usar carpetas persistentes. Utilice el modo incógnito para chats anónimos.",
    },
  },
  words: "Solo lo que se dice",
  everything: "Escuchar todo",
  post: {
    storedAttachments: {
      label: "Vídeos y audios guardados",
      description: "Enlaces de archivos grandes ya subidos a este chat.",
    },
    attachmentAudioModes: {
      label: "Qué escuchar en cada archivo",
      description:
        "Sigue el orden de los adjuntos. Si lo dejas en blanco, se escuchará todo.",
    },
    title: "AI Stream Chat",
    titleShort: "AI Chat",
    description:
      "Stream AI - respuestas de chat propulsadas usando cualquier modelo de chat (Claude, GPT, Gemini, Llama, y más). Soporta texto, voz, archivos adjuntos y uso de herramientas agentes.",
    form: {
      title: "Configuración de chat AI",
      description: "Configurar los parámetros y mensajes de chat AI",
    },
    operation: {
      label: "Operación",
      description: "Tipo de operación del mensaje para realizar",
      options: {
        send: "Enviar mensaje",
        retry: "Mensaje de entrada",
        edit: "Editar mensaje",
        answerAsAi: "Respuesta como AI",
      },
    },
    rootFolderId: {
      label: "Root Folder",
      description: "contexto de carpeta raíz para el mensaje",
      options: {
        private: "Privadas",
        shared: "Compartida",
        public: "Público",
        incognito: "Incognito (sin almacenamiento)",
        background: "Antecedentes",
      },
    },
    subFolderId: {
      label: "Subcarpeta",
      description: "Subcarpeta opcional dentro de la carpeta raíz",
    },
    threadId: {
      label: "Thread ID",
      description:
        "UUID del hilo para enviar este mensaje a. Debe ser un UUID válido - crear un hilo primero si usted no tiene uno.",
    },
    userMessageId: {
      label: "Mensaje de usuario ID",
      description: "Mensaje de usuario generado por el cliente ID",
    },
    parentMessageId: {
      label: "Mensaje de Padre ID",
      description: "Mensaje de Padre ID para ramificación / lectura",
    },
    replacesMessageIds: {
      label: "Mensajes sustituidos",
      description:
        "Mensajes que no llegaron y a los que sustituye este. Si alguno llega tarde, no se responde",
    },
    leafMessageId: {
      label: "Mensaje de la hoja ID",
      description:
        "Mensaje de hoja de rama actual ID - pistas rama activa sin confiar en URL",
    },
    incognitoThreadTitle: {
      label: "Incognito Thread Title",
      description:
        "Título actual del hilo incognito - enviado por el cliente porque los hilos incognito no tienen fila de servidor",
    },
    incognitoThreadDescription: {
      label: "Descripción del pan de incógnito",
      description: "Descripción actual del hilo de incógnito",
    },
    messageHistory: {
      label: "Historia del mensaje",
      description: "Historial del mensaje opcional para el modo incógnito",
      item: {
        title: "Mensaje",
        description: "Mensaje de chat en la historia",
        role: {
          label: "Función",
        },
        content: {
          label: "Contenido",
        },
        metadata: {
          toolCall: {
            toolName: {
              label: "Nombre de la herramienta",
            },
            args: {
              label: "Argumentos de herramientas",
            },
            result: {
              label: "Resultado de la herramienta",
            },
            error: {
              label: "Error de la herramienta",
            },
            executionTime: {
              label: "Tiempo de ejecución (ms)",
            },
            creditsUsed: {
              label: "Créditos utilizados",
            },
          },
        },
      },
    },
    content: {
      label: "Contenido del mensaje",
      description: "Contenido del mensaje para enviar",
      placeholder: "Escriba su mensaje...",
    },
    role: {
      label: "Función",
      description: "Función del remitente de mensajes",
      options: {
        user: "Usuario",
        assistant: "Assistant",
        system: "Sistema",
        tool: "Herencia",
        error: "Error",
      },
    },
    model: {
      label: "Modelo",
      description: "Modelo AI para uso para generación",
    },
    skill: {
      label: "Habilidad",
      description:
        'Habilidad id o slug de la lista de habilidades (opcionalmente slug__variant). Omitir o usar "default" para ninguno. Los ids desconocidos retroceden al predeterminado.',
    },
    systemPrompt: {
      label: "Prompt del sistema",
      description: "Instrucciones del sistema opcional",
      placeholder: "Ingrese el sistema rápido...",
      now: "Ahora",
      minutesAgo: "{{minutes}} m ago",
      hoursAgo: "{{hours}} h hace mucho",
      daysAgo: "{{days}} d hace tiempo",
    },
    enableSearch: {
      label: "Enable Web Search",
      description: "Permitir que AI busque la web para información actual",
    },
    timezone: {
      label: "Zona horaria",
      description: "Zona de tiempo del usuario para los tempogramas de caché",
    },
    imageSize: {
      label: "Tamaño de la imagen",
      description:
        "Tamaño de la imagen generada (por ejemplo cuadrado, paisaje, retrato)",
    },
    imageQuality: {
      label: "Calidad de imagen",
      description: "Ajuste de calidad para la imagen generada (estándar o hd)",
    },
    musicDuration: {
      label: "Duración de la música",
      description: "Duración del clip de audio generado",
    },
    favoriteConfig: {
      label: "Config favorito",
      description:
        "Configuración completa de Active Favoritos - selecciones de modelos, configuración de herramientas, configuración de contexto. null = no activo favorito, use predeterminados de habilidad/sistema.",
    },
    enabledToolIds: {
      label: "IDs de herramientas habilitadas",
      description:
        "Lista de ID de herramienta AI para habilitar para esta conversación",
    },
    toolConfirmation: {
      label: "Confirmación de la herramienta",
      description: "Respuesta de confirmación de la herramienta del usuario",
      success: "Confirmación de la herramienta procesada con éxito",
      messageId: {
        label: "Mensaje ID",
        description: "ID del mensaje que contiene la llamada de herramienta",
      },
      confirmed: {
        label: "Confirmado",
        description:
          "Ya sea que el usuario haya confirmado la ejecución de la herramienta",
      },
      updatedArgs: {
        label: "Argumentos actualizados",
        description:
          "Discusiones opcionales actualizadas para la llamada herramienta",
      },
      errors: {
        messageNotFound: "Mensaje de la herramienta no encontrado",
        toolCallMissing: "Metadatos de ToolCall desaparecidos",
        toolNotFound: "Herramienta no encontrada",
      },
    },
    resumeToken: {
      label: "Resumen Token",
      description: "Token for resuming interrupted streams",
    },
    voiceMode: {
      language: "Idioma de la voz",
      label: "Modo de voz",
      description: "Configuración para la interacción basada en voz",
      enabled: {
        label: "Activar el modo de voz",
        description: "Permitir la interacción con voz con texto a voz",
      },
      voice: {
        label: "Voz",
        description:
          'Seleccione el tipo de voz para texto a palabra. Pase "voces. MALE" para una voz masculina o "voces. FEMALE " (default) para una voz femenina.',
        male: "Voz masculina",
        female: "Voz femenina",
      },
    },
    audioInput: {
      language: "Idioma de la grabación",
      title: "Entrada de audio",
      description: "Cargue el archivo de audio para el modo de voz a voz",
      file: {
        label: "Archivo de audio",
        description: "Archivo de audio para transcripción y proceso",
      },
    },
    attachments: {
      label: "Ficheros",
      description: "Archivos adjuntos al mensaje (imagenes, documentos, etc.)",
    },
    executionContext: {
      label: "Ejecución Context",
      description:
        "Cómo se ejecuta este flujo: relé local, remoto o inference-provider. Las solicitudes normales de chat usan local (default).",
    },
    response: {
      title: "Respuesta a la situación",
      description: "AI -generated streaming response",
      success: "Corriente terminada con éxito",
      messageId: "Mensaje ID",
      threadId: "Thread ID",
      totalTokens: "Total de fichas utilizadas",
      finishReason: "Razón de conclusión",
      lastAiMessageContent: "Contenido final del mensaje AI",
      lastGeneratedMediaUrl: "Generado en medios URL",
      totalCreditsDeducted: "Créditos deducidos",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Autenticación necesaria para la transmisión AI",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud inválidos proporcionados",
      },
      server: {
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Error de la red ocurrió mientras se streaming",
      },
      connectionGone: {
        title: "Sin conexión",
        description:
          "Tu mensaje no ha llegado: se ha perdido la conexión con el servidor. Comprueba tu conexión a internet y envíalo otra vez.",
      },
      serviceUnavailable: {
        title: "Caso remoto no disponible",
        description:
          "La instancia conectada de este hilo depende no se puede alcanzar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "El acceso a la transmisión AI está prohibido",
      },
      notFound: {
        title: "No encontrado",
        description: "AI streaming endpoint no encontrado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description:
          "Hay cambios sin salvar que necesitan ser salvados primero",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto de datos ocurrido durante la transmisión",
      },
    },
    success: {
      title: "Operación completada",
      description: "Flujo AI generado con éxito",
    },
  },
  enums: {
    role: {
      user: "Usuario",
      assistant: "Assistant",
      system: "Sistema",
    },
  },
  streamingErrors: {
    aiStream: {
      error: {
        apiKey: {
          missing: "OpenAI API clave falta",
          invalid: "OpenAI API clave es inválida",
        },
        configuration: "Error de configuración de secuenciación AI",
        processing: "Procesamiento de error AI streaming",
      },
    },
  },
  debugView: {
    systemPromptTitle: "Prompt del sistema",
    copied: "¡Copiado!",
  },
  errorTypes: {
    streamError: "Error de transmisión",
  },
  errorThread: {
    title: "Error",
  },
  error: {
    title: "Error de transmisión",
  },
  info: {
    turnEndedAfterTools:
      "El modelo terminó este turno tras usar las herramientas. Pulsa «Continuar» para iniciar un nuevo turno con los resultados guardados.",
    streamInterrupted:
      "Se detuvo la generación. Se ha salvado la respuesta parcial.",
    billingFailed:
      "Parada: no podíamos cobrar créditos para esta respuesta. Nada se perdió - enviar su mensaje de nuevo en un momento.",
    budgetExceeded:
      "Detenido: esta tarea de fondo alcanzó su límite de crédito. Aumente la tapa en los Caps de Presupuesto de Tareas para permitir que continúe.",
    taskWatchdog:
      "Se detuvo: el reloj de tarea terminó esta carrera porque superó su tiempo, su turno o límite de llamada de herramientas.",
    turnOutputLimit:
      "La respuesta llegó a su límite de longitud. Pulsa «Continuar» para retomarla donde se quedó.",
    turnStepLimit:
      "La IA hizo una pausa tras {{steps}} pasos. Escribe «Continúa» para retomar desde ahí.",
    raiseTurnStepLimit: "Sube el límite de pasos en los ajustes del chat",
    turnCreditLimit:
      "La IA hizo una pausa: esta respuesta ya gastó {{used}} créditos (límite: {{limit}}). Escribe «Continúa» para retomar desde ahí.",
    raiseTurnCreditLimit:
      "Cambia el límite de créditos en los ajustes del chat",
    truncatedToolCall:
      "La IA hizo una pausa: su llamada a «{{tool}}» chocó dos veces seguidas con el límite de salida del modelo y se cortó, así que no se guardó nada. Escribe «Continúa» y lo escribirá en partes más pequeñas.",
    unavailableNextStep:
      "La IA se detuvo antes de su siguiente paso: la comprobación de créditos no se completó. No se perdió nada. Escribe «continúa» para retomarlo donde lo dejó.",
  },
  errors: {
    toolExecutionError:
      "Una herramienta no se ejecutó correctamente. Por favor, inténtalo de nuevo.",
    toolExecutionErrorDetail: "Error de la herramienta: {{error}}",
    toolExecutionFailed:
      "La ejecución de la herramienta falló. Por favor, inténtalo de nuevo.",
    toolDisabledByUser:
      "Esta herramienta ha sido deshabilitada por el usuario. No intentes volver a llamarlo.",
    userDeclinedTool: "La ejecución de la herramienta fue cancelada.",
    userRefusedTool:
      "Rechazado. No se ha ejecutado ni cambiado nada. No volver a intentarlo salvo petición expresa.",
    streamError:
      "La respuesta de AI no pudo completarse. Por favor, inténtalo de nuevo.",
    pendingToolCall:
      "Una herramienta sigue funcionando en el fondo. Por favor, espere a que se complete antes de continuar.",
    streamProcessingError:
      "Falló en procesar la respuesta AI. Por favor, inténtalo de nuevo.",
    timeout: "La IA dejó de responder. Inténtalo de nuevo.",
    providerFirstTokenTimeout:
      "{{model}} tarda demasiado en responder ahora mismo. Inténtalo de nuevo o elige otro modelo.",
    providerStallTimeout:
      "{{model}} dejó de responder. Inténtalo de nuevo o elige otro modelo.",
    providerStallTimeoutPartial:
      "{{model}} se detuvo a mitad de la respuesta. La parte generada está guardada: continúala, inténtalo de nuevo o elige otro modelo.",
    antigravityToolPermissionDenied:
      "Antigravity detuvo la tarea porque se denegó el permiso de una herramienta.",
    noResponse: "El AI no generó una respuesta. Por favor, inténtalo de nuevo.",
    creditBudgetReached:
      "Se agotaron los créditos. La respuesta se interrumpió cuando se agotó el saldo. Recarga para continuar.",
    emptyAnswer:
      "El modelo terminó sin escribir una respuesta. Usted pagó sólo lo que el proveedor cobraba, sin cuota de plataforma. Prueba de nuevo o elige otro modelo.",
    contentFiltered:
      "Esta respuesta fue bloqueada por el filtro de contenido del proveedor. Pruebe un modelo diferente.",
    contentFilteredByHost:
      "{{host}} aloja {{model}} y rechazó esta solicitud según sus propias normas de contenido. Nosotros no filtramos nada. Estos modelos funcionan en otros proveedores y pueden atenderla: {{models}}.",
    contentFilteredByHostRetry:
      "{{host}} aloja {{model}} y rechazó esta solicitud según sus propias normas de contenido. Nosotros no filtramos nada. Vuelva a intentarlo, reformule la solicitud o elija otro modelo.",
    contextTooLong:
      "Demasiado largo para la ventana de contexto de este modelo. Acorta tu mensaje, empieza un chat nuevo o elige un modelo con una ventana de contexto mayor.",
    providerRequestTextFirewall:
      "El cortafuegos del proveedor ha bloqueado el texto de la solicitud.",
    providerRequestTooLarge:
      "La solicitud es demasiado grande para este proveedor. Acorta la conversación, elimina los archivos grandes o cambia de modelo.",
    providerInvalidImage:
      "Este modelo no pudo leer una imagen del chat. Vuelve a subirla en JPEG o PNG, o inicia un chat nuevo.",
    imageTooLarge:
      "La imagen supera el límite de tamaño del modelo. Reduce su tamaño y vuelve a enviarla.",
    tooManyImages:
      "Este chat tiene más imágenes de las que el modelo acepta por petición. Pulsa Continuar: recibirá las más recientes como imágenes y las anteriores como descripciones de texto.",
    malformedToolCall:
      "El modelo envió una llamada a herramienta defectuosa y no se ejecutó. Pulsa Continuar y lo volverá a intentar.",
    providerDurationLimit:
      "El proveedor corta cualquier petición que supera su tiempo máximo y esta respuesta llegó al límite. El texto escrito hasta ahora se guardó. Pulsa Continuar para terminarla o pide una respuesta más corta.",
    providerBusy:
      "Este modelo está sobrecargado ahora mismo. Reinténtalo en unos segundos o elige otro modelo.",
    modelRetired:
      "El modelo {{model}} se ha retirado. Elige otro modelo para continuar.",
    modelUnavailable:
      "El modelo AI seleccionado no está disponible actualmente. Por favor, prueba un modelo diferente.",
    providerBillingUncertain:
      "El proveedor interrumpió la respuesta sin confirmar el coste de la solicitud. Revisa tu consumo antes de volver a intentarlo.",
    providerCreditsUnavailable:
      "Al proveedor de este modelo se le agotaron los créditos de API. Elige otro modelo para continuar.",
    providerAccountHeld:
      "{{model}} no está disponible ahora mismo. Elige otro modelo o vuelve a intentarlo más tarde. No se te ha cobrado nada.",
    providerModelFamilyPaused:
      "Nuestro proveedor ha pausado los modelos {{family}} hasta el {{until}}. Elige otro modelo para seguir. No se te ha cobrado nada.",
    providerModelDown:
      "Nuestro proveedor indica que {{model}} no está disponible por ahora. Puede volver después del {{until}}. Elige otro modelo para seguir. No se te ha cobrado nada.",
    rateLimitExceeded:
      "Demasiados pedidos. Por favor, espere un momento y vuelva a intentarlo.",
    insufficientCredits:
      "No hay suficientes créditos para completar esta solicitud.",
    balanceStoppedBeforeAnswer:
      "Te quedaste sin créditos antes de la respuesta. Escribirla cuesta {{cost}} créditos y te quedan {{balance}}. Recarga o elige un modelo más barato y vuelve a enviarlo.",
    balanceAnsweredEarly:
      "Te queda muy poco saldo, así que la IA dejó de usar herramientas y respondió con lo que ya había encontrado. Recarga y luego escribe «Continúa» para que siga desde ahí.",
    connectionFailed:
      "No se conecta al servicio AI. Por favor, compruebe su conexión e inténtelo de nuevo.",
    upstreamConnectionClosed:
      "El proveedor de IA se detuvo a mitad de la respuesta: perdió la conexión o se reinició. Lo que llegó se queda arriba. Reintentar vuelve a enviar la solicitud, o elige otro modelo.",
    outputLimitBeforeAnswer:
      "El modelo alcanzó su límite de generación antes de responder. El uso del modelo no tiene comisión de plataforma. Acorta tu solicitud o elige otro modelo.",
    outputLimitBeforeAnswerBilled:
      "El modelo agotó su límite de salida antes de responder. Esta consulta consumió créditos. Acorta el mensaje o cambia de modelo.",
    emptyAnswerBilled:
      "El modelo se detuvo antes de responder. Se cobraron los pasos que completó. Vuelve a intentarlo o elige otro modelo.",
    emptyAnswerFree:
      "El modelo terminó sin escribir una respuesta. No se te cobró nada. Prueba de nuevo o elige otro modelo.",
    outputLimitBeforeAnswerFree:
      "El modelo alcanzó su límite de generación antes de responder. No se te cobró nada. Acorta tu solicitud o elige otro modelo.",
    reasoningBudgetExhausted:
      "El modelo se gastó todo su límite de salida pensando y no llegó a responder. Vuelve a intentarlo, pide una respuesta más corta o elige un modelo con más margen de salida.",
    invalidRequest:
      "Solicitud inválida. Por favor, compruebe su entrada e inténtelo de nuevo.",
    compactingStreamError:
      "Límite de contexto alcanzado - su conversación es demasiado larga para la compactación automática. Pruebe ramificar desde un mensaje anterior, cambiar a un modelo con una ventana de contexto más grande, o ajustar la ventana contextual en su configuración favorita.",
    compactingStreamErrorExpensive:
      "Límite de contexto alcanzado (tokens {{tokens}}). Ampliar la ventana contextual es posible pero puede ser caro. Pruebe ramificar desde un mensaje anterior o cambiar modelos primero.",
    compactingException:
      "Falló en la historia de la conversación compacta. Pruebe ramificar desde un punto anterior en la conversación o cambiar a otro modelo.",
    compactingRebuildFailed:
      "Falló para reconstruir la conversación después de compactar. Intente ramificarse de un mensaje anterior.",
    unexpectedError:
      "Se produjo un error inesperado: {{error}}. Por favor, inténtalo de nuevo.",
  },
  modelRetiredNotice:
    "El modelo {{model}} se ha retirado. Su reemplazo es {{successor}}. El historial del chat sigue disponible.",
  headless: {
    errors: {
      // Thrown when runHeadlessAiStream() is called without a resolvable model+skill.
      // Either pass model+skill directly, or pass favoriteId pointing to a favorite
      // that has a MANUAL or FILTERS modelSelection (not SKILL_BASED with no skill).
      providerReason: "{{message}}: {{reason}}",
      unknownModel:
        "Esta instalación no tiene ningún modelo llamado {{model}}. Disponibles con tus suscripciones: {{models}}.",
      missingModelOrSkill:
        "modelo, habilidad o provider requerido - pasar uno directamente o proporcionar un favoriteId con una selección de modelo resolvable",
      favoriteNotFound:
        "El favorito no está disponible. Usa un favorito de esta cuenta o quita favoriteId e indica una habilidad o un modelo.",
      ambiguousModel:
        "Proveer EITHER un modelo explícito o un favorito/skill - no ambos",
    },
  },
  providers: {
    uncensoredHandler: {
      errors: {
        apiError: "Uncensored.ai API error ({{status}}): {{errorText}}",
      },
    },
  },
  onboarding: {
    signin: {
      title: "Guarda tu configuración",
      subtitle: "Inicia sesión una vez. Todo lo que montes aquí va contigo.",
      benefits: {
        sync: {
          title: "Sincronizado en todos tus dispositivos",
          body: "Tu compañero, tus especialistas y tus chats en cada dispositivo que uses.",
        },
        keep: {
          title: "Nunca pierdas tu trabajo",
          body: "Como invitado, tu configuración solo vive en este navegador. Inicia sesión y se queda contigo.",
        },
        private: {
          title: "Privado por defecto",
          body: "Tú controlas tus datos y tu nivel de filtrado. Siempre.",
        },
      },
      cta: "Inicia sesión o crea una cuenta",
      continueAsGuest: "Seguir como invitado",
      note: "Puedes iniciar sesión más tarde desde el menú cuando quieras.",
    },
    setup: {
      title: "Configura tu IA",
      subtitle:
        "Elige con quién hablas. Añade especialistas si quieres. Puedes cambiarlo todo después.",
      arrivalTitle: "Empieza con {{skill}}",
      arrivalSubtitle:
        "{{skill}} responde en este chat. Tu compañero se encarga del resto.",
      arrivalLabel: "Tu skill",
      arrivalBadge: "Incluida",
      companionLabel: "Tu compañero",
      specialistsLabel: "Añadir especialistas",
      optional: "opcional",
      start: "Empezar a chatear",
      saving: "Configurando...",
      failed:
        "No se pudo guardar tu configuración. Revisa tu conexión e inténtalo de nuevo.",
      retry: "Reintentar",
      noProviderAvailable:
        "No hay ningún proveedor de IA configurado. Añade OPENROUTER_API_KEY o activa Claude Code (CLAUDE_CODE_ENABLED=true) para continuar.",
    },
    usecases: {
      coding: "Código y tecnología",
      research: "Investigación y análisis",
      writing: "Escritura y edición",
      business: "Negocios y estrategia",
      creative: "Creatividad e historias",
      learning: "Aprendizaje",
      health: "Salud y carrera",
      controversial: "Pensamiento libre",
      roleplay: "Rol y personajes",
    },
  },
  mediaCompatibility: {
    attachmentBridge:
      "{{model}} puede trabajar con una descripción de los archivos adjuntos. Cambia de modelo para que pueda ver los archivos originales.",
    attachmentUnsupported: "{{model}} no puede abrir estos archivos adjuntos.",
    imageTool:
      "{{model}} puede crear imágenes con el generador. También puedes cambiar a un modelo de imagen.",
    imageUnsupported:
      "{{model}} no puede crear imágenes aquí. Cambia a un modelo de imagen.",
    switchModel: "Cambiar a {{model}}",
    openImageGenerator: "Abrir el generador de imágenes",
    providerMediaUnsupported:
      "El proveedor no pudo enviar los archivos adjuntos a este modelo. Cambia de modelo y vuelve a intentarlo.",
  },
  input: {
    placeholder: "Envía un mensaje...",
    imagePlaceholder: "Describir una imagen para generar...",
    audioPlaceholder: "Describir audio o música para generar...",
    noPermission: "No tienes permiso para publicar aquí.",
    signInToPost: {
      title: "Cuenta gratis para publicar",
      description:
        "Los hilos públicos los lee cualquiera. Para abrir uno o responder necesitas una cuenta gratis, y vuelves justo aquí.",
    },
    noCredits: {
      title: "No quedan créditos",
      addCredits: "Agregar créditos",
      description: "Te quedaste sin créditos. Recarga para seguir conversando.",
    },
    creditsLoadFailed: {
      title: "No se pudo cargar el saldo.",
      retry: "Reintentar",
    },
    insufficientCredits: {
      title: "Créditos insuficientes (necesitas {{cost}} y tienes {{balance}})",
      description: "Recarga o elige un modelo más económico.",
    },
    noModel: {
      title: "No se ha seleccionado ningún modelo",
      description:
        "Elige un modelo en el cuadro de mensaje y vuelve a intentarlo.",
    },
    keyboardShortcuts: {
      enter: "Entra",
      toSend: "para enviar",
      shiftEnter: "Shift+Enter",
      forNewLine: "para nueva línea",
      ctrlV: "Ctrl+V",
      orPasteFiles: "o pegar archivos",
    },
    speechInput: {
      transcribing: "Transcribiendo...",
    },
    stopTask: "Detener {{name}}",
    attachments: {
      uploadFile: "Adjuntar archivos",
      attachedFiles: "Archivos adjuntos",
      addMore: "Añadir más",
      removeFile: "Quitar {{name}}",
      unreadable:
        "Tu navegador no pudo leer un archivo adjunto. Quítalo y vuelve a seleccionar el archivo.",
      unreadableAtPick:
        "Tu navegador no pudo abrir el archivo. Vuelve a elegirlo o abre esta página en tu navegador habitual.",
    },
  },
  outOfCredits: {
    dismiss: "Cerrar",
    dailyLimit: {
      title: "Límite gratis de hoy alcanzado",
      requestTitle: "El límite gratis de hoy no alcanza para este mensaje",
      whyRequest:
        "Este mensaje necesita unos {{required}} créditos. Ahora puedes usar {{remaining}} créditos gratis.",
      whyCaller:
        "Los créditos gratis tienen un límite diario por dispositivo y red.",
      whyPool:
        "Todos los visitantes comparten un límite diario de créditos gratis, y el de hoy ya se agotó.",
      whyHighDemand:
        "Hora punta: ahora mismo el uso gratuito está limitado a {{limit}} créditos al día. El límite se reinicia a las 00:00 UTC.",
      whyHighDemandRequest:
        "Hora punta: ahora mismo el uso gratuito está limitado a {{limit}} créditos al día (se reinicia a las 00:00 UTC). Este mensaje necesita unos {{required}} créditos y hoy te quedan {{remaining}}.",
      raiseGuest:
        "Con una cuenta gratis, tu límite diario sube a {{next}} créditos.",
      raiseAccount:
        "Suscríbete al boletín y tu límite diario sube a {{next}} créditos.",
      poolExhaustedTitle: "La cuota gratuita de hoy se ha agotado",
      whyPoolExhausted:
        "Por el alto tráfico, la cuota gratuita de hoy de toda la plataforma se ha agotado. No tiene que ver con tu saldo. Se restablece a las 00:00 UTC. Los planes de pago no se ven afectados.",
      kept: "Tus {{balance}} créditos gratis siguen siendo tuyos y vuelven a funcionar a las {{time}} ({{relative}}).",
      keptNoBalance:
        "Tus créditos gratis siguen siendo tuyos y vuelven a funcionar a las {{time}} ({{relative}}).",
      lighterFits: "El límite de hoy aún alcanza para {{model}}.",
      pickLighter: "Elegir un modelo más ligero",
      guestPlan:
        "¿No quieres esperar? Los planes requieren una cuenta gratis. Los créditos de pago funcionan al instante.",
    },
    slotFull: {
      title: "Más créditos gratis a las {{time}}",
      description:
        "Los créditos gratis de esta hora se han agotado para todos. No es tu saldo: la siguiente hora empieza {{relative}}.",
      kept: "Conservas tus {{balance}} créditos gratis.",
      backTitle: "Ya hay créditos gratis otra vez",
      backDescription:
        "Acaba de empezar una nueva hora. Envía tu mensaje de nuevo.",
      pacedDescription:
        "Los créditos gratuitos se reparten por tramos a lo largo de la hora y el tramo actual se ha agotado. No es tu saldo: el siguiente se abre {{relative}}.",
      pacedBackDescription:
        "Acaba de abrirse el siguiente tramo. Envía tu mensaje de nuevo.",
      notify: "Avísame por email",
      notifyBooked: "Listo. Te escribimos a las {{time}}.",
      planLine:
        "¿No quieres esperar? Los créditos de pago no dependen de los límites gratuitos.",
    },
    inFlight: {
      title: "Todavía hay una respuesta en curso",
      description:
        "Tus créditos gratis la están cubriendo. Deja que termine y vuelve a enviar.",
    },
    guest: {
      title: "Se agotaron los créditos gratis",
      description:
        "Con una cuenta gratis tienes {{signedIn}} créditos al mes, {{max}} con el boletín. Tras registrarte, vuelves a este chat.",
      privacy:
        "Correo solo para iniciar sesión. Sin teléfono, sin tarjeta, sin rastreadores de terceros.",
      signUp: "Regístrate gratis",
      haveAccount: "¿Tienes una cuenta?",
      logIn: "Iniciar sesión",
    },
    member: {
      title: "Te quedaste sin créditos",
      shortTitle: "Créditos insuficientes para este mensaje",
      shortDescription:
        "Tienes {{balance}} créditos. En chats largos cada mensaje cuesta más. Inicia un chat nuevo, elige un modelo más económico o recarga:",
      description:
        "Los créditos gratis se renuevan el {{date}}. Elige un plan para continuar ahora:",
      subscriberDescription:
        "Los créditos del plan se renuevan el {{date}}. ¿Necesitas más antes? Recarga o elige un plan superior:",
      orTopUp: "O salta la espera:",
      newsletter: {
        title: "+ {{bonus}} créditos gratis cada mes",
        consent:
          "Únase al boletín con {{email}} : noticias de productos y nuevos modelos, descríbese en cualquier momento. Enviaremos un enlace de confirmación primero.",
        claim: "Únete a + {{bonus}} /mes",
        claiming: "Enviando…",
        pending:
          "Compruebe {{email}} y haga clic en el enlace de confirmación para desbloquear + créditos {{bonus}}/mes.",
      },
    },
  },
  imageGen: {
    sizeSquare: "Plaza (1024×1024)",
    sizeLandscape: "Paisaje (1792×1024)",
    sizePortrait: "Retrato (1024×1792)",
    qualityStandard: "Estándar",
    qualityHD: "HD",
  },
  audioGen: {
    durationShort: "Corto (~8s)",
    durationMedium: "Medio (~15s)",
    durationLong: "Largo (~30s)",
  },
  voiceMode: {
    unconfiguredTitle: "Voz no configurada",
    unconfiguredDescription:
      "El texto a la palabra no está disponible para esta habilidad.",
    callMode: "Modo de llamada",
    callModeDescription: "AI responderá con voz",
    tapToRecord: "Pulse para grabar",
    tapToPlay: "Pulse para reproducir la respuesta",
    recording: {
      paused: "Pausa",
      resume: "Resumen",
      pause: "Pause",
    },
    callOverlay: {
      listening: "Escuchando...",
    },
    actions: {
      cancel: "Cancelar",
      toInput: "Para la entrada",
      sendVoice: "Enviar voz",
      retry: "Reintentar",
      download: "Descargar Audio",
      downloadHint:
        "Descargue el archivo y adjuntelo a su próximo mensaje en su lugar.",
    },
  },
  actions: {
    cancellingGeneration: "Cancelando...",
    stopGeneration: "Para.",
    sendMessage: "Enviar",
    openThread: "Hilos abiertos",
  },
  toolsButton: {
    title: "Herramientas AI",
    tools: "Herramientas",
  },
  config: {
    folders: {
      private: "Privadas",
      shared: "Compartida",
      public: "Público",
      background: "Antecedentes",
      incognito: "Incognito",
      remote: "Remoto",
    },
  },
  models: { names: modelTranslations.names },
};
