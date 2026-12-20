import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    publicCap: "public-cap",
    admin: "admin",
  },
  get: {
    perDayUnit: "créditos/día",
    lead: "Visitante",
    ip: "Dirección IP",
    globalCap: "Límite diario alcanzado",
    leadCap: "Límite de visitante alcanzado",
    ipCap: "Límite de IP alcanzado",
    singleRequest: "Solicitud demasiado cara",
    taper: "Reducción: se ofreció un modelo más ligero",
    highDemandCap: "Límite por alta demanda (antiguo)",
    tierLimit: "Límite diario del nivel alcanzado",
    slotFull: "Franja horaria llena",
    stagePrompt: "Franja ocupada: avisos activos",
    stageLimited: "Franja ocupada: límites diarios activos",
    stageSlotFull: "Franja agotada",
    slotStepFull: "Tramo de la hora agotado",
    slotReopenWait: "Espera su minuto de reapertura",
    newcomerOnly: "Reservado para recién llegados",
    failClosed: "Bloqueado, falló la comprobación del límite",
    poolReserved: "Créditos reservados",
    threshold50: "50 % del límite usado (antiguo)",
    threshold80: "80 % del límite usado",
    threshold100: "Límite agotado",
    other: "Otro",
    changeCap: "Cambiar límite",
    limits: "Límites",
    capHint: "Compartido por todos los visitantes sin plan de pago",
    usedOfCap: "{{used}} de {{cap}} usados",
    exceededHint:
      "Los visitantes gratuitos quedan bloqueados hasta el reinicio diario.",
    resetAt: "Último reinicio {{time}}",
    title: "Consigue el Cap Público de Libre Tier",
    titleShort: "Cap de Tier libre",
    description: "Ver el gasto de crédito global de hoy en día y la tapa",
    container: {
      title: "Público Free-Tier Daily Cap",
      description:
        "Límite de gasto diario mundial para usuarios no remunerados",
    },
    spendToday: {
      content: "Pasado hoy",
    },
    capAmount: {
      content: "Capitán diario",
    },
    remainingToday: {
      content: "Permanecer hoy",
    },
    percentUsed: {
      content: "Usado",
    },
    lastResetAt: {
      content: "Última reiniciación en",
    },
    capExceeded: {
      content: "Cap Exceed",
    },
    perLeadCap: { content: "Capa Per-Lead" },
    perIpCap: { content: "Per- IP Cap" },
    stage: { content: "Etapa de esta hora" },
    slotHourUtc: { content: "Hora de la franja (UTC)" },
    slotBudget: { content: "Presupuesto por hora" },
    slotCarryOver: { content: "Arrastre" },
    slotAvailable: { content: "Disponible esta hora" },
    slotSpend: { content: "Gastado esta hora" },
    slotPressurePercent: { content: "Carga de la franja" },
    nextSlotAt: { content: "Próxima franja" },
    slotReleased: { content: "Liberado hasta ahora" },
    slotReleaseStep: { content: "Tramo de liberación" },
    nextReleaseAt: { content: "Próximo tramo" },
    stageSwitchedAt: { content: "Etapa desde" },
    stageThresholds: { content: "Umbrales de etapa" },
    tierDailyLimits: { content: "Límites diarios por nivel" },
    funnel: { content: "Conversión por etapa (últimos 7 días)" },
    stages: {
      normal: "Normal",
      prompt: "Ocupado: avisos",
      limited: "Ocupado: límites diarios",
      slotFull: "Franja llena",
      exhausted: "Día agotado",
    },
    slotTitle: "Franja de {{from}} a {{to}}",
    slotUsed: "{{spend}} de {{available}} ({{percent}} %)",
    slotSplit: "Presupuesto {{budget}} + arrastre {{carry}}",
    slotRelease:
      "Tramo {{step}} de {{steps}}: {{released}} liberados, el siguiente a las {{time}}",
    stageHint:
      "Avisos al {{prompt}} %, límites diarios al {{limited}} %, pausa al {{full}} %",
    phaseSwitchedAt: "Etapa desde {{time}}",
    tierLimitsHint:
      "Límites diarios en horas punta: invitado {{guest}}, cuenta {{account}}, boletín {{newsletter}}",
    funnelCols: {
      stage: "Etapa",
      visitors: "Visitantes",
      clicked: "Clics",
      dismissed: "Cerrados",
      notify: "Avisos por email (enviados)",
      signups: "Registros",
      newsletter: "Boletín",
      checkouts: "Pagos iniciados",
    },
    funnelHint:
      "Visitantes que vieron un aviso o una tarjeta en esa etapa. Una conversión cuenta si el paso llegó después del primer aviso.",
    topSpenders: { content: "Top Free Spenders Today" },
    recentEvents: { content: "Eventos recientes de Cap" },
    noData: "Nada todavía hoy.",
    success: {
      title: "Estado de la capa",
      description:
        "Estado público de gorro de nivel libre recuperado con éxito",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      network: {
        title: "Error de red",
        description: "La conexión de red falló",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Acceso de los administradores necesario",
      },
      notFound: {
        title: "No encontrado",
        description: "Configuración de capas no encontrada",
      },
      server: {
        title: "Error del servidor",
        description: "Fallado para recuperar el estado de la tapa",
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
        description: "Conflicto de recursos",
      },
    },
  },
  settings: {
    pacing: "Distribución del presupuesto",
    alerts: "Alertas por correo",
    hourlyWeights: "Pesos por hora (UTC)",
    promptPercent: "Mostrar avisos al (%)",
    limitedPercent: "Aplicar límites por nivel al (%)",
    slotFullPercent: "Pausar el uso gratis al (%)",
    guestDailyLimit: "Invitado (créditos/día)",
    accountDailyLimit: "Cuenta (créditos/día)",
    newsletterDailyLimit: "Boletín (créditos/día)",
    exhaustedPercent: "Agotado si queda (%)",
    taperStartPercent: "Reducir al alcanzar el gasto diario (%)",
    taperRequestPercent: "Por solicitud con reducción (% del saldo)",
    taperMinCredits: "Tope mínimo de reducción (créditos)",
    dailyThresholds: "Umbrales de alerta diaria (%)",
    hourlyAlertEnabled: "Enviar correo cuando se agote una hora",
    hourlyDigestHours: "Horas entre resúmenes",
    pool: "Fondo común y reducción",
    weightsHint:
      "Los pesos se ajustan al 100 %. Por hora se muestran la parte efectiva y los créditos antes de sumar el remanente.",
    weightsError: "Al menos un peso debe ser mayor que cero.",
    weightRange: "Introduce 24 pesos entre 0 y 100.",
    stageError:
      "El umbral de avisos debe ser menor que el de límites, y este debe ser igual o menor que el de pausa.",
    hourPreview: "{{percent}} % · {{credits}} créditos",
    dailyThresholdHint:
      "Separa los porcentajes enteros con comas. Déjalo vacío para desactivar las alertas diarias.",
    dailyThresholdError: "Introduce porcentajes enteros del 1 al 100.",
    reset: "Restablecer valores predeterminados",
    resetHint: "Guarda para aplicar los valores predeterminados.",
    saved: "Configuración del nivel gratuito guardada",
  },
  post: {
    perDayUnit: "créditos al día",
    back: "Volver",
    decrease: "Reducir en 100",
    increase: "Aumentar en 100",
    title: "Actualizar límite diario gratuito",
    titleShort: "Actualizar límite",
    description:
      "Actualiza el límite global diario de gasto de créditos para usuarios sin plan de pago",
    capAmount: {
      label: "Límite diario (créditos)",
      description:
        "Máximo de créditos que los usuarios gratuitos pueden gastar en conjunto al día",
      placeholder: "p. ej., 500",
    },
    perLeadCap: {
      label: "Límite diario por invitado (créditos)",
      description:
        "Máximo de créditos gratuitos que un invitado o lead puede gastar al día",
      placeholder: "p. ej., 20",
    },
    perIpCap: {
      label: "Límite diario por IP (créditos)",
      description:
        "Máximo de créditos gratuitos que una IP puede gastar al día",
      placeholder: "p. ej., 40",
    },
    message: {
      content: "Resultado",
    },
    success: {
      title: "Límite actualizado",
      description: "Límite diario actualizado correctamente",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description:
          "Cada límite debe ser mayor que 0 y menor que 10 000 millones de créditos.",
      },
      network: {
        title: "Error de red",
        description: "La conexión de red falló",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Se requiere acceso de administrador",
      },
      notFound: {
        title: "No encontrado",
        description: "Configuración del límite no encontrada",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo actualizar el límite",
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
        description: "Conflicto de recursos",
      },
    },
  },
  repository: {
    capAmountOverflow:
      "Uno de los límites es demasiado alto. Introduce un valor menor.",
    capUpdated: "Límite diario establecido en {{capAmount}} créditos",
    poolExhausted:
      "Por el alto tráfico, la cuota gratuita de hoy de toda la plataforma se ha agotado. No tiene que ver con tu saldo. Se restablece a las 00:00 UTC. Los planes de pago no se ven afectados.",
    capExceeded:
      "Por el alto tráfico, la cuota gratuita de hoy de toda la plataforma está casi agotada y esta solicitud necesita más de lo que queda. No tiene que ver con tu saldo. Puede que un modelo más ligero aún quepa. Se restablece a las 00:00 UTC. Los planes de pago no se ven afectados.",
    leadCapExceeded:
      "Has alcanzado el límite gratuito diario en este dispositivo o red. Tus créditos gratuitos siguen en tu cuenta y vuelven a funcionar mañana. Los créditos de pago funcionan al instante.",
    tierLimit:
      "Ya has usado tus {{limit}} créditos gratuitos de hoy. En horas punta, el uso gratuito se limita a {{limit}} créditos al día. Se restablece a las 00:00 UTC. Los planes de pago funcionan al instante.",
    slotFull:
      "Los créditos gratuitos de esta hora se han agotado para todos. No es tu saldo: la siguiente hora empieza en punto. Los planes de pago funcionan al instante.",
    slotStepFull:
      "Los créditos gratuitos se reparten por tramos a lo largo de la hora y el tramo actual se ha agotado. No es tu saldo: el siguiente se abre en unos minutos. Los planes de pago funcionan al instante.",
    reservedByRunningReply:
      "Tus créditos gratuitos aún cubren una respuesta en curso. Espera a que termine y vuelve a enviar.",
    heldByRunningReply:
      "Las solicitudes en curso todavía tienen reservados tus créditos. Espera a que terminen y vuelve a enviar.",
    capUnavailable:
      "Los créditos gratuitos no están disponibles en este momento. Inténtalo de nuevo más tarde.",
    getCapFailed: "No se pudo obtener la configuración del límite gratuito",
    updateCapFailed: "No se pudo actualizar el límite gratuito",
    incrementFailed: "No se pudo registrar el gasto del plan gratuito",
  },
};
