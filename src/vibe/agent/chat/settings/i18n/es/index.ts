// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/es";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    settings: "Configuración",
  },
  voices: {
    MALE: "Voz masculina",
    FEMALE: "Voz femenina",
  },
  enums: {
    viewMode: {
      linear: "Lineal",
      threaded: "Por ramas",
      flat: "Plana",
      debug: "Depuración",
    },
    detailsDisplay: {
      auto: "Automático (abierto mientras la IA trabaja)",
      compact: "Compacto",
      expanded: "Siempre desplegado",
      collapsed: "Siempre plegado",
      answersOnly: "Solo respuestas",
      hidden: "Oculto (solo preguntas y respuestas)",
    },
    provider: {
      AUTO: "Automático",
      BRAVE: "Brave",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi",
    },
  },
  get: {
    automationTitle: "Automatización en segundo plano",
    fields: {
      section: {
        label: "Sección",
      },
    },
    title: "Configuración",
    titleShort: "Configuración del chat",
    description: "Consulta la configuración y las preferencias del chat.",
    errors: {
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
        description: "Inicia sesión para acceder a la configuración",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para acceder a este recurso",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró la configuración",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo cargar la configuración",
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
        description: "La solicitud entra en conflicto con el estado actual",
      },
    },
    success: {
      title: "Operación completada",
      description: "Configuración cargada",
    },
  },
  post: {
    title: "Guardar configuración",
    titleShort: "Guardar configuración",
    description: "Actualiza la configuración y las preferencias del chat.",
    container: {
      title: "Configuración del chat",
    },
    selectedModel: {
      label: "Modelo seleccionado",
    },
    selectedSkill: {
      label: "Habilidad seleccionada",
    },
    activeFavoriteId: {
      label: "Favorito activo",
    },
    ttsLanguage: "Idioma de la voz",
    sttLanguage: "Idioma de la grabación",
    ttsAutoplay: {
      label: "Reproducción automática de voz",
    },
    viewMode: {
      label: "Modo de visualización",
    },
    conversationLength: {
      title: "Longitud de la conversación",
      description:
        "Por encima de este límite se resumen los mensajes antiguos: un valor más alto conserva más del chat palabra por palabra y cuesta más por respuesta.",
      tooltipTitle: "Qué cuenta para el límite",
      tooltipBody:
        "Todo lo que la IA lee para responder, no solo tus mensajes. Los archivos adjuntos, el skill y la lista de herramientas ocupan una parte. Si resumir ahorra muy poco, se deja para más adelante.",
      tooltipModelCap: "El modelo actual admite hasta {cap} tokens.",
      default: "predeterminado",
      tokens: "tokens",
      modelMax: "límite del modelo",
      resetToDefault: "Restablecer valor predeterminado ({value})",
      cheaper: "menor costo",
      longer: "más larga",
      barCheap: "Menor costo · conversación más corta",
      barBalanced: "Equilibrio entre costo y longitud",
      barRich: "Conversación más larga · mayor costo",
      barMax: "Conversación más larga posible · costo más alto",
    },
    detailsDisplay: {
      label: "Razonamiento y herramientas",
      description:
        "Cómo se muestran en el chat el razonamiento y las llamadas a herramientas. «Compacto» agrupa todos los pasos en una sola línea sobre la respuesta.",
    },
    turnStepLimit: {
      save: "Guardar",
      label: "Pasos por respuesta",
      description:
        "Número de rondas de llamadas a herramientas antes de que la IA haga una pausa. Elige entre 5 y 500.",
    },
    monthlyCreditLimit: {
      refused:
        "Esta solicitud superaría tu límite mensual de créditos. Cambia el límite en Ajustes para iniciar más tareas de pago.",
      label: "Límite mensual de créditos",
      description:
        "Aplica un único límite a los chats, las herramientas, las llamadas a la API y los subagentes que se cobran en esta cuenta. Se restablece el primer día de cada mes a las 00:00 UTC.",
    },
    turnCreditLimit: {
      label: "Créditos por respuesta",
      description:
        "Cuántos créditos puede gastar una respuesta, incluidas las llamadas a herramientas, antes de que la IA haga una pausa. 0 significa sin límite.",
      save: "Guardar",
      noLimit: "Sin límite",
    },
    codingAgent: {
      label: "Agente de programación",
      description: "Escribe y cambia código cuando un chat lo pide.",
      choose: "Elige un agente",
      skillDefault: "Predeterminado de Vibe Coder",
      consentMissing: "Activa «Modelos sin censura» para usar este modelo.",
      subscription: "Tu suscripción de {{name}}",
      signedOut:
        "La sesión de {{name}} está cerrada. Vuelve a iniciarla o elige otro agente.",
      usedNext: "la próxima en usarse",
      accounts: "Cuentas",
      connect: "Conectar",
      notConnected: "Usa tu plan {{plan}} en lugar de créditos.",
      favoriteGone: "Este favorito se eliminó. Elige otro agente.",
      modelGone: "Este modelo ya no está disponible. Elige otro.",
      openCodeGone: "OpenCode ya no tiene ningún modelo. Elige otro agente.",
      optionUnsupported: "Este modelo no admite ese ajuste.",
      folderMissing:
        "No existe la carpeta {{folder}} en este ordenador. Revisa la ruta.",
      subscriptionsFailed: "No se pudieron leer tus suscripciones.",
      retry: "Reintentar",
      quota: {
        left: "queda el {{percent}} % esta semana",
        usedUp: "agotada hasta el {{time}}",
      },
      sections: {
        subscriptions: "Tus suscripciones",
        favorites: "Favoritos",
        credits: "Se pagan con créditos",
      },
      options: {
        fromFavorite: "Como en el favorito",
        noFolder: "Sin carpeta de proyecto",
      },
    },
    searchProvider: {
      label: "Motor de búsqueda",
      description:
        "Elige tu motor de búsqueda preferido. El modo automático prueba Brave, luego Mojeek, Yep y Kagi, y usa el primero que esté configurado y devuelva resultados.",
    },
    pulseCost: {
      last: "Última sesión cobrada: {{last}} créditos.",
      average:
        "Última sesión cobrada: {{last}} créditos. Media de las últimas {{sessions}}: {{average}}.",
    },
    dreaming: {
      title: "Dreaming",
      description:
        "Mientras duermes, la IA pone orden. Consolida recuerdos, organiza documentos y destaca lo importante.",
      toggle: {
        label: "Activar Dreaming",
      },
      schedule: {
        label: "Horario",
        options: {
          nightlyAt2: "Cada noche a las 2:00 a. m.",
          weekdaysAt2: "A las 2:00 a. m. de lunes a viernes",
          weekdaysAt8: "A las 8:00 a. m. de lunes a viernes",
          every6h: "Cada 6 horas",
          every12h: "Cada 12 horas",
        },
      },
      favoriteId: {
        label: "Favorito",
        defaultOption: "Predeterminado (Thea)",
      },
      prompt: {
        label: "Instrucciones de la sesión",
        placeholder:
          "¿En qué debe centrarse Thea en esta sesión? Déjalo vacío para usar las instrucciones predeterminadas.",
        defaultPrompt:
          "Inicia tu sesión de Dreaming. Reorganiza y consolida el cortex: recuerdos, documentos y conversaciones. Deja todo más ordenado.",
      },
      lastRun: "Última ejecución:",
      neverRun: "Sin ejecuciones",
      folderLink: "Abrir carpeta Dreams",
      nightCost: {
        one: "Tu última noche costó {{credits}} créditos.",
        usual:
          "Una noche te suele costar {{credits}} créditos, según tus últimas {{nights}}.",
        none: "El precio depende de cuánto hayas escrito ese día. Tras la primera noche verás aquí lo que te costó.",
        onlyNew: "Solo se pone en marcha cuando hay algo nuevo.",
      },
      sessionCost:
        "Por sesión: máximo {{steps}} pasos. Se detiene al superar {{cap}} créditos.",
      runNow: "Ejecutar ahora",
    },
    autopilot: {
      title: "Autopilot",
      description:
        "La IA trabaja mientras estás fuera. Retoma los siguientes pasos, avanza los proyectos y atiende las tareas pendientes.",
      toggle: {
        label: "Activar Autopilot",
      },
      schedule: {
        label: "Horario",
        options: {
          nightlyAt2: "Cada noche a las 2:00 a. m.",
          weekdaysAt2: "A las 2:00 a. m. de lunes a viernes",
          weekdaysAt8: "A las 8:00 a. m. de lunes a viernes",
          every6h: "Cada 6 horas",
          every12h: "Cada 12 horas",
        },
      },
      favoriteId: {
        label: "Favorito",
        defaultOption: "Predeterminado (Thea)",
      },
      prompt: {
        label: "Instrucciones de la sesión",
        placeholder:
          "¿En qué debe centrarse Hermes en esta sesión? Déjalo vacío para usar las instrucciones predeterminadas.",
        defaultPrompt:
          "Inicia tu sesión de Autopilot. Retoma los proyectos activos desde donde quedaron, avanza los siguientes pasos y atiende las tareas pendientes.",
      },
      lastRun: "Última ejecución:",
      neverRun: "Sin ejecuciones",
      folderLink: "Abrir carpeta Autopilot",
      sessionCost:
        "Por sesión: máximo {{steps}} pasos. Se detiene al superar {{cap}} créditos.",
      runNow: "Ejecutar ahora",
    },
    mama: {
      title: "Supervisión de la plataforma",
      description:
        "Thea supervisa la instancia de producción: revisa su estado, avanza funcionalidades, gestiona el marketing y envía novedades. Todos los administradores comparten una sola configuración.",
      toggle: {
        label: "Activar modo Mama",
      },
      schedule: {
        label: "Horario",
        options: {
          every4h: "Cada 4 horas",
          every6h: "Cada 6 horas",
          every12h: "Cada 12 horas",
          daily: "Todos los días a medianoche",
        },
      },
      prompt: {
        label: "Instrucciones de la sesión",
        placeholder:
          "¿En qué debe centrarse Thea? Déjalo vacío para usar las instrucciones predeterminadas.",
        defaultPrompt:
          "Inicia tu sesión de Mama. Revisa el estado de la plataforma y los registros de errores, avanza las funciones pendientes y redacta los anuncios necesarios. Deja un resumen en /documents/mama/log/.",
      },
      lastRun: "Última ejecución:",
      neverRun: "Sin ejecuciones",
      runNow: "Ejecutar ahora",
    },
    webPinnedTools: {
      label: "Herramientas fijadas en la barra lateral web",
    },
    errors: {
      scheduleTooFrequent: {
        title: "Programación demasiado frecuente",
        description:
          "Las sesiones en segundo plano pueden ejecutarse como máximo cada {{minutes}} minutos. Cada ejecución es una sesión de IA que se cobra. Elige una programación por horas o diaria.",
      },
      validation: {
        title: "Error de validación",
        description: "Configuración no válida",
      },
      network: {
        title: "Error de red",
        description: "No se pudo guardar la configuración",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para actualizar la configuración",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para actualizar la configuración",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró la configuración",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo guardar la configuración",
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
        description: "Hay un conflicto en la configuración",
      },
    },
    success: {
      title: "Configuración guardada",
      description: "Guardamos tu configuración",
    },
  },
  patch: {
    chatModel: {
      label: "Modelo del chat",
      placeholder: "Predeterminado del sistema",
    },
  },
  models: { names: modelTranslations.names },
};
