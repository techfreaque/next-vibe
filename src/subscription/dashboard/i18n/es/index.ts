import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    total: "Todas las suscripciones",
  },
  get: {
    title: "Resumen de la suscripción",
    titleShort: "Dashboard",
    description: "Suscripciones activas, por terminar y de prueba",
    period: "Periodo",
    errors: {
      unauthorized: {
        title: "Inicia sesión para continuar",
        description: "Inicia sesión para ver tu suscripción",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros inválidos",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para ver esto.",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudieron cargar los datos de suscripción",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      conflict: { title: "Conflicto", description: "Conflicto de datos" },
      network: {
        title: "Error de conexión",
        description: "Comprueba tu conexión a Internet",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró ninguna suscripción",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Cargado",
      description: "Datos de suscripción cargados",
    },
    response: {
      activeCount: "Suscripciones activas ahora",
      cancelingCount: "Suscripciones que terminan pronto",
      trialCount: "Suscripciones de prueba",
      totalCount: "Total",
    },
  },
  widget: {
    renewalDiagnostics: "Renovaciones y fallas de pago",
    mySubscription: "Mi suscripción",
    manage: "Gestionar",
  },
  figures: {
    title: "Cifras de suscripciones",
    description:
      "Suscripciones activas, en cancelación y de prueba, como cifras para los paneles.",
    only: "Solo estas cifras",
    byStatus: "Suscripciones por estado",
    byInterval: "Suscripciones en curso por periodo de facturación",
    interval: "Periodo de facturación",
    status: "Estado",
    count: "Suscripciones",
    canceledWithReason: "Cancelaciones con motivo",
    cancelReasons: "Por qué se cancelaron los planes",
    cancelAnswers: "Respuestas de quienes cancelaron",
    reason: "Motivo",
    plans: "Planes",
    followUps: "Otras respuestas",
    words: "Con sus palabras",
    canceledAt: "Cancelado el",
    plan: "Plan",
    cancellations: "Cancelaciones",
    cancelCostly: "Modelos que resultaron demasiado caros",
    paidPerAnswer: "Pagaron por respuesta",
    model: "Modelo",
  },
};
