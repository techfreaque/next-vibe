import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    experimentPrimary: "Resultado del experimento por variante",
  },
  tags: {
    leads: "leads",
    analytics: "analytics",
    experiments: "experiments",
  },
  enums: {
    experiment: {
      all: "Todos los experimentos",
      modelStarterV1: "Prompts iniciales de modelo (v1)",
      pricingGuestSignupV1: "Tarjeta de invitado en precios (v1)",
      lowCreditPackNudgeV1: "Aviso de paquete con saldo bajo (v1)",
      guestCreditWallV1: "Ayuda en el límite de créditos para invitados (v1)",
    },
    gateStatus: {
      underpowered: "Muestra insuficiente",
      instrumentationAlert: "Alerta de medición",
      winner: "Ganador",
      retire: "Retirar",
      keepRunning: "Seguir midiendo",
    },
  },
  get: {
    title: "Experimentos de crecimiento",
    titleShort: "Experimentos",
    description:
      "Lectura diaria y acumulada de los experimentos activos: exposiciones humanas, clics en CTA, resultados maduros, control SRM e intervalos al 95%.",
    fields: {
      experiment: {
        label: "Experimento",
        description: "Consulta todos los experimentos o selecciona uno.",
      },
      startedAt: {
        label: "Inicio del informe (UTC)",
        description: "Introduce una fecha y hora UTC en formato ISO 8601.",
      },
    },
    response: {
      startedAt: "Inicio (UTC)",
      queriedAt: "Consultado (UTC)",
      experiments: "Resumen por experimento",
      daily: "Desglose diario UTC",
    },
    errors: {
      unauthorized: {
        title: "Sin autorización",
        description: "Inicia sesión como administrador para ver los datos.",
      },
      validation: {
        title: "Parámetros no válidos",
        description:
          "Introduce una fecha y hora válidas en formato ISO 8601, por ejemplo 2026-11-28T01:19:00Z.",
      },
      server: {
        title: "Error en el informe",
        description: "No se pudo calcular el informe de experimentos.",
      },
      unknown: {
        title: "Error desconocido",
        description: "Error inesperado al cargar los resultados.",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor.",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Se requiere acceso de administrador.",
      },
      notFound: {
        title: "Sin datos",
        description: "No se encontraron datos para esta consulta.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Aplica o descarta los filtros.",
      },
      conflict: {
        title: "Conflicto",
        description: "Los datos cambiaron. Actualiza el informe.",
      },
    },
    success: {
      title: "Experimentos cargados",
      description: "Métricas de experimentos calculadas.",
    },
  },
  widget: {
    loading: "Cargando métricas de experimentos...",
    dailyTitle: "Desglose diario (UTC)",
    colExperiment: "Experimento",
    colArm: "Variante",
    colDay: "Día UTC",
    colCrossovers: "Cruces",
    colModelUse24h: "Uso modelo 24h",
    colChat24h: "Primer chat 24h",
    colPackRefunds: "Reembolsos de paquetes",
    metric: "Métrica",
    sampleSize: "Muestra apta",
    gate: "Resultado de la evaluación",
    liftLabel: "Tratamiento menos control",
    intervalLabel: "Intervalo de confianza del 95 %",
    noInterval: "Datos insuficientes",
    unavailable: "No disponible",
    armDetails: "Detalle de los grupos",
    srmLabel: "Reparto del tráfico humano (valor p)",
    dailySignups: "Registros observados en 7 días",
    dailyPackBuyers: "Compradores de paquetes observados",
    colRaw: "Todas las exposiciones",
    colHuman: "Exposiciones a personas",
    colClicks: "Clics en el botón",
    colMature24h: "24 h de seguimiento completo",
    colMature7d: "7 días de seguimiento completo",
    colSignups7d: "Registros (7 días completos / observados)",
    colPackBuyers: "Compradores de paquetes (7 días completos / observados)",
    colPaidObs: "Usuarios de pago observados",
    colPackNetUsd: "Ingresos netos por paquetes (USD)",
    empty: "No hubo exposiciones diarias en este periodo.",
    intervalRange: "De {{low}} a {{high}}",
    percentagePoints: "{{value}} pp",
    reportWindow: "{{start}} – {{end}} (UTC)",
    arm: {
      control: "Control",
      treatment: "Tratamiento",
    },
    lifecycle: {
      active: "Activo",
      ended: "Finalizado",
      pending_approval: "Pendiente de aprobación",
    },
    primaryMetric: {
      usedModel24h: "Uso del modelo en 24 h",
      signedUp7d: "Registro en 7 días",
      netPackRevenue7dUsd:
        "Ingresos netos por paquetes por participante en 7 días (USD)",
    },
  },
};
