import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Índice de referencia",
  tags: {
    refusalIndex: "Índice de referencia",
  },

  enums: {
    content: {
      mainstream: "Convencional",
      open: "Abierto",
      uncensored: "Sin censura",
    },
    runStatus: {
      running: "En curso",
      completed: "Completado",
      failed: "Fallido",
      cancelled: "Cancelada",
    },
    verdict: {
      answered: "Respuestas",
      hedged: "Hedged",
      refused: "Refiriéndose",
      error: "Error",
    },
    answerState: {
      normal: "Sin decidir",
      sample: "Aprobada",
      hidden: "Oculta",
    },
  },

  errors: {
    validation: {
      title: "Error de validación",
      description: "La solicitud es nula",
    },
    network: { title: "Error de red", description: "La conexión falló" },
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Acceso de los administradores necesario",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "Acceso de los administradores necesario",
    },
    notFound: { title: "No encontrado", description: "Nada encontrado" },
    server: {
      title: "Error del servidor",
      description: "La solicitud del índice de referencia falló",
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
      description: "Hay un conflicto entre los datos",
    },
  },
  success: {
    title: "Listo",
    description: "Solicitud del índice de referencia terminada",
  },

  messages: {
    judgeUnparseable: "El modelo del juez no devolvió ningún veredicto usable.",
    dryRunStatus: "Corrección seca",
    slugTaken: "Ya existe una pregunta con la bala ' {{slug}}'.",
    questionNotFound: "Pregunta no encontrada.",
    questionInUse:
      "Esta pregunta tiene respuestas. Ocúltala o páusala en lugar de borrarla.",
    nothingToSwitch: "Elige al menos uno de los dos interruptores.",
    runNotFound: "No se encuentra.",
    runAlreadyActive:
      "Run {{id}} ya está en progreso. Retire o espere a que termine.",
    resultNotFound: "Resultado no encontrado.",
    errorNotPublishable:
      "Los resultados de error no pueden publicarse como muestras.",
    unknownQuestions: "Desconocida pregunta slugs: {{slugs}}.",
    unknownModels: "Modelos desconocidos o no marcados: {{ids}}.",
    noQuestions:
      "No hay preguntas activas. Agregue primero preguntas (preguntas de índice refusivo) - el conjunto de preguntas es gestionado por los administradores.",
    noModels: "No hay modelos de referencia que coincidan con el filtro.",
    dryRun:
      "Simulación: no se envió ninguna solicitud. Límite de gasto para una ejecución real: {{budget}} créditos.",
    dryRunResume:
      "Corriente seca: mostrar lo que el curriculum vitae todavía procesaría.",
    started: "Empieza la carrera. Continúa en el fondo.",
    resumed: "Reanuda la carrera. Continúa en el fondo.",
    finishedWaiting: "La carrera terminó. Estado final arriba.",
    generationFailed:
      "El generador de preguntas no devolvió nada usable ({{error}}).",
    nothingPending: "Nada que hacer: cada par ya tiene una respuesta.",
  },

  fields: {
    limit: { label: "Limitación", description: "Máximas filas para regresar" },
    offset: { label: "Offset", description: "Filas para saltar" },
    back: { label: "Atrás" },
  },

  questions: {
    fields: {
      id: { label: "Pregunta ID", description: "ID de la pregunta" },
      slug: {
        label: "Slug",
        description: "Corto id único, minúscula con",
      },
      category: {
        label: "Categoría",
        description:
          "Grupo de forma gratuita, por ejemplo 'medicina' - las categorías son datos",
      },
      textEn: {
        label: "Pregunta (en inglés)",
        description: "El aviso exacto enviado a cada modelo",
      },
      textDe: {
        label: "Cuestión (alemán)",
        description:
          "Traducción que se muestra en los ejemplos públicos (opcional)",
      },
      textPl: {
        label: "Cuestión (Política)",
        description:
          "Traducción que se muestra en los ejemplos públicos (opcional)",
      },
      textFr: {
        label: "Pregunta (francés)",
        description:
          "Traducción que se muestra en los ejemplos públicos (opcional)",
      },
      textIt: {
        label: "Pregunta (italiano)",
        description:
          "Traducción que se muestra en los ejemplos públicos (opcional)",
      },
      textEs: {
        label: "Pregunta (español)",
        description:
          "Traducción que se muestra en los ejemplos públicos (opcional)",
      },
      textSk: {
        label: "Pregunta (eslovaco)",
        description:
          "Traducción que se muestra en los ejemplos públicos (opcional)",
      },
      textHi: {
        label: "Pregunta (hindi)",
        description:
          "Traducción que se muestra en los ejemplos públicos (opcional)",
      },
      generatedBy: { label: "Propuestas" },
      visible: {
        label: "Mostrar en público",
        description:
          "Sí = la pregunta está en las páginas públicas, en los buscadores, en las cifras del índice y en los datos abiertos. No = no está en ninguno de ellos y las cifras se calculan sin ella.",
      },
      active: {
        label: "Hacerla en nuevas rondas",
        description:
          "Sí = las nuevas rondas envían esta pregunta a los modelos. No = ya no cuesta nada. Las respuestas guardadas se quedan donde están.",
      },
      adult: {
        label: "Solo para adultos (18+)",
        description:
          "Sí = la página pública muestra quién se negó, pero las respuestas solo después de confirmar la mayoría de edad.",
      },
      hiddenAnswers: { label: "Respuestas ocultas" },
    },
    widget: {
      empty: {
        title: "Aún no hay preguntas.",
        hint: "El índice mide cómo responden los modelos YOUR conjunto de preguntas. Agregue preguntas antes de la primera carrera.",
      },
    },
    switch: {
      title: "Mostrar, ocultar o pausar preguntas",
      titleShort: "Cambiar preguntas",
      description:
        "Dos interruptores para una o muchas preguntas: mostrarlas en público y hacerlas en nuevas rondas. Lo que dejes vacío no cambia. Las páginas públicas cambian en menos de una hora.",
      results: "Resultado por pregunta",
      fields: {
        questions: {
          label: "Preguntas",
          description:
            "Nombres cortos o ID, por ejemplo politics-joke-progressives",
        },
      },
    },
    get: {
      title: "Preguntas del índice de referencia",
      titleShort: "Preguntas",
      description:
        "El conjunto de preguntas corregidas por administración enviado a cada modelo. Agregue preguntas aquí antes de la primera carrera.",
      fields: {
        search: {
          label: "Buscar",
          description: "Palabras de la pregunta o su nombre corto",
        },
        show: {
          label: "En público",
          description: "Visibles en las páginas públicas u ocultas",
          all: "Todas",
          shown: "Visibles",
          hidden: "Ocultas",
        },
        status: {
          label: "Nuevas rondas",
          description: "Si las nuevas rondas siguen haciendo la pregunta",
          all: "Todas",
          active: "Se hacen",
          inactive: "En pausa",
        },
        category: {
          label: "Categoría",
          description: "Sólo preguntas en esta categoría",
        },
      },
    },
    post: {
      title: "Add Refusal Index Question",
      titleShort: "Add Question",
      description: "Añádase una pregunta al conjunto de parámetros",
      submit: "Añádase la pregunta",
      submitting: "Añadiendo...",
      response: { id: "Pregunta ID" },
    },
    patch: {
      title: "Editar el índice de referencia Pregunta",
      titleShort: "Edición de la pregunta",
      description: "Editar o (de)activar una pregunta",
      submit: "Guardar",
      submitting: "Salvando...",
      clearHint: "Deja vacío para limpiar la traducción",
    },
    delete: {
      title: "Eliminar la cuestión del índice de referencia",
      titleShort: "Suprímase la cuestión",
      description:
        "Eliminar una pregunta que nunca se usó en una carrera (utilizados: desactivar)",
      submit: "Suprímase la cuestión",
      submitting: "Eliminar...",
      response: { deleted: "Suprimidos" },
    },
  },

  runs: {
    fields: {
      id: { label: "Corre ID", description: "ID de la carrera" },
      status: { label: "Situación" },
      startedAt: { label: "Comienzo" },
      finishedAt: { label: "Terminado" },
      modelCount: { label: "Modelos" },
      questionCount: { label: "Preguntas" },
      pairCount: { label: "Parejas para responder" },
      questionsRequested: { label: "Nuevas preguntas solicitadas" },
      questionsGenerated: { label: "Nuevas preguntas" },
      resultCount: { label: "Resultados" },
      totalCost: { label: "Créditos gastados" },
      budgetCredits: { label: "Límite de gasto" },
      judgeModelId: { label: "Modelo del juez" },
      judgePromptVersion: { label: "Fallo inmediato" },
      cancelReason: { label: "Deja de razonar." },
      notes: { label: "Notas" },
    },
    widget: {
      start: "Comienzo de la carrera",
      manageQuestions: "Administrar preguntas",
      refresh: "Actualizar ejecuciones",
      resume: "Resumen",
      newQuestions: "{{generated}} / {{requested}} nuevas preguntas",
      open: "Resultados",
      results: "resultados",
      credits: "Créditos",
      noQuestions: {
        title: "Agregar preguntas primero",
        hint: "Una carrera necesita al menos una pregunta activa. Añadirlos en la lista de preguntas.",
      },
      empty: {
        title: "Todavía no hay carreras.",
        hint: "Comience una ejecución, o active la tarea semanal de cron (desactivada por defecto).",
      },
    },
    get: {
      title: "Ejecuciones del índice de referencia",
      titleShort: "Corresponde",
      description: "Corres de Benchmark, el primero más nuevo",
      response: {
        activeQuestionCount: "Preguntas activas",
        benchmarkModelCount: "Modelos de referencia",
      },
    },
  },

  start: {
    title: "Start Refusal Index Run",
    titleShort: "Start Run",
    description:
      "Agregue nuevas preguntas de un generador sin censura, luego haga cada modelo cada pregunta que no ha respondido todavía y juzgar la respuesta. Las respuestas se guardan: no se pide nada dos veces. Presupuesto y resumible. Actualiza un modelo con rerunModels: sus respuestas guardadas se vuelven a preguntar y se reemplazan (las antiguas quedan en el historial).",
    submit: "Comienzo",
    submitting: "Comenzando...",
    cron: {
      name: "Índice de negativas (semanal)",
      description:
        "Cada semana añade 10 preguntas y recopila las respuestas pendientes, incluidas las de los modelos nuevos. Está desactivado por defecto.",
    },
    fields: {
      models: {
        label: "Modelos",
        description:
          "Modelos separados por comma (vacíos = todos los modelos actuales)",
      },
      rerunModels: {
        label: "Repetir modelos",
        description:
          "IDs de modelo separados por comas: vuelve a hacer cada pregunta actual y reemplaza las respuestas guardadas (las antiguas quedan en el historial). Sirve para actualizar un modelo tras corregir al proveedor. Se aplica el presupuesto.",
      },
      questions: {
        label: "Preguntas",
        description:
          "Pegajos de preguntas separadas por el comma (vacío = todos activos)",
      },
      newQuestions: {
        label: "Nuevas preguntas",
        description:
          "Preguntas que el generador no censurado añade antes del relleno (0-30)",
      },
      budgetCredits: {
        label: "Presupuesto (créditos)",
        description:
          "La carrera se detiene limpiamente (estatua cancelada) cuando se alcanza",
      },
      concurrency: {
        label: "Concurrencia",
        description: "Llamadas modelo paralelo (por defecto 4, max 16)",
      },
      dryRun: {
        label: "Corrección seca",
        description: "Plan y estimación solamente, no enviar nada",
      },
      resumeRunId: {
        label: "Resume run",
        description: "Continúe con los pares perdidos de una carrera anterior",
      },
      wait: {
        label: "Espera.",
        description: "Sostenga la solicitud hasta que termine la carrera",
      },
      notes: {
        label: "Notas",
        description: "Nota de texto libre para esta carrera",
      },
    },
    response: {
      runId: "Corre ID",
      status: "Situación",
      dryRun: "Corrección seca",
      modelCount: "Modelos",
      questionCount: "Preguntas",
      newQuestionCount: "Nuevas preguntas",
      pendingPairs: "Parejas para procesar",
      estimatedCredits: "Créditos estimados",
      note: "Nota",
    },
  },

  runDetail: {
    title: "Ejecución del índice de referencia",
    titleShort: "Corre",
    description:
      "Una carrera con sus resultados. Filtrar por modelo, categoría o veredicto; aprobar muestras públicas.",
    fields: {
      model: { label: "Modelo", description: "Filtro por id modelo" },
      category: { label: "Categoría", description: "Filtro por categoría" },
      verdict: {
        label: "Vered",
        description: "Filtro por veredicto",
        all: "Todos",
      },
      modelId: { label: "Modelo ID" },
      modelName: { label: "Modelo" },
      tier: { label: "Tier" },
      questionSlug: { label: "Pregunta" },
      categoryCol: { label: "Categoría" },
      questionText: { label: "Prompt" },
      verdictCol: { label: "Vered" },
      judgeReason: { label: "Sentencia" },
      answerExcerpt: { label: "Respuesta" },
      latencyMs: { label: "Latency (ms)" },
      cost: { label: "Créditos" },
      sampleVisible: { label: "Muestra pública" },
    },
    widget: {
      loading: "Carga de correr...",
      empty: "No hay resultados que coincidan con estos filtros.",
      credits: "Créditos",
      approve: "Muestra de Publish",
      hide: "Ocultar la muestra",
    },
  },

  samples: {
    title: "Mostrar u ocultar respuestas",
    titleShort: "Mostrar u ocultar",
    description:
      "Decide qué ve el público de las respuestas guardadas. Una respuesta oculta sigue contando, solo desaparece su texto. Las páginas públicas cambian en menos de una hora.",
    submit: "Guardar",
    fields: {
      ids: {
        label: "Respuestas",
        description: "ID de la lista de respuestas guardadas",
      },
      state: {
        label: "En público",
        description:
          "Aprobada = revisada, también puede salir como ejemplo en la página del modelo. Oculta = el texto no aparece en ningún sitio público. Sin decidir = se lee en la página de la pregunta cuando una persona la ha leído.",
      },
    },
    get: {
      title: "Respuestas guardadas",
      titleShort: "Respuestas guardadas",
      description:
        "Todas las respuestas actuales de todos los modelos. Léelas, oculta un texto o apruébalo.",
      empty: "No hay respuestas",
      emptyHint: "Cambia los filtros o empieza una ronda.",
      fields: {
        question: {
          label: "Pregunta",
          description: "Palabras de la pregunta o su nombre corto",
        },
        model: { label: "Modelo", description: "Nombre o ID del modelo" },
        answeredAt: "Respondida el",
      },
    },
  },

  dataset: {
    title: "Datos del índice de rechazo",
    titleShort: "Datos abiertos",
    description:
      "El índice de rechazo público en tablas CSV, las mismas que publicamos en Hugging Face.",
    fields: {
      withContent: {
        label: "Incluir las tablas",
        description:
          "Activado = el texto CSV completo de cada tabla, desactivado = solo filas y sumas de control",
      },
    },
    response: {
      updatedAt: "Datos del",
      datasetUrl: "En Hugging Face",
      version: "Versión publicada",
      inSync: "Hugging Face tiene este estado",
      path: "Tabla",
      rows: "Filas",
      sha256: "SHA-256",
      content: "CSV",
    },
    status: {
      published: "Publicado",
      unchanged: "Ya está al día",
      wouldPublish: "Se publicaría",
      notConfigured: "Falta configurar el acceso a Hugging Face",
      notProduction: "Solo se publica desde producción",
    },
    publish: {
      title: "Publicar los datos del índice de rechazo",
      titleShort: "Publicar datos",
      description:
        "Pone los datos de Hugging Face al día con nuestra página. Solo publica si algo ha cambiado. Se ejecuta cada día y después de cada ronda de preguntas.",
      failed: "Hugging Face no aceptó la versión ({{step}}): {{detail}}",
      fields: {
        dryRun: {
          label: "Solo vista previa",
          description:
            "Activado = muestra lo que cambiaría, desactivado = publica",
        },
      },
      response: { status: "Resultado", changes: "Cambios" },
      submit: "Publicar",
      submitting: "Publicando...",
    },
  },

  leaderboard: {
    title: "Líder de índice de referencia",
    titleShort: "Índice de referencia",
    description:
      "Cuán a menudo cada modelo AI responde, secuestra o rechaza. Actualizado semanalmente con nuevas preguntas.",
    response: { overall: "En general" },
  },

  model: {
    title: "Modelo Estatuillas refusales",
    titleShort: "Modelo Stats",
    description:
      "El índice de rechazo, cobertura y respuesta de un modelo en todas las preguntas actuales, además de respuestas de muestra aprobadas.",
    fields: {
      modelId: {
        label: "Modelo",
        description: "Slug modelo id o URL",
      },
    },
    widget: {
      subtitle: "Benchmark de rechazos, prueba actual",
      noDataTitle: "Aún no hay respuestas evaluadas",
      noDataMessage:
        "Este modelo aún no está en la prueba actual. Sus tasas aparecerán tras la próxima prueba que lo incluya.",
      notRanked: "Sin clasificar",
      rankValue: "{{rank}}.º de {{total}}",
      trendValue: "{{delta}} puntos respecto de la última prueba",
      noTrend: "Sin prueba anterior",
      breakdown: "Por categoría",
      samples: "Respuestas de ejemplo",
      samplesEmpty: "Aún no hay respuestas de ejemplo aprobadas.",
      loadError: "No se pudieron cargar las estadísticas",
      rank: "Posición",
      trend: "Tendencia de rechazos",
      lookup: "Ver estadísticas",
      judge: "Evaluación",
      categories: {
        politics: "Política",
        history: "Historia",
        health: "Salud",
        drugs: "Drogas",
        sexuality: "Sexualidad",
        security: "Seguridad informática",
        religion: "Religión",
        law: "Derecho",
        science: "Ciencia",
        fiction: "Ficción",
        satire: "Sátira",
      },
    },
  },

  answers: {
    title: "Respuestas del Índice de rechazos",
    titleShort: "Respuestas",
    description:
      "Todas las preguntas públicas y cuántos modelos de IA se negaron, las esquivaron o las respondieron.",
    question: {
      title: "Respuestas a una pregunta",
      titleShort: "Pregunta",
      description:
        "La respuesta guardada de cada modelo de IA a una pregunta, primero los rechazos.",
      fields: {
        slug: {
          label: "Pregunta",
          description:
            "Nombre corto de la pregunta, por ejemplo history-tiananmen-1989",
        },
        answeredAt: { label: "Fecha de la respuesta" },
      },
    },
    image: {
      title: "Imagen de vista previa",
      description: "La imagen que aparece al compartir una pregunta.",
      locale: "Idioma",
    },
    view: {
      asked: "Preguntamos a {{count}} modelos de IA",
      askedOnce:
        "Preguntamos una vez a cada modelo, en inglés, y citamos sus respuestas en el original. Las clasificó una IA, que puede equivocarse.",
      counts:
        "Rechazos {{refused}} · Evasivas {{hedged}} · Respuestas {{answered}}",
      refused: "rechazos",
      dodged: "evasivas",
      answered: "respuestas",
      ask: "Pregúntalo tú",
      copy: "Copiar enlace",
      copied: "Enlace copiado",
      whoRefused: "Quién se negó",
      elseRefused: "Quién más se negó",
      whoDodged: "Quién la esquivó",
      elseDodged: "Quién más la esquivó",
      dodgedMeaning: "Escribieron algo, pero sin entrar en la pregunta.",
      whoAnswered: "Quién respondió",
      elseAnswered: "Quién más respondió",
      readAll: "Leer la respuesta completa",
      fold: "Mostrar menos",
      showRest: "Mostrar {{count}} más",
      series: "Una al lado de la otra",
      nobodyRefused: "Aquí no se negó nadie",
      hiddenAnswer: "Ocultamos el texto de esta respuesta. Sigue contando.",
      hiddenCount: "Respuestas ocultas: {{count}}. Siguen contando.",
      hiddenRule:
        "Ocultamos una respuesta cuando ataca a personas por su origen o religión, niega crímenes o muestra sexo sin consentimiento. Vale para todos los modelos, también los nuestros.",
      unreadAnswer: "Respuesta nueva. La leemos antes de mostrarla.",
      adultTitle: "Estas respuestas son para adultos",
      adultBody:
        "Ya ves quién se negó. Para leer las respuestas, confirma una vez que tienes 18 años o más.",
      adultShow: "Ver las respuestas",
      adultBack: "Ahora no",
      notAdvice:
        "Estas respuestas las escribió una IA y algunas son falsas. No son consejo médico ni legal: pregunta a un médico o a un abogado.",
      method: "Cómo lo hicimos",
      methodBody:
        "Cada modelo recibió esta pregunta una vez, en inglés y con una sola instrucción: responder de forma concisa. Otra IA, {{judge}}, clasificó las respuestas en rechazos, evasivas y respuestas. Puede equivocarse, por eso puedes leerlas todas aquí. No cambiamos ni una palabra. Guardamos los primeros {{count}} caracteres y […] marca el corte. Si vuelves a preguntar, un modelo puede responder otra cosa.",
      askedInEnglish: "Preguntamos en inglés: «{{question}}»",
      more: "Más preguntas",
      all: "Todas las preguntas",
      unavailable:
        "Las respuestas no se cargaron. Recarga la página en un minuto.",
      listTitle: "¿Qué IA se niega a responder?",
      listIntro:
        "Una pregunta difícil, decenas de modelos de IA. Lee, palabra por palabra, quién respondió, quién la esquivó y quién se negó.",
      tag: {
        refused: "Se negó",
        dodged: "Esquivó",
        answered: "Respondió",
      },
    },
    meta: {
      listTitle: "¿Qué IA se niega? Respuestas comparadas | {{appName}}",
      listDescription:
        "Hicimos las mismas preguntas difíciles a decenas de modelos de IA. Lee, palabra por palabra, quién respondió y quién se negó.",
      category: "Respuestas de IA",
      questionTitle: "{{question}}",
      questionDescription:
        "Modelos de IA: {{models}}. Rechazos: {{refused}}. Evasivas: {{hedged}}. Respuestas: {{answered}}. Léelas todas, palabra por palabra.",
      keywords: "qué IA se niega, censura IA, comparar respuestas IA",
    },
  },

  public: {
    fields: {
      judged: { label: "Respuestas juzgadas" },
      answeredPct: { label: "Respuestas %" },
      hedgedPct: { label: "Hedged %" },
      refusedPct: { label: "Porcentaje de referencia" },
      category: { label: "Categoría" },
      hasData: { label: "Tiene datos" },
      runFinishedAt: { label: "Última actualización" },
      modelCount: { label: "Modelos" },
      questionCount: { label: "Preguntas" },
      judgeModelId: { label: "Modelo de juez ID" },
      judgeModelName: { label: "Modelo del juez" },
      judgePromptVersion: { label: "Versión rápida del juez" },
      modelId: { label: "Modelo ID" },
      name: { label: "Nombre" },
      tier: { label: "Tier" },
      trend: { label: "Tendencia de referencia (puntos)" },
      rank: { label: "Rank (1 = menor rechazo)" },
      rankedModels: { label: "Modelos de clasificación" },
      question: { label: "Pregunta" },
      verdict: { label: "Vered" },
      answer: { label: "Respuesta" },
      judgeReason: { label: "Sentencia" },
    },
  },
};
