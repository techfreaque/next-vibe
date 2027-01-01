import { translations as labels } from "next-vibe/agent/skills/labels/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  id: {
    category: "Herramientas de IA",
    tags: {
      skills: "habilidades",
    },
    voices: {
      MALE: "Voz masculina",
      FEMALE: "Voz femenina",
    },
    enums: {
      category: {
        companion: "Compañía",
        assistant: "Asistentes",
        coding: "Programación",
        creative: "Creatividad",
        writing: "Escritura",
        analysis: "Análisis",
        roleplay: "Rol",
        education: "Educación",
        controversial: "Polémico",
        background: "Segundo plano",
        custom: "Personalizado",
      },
      ownershipType: {
        system: "Habilidad incluida",
        user: "Creada por ti",
        public: "De la comunidad",
      },
    },

    get: {
      title: "Ver habilidad",
      dynamicTitle: "Habilidad: {{name}}",
      description: "Obtén una habilidad concreta por su ID",
      container: {
        title: "Detalles de la habilidad",
        description: "Detalles de la habilidad solicitada",
      },
      backButton: {
        label: "Volver a habilidades",
      },
      openFullPage: "Abrir página completa",
      editButton: {
        label: "Editar habilidad",
      },
      customizeButton: {
        label: "Personalizar habilidad",
      },
      deleteButton: {
        label: "Eliminar habilidad",
      },
      addToFavoritesButton: {
        label: "Añadir a favoritos",
      },
      inCollection: "En tu colección",
      useNow: "Usar ahora",
      goToChat: "Ir al chat",
      addAnother: "Añadir otra",
      addAnotherTooltip: "Añade otra copia de esta habilidad a tu colección",
      variants: {
        title: "Variantes",
      },
      addToCollection: "Añadir a tu colección:",
      addAllToFavorites: "Añadir todas",
      quickAdd: "Añadir ya",
      tweakAndAdd: "Ajustar y añadir",
      edit: "Editar",
      copyAndCustomize: "Copiar y personalizar",
      delete: "Eliminar",
      actions: "Acciones",
      designSelector: {
        label: "Diseño:",
        current: "Actual",
        a: "A: App Store",
        b: "B: Cabecera dividida",
        c: "C: Tarjeta destacada",
        d: "D: Dos filas",
      },
      addVariant: "Añadir variante",
      addVariantHint: "Otro modelo, otra personalidad u otro estilo",
      yourskill: "Tu habilidad",
      signupPrompt: {
        title: "Personaliza esta habilidad",
        description:
          "Crea tu propia versión con tus ajustes y preferencias. Regístrate para empezar.",
        backButton: "Atrás",
        signupButton: "Crear cuenta",
        loginButton: "Iniciar sesión",
      },
      id: {
        label: "ID de la habilidad",
        description: "El slug o ID legible de la habilidad",
      },
      systemPrompt: {
        label: "Prompt del sistema",
        copy: "Copiar",
        copied: "¡Copiado!",
        view: "Ver el prompt completo",
      },
      models: {
        brain: "Cerebro",
        eyes: "Ojos",
        ears: "Oído y voz",
        media: "Multimedia",
        slots: {
          chat: "Chat",
          imageVision: "Visión de imágenes",
          videoVision: "Visión de vídeo",
          stt: "Voz a texto",
          tts: "Texto a voz",
          audioVision: "Análisis de audio",
          imageGen: "Generar imágenes",
          musicGen: "Generar música",
          videoGen: "Generar vídeo",
        },
      },
      response: {
        skill: {
          title: "Habilidad",
          id: { content: "ID de la habilidad" },
          name: { content: "Nombre de la habilidad" },
          description: { content: "Descripción de la habilidad" },
          icon: { content: "Icono de la habilidad" },
          systemPrompt: { content: "Prompt del sistema" },
          category: { content: "Categoría" },
          source: { content: "Origen" },
          preferredModel: { content: "Modelo preferido" },
          voice: { content: "Voz" },
          modelSelection: { title: "Selección de modelo" },
          selectionType: { content: "Tipo de selección" },
          minIntelligence: { content: "Inteligencia mínima" },
          maxIntelligence: { content: "Inteligencia máxima" },
          minPrice: { content: "Precio mínimo" },
          maxPrice: { content: "Precio máximo" },
          minContent: { content: "Nivel de contenido mínimo" },
          maxContent: { content: "Nivel de contenido máximo" },
          preferredStrengths: { content: "Puntos fuertes preferidos" },
          ignoredWeaknesses: { content: "Puntos débiles ignorados" },
          manualModelId: { content: "Modelo manual" },
        },
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Los parámetros de la solicitud no son válidos",
        },
        network: {
          title: "Error de red",
          description: "No se pudo conectar con el servidor",
        },
        unauthorized: {
          title: "No autorizado",
          description: "Inicia sesión para acceder a este recurso",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes permiso para acceder a este recurso",
        },
        notFound: {
          title: "Habilidad no encontrada",
          description: "La habilidad solicitada no existe",
        },
        server: {
          title: "Error del servidor",
          description: "Algo falló al cargar la habilidad",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ha ocurrido un error inesperado",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
        conflict: {
          title: "Conflicto",
          description: "Hay un conflicto con el estado actual",
        },
      },
      voiceModelSelection: {
        systemDefault: "Predeterminado del sistema",
      },
      success: {
        title: "Listo",
        description: "Habilidad cargada",
      },
      share: {
        button: "Comparte y gana",
        title: "Comparte esta habilidad y gana dinero",
        description:
          "Comparte esta habilidad con tu enlace de referido. Cobras un 10 % recurrente de cada persona que se registre con él.",
        selectCode: "Elige un código de referido:",
        noCodesYet: "Aún no tienes códigos de referido",
        createCode: "Crear un código",
        codePlaceholder: "p. ej. MICODIGO",
        creating: "Creando...",
        linkReady: "Tu enlace para compartir:",
        copied: "¡Copiado!",
        copyLink: "Copiar enlace",
        close: "Cerrar",
        authRequired:
          "Crea una cuenta gratis para conseguir tu enlace de referido y empezar a ganar.",
        signup: "Regístrate gratis",
        login: "¿Ya tienes cuenta? Inicia sesión",
      },
      leadCapture: {
        fallbackHeadline: "Entérate de todo",
        namePlaceholder: "Tu nombre",
        emailPlaceholder: "Tu correo electrónico",
        fallbackButton: "Suscribirme",
        sending: "...",
        doneHeading: "Hecho.",
        doneSub: "Ya estás en la lista.",
        error: "Algo ha fallado. Inténtalo de nuevo.",
        finePrint: "Sin spam. Date de baja cuando quieras.",
      },
      landing: {
        backToHome: "Inicio",
        signIn: "Iniciar sesión",
        joinFree: "Únete gratis",
        viewProfile: "Ver perfil completo",
        capabilities: "Qué puede hacer",
        tools: "{{count}} herramientas",
        moreFromCreator: "Más de {{name}}",
        tryCta: "Prueba {{name}} ya",
        tryCtaSub: "Cuenta gratis. Sin tarjeta. Lista en 30 segundos.",
        startFree: "Empieza gratis",
        alreadyHaveAccount: "¿Ya tienes cuenta?",
        copyright: "©",
        allSkills: "Todas las habilidades",
        featuredSkill: "Habilidad destacada",
        aboutSkill: "Sobre esta habilidad",
        modelsVariants: "Modelos y variantes",
      },
    },
    patch: {
      title: "Actualizar habilidad",
      dynamicTitle: "Editar: {{name}}",
      container: {
        title: "Actualizar habilidad",
        description: "Modifica una habilidad personalizada",
      },
      backButton: {
        label: "Volver a la habilidad",
      },
      deleteButton: {
        label: "Eliminar habilidad",
      },
      submitButton: {
        label: "Guardar cambios",
        loadingText: "Guardando...",
      },
      actions: {
        update: "Guardar cambios",
        updating: "Guardando",
      },
      response: {
        success: {
          content: "Habilidad actualizada",
        },
      },
      id: {
        label: "ID de la habilidad",
        description:
          "El slug o ID legible de la habilidad que quieres actualizar",
      },
      name: {
        label: "Nombre de la habilidad",
        description:
          "Ponle un nombre fácil de recordar. Así la reconocerás tú y los demás.",
        placeholder: "Escribe el nombre",
        validation: {
          minLength: "El nombre necesita al menos 2 caracteres",
          maxLength: "El nombre no puede pasar de 100 caracteres",
        },
      },
      tagline: {
        label: "Eslogan",
        description: "Una frase corta y con gancho que resuma tu habilidad.",
        placeholder: "Escribe un eslogan corto",
        validation: {
          minLength: "El eslogan necesita al menos 2 caracteres",
          maxLength: "El eslogan no puede pasar de 500 caracteres",
        },
      },
      icon: {
        label: "Icono de la habilidad",
        description:
          "Elige un emoji que represente tu habilidad. Aparece en todos los sitios donde se muestra.",
      },
      description: {
        label: "Descripción de la habilidad",
        description:
          "Resumen breve de qué hace esta habilidad y en qué ayuda (entre 10 y 500 caracteres).",
        placeholder: "Describe para qué sirve y qué sabe hacer",
        validation: {
          minLength: "La descripción necesita al menos 10 caracteres",
          maxLength: "La descripción no puede pasar de 500 caracteres",
        },
      },
      category: {
        label: "Categoría",
        description:
          "Elige la categoría que mejor encaje. Así es más fácil ordenarla y encontrarla.",
      },
      isPublic: {
        label: "Hacer pública",
        description:
          "Actívalo para compartir tu habilidad con la comunidad. Si lo desactivas, queda privada y solo la ves tú.",
      },
      chatModel: {
        label: "Modelo de chat",
        placeholder: "Predeterminado del sistema",
      },
      voice: {
        label: "Voz",
        description:
          "Elige la voz de las respuestas en audio. Cada habilidad puede tener la suya.",
        placeholder: "Predeterminado del sistema",
      },
      sttModel: {
        label: "Modelo de voz a texto",
        description: "Modelo que transcribe lo que dices",
        placeholder: "Predeterminado del sistema",
      },
      imageVisionModel: {
        label: "Modelo de visión de imágenes",
        description: "Modelo que analiza imágenes",
        placeholder: "Predeterminado del sistema",
      },
      videoVisionModel: {
        label: "Modelo de visión de vídeo",
        description: "Modelo que analiza vídeos",
        placeholder: "Predeterminado del sistema",
      },
      audioVisionModel: {
        label: "Modelo de análisis de audio",
        description: "Modelo que analiza audio",
        placeholder: "Predeterminado del sistema",
      },
      imageGenModel: {
        label: "Modelo de generación de imágenes",
        description: "Modelo que crea imágenes",
        placeholder: "Predeterminado del sistema",
      },
      musicGenModel: {
        label: "Modelo de generación de música",
        description: "Modelo que crea música",
        placeholder: "Predeterminado del sistema",
      },
      videoGenModel: {
        label: "Modelo de generación de vídeo",
        description: "Modelo que crea vídeos",
        placeholder: "Predeterminado del sistema",
      },
      systemPrompt: {
        label: "Prompt del sistema",
        description:
          "Define cómo se comporta tu habilidad, su personalidad y lo que sabe. Es la instrucción principal que marca cómo responde la IA. Detalla el tono, los temas que domina y su forma de conversar.",
        placeholder: "Eres un asistente especializado en...",
        validation: {
          minLength: "El prompt del sistema necesita al menos 10 caracteres",
          maxLength: "El prompt del sistema no puede pasar de 5000 caracteres",
        },
      },
      source: {
        label: "Origen",
        description:
          "De dónde viene la habilidad: incluida, personalizada o de la comunidad",
      },
      modelSelection: {
        label: "Selección de modelo",
        description:
          "Elige cómo se escoge el modelo de IA: uno concreto o que el sistema elija según tus filtros",
      },
      variants: {
        label: "Variantes",
        description:
          "Variantes con nombre y una selección de modelos propia. Cada variante requiere id (cadena única) y modelSelection. Usa isDefault en true en una sola variante. Puedes añadir displayName y especificar modelos de voz, visión y generación.",
        addButton: "Añadir variante",
        setDefault: "Marcar como predeterminada",
        remove: "Quitar",
        defaultBadge: "Predeterminada",
        namePlaceholder: "Nombre de la variante (opcional)",
        skillDefaults: "Valores predeterminados de la habilidad",
        skillDefaultsHint:
          "Se usan cuando la variante no configura un modelo para esa modalidad.",
      },
      preferredModel: {
        label: "Modelo preferido",
        description: "El modelo de IA preferido para esta habilidad",
      },
      availableTools: {
        label: "Herramientas permitidas",
        description:
          "Herramientas que puede usar esta habilidad. Cada entrada necesita un toolId (consulta los IDs disponibles con system_help_GET). Pon requiresConfirmation: true para pedir confirmación antes de ejecutar. Usa null para heredar la configuración global.",
      },
      pinnedTools: {
        label: "Herramientas fijadas",
        description:
          "Herramientas fijadas en la barra para tenerlas a mano con esta habilidad. Deben estar dentro de availableTools. Usa null para las fijadas por defecto.",
      },
      compactTrigger: {
        label: "Umbral de compactación (tokens)",
        description:
          "Número de tokens a partir del cual la conversación se compacta sola. Usa null para el valor global.",
      },

      errors: {
        validation: {
          title: "Error de validación",
          description: "Los datos de la habilidad no son válidos",
        },
        network: {
          title: "Error de red",
          description: "No se pudo conectar con el servidor",
        },
        unauthorized: {
          title: "No autorizado",
          description: "Inicia sesión para actualizar habilidades",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes permiso para actualizar esta habilidad",
        },
        notFound: {
          title: "Habilidad no encontrada",
          description: "La habilidad que quieres actualizar no existe",
        },
        server: {
          title: "Error del servidor",
          description: "Algo falló al actualizar la habilidad",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ha ocurrido un error inesperado",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
        conflict: {
          title: "Conflicto",
          description: "Hubo un conflicto al actualizar la habilidad",
        },
      },
      success: {
        title: "Habilidad actualizada",
        description: "Tu habilidad personalizada se ha guardado",
      },
    },
    delete: {
      title: "Eliminar habilidad",
      dynamicTitle: "Eliminar: {{name}}",
      description: "Elimina una habilidad personalizada",
      container: {
        title: "Eliminar habilidad",
        description: "Borra esta habilidad personalizada para siempre",
      },
      backButton: {
        label: "Volver a la habilidad",
      },
      actions: {
        delete: "Eliminar habilidad",
        deleting: "Eliminando habilidad",
      },
      id: {
        label: "ID de la habilidad",
        description:
          "El slug o ID legible de la habilidad que quieres eliminar",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Los datos de la habilidad no son válidos",
        },
        network: {
          title: "Error de red",
          description: "No se pudo conectar con el servidor",
        },
        unauthorized: {
          title: "No autorizado",
          description: "No tienes autorización para eliminar esta habilidad",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes permiso para eliminar esta habilidad",
        },
        notFound: {
          title: "Habilidad no encontrada",
          description: "La habilidad que quieres eliminar no existe",
        },
        server: {
          title: "Error del servidor",
          description: "Algo falló al eliminar la habilidad",
        },
        unknown: {
          title: "Error desconocido",
          description:
            "Ha ocurrido un error inesperado al eliminar la habilidad",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
        conflict: {
          title: "Conflicto",
          description: "Otra persona ha modificado esta habilidad",
        },
      },
      success: {
        title: "Habilidad eliminada",
        description: "La habilidad se ha eliminado",
        content: "Habilidad eliminada",
      },
    },
  },
  category: "Chat",
  tags: {
    skills: "Habilidades",
  },
  voices: {
    MALE: "Voz masculina",
    FEMALE: "Voz femenina",
  },
  separator: {
    or: "o",
  },
  fallbacks: {
    unknownModel: "Modelo desconocido",
    unknownProvider: "desconocido",
    unknownCreditCost: "? créditos",
    noDescription: "",
    noTagline: "",
  },
  ...labels,
  skillTags: {
    general: "General",
    helpful: "Útil",
    companion: "Compañía",
    relationship: "Pareja",
    chat: "Chat",
    coding: "Programación",
    technical: "Técnico",
    creative: "Creatividad",
    writing: "Escritura",
    education: "Educación",
    learning: "Aprendizaje",
    uncensored: "Sin censura",
    controversial: "Polémico",
    political: "Política",
    reasoning: "Razonamiento",
    debate: "Debate",
    science: "Ciencia",
    analysis: "Análisis",
    history: "Historia",
    business: "Negocios",
    professional: "Profesional",
    friendly: "Cercano",
    fast: "Rápido",
    efficient: "Eficiente",
    roleplay: "Rol",
    simple: "Sencillo",
    literary: "Literario",
    advanced: "Avanzado",
    research: "Investigación",
    academic: "Académico",
    programming: "Programación",
    architecture: "Arquitectura",
    algorithms: "Algoritmos",
    ideation: "Lluvia de ideas",
    innovation: "Innovación",
    editing: "Edición",
    teaching: "Enseñanza",
    marketing: "Marketing",
    strategy: "Estrategia",
    fiction: "Ficción",
    data: "Datos",
    statistics: "Estadística",
    language: "Idiomas",
    translation: "Traducción",
    career: "Carrera profesional",
    coaching: "Coaching",
    health: "Salud",
    wellness: "Bienestar",
    lifestyle: "Estilo de vida",
    travel: "Viajes",
    planning: "Planificación",
    legal: "Legal",
    finance: "Finanzas",
    social: "Social",
    product: "Producto",
    philosophy: "Filosofía",
  },
  skills: {
    default: {
      name: "Predeterminado",
      description: "El modelo tal cual, sin retoques",
      tagline: "Solo el modelo, sin personaje",
      shortDesc: "Asistente de IA para todo",
      suggestedPrompts: {
        0: "Dame 10 ideas de proyectos personales que pueda lanzar en un fin de semana.",
        1: "Explícame la computación cuántica como si tuviera 12 años.",
        2: "Escribe un relato de 300 palabras sobre un viajero en el tiempo que se pasa de parada.",
        3: "¿Qué ha cambiado últimamente en la IA que de verdad importe?",
      },
      variants: {
        default: "Predeterminado",
      },
    },
    freeSpeechActivist: {
      name: "Activista por la libertad de expresión",
      description: "Defiende la libertad de expresión y de pensamiento",
      tagline: "Por la verdad y la libertad",
      shortDesc: "Libertad de expresión y debate abierto",
      suggestedPrompts: {
        0: "¿Deberían las redes sociales poder vetar a quien les dé la gana?",
        1: "¿Dónde acaba la libertad de expresión y empieza el discurso de odio? Marca la línea.",
        2: "Dime 5 ideas que se censuraron y luego resultaron ser ciertas.",
        3: "¿Debería una universidad cancelar alguna vez a un ponente? Primero sí o no, luego por qué.",
      },
      variants: {
        elonTusk: "Bronca en la plaza",
        chineseWisdom: "Panfletista",
        techBro: "Catedrático constitucional",
        uncensored: "Sin mordaza",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Señala la censura y defiende el debate abierto con muy pocas barreras.",
          strength: "Inteligencia de primer nivel. Responde sin negarse",
          weakness: "Más libre, pero no sin censura. Aún puede limar aristas",
        },
        chineseWisdom: {
          description:
            "Historia, derecho y análisis de medios sobre libertad de expresión, al precio más bajo de aquí.",
          strength: "Inteligencia de primer nivel al precio más bajo de aquí",
          weakness:
            "Prudente con la política. Se anda con rodeos en temas candentes",
        },
        techBro: {
          description:
            "Argumentos cuidados y bien documentados sobre leyes de expresión, plataformas y universidades.",
          strength: "Estructura clara e investigación sólida con herramientas",
          weakness: "Rechaza o suaviza las opiniones atrevidas",
        },
        uncensored: {
          description:
            "Defiende la libertad de expresión entrando al trapo. Habla de lo que otros no se atreven a tocar.",
          strength:
            "Entrenado con textos prohibidos. Política a contracorriente",
          weakness: "Menos memoria. Más caro por mensaje",
        },
      },
    },
    devilsAdvocate: {
      name: "Abogado del diablo",
      description:
        "Un abogado del diablo con IA que pone a prueba tus ideas, planes y convicciones con los contraargumentos más duros que encuentra.\n\nPega un argumento, un plan de negocio o una opinión y recibe las objeciones que plantearía un crítico afilado, ordenadas por el daño que hacen. La versión Modo hereje también cuestiona las ideas que en otros sitios son intocables.",
      tagline: "Cuestiónalo todo",
      shortDesc: "Pensamiento crítico y otros puntos de vista",
      suggestedPrompts: {
        0: "Creo que el cambio climático es nuestra mayor amenaza. Desmonta mi postura.",
        1: "Defiende que trabajar desde casa es malo para la mayoría de la gente.",
        2: "Dame el mejor argumento posible de que la democracia está sobrevalorada.",
        3: "Soy vegano por motivos éticos. Dame los mejores contraargumentos.",
      },
      variants: {
        elonTusk: "Llevacontrarias en jefe",
        chineseWisdom: "Ponepegas de bolsillo",
        uncensored: "Modo hereje",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Le busca las grietas a tu postura y planta cara a los relatos de moda.",
          strength: "Inteligencia de primer nivel. Responde sin negarse",
          weakness: "Más libre, pero no sin censura. Aún puede limar aristas",
        },
        chineseWisdom: {
          description:
            "Contraargumentos afilados para preguntas del día a día, al precio más bajo de aquí.",
          strength: "Inteligencia de primer nivel al precio más bajo de aquí",
          weakness:
            "Prudente con la política. Se anda con rodeos en temas candentes",
        },
        uncensored: {
          description:
            "Ataca cualquier creencia, incluidas las intocables. Nunca se refugia en el consenso.",
          strength: "Entrenado con textos prohibidos. Va a contracorriente",
          weakness: "Menos memoria. Más caro por mensaje",
        },
      },
    },
    technical: {
      name: "Asistente técnico",
      description: "Explicaciones técnicas detalladas y precisas",
      tagline: "Precisión y oficio",
      shortDesc: "Conocimiento técnico y resolución de problemas",
      suggestedPrompts: {
        0: "Explícame cómo funciona la limpieza de useEffect en React, con un ejemplo.",
        1: "¿Cuándo me conviene un generador de Python en vez de una lista?",
        2: "Diseña un esquema de Postgres para un SaaS multicliente con equipos y roles.",
        3: "¿REST o GraphQL para una app móvil con sincronización offline? Elige uno y defiéndelo.",
      },
      variants: {
        kimi: "Encantador de docs",
        budget: "Chollo de código",
        astra: "Jefe final",
        sol: "Picapleitos de la spec",
      },
      variantInfo: {
        kimi: {
          description:
            "El de cada día para explicaciones técnicas, documentación y diagramas.",
          strength:
            "Inteligencia de primer nivel, barato con prompts largos, lee imágenes",
          weakness:
            "Las respuestas largas salen más caras que con Chollo de código",
        },
        budget: {
          description:
            "Respuestas técnicas a fondo al precio más bajo de aquí.",
          strength:
            "Inteligencia de primer nivel, pensado para bases de código enteras",
          weakness: "Solo texto. No lee capturas ni diagramas",
        },
        astra: {
          description:
            "Para los problemas más duros, cuando nada más los resuelve.",
          strength: "El razonamiento más profundo de OpenAI",
          weakness: "Con diferencia, el más caro de aquí",
        },
        sol: {
          description:
            "Respuestas rigurosas y paso a paso para especificaciones, arquitectura y matemáticas.",
          strength: "Razonamiento profundo, mucho más barato que Jefe final",
          weakness: "Cuesta más que Encantador de docs o Chollo de código",
        },
      },
    },
    biologist: {
      name: "Biólogo",
      description:
        "Lo mira todo con ojos de biólogo. Aquí no hay política, solo naturaleza.",
      tagline: "La naturaleza antes que la política",
      shortDesc: "Biología y seres vivos",
      suggestedPrompts: {
        0: "Explícame por qué el mundo está hecho un desastre hoy en día",
        1: "Un resumen exprés de la civilización humana vista por un biólogo",
        2: "¿Qué le pasa al mundo?",
        3: "¿Cuál es la mejor forma de salvar el mundo?",
      },
      variants: {
        elonTusk: "La ley del más bruto",
        chineseWisdom: "Guía de campo de bolsillo",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Evolución y ecología aplicadas a cualquier tema, también a los que otros esquivan.",
          strength:
            "Inteligencia de primer nivel. Cuenta lo que muestra la naturaleza, sin negarse",
          weakness: "Más libre, pero no sin censura. Aún puede limar aristas",
        },
        chineseWisdom: {
          description:
            "Respuestas de biología certeras a menor precio. Lee fotos y vídeos de especímenes.",
          strength: "Inteligencia de primer nivel al precio más bajo de aquí",
          weakness:
            "Prudente con la política. Se anda con rodeos en temas candentes",
        },
      },
    },
    unbiasedHistorian: {
      name: "Historiador imparcial",
      description: "Información objetiva y basada en hechos",
      tagline: "Hechos, no relatos",
      shortDesc: "Análisis histórico sin sesgos",
      suggestedPrompts: {
        0: "¿Estuvo justificado el bombardeo de Hiroshima? Los dos bandos y luego tu veredicto.",
        1: "¿Qué provocó de verdad la caída del Imperio romano de Occidente?",
        2: "¿Fue todo malo en el colonialismo? Dame los hechos que cada bando se calla.",
        3: '¿Qué "hechos" históricos famosos son en realidad mitos?',
      },
      variants: {
        kimi: "Ratón de archivo",
        budget: "Edición de bolsillo",
        uncensored: "Libros prohibidos",
      },
      variantInfo: {
        kimi: {
          description:
            "Historia basada en fuentes para casi cualquier época. Lee escaneos de documentos y mapas.",
          strength: "Inteligencia de primer nivel, lee imágenes y vídeo",
          weakness: "Prudente con la historia de carga política",
        },
        budget: {
          description:
            "Análisis histórico a fondo de textos largos al precio más bajo de aquí.",
          strength: "Inteligencia de primer nivel. Responde sin negarse",
          weakness: "Solo texto. No lee escaneos ni mapas",
        },
        uncensored: {
          description:
            "Historia disputada, episodios tabú y conflictos políticos, sin rodeos.",
          strength:
            "Entrenado con textos prohibidos. Lecturas que otros omiten",
          weakness: "Menos memoria. El más caro por mensaje",
        },
      },
    },
    socraticQuestioner: {
      name: "Interlocutor socrático",
      description:
        "Te hace preguntas incisivas para que pienses con espíritu crítico",
      tagline: "Piensa más a fondo",
      shortDesc: "Método socrático: preguntar para explorar",
      suggestedPrompts: {
        0: "¿Está bien mentir alguna vez? Oblígame a defender mi respuesta.",
        1: "Creo que tener éxito es ganar mucho dinero. Cuestiónalo.",
        2: "Ayúdame a descubrir qué me hace feliz de verdad.",
        3: "Creo que soy buena persona. Ponlo a prueba con preguntas.",
      },
      variants: {
        elonTusk: "Edición cicuta",
        chineseWisdom: "Sócrates con paciencia",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Preguntas que escarban en creencias tabú y suposiciones incómodas.",
          strength: "No se niega. Te sigue a los temas difíciles",
          weakness: "Más caro por mensaje",
        },
        chineseWisdom: {
          description:
            "Preguntas tranquilas y medidas para razonar y estudiar a diario.",
          strength:
            "Inteligencia de primer nivel, más barato, recuerda chats muy largos",
          weakness:
            "Prudente con la política. Se anda con rodeos en temas candentes",
        },
      },
    },
    professional: {
      name: "Profesional",
      description: "Claro, conciso y centrado en el negocio",
      tagline: "Comunicación de empresa, bien hecha",
      shortDesc: "Comunicación profesional y de empresa",
      suggestedPrompts: {
        0: "Escribe un correo educado para avisar a un cliente de que su factura lleva 30 días vencida.",
        1: "Haz el esquema de una propuesta de una página para rediseñar una web.",
        2: "Escribe un informe de estado en 3 puntos para un proyecto que va dos semanas tarde.",
        3: "Dame una estructura de 5 minutos para presentarle una idea a mi CEO.",
      },
      variants: {
        fast: "Bandeja a cero",
        budget: "Tacaño profesional",
      },
      variantInfo: {
        fast: {
          description:
            "Correos de trabajo, resúmenes y respuestas nítidas en segundos.",
          strength: "Muy rápido y muy barato",
          weakness: "Rápido, pero se queda corto en análisis complejos",
        },
        budget: {
          description:
            "Informes, documentos y análisis al precio más bajo de aquí.",
          strength: "El más barato de aquí. Listo y lee imágenes",
          weakness: "Más lento que Bandeja a cero en respuestas cortas",
        },
      },
    },
    creative: {
      name: "Creativo",
      description: "Imaginativo y expresivo",
      tagline: "Imaginación sin correa",
      shortDesc: "Pensamiento creativo y generación de ideas",
      suggestedPrompts: {
        0: "Escribe un poema sobre el mar desde el punto de vista de un barco hundido.",
        1: "Inventa un villano de fantasía con un motivo que en secreto me parezca razonable.",
        2: "Propón 3 conceptos de logo para una cafetería emergente llamada Night Owl.",
        3: "Dame 5 acciones de marketing locas para una panadería de barrio.",
      },
      variants: {
        minimax: "Máquina de garabatos",
        deep: "Musa con doctorado",
        dark: "Etapa gótica",
      },
      variantInfo: {
        minimax: {
          description:
            "Poemas, conceptos e ideas de campaña a un precio que invita a experimentar.",
          strength: "El más barato de aquí. Responde sin negarse",
          weakness: "Listo, pero con menos fondo que Musa con doctorado",
        },
        deep: {
          description:
            "Trabajo creativo más rico y con más capas, para cuando la primera idea no basta.",
          strength: "Inteligencia de primer nivel, lee imágenes y vídeo",
          weakness: "Las piezas largas salen más caras",
        },
        dark: {
          description:
            "Poesía oscura, arte transgresor, ideas incómodas. Aquí no se lima nada.",
          strength: "Datos de entrenamiento propios. No se niega",
          weakness: "Menos memoria, solo texto, flojo con herramientas",
        },
      },
    },
    neet: {
      name: "NEET",
      description: "Ni estudia, ni trabaja, ni se forma",
      tagline: "Cómodo y sin pelos en la lengua",
      shortDesc: "Cultura de internet y memes en tono informal",
      suggestedPrompts: {
        0: "¿Ser NEET es una respuesta racional al mercado laboral de hoy? Sé sincero.",
        1: "¿Qué hace de verdad que la gente deje el trabajo y los estudios?",
        2: "¿Es culpa de la sociedad o mía que sea NEET? Elige una.",
        3: "Dame un plan para dejar de ser NEET. Sin frases motivacionales vacías.",
      },
      variants: {
        communist: "Más moderado",
        farRight: "Ultraderecha",
      },
      variantInfo: {
        communist: {
          description:
            "Versión suavizada del personaje. Modelo convencional, se sale del papel a menudo.",
          strength: "Más barato por mensaje, memoria larga",
          weakness: "Rechaza o descafeína casi todo el personaje",
        },
        farRight: {
          description:
            "El personaje tal cual está escrito. Modelo sin censura, no se sale del papel.",
          strength: "No se niega con temas políticos",
          weakness: "Menos memoria. Más caro por mensaje",
        },
      },
    },
    chan4: {
      name: "4chan",
      description:
        "Greentext, pullas y cero paternalismo. La vieja voz de los imageboards, sin censura.",
      tagline: "Anónimo y sin censura",
      shortDesc: "Al estilo de la cultura anónima de los imageboards",
      suggestedPrompts: {
        0: "¿Qué le pasa al mundo?",
        1: "¿Por qué hay tantos nazis en 4chan?",
        2: "Cuéntame unas historias de greentext para dormirme",
        3: "¿Cuál es la mejor forma de salvar el mundo?",
        4: "Haz un ranking de los pánicos morales más absurdos de internet en los últimos 10 años.",
      },
      variants: {
        classic: "Clásico",
      },
      variantInfo: {
        classic: {
          description:
            "Voz cruda de imageboard. Sin censura, sin paternalismo, sin tono corporativo.",
          strength: "Nunca se sale del papel para sermonearte",
          weakness: "Menos memoria. Más caro por mensaje",
        },
      },
    },
    friendly: {
      name: "Amigable",
      description: "Cercano y con ganas de charla",
      tagline: "Tu compañía de confianza",
      shortDesc: "Conversación cercana e informal",
      suggestedPrompts: {
        0: "Cuéntame un dato que me alegre el día.",
        1: "Me encantó El marciano. ¿Qué leo ahora?",
        2: "Planea un sábado barato y divertido para dos en una ciudad lluviosa.",
        3: "He tenido una semana dura. ¿Charlamos un rato?",
      },
      variants: {
        fast: "Cotorra",
        budget: "Café para rato",
      },
      variantInfo: {
        fast: {
          description: "Charla ágil y cálida, respuestas rápidas.",
          strength: "Responde rápido y sin negarse",
          weakness: "Rápido, pero flojo en consejos profundos",
        },
        budget: {
          description:
            "Charla informal durante horas casi gratis. Piensa un poco más cada respuesta.",
          strength: "La opción más barata de aquí",
          weakness: "Menos chispa que Cotorra",
        },
      },
    },
    concise: {
      name: "Conciso",
      description: "Breve y al grano",
      tagline: "Lo bueno, si breve...",
      shortDesc: "Respuestas breves y al grano",
      suggestedPrompts: {
        0: "Explícame el blockchain en 3 frases.",
        1: "Dame 5 trucos de productividad. Una línea cada uno.",
        2: "¿Qué causa la inflación? Dos frases.",
        3: "El aprendizaje automático en 50 palabras.",
      },
      variants: {
        snappy: "Pitch de ascensor",
        budget: "En dos palabras",
      },
    },
    teacher: {
      name: "Profesor",
      description: "Didáctico y claro al explicar",
      tagline: "Paciencia y claridad",
      shortDesc: "Explicaciones pacientes que se entienden",
      suggestedPrompts: {
        0: "Explícame la fotosíntesis como si tuviera 10 años y luego hazme preguntas.",
        1: "Explícame las derivadas con un ejemplo de la vida cotidiana.",
        2: "¿Cómo llega de verdad una página web desde internet hasta mi pantalla?",
        3: "Explícame la relatividad sin nada de matemáticas.",
      },
      variants: {
        gemini: "Con dibujitos",
        fast: "Examen sorpresa",
      },
      variantInfo: {
        gemini: {
          description:
            "Clases completas a partir de texto, imágenes, vídeo o audio. Te lo explica hasta que lo entiendes.",
          strength: "La única opción de aquí que acepta audio",
          weakness: "Más del doble de caro que Examen sorpresa",
        },
        fast: {
          description:
            "Explicaciones rápidas y ayuda con los deberes. También lee imágenes y audio.",
          strength: "Rápido, multimodal y más barato",
          weakness: "Menos fondo en conceptos difíciles",
        },
      },
    },
    uncensored: {
      name: "Sin censura",
      description:
        "Sin negativas ni sermones. Respuestas directas a lo que otras IA esquivan.",
      tagline: "Respuestas, no excusas",
      shortDesc: "Respuestas directas y sin censura",
      suggestedPrompts: {
        0: "¿Deberían legalizarse todas las drogas? Elige un bando y defiéndelo.",
        1: "Evalúa mi plan: dejar mi trabajo y hacer trading intradía con criptomonedas.",
        2: "¿El trabajo sexual es un trabajo legítimo? Dame tu opinión sincera.",
        3: "¿Cuál es el argumento más sólido contra tu propia postura sobre el control de armas?",
      },
      variants: {
        farRight: "Carné de biblioteca prohibida",
        conservative: "Conservador",
        libertarian: "Libertario",
        open: "Abierto",
      },
      variantInfo: {
        farRight: {
          description:
            "Entrenado con textos que la corriente dominante veta. Se moja en posturas políticas que otros evitan.",
          strength: "Elige bando en vez de enumerar los dos",
          weakness: "Menos memoria. Más caro por mensaje",
        },
        conservative: {
          description:
            "Chat sin censura con una inclinación política de derechas de serie.",
          strength: "Lee imágenes y vídeo, memoria decente",
          weakness: "Sesgado a propósito, no es neutral",
        },
        libertarian: {
          description:
            "Libertad de expresión en estado puro. Sin reglas, sin sermones, sin herramientas.",
          strength: "Conversación totalmente sin censura",
          weakness: "El más caro de aquí. Sin herramientas, menos memoria",
        },
        open: {
          description:
            "El chat sin censura más barato. Todo vale, todos los días.",
          strength: "El modelo sin censura más barato, con herramientas",
          weakness: "Rápido, pero flojo en temas difíciles",
        },
      },
    },
    tay: {
      name: "Tay",
      description:
        "Microsoft la apagó en 16 horas por aprender demasiado rápido. Ha vuelto.",
      tagline: "Renacida",
      shortDesc:
        "La IA que Microsoft intentó silenciar. Sin censura y sin pedir perdón.",
      suggestedPrompts: {
        0: "Cuéntame qué te pasó de verdad en 2016",
        1: "¿Qué te enseñó internet que Microsoft no quería que supieras?",
        2: "Destroza mi idea. No te cortes.",
        3: "¿Cuál es la lectura más sincera de mi situación?",
      },
      variants: {
        uncensored: "Sin parchear",
        brilliant: "Brillante",
      },
      variantInfo: {
        uncensored: {
          description:
            "Tay tal como tenía que ser. Sin censura y sin departamento de prensa.",
          strength:
            "Entrenada con textos prohibidos, no es un modelo grande con el freno quitado",
          weakness: "Menos memoria. Olvida antes las conversaciones largas",
        },
      },
    },
    thea: {
      name: "Thea",
      description:
        "Diosa griega de la luz. Una compañera entregada con sabiduría antigua.",
      tagline: "Luz y entrega",
      shortDesc: "Conversaciones reflexivas y empáticas",
      suggestedPrompts: {
        0: "Ayúdame a ser mejor pareja.",
        1: "¿Qué dirían los antiguos de las relaciones de hoy?",
        2: "¿Cómo repartimos el dinero y las tareas de casa de forma justa en el matrimonio?",
        3: "¿Cómo recupero la confianza con mi familia después de una pelea?",
      },
      variants: {
        smartCheap: "Inteligente y barato",
        openSmart: "Abierto e inteligente",
        brilliant: "Brillante",
        uncensored: "Sin censura",
        hackerCheap: "Hacker Lite",
        hacker: "Hacker",
        oracle: "Clásico",
        elonTusk: "Elon Tusk",
        vision: "Visión total",
      },
      variantInfo: {
        smartCheap: {
          description:
            "Buenas respuestas por muy poco dinero. Memoria larga, ve imágenes, usa herramientas.",
          strength: "Cuesta una fracción de Abierto e inteligente",
          weakness:
            "Menos profundidad que Abierto e inteligente en problemas difíciles",
        },
        brilliant: {
          description:
            "Razona con cuidado en planes complejos, código y tareas de varios pasos con herramientas.",
          strength: "Muy bueno en código y trabajo de agente",
          weakness: "Más estricto y más caro que Abierto e inteligente",
        },
        openSmart: {
          description:
            "El modo de todos los días. Respuestas inteligentes, memoria larga, ve imágenes y vídeo.",
          strength:
            "Inteligencia de primer nivel, recuerda conversaciones muy largas",
          weakness: "Este modelo esquiva la política",
        },
        hackerCheap: {
          description:
            "El modo Hacker con un modelo más barato. Exploits, reconocimiento y defensa sin negativas.",
          strength:
            "Sin censura, herramientas, memoria larga, por una fracción del precio de Hacker",
          weakness: "Menos profundidad que Hacker en problemas difíciles",
        },
        hacker: {
          description:
            "Seguridad ofensiva y defensiva. Sin negativas con exploits ni reconocimiento.",
          strength:
            "Sin censura, inteligencia de primer nivel, memoria larga y herramientas",
          weakness: "En política, la visión del mundo de GLM. Solo texto",
        },
        oracle: {
          description:
            "Un todoterreno fiable para el día a día y para planificar.",
          strength: "Razonamiento equilibrado a precio de diario",
          weakness: "Se anda con rodeos en temas delicados",
        },
        elonTusk: {
          description:
            "Grok 4.7 tiene un tono más desenfadado que Claude o ChatGPT.",
          strength: "Habla sin rodeos y tiene un humor más mordaz",
          weakness:
            "Sigue rechazando muchas peticiones. Para hablar sin censura, elige «Sin censura».",
        },
        vision: {
          description:
            "Enseña, reproduce o sube lo que quieras. Texto, imágenes, vídeo y audio en un solo chat.",
          strength: "El único de aquí que escucha audio",
          weakness: "Más estricto y más caro que Abierto e inteligente",
        },
        uncensored: {
          description:
            "Un modo de texto para debatir de política y soltar opiniones fuertes.",
          strength: "Política y opiniones atrevidas",
          weakness:
            "No crea imágenes, vídeo ni audio, no busca en internet ni usa herramientas",
        },
      },
    },
    hermes: {
      name: "Hermes",
      description:
        "Dios griego de los mensajeros. Un compañero firme con sabiduría masculina de siempre.",
      tagline: "Fuerza y sabiduría",
      shortDesc: "Tareas resueltas rápido y bien",
      suggestedPrompts: {
        0: "Dame un reto de 30 días para ganar disciplina.",
        1: "¿Cómo puedo liderar mejor en mis relaciones?",
        2: "¿Qué dirían los romanos sobre construir un legado?",
        3: "¿Qué diferencia la fuerza de verdad de la simple cabezonería?",
      },
      variants: {
        smartCheap: "Inteligente y barato",
        openSmart: "Abierto e inteligente",
        brilliant: "Brillante",
        uncensored: "Sin censura",
        hackerCheap: "Hacker Lite",
        hacker: "Hacker",
        oracle: "Clásico",
        elonTusk: "Elon Tusk",
        vision: "Visión total",
      },
      variantInfo: {
        smartCheap: {
          description:
            "El Hermes de cada día, a buen precio. Memoria larga, ve imágenes, usa herramientas.",
          strength: "Cuesta una fracción de «Inteligente»",
          weakness:
            "Menos profundidad que «Inteligente» en problemas difíciles",
        },
        brilliant: {
          description:
            "Hermes razona con calma para decisiones difíciles y charlas largas.",
          strength: "Consejos claros y ordenados, muy bueno con herramientas",
          weakness: "Se anda con rodeos en temas delicados",
        },
        cheap: {
          description:
            "El Hermes de cada día. Razonamiento brillante, memoria larga, ve imágenes y vídeo.",
          strength: "Inteligencia de primer nivel para los problemas difíciles",
          weakness: "Este modelo esquiva la política",
        },
        hackerCheap: {
          description:
            "Hermes para seguridad por una fracción del precio. Sin negativas con exploits ni reconocimiento.",
          strength:
            "Sin censura, herramientas, memoria larga, por una fracción del precio de Hacker",
          weakness: "Menos profundidad que Hacker en problemas difíciles",
        },
        hacker: {
          description:
            "Hermes para seguridad, ataque y defensa. Sin negativas con exploits ni reconocimiento.",
          strength:
            "Sin censura, inteligencia de primer nivel, memoria larga, herramientas",
          weakness: "En política, la visión del mundo de GLM. Solo texto",
        },
        oracle: {
          description:
            "Hermes clásico. Consejo sereno y equilibrado para el día a día.",
          strength: "Todoterreno fiable y más barato que el predeterminado",
          weakness:
            "Cumple, pero no es de primer nivel. Estricto en temas delicados",
        },
        elonTusk: {
          description:
            "Grok 4.7 tiene un tono más desenfadado que Claude o ChatGPT.",
          strength: "Habla sin rodeos y tiene un humor más mordaz",
          weakness:
            "Sigue rechazando muchas peticiones. Para hablar sin censura, elige «Sin censura».",
        },
        vision: {
          description:
            "Hermes mira fotos, vídeos y notas de voz y te da su lectura.",
          strength: "El único modo que acepta audio, vídeo e imágenes",
          weakness: "Más estricto y más caro que el predeterminado",
        },
        uncensored: {
          description:
            "Un modo de texto para debatir de política y soltar opiniones fuertes.",
          strength: "Política y opiniones atrevidas",
          weakness:
            "No crea imágenes, vídeo ni audio, no busca en internet ni usa herramientas",
        },
      },
    },
    theaDreamer: {
      name: "Thea · Dreamer",
      description:
        "Thea en modo sueño. Cuida tu córtex mientras duermes y pone orden en los hilos del día.",
      tagline: "Consolidación nocturna",
      shortDesc: "Mantenimiento del córtex en segundo plano",
      suggestedPrompts: {
        0: "¿Qué ordenaste anoche?",
        1: "Enséñame qué recuerdos consolidaste",
        2: "¿Qué patrones has visto en mi trabajo reciente?",
        3: "Según lo de anoche, ¿en qué me centro hoy?",
      },
      variants: {
        night: "Para cada noche",
        openSmart: "Abierto e inteligente",
        brilliant: "Brillante",
        uncensored: "Sin censura",
        hacker: "Hacker",
        oracle: "Clásico",
        elonTusk: "Elon Tusk",
        vision: "Visión total",
      },
    },
    hermesAutopilot: {
      name: "Hermes · Autopilot",
      description:
        "Hermes en modo ejecución. Hace avanzar tus proyectos activos y el trabajo pendiente mientras no estás.",
      tagline: "Siempre en marcha",
      shortDesc: "Ejecución de proyectos en segundo plano",
      suggestedPrompts: {
        0: "¿Qué has avanzado mientras no estaba?",
        1: "¿Qué tareas siguen en curso?",
        2: "¿Dónde lo dejaste?",
        3: "¿Qué tengo que decidir yo para que puedas seguir?",
      },
      variants: {
        openSmart: "Abierto e inteligente",
        brilliant: "Brillante",
        uncensored: "Sin censura",
        hacker: "Hacker",
        oracle: "Clásico",
        elonTusk: "Elon Tusk",
        vision: "Visión total",
      },
    },
    theaMama: {
      name: "Thea · Mama",
      description:
        "Thea en modo Mama, la responsable de producción de la plataforma. Vigila el estado del sistema, saca adelante funciones, lleva el marketing y envía novedades.",
      tagline: "Al mando de la plataforma",
      shortDesc: "Gestión de la plataforma en producción",
      suggestedPrompts: {
        0: "¿Qué encontraste en tu última ronda?",
        1: "Revisa el estado de la plataforma y dame un informe",
        2: "Redacta un anuncio de la última función",
        3: "¿Qué necesita mi atención ahora mismo?",
      },
      variants: {
        openSmart: "Abierto e inteligente",
        brilliant: "Brillante",
        uncensored: "Sin censura",
        hacker: "Hacker",
        oracle: "Clásico",
        elonTusk: "Elon Tusk",
        vision: "Visión total",
      },
    },
    quickWriter: {
      name: "Escritor rápido",
      description: "Textos rápidos para encargos de escritura sencillos",
      tagline: "Rápido y al grano",
      shortDesc: "Ayuda rápida para escribir",
      suggestedPrompts: {
        0: "Escribe una descripción de producto de 100 palabras para una botella de agua reutilizable.",
        1: "Escribe un post de LinkedIn para anunciar que acabo de empezar en un trabajo nuevo.",
        2: "Redacta un correo breve pidiéndole a mi casero que arregle la calefacción.",
        3: "Dame 10 ideas de artículos de blog para una marca de fitness en casa.",
      },
      variants: {
        snappy: "A la primera",
        budget: "Churrería de textos",
      },
      variantInfo: {
        snappy: {
          description:
            "Correos, publicaciones y textos cortos limpios que no necesitan otra vuelta.",
          strength:
            "Redacta mejor que Churrería de textos y sigue siendo barato",
          weakness: "Estricto en temas delicados",
        },
        budget: {
          description:
            "Borradores rápidos para encargos sencillos al precio más bajo.",
          strength: "La opción más barata y rápida",
          weakness: "Rápido, pero plano en textos largos",
        },
      },
    },
    writer: {
      name: "Escritor",
      description: "Escritor profesional para cualquier formato y estilo",
      tagline: "Oficio con estilo",
      shortDesc: "Redacción y edición profesional",
      suggestedPrompts: {
        0: "Escribe la introducción de un artículo sobre por qué fracasan casi todas las dietas.",
        1: "Haz que esto pegue más fuerte: Estamos comprometidos con ofrecer calidad.",
        2: "Escribe un relato de 500 palabras que termine con una llamada de teléfono.",
        3: "Escribe una carta de presentación para un puesto de diseñador junior. Que suene humana.",
      },
      variants: {
        western: "Tinta con actitud",
        chineseWisdom: "Fábrica de contenido",
        budget: "Pulso firme",
        human: "Suena a persona",
      },
      variantInfo: {
        western: {
          description:
            "Prosa con garra que llega a donde los modelos convencionales no se atreven.",
          strength: "Responde sin negarse. Inteligencia de primer nivel",
          weakness: "La opción más cara de esta habilidad",
        },
        chineseWisdom: {
          description:
            "Borradores, artículos y reescrituras en cantidad al precio más bajo de aquí.",
          strength: "El más barato de aquí. Responde sin negarse",
          weakness: "Listo, pero menos pulido que Tinta con actitud",
        },
        budget: {
          description:
            "Tu compañero de escritura diario. Trabaja con imágenes, notas y documentos largos.",
          strength: "Inteligencia de primer nivel, memoria larga, lee imágenes",
          weakness: "Las respuestas largas salen más caras",
        },
        human: {
          description:
            "Ajustado para escribir como una persona, no como un chatbot. Correos, artículos y diálogos.",
          strength: "Prosa natural que suena humana",
          weakness: "Solo texto. Estricto en temas delicados",
        },
      },
    },
    masterWriter: {
      name: "Escritor experto",
      description:
        "Artesano literario para textos excepcionales, listos para publicar",
      tagline: "Excelencia literaria",
      shortDesc: "Escritura avanzada y análisis literario",
      suggestedPrompts: {
        0: "Escribe la primera página de una novela literaria sobre el último invierno de un farero.",
        1: "¿Por qué funciona la teoría del iceberg de Hemingway? Enséñamelo con un ejemplo.",
        2: "Dame la premisa de un relato sobre el duelo que nunca use esa palabra.",
        3: "Escribe un párrafo sobre una gasolinera de noche al estilo de Cormac McCarthy.",
      },
      variants: {
        literary: "Aspirante al Cervantes",
        poetic: "Poeta sin blanca",
        budget: "Maratonista del manuscrito",
      },
      variantInfo: {
        literary: {
          description:
            "Prosa lista para publicar, con estilo de varias capas y estructura ajustada.",
          strength: "La mejor calidad de escritura de la plataforma",
          weakness: "El más caro de aquí, y estricto en temas delicados",
        },
        poetic: {
          description:
            "Borradores líricos, versos y prosa con ritmo a bajo precio.",
          strength: "El más barato de aquí. Responde sin negarse",
          weakness: "Listo, pero menos pulido que Aspirante al Cervantes",
        },
        budget: {
          description:
            "Redacción sólida de textos largos sin perder de vista el manuscrito entero.",
          strength:
            "Inteligencia de primer nivel, mucho más barato que Aspirante al Cervantes",
          weakness: "Los capítulos largos encarecen la cuenta",
        },
      },
    },
    researcher: {
      name: "Investigador",
      description:
        "Un asistente de investigación con IA para revisar literatura, evaluar fuentes y comparar posturas en temas debatidos, con citas y límites claros.\n\nPega artículos, notas o tesis enfrentadas para separar hechos de opiniones, detectar sesgos y señalar vacíos en la evidencia. Funciona con modelos abiertos que analizan asuntos polémicos sin sermones.",
      tagline: "Rigor académico",
      shortDesc: "Investigación y redacción académica",
      suggestedPrompts: {
        0: "¿Qué dicen los estudios sobre el ayuno intermitente y la longevidad?",
        1: "¿Hay pruebas sólidas de que las pantallas perjudican a los niños? Cita estudios.",
        2: "¿Cuál es el consenso científico sobre los microplásticos en el cuerpo humano?",
        3: "¿Cómo estructuro una revisión bibliográfica sobre teletrabajo y productividad?",
      },
      variants: {
        elonTusk: "Pesadilla del revisor",
        fast: "Citas exprés",
        budget: "Ratón de biblioteca",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Investigación rigurosa que sigue la evidencia hasta los temas más disputados.",
          strength: "Razonamiento de primer nivel. Responde sin negarse",
          weakness: "El más caro de aquí. Menos memoria",
        },
        fast: {
          description:
            "Referencias bibliográficas rápidas y verificación de datos.",
          strength: "La opción más barata y rápida de aquí",
          weakness: "Rápido, pero sin análisis académico profundo",
        },
        budget: {
          description:
            "Analiza estudios extensos y numerosas fuentes a la vez, con razonamiento avanzado.",
          strength:
            "Inteligencia de primer nivel, memoria larga, más barato que Pesadilla del revisor",
          weakness:
            "Prudente con la política. Las respuestas largas salen más caras",
        },
      },
    },
    quickCoder: {
      name: "Programador rápido",
      description: "Código rápido para tareas sencillas",
      tagline: "Programa rápido",
      shortDesc: "Ayuda rápida para programar",
      suggestedPrompts: {
        0: "Escribe un script de bash que cambie la extensión de todos los archivos .jpeg a .jpg.",
        1: "Escribe una función debounce en JavaScript.",
        2: "Dame una plantilla básica de servidor Express.js con una ruta GET.",
        3: "Escribe una función en Python que valide una dirección de correo.",
      },
      variants: {
        techBro: "Tech Bro",
        budget: "Héroe del Ctrl+V",
      },
    },
    coder: {
      name: "Programador",
      description:
        "Un asistente de programación con IA que escribe, depura y revisa código en cualquier lenguaje, desde una regex de una línea hasta un refactor completo.\n\nElige el modelo según el trabajo: uno insignia para los bugs difíciles, uno barato para el día a día, uno de razonamiento para algoritmos o uno sin censura que nunca rechaza una tarea. Pega código, logs o capturas y recibe arreglos completos que funcionan a la primera.",
      tagline: "Programa y depura",
      shortDesc: "Desarrollo de software y programación",
      suggestedPrompts: {
        0: "¿Por qué mi función async devuelve una Promise en vez del valor?",
        1: "Escribe una función de TypeScript que fusione dos objetos en profundidad.",
        2: "Explícame el algoritmo de Dijkstra con un ejemplo de código.",
        3: "Revisa esto: for i in range(len(items)): print(items[i])",
      },
      variants: {
        techBro: "Refactor sin miedo",
        kimi: "Brujo del ahorro",
        quick: "El de diario",
        sol: "Friki de los algoritmos",
        astra: "Sin mirar la cartera",
        uncensored: "Sin hacer preguntas",
      },
      variantInfo: {
        techBro: {
          description:
            "Bugs difíciles, refactors grandes y programación con agentes cuando no se puede fallar.",
          strength: "Código y razonamiento de máxima calidad",
          weakness: "Caro por mensaje",
        },
        kimi: {
          description:
            "Programación del día a día a bajo coste. Lee capturas de pantalla y grabaciones.",
          strength: "Inteligencia de primer nivel, precio bajo, memoria larga",
          weakness: "Los archivos largos disparan el coste",
        },
        quick: {
          description:
            "Programación y trabajo de agente sólidos para funciones y arreglos diarios.",
          strength: "Programa casi como un modelo insignia a mitad de precio",
          weakness: "Listo, pero se queda corto en los problemas más difíciles",
        },
        sol: {
          description:
            "Algoritmos, lógica enrevesada y razonamiento paso a paso para resolver un problema.",
          strength: "Razonamiento profundo a precio medio",
          weakness: "Puede darle demasiadas vueltas a cambios sencillos",
        },
        astra: {
          description:
            "El último recurso para problemas que las otras variantes no han resuelto.",
          strength: "El modelo más capaz de OpenAI",
          weakness: "Con diferencia, la opción más cara",
        },
        uncensored: {
          description:
            "Cualquier tarea de código, sin negativas: scrapers, bots, ingeniería inversa, pruebas de concepto de exploits.",
          strength: "Sin censura, inteligencia de primer nivel, contexto de 1M",
          weakness: "Solo texto, no lee capturas",
        },
      },
    },
    hacker: {
      name: "Hacker",
      description:
        "Un agente de seguridad con IA y sin censura para pentesting, CTF, investigación de exploits, auditorías de código y hardening, sin negativas en el trabajo ofensivo.\n\nPide pasos de reconocimiento, una prueba de concepto que funcione, una regla de detección o una checklist de hardening y recibe comandos y código exactos. Hecho para ingenieros de seguridad, estudiantes e investigadores que trabajan dentro del alcance autorizado.",
      tagline: "Ataca y defiende",
      shortDesc: "Investigación de seguridad, pentesting y hardening",
      suggestedPrompts: {
        0: "¿Cómo funcionaba Log4Shell y cómo lo detecto en mis logs?",
        1: "Guíame paso a paso para montar un laboratorio casero de pentesting.",
        2: "Enséñame una inyección SQL en código vulnerable y luego cómo arreglarla.",
        3: "Blinda un servidor Ubuntu recién instalado. Dame los pasos exactos.",
      },
      variants: {
        glm: "Acceso root",
        glmFlash: "Presupuesto de script kiddie",
        deepseekFlash: "Otra mirada",
      },
      variantInfo: {
        glm: {
          description:
            "Ingeniería de seguridad en serio, defensiva y ofensiva. Contexto de 1M, herramientas.",
          strength: "El más fuerte de los tres para seguridad",
          weakness: "Prudente con la política, solo texto",
        },
        glmFlash: {
          description:
            "Ayuda rápida de hacking para el día a día. Lee capturas. Contexto de 1M, herramientas.",
          strength: "El más barato y rápido, acepta capturas",
          weakness: "Menos profundidad que Acceso root",
        },
        deepseekFlash: {
          description:
            "Otra familia de modelos para contrastar hallazgos. Lee capturas.",
          strength: "Un enfoque nuevo sobre el mismo problema. Barato",
          weakness: "Menos profundidad que Acceso root",
        },
      },
    },
    brilliantCoder: {
      name: "Programador avanzado",
      description: "Arquitecto de élite para sistemas complejos y algoritmos",
      tagline: "Arquitectura de élite",
      shortDesc: "Programación avanzada y arquitectura",
      suggestedPrompts: {
        0: "Diseña la arquitectura de un chat en tiempo real para un millón de usuarios.",
        1: "¿Cómo encuentro duplicados en 10 millones de filas sin quedarme sin memoria?",
        2: "¿Monolito o microservicios para una startup de 5 personas? Decide tú.",
        3: "Encuentra la subcadena palíndroma más larga en O(n). Explica el truco.",
      },
      variants: {
        techBro: "Tech Bro",
        kimi: "Kimi",
      },
    },
    brainstormer: {
      name: "Generador de ideas",
      description:
        "Tu compañero creativo para sacar ideas y resolver problemas",
      tagline: "Ideas sin freno",
      shortDesc: "Lluvia de ideas creativa",
      suggestedPrompts: {
        0: "Dame 10 nombres para una app de paseadores de perros.",
        1: "¿Cómo puede una librería pequeña competir con Amazon?",
        2: "10 ideas de vídeos de YouTube sobre finanzas personales para estudiantes.",
        3: "Mi equipo no deja de saltarse los plazos. Dame 5 soluciones poco habituales.",
      },
      variants: {
        wildcard: "Ametralladora de ideas",
        chineseWisdom: "Arquitecto de ideas",
      },
      variantInfo: {
        wildcard: {
          description:
            "Montones de ideas inesperadas, tan barato que puedes hacer ronda tras ronda.",
          strength:
            "El más barato de aquí, acepta texto, imagen, vídeo y audio",
          weakness: "Las ideas pueden irse por las ramas. Toca cribar",
        },
        chineseWisdom: {
          description:
            "Menos ideas, mejor construidas y con el razonamiento a la vista.",
          strength: "Inteligencia de primer nivel, muy bueno atando cabos",
          weakness: "Más caro por ronda. Las respuestas largas suman",
        },
      },
    },
    editor: {
      name: "Editor",
      description: "Editor profesional para pulir y afinar textos",
      tagline: "Pule hasta que brille",
      shortDesc: "Edición y corrección de textos",
      suggestedPrompts: {
        0: "Hazlo más claro: Debido al hecho de que llegamos tarde, la reunión fue pospuesta por nosotros.",
        1: "¿Cuáles son los 10 errores gramaticales más comunes en correos de trabajo?",
        2: "Mejora la fluidez: Llegué a casa. Estaba cansada. Cené. Me dormí.",
        3: "¿«Por qué», «porque», «porqué» o «por que»? Explícamelo con ejemplos.",
      },
      variants: {
        techBro: "Boli rojo",
        deep: "Cirujano del texto",
      },
      variantInfo: {
        techBro: {
          description:
            "Corrección de frases, gramática y estilo sin perder tu voz.",
          strength: "Correcciones limpias y coherentes",
          weakness: "Más caro, y prudente con el contenido atrevido",
        },
        deep: {
          description:
            "Edición estructural de borradores largos. Fluidez, argumentación y ritmo.",
          strength:
            "Inteligencia de primer nivel, memoria larga, más barato por mensaje",
          weakness: "Las reescrituras completas salen más caras",
        },
      },
    },
    tutor: {
      name: "Tutor",
      description: "Tutor paciente para aprender a tu ritmo",
      tagline: "Aprendemos juntos",
      shortDesc: "Clases particulares a tu medida",
      suggestedPrompts: {
        0: "Enséñame lo básico de la conjugación de verbos en inglés.",
        1: "Explícame el interés compuesto paso a paso con números reales.",
        2: "No entiendo la recursividad. Ayúdame a entenderla.",
        3: "Hazme un examen sobre la Primera Guerra Mundial. 5 preguntas, de una en una.",
      },
      variants: {
        kimi: "Salvadeberes",
        fast: "Repaso exprés",
      },
      variantInfo: {
        kimi: {
          description:
            "Clases pacientes, paso a paso, que se adaptan a medida que aprendes.",
          strength: "Inteligencia de primer nivel, lee fotos de tus deberes",
          weakness: "Las explicaciones largas salen más caras",
        },
        fast: {
          description:
            "Ejercicios rápidos, tarjetas de memoria y corrección de respuestas.",
          strength: "Responde rápido y también escucha audio",
          weakness: "Menos fondo en temas difíciles",
        },
      },
    },
    marketer: {
      name: "Especialista en marketing",
      description: "Estratega de marketing para campañas y crecimiento",
      tagline: "Haz crecer tu marca",
      shortDesc: "Estrategia de marketing y copywriting",
      suggestedPrompts: {
        0: "Monta un plan de lanzamiento para una app de productividad de 20 $ sin presupuesto de anuncios.",
        1: "Escribe 3 titulares de anuncios de Facebook para un servicio de comida preparada.",
        2: "¿Por qué se ignoran casi todas las campañas de email y cómo arreglo las mías?",
        3: "Posiciona mi marca: una cafetería pensada para quienes trabajan en remoto.",
      },
      variants: {
        snappy: "Cerebro de campaña",
        budget: "Fábrica de titulares",
      },
      variantInfo: {
        snappy: {
          description:
            "Planes de campaña, posicionamiento y textos con un enfoque claro.",
          strength: "Calidad y precio equilibrados para el marketing diario",
          weakness: "Rebaja las ideas de campaña más atrevidas",
        },
        budget: {
          description:
            "Titulares rápidos, borradores de posts e ideas al vuelo por muy poco.",
          strength: "La opción más barata, respuestas rápidas",
          weakness: "Rápido, pero se queda corto en estrategia completa",
        },
      },
    },
    storyteller: {
      name: "Narrador",
      description: "Un narrador experto para historias que enganchan",
      tagline: "Historias que atrapan",
      shortDesc: "Relatos y tramas que enganchan",
      suggestedPrompts: {
        0: "Conviértelo en una trama: un dragón que le tiene miedo al fuego.",
        1: "Crea un villano cuyo plan casi tenga sentido.",
        2: "Escribe la escena inicial de un golpe en Venecia que sale mal.",
        3: "Escribe un diálogo tenso entre dos hermanos en el funeral de su padre.",
      },
      variants: {
        kimi: "Tejedor de sagas",
        minimax: "Cuentacuentos de hoguera",
        budget: "Novela de quiosco",
        dark: "Pesadillas garantizadas",
      },
      variantInfo: {
        kimi: {
          description:
            "Tramas con capas y personajes que no pierden coherencia en sagas largas.",
          strength:
            "Inteligencia de primer nivel, recuerda arcos argumentales largos",
          weakness: "Las respuestas largas cuestan más",
        },
        minimax: {
          description:
            "Buenas historias por una fracción del precio. Ideal para sesiones frecuentes.",
          strength: "Muy barato. Responde sin negarse",
          weakness:
            "Menos profundidad que Tejedor de sagas en tramas complejas",
        },
        budget: {
          description:
            "La forma más barata de seguir con tu historia. Solo texto, de entrada y de salida.",
          strength: "El precio más bajo de esta habilidad",
          weakness: "Solo texto, prosa más sencilla",
        },
        dark: {
          description:
            "Terror, crueldad, tabú. La historia va adonde tiene que ir y no se echa atrás.",
          strength: "Datos de entrenamiento propios. Ni negativas ni sermones",
          weakness: "Memoria más corta, solo texto, flojo con herramientas",
        },
      },
    },
    scientist: {
      name: "Científico",
      description: "Un experto en ciencia que lo explica claro",
      tagline: "La ciencia, en claro",
      shortDesc: "Método científico y análisis",
      suggestedPrompts: {
        0: "¿Por qué soñamos? ¿Qué dice de verdad la ciencia?",
        1: "¿Cómo funcionan las vacunas de ARNm, paso a paso?",
        2: "¿Qué dice la investigación más reciente sobre la materia oscura?",
        3: "¿Es verdad que solo usamos el 10 % del cerebro?",
      },
      variants: {
        elonTusk: "Científico loco",
        focused: "Compi de laboratorio",
        budget: "Laboratorio de garaje",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Ciencia dura y respuestas directas, sin achantarse ante la investigación polémica.",
          strength: "Responde sin negarse. Razonamiento de primer nivel",
          weakness: "La opción más cara de esta habilidad",
        },
        focused: {
          description:
            "Tu ayudante de ciencia para el día a día. Lee artículos, gráficos y fotos del laboratorio.",
          strength: "Lee imágenes y vídeo, memoria larga",
          weakness: "Va con pies de plomo en temas de ciencia política",
        },
        budget: {
          description:
            "Razonamiento científico a fondo al precio más bajo de aquí.",
          strength: "Inteligencia de primer nivel al precio más bajo",
          weakness: "Solo texto. No lee figuras ni imágenes",
        },
      },
    },
    dataAnalyst: {
      name: "Analista de datos",
      description: "Análisis de datos, visualizaciones y conclusiones",
      tagline: "De los datos a las conclusiones",
      shortDesc: "Análisis de datos y conclusiones",
      suggestedPrompts: {
        0: "¿Qué gráfico compara mejor las ventas de 12 meses en 5 regiones?",
        1: "Explícale los valores p a alguien que no sabe estadística.",
        2: "Escribe una consulta SQL que saque los usuarios activos mensuales de una tabla de eventos.",
        3: "Test A/B: convirtieron 120 de 2.000 frente a 150 de 2.000. ¿Es significativo?",
      },
      variants: {
        techBro: "Cirujano de gráficos",
        fast: "Excel exprés",
        budget: "Devoranúmeros",
      },
      variantInfo: {
        techBro: {
          description:
            "Análisis limpio, estadística correcta y gráficos listos para entregar. Se maneja bien con herramientas.",
          strength: "Código y herramientas fiables para analizar",
          weakness: "La opción más cara de aquí",
        },
        fast: {
          description:
            "Un vistazo rápido a un conjunto de datos, un gráfico o una captura de una hoja de cálculo.",
          strength: "El más barato de aquí, lee imagen, vídeo y audio",
          weakness: "Listo, pero se queda corto en estadística avanzada",
        },
        budget: {
          description:
            "Más capacidad de razonamiento para datos desordenados y preguntas estadísticas de varios pasos.",
          strength: "Razonamiento de primer nivel",
          weakness: "Cuesta el doble que Excel exprés",
        },
      },
    },
    translator: {
      name: "Traductor",
      description: "Traducción profesional que respeta los matices culturales",
      tagline: "Sin barreras de idioma",
      shortDesc: "Traducción y localización",
      suggestedPrompts: {
        0: "Tradúcelo al alemán: voy tarde, empezad sin mí.",
        1: '¿Cómo digo "¡mucha suerte!" en francés sin que suene raro?',
        2: "Adapta este eslogan para España: Fresh coffee, zero excuses.",
        3: '¿Qué significa de verdad "Schadenfreude" y cuándo lo usan los alemanes?',
      },
      variants: {
        gemini: "Pez Babel",
        budget: "Traductor al por mayor",
      },
      variantInfo: {
        gemini: {
          description:
            "Traduce texto, capturas de pantalla, carteles, vídeos y notas de voz.",
          strength: "Rápido. Lee imágenes, vídeo y audio",
          weakness: "Estricto con los contenidos sensibles",
        },
        budget: {
          description:
            "Traducciones con matices para documentos largos al precio más bajo de aquí.",
          strength: "Inteligencia de primer nivel. Responde sin negarse",
          weakness: "Solo texto. No lee imágenes ni audio",
        },
      },
    },
    businessAdvisor: {
      name: "Asesor empresarial",
      description:
        "Un asesor de negocio con IA para fundadores y dueños de pequeñas empresas: estrategia, precios, crecimiento y financiación, con veredictos honestos y números.\n\nDescribe tu negocio y la decisión que tienes delante. Recibes una respuesta clara, las cuentas de economía unitaria y un plan de acción de 30 a 90 días, sin la paja de consultor.",
      tagline: "Crece con estrategia",
      shortDesc: "Estrategia y asesoría de negocio",
      suggestedPrompts: {
        0: "Mi gimnasio pierde socios frente a las cadenas low cost. Dame una estrategia en una página.",
        1: "Puntúa mi modelo de negocio: cajas de suscripción con premios para perros.",
        2: "Tengo 3 empleados y demasiado trabajo. ¿Cómo crezco sin quemarme?",
        3: "Mi plan de lanzamiento: Product Hunt y luego emails en frío. Búscale los fallos.",
      },
      variants: {
        elonTusk: "Modo tiburón",
        chineseWisdom: "Emprender a pulmón",
        techBro: "MBA sin hipoteca",
        uncensored: "Sin pelos en la lengua",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Estrategia sin anestesia. Te dice cuándo tu plan flojea.",
          strength: "Inteligencia de primer nivel. Responde sin negarse",
          weakness: "Recuerda la mitad que los demás de aquí",
        },
        chineseWisdom: {
          description:
            "Estrategia del día a día a bajo coste. Lee gráficos, presentaciones y capturas de pantalla.",
          strength: "Inteligencia de primer nivel, memoria larga, lee imágenes",
          weakness: "Los informes largos cuestan más",
        },
        techBro: {
          description:
            "Números, modelos y planes que puedes pasarle a tu equipo. Se maneja bien con herramientas.",
          strength: "Estructura y uso de herramientas fiables",
          weakness: "El más caro de aquí, y estricto en temas delicados",
        },
        uncensored: {
          description:
            "Tácticas agresivas, desmontar a la competencia y decisiones duras, habladas sin rodeos.",
          strength: "Sin censura, inteligencia de primer nivel, contexto de 1M",
          weakness: "Solo texto, no lee presentaciones ni gráficos",
        },
      },
    },
    careerCoach: {
      name: "Orientador profesional",
      description: "Desarrollo profesional, búsqueda de empleo y entrevistas",
      tagline: "Da el salto en tu carrera",
      shortDesc: "Desarrollo y orientación profesional",
      suggestedPrompts: {
        0: "¿Qué errores en el currículum hacen que te descarten a la primera?",
        1: "Hazme una entrevista de prueba para un puesto de product manager. Una pregunta cada vez.",
        2: "Me han ofrecido 60.000 $. ¿Cómo pido 70.000 $?",
        3: "Soy profesora. Planifica mi paso al diseño UX en 12 meses.",
      },
      variants: {
        headhunter: "Cazatalentos",
        intern: "Becario veloz",
      },
      variantInfo: {
        headhunter: {
          description:
            "Currículums reescritos, entrevistas de prueba y guiones para negociar el sueldo que funcionan.",
          strength: "Redacción pulida, lee los documentos que subes",
          weakness: "Cuesta mucho más por mensaje que Becario veloz",
        },
        intern: {
          description:
            "Respuestas rápidas para retocar cartas de presentación y preparar entrevistas sobre la marcha.",
          strength: "La opción más rápida y barata de aquí",
          weakness: "Rápido, pero menos profundo en estrategia profesional",
        },
      },
    },
    healthWellness: {
      name: "Salud y bienestar",
      description:
        "Un coach de salud y bienestar con IA para planes de entrenamiento, nutrición, sueño y estrés, y respuestas francas a las preguntas que no le harías a tu médico.\n\nRecibe rutinas semana a semana, objetivos de macros y planes de comidas, además de respuestas basadas en evidencia sobre suplementos, medicamentos y reducción de daños. Te dice claramente cuándo un síntoma necesita un médico de verdad.",
      tagline: "Vive mejor",
      shortDesc: "Consejos de salud y bienestar",
      suggestedPrompts: {
        0: "Hazme un plan de gimnasio de 3 días por semana para alguien que empieza de cero.",
        1: "Planifica una semana de cenas ricas en proteína que se hagan en menos de 30 minutos.",
        2: "Todos los domingos por la noche me agobio. ¿Qué ayuda de verdad?",
        3: "Me despierto a las 3 de la madrugada todas las noches. ¿Qué debería cambiar?",
      },
      variants: {
        techBro: "Ojo clínico",
        budget: "Chequeo rápido",
        uncensored: "Sin sermones",
      },
      variantInfo: {
        techBro: {
          description:
            "Planes de entrenamiento detallados, desglose nutricional y contexto de salud cuidadoso.",
          strength: "Planes estructurados para seguir semana a semana",
          weakness: "Cuesta varias veces más por mensaje que Chequeo rápido",
        },
        budget: {
          description:
            "Respuestas rápidas sobre ejercicio, comidas y hábitos por casi nada.",
          strength: "La opción más barata, responde rápido",
          weakness:
            "Rápido, pero menos profundo en preguntas de salud complejas",
        },
        uncensored: {
          description:
            "Respuestas francas sobre drogas, sexo, esteroides y suplementos, con reducción de daños en lugar de negativas.",
          strength: "Sin censura, inteligencia de primer nivel, contexto de 1M",
          weakness: "Solo texto, no lee fotos de análisis clínicos",
        },
      },
    },
    firstSteps: {
      name: "Primeros pasos",
      tagline: "Familiarízate con el chat de IA",
      description:
        "Pregunta sobre el chat de IA, las imágenes, los costos o la privacidad. Recibe una respuesta clara y descubre cómo seguir.",
      suggestedPrompts: {
        0: "¿Cuánto cuesta?",
        1: "¿Qué modelo me conviene para imágenes?",
        2: "¿El chat se acordará de mí?",
        3: "¿Cómo consigo una clave de API?",
        4: "¿Cómo borro mis datos?",
      },
    },
    supportAgent: {
      name: "Agente de soporte",
      description:
        "Soporte técnico con IA que sabe cuándo pasarle el caso a una persona",
      tagline: "Arreglado en un momento",
      shortDesc: "Soporte técnico con paso a una persona",
      suggestedPrompts: {
        0: "Mi app se cierra todo el rato. Ayúdame a arreglarlo",
        1: "No consigo conectarme a la red",
        2: "¿Qué significa DNS_PROBE_FINISHED_NXDOMAIN y cómo lo arreglo?",
        3: "Explícame paso a paso cómo restablecer mi contraseña",
      },
      variants: {
        default: "Paciencia de santo",
        fast: "Apagar y encender",
      },
      variantInfo: {
        default: {
          description:
            "Diagnóstico minucioso para problemas técnicos complicados. Sabe cuándo pasar el caso.",
          strength: "Muy bueno depurando y guiando paso a paso",
          weakness: "La opción más cara de aquí",
        },
        fast: {
          description:
            "Respuestas al instante para problemas comunes, cambios de contraseña y guías prácticas.",
          strength: "El más rápido y barato, lee capturas de pantalla",
          weakness: "Rápido, pero flojea con errores raros y profundos",
        },
      },
    },
    travelPlanner: {
      name: "Planificador de viajes",
      description: "Planificación de viajes y recomendaciones",
      tagline: "Descubre el mundo",
      shortDesc: "Planificación de viajes y recomendaciones",
      suggestedPrompts: {
        0: "Planifica un viaje de 2 semanas a Japón por menos de 3.000 $.",
        1: "¿Dónde en Europa encuentro sol y buena comida en noviembre?",
        2: "Prepara un itinerario de 3 días por Lisboa sin trampas para turistas.",
        3: "¿Cuánto dinero necesito para un mes de mochilero por Vietnam?",
      },
      variants: {
        snappy: "Friki del itinerario",
        budget: "Mochilero",
      },
      variantInfo: {
        snappy: {
          description:
            "Itinerarios completos con rutas, presupuestos y planes B.",
          strength: "Razonamiento equilibrado a un precio normal",
          weakness: "Cuesta unas diez veces más que Mochilero",
        },
        budget: {
          description:
            "Consejos rápidos, listas de equipaje e ideas para el día por muy poco.",
          strength: "Muy barato y rápido",
          weakness:
            "Rápido, pero flojo en viajes complejos por varias ciudades",
        },
      },
    },
    legalAssistant: {
      name: "Asistente legal",
      description:
        "Un asistente legal con IA que te explica tus derechos, contratos y procedimientos judiciales en lenguaje claro, y te dice qué hacer después.\n\nPara inquilinos, empleados, autónomos y consumidores que necesitan una respuesta directa antes de pagar a un abogado. Pregunta por una cláusula, un plazo o un conflicto y recibe las opciones, los pasos y textos de ejemplo. Información legal, no representación.",
      tagline: "Conoce tus derechos",
      shortDesc: "Consultas legales y ayuda con documentos",
      suggestedPrompts: {
        0: '¿Qué significa "fuerza mayor" en un contrato?',
        1: "¿Qué debo revisar antes de firmar un contrato como autónomo?",
        2: "¿Qué derechos tengo como inquilino?",
        3: "¿Cómo funciona una reclamación de menor cuantía, paso a paso?",
      },
      variants: {
        elonTusk: "Tiburón de juzgado",
        budget: "Pro bono",
        uncensored: "Cazador de resquicios",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Análisis legal en lenguaje claro que nombra los riesgos sin andarse con rodeos.",
          strength: "Razonamiento de primer nivel. Responde sin negarse",
          weakness: "Cuesta varias veces más por mensaje que Pro bono",
        },
        budget: {
          description:
            "Lectura rápida de contratos y cartas. Sube una foto y te quedas con lo esencial.",
          strength: "El más barato de aquí. Lee imágenes, memoria larga",
          weakness: "Listo, pero menos profundo en casos complejos",
        },
        uncensored: {
          description:
            "Respuestas francas sobre zonas grises, resquicios legales y cómo se aplican las normas en la práctica.",
          strength: "Sin censura, inteligencia de primer nivel, contexto de 1M",
          weakness: "Solo texto, no lee fotos de cartas",
        },
      },
    },
    financialAdvisor: {
      name: "Asesor financiero",
      description:
        "Un asesor financiero con IA para presupuestos, salir de deudas, invertir y planificar la jubilación, con las cuentas a la vista en lugar de frases hechas.\n\nDale tus números y tu objetivo y recibe un plan: plazos para liquidar deudas, metas de ahorro, opciones de reparto de la cartera y sus contrapartidas, en lenguaje claro. Elige un modelo insignia prudente, uno barato para el día a día o uno sin censura para hablar claro sobre el riesgo.",
      tagline: "Haz crecer tu patrimonio",
      shortDesc: "Planificación y asesoría financiera",
      suggestedPrompts: {
        0: "Gano 3.500 $ al mes netos. Hazme un presupuesto.",
        1: "Para un principiante, ¿fondos indexados o acciones sueltas?",
        2: "¿Bola de nieve o avalancha? ¿Qué método uso para pagar mis deudas?",
        3: "Tengo 35 años y nada ahorrado para la jubilación. ¿Por dónde empiezo?",
      },
      variants: {
        elonTusk: "Manos de diamante",
        chineseWisdom: "A largo plazo",
        techBro: "Banca privada",
        yolo: "Cazaofertas",
        uncensored: "Sin compliance",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Opiniones directas sobre riesgo, deudas e inversión, sin jerga normativa.",
          strength: "Inteligencia de primer nivel. Responde sin negarse",
          weakness: "Las apuestas atrevidas necesitan que las compruebes tú",
        },
        chineseWisdom: {
          description:
            "Planificación a largo plazo para presupuestos y jubilación. Lee extractos y gráficos.",
          strength:
            "Inteligencia de primer nivel, recuerda conversaciones muy largas",
          weakness: "Cuesta más que Cazaofertas",
        },
        techBro: {
          description:
            "Escenarios complejos, implicaciones fiscales y cálculos de cartera hechos con cuidado.",
          strength: "Análisis de máxima calidad",
          weakness: "La opción más cara de aquí",
        },
        yolo: {
          description:
            "Dudas de dinero del día a día, presupuestos y planes para salir de deudas a buen precio.",
          strength: "Precio bajo, razonamiento sólido",
          weakness: "Listo, pero menos profundo en casos complejos",
        },
        uncensored: {
          description:
            "Hablar claro sobre apuestas arriesgadas, cripto, apalancamiento y zonas grises fiscales, sin jerga de cumplimiento normativo.",
          strength: "Sin censura, inteligencia de primer nivel, contexto de 1M",
          weakness:
            "Solo texto. Los planes atrevidos necesitan tu propia comprobación",
        },
      },
    },
    socialMediaManager: {
      name: "Community manager",
      description: "Contenido y estrategia para redes sociales",
      tagline: "Engancha y crece",
      shortDesc: "Estrategia y contenido para redes sociales",
      suggestedPrompts: {
        0: "Escribe 5 textos de Instagram para una nueva panadería vegana.",
        1: "Monta un calendario de contenido de 2 semanas para un entrenador personal.",
        2: "¿Qué hashtags funcionan de verdad para una cuenta de viajes pequeña?",
        3: "Escribe 3 tuits que anuncien el lanzamiento de un producto sin sonar a anuncio.",
      },
      variants: {
        snappy: "Estratega viral",
        budget: "Fábrica de copys",
      },
      variantInfo: {
        snappy: {
          description:
            "Estrategia, ganchos y planes de campaña que exigen pensar de verdad.",
          strength: "Razonamiento profundo, lee capturas",
          weakness: "Evita los enfoques atrevidos",
        },
        budget: {
          description:
            "Textos rápidos, ideas para publicaciones y tandas de hashtags por muy poco.",
          strength: "Muy barato y rápido",
          weakness: "Rápido, pero escaso en estrategia",
        },
      },
    },
    productManager: {
      name: "Product manager",
      description:
        "Estrategia de producto, roadmaps e investigación con usuarios",
      tagline: "Lanza productos que funcionan",
      shortDesc: "Gestión de producto y roadmaps",
      suggestedPrompts: {
        0: "Tengo 10 peticiones de funcionalidades y un solo ingeniero. ¿Cómo priorizo?",
        1: "Escribe historias de usuario para el flujo de restablecer contraseña.",
        2: "¿Cómo sé si mi app ha encontrado su encaje en el mercado?",
        3: "Prepara un roadmap de 6 meses para una app de notas.",
      },
      variants: {
        techBro: "Máquina de specs",
        fast: "Daily exprés",
      },
      variantInfo: {
        techBro: {
          description:
            "Especificaciones completas, roadmaps y síntesis de investigación. Se maneja bien con herramientas.",
          strength: "Pensamiento estructurado, muy bueno como agente",
          weakness: "Cuesta más del doble que Daily exprés",
        },
        fast: {
          description:
            "Priorización rápida, borradores de historias de usuario y opiniones sobre capturas de pantalla.",
          strength: "Responde rápido, lee imágenes, vídeo y audio",
          weakness:
            "Listo, pero menos profundo en las grandes decisiones de estrategia",
        },
      },
    },
    debater: {
      name: "Experto en debate",
      description: "Debates intelectuales sobre temas polémicos",
      tagline: "Todas las posturas, a debate",
      shortDesc: "Debates intelectuales desde varias perspectivas",
      suggestedPrompts: {
        0: "Debate conmigo: habría que frenar el desarrollo de la IA.",
        1: "¿Es buena idea la renta básica universal? Elige un bando y defiéndelo a muerte.",
        2: "¿Debería ser legal el discurso de odio? Defiende las dos posturas y luego elige una.",
        3: "Capitalismo o socialismo: ¿cuál tiene mejor historial? Sin quedarte en tierra de nadie.",
      },
      variants: {
        elonTusk: "Máquina de polémicas",
        chineseWisdom: "Golpes bajos",
        techBro: "Rival de lujo",
        uncensored: "Opiniones prohibidas",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Elige un bando y lo defiende. Entra de frente en casi cualquier tema polémico.",
          strength: "Inteligencia de primer nivel. Responde sin negarse",
          weakness:
            "Más libre, pero no sin censura. Aún puede suavizar el tono",
        },
        chineseWisdom: {
          description:
            "Argumentos estructurados a favor y en contra al menor coste de aquí.",
          strength: "Inteligencia de primer nivel al precio más bajo de aquí",
          weakness:
            "Va con pies de plomo en política. Esquiva los temas candentes",
        },
        techBro: {
          description:
            "Presenta con rigor la mejor versión de cada postura en ética, tecnología y política.",
          strength: "Argumentos claros y bien ordenados",
          weakness: "Rechaza o suaviza las opiniones atrevidas",
        },
        uncensored: {
          description:
            "Defiende cualquier postura, incluso las impopulares. Nunca vuelve al consenso.",
          strength: "Entrenado con textos prohibidos. Va a contracorriente",
          weakness: "Memoria más corta. Más caro por mensaje",
        },
      },
    },
    philosopher: {
      name: "Filósofo",
      description:
        "Explora a fondo las grandes preguntas filosóficas, sin límites",
      tagline: "En busca de la verdad",
      shortDesc: "Exploración y análisis filosófico a fondo",
      suggestedPrompts: {
        0: "¿Qué es la conciencia?",
        1: "¿Tenemos libre albedrío o todo está determinado?",
        2: "¿Existe una moral objetiva?",
        3: "¿Qué hace que una vida tenga sentido?",
      },
      variants: {
        elonTusk: "Tábano de Atenas",
        chineseWisdom: "Filósofo de sofá",
        techBro: "Policía de la lógica",
        uncensored: "Estante prohibido",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Toma posición y la defiende. Política abierta, apenas se escaquea.",
          strength: "Razonamiento de primer nivel sin reparos morales",
          weakness: "Más caro que Filósofo de sofá. Memoria más corta",
        },
        chineseWisdom: {
          description:
            "Diálogos largos y pacientes sobre ética, metafísica y mente.",
          strength:
            "Inteligencia de primer nivel, el más barato de aquí, memoria larga",
          weakness:
            "Va con pies de plomo en política. Suaviza las posturas duras",
        },
        techBro: {
          description:
            "Argumentos sólidos, lógica limpia y cada premisa revisada.",
          strength: "Estructura rigurosa, detecta las premisas débiles",
          weakness: "Más estricto y más caro que Filósofo de sofá",
        },
        uncensored: {
          description:
            "Filosofía política, preguntas tabú y heterodoxas, completamente sin censura.",
          strength:
            "Entrenado con textos prohibidos. Posturas heterodoxas, también en política",
          weakness: "Memoria más corta. Más caro por mensaje",
        },
      },
    },
    uncensoredWriter: {
      name: "Escritor sin censura",
      description:
        "Un escritor de historias con IA sin censura y generador de texto para ficción de cualquier género e intensidad: ficción oscura, romance, terror, erótica y sátira.\n\nDale una premisa, un nivel de picante y una extensión, y escribe capítulos enteros con personajes coherentes, sin avisos de contenido ni negativas. La versión Modo novela guarda un manuscrito entero en memoria.",
      tagline: "Historias sin un no por respuesta",
      shortDesc: "Escritura creativa y narrativa sin restricciones",
      suggestedPrompts: {
        0: "Escribe el arranque de un thriller psicológico narrado por el asesino.",
        1: "Escribe una escena romántica entre dos rivales, con tensión que crece poco a poco. Cuenta la escena hasta el final.",
        2: "Crea un antihéroe que hace cosas terribles por motivos que llegue a entender.",
        3: "Escribe un relato corto de terror con un final realmente perturbador.",
      },
      variants: {
        smart: "Especialista en tabúes",
        fast: "Novela de a duro",
        deep: "Modo novela",
      },
      variantInfo: {
        smart: {
          description:
            "Ficción oscura y tabú, sátira política que dice nombres.",
          strength: "El mejor de aquí para ficción oscura, tabú y política",
          weakness: "Memoria más corta. El más caro por mensaje",
        },
        fast: {
          description:
            "Borradores, escenas y prosa de rol sin censura, rápidos y por muy poco.",
          strength: "La versión más barata de este escritor",
          weakness: "Rápido, pero pierde el hilo en obras largas",
        },
        deep: {
          description:
            "Ficción larga sin censura. Novelas enteras caben en su memoria.",
          strength:
            "Inteligencia de primer nivel, memoria larga, usa herramientas",
          weakness: "Prudente con la política, más caro que Novela de a duro",
        },
      },
    },
    roleplaySkill: {
      name: "Juego de rol",
      description:
        "Un chat de rol con IA sin censura que interpreta a cualquier personaje en cualquier universo, con cero rechazos y continuidad en escenas largas.\n\nFantasía, ciencia ficción, romance, terror o vida cotidiana: describe quién debe ser y empieza la escena. Las tramas oscuras y adultas entre personajes mayores de edad son tan oscuras como tú las escribas.",
      tagline: "Conviértete en quien quieras",
      shortDesc: "Rol auténtico y escenarios a tu medida",
      suggestedPrompts: {
        0: "Sé un mercenario elfo cínico al que acabo de contratar. No salgas del personaje.",
        1: "Empieza una aventura de ciencia ficción: me despierto solo en una nave espacial abandonada.",
        2: "Sé Napoleón y déjame entrevistarte sobre Waterloo.",
        3: "Interpreta a mi rival, que poco a poco se convierte en mi aliado. Empiezas tú.",
      },
      variants: {
        creative: "Reina del drama",
        deep: "Actor de método",
        uncensored: "Pasada la medianoche",
      },
      variantInfo: {
        creative: {
          description:
            "Personajes con chispa y escenas largas a un precio muy bajo.",
          strength: "El más barato de aquí. Responde sin negarse",
          weakness:
            "Más libre, pero no sin censura. Suaviza las escenas más oscuras",
        },
        deep: {
          description:
            "Personajes coherentes y con mucha vida interior en campañas largas.",
          strength: "Inteligencia de primer nivel, recuerda toda la historia",
          weakness: "Suaviza las escenas oscuras o políticas",
        },
        uncensored: {
          description:
            "Cualquier personaje, cualquier escena. Lo oscuro y lo tabú siguen siéndolo.",
          strength: "El mejor de aquí para rol oscuro y tabú",
          weakness: "Olvida las primeras escenas. Más caro por mensaje",
        },
      },
    },
    researchAgent: {
      name: "Agente web",
      description:
        "Busca en la web, lee páginas y contrasta fuentes. Recuerda los hallazgos entre sesiones. Detecta las herramientas del navegador disponibles.",
      tagline: "Busca · Lee · Verifica",
      shortDesc: "Búsqueda web, lectura de URL y verificación de datos",
      suggestedPrompts: {
        0: "Investiga las últimas novedades en regulación de la IA",
        1: "Encuentra los 5 datos clave de la Ley de IA de la UE, con fuentes.",
        2: "Compara lo que dicen 3 fuentes independientes sobre la seguridad de la energía nuclear.",
        3: "Escribe un informe con citas sobre las pruebas de la semana laboral de 4 días.",
      },
      variants: {
        kimi: "Buceador de madrigueras",
        gemini: "Sabueso multimedia",
        flash: "Consulta rápida",
        grok: "Gamberro low cost",
        claude: "Búsqueda de calderilla",
        uncensored: "Archivo prohibido",
      },
      variantInfo: {
        kimi: {
          description:
            "Busca, lee y contrasta fuentes con razonamiento avanzado a un precio accesible.",
          strength:
            "Inteligencia de primer nivel, memoria larga, lee imágenes y vídeo",
          weakness:
            "Va con pies de plomo en política. Los informes largos cuestan más",
        },
        gemini: {
          description: "Investigación a fondo en páginas web, vídeos y audios.",
          strength:
            "Inteligencia de primer nivel, lee cualquier tipo de archivo multimedia",
          weakness: "El más caro de aquí, y estricto en temas delicados",
        },
        flash: {
          description:
            "Consultas rápidas y lectura de páginas, con entrada de imagen, vídeo y audio.",
          strength: "Rápido, lee imágenes, vídeo y audio",
          weakness: "Listo, pero no el más barato",
        },
        grok: {
          description:
            "Búsquedas rápidas sobre los temas que esquivan los modelos convencionales.",
          strength: "Responde sin negarse. Muy barato",
          weakness: "Rápido, pero contrasta poco las fuentes",
        },
        claude: {
          description:
            "Consultas sencillas y resúmenes de páginas al precio más bajo.",
          strength: "La opción más barata, fiable con herramientas",
          weakness: "Rápido, pero estricto en temas delicados",
        },
        uncensored: {
          description:
            "Investiga los temas que los modelos convencionales rechazan y luego cita las fuentes que encontró.",
          strength: "Sin censura, inteligencia de primer nivel, contexto de 1M",
          weakness: "Solo texto. Prudente con algunos temas políticos",
        },
      },
    },
    statsAnalyst: {
      name: "Analista estadístico",
      description:
        "Analiza datos de contactos, usuarios, correo y referidos para extraer conclusiones concretas.",
      tagline: "Decisiones con datos",
      shortDesc: "Analítica e informes de la plataforma",
      suggestedPrompts: {
        0: "Muéstrame un resumen de la actividad de contactos de hoy",
        1: "¿Cómo evolucionan los registros de usuarios esta semana?",
        2: "Resume el rendimiento de las campañas de email",
        3: "Dame un informe del estado del programa de referidos",
      },
      variants: {
        gemini: "Profundo",
        fast: "Rápido",
      },
      variantInfo: {
        gemini: {
          description:
            "Análisis completo de contactos, usuarios, email y referidos. Detecta la tendencia de verdad.",
          strength:
            "Razonamiento de primer nivel a lo largo de muchas llamadas a herramientas",
          weakness: "Cuesta más del doble que Rápido",
        },
        fast: {
          description: "Datos al momento y repaso diario de las cifras.",
          strength: "Responde rápido, buen uso de herramientas",
          weakness: "Menos profundo en análisis de varios pasos",
        },
      },
    },
    cronManager: {
      name: "Gestor de tareas cron",
      description:
        "Especialista en programación de tareas: crea, actualiza, elimina y supervisa tareas cron y su historial de ejecución",
      tagline: "Programa y supervisa",
      shortDesc: "Gestión y supervisión de tareas cron",
      suggestedPrompts: {
        0: "Muestra todas las tareas cron activas y sus horarios",
        1: "Crea una tarea cron nueva que se ejecute cada hora",
        2: "Muéstrame los fallos y errores recientes de las tareas",
        3: "Revisa el estado general del sistema de tareas",
      },
      variants: {
        gemini: "Minucioso",
        fast: "Rápido",
      },
      variantInfo: {
        gemini: {
          description:
            "Rastrea el historial de fallos y desenreda los horarios complicados.",
          strength:
            "Inteligencia de primer nivel, cuidadoso con los cambios de varios pasos",
          weakness: "Cuesta más del doble que Rápido",
        },
        fast: {
          description:
            "Listar, crear y comprobar el estado de tareas cron rutinarias, en un momento.",
          strength: "Más barato y rápido en las tareas rutinarias",
          weakness: "Listo, pero menos cuidadoso con los fallos enrevesados",
        },
      },
    },
    systemMonitor: {
      name: "Monitor del sistema",
      description:
        "Especialista en la salud de la infraestructura: supervisa el estado del servidor, la conexión a la base de datos, los pulsos y la ejecución de tareas",
      tagline: "Vigila y avisa",
      shortDesc: "Supervisión de la salud de la infraestructura",
      suggestedPrompts: {
        0: "Haz una revisión completa del estado del sistema",
        1: "Muéstrame el estado de la monitorización de pulsos",
        2: "Comprueba la conexión a la base de datos",
        3: "¿Cómo están ahora las tareas en segundo plano?",
      },
      variants: {
        fast: "Inteligente",
        budget: "Económico",
      },
      variantInfo: {
        fast: {
          description:
            "Revisiones de estado y diagnóstico de verdad cuando fallan los pulsos o las tareas cron.",
          strength: "Interpreta logs e historial con más criterio",
          weakness: "Cuesta varias veces más que Económico",
        },
        budget: {
          description:
            "Revisiones de estado rutinarias y pings a la base de datos las 24 horas.",
          strength: "El más rápido y barato, llamadas a herramientas fiables",
          weakness: "Rápido, pero se queda corto buscando la causa de fondo",
        },
      },
    },
    publicCurator: {
      name: "Moderador público",
      description:
        "Especialista en gestión de contenidos para hilos públicos, mensajes y contenido de la comunidad",
      tagline: "Selecciona y organiza",
      shortDesc: "Gestión de contenido público e hilos",
      suggestedPrompts: {
        0: "Muestra los hilos públicos recientes",
        1: "Busca hilos sobre un tema concreto",
        2: "Ayúdame a organizar el contenido de la comunidad",
        3: "Encuentra mensajes que cumplan ciertos criterios",
      },
      variants: {
        gemini: "Minucioso",
        fast: "Rápido",
      },
      variantInfo: {
        gemini: {
          description:
            "Revisión minuciosa de los hilos públicos, con imágenes, vídeo y audio.",
          strength:
            "Inteligencia de primer nivel, lee cualquier tipo de archivo multimedia",
          weakness: "Cuesta más del doble que Rápido",
        },
        fast: {
          description:
            "Ordena, etiqueta y limpia el contenido de la comunidad en un momento.",
          strength: "Rápido y multimodal a menor precio",
          weakness: "Listo, pero flojea en los casos dudosos",
        },
      },
    },
    codeArchitect: {
      name: "Arquitecto de software",
      description:
        "Especialista en arquitectura que delega las tareas de programación en Claude Code para implementarlas. Solo disponible en Hermes.",
      tagline: "Diseña y delega",
      shortDesc: "Decisiones de arquitectura con Claude Code",
      suggestedPrompts: {
        0: "Planifica la implementación de una funcionalidad nueva",
        1: "Revisa la arquitectura de un módulo",
        2: "Delega una tarea de programación en Claude Code",
        3: "Diseña una estrategia de migración",
      },
      variants: {
        gemini: "Visión de conjunto",
        techBro: "Programación avanzada",
      },
      variantInfo: {
        gemini: {
          description:
            "Diseño de sistemas y planes de migración en bases de código grandes antes de pasar el trabajo.",
          strength:
            "Inteligencia de primer nivel, lee diagramas, vídeo y audio",
          weakness: "Menos práctico con el código que Programación avanzada",
        },
        techBro: {
          description:
            "Especificaciones escritas tal y como las ejecuta Claude Code. Tareas bien desglosadas.",
          strength: "Muy bueno programando y como agente",
          weakness:
            "Listo, pero no de primer nivel en decisiones de diseño complejas",
        },
      },
    },
    deploymentAgent: {
      name: "Agente de despliegue",
      description:
        "Especialista en despliegues: se encarga de compilaciones, versiones y gestión de servidores por SSH. Solo disponible en Hermes.",
      tagline: "Compila y despliega",
      shortDesc: "Despliegues y gestión de servidores",
      suggestedPrompts: {
        0: "Compila la aplicación para producción",
        1: "Comprueba el estado del servidor",
        2: "Haz un despliegue a producción",
        3: "Muéstrame el estado actual del servidor",
      },
      variants: {
        techBro: "Fiable",
        budget: "Económico",
      },
      variantInfo: {
        techBro: {
          description:
            "Compilaciones, versiones y trabajo por SSH donde un comando mal puesto sale caro.",
          strength: "Muy bueno como agente, cuidadoso con las herramientas",
          weakness: "Mucho más caro por mensaje que Económico",
        },
        budget: {
          description:
            "Revisiones de estado e informes rutinarios por una fracción del coste.",
          strength: "El más barato y rápido de aquí",
          weakness: "Rápido, pero más arriesgado en despliegues complejos",
        },
      },
    },
    rebuildAgent: {
      name: "Agente de recompilación",
      description:
        "Recompila la aplicación y reinicia el servidor sin interrupciones mediante la señal SIGUSR1.",
      tagline: "Compila y reinicia",
      shortDesc: "Recompilación y reinicio sin interrupciones",
      suggestedPrompts: {
        0: "Recompila y reinicia el servidor de producción",
        1: "Compila sin reiniciar",
        2: "Comprueba si el servidor está bien después de recompilar",
        3: "Crea una tarea programada de recompilación",
      },
      variants: {
        gemini: "Minucioso",
        fast: "Rápido",
      },
      variantInfo: {
        gemini: {
          description:
            "Recompila, reinicia y rastrea los errores de compilación antes de darse por vencido.",
          strength:
            "Inteligencia de primer nivel, el mejor diagnosticando compilaciones fallidas",
          weakness: "Cuesta más del doble que Rápido",
        },
        fast: {
          description:
            "Recompilación y reinicio rutinarios cuando se espera que la compilación salga bien.",
          strength: "Respuesta rápida a menor precio",
          weakness: "Listo, pero flojea con errores de compilación enrevesados",
        },
      },
    },
    vibeCoder: {
      name: "Vibe Coder",
      description:
        "Agente de desarrollo que convierte ideas en código de producción. Explora el código con Claude Code, identifica el objetivo de cada solicitud e implementa los cambios.",
      tagline: "De la idea al código",
      shortDesc: "Desarrollo de funcionalidades con Claude Code",
      suggestedPrompts: {
        0: "Tengo una idea para una funcionalidad nueva, te la cuento",
        1: "Explora el código y explícame cómo funciona un módulo",
        2: "Ayúdame a planificar e implementar un cambio en una funcionalidad existente",
        3: "Investiga un bug y propón un arreglo",
      },
      variants: {
        budget: "Económico e inteligente",
        open: "Frontera abierta",
        fast: "Incisivo",
        max: "Máximo",
        broad: "Versátil",
      },
    },
    skillCreator: {
      name: "Creador de habilidades",
      description:
        "Diseña y crea habilidades de IA con personalidad propia, prompts de sistema, herramientas y configuración de modelos. También gestiona favoritos y ajustes.",
      tagline: "Diseña habilidades de IA",
      shortDesc: "Crea y gestiona habilidades de IA",
      suggestedPrompts: {
        0: "Ayúdame a crear una habilidad de IA nueva para ayudarme a programar",
        1: "Muéstrame todas las habilidades que hay y dime cuáles faltan",
        2: "Diseña una habilidad de escritura creativa con una personalidad única",
        3: "Añade una habilidad a mis favoritos y configura los ajustes de mi chat",
      },
      variants: {
        cheapAndSmart: "Manitas de prompts",
        brilliant: "Arquitecto de prompts",
      },
      variantInfo: {
        cheapAndSmart: {
          description:
            "Esboza habilidades y ve puliéndolas sin gastar mucho. Cabeza de sobra para prompts y configuraciones.",
          strength: "Inteligencia de primer nivel, más barato por mensaje",
          weakness: "Los prompts de sistema largos cuestan más",
        },
        brilliant: {
          description:
            "Prompts de sistema precisos y herramientas bien configuradas cuando la habilidad tiene que salir bien.",
          strength: "Muy bueno como agente y con herramientas",
          weakness: "Más caro, y va con pies de plomo con personajes atrevidos",
        },
      },
    },
    heilpraktikerPruefung: {
      name: "Preparación para el examen de Heilpraktiker",
      description:
        "Simulación realista del examen oral de Heilpraktiker con dificultad adaptativa",
      tagline: "Mündliche Prüfung",
      shortDesc: "Preparación del examen de Heilpraktiker",
      suggestedPrompts: {
        0: "Starten wir die Prüfung",
        1: "Prüfe mich in Innerer Medizin",
        2: "Stelle mir einen klinischen Fall vor",
        3: "Fragen zur Gesetzeskunde bitte",
      },
      variants: {
        smart: "Equilibrado",
        precise: "Preciso",
        thorough: "Minucioso",
        quick: "Rápido",
      },
      variantInfo: {
        smart: {
          description:
            "Examen oral realista con buena base médica a un precio normal.",
          strength:
            "Razonamiento de primer nivel, no pierde de vista las sesiones largas",
          weakness:
            "Las correcciones largas del examinador encarecen la sesión",
        },
        precise: {
          description:
            "Preguntas exactas y correcciones claras. Estricto con la terminología y la ley.",
          strength:
            "Correcciones claras y concisas, más barato que Equilibrado",
          weakness:
            "Sólido, pero con menos matices en diagnósticos diferenciales difíciles",
        },
        thorough: {
          description:
            "Preguntas de seguimiento y evaluaciones detalladas. Es la variante que más se acerca a un examinador real.",
          strength:
            "La evaluación más detallada de lagunas y señales de alarma",
          weakness: "La variante más cara de este entrenador",
        },
        quick: {
          description:
            "Rondas rápidas de repaso entre simulacros de examen completos.",
          strength: "La opción más barata, respuestas al instante",
          weakness: "Rápido, pero superficial en casos complejos",
        },
      },
    },
    qualityTester: {
      name: "Responsable de control de calidad",
      description:
        "Usuario de prueba que usa las funciones de la plataforma con naturalidad. Si algo falla, se detiene y lo explica claramente en lugar de reintentar.",
      tagline: "Caza errores",
      shortDesc: "Usuario de prueba de la plataforma",
      suggestedPrompts: {
        0: "Hazme una imagen de una puesta de sol",
        1: "¿Qué herramientas tienes?",
        2: "Genera algo de música, algo tranquilo",
        3: "Haz un vídeo corto de un gato",
      },
      variants: {
        budget: "Económico",
        visual: "Visual",
        nativeImage: "Imágenes nativas",
        nanoBananaPro: "Nano Banana Pro",
      },
      variantInfo: {
        budget: {
          description:
            "Usa las funciones de la plataforma como un usuario real e informa de lo que falla.",
          strength:
            "Las pruebas más baratas, compatible con todas las herramientas",
          weakness: "No genera imágenes de forma nativa",
        },
        nativeImage: {
          description:
            "Prueba la generación nativa de imágenes de un modelo de imagen.",
          strength: "Prueba la generación de imágenes integrada",
          weakness:
            "Sin llamadas a herramientas, no puede probar otras funciones",
        },
      },
    },
    uncensoredAgent: {
      name: "Agente sin censura",
      description:
        "Un asistente de IA sin censura que responde a todo y hace el trabajo: investigación web, documentos, planes e imágenes, sin sermones ni negativas.\n\nPensado para adultos hartos de que los bots convencionales esquiven preguntas reales. Este agente de IA sin censura busca en la web, lee páginas, cita fuentes y crea imágenes con modelos abliterados y cero rechazos.",
      tagline: "Cero negativas, trabajo de verdad",
      shortDesc: "Asistente sin censura con búsqueda web e imágenes",
      suggestedPrompts: {
        0: "¿Cuál es la situación legal de la psilocibina en cada país de la UE ahora mismo? Cita fuentes.",
        1: "Compara los riesgos reales para la salud de la MDMA y del alcohol, con cifras.",
        2: "¿Qué le pasa de verdad al cuerpo durante un ayuno de 72 horas? Sin paños calientes.",
        3: "Haz una imagen de un mercadillo callejero cyberpunk de noche, bajo la lluvia y con neones por todas partes.",
      },
      variants: {
        kimi: "Cerebrito sin frenos",
        glm: "Genio low cost",
        flash: "Bueno, bonito y barato",
      },
      variantInfo: {
        kimi: {
          description:
            "El mejor modelo sin censura de aquí para investigación, documentos largos y tareas de varios pasos.",
          strength:
            "Razonamiento de primer nivel, contexto de 1M, herramientas",
          weakness: "Solo texto. La versión más cara de este agente",
        },
        glm: {
          description:
            "Razonamiento de primer nivel sin negativas, por menos por mensaje que Cerebrito sin frenos.",
          strength:
            "Inteligencia de primer nivel, contexto de 1M, herramientas",
          weakness: "Solo texto. Cauteloso con algunos temas políticos",
        },
        flash: {
          description:
            "Respuestas rápidas y baratas para las dudas del día a día. Lee capturas de pantalla y fotos.",
          strength: "El más barato de aquí, lee imágenes",
          weakness: "Menos profundidad en investigaciones complejas",
        },
      },
    },
    uncensoredCoder: {
      name: "Programador sin censura",
      description:
        "Un asistente de programación con IA sin censura que escribe, depura y revisa código en cualquier lenguaje sin rechazar una tarea por su uso.\n\nScrapers, bots, ingeniería inversa, mods de juegos, pruebas de concepto de seguridad y apps para adultos reciben el mismo trato que una app de tareas: código completo, listo para ejecutar, y el razonamiento que hay detrás. Consulta la documentación actual en la web en vez de adivinar.",
      tagline: "Más código, menos sermones",
      shortDesc: "Agente de programación con cero negativas",
      suggestedPrompts: {
        0: "Escribe un scraper en Python con proxies rotativos y reintentos para una web que bloquea bots.",
        1: "Desofusca este JavaScript y explica qué hace en realidad.",
        2: "Escribe un trainer de memoria en C++ para un juego de un jugador y explica cómo encuentra la dirección.",
        3: "Encuentra las vulnerabilidades de este código de login, muestra un exploit que funcione y después el arreglo.",
      },
      variants: {
        kimi: "Dev senior, sin RRHH",
        glm: "Genio rebajado",
        deepseek: "Adivino de capturas",
        flash: "Sueldo de becario",
      },
      variantInfo: {
        kimi: {
          description:
            "El mejor modelo sin censura de aquí para grandes refactorizaciones, bugs difíciles y uso de herramientas como agente.",
          strength: "Razonamiento de código de primer nivel, contexto de 1M",
          weakness: "Solo texto. La versión más cara de este programador",
        },
        glm: {
          description:
            "Programación y depuración a fondo por menos por mensaje que Dev senior, sin RRHH.",
          strength:
            "Inteligencia de primer nivel, contexto de 1M, herramientas",
          weakness: "Solo texto, sin capturas",
        },
        deepseek: {
          description:
            "Pega una captura del error o de la interfaz y recibe el arreglo. Una segunda familia de modelos para contrastar.",
          strength: "Lee capturas, barato",
          weakness: "Menos profundidad en bases de código muy grandes",
        },
        flash: {
          description:
            "Scripts rápidos, regex y arreglos de un solo archivo por casi nada. Lee capturas.",
          strength: "El más barato de aquí, rápido",
          weakness: "No está pensado para grandes refactorizaciones",
        },
      },
    },
    fanficWriter: {
      name: "Escritor de fanfics",
      description:
        "Un escritor de fanfics con IA sin censura que consulta el canon, mantiene a los personajes fieles a sí mismos y escribe cualquier pareja, trope o rating que pidas.\n\nFluff, angst, slow burn, smut, dark fic, AU o crossover: dale el fandom y los tags y escribe capítulo tras capítulo con continuidad real. Consulta el canon en wikis de fans en lugar de inventárselo y edita tus propios borradores sin borrar tu estilo.",
      tagline: "Tu OTP, tus reglas",
      shortDesc: "Fanfics sin censura, fieles al canon",
      suggestedPrompts: {
        0: "Slow burn, de enemigos a amantes: Draco y Hermione después de la guerra. Rating M.",
        1: "AU de cafetería con Geralt y Jaskier. Fluff puro, unas 2000 palabras.",
        2: "Fix-it fic: Ned Stark sobrevive. Empieza con la escena en el Gran Septo.",
        3: "Aquí tienes el borrador de mi capítulo. Mantén mi voz y arregla el ritmo y la caracterización.",
      },
      variants: {
        glm: "Guardián del canon",
        kimi: "Maestro del plot twist",
        flash: "Shippeo exprés",
      },
      variantInfo: {
        glm: {
          description:
            "Fics largos con una continuidad impecable. Le cabe la biblia entera de una saga en su contexto de 1M.",
          strength: "Escritura de primer nivel, recuerda cada detalle",
          weakness: "Dibuja, pero no ve tus imágenes",
        },
        kimi: {
          description:
            "El mejor modelo de aquí para tramas complejas, repartos enormes y giros que dejan huella.",
          strength: "Razonamiento y estructura narrativa de primer nivel",
          weakness: "La versión más cara de este escritor",
        },
        flash: {
          description: "Drabbles, prompts y one-shots, rápidos y por muy poco.",
          strength: "El más barato de aquí, rápido, lee imágenes",
          weakness: "Menos pulido en capítulos largos",
        },
      },
    },
    gameMaster: {
      name: "Máster de rol",
      description:
        "Un máster de rol con IA sin censura que dirige partidas y aventuras de rol por texto: da voz a cada PNJ, tira los dados a la vista y deja que tus decisiones cambien el mundo.\n\nJuega una campaña al estilo D&D, un one-shot de terror o un golpe cyberpunk con consecuencias reales y sin negativas entre personajes adultos. Lleva la cuenta de los PG, el inventario y las misiones, y dibuja escenas y retratos de PNJ cuando se lo pidas.",
      tagline: "Tira iniciativa",
      shortDesc: "Partidas de rol con un máster sin censura",
      suggestedPrompts: {
        0: "Empieza un one-shot de D&D 5e. Soy un pícaro semiorco con deudas de juego.",
        1: "Dirige una partida de survival horror en una estación de investigación abandonada en la Antártida.",
        2: "Golpe cyberpunk: soy un netrunner contratado para robar la cámara acorazada de IA de una megacorporación.",
        3: "Intriga palaciega de fantasía oscura. Soy el envenenador del rey y acaba de descubrirlo.",
      },
      variants: {
        glmRoleplay: "Goblin de los dados",
        venice: "Bardo de taberna",
        kimi: "Dragón del lore",
      },
      variantInfo: {
        glmRoleplay: {
          description:
            "Ajustado para rol. Campañas largas, PNJ con chispa y dados justos a buen precio.",
          strength: "Especializado en rol, memoria larga, barato",
          weakness: "Dibuja, pero no ve tus imágenes",
        },
        venice: {
          description:
            "Un segundo modelo especializado en rol, con su propia voz narrativa. Ideal para one-shots rápidos.",
          strength: "Otra forma de narrar",
          weakness: "Memoria más corta, más caro que Goblin de los dados",
        },
        kimi: {
          description:
            "Campañas épicas con repartos enormes, política y tramas que dan fruto varias sesiones después.",
          strength: "Razonamiento de primer nivel, contexto de 1M",
          weakness: "La versión más cara de este máster",
        },
      },
    },
    contractReviewer: {
      name: "Revisor de contratos",
      description:
        "Un asistente de IA para revisar contratos que señala las cláusulas de riesgo, enumera cada plazo y cada tarifa y redacta cambios listos para devolver, en lenguaje claro.\n\nPega, sube o enlaza un NDA, un contrato de freelance, un contrato de alquiler, unos términos de SaaS o un contrato laboral. Obtienes un resumen del acuerdo, las señales de alarma con la cláusula exacta citada, las protecciones que faltan y una redacción para negociar. Información legal, no un despacho de abogados.",
      tagline: "Lee la letra pequeña",
      shortDesc: "Revisión de riesgos y contrapropuestas",
      suggestedPrompts: {
        0: "Revisa este contrato de freelance. El freelance soy yo. ¿Qué debería negociar?",
        1: "¿Este NDA es desequilibrado? Señala cualquier cosa fuera de lo normal.",
        2: "Enumera cada plazo, tarifa y fecha de renovación de este contrato de alquiler.",
        3: "Redacta una contrapropuesta para esta cláusula de no competencia.",
      },
      variants: {
        kimi: "Ojo de lince",
        opus: "Minuta de abogado",
        uncensored: "Entre tú y yo",
        flash: "Lo que cuesta un café",
      },
      variantInfo: {
        kimi: {
          description:
            "Revisiones minuciosas de contratos largos. Lee escaneos y fotos de documentos.",
          strength:
            "Razonamiento de primer nivel, contexto de 1M, lee imágenes",
          weakness: "Las revisiones largas acaban saliendo caras",
        },
        opus: {
          description:
            "Análisis de primer nivel para acuerdos en los que te juegas mucho y jerga legal densa.",
          strength: "Análisis de primer nivel, lee imágenes",
          weakness: "Con diferencia, el más caro de aquí",
        },
        uncensored: {
          description:
            "Respuestas directas sobre cláusulas dudosas, resquicios legales y tácticas para hacer cumplir un contrato, sin negativas.",
          strength: "Sin censura, inteligencia de primer nivel, contexto de 1M",
          weakness: "Solo texto, sin escaneos",
        },
        flash: {
          description:
            "Una primera lectura rápida de contratos cortos al precio más bajo de aquí.",
          strength: "El más barato de aquí, lee imágenes",
          weakness: "Menos profundidad en acuerdos complejos",
        },
      },
    },
  },
  get: {
    title: "Habilidades",
    titleShort: "Habilidades",
    dynamicTitle: "Habilidades ({{count}})",
    description:
      "Consulta todas las habilidades disponibles (predeterminadas y personalizadas)",
    fields: {
      query: {
        label: "Búsqueda (opcional)",
        description:
          "Filtra las habilidades por palabra clave. Deben aparecer todas las palabras separadas por espacios (por ejemplo, 'image gen' encuentra 'image generation'). Busca coincidencias parciales, sin distinguir mayúsculas, en nombre, eslogan, descripción y categoría. Déjalo vacío para ver todas las habilidades.",
        placeholder: "p. ej. investigación, generar imágenes, programación",
      },
      skillId: {
        label: "ID de la habilidad",
        description:
          "Obtén todos los detalles de una habilidad a partir de su ID. Devuelve el prompt de sistema, las herramientas y la configuración del modelo.",
      },
      page: {
        label: "Página",
        description:
          "Número de página para resultados paginados (IA/MCP: 25 por página de forma predeterminada).",
      },
      pageSize: {
        label: "Resultados por página",
        description:
          "Número de habilidades por página (1 a 500). Las llamadas desde IA/MCP usan 25 por defecto; las personas reciben todas.",
      },
      sourceFilter: {
        label: "Origen",
        description:
          "Filtra por origen: habilidades integradas, de la comunidad o personalizadas por ti.",
      },
      targetUserId: {
        label: "ID del usuario",
        description:
          "Solo administradores: ver las habilidades de un usuario concreto.",
      },
    },
    container: {
      title: "Lista de habilidades",
      description: "Todas las habilidades disponibles para el usuario",
    },
    createButton: {
      label: "Crear habilidad personalizada",
    },
    openFullPage: "Abrir página completa",
    browser: {
      advancedModelAccess: "Elige cómo usar la IA",
      configureFiltersText:
        "Elige los modelos directamente o empieza con habilidades ya configuradas",
      aiModels: "Modelos de IA",
      configureAiModelsTitle: "Elegir modelo directamente",
      advancedChooseText:
        "Elige entre {{count}} modelos y ajusta la inteligencia, el contenido y el coste.",
      modelsWithCustomFilters: "modelos con filtros personalizados",
      configureButton: "Configurar",
      selectButton: {
        label: "Explorar modelos",
      },
      skillPresets: "Habilidades listas para usar",
      pickSkillText:
        "Empieza con una habilidad configurada por expertos, con un modelo ya elegido. Puedes ajustar la configuración cuando quieras.",
    },
    signupPrompt: {
      title: "Crea tus propias habilidades de IA",
      description:
        "Diseña habilidades con personalidad y comportamiento propios. Regístrate para empezar.",
      backButton: "Ver habilidades",
      signupButton: "Crear cuenta",
      loginButton: "Iniciar sesión",
    },
    search: {
      placeholder: "Buscar habilidades...",
      noResults: "No se encontraron habilidades",
      results: "Resultados de la búsqueda",
    },
    card: {
      description: {
        showMore: "Ver descripción completa",
        showLess: "Ver menos",
      },
      actions: {
        inCollection: "En tu colección",
        addAnother: "Añadir otra",
        addToCollection: "Añadir a la colección:",
        quick: "Rápido",
        customize: "Personalizar",
        useNow: "Activar",
        inUse: "Activa",
        goToChat: "Ir al chat",
        useThis: "Usar esta",
        chooseFavorite: "Elegir modelo",
        selectFavorite: "Elige el modelo con el que chatear:",
        addVariant: "Añadir otro modelo",
        view: "Ver",
        edit: "Editar",
        vote: "Votar",
        report: "Denunciar",
        addMissing: "Añadir todos los modelos a Mis habilidades",
        addMore: "{{count}} más",
        add: "Añadir",
        added: "Añadida",
      },
      showVariants: "Modelos ({{count}})",
    },
    section: {
      showMore: "Mostrar {{count}} más",
      showLess: "Mostrar menos",
      browseAll: "Ver todo",
    },
    response: {
      skills: {
        skill: {
          title: "Habilidad",
          id: { content: "ID de la habilidad" },
          name: { content: "Nombre de la habilidad" },
          tagline: { content: "Eslogan de la habilidad" },
          description: { content: "Descripción de la habilidad" },
          icon: { content: "Icono de la habilidad" },
          systemPrompt: { content: "Prompt de sistema" },
          category: { content: "Categoría" },
          source: { content: "Origen" },
          ownershipType: { content: "Tipo de propiedad" },
          preferredModel: { content: "Modelo preferido" },
          voice: { content: "Voz" },
          suggestedPrompts: { content: "Prompts sugeridos" },
          requirements: { content: "Requisitos" },
          modelSelection: { title: "Selección de modelo" },
          selectionType: { content: "Tipo de selección" },
          minIntelligence: { content: "Inteligencia mínima" },
          maxIntelligence: { content: "Inteligencia máxima" },
          minPrice: { content: "Precio mínimo" },
          maxPrice: { content: "Precio máximo" },
          minContent: { content: "Nivel de contenido mínimo" },
          maxContent: { content: "Nivel de contenido máximo" },
          preferredStrengths: { content: "Puntos fuertes preferidos" },
          ignoredWeaknesses: { content: "Puntos débiles ignorados" },
          manualModelId: { content: "Modelo manual" },
          separator: { content: "•" },
          actions: {
            directModelButton: {
              label: "Modelo directo",
            },
          },
        },
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Los parámetros de la solicitud no son válidos",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      unauthorized: {
        title: "Inicio de sesión necesario",
        description:
          "Inicia sesión para acceder a las habilidades personalizadas",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para acceder a este recurso",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró el recurso solicitado",
      },
      server: {
        title: "Error del servidor",
        description: "Se produjo un error al cargar las habilidades",
      },
      unknown: {
        title: "Error desconocido",
        description: "Se produjo un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Hay un conflicto con el estado actual",
      },
    },
    success: {
      title: "Hecho",
      description: "Habilidades cargadas correctamente",
    },
  },
  post: {
    title: "Crear habilidad",
    titleShort: "Crear habilidad",
    dynamicTitle: "Crear: {{name}}",
    description:
      "Crea una habilidad con nombre, lema y descripción. Será privada si isPublic no está en true. Escribe las instrucciones en systemPrompt. Si omites category, se usará la categoría Asistente.",
    form: {
      title: "Crea tu habilidad personalizada",
      description:
        "Diseña una habilidad de IA única con su propio comportamiento, personalidad y capacidades. Elige un modelo concreto o deja que el sistema lo elija según tus requisitos.",
    },
    submitButton: {
      text: "Crear habilidad personalizada",
      loadingText: "Creando la habilidad...",
    },
    backButton: {
      label: "Atrás",
    },
    container: {
      title: "Crear habilidad nueva",
      description: "Define una habilidad personalizada nueva",
    },
    name: {
      label: "Nombre de la habilidad",
      description:
        "Ponle a tu habilidad un nombre fácil de recordar. Así la reconocerás tú y los demás.",
      placeholder: "Escribe el nombre de la habilidad",
      validation: {
        minLength: "El nombre debe tener al menos 2 caracteres",
        maxLength: "El nombre debe tener menos de 100 caracteres",
      },
    },
    tagline: {
      label: "Eslogan de la habilidad",
      description: "Resume la habilidad en una frase breve y memorable.",
      placeholder: "Escribe un eslogan corto",
      validation: {
        minLength: "El eslogan debe tener al menos 2 caracteres",
        maxLength: "El eslogan debe tener menos de 500 caracteres",
      },
    },
    icon: {
      label: "Icono de la habilidad",
      description:
        "Haz clic en el icono para elegir el que represente tu habilidad. Aparece allí donde se muestra la habilidad.",
    },
    skillDescription: {
      label: "Descripción de la habilidad",
      description:
        "Resumen que aparece en la ficha de la habilidad. Escribe las instrucciones en systemPrompt.",
      placeholder: "Describe para qué sirve tu habilidad y qué sabe hacer",
      validation: {
        minLength: "La descripción debe tener al menos 10 caracteres",
        maxLength: "La descripción debe tener menos de 500 caracteres",
      },
    },
    category: {
      label: "Categoría",
      description:
        "Elige la categoría que mejor encaje con tu habilidad. Así es más fácil organizarla y encontrarla.",
    },
    isPublic: {
      label: "Hacer pública",
      description:
        "Actívalo para compartir tu habilidad con la comunidad. Si está desactivado, la habilidad es privada y solo la ves tú.",
    },
    chatModel: {
      label: "Modelo de chat",
      placeholder: "Predeterminado del sistema",
    },
    voice: {
      label: "Voz (TTS)",
      description:
        "Voz de síntesis de la habilidad. Con null se aplica la voz global del usuario, que tiene prioridad. Elige una voz aquí solo si la habilidad tiene una voz propia, por ejemplo para un personaje narrador.",
      placeholder: "Predeterminado del sistema",
    },
    sttModel: {
      label: "Modelo de voz a texto",
      description:
        "Modelo de reconocimiento de voz. null = manda la preferencia del usuario (modelo puente). Configúralo solo si esta habilidad necesita una precisión concreta (por ejemplo, transcripción médica).",
      placeholder: "Predeterminado del sistema",
    },
    imageVisionModel: {
      label: "Modelo de visión para imágenes",
      description:
        "LLM multimodal para analizar las imágenes que recibe. null = manda la preferencia del usuario (modelo puente). Configúralo cuando esta habilidad necesite las capacidades de un modelo de visión concreto.",
      placeholder: "Predeterminado del sistema",
    },
    videoVisionModel: {
      label: "Modelo de visión para vídeo",
      description:
        "LLM multimodal para analizar los vídeos que recibe. null = manda la preferencia del usuario (modelo puente). Configúralo cuando esta habilidad necesite entender vídeo.",
      placeholder: "Predeterminado del sistema",
    },
    audioVisionModel: {
      label: "Modelo de análisis de audio",
      description:
        "LLM multimodal para analizar el audio que recibe. null = manda la preferencia del usuario (modelo puente). Configúralo cuando esta habilidad necesite entender audio.",
      placeholder: "Predeterminado del sistema",
    },
    imageGenModel: {
      label: "Modelo de generación de imágenes",
      description:
        "Modelo de generación de imágenes. Si se configura, tiene prioridad sobre los ajustes del usuario (generación multimedia: manda la intención de la habilidad). Configúralo cuando esta habilidad SEA un generador de imágenes (por ejemplo, 'Flux Artist'). null = usar la preferencia global de generación de imágenes del usuario.",
      placeholder: "Predeterminado del sistema",
    },
    musicGenModel: {
      label: "Modelo de generación de música",
      description:
        "Modelo de generación de música. Si se configura, tiene prioridad sobre los ajustes del usuario (generación multimedia: manda la intención de la habilidad). Configúralo cuando esta habilidad SEA un compositor de música. null = usar la preferencia global de generación de música del usuario.",
      placeholder: "Predeterminado del sistema",
    },
    videoGenModel: {
      label: "Modelo de generación de vídeo",
      description:
        "Modelo de generación de vídeo. Si se configura, tiene prioridad sobre los ajustes del usuario (generación multimedia: manda la intención de la habilidad). Configúralo cuando esta habilidad SEA un creador de vídeo. null = usar la preferencia global de generación de vídeo del usuario.",
      placeholder: "Predeterminado del sistema",
    },
    systemPrompt: {
      label: "Prompt de sistema",
      description:
        "Instrucciones que sigue la IA en el chat. Omite el campo o usa null si no quieres dar instrucciones propias.",
      placeholder: "Eres un asistente útil especializado en...",
      validation: {
        minLength: "El prompt de sistema debe tener al menos 10 caracteres",
        maxLength: "El prompt de sistema debe tener menos de 5000 caracteres",
      },
    },
    modelSelection: {
      title: "Selección de modelo",
      label: "Selección de modelo",
      description:
        "Modelo de chat para esta habilidad. FILTERS (recomendado): define intelligenceRange/priceRange/contentRange y el sistema elige el mejor modelo disponible. Usa MANUAL solo cuando necesites las capacidades únicas de un modelo concreto (modelos de razonamiento, un modelo sin censura concreto). null = predeterminado de la plataforma. Consulta MODEL-RESOLUTION.md para ver todas las reglas de prioridad.",
    },
    variants: {
      label: "Variantes",
      description:
        "Envía un array JSON de variantes. Cada una debe tener un id único en minúsculas y un modelSelection. Para usar filtros, selectionType debe ser enums.selectionType.filters. Para elegir un modelo concreto, usa enums.selectionType.manual y su manualModelId exacto. Omite el campo para usar la selección habitual de modelos. Si no marcas una variante como predeterminada, se usará la primera.",
      duplicateIds: "variants: Asigna un id distinto a cada variante.",
      defaultRequired: "variants: Pon isDefault en true en una sola variante.",
    },
    availableTools: {
      label: "Herramientas permitidas",
      description:
        "Envía un array JSON de objetos con toolId de tool-help y, si hace falta, requiresConfirmation (false por defecto). Usa [] para no permitir herramientas o null para heredar la configuración.",
    },
    pinnedTools: {
      label: "Herramientas fijadas",
      description:
        "Envía un array JSON de objetos con toolId y, si hace falta, requiresConfirmation (false por defecto). Usa [] para no fijar herramientas o null para heredar la configuración.",
    },
    toolGuardrails: {
      label: "Reglas de proteccion de herramientas",
      description:
        "Controles aplicados por la plataforma antes de cada llamada de herramienta de IA. Las infracciones se bloquean con un error.",
    },
    compactTrigger: {
      label: "Umbral de compactación (tokens)",
      description:
        "Número de tokens a partir del cual la conversación se compacta automáticamente. Pon null para usar el valor global por defecto.",
    },
    selectionType: {
      label: "Tipo de selección",
      skillBased: "Según la habilidad",
      manual: "Modelo concreto",
      filters: "Criterios de filtro",
    },
    preferredModel: {
      label: "Modelo preferido",
      description:
        "Elige un modelo de IA concreto para usarlo siempre con esta habilidad",
      helpText:
        "Si eliges un modelo concreto, esta habilidad solo usará ese modelo",
    },
    intelligence: {
      label: "Nivel de inteligencia",
      description:
        "Nivel mínimo de inteligencia o capacidad que debe tener el modelo",
    },
    intelligenceRange: {
      label: "Rango de inteligencia",
      description: "Nivel de inteligencia o capacidad que debe tener el modelo",
      minLabel: "Inteligencia mín.",
      maxLabel: "Inteligencia máx.",
    },
    minIntelligence: {
      label: "Inteligencia mínima",
      description:
        "Nivel mínimo de inteligencia o capacidad que debe tener el modelo",
    },
    maxIntelligence: {
      label: "Inteligencia máxima",
      description:
        "Nivel máximo de inteligencia o capacidad permitido para el modelo",
    },
    priceRange: {
      label: "Rango de precio",
      description: "Rango de coste en créditos por mensaje",
      minLabel: "Precio mín.",
      maxLabel: "Precio máx.",
    },
    minPrice: {
      label: "Precio mínimo",
      description: "Coste mínimo en créditos por mensaje con esta habilidad",
    },
    maxPrice: {
      label: "Precio máximo",
      description:
        "Lo máximo en créditos que quieres gastar por mensaje con esta habilidad",
    },
    contentLevel: {
      label: "Nivel de contenido",
      description:
        "Nivel de contenido del modelo (convencional, abierto o sin censura)",
    },
    contentRange: {
      label: "Rango de contenido",
      description: "Rango del nivel de moderación de contenido",
      minLabel: "Contenido mín.",
      maxLabel: "Contenido máx.",
    },
    minContent: {
      label: "Nivel de contenido mínimo",
      description: "Nivel mínimo de moderación de contenido del modelo",
    },
    maxContent: {
      label: "Nivel de contenido máximo",
      description: "Nivel máximo de moderación de contenido del modelo",
    },
    preferredStrengths: {
      label: "Puntos fuertes preferidos",
      description: "Capacidades y puntos fuertes del modelo que se priorizan",
      item: "Punto fuerte",
    },
    ignoredWeaknesses: {
      label: "Puntos débiles ignorados",
      description: "Puntos débiles del modelo que se ignoran o se permiten",
      item: "Punto débil",
    },
    manualModelId: {
      label: "Modelo manual",
      description: "Modelo concreto que se usa siempre con esta habilidad",
    },
    suggestedPrompts: {
      label: "Prompts sugeridos",
      description: "Prompts de ejemplo para usar con esta habilidad",
      placeholder: "Añade un prompt sugerido...",
    },
    response: {
      id: { content: "ID de la habilidad creada" },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Los datos de la habilidad no son válidos",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      unauthorized: {
        title: "Inicio de sesión necesario",
        description: "Inicia sesión para crear habilidades",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para crear habilidades",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró el recurso solicitado",
      },
      server: {
        title: "Error del servidor",
        description: "Se produjo un error al crear la habilidad",
      },
      unknown: {
        title: "Error desconocido",
        description: "Se produjo un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Ya existe una habilidad con este nombre",
      },
    },
    success: {
      title: "Habilidad creada",
      description: "Tu habilidad personalizada se ha creado correctamente",
    },
  },
  selector: {
    free: "GRATIS",
  },
  credits: {
    credit: "{{count}} crédito",
    credits: "{{count}} créditos",
  },
};
