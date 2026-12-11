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
    metaTitle: "Estado del sistema",
    metaDescription:
      "Estado actual de la web, la base de datos y el chat de IA, disponibilidad de los últimos 90 días y cada incidencia con su evolución.",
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
