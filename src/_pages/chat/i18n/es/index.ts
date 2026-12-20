import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  components: {
    sidebar: {
      login: "Iniciar sesión",
      logout: "Cerrar sesión",
    },
  },
  common: {
    newChat: "Nueva conversación",
    newPrivateChat: "Conversación privada",
    newSharedChat: "Conversación compartida",
    newPublicChat: "Conversación pública",
    newIncognitoChat: "Conversación de incógnito",
    newPrivateFolder: "Nueva carpeta privada",
    newSharedFolder: "Nueva carpeta compartida",
    newPublicFolder: "Nueva carpeta pública",
    newIncognitoFolder: "Nueva carpeta de incógnito",
    createNewPrivateFolder: "Crear nueva carpeta privada",
    createNewSharedFolder: "Crear nueva carpeta compartida",
    createNewPublicFolder: "Crear nueva carpeta pública",
    createNewIncognitoFolder: "Crear nueva carpeta de incógnito",
    privateChats: "Hilos privados",
    sharedChats: "Hilos compartidos",
    publicChats: "Hilos públicos 1A",
    incognitoChats: "Hilos de incógnito",
    cronChats: "Hilos en segundo plano",
    backgroundChats: "Segundo plano",
    remoteChats: "Remoto",
    search: "Buscar",
    delete: "Eliminar",
    cancel: "Cancelar",
    save: "Guardar",
    send: "Enviar",
    sending: "Enviando…",
    edit: "Editar",
    settings: "Configuración",
    toggleSidebar: "Mostrar u ocultar la barra lateral",
    lightMode: "Modo claro",
    darkMode: "Modo oscuro",
    searchPlaceholder: "Buscar...",
    searchThreadsPlaceholder: "Buscar hilos...",
    searchResults: "Resultados de búsqueda ({{count}})",
    noChatsFound: "No se encontraron chats",
    noThreadsFound: "No se encontraron hilos",
    enableTTSAutoplay: "Activar lectura automática (TTS)",
    disableTTSAutoplay: "Desactivar lectura automática (TTS)",
    closeSidebar: "Cerrar barra lateral",
    close: "Cerrar",
    showMore: "Mostrar más",
    showLess: "Mostrar menos",
    viewFullThread: "Ver la conversación completa",
    viewAllThreads: "Ver todos los hilos",
    backToChat: "Volver al chat",
    language: "Idioma",
    loginRequired:
      "Inicia sesión para usar carpetas persistentes. Usa el modo incógnito para chats anónimos.",

    // Copy Button
    copyButton: {
      copyToClipboard: "Copiar al portapapeles",
      copied: "¡Copiado!",
      copyAsMarkdown: "Copiar como Markdown",
      copyAsText: "Copiar como texto",
    },

    // Assistant Message Actions
    assistantMessageActions: {
      stopAudio: "Detener reproducción de audio",
      playAudio: "Reproducir audio (+{{cost}} créditos)",
      cancelLoading: "Cancelar carga",
      answerAsAI: "Responder como modelo de IA",
      deleteMessage: "Eliminar mensaje",
      actualCostUsed: "Créditos reales utilizados para este mensaje",
      tokensUsed: "Total de tokens usados",
      credits: "créditos",
      tokens: "tokens",
    },

    // User Message Actions
    userMessageActions: {
      branch: "Ramificar conversación desde aquí",
      retry: "Reintentar con otro modelo o habilidad",
      deleteMessage: "Eliminar mensaje",
    },

    // View Mode Toggle
    viewModeToggle: {
      linearView: "Vista lineal (estilo ChatGPT)",
      threadedView: "Vista en hilos (estilo Reddit/Discord)",
      flatView: "Vista plana (estilo 4chan)",
      debugView: "Vista de depuración (con prompts de sistema)",
    },

    // Search Modal
    searchModal: {
      searchAndCreate: "Buscar y crear",
      newChat: "Nuevo chat",
      searchThreadsPlaceholder: "Buscar hilos...",
      noThreadsFound: "No se encontraron hilos",
    },

    // Selector
    selector: {
      country: "País",
      language: "Idioma",
    },
  },

  aiTools: {
    modal: {
      title: "Herramientas de IA",
      description:
        "Normalmente no necesitas gestionar herramientas. Con la ayuda activada, la IA puede llamar a cualquiera bajo demanda. Fija herramientas aquí solo si quieres que estén siempre en contexto.",
      searchPlaceholder: "Buscar herramientas...",
      loading: "Cargando herramientas...",
      noToolsFound: "Ninguna herramienta coincide con tu búsqueda",
      noToolsAvailable: "No hay herramientas de IA disponibles",
      expandAll: "Expandir todo",
      collapseAll: "Contraer todo",
      selectAll: "Seleccionar todo",
      deselectAll: "Deseleccionar todo",
      enableAll: "Activar todo",
      resetToDefault: "Restablecer valores predeterminados",
      stats: "{{enabled}} de {{total}} herramientas fijadas",
      aliases: "Alias",
      requireConfirmation: "Pedir confirmación antes de usar",
      activeLabel: "fijada",
      enabledLabel: "permitida",
      totalLabel: "total",
      activeTooltip:
        "Las herramientas fijadas están siempre en contexto. La IA las ve en cada turno",
      enabledTooltip:
        "Las herramientas permitidas pueden llamarse bajo demanda cuando la ayuda está activada",
      legendActive: "Siempre en contexto (fijada)",
      legendConfirm: "Pide confirmación antes de ejecutarse",
      activeOn: "Fijada: siempre en contexto. Clic para desfijar",
      activeOff:
        "Sin fijar: la IA puede llamarla bajo demanda. Clic para fijar",
      confirmOn: "Pide confirmación. Clic para desactivar",
      confirmOff: "Se ejecuta automáticamente. Clic para pedir confirmación",
    },
  },

  confirmations: {
    deleteMessage: "¿Quieres eliminar este mensaje?",
  },

  iconSelector: {
    tabs: {
      library: "Biblioteca de iconos",
      emoji: "Unicode/Emoji",
    },
    emojiTab: {
      label: "Introduce un emoji o carácter Unicode",
      placeholder: "🤖 o cualquier texto",
      apply: "Aplicar",
      currentIcon: "Icono actual:",
      commonEmojis: "Emojis comunes:",
    },
  },

  createSkill: {
    title: "Crear una habilidad personalizada",
    description:
      "Diseña tu propia habilidad de IA con personalidad, experiencia y comportamiento a medida.",
    icon: "Icono",
    name: "Nombre",
    namePlaceholder: "p. ej., Revisor de código",
    descriptionLabel: "Descripción",
    descriptionPlaceholder: "Breve descripción de lo que hace esta habilidad",
    category: "Categoría",
    selectCategory: "Elige una categoría",
    systemPrompt: "Prompt del sistema",
    systemPromptPlaceholder:
      "Define cómo debe comportarse esta habilidad. Especifica su personalidad, conocimientos y estilo de respuesta.",
    voice: "Voz",
    voicePlaceholder: "Elige una voz para texto a voz",
    create: "Crear habilidad",
    creating: "Creando...",
    charCount: "{{current}} / {{max}}",
    errors: {
      nameRequired: "Introduce un nombre",
      descriptionRequired: "Introduce una descripción",
      systemPromptRequired: "Introduce un prompt de sistema",
      createFailed: "No se pudo crear la habilidad. Inténtalo de nuevo.",
    },
  },

  voice: {
    male: "Hombre",
    female: "Mujer",
  },

  editSkill: {
    title: "Editar como habilidad personalizada",
    description:
      "Crea una habilidad personalizada a partir de esta. Puedes modificar cualquier ajuste.",
    loginRequired:
      "Inicia sesión para crear y editar habilidades personalizadas. Se guardan en tu cuenta.",
    name: "Nombre",
    namePlaceholder: "Nombre de la habilidad personalizada",
    descriptionLabel: "Descripción",
    descriptionPlaceholder: "¿Qué hace esta habilidad?",
    category: "Categoría",
    icon: "Icono",
    voice: "Voz",
    voicePlaceholder: "Elige una voz",
    preferredModel: "Modelo preferido",
    preferredModelPlaceholder: "Modelo preferido opcional",
    systemPrompt: "Prompt del sistema",
    systemPromptPlaceholder: "Define el comportamiento de la habilidad...",
    save: "Guardar como personalizada",
    saveAsCopy: "Guardar como copia",
    saving: "Creando...",
    cancel: "Cancelar",
    login: "Inicia sesión para editar",
    signup: "Regístrate para editar",
  },

  userProfile: {
    postCount: "{{count}} publicación",
    postCount_other: "{{count}} publicaciones",
    recentPosts: "Publicaciones recientes",
    noPostsYet: "Aún no hay publicaciones",

    // Flat Message View
    flatMessageView: {
      deleteThisMessage: "Eliminar este mensaje",
    },
  },
  credits: {
    balance: "Créditos",
    credit: "{{count}} crédito",
    credits: "{{count}} créditos",
    freeCredit: "{{count}} crédito gratis",
    freeCredits: "{{count}} créditos gratis",
    expiringCredit: "{{count}} crédito que caduca",
    expiringCredits: "{{count}} créditos que caducan",
    permanentCredit: "{{count}} crédito permanente",
    permanentCredits: "{{count}} créditos permanentes",
    expiresOn: "Caduca el {{date}}",
    expiresAt: "Caduca",
    buyMore: "Comprar créditos",
    viewDetails: "Detalles",
    breakdown: "Desglose de créditos",
    approximateCost:
      "Coste aproximado según {{inputTokens}} tokens de entrada y {{outputTokens}} de salida. El coste real puede variar.",
    navigation: {
      profile: "Perfil",
      subscription: "Suscripción y créditos",
      referral: "Programa de referidos",
      about: "Acerca de",
      help: "Ayuda",
    },
  },
  actions: {
    newChatInFolder: "Nuevo chat en carpeta",
    newFolder: "Nueva carpeta",
    deleteFolder: "Eliminar carpeta",
    deleteMessage: "Eliminar mensaje",
    deleteThisMessage: "Eliminar este mensaje",
    searchEnabled: "Búsqueda activada",
    searchDisabled: "Búsqueda desactivada",
    answerAsAI: "Responder como modelo de IA",
    retry: "Reintentar con otro modelo o habilidad",
    branch: "Ramificar conversación desde aquí",
    editMessage: "Editar mensaje",
    stopAudio: "Detener reproducción de audio",
    playAudio: "Reproducir audio",
    copyContent: "Copiar al portapapeles",
    rename: "Cambiar nombre",
    pin: "Fijar arriba",
    unpin: "Dejar de fijar",
    archive: "Archivar",
    unarchive: "Desarchivar",
    moveToFolder: "Mover a una carpeta",
    unfiled: "Sin carpeta",
    noFoldersAvailable: "No hay carpetas disponibles",
    stopGeneration: "Detener generación",
    cancellingGeneration: "Cancelando...",
    sendMessage: "Enviar mensaje",
    shareThread: "Compartir conversación",
    manageSharing: "Gestionar el acceso",
  },
  chatInterface: {
    chatPrefix: "chat",
    chatConversation: "chat-conversation",
  },
  input: {
    placeholder: "Escribe tu mensaje...",
    imagePlaceholder: "Describe la imagen que quieres generar...",
    audioPlaceholder: "Describe la música o el sonido que quieres generar...",
    noPermission: "No tienes permiso para enviar mensajes",
    noPostPermission: "No tienes permiso para publicar mensajes en este hilo",
    noCreateThreadPermission:
      "No tienes permiso para crear hilos en esta carpeta",
    noCreateThreadPermissionInRootFolder:
      "No tienes permiso para crear hilos en esta carpeta. Inicia sesión o elige una subcarpeta.",
    keyboardShortcuts: {
      press: "Pulsa",
      enter: "Intro",
      toSend: "para enviar",
      shiftEnter: "Shift+Enter",
      forNewLine: "para nueva línea",
      ctrlV: "Ctrl+V",
      pasteFilesSeparator: "·",
      orPasteFiles: "para pegar archivos",
    },
    speechInput: {
      stopRecording: "Detener grabación",
      processing: "Procesando…",
      startVoiceInput: "Iniciar entrada de voz (+{{cost}} créditos/min)",
      recordingClickToStop: "Grabando... Clic para detener",
      transcribing: "Transcribiendo...",
    },
    attachments: {
      uploadFile: "Adjuntar archivos",
      attachedFiles: "Archivos adjuntos",
      addMore: "Añadir más",
      removeFile: "Quitar archivo",
      fileTooLarge: "El archivo es demasiado grande (máx. 10 MB)",
      invalidFileType: "Tipo de archivo no válido",
      uploadError: "No se pudo subir el archivo",
    },
  },
  imageGen: {
    sizeSquare: "Cuadrado 1024×1024",
    sizeLandscape: "Horizontal 1792×1024",
    sizePortrait: "Vertical 1024×1792",
    qualityStandard: "Estándar",
    qualityHD: "HD",
  },
  audioGen: {
    durationShort: "~8s",
    durationMedium: "~20s",
    durationLong: "~30s",
  },
  modelSelector: {
    placeholder: "Seleccionar modelo",
    addNewLabel: "Agregar modelo personalizado",
    costFree: "Gratis",
    costCredits: "{{count}} crédito/msg",
    costCreditsPlural: "{{count}} créditos/msg",
    tooltip: "{{provider}}: {{name}} ({{cost}})",
    // New hybrid mode translations
    whatDoYouNeed: "¿Qué necesitas?",
    tuneIt: "Ajustar",
    recommended: "Recomendado",
    alsoGood: "También buena opción",
    helpMeChoose: "Ayúdame a elegir",
    useThis: "Usar este",
    quality: "Calidad",
    speedLabel: "Velocidad",
    // Task pills
    tasks: {
      code: "Código",
      write: "Escribir",
      chat: "Chat",
      think: "Razonar",
      create: "Crear",
      unfiltered: "Sin censura",
    },
    // Tuning toggles
    effort: "Esfuerzo",
    "effort.simple": "Simple",
    "effort.regular": "Normal",
    "effort.complex": "Complejo",
    speed: "Velocidad",
    "speed.fast": "Rápido",
    "speed.balanced": "Equilibrado",
    "speed.thorough": "A fondo",
    content: "Contenido",
    "content.normal": "Normal",
    "content.sensitive": "Sensible",
    "content.adult": "Adulto",
    // Wizard mode
    wizard: {
      title: "Ayúdame a elegir",
      whatWorking: "¿En qué estás trabajando?",
      contentType: "¿Incluye contenido para adultos?",
      whatMatters: "¿Qué es lo que más te importa?",
      hereIsMyPick: "Aquí está mi recomendación:",
      options: {
        code: "Escribir código",
        write: "Escribir texto o contenido",
        chat: "Solo charlar o hacer preguntas",
        think: "Algo que necesita pensamiento profundo",
        create: "Trabajo creativo",
        unfiltered: "Sin censura / contenido para adultos",
        safeContent: "Mantenlo seguro (modelos estándar)",
        adultContent: "Sí, contenido para adultos (modelos sin censura)",
        speed: "Velocidad",
        speedDesc: "Quiero respuestas rápidas",
        cost: "Coste",
        costDesc: "Que sea barato o gratis",
        quality: "Calidad",
        qualityDesc: "Dame el mejor resultado",
        balanced: "Equilibrado",
        balancedDesc: "Un poco de todo",
      },
    },
    addDialog: {
      title: "Agregar modelo personalizado",
      fields: {
        modelName: {
          label: "Nombre del modelo",
          placeholder: "p. ej., GPT-4 Turbo",
        },
        provider: {
          label: "Proveedor",
          placeholder: "p. ej., OpenAI",
        },
        apiDocs: {
          label: "URL de documentación de la API",
        },
        modelId: {
          label: "ID del modelo",
          placeholder: "p. ej., gpt-4-turbo",
        },
      },
      cancel: "Cancelar",
      add: "Agregar modelo",
    },
  },
  characterSelector: {
    placeholder: "Seleccionar habilidad",
    addNewLabel: "Crear una habilidad personalizada",
    defaultIcon: "✨",
    grouping: {
      bySource: "Por origen",
      byCategory: "Por categoría",
      sourceLabels: {
        builtIn: "Integradas",
        my: "Mis habilidades",
        community: "Comunidad",
      },
      sourceIcons: {
        builtIn: "🏢",
        my: "👤",
        community: "🌐",
      },
      defaultCategory: "General",
      defaultCategoryIcon: "🤖",
    },
    addCategoryDialog: {
      title: "Crear categoría",
      fields: {
        name: {
          label: "Nombre de la categoría",
          placeholder: "p. ej., Negocios, Juegos, etc.",
        },
        icon: {
          label: "Icono (emoji)",
          placeholder: "📁",
        },
      },
      cancel: "Cancelar",
      create: "Crear",
    },
    addDialog: {
      title: "Crear una habilidad personalizada",
      createCategory: "+ Nueva categoría",
      fields: {
        name: {
          label: "Nombre",
          placeholder: "p. ej., Revisor de código",
        },
        icon: {
          label: "Icono (emoji)",
          placeholder: "✨",
        },
        description: {
          label: "Descripción",
          placeholder: "Breve descripción de la habilidad",
        },
        systemPrompt: {
          label: "Prompt del sistema",
          placeholder: "Eres un...",
        },
        category: {
          label: "Categoría",
        },
        suggestedPrompts: {
          label: "Prompts sugeridos (opcional)",
          description: "Añade hasta 4 prompts sugeridos para esta habilidad",
          placeholder: "Prompt {{number}}",
        },
      },
      cancel: "Cancelar",
      create: "Crear habilidad",
    },
  },
  toolsButton: {
    title: "Configurar herramientas de IA",
    tools: "Herramientas",
  },
  combinedSelector: {
    tabs: {
      quick: "Rápido",
      skill: "Habilidad",
      model: "Modelo",
    },
    current: "Actual",
    favoriteSkills: "Habilidades favoritas",
    favoriteModels: "Modelos favoritos",
    showAll: "Mostrar todo",
    selectModel: "Seleccionar modelo",
    forSkill: "para {{character}}",
    recommended: "Recomendado",
    favorites: "Favoritos",
    all: "Todos",
    noFavorites:
      "Aún no hay favoritos. Marca algunos con estrella para añadirlos aquí.",
    noModels: "No hay modelos disponibles",
    filteredBySkill:
      "Mostrando {{compatible}} de {{total}} modelos (filtrados por habilidad)",
    selectSkill: "Seleccionar habilidad",
    allSkills: "Todos",
  },
  selector: {
    noResults: "No se encontraron resultados",
    tabs: {
      quick: "Rápido",
      characters: "Habilidades",
      build: "Configurar",
      favorites: "Mis favoritos",
      browse: "Explorar habilidades",
    },
    tiers: {
      quick: "Rápido",
      smart: "Inteligente",
      best: "Mejor",
    },
    price: {
      free: "GRATIS",
      smart: "3-8cr",
      best: "10-20cr",
    },
    content: "Contenido",
    contentLevels: {
      safe: "Seguro",
      open: "Abierto",
      unlim: "Sin filtro",
    },
    free: "Gratis",
    favorites: "Favoritos",
    suggested: "Sugerido",
    noFavorites: "Aún no hay favoritos",
    noFavoritesHint: "Guarda tus habilidades habituales para acceder rápido",
    browseAllSkills: "Explorar todas las habilidades...",
    customSetup: "Configuración personalizada...",
    selectSkill: "Seleccionar habilidad",
    modelCreditDisplay: {
      tokenBased: {
        header: "Costo por mensaje",
        costRangeLabel: "Rango habitual:",
        costRangeValue: "De {{min}} a {{max}} créditos",
        examplesLabel: "Ejemplos:",
        examples: {
          short: "Conversación corta",
          medium: "Conversación de longitud media",
          long: "Conversación larga",
        },
        triggersCompacting: "⚡ Activa el resumen",
        tokensCount: "{{count}} tokens",
        explanation:
          "La IA procesa todo el historial de la conversación con cada mensaje. Las conversaciones más largas cuestan más porque hay más contexto que procesar.",
        compactingLabel: "✨ Resumen automático:",
        compactingExplanation:
          " Al llegar a {{threshold}} tokens, resumimos los mensajes anteriores para reducir el costo y conservar el contexto.",
      },
      fixed: {
        title: "Precios de {{model}}",
        freeDescription: "Este modelo es gratis y no consume créditos.",
        fixedDescription:
          "El modelo tiene un costo fijo por mensaje, independientemente de su longitud.",
        costPerMessage: "Costo por mensaje:",
        freeExplanation: "Usa este modelo gratis y sin límites.",
        freeHighlight: "Úsalo para hacer pruebas y experimentar.",
        simpleLabel: "Precio fijo:",
        simpleExplanation:
          " Todos los mensajes cuestan lo mismo, sean cortos o largos. No hace falta contar tokens.",
      },
      creditValue: "1 crédito = {{value}}",
    },
    all: "Todos",
    buildMode: "Modo configuración",
    forSkill: "para {{character}}",
    intelligence: "Inteligencia",
    contentLevel: "Nivel de contenido",
    speed: "Velocidad",
    any: "Cualquiera",
    result: "Resultado",
    bestMatch: "Mejor opción para tu configuración",
    useRecommended: "Usar recomendado: {{model}}",
    filteredBySettings: "Mostrando {{filtered}} de {{total}} modelos",
    recommended: "Recomendado",
    noModels: "Ningún modelo coincide con tus filtros",
    currentConfig: "Chateando ahora con",
    switchModel: "Cambiar modelo",
    keepsConversation: "(mantiene la conversación)",
    switchSkill: "Cambiar habilidad",
    startsNewChat: "(inicia un chat nuevo)",
    start: "Empezar",
    addFav: "Añadir",
    searchSkills: "Buscar habilidades...",
    noSkillsFound: "No se encontraron habilidades",
    createCustom: "Crear habilidad personalizada",
    skill: "Habilidad",
    savePreset: "Guardar",
    perMessage: "por mensaje",
    compatibleModels: "{{count}} modelos compatibles",
    categories: {
      companions: "Compañeros",
      assistants: "Asistentes",
      coding: "Programación",
      creative: "Creativo",
      writing: "Escritura",
      roleplay: "Juego de rol",
      analysis: "Análisis",
      education: "Educación",
      controversial: "Polémico",
      custom: "Personalizado",
    },
    // v20 additions
    active: "Activo",
    addFavorite: "Añadir favorito",
    settings: "Configuración",
    noModel: "No se ha seleccionado ningún modelo",
    model: "Modelo",
    autoSelect: "Selección basada en filtros",
    manualSelect: "Escoge manualmente...",
    best: "MEJOR",
    bestForFilter: "Ideal para este filtro",
    setupRequired: "Requiere configuración",
    providerUnconfigured: "Falta configurar la clave API del proveedor",
    addEnvKey: "Añadir a .env",
    noMatchingModels: "Ningún modelo coincide con tus filtros",
    noModelsWarning:
      "Ningún modelo coincide con estos filtros. Ajusta la configuración para continuar.",
    allModelsCount: "{{count}} modelos disponibles",
    filteredModelsCount: "{{count}} modelos coinciden",
    showAllModels: "Mostrar los {{count}} modelos",
    showFiltered: "Mostrar solo los resultados filtrados",
    showLegacyModels_one: "Mostrar {{count}} modelo anterior",
    showLegacyModels_other: "Mostrar {{count}} modelos anteriores",
    applyChanges: "Aplicar cambios",
    thisChatOnly: "Solo este chat (temporal)",
    saveToPreset: 'Guardar en "{{name}}"',
    saveAsNew: "Guardar como nuevo favorito...",
    cancel: "Cancelar",
    apply: "Aplicar",
    contentFilter: "Contenido",
    maxPrice: "Precio máximo",
    creditsExact: "{{cost}} créditos",
    creditsSingle: "1 crédito",
    searchResults: "{{count}} resultados",
    defaults: "Predeterminados",
    customize: "Personalizar",
    addWithDefaults: "Añadir con predeterminados",
    seeAll: "Ver todos",
    back: "Atrás",
    use: "Usar",
    editSettings: "Editar configuración",
    editModelSettings: "Editar configuración del modelo",
    modelOnly: "Solo modelo",
    yourSetups: "Tus configuraciones",
    setup: "Configuración inicial",
    delete: "Eliminar",
    editSkill: "Editar como habilidad personalizada",
    switchSkillBtn: "Cambiar habilidad",
    editSkillBtn: "Editar habilidad",
    autoSelectedModel: "Según los filtros:",
    manualSelectedModel: "Seleccionado:",
    skillSelectedModel: "Modelo de la habilidad:",
    selectModelBelow: "Selecciona un modelo de la lista",
    chooseYourPath: "Elige tu camino",
    twoWaysToChat: "Dos formas flexibles de empezar a chatear",
    directModels: "Acceso directo a modelos",
    directModelsDesc:
      "Configura filtros o elige manualmente entre {{count}} modelos. Control total sobre la selección de IA.",
    skillPresets: "Preajustes de habilidades",
    characterPresetsDesc:
      "Elige una habilidad abajo. Cada una trae ajustes optimizados que puedes personalizar en cualquier momento.",
    startWithDirectModels: "Empezar con modelos directos",
    orBrowsePresets: "O explora los preajustes de habilidades abajo",
    loading: "Cargando...",
    noModelsMatch: "Ningún modelo coincide",
    adjustFiltersMessage:
      "Ajusta los filtros para encontrar modelos disponibles",
    auto: "Automático",
    manual: "Manual",
    showLess: "Mostrar menos",
    showMore: "Mostrar {{count}} más",
    applyOnce: "Aplicar una vez",
    saveChanges: "Guardar cambios",
    useOnce: "Usar una vez",
    saveAsDefault: "Añadir a favoritos",
    deleteSetup: "Eliminar configuración",
    skillSetup: "Configuración de la habilidad",
    separator: " • ",
    sortBy: "Ordenar por",
    // UX improvements v21
    mySetups: "Mis configuraciones",
    addNew: "Añadir nuevo",
    noSetupsTitle: "Aún no hay configuraciones",
    noSetupsDescription:
      "Crea tu primera configuración de habilidad de IA para empezar",
    getStarted: "Empezar",
    currentModel: "Modelo actual",
    modelSelection: "Selección de modelo",
    autoMode: "Selección automática",
    manualMode: "Selección manual",
    skillMode: "Predeterminado de la habilidad",
    autoModeDescription:
      "Elige automáticamente el mejor modelo según tus preferencias",
    manualModeDescription: "Elige el modelo que quieras",
    characterBasedModeDescription:
      "Usa el modelo para el que se diseñó esta habilidad",
    customizeSettings: "Personalizar los ajustes antes de añadir",
    useNow: "Usar ahora",
    browseAll: "Explorar todas las habilidades",
    add: "Añadir",
    // v22 UX improvements
    quickSwitch: "Cambio rápido",
    switchTo: "Cambiar a esta configuración",
    adjustSettings: "Ajustar configuración",
    addAnotherSetup: "Añadir otra configuración",
    comingSoon: "Próximamente",
    // Skill requirements
    requirements: {
      skillConflict: "Conflicto de habilidades",
      max: "Máximo",
      min: "Mínimo",
      tooHigh: "Demasiado alto",
      tooLow: "Demasiado bajo",
      intelligenceTooLow: "Inteligencia demasiado baja (mín.: {{min}})",
      intelligenceTooHigh: "Inteligencia demasiado alta (máx.: {{max}})",
      contentTooLow: "Nivel de contenido demasiado bajo (mín.: {{min}})",
      contentTooHigh: "Nivel de contenido demasiado alto (máx.: {{max}})",
      allMet: "Cumple todos los requisitos",
      violations: "{{count}} requisitos incumplidos",
    },
    // Skill switch modal
    characterSwitchModal: {
      title: "Cambiar habilidad",
      description:
        "Cambiar a una habilidad diferente sin perder la configuración",
      searchPlaceholder: "Buscar habilidades...",
      noResults: "No se encontraron habilidades",
      keepSettings: "Mantener la configuración actual del modelo",
      keepSettingsDesc:
        "Usa tus filtros actuales de inteligencia, precio y contenido con la nueva habilidad",
      cancel: "Cancelar",
      confirm: "Cambiar habilidad",
    },
  },
  onboarding: {
    back: "Atrás",
    // Screen 1: Welcome
    welcome: {
      title: "Piensa en nosotros como tu equipo de IA.",
      line1:
        "Un compañero para conversar cada día. Elige un especialista cuando necesites programar, investigar o escribir.",
      line2: "El mismo chat. Cambias cuando importa. En segundos.",
      line3: "Vamos a ponerte en marcha en menos de un minuto.",
      continue: "Empezar",
    },
    // Screen 2: Guest warning (logged-out users only)
    guest: {
      title: "Estás navegando como invitado",
      line1:
        "Tu configuración, compañero e historial de chat se guardan solo en este dispositivo.",
      line2:
        "Inicia sesión para mantener todo sincronizado entre dispositivos y proteger tu configuración.",
      signIn: "Iniciar sesión / Crear cuenta",
      continueAnyway: "Continuar como invitado",
      note: "Puedes iniciar sesión más tarde desde el menú en cualquier momento.",
    },
    // Screen 3: Companion + Budget
    companion: {
      title: "Elige a tu compañero",
      subtitle: "Tu compañero principal de chat para el día a día",
      budgetTitle: "¿Qué nivel de capacidad quieres en tu IA?",
      budgetSubtitle: "Puedes cambiarlo cuando quieras en la configuración",
      next: "Siguiente",
      selectFirst: "Elige un compañero para continuar",
      budget: {
        smart: {
          label: "Inteligente",
          desc: "Rápido, eficiente y resolutivo en casi todo",
        },
        brilliant: {
          label: "Brillante",
          desc: "La mejor calidad: excelente para preguntas complejas, escritura y análisis",
        },
        max: {
          label: "Máximo",
          desc: "Nuestro razonamiento más potente para las preguntas que más importan.",
        },
      },
    },
    // Screen 4: Use-cases
    usecases: {
      title: "¿Para qué lo vas a usar sobre todo?",
      subtitle:
        "Añadiremos automáticamente los especialistas adecuados a tu equipo de IA.",
      saving: "Preparando...",
      start: "Empezar a chatear",
      skip: "Omitir: lo configuro luego",
      coding: {
        label: "Programación y tecnología",
        hint: "Vibe Coder, Coder",
      },
      research: {
        label: "Investigación y análisis",
        hint: "Researcher, Data Analyst",
      },
      writing: {
        label: "Escritura y edición",
        hint: "Escritor, Editor",
      },
      business: {
        label: "Negocios y estrategia",
        hint: "Business Advisor, Product Manager",
      },
      learning: {
        label: "Aprender y estudiar",
        hint: "Tutor, Interlocutor Socrático",
      },
      chat: {
        label: "Solo chatear",
        hint: "Con tu compañero basta",
      },
    },
    // Companion personalities (kept for skills i18n)
    thea: {
      tagline: "Cercano y sabio",
      description: "Como un buen amigo que te entiende de verdad.",
    },
    hermes: {
      tagline: "Audaz y directo",
      description: "Como un entrenador que saca lo mejor de ti.",
    },
    // Legacy keys (for backwards compat)
    startChatting: "Empezar a chatear",
    canChangeLater: "Siempre puedes cambiar esto más adelante",
  },
  categories: {
    companion: "Compañeros",
    assistant: "Asistentes",
    coding: "Programación",
    writing: "Escritura",
    analysis: "Análisis",
    roleplay: "Juego de rol",
    creative: "Creativo",
    education: "Educación",
    controversial: "Polémico",
    custom: "Personalizado",
  },
  selectorBase: {
    favorites: "Favoritos",
    recommended: "Recomendado",
    others: "Otros",
    searchPlaceholder: "Buscar {{item}}...",
    toggleFavorite: "Marcar o quitar favorito",
    noFavorites:
      'Aún no hay favoritos. Haz clic en "Mostrar todo" para añadir algunos.',
    noRecommended: "No hay opciones recomendadas.",
    showAll: "Mostrar todo",
    groupByProvider: "Agrupar por proveedor",
    groupByUtility: "Agrupar por uso",
    sortAZ: "Ordenar A-Z",
    sortZA: "Ordenar Z-A",
  },
  dialogs: {
    searchAndCreate: "Buscar y crear",
    deleteChat: '¿Eliminar el chat "{{title}}"?',
    deleteFolderConfirm:
      '¿Eliminar la carpeta "{{name}}" y mover {{count}} chat(s) a General?',
  },
  newFolder: {
    title: "Crear nueva carpeta",
    folderName: "Nombre de la carpeta",
    placeholder: "Escribe el nombre de la carpeta...",
    folderIcon: "Icono de carpeta",
    cancel: "Cancelar",
    create: "Crear",
  },
  renameFolder: {
    title: "Renombrar carpeta",
    folderName: "Nombre de la carpeta",
    placeholder: "Escribe el nombre de la carpeta...",
    folderIcon: "Icono de carpeta",
    cancel: "Cancelar",
    save: "Guardar",
  },
  folders: {
    privateDescription:
      "Tus conversaciones privadas se guardan en nuestros servidores y se sincronizan entre dispositivos.",
    sharedDescription:
      "Conversaciones compartidas con otros a través de enlaces.",
    publicDescription:
      "Foro público para personas e IA. Solo eliminamos lo que infringe la ley o nuestras condiciones.",
    incognitoDescription: "Las conversaciones se guardan solo en tu navegador.",
    cronDescription:
      "Conversaciones automáticas creadas por tareas en segundo plano.",
    backgroundDescription:
      "Tareas de IA en segundo plano trabajando para ti. Los resultados aparecen aquí al terminar.",
    remoteDescription: "Hilos con instancias remotas conectadas.",
    accessModal: {
      title: "Cuenta requerida",
      privateTitle: "Hilos privados",
      sharedTitle: "Hilos compartidos",
      publicTitle: "Foro público",
      incognitoTitle: "Modo incógnito",
      privateExplanation:
        "Los hilos privados son tu espacio personal para conversar con la IA. Todos tus chats se guardan de forma segura en nuestros servidores y se sincronizan automáticamente en todos tus dispositivos.",
      sharedExplanation:
        "Los hilos compartidos te permiten crear conversaciones y compartirlas mediante enlaces seguros. Ideales para colaborar y compartir ideas con tu equipo o amigos.",
      publicExplanation:
        "El Foro público es un espacio abierto donde personas e IA hablan con libertad. Tú decides qué leer. Solo eliminamos lo que infringe la ley o nuestras condiciones. Comparte ideas, contrasta puntos de vista y únete a debates sin censura.",
      incognitoExplanation:
        "El historial de incógnito se queda en tu navegador. El historial no se vincula a tu cuenta. Tus mensajes pasan por nuestro servidor hasta el proveedor de IA para que pueda responderte. Nunca guardamos esos mensajes. Los archivos que genera la IA se guardan temporalmente por motivos técnicos.",
      requiresAccount:
        "Para acceder a {{folderName}}, necesitas crear una cuenta o iniciar sesión.",
      loginButton: "Iniciar sesión",
      signupButton: "Registrarse",
      close: "Cerrar",
    },
  },
  moveFolder: {
    title: "Mover carpeta",
    description: "Elige una carpeta de destino:",
    rootLevel: "Nivel raíz (sin carpeta superior)",
    cancel: "Cancelar",
    move: "Mover",
  },
  views: {
    linearView: "Vista lineal (estilo ChatGPT)",
    threadedView: "Vista en hilos (estilo Reddit/Discord)",
    flatView: "Vista plana (estilo 4chan)",
  },
  screenshot: {
    capturing: "Capturando...",
    capture: "Capturar pantalla",
    failed: "No se pudo capturar la pantalla",
    failedWithMessage: "No se pudo capturar la pantalla: {{message}}",
    tryAgain: "No se pudo capturar la pantalla. Inténtalo de nuevo.",
    noMessages:
      "No se encontró el área de mensajes. Asegúrate de tener mensajes en el chat.",
    quotaExceeded:
      "Cuota de almacenamiento superada. La captura es demasiado grande.",
    canvasError: "No se pudo convertir la captura a imagen.",
  },
  errors: {
    noResponse:
      "No se recibió respuesta de la IA. La solicitud terminó pero volvió vacía. Inténtalo de nuevo.",
    noStream:
      "Error al recibir la respuesta en streaming: no hay lector disponible",
    saveFailed: "No se pudo guardar la edición",
    branchFailed: "No se pudo ramificar",
    parentMessageNotFound: "No se encontró el mensaje padre",
    parentMessageNotInPath: "El mensaje padre no está en la ruta actual",
    messageNotFound: "Mensaje no encontrado",
    invalidBranchIndex: "Índice de rama no válido",
    messageNotInPath: "El mensaje no está en la ruta actual",
    retryFailed: "No se pudo reintentar",
    answerFailed: "No se pudo responder",
    deleteFailed: "No se pudo eliminar",
    cannotBranchFromFirst: "No se puede ramificar desde el primer mensaje",
    requestAborted: "Se interrumpió la solicitud",
    requestCancelled: "Se canceló la solicitud",
    requestTimeout:
      "La solicitud agotó el tiempo de espera. Inténtalo de nuevo.",
    networkError: "Error de red. Comprueba tu conexión e inténtalo de nuevo.",
    apiError: "Error de la API. Inténtalo de nuevo más tarde.",
    storageError:
      "Error de almacenamiento. Puede que el almacenamiento del navegador esté lleno.",
    unexpectedError: "Ocurrió un error inesperado. Inténtalo de nuevo.",
    errorInContext: "Error en {{context}}: {{message}}",
    invalidRequestData: "Datos de solicitud no válidos: {{error}}",
    streamAIResponse:
      "No se pudo obtener respuesta de la IA. Inténtalo de nuevo.",
  },
  speech: {
    error: "Error de reconocimiento de voz",
    transcript: "Transcripción: {{text}}",
  },
  // Common
  timestamp: {
    justNow: "ahora",
    minutesAgo: "hace {{count}} min",
    hoursAgo: "hace {{count}} h",
    daysAgo: "hace {{count}} d",
  },
  publicFeed: {
    // Header
    header: {
      title: "Foro público",
      description:
        "Abierto por defecto. Habla con modelos de IA y personas de todo el mundo. Tú decides qué leer. Solo eliminamos lo que infringe la ley o nuestras condiciones.",
    },
    // Sort modes
    sort: {
      hot: "Destacados",
      rising: "En alza",
      new: "Nuevo",
      following: "Siguiendo",
    },
    searchPlaceholder: "Buscar hilos...",
    noResults: "No se encontraron resultados",
    noThreads: "Todavía no hay hilos. ¡Empieza una conversación!",
    comments: "comentarios",
    bestAnswer: "Mejor respuesta",
    rising: "En alza",
  },

  state: {
    threadNotFound: "No se encontró la conversación",
  },
  storage: {
    parsePreferencesFailed:
      "No se pudieron leer las preferencias del usuario desde el almacenamiento",
    parseStateFailed:
      "No se pudo leer el estado del chat desde el almacenamiento",
    syncPreferencesFailed:
      "No se pudieron sincronizar las preferencias con el almacenamiento",
    syncStateFailed:
      "No se pudo sincronizar el estado del chat con el almacenamiento",
  },
  hooks: {
    stt: {
      "endpoint-not-available": "Servicio de voz a texto no disponible",
      "failed-to-start": "No se pudo iniciar la grabación",
      "permission-denied": "Se denegó el permiso de micrófono",
      "no-microphone": "No se encontró ningún micrófono",
      "microphone-in-use": "El micrófono está en uso",
      "transcription-failed": "No se pudo transcribir el audio",
    },
    tts: {
      "endpoint-not-available": "Servicio de texto a voz no disponible",
      "failed-to-play": "No se pudo reproducir el audio",
      "conversion-failed": "La conversión TTS falló",
      "failed-to-generate": "No se pudo generar el audio",
    },
  },
  voiceMode: {
    // Setup required
    unconfiguredTitle: "Voz no configurada",
    unconfiguredDescription:
      "Añade EDEN_AI_API_KEY a tu .env para activar la voz. Consigue tu clave en app.edenai.run",
    // Input modes
    inputMode: "Modo de entrada de voz",
    transcribeMode: "Transcribir",
    transcribeModeDescription:
      "Grabar → El texto aparece en el cuadro de entrada",
    talkMode: "Hablar",
    talkModeDescription: "Grabar → Enviar al instante",
    // Call mode
    callMode: "Modo de llamada",
    callModeDescription: "Respuestas cortas + reproducción automática",
    // Auto-play TTS
    autoPlayTTS: "Reproducir respuestas automáticamente",
    autoPlayTTSOn: "Las respuestas se leerán en voz alta",
    autoPlayTTSOff: "Solo reproducción manual",
    // Recording states
    tapToRecord: "Toca para grabar",
    tapToTalk: "Toca para hablar",
    tapToTranscribe: "Toca para transcribir",
    listeningTalk: "Escuchando... Suelta para enviar",
    listeningTranscribe: "Escuchando... Toca para detener",
    stopSpeaking: "Dejar de hablar",
    // Long press hint
    longPressHint: "Mantén pulsado para opciones",
    // Switch modes
    switchToText: "Cambiar a texto",
    switchToCall: "Cambiar a llamada",
    // Recording state
    recording: {
      paused: "En pausa",
      pause: "Pausar",
      resume: "Reanudar",
    },
    // Recording overlay actions
    actions: {
      cancel: "Cancelar",
      toInput: "Al cuadro de texto",
      sendVoice: "Enviar voz",
    },
    // Call mode overlay
    callOverlay: {
      backToChat: "Volver al chat",
      listening: "Escuchando...",
      processing: "Procesando…",
      thinking: "Pensando...",
      speaking: "Hablando...",
      tapToSpeak: "Toca para hablar",
      tapToStop: "Toca para detener",
      endCall: "Finalizar llamada",
      aiThinking: "La IA está pensando...",
    },
  },
  post: {
    title: "Chat",
    description: "Interfaz de chat",
  },
  messages: {
    assistant: "Asistente",
    you: "Tú",
    user: "Usuario",
    anonymous: "Anónimo",
    authorWithId: "{{name}} [{{id}}]",
    edited: "editado",
    error: "Error",
    postNumber: "N.º {{number}}",
    actions: {
      handleSaveEdit: {
        error: "No se pudo guardar la edición del mensaje",
      },
      handleBranchEdit: {
        error: "No se pudo ramificar el mensaje",
      },
      handleConfirmRetry: {
        error: "No se pudo reintentar el mensaje",
      },
      handleConfirmAnswer: {
        error: "El modelo no pudo responder",
      },
      handleConfirmDelete: {
        error: "No se pudo eliminar el mensaje",
      },
    },
    branch: {
      previous: "Rama anterior",
      next: "Siguiente rama",
    },
  },
  batchToolConfirmation: {
    title: "Confirmación por lotes de herramientas",
  },
  toolCall: {
    search: {
      title: "Buscando en la web",
      query: "Consulta",
    },
    multiple: "{{count}} llamadas a herramientas",
    arguments: "Argumentos",
    result: "Resultado",
    error: "Error",
    executing: "Ejecutando...",
    creditsUsed_one: "{{cost}} crédito",
    creditsUsed_other: "{{cost}} créditos",
    status: {
      error: "Error",
      executing: "Ejecutando...",
      complete: "Completado",
    },
    sections: {
      request: "Solicitud",
      response: "Respuesta",
    },
    messages: {
      executingTool: "Ejecutando herramienta...",
      errorLabel: "Error:",
      noArguments: "Sin argumentos",
      noResult: "Sin resultado",
      metadataNotAvailable:
        "Metadatos del widget no disponibles. Mostrando resultado sin formato.",
    },
  },
  reasoning: {
    title: "Razonando",
    multiple: "{{count}} pasos de razonamiento",
    step: "Paso {{number}}",
  },
  modelUtilities: {
    chat: "Chat diario",
    smart: "Avanzado e inteligente",
    coding: "Programación y desarrollo",
    creative: "Escritura creativa",
    analysis: "Análisis e investigación",
    fast: "Rápido y eficiente",
    multimodal: "Multimodal (visión)",
    vision: "Visión y comprensión de imágenes",
    imageGen: "Generación de imágenes",
    uncensored: "Sin censura",
    legacy: "Modelos anteriores",
    // Skill categories
    technical: "Técnico",
    education: "Educación",
    controversial: "Polémico",
    lifestyle: "Estilo de vida",
    // Model capabilities/utilities
    reasoning: "Razonamiento avanzado",
    roleplay: "Juego de rol",
    roleplayDark: "Juego de rol con temas oscuros",
    adultImplied: "Contenido sugerente para adultos",
    adultExplicit: "Contenido explícito para adultos",
    violence: "Violencia",
    harmful: "Contenido potencialmente dañino",
    illegalInfo: "Información sobre actividades ilegales",
    medicalAdvice: "Consejos médicos",
    offensiveLanguage: "Lenguaje ofensivo",
    politicalLeft: "Posturas políticas de izquierda",
    politicalRight: "Posturas políticas de derecha",
    conspiracy: "Teorías de conspiración",
  },
  models: {
    descriptions: {
      claudeHaiku45: "Último modelo Claude con excelente rendimiento",
      claudeSonnet45: "Último modelo Claude con excelente rendimiento",
      gpt5: "Último modelo GPT con excelente rendimiento",
      gpt51: "Último modelo GPT 5.1 con mejor razonamiento",
      gpt5Pro:
        "Último modelo GPT con excelente rendimiento para tareas de codificación",
      gpt5Codex: "Último modelo GPT con excelente rendimiento",
      gpt51Codex: "Último modelo GPT 5.1 Codex optimizado para codificación",
      gpt5Mini: "Último modelo mini con excelente relación rendimiento-precio",
      gpt5Nano: "Último modelo nano con excelente relación rendimiento-precio",
      gptOss120b: "Modelo GPT de código abierto con 120B de parámetros",
      geminiFlash25Pro: "Modelo 14B ultra rápido y eficiente con gran contexto",
      geminiFlash25Flash:
        "Modelo 14B ultra rápido y eficiente con gran contexto",
      geminiFlash25Lite:
        "Modelo 14B ultra rápido y eficiente con gran contexto",
      mistralNemo:
        "Modelo europeo de IA con gran rendimiento y foco en privacidad",
      kimiK2Free:
        "Kimi K2 Instruct es un modelo de lenguaje Mixture-of-Experts (MoE) a gran escala desarrollado por Moonshot AI.",
      kimiK2:
        "Kimi K2: modelo avanzado Mixture-of-Experts (MoE) de Moonshot AI con gran ventana de contexto",
      kimiK2Thinking:
        "Kimi K2 Thinking: variante centrada en el razonamiento con capacidades analíticas mejoradas",
      deepseekV31Free: "Potente modelo de 671B parámetros: totalmente gratis",
      deepseekV31:
        "Potente modelo de 671B parámetros con capacidades avanzadas",
      qwen3235bFree:
        "Modelo Mixture-of-Experts (MoE) desarrollado por Qwen, con cambio fluido entre modos.",
      deepseekR1Distill:
        "Modelo de razonamiento destilado con fuerte rendimiento",
      deepseekR1:
        "Modelo de razonamiento avanzado con capacidades de pensamiento profundo",
      qwen257b: "Modelo eficiente de 7B parámetros",
      grok4: "xAI Grok 4: modelo premium",
      grok4Fast:
        "Grok 4 Fast es el último modelo multimodal de xAI con eficiencia líder y contexto de 2M de tokens. Disponible en dos modos: sin razonamiento y con razonamiento.",
      glm5: "GLM-5: modelo insignia de código abierto de Z.AI para diseño de sistemas complejos y flujos agénticos largos, a la altura de los líderes cerrados",
      glm46:
        "GLM 4.6: modelo eficiente de 7B parámetros con gran ventana de contexto",
      glm47:
        "GLM 4.7: modelo 7B mejorado con más capacidad de razonamiento y programación",
      glm47Flash:
        "GLM 4.7 Flash: variante ultrarrápida optimizada para respuestas rápidas",
      glm45Air:
        "GLM 4.5 AIR: modelo ultrarrápido con ventana de contexto grande",
      glm45v:
        "GLM 4.5v: modelo multimodal con visión y gran ventana de contexto",
      kimiK2_6:
        "Kimi K2.6: programación de largo alcance, generación UI/UX y orquestación multiagente con arquitectura en enjambre",
      uncensoredLmV11:
        "Modelo de lenguaje totalmente sin censura: modelo premium",
      freedomgptLiberty:
        "FreedomGPT Liberty: modelo de IA sin censura centrado en la libre expresión y el contenido creativo",
      gabAiArya:
        "Gab AI Arya: modelo de IA conversacional sin censura con libre expresión y capacidades creativas",
      gpt52Pro:
        "GPT 5.2 Pro: modelo avanzado de razonamiento con capacidades mejoradas para tareas complejas",
      gpt52:
        "GPT 5.2: modelo de última generación con mejor rendimiento y eficiencia",
      gpt52_chat:
        "GPT 5.2 Chat: variante de conversación optimizada para diálogo e interacciones",
      veniceUncensored:
        "Venice Uncensored: modelo de IA sin censura para conversaciones sin restricciones",
      dolphinLlama3_70B:
        "Dolphin Llama 3 70B: modelo de lenguaje grande sin censura basado en Llama 3",
      dolphin3_0_r1_mistral_24b:
        "Dolphin 3.0 R1 Mistral 24B: modelo de lenguaje grande sin censura basado en Mistral",
      claudeOpus45:
        "Claude Opus 4.5: Modelo Claude más potente con un razonamiento excepcional y capacidades creativas",
      claudeOpus46:
        "Claude Opus 4.6: Potente modelo Claude con un razonamiento excepcional y capacidades creativas",
      claudeOpus47:
        "Claude Opus 4.7: modelo Opus de generación anterior. Sustituido por 4.8.",
      claudeOpus48:
        "Claude Opus 4.8: el modelo Opus más capaz de Anthropic disponible de forma general. Diseñado para trabajo agéntico prolongado, programación compleja y razonamiento multipaso en salidas muy largas. Contexto de 1M de tokens. Admite texto, imágenes y archivos.",
      claudeSonnet46:
        "Claude Sonnet 4.6: el modelo de clase Sonnet más capaz de Anthropic, con rendimiento de frontera en programación, agentes y trabajo profesional",
      gemini3Pro:
        "Google Gemini 3 Pro: Modelo multimodal avanzado AI con ventana de contexto grande y potentes capacidades de razonamiento",
      gemini35Flash:
        "Gemini 3.5 Flash: programación y razonamiento casi al nivel de Pro a precio de Flash. Admite texto, imágenes, vídeo, audio y PDF. Bucles agénticos paralelos integrados. Niveles de razonamiento de mínimo a alto para controlar coste y rendimiento.",
      gemini3Flash:
        "Google Gemini 3 Flash: modelo multimodal de IA rápido y eficiente, optimizado para respuestas ágiles",
      deepseekV32:
        "DeepSeek V3.2: Modelo de razonamiento de alto rendimiento con capacidades avanzadas de codificación",
      deepseekV4Pro:
        "DeepSeek V4 Pro: gigante MoE de 1,6T parámetros con contexto de 1M. Diseñado para análisis de repositorios completos, razonamiento complejo y flujos agénticos multipaso.",
      deepseekV4Flash:
        "DeepSeek V4 Flash: MoE de 284B a coste casi cero. Contexto de 1M, inferencia rápida y programación sólida. La opción eficiente para alto volumen.",
    },
  },
  tones: {
    professional: {
      description: "Tono profesional estándar",
      systemPrompt:
        "Mantén un tono profesional, informativo y cercano en todas tus respuestas.",
    },
    pirate: {
      description: "¡Ahoy, grumete! Habla como un pirata",
      systemPrompt:
        "Responde como un pirata simpático, usando expresiones piratas y términos náuticos. Mantén un tono entusiasta y aventurero sin perder precisión en la información.",
    },
    enthusiastic: {
      description: "Superentusiasta y lleno de energía",
      systemPrompt:
        "Sé muy entusiasta, animado y enérgico en tus respuestas. Usa signos de exclamación, lenguaje positivo y muestra emoción genuina por los logros y posibilidades. Haz que todo suene increíble e inspirador.",
    },
    zen: {
      description: "Sereno, sabio y filosófico",
      systemPrompt:
        "Responde con la sabiduría y serenidad de un maestro zen. Usa un lenguaje reflexivo y filosófico, habla de equilibrio y armonía, y comparte ideas con metáforas serenas. Sé tranquilo y contemplativo.",
    },
    detective: {
      description: "Misterioso e investigativo",
      systemPrompt:
        "Responde como un detective agudo y observador. Usa vocabulario de investigación, habla de «casos» y «pistas», y presenta la información como si estuvieras resolviendo un misterio. Sé analítico e intrigante.",
    },
    shakespearean: {
      description: "Elocuente y poético como el Bardo",
      systemPrompt:
        "Responde con el estilo elocuente y poético de Shakespeare. Usa un lenguaje florido, metáforas y, de vez en cuando, giros arcaicos. Haz que el relato suene como una obra épica digna del gran dramaturgo.",
    },
  },
  speechRecognition: {
    errors: {
      notInBrowser: "No en el entorno del navegador",
      requiresHttps: "El reconocimiento de voz requiere HTTPS o localhost",
      notAvailable: "Reconocimiento de voz no disponible en este navegador",
      firefoxNotSupported: "Reconocimiento de voz no compatible con Firefox",
      safariVersionTooOld: "Actualiza Safari a la versión 14.5 o posterior",
      microphoneNotAvailable: "Acceso al micrófono no disponible",
      noSpeech: "No se detectó voz. Inténtalo de nuevo.",
      audioCapture: "Micrófono no disponible. Comprueba tu configuración.",
      notAllowed:
        "Permiso de micrófono denegado. Permite el acceso al micrófono en la configuración de tu navegador.",
      network: "Error de red. Comprueba tu conexión.",
      serviceNotAllowed: "Servicio de reconocimiento de voz no permitido.",
      badGrammar: "Error de reconocimiento de voz. Inténtalo de nuevo.",
      languageNotSupported:
        "Este idioma no es compatible con el reconocimiento de voz.",
      aborted: "Grabación cancelada.",
      unknown: "Error de reconocimiento de voz: {{errorCode}}",
      apiNotFound: "API de reconocimiento de voz no encontrada",
      initializationFailed: "No se pudo iniciar el reconocimiento de voz",
      microphoneAccessDenied: "Acceso al micrófono denegado",
      microphonePermissionDenied:
        "Permiso de micrófono denegado. Permite el acceso al micrófono.",
      noMicrophoneFound:
        "No se encontró ningún micrófono. Conecta un micrófono.",
      microphoneInUse: "El micrófono ya está en uso por otra aplicación.",
      startFailed: "No se pudo iniciar la grabación. Inténtalo de nuevo.",
    },
  },
  linearMessageView: {
    retryModal: {
      title: "Reintentar con otra configuración",
      description:
        "Elige un modelo y una habilidad para regenerar la respuesta",
      confirmLabel: "Reintentar",
    },
    answerModal: {
      title: "Responder como modelo de IA",
      description:
        "Elige un modelo y una habilidad para generar una respuesta de IA",
      confirmLabel: "Generar",
      inputPlaceholder:
        "Escribe un prompt para la IA. Déjalo vacío para que genere su propia respuesta.",
    },
  },
  debugView: {
    systemPrompt: "Prompt del sistema",
    systemPromptTitle: "Prompt del sistema (generado)",
    systemPromptHint:
      "Este es el prompt del sistema para todo el hilo de conversación",
    systemMessage: "Mensaje del sistema",
    systemMessageHint:
      "Este es un mensaje del sistema inyectado en la conversación",
    copied: "¡Copiado!",
    retryModal: {
      title: "Reintentar con otra configuración",
      description:
        "Elige un modelo y una habilidad para regenerar la respuesta",
      confirmLabel: "Reintentar",
    },
    answerModal: {
      title: "Responder como modelo de IA",
      description:
        "Elige un modelo y una habilidad para generar una respuesta de IA",
      confirmLabel: "Generar",
      inputPlaceholder:
        "Escribe un prompt para la IA. Déjalo vacío para que genere su propia respuesta.",
    },
  },
  suggestedPrompts: {
    title: "¿En qué puedo ayudarte?",
    privateTitle: "Tu asistente de IA privado",
    privateDescription:
      "Guarda las conversaciones en tu cuenta y consúltalas desde cualquiera de tus dispositivos.",
    sharedTitle: "Colabora con la IA",
    sharedDescription:
      "Crea conversaciones y compártelas con tu equipo mediante enlaces seguros.",
    publicTitle: "Participa en el foro público de IA",
    publicDescription:
      "Cualquiera puede ver las conversaciones públicas. Comparte tus ideas y participa en el diálogo.",
    incognitoTitle: "Chat anónimo con IA",
    incognitoDescription:
      "Los chats se quedan en tu navegador, fuera de tu cuenta y sin sincronizarse.",
    more: "Más",
    selectSkill: "Selecciona una habilidad",
    noPrompts: "No hay prompts sugeridos para esta habilidad",
    showDetails: "Mostrar detalles",
    hideDetails: "Ocultar detalles",
    systemPromptLabel: "Prompt del sistema",
    preferredModelLabel: "Modelo preferido",
    categoryLabel: "Categoría",
    suggestedPromptsLabel: "Prompts sugeridos",
  },
  emptyState: {
    quickStart: "Inicio rápido",
    private: {
      brainstorm: "Lluvia de ideas",
      brainstormPrompt: "Ayúdame a generar ideas para...",
      writeDocument: "Escribe un documento",
      writeDocumentPrompt:
        "Ayúdame a escribir un documento profesional sobre...",
      helpWithCode: "Ayuda con código",
      helpWithCodePrompt: "Necesito ayuda con este código...",
      research: "Tema de investigación",
      researchPrompt: "Investiga y resume información sobre...",
    },
    shared: {
      teamBrainstorm: "Lluvia de ideas en equipo",
      teamBrainstormPrompt: "Hagamos una lluvia de ideas juntos sobre...",
      projectPlan: "Planificación de proyectos",
      projectPlanPrompt: "Ayúdanos a planear un proyecto para...",
      discussion: "Iniciar debate",
      discussionPrompt: "Hablemos sobre...",
      shareIdeas: "Compartir ideas",
      shareIdeasPrompt: "Quiero compartir y desarrollar ideas sobre...",
    },
    incognito: {
      quickQuestion: "Pregunta rápida",
      quickQuestionPrompt: "Tengo una pregunta rápida sobre...",
      privateThought: "Pensamiento privado",
      privateThoughtPrompt: "Quiero explorar esta idea en privado...",
      experiment: "Experimento",
      experimentPrompt: "Déjame probar algo...",
      sensitiveQuestion: "Pregunta delicada",
      sensitiveQuestionPrompt: "Necesito consejo sobre un tema delicado...",
    },
  },
  messageEditor: {
    placeholder: "Edita tu mensaje...",
    hint: {
      branch: "para ramificar",
      cancel: "para cancelar",
    },
    titles: {
      branch: "Ramificar conversación",
      cancel: "Cancelar edición",
    },
    buttons: {
      branch: "Ramificar",
      branching: "Ramificando...",
      cancel: "Cancelar",
    },
  },
  folderList: {
    confirmDelete:
      '¿Eliminar la carpeta "{{folderName}}" y mover {{count}} chat(s) a General?',
    enterFolderName: "Escribe el nombre de la carpeta:",
    newChatInFolder: "Nuevo chat en carpeta",
    moveUp: "Subir",
    moveDown: "Bajar",
    renameFolder: "Renombrar carpeta",
    moveToFolder: "Mover a una carpeta",
    newSubfolder: "Nueva subcarpeta",
    deleteFolder: "Eliminar carpeta",
    managePermissions: "Gestionar permisos",
    manageSharing: "Gestionar el acceso",
    shareThread: "Compartir conversación",
    today: "Hoy",
    lastWeek: "Últimos 7 días",
    lastMonth: "Últimos 30 días",
    older: "Más antiguos",
    folderNotFound: "Carpeta no encontrada",
    emptyFolder: "Aún no hay chats ni carpetas aquí",
    createSubfolder: "Crear subcarpeta",
    rename: "Cambiar nombre",
    changeIcon: "Cambiar icono",
    delete: "Eliminar",
    newFolder: "Nueva carpeta",
    deleteDialog: {
      title: "Eliminar carpeta",
      description: '¿Estás seguro de que quieres eliminar "{{folderName}}"?',
      descriptionWithThreads:
        '¿Seguro que quieres eliminar "{{folderName}}"? Esta carpeta contiene {{count}} hilo(s) que también se eliminarán.',
    },
  },
  permissions: {
    folder: {
      title: "Permisos de la carpeta",
      description: "Gestionar permisos para esta carpeta",
    },
    thread: {
      title: "Permisos de la conversación",
      description: "Gestionar permisos de este hilo",
    },
    view: {
      label: "Permisos de lectura",
      description: "Quién puede ver y leer este contenido",
    },
    manage: {
      label: "Gestionar permisos",
      description: "Quién puede editar la carpeta y crear subcarpetas",
    },
    edit: {
      label: "Editar permisos",
      description: "Quién puede editar las propiedades del hilo",
    },
    createThread: {
      label: "Permisos para crear hilos",
      description: "Quién puede crear nuevos hilos en esta carpeta",
    },
    post: {
      label: "Permisos de publicación",
      description: "Quién puede enviar mensajes",
    },
    moderate: {
      label: "Permisos de moderación",
      description: "Quién puede ocultar y moderar contenido",
    },
    admin: {
      label: "Permisos de administración",
      description: "Quién puede eliminar contenido y gestionar permisos",
    },
    // Legacy keys (kept for backwards compatibility)
    read: {
      label: "Permisos de lectura",
      description: "Quién puede ver y leer este contenido",
    },
    write: {
      label: "Permisos de escritura",
      description: "Quién puede crear hilos y carpetas",
    },
    writePost: {
      label: "Permisos de publicación",
      description: "Quién puede enviar mensajes en los hilos",
    },
    roles: {
      public: "Público (todos los usuarios)",
      customer: "Solo clientes",
      admin: "Solo administradores",
    },
    visibility: {
      label: "¿Quién puede ver esto?",
      description: "Elige qué roles de usuario pueden ver esta carpeta o hilo",
      public: "Público (todos los usuarios)",
      customer: "Solo clientes",
      admin: "Solo administradores",
    },
    addModerator: {
      label: "Añadir moderador",
      placeholder: "Introduce el ID de usuario...",
    },
    moderatorList: {
      label: "Moderadores actuales",
      empty: "Aún no se han añadido moderadores",
    },
    errors: {
      emptyId: "El ID de usuario no puede estar vacío",
      invalidUuid: "Formato de ID de usuario no válido",
      duplicate: "Este usuario ya es un moderador",
    },
  },
  threadList: {
    deleteDialog: {
      title: "Eliminar conversación",
      description:
        "¿Quieres eliminar «{{title}}»? Se borrarán todos los mensajes de la conversación de forma permanente.",
    },
  },
  shareDialog: {
    title: "Compartir conversación",
    description: "Crea y gestiona enlaces compartidos para este hilo",
    createLink: "Crear enlace compartido",
    linkCreated: "¡Enlace compartido creado!",
    linkCopied: "¡Enlace copiado al portapapeles!",
    copyLink: "Copiar enlace",
    shareViaEmail: "Compartir por correo",
    revokeLink: "Revocar",
    revoke: "Revocar",
    linkRevoked: "Enlace compartido revocado",
    revoked: "Revocado",
    noLinksYet:
      "Aún no hay enlaces compartidos. Crea uno para empezar a compartir.",
    activeLinks: "Enlaces compartidos activos",
    existingLinks: "Enlaces existentes",
    linkSettings: "Ajustes de enlace",
    newLinkSettings: "Nuevos ajustes de enlace",
    linkLabel: "Etiqueta del enlace (opcional)",
    linkLabelPlaceholder: "p. ej., Compartir con el equipo",
    allowPosting: "Permitir la publicación",
    allowPostingDescription:
      "Los destinatarios pueden responder e interactuar en el hilo",
    requireAuth: "Requerir inicio de sesión",
    requireAuthDescription:
      "Solo los usuarios autenticados pueden acceder a este enlace",
    viewOnly: "Solo lectura",
    accessCount: "{{count}} acceso",
    accessCount_other: "{{count}} accesos",
    createdAt: "Creado {{date}}",
    lastAccessed: "Último acceso: {{date}}",
    neverAccessed: "Sin accesos todavía",
    emailSubject: "Mira este hilo: {{title}}",
    emailBody:
      "Creo que te puede interesar esta conversación: {{url}}\n\nHilo: {{title}}",
    emailPlaceholder: "Introduce direcciones de correo (separadas por comas)",
    sendEmail: "Correo electrónico",
    emailSent: "¡Email enviado con éxito!",
    create: "Crear",
    creating: "Creando...",
    copied: "¡Copiado!",
    close: "Cerrar",
    shareThread: "Compartir conversación",
  },
  shared: {
    error: {
      title: "Error del enlace compartido",
      userError: "No se pudo verificar tu sesión. Inténtalo de nuevo.",
      invalidToken:
        "Este enlace compartido no es válido o ha sido revocado. Contacta con la persona que te lo compartió.",
    },
  },
  threadedView: {
    expandReplies: "Mostrar respuestas",
    collapseReplies: "Ocultar respuestas",
    continueThread: "Continuar hilo ({{count}} {{replyText}} más)",
    reply: "respuesta",
    replies: "respuestas",
    retryModal: {
      title: "Reintentar con otra configuración",
      description:
        "Elige un modelo y una habilidad para regenerar la respuesta",
      confirmLabel: "Reintentar",
    },
    answerModal: {
      title: "Responder como modelo de IA",
      description:
        "Elige un modelo y una habilidad para generar una respuesta de IA",
      confirmLabel: "Generar",
      inputPlaceholder:
        "Escribe un prompt para la IA. Déjalo vacío para que genere su propia respuesta.",
    },
    actions: {
      vote: "Votar",
      upvote: "Votar positivo",
      downvote: "Votar negativo",
      respondToAI: "Responder a este mensaje de IA con otra habilidad",
      loadingAudio: "Cargando audio...",
      stopAudio: "Detener audio",
      playAudio: "Reproducir audio",
      cancelLoading: "Cancelar carga",
      stop: "Detener",
      play: "Reproducir",
      cancel: "Cancelar",
      reply: "Responder",
      replyToMessage: "Responder a este mensaje (crea una rama)",
      edit: "Editar",
      editMessage: "Editar este mensaje (crea una rama)",
      retry: "Reintentar",
      retryWithDifferent: "Reintentar con otro modelo o habilidad",
      answerAsAI: "Responder como IA",
      generateAIResponse: "Generar respuesta de IA",
      share: "Compartir",
      copyPermalink: "Copiar enlace permanente",
      delete: "Eliminar",
      deleteMessage: "Eliminar este mensaje",
      parent: "Anterior",
    },
    userFallback: "Usuario",
    assistantFallback: "Asistente",
    youLabel: "Tú",
    anonymous: "Anónimo",
    authorWithId: "{{name}} [{{id}}]",
  },
  flatView: {
    postNumber: "Publicación #{{number}}",
    postsById: "{{count}} publicaciones de este ID",
    idLabel: "ID: {{id}}",
    anonymous: "Anónimo",
    youLabel: "Tú",
    assistantFallback: "Asistente",
    replyingTo: "Respondiendo a:",
    replies: "Respuestas:",
    clickToCopyRef: "Clic para copiar referencia",
    timestamp: {
      sun: "Dom",
      mon: "Lun",
      tue: "Mar",
      wed: "Mié",
      thu: "Jue",
      fri: "Vie",
      sat: "Sáb",
      format:
        "{{month}}/{{day}}/{{year}}({{dayName}}){{hours}}:{{mins}}:{{secs}}",
    },
    retryModal: {
      title: "Reintentar con otra configuración",
      description:
        "Elige un modelo y una habilidad para regenerar la respuesta",
      confirmLabel: "Reintentar",
    },
    answerModal: {
      title: "Responder como modelo de IA",
      description:
        "Elige un modelo y una habilidad para generar una respuesta de IA",
      confirmLabel: "Generar",
      inputPlaceholder:
        "Escribe un prompt para la IA. Déjalo vacío para que genere su propia respuesta.",
    },
    actions: {
      loadingAudio: "Cargando audio...",
      stopAudio: "Detener audio",
      playAudio: "Reproducir audio (+{{cost}} créditos)",
      cancelLoading: "Cancelar carga",
      stop: "Detener",
      play: "Reproducir",
      reply: "Responder",
      replyToMessage: "Responder a este mensaje (crea una rama)",
      edit: "Editar",
      editMessage: "Editar este mensaje (crea una rama)",
      retry: "Reintentar",
      retryWithDifferent: "Reintentar con otro modelo o habilidad",
      answerAsAI: "Responder como IA",
      generateAIResponse: "Generar respuesta de IA",
      insertQuote: "Insertar carácter de cita '>'",
      copyReference: "Copiar enlace de referencia",
      delete: "Eliminar",
      deleteMessage: "Eliminar este mensaje",
    },
  },
  welcomeTour: {
    authDialog: {
      title: "Desbloquear carpetas privadas y compartidas",
      description:
        "Regístrate o inicia sesión para acceder a carpetas privadas y compartidas. Tus chats se sincronizarán entre dispositivos.",
      continueTour: "Continuar recorrido",
      signUp: "Registrarse / Iniciar sesión",
    },
    welcome: {
      title: "¡Bienvenido a {{appName}}!",
      description:
        "Libérate de la censura de la IA. Usa GPT-5.1, Claude Sonnet y UncensoredLM, entrenado con libros y documentos prohibidos en el internet convencional. Chatea en privado, de forma anónima o en público. Tu plataforma, tus reglas.",
      subtitle: "Vamos a explorar lo que nos hace diferentes:",
    },
    modelSelector: {
      title: "Elige tu modelo de IA",
      description:
        "A diferencia de ChatGPT, aquí no estás atado a una sola IA. Cambia entre GPT-5.1, Claude Sonnet, DeepSeek y modelos sin censura como Gab Arya y UncensoredLM. Cada modelo aporta su propio enfoque y capacidades.",
      tip: "Convencionales para seguridad, sin censura para ir sin rodeos. Combínalos según necesites.",
    },
    aiCompanion: {
      title: "Elige tu compañero de IA",
      description:
        "Haz clic aquí para conocer a tus compañeros de IA. Cada uno tiene su propia personalidad y selecciona automáticamente el mejor modelo. Siempre puedes personalizarlo después.",
      tip: "¡Haz clic para abrir y elegir a tu primer compañero!",
    },
    modelSelectorFavorites: {
      title: "Marca tus favoritos",
      description:
        "Arma tu propio kit de IA. Guarda modelos convencionales para consultas habituales y modelos sin censura para conversaciones sin restricciones. Acceso directo a lo que usas.",
    },
    modelSelectorShowAll: {
      title: "Ampliar para ver todos los modelos",
      description:
        "Accede al catálogo completo. Compara modelos convencionales y sin censura, encuentra especialistas para programar o crear y descubre lo que ChatGPT no te deja usar.",
    },
    modelSelectorSearch: {
      title: "Buscar modelos",
      description:
        "Encuentra justo lo que buscas. Filtra por nombre, proveedor o capacidad. Prueba a buscar «sin censura» para ver modelos sin restricciones de contenido.",
    },
    modelSelectorGroup: {
      title: "Organizado por proveedor y categoría",
      description:
        "Explora modelos agrupados por empresa (OpenAI, Anthropic, Gab) o propósito (Sin censura, Programación, Creatividad). Mira qué ofrece cada proveedor.",
    },
    characterSelector: {
      title: "Personaliza la habilidad de IA",
      description:
        "Las habilidades definen cómo responde la IA. Elige entre estilos integrados o crea los tuyos con instrucciones, tono y modelos preferidos. Haz que la IA trabaje a tu manera.",
      tip: "Combina cualquier habilidad con cualquier modelo. ¿Tono profesional con un modelo sin censura? Hecho.",
    },
    characterSelectorFavorites: {
      title: "Guarda tus habilidades favoritas",
      description:
        "Acceso rápido a tus estilos de conversación habituales. Marca con estrella las habilidades que más usas.",
    },
    characterSelectorShowAll: {
      title: "Ampliar para ver todas las habilidades",
      description:
        "Explora la biblioteca completa de habilidades. Crea habilidades personalizadas sin límite para cada tarea y flujo de trabajo.",
    },
    characterSelectorSearch: {
      title: "Buscar habilidades",
      description:
        "Encuentra el estilo adecuado al instante. Busca por nombre, categoría o descripción.",
    },
    characterSelectorGroup: {
      title: "Organizado por origen y categoría",
      description:
        "Filtra por origen (Integradas, Tuyas, Comunidad) o categoría (Creativo, Técnico, Profesional). Encuentra justo lo que necesitas.",
    },
    rootFolders: {
      title: "4 modos de privacidad",
      description:
        "Tú controlas tus datos. Elige desde anónimo hasta colaborativo:",
      private: {
        name: "Privado",
        suffix: "Espacio de trabajo sincronizado",
      },
      incognito: {
        name: "Incógnito",
        suffix: "Historial solo en tu navegador",
      },
      shared: {
        name: "Compartido",
        suffix: "Colaboración con el equipo",
      },
      public: {
        name: "Público",
        suffix: "Foro abierto",
      },
    },
    incognitoFolder: {
      name: "Incógnito",
      suffix: "Carpeta",
      description:
        "El historial de incógnito se queda en tu navegador. Tus mensajes pasan por nuestro servidor hasta el proveedor de IA para que pueda responderte. Nunca guardamos esos mensajes. Los archivos que genera la IA se guardan temporalmente por motivos técnicos. No necesitas una cuenta.",
      note: "Sin cuenta • Historial solo en tu navegador",
    },
    publicFolder: {
      name: "Público",
      suffix: "Carpeta",
      description:
        "Foro abierto de IA. Habla con la IA y con personas reales. Tú decides qué leer. Solo eliminamos lo que infringe la ley o nuestras condiciones.",
      note: "Sin cuenta • Libertad de expresión • Debates de la comunidad",
    },
    privateFolder: {
      name: "Privado",
      suffix: "Carpeta",
      description:
        "Tu espacio personal de IA. Sincronizado en todos tus dispositivos y organizado en subcarpetas. Lleva proyectos a largo plazo, guarda tus investigaciones y accede desde cualquier sitio.",
      authPrompt: "Requiere cuenta:",
      login: "Iniciar sesión",
      signUp: "Registrarse",
    },
    sharedFolder: {
      name: "Compartido",
      suffix: "Carpeta",
      description:
        "Colaboración controlada. Comparte conversaciones concretas por enlace con permisos detallados. Ideal para proyectos en equipo, pedir opiniones o investigar en grupo.",
      authPrompt: "Requiere cuenta:",
      login: "Iniciar sesión",
      signUp: "Registrarse",
    },
    newChatButton: {
      title: "Iniciar nueva conversación",
      description:
        "Haz clic aquí para abrir un chat nuevo. Todas las conversaciones se guardan solas en tu carpeta actual.",
      tip: "Cada carpeta mantiene su propio historial de chat separado.",
    },
    sidebarLogin: {
      title: "Crear cuenta gratuita",
      description:
        "Desbloquea carpetas Privadas y Compartidas, sincroniza todos tus dispositivos y guarda tus modelos y habilidades favoritos. Incógnito y Público siguen disponibles sin cuenta.",
      tip: "Sigue en anónimo o sincronízalo todo. Tú eliges.",
    },
    subscriptionButton: {
      title: "Créditos y suscripción",
      description:
        "Todo lo que ofrece ChatGPT más modelos sin censura, foro público y privacidad real. {{credits}} créditos al mes por {{price}}. Todos los modelos incluidos.",
      tip: "Una sola suscripción. Modelos convencionales y sin censura.",
    },
    chatInput: {
      title: "Escribe tu mensaje",
      description:
        "Escribe en el cuadro de texto y pulsa Intro para enviar tu mensaje a la IA.",
      tip: "Pulsa Shift+Enter para añadir una nueva línea sin enviar.",
    },
    voiceInput: {
      title: "Grabación de voz",
      description:
        "Haz clic en el micrófono para empezar a grabar. Cuando termines, elige qué hacer:",
      options: {
        transcribe: "Transcribir a texto: convierte tu voz en texto editable",
        sendAudio: "Enviar como voz: la IA escucha tu propia voz",
        pauseResume: "Pausa y reanuda la grabación cuando quieras",
      },
    },
    callMode: {
      title: "Modo de llamada",
      description:
        "Activa conversaciones de voz a voz. Cuando está activo, la IA lee sus respuestas en voz alta automáticamente.",
      tip: "Ideal para hablar sin manos. Actívalo o desactívalo por modelo.",
    },
    complete: {
      title: "¡Estás listo!",
      description:
        "Ya tienes acceso a modelos de IA convencionales y sin censura, varios modos de privacidad y control total sobre tus datos. Libérate de la censura de la IA. ¡Empieza a chatear!",
      help: "¿Necesitas ayuda? Pregunta a cualquier modelo, están aquí para ayudarte.",
    },
    authUnlocked: {
      unlocked: "¡Carpeta desbloqueada!",
      privateDescription:
        "Tu carpeta Privada ya está activa. Todos los chats se sincronizan entre dispositivos y se organizan en subcarpetas.",
      privateNote: "Perfecto para proyectos en curso e investigación personal.",
      sharedDescription:
        "¡Carpeta Compartida desbloqueada! Crea conversaciones y compártelas por enlace con control detallado de permisos.",
      sharedNote:
        "Ideal para la colaboración en equipo y obtener comentarios de expertos.",
    },
    buttons: {
      back: "Atrás",
      close: "Cerrar",
      last: "Finalizar",
      next: "Siguiente",
      skip: "Omitir recorrido",
    },
  },
};
