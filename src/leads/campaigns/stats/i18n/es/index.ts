import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  title: "Rendimiento de campañas",
  description:
    "Si están saliendo los correos de campaña, qué está atascado en la cola y cómo rinde cada recorrido",
  enums: {
    emailJourneyVariantFilter: {
      all: "Todos",
      uncensoredConvert: "Converso sin censura",
      sideHustle: "Ingreso extra",
      quietRecommendation: "Recomendación discreta",
      signupNurture: "Bienvenida tras registro",
      retention: "Retención",
      winback: "Recuperación",
      newsletterMay2026: "Newsletter mayo 2026",
      newsletterNov2026: "Newsletter noviembre 2026",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Converso sin censura",
      sideHustle: "Ingreso extra",
      quietRecommendation: "Recomendación discreta",
      signupNurture: "Bienvenida tras registro",
      retention: "Retención",
      winback: "Recuperación",
      newsletterMay2026: "Newsletter mayo 2026",
      newsletterNov2026: "Newsletter noviembre 2026",
    },
    emailCampaignStageFilter: {
      all: "Todas",
    },
    emailCampaignStage: {
      notStarted: "No iniciada",
      initial: "Contacto inicial",
      followup1: "Seguimiento 1",
      followup2: "Seguimiento 2",
      followup3: "Seguimiento 3",
      nurture: "Fidelización",
      reactivation: "Reactivación",
    },
  },
  get: {
    title: "Rendimiento de campañas",
    titleShort: "Campañas",
    description:
      "Estado del motor, salud de la cola y rendimiento del correo en el tiempo: enviados, abiertos, clics, bajas, rebotes y fallos por variante, fase e idioma. Cada cifra abre los leads correspondientes.",
    fields: {
      journeyVariant: {
        label: "Variante de recorrido",
        description: "Solo este recorrido de correo",
        placeholder: "Cualquier recorrido",
      },
      stage: {
        label: "Fase",
        description: "Solo correos de esta fase de campaña",
        placeholder: "Cualquier fase",
      },
      locale: {
        label: "Idioma/región",
        description: "Idioma renderizado (es-ES) o código de idioma (es)",
        placeholder: "Cualquier idioma",
      },
    },
    response: {
      variantTrend: "Enviados por recorrido",
      window: "Periodo",
      engine: "Estado del motor",
      queue: "Salud de la cola",
      kpis: "KPIs",
      totals: "Totales",
      trend: "Enviados, abiertos, clics",
      problems: "Fallos, rebotes, bajas",
      funnel: "Embudo de correo",
      byVariant: "Por variante de recorrido",
      byStage: "Por fase",
      byLocale: "Por idioma",
      topErrors: "Principales errores de envío",
    },
    errors: {
      unauthorized: {
        title: "No autorizado",
        description:
          "Debes iniciar sesión para ver las estadísticas de campañas",
      },
      forbidden: {
        title: "Prohibido",
        description: "No tienes permiso para ver las estadísticas de campañas",
      },
      server: {
        title: "Error del servidor",
        description:
          "Ha ocurrido un error al cargar las estadísticas de campañas",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ha ocurrido un error desconocido",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de entrada no válidos",
      },
    },
    success: {
      title: "Estadísticas cargadas",
      description: "Estadísticas de campañas obtenidas correctamente",
    },
  },
  widget: {
    noSends: "No se enviaron correos en este periodo.",
    bounceProcessingOff:
      "Los rebotes pueden estar subestimados: el procesador de rebotes está desactivado.",
    groups: {
      now: "Ahora mismo",
      period: "En el periodo seleccionado",
    },
    stuck: "Sin envíos en el periodo",
    title: "Rendimiento de campañas",
    loading: "Cargando métricas de campañas...",
    filters: "Filtros",
    openQueue: "Abrir cola",
    empty: "Nada enviado en este periodo.",
    emptySendingOff:
      "Nada enviado en este periodo. El envío está desactivado, consulta arriba.",
    noProblems: "Sin fallos, rebotes ni bajas en este periodo.",
    noErrors: "Sin errores de envío en este periodo.",
    sentNoteOff:
      "Cero envíos aquí significa que el motor está apagado, no que nadie interactúe.",
    errors: {
      duplicate: "Omitido: destinatario duplicado",
      statusChange: "Omitido: el lead pasó a {{status}}",
    },
    engine: {
      dryRun: "Simulación",
      dryRunNote: "En modo simulación no sale ningún correo real de la cola.",
      delayed: "Despacho retrasado",
      delayedNote:
        "Revisa el estado del cron y la programación del despachador.",
      waiting: "Esperando primera ejecución",
      waitingNote:
        "El despachador tiene programación, pero su primera ejecución sigue pendiente.",
      details: "Detalles de automatización",
      missingSummary: "El despachador no tiene programación.",
      disabledSummary: "El despachador está desactivado.",
      starterOff:
        "campaign-starter también está apagado, así que no entran leads nuevos en los recorridos.",
      otherPath:
        "Esos salieron por otra vía (envío masivo o ejecución manual), no por el despachador.",
      openDispatcher: "Abrir ajustes del despachador",
      neverSent: "Nunca se ha enviado un correo de campaña.",
      lastSend:
        "Último envío {{when}}. Enviados en las últimas 24 h: {{count}}.",
      offTitle: "El envío está desactivado",
      failingTitle:
        "El despachador está fallando ({{count}} ejecuciones seguidas)",
      onTitle: "El envío está activo",
      missing:
        "El despachador de email-campaigns no tiene programación cron. Hay {{count}} correos pendientes en cola que no saldrán hasta que se programe.",
      disabled:
        "El despachador de email-campaigns está desactivado. Hay {{count}} correos pendientes esperando en la cola.",
      on: "Última ejecución {{last}}, próxima ejecución {{next}}.",
      noError: "No hay ningún mensaje de error registrado.",
      openDue: "Mostrar {{count}} leads",
      state: {
        dryRun: "Simulación",
        delayed: "Despacho retrasado",
        waiting: "Esperando primera ejecución",
        missing: "sin programar",
        disabled: "desactivado",
        failing: "con fallos",
        running: "en marcha",
      },
    },
    queue: {
      oldestBiggest:
        "{{emails}} leads. Mayor acumulación: {{journey}} ({{count}} correos)",
      stuckClaims: "Envíos atascados",
      stuckClaimsHint: "El envío se inició y sigue sin confirmación.",
      stuckDaysHint: "Pendiente desde {{when}}",
      stuckDays: "Más antiguo pendiente, días",
      nothingScheduled: "Nada programado",
      dueNow: "Correos pendientes",
      oldest: "{{emails}} leads en espera",
      nothingDue: "Nada en espera",
      scheduled: "Programados para después",
      scheduledHint: "{{count}} en las próximas 24 h, próximo {{when}}",
    },
    kpi: {
      bouncedOff:
        "bounce-processor está apagado, así que los rebotes pueden estar subestimados. {{rate}} de enviados",
      ofSentRate: "{{rate}} de enviados",
      skippedHint:
        "Omitidos por duplicado o cambio de estado no contados: {{count}}",
      sent: "Enviados",
      openRate: "Tasa de apertura",
      clickRate: "Tasa de clics",
      ofSent: "{{count}} de los correos enviados",
      unsubscribed: "Bajas",
      bounced: "Rebotados",
      failed: "Errores de envío en el periodo",
    },
    series: {
      sent: "Enviados",
      opened: "Abiertos",
      clicked: "Clics",
      failed: "Errores de envío",
      bounced: "Rebotados",
      unsubscribed: "Bajas",
    },
    charts: {
      errorsHint:
        "Solo fallos reales. Omitidos por duplicado o estado no mostrados: {{count}}",
      variantTrendHint:
        "Correos enviados por tramo, desglosados por variante de recorrido",
      variantTrend: "Enviados por recorrido",
      trend: "Enviados, abiertos, clics",
      trendHint:
        "Por día de envío: correos enviados y cuántos se abrieron o recibieron clic después. Pulsa un día para ver esos leads.",
      problems: "Incidencias",
      problemsHint: "Envíos fallidos, rebotes y bajas por tramo",
      funnel: "Embudo de correo",
      funnelHint:
        "Correos enviados en el periodo y qué hicieron los destinatarios con ellos",
      byVariant: "Por variante de recorrido",
      byVariantHint:
        "Enviados en el periodo. Pendientes = esperando ahora en la cola.",
      byStage: "Por fase",
      byLocale: "Por idioma",
      errors: "Errores de envío",
    },
    columns: {
      failed: "Errores de envío",
      sent: "Enviados",
      openRate: "Aperturas",
      clickRate: "Clics",
      unsubscribed: "Bajas",
      bounced: "Rebotes",
      due: "Pendientes",
      variant: "Recorrido",
      stage: "Fase",
      locale: "Idioma",
      error: "Error",
      count: "Cantidad",
    },
    definitions:
      "Las tasas de apertura y clic cuentan correos enviados en el periodo que se abrieron o recibieron clic en cualquier momento. Pendientes = en espera y programados en el pasado: solo los envía el despachador de email-campaigns. Idioma = idioma renderizado, o bien el idioma y país del lead.",
  },
  figures: {
    signupsJoined: "Registros con el boletín marcado que quedaron suscritos",
    signupsJoinedOf:
      "{{joined}} de {{ticked}} personas que marcaron la casilla y confirmaron su dirección",
    latestNewsletter: "Último boletín",
    newsletterIssue: "Edición",
    newsletterDate: "Primer envío",
    newsletterDetails: "Ver resultados de la edición",
    noNewsletter: "Todavía no se ha enviado ningún boletín.",
    title: "Correos de campaña",
    description:
      "Correos de campaña enviados, abiertos y atascados, comparados con el periodo anterior.",
    sent: "Correos de campaña enviados",
    openRate: "Correos de campaña abiertos",
    clickRate: "Correos de campaña con clic",
    unsubscribed: "Bajas de los correos de campaña",
    bounced: "Correos de campaña rebotados",
    failed: "Correos de campaña fallidos",
    due: "Correos de campaña atrasados",
    overTime: "Correos de campaña a lo largo del tiempo",
    byJourney: "Correos de campaña por recorrido",
  },
};
