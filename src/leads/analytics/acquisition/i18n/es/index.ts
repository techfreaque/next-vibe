import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/es";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  tags: {
    leads: "prospectos",
    analytics: "analítica",
  },
  get: {
    title: "De dónde vienen tus clientes",
    titleShort: "Origen de clientes",
    description:
      "Consulta cómo te encontraron las visitas y qué fuentes trajeron nuevos clientes de pago.",
    response: {
      window: "Periodo",
      kpis: "Cifras clave",
      trend: "Tendencia",
      breakdown: "Desglose",
      agents: "Agentes",
      browserLanguagesLast30Days: "Idiomas del navegador (últimos 30 días)",
      coverage: "Cobertura del seguimiento",
    },
    errors: {
      unauthorized: {
        title: "No autorizado",
        description: "Inicia sesión como admin.",
      },
      validation: {
        title: "Filtros no válidos",
        description: "Revisa el periodo y los valores de los filtros.",
      },
      server: {
        title: "No se pudo cargar el informe",
        description: "Vuelve a cargar el informe de origen de clientes.",
      },
      unknown: {
        title: "Error desconocido",
        description: "Algo salió mal.",
      },
      network: {
        title: "Error de red",
        description: "No se puede conectar con el servidor.",
      },
      forbidden: { title: "Acceso denegado", description: "Solo para admins." },
      notFound: {
        title: "No encontrado",
        description: "No hay datos del informe.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Aplica o descarta los cambios en los filtros.",
      },
      conflict: {
        title: "Conflicto",
        description: "Los datos cambiaron. Recarga.",
      },
    },
    success: {
      title: "Informe listo",
      description: "Informe de adquisición cargado.",
    },
  },
  widget: {
    firstPayments: "Primeros pagos",
    retry: "Volver a intentar",
    noActivity: "Sin actividad en estas fechas",
    clearFilters: "Quitar filtros",
    showLast90Days: "Ver los últimos 90 días",

    revenue: "Ingresos",
    humanVisits: "Visitas humanas",
    botVisits: "Visitas de bots",
    botVisitsHint: "{{count}} visitas de bots",
    unknownLeadsHint: "{{count}} más sin user agent (desconocido)",
    botsTitle: "Prospectos bot",
    botsSubtitle:
      "Rastreadores, vistas previas y scripts. Haz clic en una barra para ver sus prospectos.",
    loading: "Cargando informe de adquisición...",
    pageSubtitle:
      "La tabla muestra de dónde vienen los clientes que pagaron por primera vez en las fechas elegidas.",
    coverage:
      "Las visitas se registran desde el {{date}}. Los prospectos anteriores cuentan, pero sin visitas.",
    botShareHint: "{{percent}} de los prospectos nuevos",
    leadsTitle: "Prospectos humanos",
    leadsSubtitle:
      "Nuevos prospectos humanos. Haz clic en una barra para ver sus prospectos.",
    visitsTitle: "Visitas registradas",
    visitsSubtitle:
      "Llegadas registradas. Humanos vs prospectos clasificados como bots.",
    conversionsTitle: "Registros y pagadores",
    conversionsSubtitle: "Según el día en que ocurrió cada paso.",
    breakdownTitle: "Origen de clientes y primeros pagos",
    breakdownSubtitle:
      "Las fuentes se ordenan por clientes potenciales. Los primeros pagos cuentan a los clientes que pagaron por primera vez en el período.",
    agentsTitle: "Quién aparece",
    agentsSubtitle: "Familia de agente según el user agent.",
    browserLanguagesTitle: "Idiomas del navegador (últimos 30 días)",
    browserLanguagesSubtitle:
      "Idioma principal del navegador en prospectos humanos, sin depender del idioma de la URL.",
    filtersTitle: "Segmento",
    filtersSubtitle: "Acota cada número de esta página.",
    apply: "Aplicar",
    empty: "No hay prospectos en este periodo.",
    emptyHint: "Elige otras fechas o quita un filtro.",
  },
};
