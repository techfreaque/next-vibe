import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    models: "Modelos",
  },
  endpointCategories: {
    ai: "IA",
  },
  enums: {
    modelType: {
      text: "Texto",
      image: "Imagen",
      video: "Video",
      audio: "Audio",
    },
    content: {
      mainstream: "Convencional",
      open: "Abierto",
      uncensored: "Sin censura",
    },
    intelligence: {
      quick: "Rápido",
      smart: "Inteligente",
      brilliant: "Brillante",
    },
  },
  get: {
    title: "Catálogo de modelos",
    titleShort: "Catálogo de modelos",
    description:
      "Explora todos los modelos de IA y fíltralos por tipo (texto, imagen, video o audio), nivel de contenido o inteligencia. Para los modelos de video, supportedDurations enumera las duraciones válidas en segundos, supportedAspectRatios indica las relaciones de aspecto disponibles y supportedFrameImages muestra los fotogramas aceptados (first_frame parte de una imagen, last_frame hace que la animación termine en la imagen final). allowedPassthroughParameters lista otros parámetros aceptados, como negative_prompt y cfg_scale, y generateAudio indica si el video incluye audio. Al llamar a generate_video, usa el ID del modelo como valor de model. Un modelo de IA recibe la lista por páginas: el aviso dice cuántos hay y con page llegan los siguientes.",
    dynamicTitle: "Modelos {{count}}",
    dynamicTitleNone: "No se encontró ningún modelo",
    searchWords: {
      imageEditing: "editar edición editor retocar cambiar foto imágenes",
    },
    hints: {
      page: "Modelos {{from}} a {{to}} de {{count}}. Para ver más, pon page en {{next}} o acota la búsqueda.",
      lastPage:
        "Modelos {{from}} a {{to}} de {{count}}. Esta es la última página.",
      none: "Ningún modelo coincide con «{{query}}» ({{count}} revisados). Prueba con una sola palabra, como un nombre o un fabricante, o busca sin palabras: tipo Imagen con entrada Imagen muestra todos los modelos que editan imágenes.",
      noneInFilters:
        "Ningún modelo cumple todos estos filtros a la vez. Quita uno.",
      closest:
        "Ningún modelo coincide con todas las palabras de «{{query}}». Estos son los que más se acercan.",
    },

    fields: {
      query: {
        label: "Buscar",
        description:
          "Palabras del nombre del modelo, de su fabricante o de lo que hace, por ejemplo 'gemini', 'coding', 'uncensored', 'editar imágenes', 'image-to-video'. Se buscan todas las palabras y salen las mejores coincidencias. Déjalo vacío para listar solo por tipo y entrada.",
        placeholder: "p. ej. GPT, Gemini, programación, sin censura…",
      },
      modelType: {
        label: "Tipo",
        description:
          "Filtro por tipo de modelo: texto (chat/ LLM), imagen (generación de imágenes), vídeo o audio (TTS / STT /music). Deja vacío para todo tipo.",
        placeholder: "Todos los tipos",
      },
      inputType: {
        label: "Entrada",
        description:
          "Solo los modelos que aceptan este tipo de entrada. Con el tipo Imagen y la entrada Imagen verás los que pueden editar una imagen ya existente.",
        placeholder: "Cualquier entrada",
      },
      contentLevel: {
        label: "Nivel de contenido",
        description:
          "Filtrar por política de contenido. Mainstream = filtros de seguridad estándar. Open = menos restricciones. Uncensored = cero censura de la plataforma.",
        placeholder: "Todos los niveles",
      },
      intelligence: {
        label: "Inteligencia",
        description:
          "Nivel mínimo de inteligencia. Rápido = rápido y eficiente. Inteligente = calidad equilibrada. Brillante = profundo razonamiento.",
        placeholder: "Todos los niveles",
      },
      page: {
        label: "Página",
        description:
          "Qué página de la lista devolver, empezando por 1. Déjalo vacío para la primera.",
      },
    },

    response: {
      models: "Modelos",
      totalCount: "Total",
      matchedCount: "Coincidido",
      currentPage: "Página",
      totalPages: "Páginas",
      hint: "Pista",
      model: {
        id: "Modelo ID",
        name: "Nombre",
        provider: "Proveedor",
        type: "Tipo",
        engine: "Motor de voz",
        description: "Descripción",
        contextWindow: "Contexto",
        parameterCount: "Parámetros",
        intelligence: "Inteligencia",
        content: "Contenido",
        price: "Precio (créditos)",
        priceUnit: "Base del precio",
        supportsTools: "Herramientas",
        utilities: "Capacidades",
        inputs: "Entradas",
        outputs: "Productos",
        supportedDurations: "Duración s)",
        supportedAspectRatios: "Relaciones de aspecto",
        supportedResolutions: "Resoluciones",
        supportedFrameImages: "Tipos de imagen del marco",
        generateAudio: "Genera Audio",
        supportedSizes: "Tamaños exactos",
        allowedPassthroughParameters: "Parámetros adicionales",
      },
    },

    priceUnit: {
      characters:
        "por {{amount}} caracteres ({{per1k}} créditos por cada 1000 caracteres)",
      audioSeconds: "por {{amount}} segundos de audio",
      image: "por imagen",
      clip: "por clip",
      clipSeconds: "por clip de {{seconds}} segundos",
      request: "por solicitud",
      message:
        "por respuesta, precio habitual (los chats largos y las herramientas cuestan más)",
    },
    errors: {
      server: {
        title: "Error del servidor",
        description:
          "No se pudo obtener la lista de modelos. Inténtalo de nuevo.",
      },
      network: {
        title: "Error de red",
        description: "Error de conexión de red. Comprueba tu conexión.",
      },
      unknown: {
        title: "Error desconocido",
        description: "Se produjo un error inesperado.",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de filtro inválidos.",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Debes estar conectado para ver modelos.",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para acceder a este recurso.",
      },
      notFound: {
        title: "No encontrado",
        description: "No hay modelos encontrados.",
      },
      conflict: {
        title: "Conflicto",
        description: "Solicito conflicto.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin salvar.",
      },
    },

    success: {
      title: "Modelos cargados",
      description: "Lista de modelos AI recuperada con éxito.",
    },

    browser: {
      subtitle:
        "Todos los modelos de la plataforma con su precio, ventana de contexto y nivel de contenido.",
      adminSubtitle:
        "Los modelos actuales con su precio. Las voces de un mismo motor comparten tarjeta; las versiones anteriores están en Modelos autorizados.",
      voices: "{{count}} voces",
      emptyTitle: "Ningún modelo coincide con estos filtros",
      emptyHint: "Prueba otro tipo o nivel de contenido, o borra la búsqueda.",
      clearFilters: "Borrar filtros",
      toolCalls: "Llamadas a herramientas",
      context: "{{size}} de contexto",
      supportsTools: "✓ herramientas",
      noModels: "No hay modelos que coincidan con sus filtros.",
      allLabel: "Todos",
      free: "Gratis",
      credits: "- {{cost}} cr",
      ctx: "ctx",
    },
  },
};
