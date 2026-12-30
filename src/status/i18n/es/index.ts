import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    status: "Estado del sistema",
  },
  enums: {
    component: {
      platform: "Web y API",
      database: "Base de datos",
      aiChat: "Chat de IA",
    },
    state: {
      operational: "Operativo",
      degraded: "Rendimiento reducido",
      down: "Caída",
      maintenance: "Mantenimiento",
      noData: "Sin datos",
    },
    impact: {
      minor: "Leve",
      major: "Grave",
      maintenance: "Mantenimiento",
    },
    incidentState: {
      scheduled: "Programado",
      investigating: "Investigando",
      identified: "Causa localizada",
      monitoring: "En observación",
      resolved: "Resuelto",
    },
  },
  get: {
    title: "Estado del sistema",
    titleShort: "Estado",
    description:
      "¿Funciona todo? Estado actual de la web, la base de datos y el chat de IA, disponibilidad de los últimos 90 días y cada incidencia con su evolución.",
    success: "Estado cargado",
  },
  page: {
    metaTitle:
      "Estado de las IA: ¿están caídos ChatGPT, Claude, Gemini o Grok?",
    metaDescription:
      "Lo que OpenAI, Anthropic, Google y xAI dicen ahora mismo de sus IA, actualizado cada minuto. Y el estado de {{appName}} con la disponibilidad de los últimos 90 días.",
    aiMetaTitle: "¿{{name}} está caído? Estado ahora mismo",
    aiMetaDescription:
      "Lo que {{maker}} dice de {{name}} ahora mismo, cada fallo de los últimos {{days}} días, cómo saber si solo te pasa a ti y un modelo que responde mientras tanto.",
    aiHeading: "¿Está caído {{name}}?",
    keywords: "estado ia",
    aiKeywords: "{{name}} caído, {{name}} no funciona, estado de {{name}}",
    otherAis: "¿Buscas otra IA?",
  },
  ai: {
    title: "¿Está caída tu IA?",
    titleShort: "Estado de las IA",
    description:
      "Lo que los creadores de ChatGPT, Claude, Gemini, Grok, DeepSeek y Perplexity dicen ahora de sus propios servicios, los últimos días y un modelo que responde aquí mientras tanto.",
    service: "IA",
    serviceHint: "Qué IA quieres ver. Déjalo vacío para verlas todas.",
    names: {
      chatgpt: "ChatGPT",
      claude: "Claude",
      gemini: "Gemini",
      grok: "Grok",
      deepseek: "DeepSeek",
      perplexity: "Perplexity",
    },
    state: {
      ok: "Sin fallos comunicados",
      problem: "Fallo comunicado",
      outage: "Caída comunicada",
      unknown: "No se puede leer ahora",
      noData: "Sin datos",
    },
    verdict: {
      ok: "{{maker}} dice que no.",
      problem: "Sí, en parte.",
      outage: "Sí.",
      unknown: "No lo sabemos.",
    },
    answer: {
      ok: "La página oficial de estado no muestra ningún fallo de {{name}}.",
      problem: "{{maker}} comunica un fallo en {{name}}.",
      outage: "{{maker}} comunica una caída de {{name}}.",
      unknown:
        "Ahora mismo no se puede leer la página de estado de {{maker}}. Por eso tampoco ves aquí los últimos días.",
    },
    since: "Desde {{time}}",
    readAt: "Fuente: página de estado de {{maker}}, {{time}}",
    openSource: "Abrir la página de estado oficial",
    lastProblem: "Último fallo comunicado: {{time}}",
    lag: "¿A ti sigue sin funcionarte? Las páginas oficiales a veces van con retraso.",
    steps: "Prueba estos cuatro pasos",
    affected: "Afecta a: {{parts}}",
    answeredHour: "Modelos de {{maker}} han respondido aquí en la última hora.",
    answeredDay:
      "Modelos de {{maker}} han respondido aquí en las últimas 24 horas.",
    answeredNote: "Eso no dice nada de la aplicación de {{name}}.",
    alternative: {
      title: "Sigue trabajando mientras tanto",
      titleIdle: "¿Necesitas una respuesta ya?",
      sameMaker:
        "{{model}} en {{app}} también es un modelo de {{maker}}. Ha respondido desde que empezó el fallo.",
      other: "{{model}} en {{app}} lee texto e imágenes y escribe código.",
      answeredHour: "El modelo ha respondido en la última hora.",
      free: "Pruébalo gratis, sin cuenta.",
      button: "Preguntar a {{model}}",
    },
    daysTitle: "Los últimos {{days}} días",
    daysSummary: "Días con un fallo comunicado: {{count}} de {{days}}",
    pickDay: "Elige un día para ver qué se comunicó.",
    incidentsTitle: "Lo que ha comunicado {{maker}}",
    noIncidents: "Nada en los últimos {{days}} días.",
    ongoing: "Sigue abierto",
    took: "Cerrado {{duration}} después del aviso",
    solved: "Resuelto",
    tips: {
      title: "¿Solo te pasa a ti?",
      privateWindow:
        "Abre {{name}} en una ventana privada. Si ahí funciona, cierra sesión y vuelve a entrar, o borra las cookies del sitio.",
      network:
        "Cambia del wifi a los datos móviles y apaga la VPN. Si así funciona, el problema es tu red.",
      device:
        "Prueba la aplicación en lugar de la web, o al revés. Muchas veces solo falla una de las dos.",
      newChat:
        "Empieza un chat nuevo. Un chat muy largo puede fallar aunque uno nuevo funcione.",
    },
    source: {
      title: "De dónde sale esto",
      body: "Nuestro servidor lee el canal público de estado de {{maker}} como mucho una vez por minuto. Arriba ves lo que dice {{maker}}, no lo que suponemos nosotros.",
      gemini:
        "Google informa de Gemini en el panel de estado de Workspace. Un fallo de la aplicación personal de Gemini puede no aparecer ahí.",
    },
    listTitle: "¿Están caídas otras IA?",
    listIntro:
      "Lo que cada creador dice de su propio servicio. Las barras muestran los últimos {{days}} días.",
  },
  fields: {
    overall: "General",
    checkedAt: "Última comprobación",
    components: "Componentes",
    incidents: "Incidencias",
  },
  probe: {
    title: "Comprobar el estado",
    titleShort: "Comprobación de estado",
    description:
      "Comprueba una vez la web, la base de datos y el chat de IA y guarda el resultado para la página de estado. Se ejecuta sola cada 5 minutos.",
    dryRun: "Simulación",
    dryRunHint: "Solo comprobar, sin guardar.",
    checks: "Comprobaciones",
    aiTurns: "Respuestas de IA (30 min)",
    aiFailures: "Respuestas de IA fallidas (30 min)",
    pruned: "Comprobaciones antiguas borradas",
    saved: "Guardado",
    submit: "Comprobar ahora",
    success: "Comprobación terminada",
    taskDescription:
      "Cada 5 minutos: comprueba la web, la base de datos y el chat de IA para la página de estado.",
  },
  incidentCreate: {
    title: "Publicar una incidencia",
    titleShort: "Nueva incidencia",
    description:
      "Avisa a los usuarios de una caída, una lentitud o un mantenimiento previsto. Aparece al momento en la página de estado, con tu mensaje como primera actualización.",
    submit: "Publicar incidencia",
    success: "Incidencia publicada",
  },
  incidentUpdate: {
    title: "Actualizar una incidencia",
    titleShort: "Actualización",
    description:
      "Añade un paso a la evolución de la incidencia. «Resuelto» la cierra; cualquier otro estado la vuelve a abrir.",
    submit: "Publicar actualización",
    success: "Actualización publicada",
  },
  incident: {
    id: "Incidencia",
    title: "Titular",
    titleHint: "Lo que notan los usuarios, en pocas palabras.",
    impact: "Impacto",
    impactHint:
      "Leve: más lento o fallos parciales. Grave: no se puede usar. Mantenimiento: trabajo previsto.",
    components: "Afecta a",
    componentsHint: "Qué partes del servicio están afectadas.",
    componentsKeepHint: "Déjalo vacío para mantener la lista actual.",
    state: "Estado",
    stateHint: "En qué punto está el trabajo.",
    message: "Mensaje",
    messageHint: "Qué pasó y qué pueden hacer los usuarios. Es público.",
    startsAt: "Inicio",
    startsAtHint:
      "Vacío significa ahora. Un mantenimiento con fecha futura se guarda como programado.",
  },
  widget: {
    loading: "Cargando estado…",
    latency: "{{ms}} ms",
    yes: "Sí",
    no: "No",
    overall: {
      operational: "Todo funciona con normalidad",
      degraded: "Algunos servicios van lentos o fallan en parte",
      down: "Hay una caída en curso",
      maintenance: "Mantenimiento en curso",
    },
    checkedAt: "Última comprobación {{time}}",
    noProbeYet: "Aún no se ha hecho ninguna comprobación automática.",
    openIncidents: "Incidencias activas",
    components: "Componentes",
    postIncident: "Publicar incidencia",
    addUpdate: "Añadir actualización",
    uptime: "{{percent}} % disponible",
    noUptime: "Aún sin datos de disponibilidad",
    historyLabel: "Estado diario de los últimos {{days}} días",
    daysAgo: "hace {{days}} días",
    today: "Hoy",
    pastIncidents: "Incidencias anteriores (30 días)",
    noIncidents: "Ninguna incidencia en los últimos 30 días.",
    since: "desde {{from}}",
    lasted: "de {{from}} a {{to}}",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o no son válidos.",
    },
    network: {
      title: "Problema de conexión",
      description: "La solicitud no llegó al servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para cambiar la página de estado.",
    },
    forbidden: {
      title: "Sin permiso",
      description:
        "Solo los administradores pueden publicar incidencias o lanzar la comprobación.",
    },
    notFound: {
      title: "Incidencia no encontrada",
      description: "Esta incidencia no existe.",
    },
    server: {
      title: "Estado no disponible",
      description:
        "No se pudo cargar ni guardar el estado. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Algo salió mal",
      description: "Se produjo un error inesperado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta tus cambios primero.",
    },
    conflict: {
      title: "Cambiado mientras tanto",
      description:
        "Otra persona cambió esta incidencia. Recarga e inténtalo de nuevo.",
    },
  },
};
