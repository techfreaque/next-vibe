import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Conversaciones",
    folders: "Carpetas",
    files: "Archivos",
    messages: "Mensajes",
    characters: "Skills",
    memories: "Memorias",
    favorites: "Favoritos",
    credits: "Créditos",
    balance: "Saldo",
    permissions: "Permisos",
    hotkey: "Hotkey",
    cli: "CLI",
    speech: "Discurso",
    sharing: "Compartir",
    settings: "Configuración",
  },
  config: {
    appName: "unbottled.ai",
    folders: {
      private: "Privadas",
      shared: "Compartida",
      public: "Público",
      incognito: "Chats de incógnito",
      background: "Antecedentes",
      remote: "Remoto",
    },
    folderTitles: {
      private: "Hilos privados",
      incognito: "Hilos de incógnito",
      shared: "Hilos compartidos",
      public: "Hilos públicos 1A",
      background: "Segundo plano",
      remote: "Remoto",
    },
    foldersShort: {
      private: "Privadas",
      shared: "Compartida",
      public: "Público",
      incognito: "Incognito",
      background: "Antecedentes",
      remote: "Remoto",
    },
  },
  enums: {
    role: {
      user: "Usuario",
      assistant: "Assistant",
      system: "Sistema",
      tool: "Herencia",
      error: "Error",
    },
    threadModerationStatus: {
      visible: "Visible",
      underReview: "En examen",
      removed: "Retirado",
    },
    threadReportReason: {
      spam: "Spam",
      illegal: "Contenido ilegal",
      abuse: "Abuso o acoso",
      csamFlag: "Protección de los niños",
      other: "Otro",
    },
    threadModerationAction: {
      dismiss: "Informes de desestimación (restoreo)",
      remove: "Eliminar el contenido",
      banAuthor: "Eliminar y prohibir el autor",
    },
    threadStatus: {
      active: "Activa",
      archived: "Archivado",
      deleted: "Suprimidos",
    },
    viewMode: {
      linear: "Lineal",
      threaded: "Traido",
      flat: "Piso",
      debug: "Depuración",
    },
  },
  components: {
    sidebar: {
      login: "Iniciar sesión",
      logout: "Cerrar sesión",
      footer: {
        account: "Cuenta",
        profile: "Perfil",
        balance: "Saldo",
        buy: "Comprar",
        freeCreditsLeft: "Créditos gratis",
      },
    },
    credits: {
      credit: "{{count}} crédito",
      credits: "{{count}} créditos",
    },
    navigation: {
      subscription: "Suscripción y créditos",
      referral: "Programa de referidos",
      help: "Ayuda",
      about: "Acerca de",
    },
    confirmations: {
      deleteMessage: "¿Quieres eliminar este mensaje?",
    },
    welcomeTour: {
      authDialog: {
        title: "Desbloquear carpetas privadas y compartidas",
        description:
          "Regístrate o inicia sesión para acceder a carpetas privadas y compartidas. Tus chats se sincronizarán entre dispositivos.",
        continueTour: "Viaje continuo",
        signUp: "Regístrate / Acceder",
      },
      buttons: {
        back: "Atrás",
        close: "Cerrar",
        last: "Acabado",
        next: "Siguiente",
        skip: "Omitir",
      },
      welcome: {
        title: "¡Bienvenido a {{appName}}!",
        description:
          "Su primera plataforma AI con modelos {{modelCount}}, filtración de contenido controlada por el usuario y principios de habla libre.",
        subtitle: "Hagamos un recorrido rápido para empezar.",
      },
      aiCompanion: {
        title: "Elige tu compañero de IA",
        description:
          "Elige entre {{modelCount}} modelos de IA, con opciones convencionales, de código abierto y sin censura.",
        tip: "Haz clic para abrir el selector de modelos y elegir tu compañero.",
      },
      rootFolders: {
        title: "Tus carpetas de chat",
        description:
          "Organiza tus chats en diferentes carpetas, cada una con configuraciones de privacidad únicas:",
        private: {
          name: "Privadas",
          suffix: "- sólo se puede ver",
        },
        incognito: {
          name: "Incognito",
          suffix: "- ninguna historia salvada",
        },
        shared: {
          name: "Compartida",
          suffix: "- colaborar con otros",
        },
        public: {
          name: "Público",
          suffix: "- visible para todos",
        },
      },
      privateFolder: {
        name: "Privadas",
        suffix: "Carpeta",
        description:
          "Tus charlas privadas son sólo visibles para ti. Perfecto para temas sensibles.",
      },
      incognitoFolder: {
        name: "Incognito",
        suffix: "Carpeta",
        description:
          "Chat sin guardar historia al servidor. Los mensajes se almacenan localmente en su navegador y persisten hasta que los despeje.",
        note: "No se almacenan datos en nuestros servidores durante las sesiones de incognito (los medios generados se almacenan temporalmente por razones técnicas).",
      },
      sharedFolder: {
        name: "Compartida",
        suffix: "Carpeta",
        description:
          "Colabora con personas específicas compartiendo el acceso a esta carpeta.",
      },
      publicFolder: {
        name: "Público",
        suffix: "Carpeta",
        description:
          "Comparte tus conversaciones de IA con el mundo. Otros pueden ver y bifurcar tus hilos.",
        note: "Todo en público es visible para todos los usuarios y motores de búsqueda.",
      },
      newChatButton: {
        title: "Iniciar un nuevo chat",
        description:
          "Haz clic aquí para iniciar una conversación nueva en cualquier carpeta.",
      },
      sidebarLogin: {
        title: "Inicia sesión para desbloquear más",
        description:
          "Crea una cuenta gratuita para acceder a carpetas Privadas y Compartidas, sincronizar tu historial entre dispositivos y dejar que la IA recuerde cosas sobre ti.",
        tip: "¡Es libre de registrarse!",
      },
      subscriptionButton: {
        title: "Créditos y suscripción",
        description:
          "Obtenga créditos {{credits}}/mes con una suscripción para tan solo {{price}}/mes. Cuentas gratuitas obtienen créditos {{freeCredits}}/mes, {{freeCreditsMax}} con el boletín informativo.",
      },
      chatInput: {
        title: "Escribe tu mensaje",
        description:
          "Escribe tu mensaje aquí y pulsa Entrar o haz clic en Enviar para chatear con tu compañero de AI.",
        tip: "Use Shift+Enter para una nueva línea. También puede adjuntar archivos e imágenes.",
      },
      voiceInput: {
        title: "Entrada de voz",
        description: "Usa tu micrófono para hablar con tu compañero de IA:",
        options: {
          transcribe: "Transcribe el discurso al texto",
          sendAudio: "Enviar audio directamente al AI",
          pauseResume: "Pausa y reanudación de la grabación",
        },
      },
      callMode: {
        title: "Modo de llamada",
        description:
          "Activar el modo de llamada para una experiencia de conversación libre de manos, impulsada por voz con respuestas AI en tiempo real.",
        tip: "Perfecto para cuando estés en la marcha o prefieres hablar sobre escribir.",
      },
      complete: {
        title: "¡Todo listo!",
        description:
          "¡Has completado la gira! Empieza a charlar con tu compañero de AI ahora.",
        help: "¿Necesitas ayuda? Haz clic en el icono de interrogación en la barra lateral cuando quieras.",
      },
      authUnlocked: {
        unlocked: "¡Desbloqueado!",
        privateDescription:
          "Tu carpeta privada ya está disponible. Todos los chats aquí son visibles solo para ti.",
        privateNote:
          "Los chats privados sincronizan todos sus dispositivos automáticamente.",
        sharedDescription:
          "Tu carpeta compartida ya está disponible. Invita a otros a colaborar en conversaciones de IA.",
        sharedNote:
          "Tú controlas quién tiene acceso a tus carpetas e hilos compartidos.",
      },
    },
  },
  selector: {
    loading: "Cargando...",
    best: "Mejor partido",
    free: "GRATIS",
    creditsSingle: "1 crédito",
    creditsExact: "{{cost}} créditos",
    modelOnly: "Modelo",
    editModelSettings: "Modificar la configuración del modelo",
    editSettings: "Modificar la configuración",
    switchSkill: "Cambiar habilidad",
    editSkill: "Editar habilidad",
    delete: "Eliminar",
    autoSelectedModel: "POR FILTROS",
    manualSelectedModel: "SELECCIÓN MANUAL",
    intelligence: "Inteligencia",
    contentFilter: "Contenido",
    maxPrice: "Precio máximo",
    modelSelection: "Selección de modelo",
    autoModeDescription:
      "El mejor modelo se selecciona en función de sus filtros",
    manualModeDescription: "Elige un modelo concreto manualmente",
    autoMode: "Filtros de base",
    manualMode: "Manual",
    allModelsCount: "Todos los modelos {{count}}",
    filteredModelsCount: "Los filtros de partido de los modelos {{count}}",
    showFiltered: "Mostrar solo los resultados filtrados",
    showAllModels: "Mostrar todos los modelos",
    showLess: "Mostrar menos",
    showMore: "Mostrar {{remaining}} más",
    showLegacyModels_one: "Mostrar {{count}} Legacy Modelo",
    showLegacyModels_other: "Mostrar {{count}} modelos anteriores",
    noMatchingModels: "No hay modelos de coincidencia",
    noModelsWarning: "Ningún modelo coincide con tus filtros",
    useOnce: "Usar una vez",
    saveAsDefault: "Añadir a favoritos",
    deleteSetup: "Eliminar la configuración",
    content: "Buscar contenido...",
    characterSetup: "Configuración de la habilidad",
    noResults: "No hay resultados",
    add: "Añadir a favoritos",
    added: "Añadido",
    addNew: "Añadir nuevo",
    searchSkills: "Destrezas de búsqueda...",
    createCustom: "Crear personalizado",
    customizeSettings: "Personalizar los ajustes",
    requirements: {
      characterConflict: "Conflictos necesarios para la habilidad",
      tooLow: "demasiado bajo",
      tooHigh: "demasiado alto",
      min: "min",
      max: "max",
    },
  },
  common: {
    newChat: "Nuevo chat",
    publicThreadCategoryRequired:
      "Elige una carpeta de categoría para los chats públicos.",
    privateChats: "Chats privados",
    search: "Buscar",
    delete: "Eliminar",
    cancel: "Cancelar",
    save: "Guardar",
    edit: "Editar",
    settings: "Configuración",
    close: "Cerrar",
    toggleSidebar: "Mostrar u ocultar la barra lateral",
    lightMode: "Modo de luz",
    darkMode: "Modo oscuro",
    searchPlaceholder: "Buscar...",
    searchThreadsPlaceholder: "Búsqueda de hilos...",
    searchResults: "Resultados de búsqueda",
    noChatsFound: "No se encontraron chats",
    noThreadsFound: "No hay hilos encontrados",
    enableTTSAutoplay: "Activar el juego automático TTS",
    disableTTSAutoplay: "Desactivar el juego automático TTS",
    selector: {
      country: "País",
      language: "Idioma",
    },
    copyButton: {
      copied: "¡Copiado!",
      copyToClipboard: "Copiado para el portapapeles",
      copyAsMarkdown: "Copiar como Marcador",
      copyAsText: "Copiar como texto",
    },
    assistantMessageActions: {
      cancelLoading: "Carga cancelada",
      stopAudio: "Para el audio",
      playAudio: "Reproducción audio",
      answerAsAI: "Responder como modelo de IA",
      deleteMessage: "Borrar el mensaje",
    },
    characterSelector: {
      placeholder: "Elige una habilidad",
      addNewLabel: "Crear habilidad personalizada",
      grouping: {
        bySource: "Por origen",
        byCategory: "Por categoría",
        sourceLabels: {
          builtIn: "Incorporación",
          my: "Mis habilidades",
          community: "Comunidad",
        },
        sourceIcons: {
          builtIn: "sparkles",
          my: "user",
          community: "people",
        },
      },
      addDialog: {
        title: "Crear una habilidad personalizada",
        fields: {
          name: {
            label: "Nombre",
            placeholder: "Escribe el nombre de la habilidad",
          },
          icon: {
            label: "Icono (emoji)",
            placeholder: "😊",
          },
          description: {
            label: "Descripción",
            placeholder: "Breve descripción de la habilidad",
          },
          systemPrompt: {
            label: "Prompt del sistema",
            placeholder: "Defina cómo se comporta la habilidad...",
          },
          category: {
            label: "Categoría",
          },
        },
        createCategory: "Crear categoría",
        cancel: "Cancelar",
        create: "Crear habilidad",
      },
      addCategoryDialog: {
        title: "Crear categoría",
        fields: {
          name: {
            label: "Categoría Nombre",
            placeholder: "Escribe el nombre de la categoría",
          },
          icon: {
            label: "Icono (emoji)",
            placeholder: "📁",
          },
        },
        cancel: "Cancelar",
        create: "Crear categoría",
      },
    },
  },
  actions: {
    newChatInFolder: "Nuevo chat en carpeta",
    newFolder: "Nueva carpeta",
    deleteFolder: "Suprimir carpeta",
    deleteMessage: "Borrar el mensaje",
    deleteThisMessage: "Suprímase este mensaje",
    searchEnabled: "Búsqueda habilitada",
    searchDisabled: "Búsqueda de personas discapacitadas",
    answerAsAI: "Responder como modelo de IA",
    retry: "Reintentar con otro modelo o habilidad",
    branch: "Conversación de rama de aquí",
    editMessage: "Editar mensaje",
    stopAudio: "Para la reproducción de audio",
    playAudio: "Reproducción audio",
    copyContent: "Copiado para el portapapeles",
  },
  dialogs: {
    searchAndCreate: "Buscar y Crear",
    deleteChat: 'Eliminar el chat " {{title}} "?',
    deleteFolderConfirm:
      'Eliminar la carpeta " {{name}}" y mover {{count}} chat(s) a General?',
  },
  views: {
    linearView: "Vista lineal (estilo ChatGPT)",
    threadedView: "Vista empuje (estilo Reddit/ Discord)",
    flatView: "Vista plana (4chan estilo)",
    debugView: "Vista de la depuración (con los impulsos del sistema)",
  },

  screenshot: {
    capturing: "Capturando...",
    capture: "Capture Captura de Pantalla",
    failed: "No se pudo capturar la pantalla",
    failedWithMessage: "No se pudo capturar la pantalla: {{message}}",
    tryAgain: "No se pudo capturar la pantalla. Inténtalo de nuevo.",
    noMessages:
      "No se encontró el área de mensajes. Asegúrate de tener mensajes en el chat.",
    quotaExceeded:
      "La cuota de almacenamiento superó. Captura de pantalla es demasiado grande.",
    canvasError: "No se pudo convertir la captura a imagen.",
  },
  errors: {
    noResponse:
      "No se recibió respuesta de la IA. La solicitud terminó pero volvió vacía. Inténtalo de nuevo.",
    noStream: "Failed to stream response: No hay lector disponible",
    saveFailed: "No se pudo guardar la edición",
    branchFailed: "No se pudo ramificar",
    retryFailed: "No se pudo reintentar",
    answerFailed: "No contestado",
    deleteFailed: "Fallado para eliminar",
  },
  errorTypes: {
    streamError: "Error de secuencia",
  },
  hooks: {
    stt: {
      "endpoint-not-available": "Servicio de voz a texto no disponible",
      "failed-to-start": "Falló para empezar a grabar",
      "permission-denied":
        "Acceso al micrófono bloqueado. Permitir el micrófono en la configuración de su navegador y volver a cargar la página.",
      "permission-denied-ios":
        "El micrófono está bloqueado. Ir a Ajustes → Safari → El micrófono y permitir el acceso para este sitio.",
      "permission-denied-ios-in-app":
        "El micrófono está bloqueado en este navegador integrado. Abre esta página en Safari para usar la entrada de voz.",
      "permission-denied-android-in-app":
        "El micrófono está bloqueado en este navegador integrado. Abre esta página en Chrome para usar la entrada de voz.",
      "permission-denied-android":
        "El micrófono está bloqueado. Pulse el icono de bloqueo en la barra de direcciones → Ajustes del sitio → Micrófono → Permitir.",
      "permission-denied-mac":
        "El micrófono está bloqueado. Configuración de sistema abierto → Privacidad y Seguridad → Micrófono y habilitar su navegador.",
      "permission-dismissed":
        "El micrófono está cerrado. Toque el micrófono de nuevo y elija Permitir.",
      "permission-denied-site":
        "Micrófono bloqueado para este sitio. Haz clic en el icono a la izquierda de la barra de direcciones → Micrófono → Permitir, y vuelve a intentarlo.",
      "permission-denied-windows":
        "El micrófono está bloqueado. Abrir configuración → Privacidad → Micrófono y asegúrese de que su navegador está permitido.",
      "no-microphone":
        "No hay micrófono encontrado. Conectar un micrófono o un auricular e intentarlo de nuevo.",
      "microphone-in-use":
        "El navegador no pudo activar el micrófono. Revisa los permisos del micrófono en el navegador y en los ajustes del dispositivo, cierra las aplicaciones que lo estén usando e inténtalo de nuevo.",
      "not-supported":
        "Su navegador no admite el acceso al micrófono. Prueba Chrome, Firefox o Safari.",
      "transcription-failed": "No se pudo transcribir el audio",
      "microphone-silent":
        "Tu micrófono solo envía silencio. Comprueba que no esté silenciado y que el sistema permita usarlo a este navegador.",
      "audio-not-captured":
        "No se pudo grabar el audio. Comprueba el micrófono y vuelve a grabar.",
      "audio-too-short":
        "Grabando demasiado corto. Sostenga el micrófono y hable con claridad, luego inténtelo de nuevo.",
    },
    tts: {
      "endpoint-not-available": "Servicio de texto a voz no disponible",
      "failed-to-play": "No se pudo reproducir el audio",
      "sound-ready": "El audio está listo",
      "tap-speaker-again":
        "Tu navegador no lo ha iniciado. Toca otra vez el altavoz para escucharlo.",
      "conversion-failed": "La conversión TTS falló",
      "failed-to-generate": "No se pudo generar el audio",
    },
  },
  timestamp: {
    justNow: "ahora",
    minutesAgo: "hace {{count}} min",
    hoursAgo: "hace {{count}} h",
    daysAgo: "hace {{count}} d",
  },
  post: {
    number: "N.º {{number}}",
    title: "Chat",
    description: "Interfaz de chat",
  },
  modelUtilities: {
    adultExplicit: "Contenido explícito para adultos",
    adultImplied: "Contenido sugerente para adultos",
    analysis: "Análisis",
    chat: "Chat",
    coding: "Programación",
    conspiracy: "Teorías de conspiración",
    controversial: "Temas controvertidos",
    creative: "Escritura creativa",
    fast: "Rápido",
    harmful: "Contenido potencialmente dañino",
    illegalInfo: "Información sobre actividades ilegales",
    imageGen: "Generación de imágenes",
    legacy: "Modelos anteriores",
    medicalAdvice: "Consejos médicos",
    offensiveLanguage: "Lenguaje ofensivo",
    politicalLeft: "Posturas políticas de izquierda",
    politicalRight: "Posturas políticas de derecha",
    reasoning: "Razonamiento avanzado",
    roleplay: "Juego de rol",
    roleplayDark: "Juego de rol con temas oscuros",
    smart: "Inteligente",
    uncensored: "Sin censura",
    violence: "Violencia",
    vision: "Visión",
  },
  input: {
    attachments: {
      uploadFile: "Adjuntar archivos",
      attachedFiles: "Archivos adjuntos",
      addMore: "Añadir más",
    },
  },
};
