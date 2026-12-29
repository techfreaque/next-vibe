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
    visitorToSignup: "Visitante a registro",
    automatedSignups: "Registros automáticos",
    automatedSignupsHint:
      "Incluidos en Registros. Muchas cuentas en una hora desde un mismo navegador obsoleto, sin ninguna actividad en la página",
    bridgeWithoutAutomated:
      "La comparación no incluye los registros automáticos.",
    visitorToSignupHint:
      "Registros sin los automáticos, divididos entre visitas humanas",
    visitorToSignupNoVisits: "Sin visitas registradas en este periodo",
    botsExcludedChip: "{{count}} visitas de bots excluidas",
    coverageUnknownChip:
      "{{percent}} origen desconocido ({{unknown}} de {{total}} registros)",
    coverageFullChip: "100% atribuido",
    coverageNoSignupsChip: "Sin registros todavía en este periodo",
    completeDaysCaption:
      "{{days}} días completos, alineados por día de la semana",
    todayPaceLabel: "Hoy hasta ahora ({{day}} hasta {{time}} UTC)",
    todayPaceHeadline: "{{signups}} registros, {{payers}} primeros pagadores",
    todayPaceDetail:
      "Ayer a las mismas horas: {{signups}} registros, {{payers}} primeros pagadores",
    todayPaceOpen: "Ver hoy",
    answerZero:
      "Sin registros ni primeros pagos en este periodo (el periodo anterior también fue 0).",
    answerZeroNoPrior: "Sin registros ni primeros pagos en este periodo.",
    answerFromZero:
      "{{signups}} registros (desde 0) y {{payers}} primeros pagadores en este periodo.",
    answerUp:
      "{{signups}} registros (+{{change}} frente a {{prior}}) y {{payers}} primeros pagadores (frente a {{priorPayers}}).",
    answerDown:
      "{{signups}} registros (-{{change}} frente a {{prior}}) y {{payers}} primeros pagadores (frente a {{priorPayers}}).",
    answerSteady:
      "{{signups}} registros (sin cambios frente a {{prior}}) y {{payers}} primeros pagadores (frente a {{priorPayers}}).",
    answerCurrent:
      "{{signups}} registros y {{payers}} primeros pagadores en este periodo.",
    whyTitle: "Por qué cambió",
    whySubtitle:
      "Desglose exacto del cambio de registros entre volumen de tráfico y tasa de conversión, más aporte por origen.",
    bridgeTitle: "Puente tráfico vs conversión",
    bridgePrior: "Periodo anterior",
    bridgeTraffic: "Efecto de volumen de tráfico",
    bridgeTrafficDetail: "{{visitDelta}} visitas a la tasa previa de {{rate}}",
    bridgeConversion: "Efecto de tasa de conversión",
    bridgeConversionDetail: "Tasa movida a {{rate}} en {{visits}} visitas",
    bridgeCurrent: "Periodo actual",
    bridgeFormula:
      "{{prior}} {{traffic}} {{conversion}} = {{current}} registros",
    bridgeUnavailableCoverage:
      "El seguimiento de visitas comienza el {{date}}, así que el puente solo está disponible cuando ambos periodos tienen cobertura.",
    bridgeUnavailableZero:
      "Las visitas humanas son 0 en al menos un periodo, por lo que no se puede calcular el desglose.",
    bridgeUnavailableNoPrior:
      "Selecciona un periodo con comparación anterior para calcular el puente.",
    contributionTitle: "Aporte por origen",
    contributionSubtitle:
      "Cambio de registros por origen, ordenado por impacto",
    contributionEmpty: "Sin cambios de registros por origen en este periodo.",
    contributionRate: "{{rate}} conv.",
    signalsTitle: "Qué hacer",
    signalsSubtitle: "{{matched}} de {{checked}} reglas activadas",
    signalsEmptyTitle:
      "Sin señales de acción activadas ({{checked}} reglas revisadas)",
    signalsEmptyDetail:
      "Las reglas revisan orígenes de creadores o campañas con 30+ registros y 0 pagadores, subidas del 50%+ (30+ registros), caídas del 10%+ (20+ registros), cobertura bajo 70% y nuevos orígenes con 10+ registros.",
    signalCreatorTitle:
      "{{source}}: {{signups}} registros, 0 primeros pagadores",
    signalCreatorDetail:
      "{{visits}} visitas humanas y {{signups}} registros sin primer pago todavía.",
    signalCreatorRule:
      "Regla: Origen de creador o campaña con 30+ registros y 0 pagadores",
    signalSurgeTitle: "{{source}} subió {{percent}}",
    signalSurgeDetail:
      "{{signups}} registros frente a {{prior}} antes ({{payers}} primeros pagadores).",
    signalSurgeRule: "Regla: Origen subió 50%+ con 30+ registros",
    signalDropTitle: "{{source}} bajó {{percent}}",
    signalDropDetail:
      "{{signups}} registros frente a {{prior}} antes ({{payers}} primeros pagadores).",
    signalDropRule: "Regla: Origen bajó 10%+ con 20+ registros",
    signalCoverageTitle: "{{percent}} de registros sin origen conocido",
    signalCoverageDetail:
      "{{unknown}} de {{total}} registros llegaron sin origen externo atribuido.",
    signalCoverageRule: "Regla: Cobertura de orígenes conocidos bajo 70%",
    signalNewTitle: "Nuevo origen: {{source}} ({{signups}} registros)",
    signalNewDetail:
      "{{signups}} registros (0 en el periodo anterior) y {{payers}} primeros pagadores.",
    signalNewRule: "Regla: Nuevo origen con 10+ registros",
    signalOpenSignups: "Ver {{count}} registros",
    signalOpenPayers: "Ver {{count}} pagadores",
    moreBreakdowns: "Más desgloses",
    peakDayChip: "Pico: {{date}} ({{count}})",
  },
};
