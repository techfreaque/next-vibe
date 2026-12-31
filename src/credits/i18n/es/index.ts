/**
 * English translations for credits endpoints
 */

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  grantMail: {
    subject: "Abono de {{amount}} a {{target}} desde {{surface}}",
    intro: "Un administrador ha concedido créditos.",
    action:
      "Si nadie del equipo concedió estos créditos, revoca el abono y trátalo como un incidente de seguridad.",
    target: "Destinatario",
    amount: "Cantidad",
    reason: "Motivo",
    pack: "Paquete",
    actor: "Concedido por",
    roles: "Roles",
    surface: "Origen",
    instance: "Instancia remota",
    account: "Cuenta remota",
    thread: "Conversación",
    toolCall: "Llamada a herramienta",
    aiMessage: "Mensaje de IA",
    cron: "Tarea programada",
    request: "ID de solicitud",
    ip: "IP",
    time: "Hora (UTC)",
    unknown: "Cuenta desconocida",
    lead: "Visitante sin sesión ({{id}})",
    none: "Ninguno",
  },
  burstOpsMail: {
    action:
      "Revisa las redes afectadas y comprueba que las cuentas relacionadas comparten el cupo y que el resto de usuarios puede seguir registrándose.",
    subject: "{{count}} señales de créditos gratuitos en {{minutes}} min",
    summary:
      "{{count}} señales de créditos gratuitos desde {{date}} (umbral {{threshold}}).",
    scoring:
      "Cada límite aplicado cuenta una vez. Los vínculos a fondos compartidos cuentan una vez por red.",
    sharing:
      "Los registros y las visitas relacionados comparten créditos gratuitos. Las cuentas pueden registrarse, usar el servicio y comprar créditos.",
    heading: "Cantidad / tipo / red",
    crawler:
      "Rastreadores asociados a fondos de alojamiento (excluidos del cálculo)",
    crawlerHeading: "Cantidad / red",
    report: "Informe de administración: {{command}}",
    next: "Próximo aviso en {{hours}} h como mínimo.",
  },
  category: "Créditos",
  tags: {
    credits: "Créditos",
    balance: "saldo",
  },
  repository: {
    bonusCreditsAdded: "{{amount}} créditos de bonificación añadidos",
    tts: "Texto a voz",
    stt: "Voz a texto",
    search: "Buscar",
    sttHotkey: "Voz a texto (atajo de teclado)",
  },
  usageChannel: {
    title: "Canal de uso",
    deletedAccount: "Cuenta eliminada",
  },
  enums: {
    usageChannel: {
      web: "Chat web",
      incognito: "Chat de incógnito",
      guest: "Web como invitado",
      native: "Aplicación",
      cliMcp: "Terminal o app vinculada",
      api: "Clave de API",
      remote: "Sync",
      task: "Tarea en segundo plano",
      aiTool: "Herramienta del chat",
      unknown: "Desconocido",
    },
    freeStatus: {
      active: "Créditos gratuitos activos",
      verifyEmail: "Confirma tu correo para activar los créditos de tu cuenta",
      subnetLimit: "Créditos gratis compartidos",
    },
    creditType: {
      userSubscription: "Créditos de suscripción",
      leadFree: "Créditos gratuitos de lead",
    },
    creditFeature: {
      textToSpeech: "Texto a voz",
      speechToText: "Voz a texto",
      memoryWrite: "Escribir en memoria",
      memoryEdit: "Editar memoria",
      memorySearch: "Buscar en memoria",
      memoryEmbedding: "Embedding de memoria",
    },
    historyDirection: {
      in: "Recibidos",
      out: "Consumo",
    },
    historyUsageKind: {
      message: "Mensajes",
      image: "Imágenes",
      video: "Vídeos",
      audio: "Audio",
      tools: "Herramientas y búsqueda",
    },
    historySource: {
      purchase: "Planes y paquetes",
      grant: "Gratis y bonus",
      referral: "Referidos",
    },
    transactionType: {
      purchase: "Compra",
      subscription: "Suscripción",
      usage: "Uso",
      expiry: "Vencimiento",
      freeTier: "Plan gratuito",
      monthlyReset: "Renovación mensual",
      freeGrant: "Asignación gratuita",
      freeReset: "Renovación de créditos gratis",
      refund: "Reembolso",
      transfer: "Transferencia",
      otherDevices: "Usados en otro dispositivo",
      referralEarning: "Ganancia por referido",
      referralPayout: "Retiro de ganancias por referidos",
    },
    grantReason: {
      giftCreator: "Regalo / acuerdo con creador",
      tester: "Créditos de tester",
      compensation: "Compensación / reembolso",
      goodwill: "Cortesía",
      feedback: "Premio por feedback",
    },
    grantSurface: {
      web: "App web",
      cli: "CLI",
      mcp: "MCP",
      remote: "Instancia remota",
      aiTool: "Herramienta de IA",
      cron: "Tarea programada",
      other: "Otro",
    },
    fundingType: {
      freeAllowance: "Cupo gratuito mensual",
      freeBonus: "Bono de cuenta / boletín",
      referral: "Créditos de referidos",
      purchased: "Paquete comprado",
      subscription: "Créditos de suscripción",
      adminGrant: "Asignación de admin",
      freeUnknown: "Gratis, nivel no registrado",
      packUnknown: "Paquete, origen no registrado",
      limit: "Límite fijado por un administrador",
    },
    packType: {
      subscription: "Suscripción",
      permanent: "Permanente",
      bonus: "Bonificación",
      earned: "Ganado",
    },
  },
  historyLabels: {
    notCharged: "No llegó ninguna respuesta, no se cobró nada",
    signupCarryover: "Usados sin cuenta antes del registro",
    sharedLimit: "Los dispositivos vinculados comparten un límite mensual",
    monthly: "Créditos gratis mensuales",
    monthlyGuest: "Créditos gratis mensuales (sin cuenta)",
    monthlyAccount: "Créditos gratis mensuales (cuenta gratis)",
    monthlyAccountNewsletter: "Créditos gratis mensuales (cuenta y boletín)",
    freeBeforeSignup: "Créditos gratis de antes de registrarte",
    freeGuest: "Créditos gratis (sin cuenta)",
    accountUpgrade: "Bono de la cuenta gratis",
    newsletterBonus: "Bono del boletín",
    otherDevices: "Usados en otro dispositivo",
    linkedAccount: "Usados por la cuenta vinculada",
  },
  expire: {
    post: {
      title: "Vencimiento de créditos",
      titleShort: "Vencer créditos",
      description:
        "Retira los créditos de suscripción tras su fecha de vencimiento. Se ejecuta a diario; una ejecución manual solo vence lo que corresponde.",
      tag: "expiración",
      container: {
        title: "Vencer créditos",
        description:
          "Solo vencen los packs de suscripción pasada su fecha. Los packs comprados y los bonos no se tocan.",
      },
      response: {
        expiredCount: "Packs vencidos",
      },
      success: {
        title: "Créditos vencidos",
        description: "Se vencieron los créditos antiguos de suscripción",
      },
      errors: {
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Inicia sesión para continuar",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "Acceso denegado",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudieron caducar los créditos",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        validation: {
          title: "Error de validación",
          description: "Parámetros de solicitud no válidos",
        },
      },
    },
    task: {
      description:
        "Caduca a diario los créditos antiguos de las suscripciones.",
      error: "No se pudieron caducar los créditos",
    },
  },
  cleanup: {
    task: {
      description:
        "Elimina cada semana las billeteras de prospectos sin vincular",
      error: "No se pudieron limpiar las billeteras huérfanas",
    },
  },
  errors: {
    purchasedModel:
      "Este modelo requiere créditos de pago. Compra créditos en {{path}} o elige un modelo gratuito.",
    clusterLimit:
      "Se han agotado los créditos gratuitos compartidos. Usa créditos de pago o espera a que se renueve el saldo.",
    getBalanceFailed: "No pudimos cargar el saldo de créditos",
    getLeadBalanceFailed:
      "No pudimos cargar el saldo de créditos del prospecto",
    getOrCreateLeadFailed: "No pudimos encontrar ni crear el prospecto",
    addCreditsFailed: "No se pudieron añadir los créditos",
    deductCreditsFailed: "No se pudieron descontar los créditos",
    insufficientCredits:
      "No tienes suficientes créditos. Esta función necesita {{cost}} créditos.",
    deductionFailed:
      "No pudimos descontar {{cost}} créditos. Vuelve a intentarlo.",
    getTransactionsFailed: "No pudimos cargar los movimientos de créditos",
    invalidIdentifier: "ID de usuario o prospecto no válido",
    userNotFound: "Usuario no encontrado",
    noLeadFound: "No se encontró ningún prospecto para el usuario",
    getCreditIdentifierFailed:
      "No se pudo obtener el identificador de créditos",
    noCreditSource: "No hay fuente de crédito disponible",
    stripeCustomerFailed: "No se pudo crear el cliente de Stripe",
    checkoutFailed: "No se pudo crear la sesión de pago",
    mergeFailed: "No pudimos combinar los créditos de los prospectos",
    mergeLeadWalletsFailed:
      "No pudimos transferir los créditos de los prospectos a la cuenta del usuario",
    cleanupOrphanedFailed:
      "No pudimos limpiar las billeteras de prospectos sin vincular",
    monthlyResetFailed: "No se pudieron restablecer los créditos mensuales",
    noLeadsToMerge: "No se indicaron prospectos para combinar",
    oldestLeadNotFound:
      "No pudimos encontrar al prospecto más antiguo del grupo",
    transactionFailed: "No se pudo registrar la transacción",
    not_implemented_on_native:
      "{{method}} aún no está disponible en la app. Usa la versión web.",
    expireCreditsFailed: "No se pudieron caducar los créditos",
    invalidAmount: "La cantidad de créditos debe ser un número positivo",
    walletNotFound: "Billetera no encontrada",
    walletCreationFailed: "No se pudo crear la billetera",
    addEarnedCreditsFailed: "No se pudieron añadir los créditos ganados",
    getEarnedBalanceFailed: "No pudimos cargar el saldo de créditos ganados",
    insufficientEarnedCredits:
      "No tienes suficientes créditos ganados para esta operación",
    deductEarnedCreditsFailed: "No se pudieron descontar los créditos ganados",
    getReferralTransactionsFailed:
      "No pudimos cargar los movimientos de referidos",
  },
  get: {
    title: "Consultar saldo de créditos",
    titleShort: "Saldo de créditos",
    description: "Consulta el saldo de créditos del usuario y su desglose",
    response: {
      title: "Saldo de créditos",
      description: "Tu saldo actual de créditos y su desglose",
    },
    balance: {
      subscribe: "Ver planes",
      freePlanHint:
        "Hasta {{count}} créditos gratuitos al mes con una cuenta verificada, o hasta {{max}} con el bono del boletín. Planes desde {{planPrice}} por {{subCredits}} créditos al mes.",
      lowBalance: {
        title: "Te quedan {{count}} créditos",
        emptyTitle: "Te quedaste sin créditos",
        hint: "Recarga aquí. {{packCredits}} créditos sin vencimiento por {{packPrice}}.",
        hintPlans:
          "Elige un plan aquí abajo. Recibe tus créditos en cuanto pagues.",
        offersHint:
          "Recarga y sigue en segundos. Los créditos de los paquetes nunca vencen.",
        offersHintPlans: "Elige un plan y sigue en segundos.",
      },
      packNudge: {
        title: "Saldo bajo: te quedan {{count}} créditos",
        description:
          "Añade un paquete único de {{packCredits}} créditos permanentes por {{packPrice}}. Nunca vencen y no hay compra automática.",
        buyTabDescription:
          "Añade un paquete único aquí abajo: {{packCredits}} créditos permanentes por {{packPrice}}. Nunca vencen y no hay compra automática.",
      },
      freePlan: "Tienes el plan gratuito",
      noPlanWithCredits: "Sin plan activo",
      noPlanWithCreditsHint:
        "Tus {{count}} créditos del plan siguen ahí hasta que caduquen. Un plan los recarga cada mes, desde {{planPrice}}.",
      guestPlan: "Saldo sin cuenta",
      signUp: "Regístrate gratis",
      loadFailed: "No pudimos cargar tu saldo.",
      retry: "Volver a intentar",
      title: "Tus créditos",
      adminTitle: "Límite de gasto",
      description: "Un solo saldo para los {{modelCount}} modelos.",
      adminDescription:
        "Los créditos fijan el límite de gasto. Decide cuánto pueden usar la IA todos los usuarios.",
      credit: "{{count}} crédito",
      credits: "{{count}} créditos",
      expiring: {
        title: "Créditos con vencimiento",
        description:
          "Los créditos del plan se renuevan en cada ciclo de facturación",
        descriptionNoPlan: "Con caducidad. Ahora ningún plan los recarga",
        adminDescription:
          "Créditos válidos hasta el final del ciclo de suscripción",
      },
      permanent: {
        title: "Créditos sin vencimiento",
        description: "Son tuyos. Nunca vencen.",
        adminDescription: "Créditos permanentes, sin vencimiento",
      },
      free: {
        title: "Créditos gratis",
        description:
          "Hasta {{count}} créditos gratuitos al mes con una cuenta verificada, o hasta {{max}} con el bono del boletín.",
        descriptionGuest:
          "Sin cuenta, puedes usar hasta {{guest}} créditos gratuitos al mes. Hasta {{signedIn}} créditos gratuitos al mes con una cuenta verificada, o hasta {{max}} con el bono del boletín.",
        adminDescription:
          "Límite mensual gratis compartido entre dispositivos. {{guest}} sin cuenta, {{signedIn}} con cuenta y {{max}} con cuenta y boletín.",
      },
      earned: {
        title: "Créditos ganados",
        description:
          "Los ganas por referidos. Selecciona para invitar a tus amigos.",
      },
      spending: {
        title: "Tus créditos ganados",
        adminDescription:
          "Ganancias por referidos de tu cuenta, separadas de las de la instancia",
      },
    },
    total: {
      content: "Créditos totales",
    },
    expiring: {
      content: "Créditos con vencimiento (suscripción)",
    },
    permanent: {
      content: "Créditos sin vencimiento (paquetes)",
    },
    free: {
      content: "Créditos del plan gratuito",
    },
    earned: {
      content: "Créditos ganados por referidos",
    },
    expiresAt: {
      content: "Vence el",
    },
    capacity: {
      content: "Capacidad total",
    },
    freeStatus: {
      content: "Estado de los créditos gratis",
      subnetLimit:
        "Compartes este cupo con cuentas o visitas relacionadas. Los créditos que compras quedan en tu cuenta.",
    },
    success: {
      title: "Saldo cargado",
      description: "Cargamos el saldo de créditos",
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
        description: "Inicia sesión para ver tu saldo de créditos",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para acceder a este recurso",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró el recurso",
      },
      server: {
        title: "Error del servidor",
        description: "No pudimos cargar el saldo de créditos",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      noActiveSubscription: {
        title: "Necesitas una suscripción activa",
        description: "Activa una suscripción para comprar paquetes de créditos",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto de recursos",
      },
      no_active_subscription: {
        title: "Necesitas una suscripción activa",
        description: "Activa una suscripción para comprar paquetes de créditos",
      },
    },
  },
  history: {
    get: {
      packId: "Paquete de créditos",
      grouped: "Series en una sola fila",
      groupedDescription:
        "Los cargos iguales con cinco minutos de diferencia como máximo ocupan una sola fila. Solo en tu propio historial.",
      groupOf: "Movimientos de una fila",
      groupOfDescription:
        "El ID de cualquier movimiento de la fila. Devuelve todos sus movimientos por separado.",
      showFilters: "Mostrar filtros",
      hideFilters: "Ocultar filtros",
      guestGrantsHidden: "Concesiones gratis de invitados ocultas",
      recent: "Actividad reciente",
      payment: "Pago",
      recentTitle: "Actividad reciente del registro",
      guestDevice: "Dispositivo invitado",
      kindAccount: "Cuenta",
      kindLead: "Lead sin cuenta",
      openPayment: "Abrir pago",
      grantedBy: "Otorgado por {{actor}} vía {{surface}}",
      grantedByRemote:
        "Otorgado por {{actor}} vía {{surface}} desde {{instance}}",
      grantedByUnknown: "cuenta desconocida",
      currentBalance: "Saldo actual",
      currentBalanceHint: "{{paid}} en paquetes · {{free}} gratuitos",
      timeZone: "Zona horaria",
      timeZoneDescription:
        "Zona horaria IANA de los días de inicio y fin, por ejemplo Europe/Madrid. Si se omite, UTC.",
      showingRange: "Del {{from}} al {{to}} de {{total}}",
      from: "Desde",
      to: "Hasta",
      totals: "Totales",
      allTypes: "Todos los tipos",
      filteredBy: "Filtrado por",
      period: {
        label: "Período",
        today: "Hoy",
        yesterday: "Ayer",
        month: "Este mes",
      },
      clearFilters: "Quitar filtros",
      filters: "Filtros",
      removeFilter: "Quitar filtro",
      spent: "Gastados",
      granted: "Recibidos",
      gone: "Caducados o retirados",
      entries: "Entradas",
      periodHint: "En el periodo filtrado",
      emptyFiltered: "Ninguna entrada coincide con estos filtros.",
      emptyPeriod: "No hay movimientos en este período",
      direction: {
        label: "Mostrar",
        all: "Todo",
      },
      usageKind: {
        label: "Usado en",
        all: "Todo el consumo",
      },
      source: {
        label: "Origen",
        all: "Todos los orígenes",
      },
      typeFilter: {
        label: "Tipo",
      },
      target: {
        label: "Cliente",
        description: "E-mail de la cuenta, ID de usuario o ID de lead",
        placeholder: "cliente@example.com o un ID",
      },
      resolvedTarget: "Registro de",
      detail: "Modelo o función",
      targetNotFound: "Ninguna cuenta ni lead coincide con {{target}}.",
      lookupTitle: "Registro del cliente",
      lookupHint:
        "Busca una cuenta o un lead por e-mail, ID de usuario o ID de lead para ver cada movimiento de créditos.",
      openLedger: "Abrir registro",
      changeTarget: "Buscar otro",
      colDate: "Fecha",
      colType: "Tipo",
      colDetail: "Modelo o función",
      colAmount: "Importe",
      colBalance: "Saldo después",
      showing: "Registro de {{who}}",
      bonusGrant: "Asignación de créditos extra",
      relatedRecords: "Registros relacionados",
      account: "Cliente",
      lead: "Prospecto",
      openAccount: "Abrir ficha del cliente",
      openLead: "Abrir ficha del prospecto",
      openPayouts: "Ver retiros del colaborador",
      loading: "Cargando historial de créditos…",
      emptyHint: "Aquí verás todos los créditos que recibas o gastes.",
      title: "Consultar historial de créditos",
      titleShort: "Historial de créditos",
      description:
        "Consulta por páginas el historial de movimientos de créditos",
      container: {
        title: "Historial de créditos",
        description: "Consulta el historial de tus movimientos de créditos",
      },
      emptyState: "Aún no hay movimientos",
      balance: "Saldo después del movimiento: {{count}}",
      limit: {
        label: "Límite",
        description: "Máximo de movimientos que se mostrarán (1-100)",
      },
      offset: {
        label: "Desplazamiento",
        description: "Número de movimientos que se omiten al paginar",
      },
      targetUserId: {
        label: "ID del usuario",
      },
      targetLeadId: {
        label: "ID del prospecto",
      },
      id: "ID del movimiento",
      amount: "Monto",
      type: "Tipo",
      modelId: "Modelo",
      messageId: "ID del mensaje",
      createdAt: "Fecha",
      transactions: {
        title: "Transacciones",
        description: "Lista de movimientos de créditos",
      },
      paginationInfo: {
        total: "Total de movimientos",
        totalPages: "Total de páginas",
      },
      totalCount: {
        content: "Total de registros",
      },
      transaction: {
        id: {
          content: "ID del movimiento",
        },
        amount: {
          content: "Monto",
        },
        balanceAfter: {
          content: "Saldo después del movimiento",
        },
        type: {
          content: "Tipo",
        },
        modelId: {
          content: "Modelo",
        },
        messageId: {
          content: "ID del mensaje",
        },
        createdAt: {
          content: "Fecha",
        },
      },
      success: {
        title: "Historial cargado",
        description: "Cargamos el historial de créditos",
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
          description: "Inicia sesión para ver tu historial de créditos",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes permiso para acceder a este recurso",
        },
        notFound: {
          title: "No encontrado",
          description: "No se encontró el recurso",
        },
        server: {
          title: "Error del servidor",
          description: "No pudimos cargar el historial de créditos",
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
  },
  purchase: {
    post: {
      title: "Comprar créditos",
      description:
        "Crea una sesión de pago de Stripe para comprar un paquete de créditos",
      container: {
        title: "Comprar créditos",
        description:
          "Compra paquetes de créditos para usar las funciones de IA",
      },
      quantity: {
        label: "Cantidad",
        description: "Número de paquetes de créditos a comprar (1-10)",
        placeholder: "Introduce la cantidad (1-10)",
      },
      provider: {
        label: "Proveedor de pagos",
        description: "Elige cómo pagar",
        placeholder: "Selecciona el proveedor de pagos",
      },
      checkoutUrl: {
        content: "URL de la página de pago",
      },
      sessionId: {
        content: "ID de sesión",
      },
      totalAmount: {
        content: "Importe total (en centavos)",
      },
      totalCredits: {
        content: "Créditos totales",
      },
      success: {
        title: "Se creó la sesión de pago",
        description: "Se creó la sesión de pago de Stripe",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Cantidad de compra inválida",
        },
        network: {
          title: "Error de red",
          description: "La conexión de red falló",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Inicia sesión para comprar créditos",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes permiso para comprar créditos",
        },
        notFound: {
          title: "No encontrado",
          description: "No se encontró el recurso",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo crear la sesión de pago",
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
        noActiveSubscription: {
          title: "Necesitas una suscripción activa",
          description:
            "Activa una suscripción para comprar paquetes de créditos",
        },
      },
    },
  },
  adminAdd: {
    recipient: {
      details: "Datos del destinatario",
      lookup: "Correo o ID de la cuenta",
      lookupDescription:
        "Introduce el correo exacto de la cuenta o el ID de usuario.",
      renewsOn: "Se renueva el {{date}}",
      endsOn: "Termina el {{date}}",
      packBalance: "Créditos de paquetes",
      freeBalance: "Créditos gratis",
      balanceSplit:
        "{{total}} en total · {{paid}} en paquetes · {{free}} gratuitos",
      stepHint: "Paso 1: verifica el destinatario. Paso 2: elige la cantidad.",
      verified: "Destinatario verificado",
      kind: "Tipo de destinatario",
      kindAccount: "Cuenta · dispositivos vinculados: {{count}}",
      subscription: "Suscripción",
      noSubscription: "Sin suscripción",
      linkedDevices: "Dispositivos vinculados",
      recentGrants: "Últimas bonificaciones",
      noGrants: "Aún sin bonificaciones",
      grantLine: "{{count}} créditos el {{date}}",
      nextStep: "Siguiente: conceder créditos a esta cuenta",
      grant: "Conceder créditos",
      openLedger: "Abrir registro",
      name: "Nombre",
      balance: "Saldo actual",
      joinedAt: "Alta",
      noName: "Sin nombre",
      credits: "{{count}} créditos",
      balanceLine: "Saldo {{count}} créditos",
      joinedLine: "Alta {{date}}",
      title: "Verificar destinatario",
      description:
        "Encuentra la cuenta elegible para recibir los créditos de bonificación.",
      accountId: "ID de cuenta",
      email: "Correo del destinatario",
      noLinkedDevice: "Esta cuenta no tiene ningún dispositivo conectado.",
      loadFailed: "No se pudo verificar al destinatario.",
      loading: "Verificando destinatario…",
      retry: "Volver a intentar",
      openAccount: "Abrir ficha del cliente",
      change: "Elige otro destinatario",
      verify: "Verificar",
    },
    post: {
      stepTwo: "Paso 2 de 2: cantidad",
      testerPreset: "Usar {{amount}} créditos",
      preview: "Saldo {{before}} → {{after}} (+{{amount}})",
      title: "Agregar créditos",
      titleShort: "Agregar créditos",
      description:
        "Añade paquetes de créditos a una cuenta de usuario (solo admins)",
      tag: "admin",
      container: {
        title: "Conceder créditos extra",
        description:
          "Elige un destinatario e introduce la cantidad exacta que quieres añadir a su billetera.",
        selfTitle: "Añadir créditos a tu cuenta",
        selfDescription: "Concédete créditos extras",
      },
      targetUserId: {
        label: "Destinatario",
        description: "Elige un cliente del directorio de cuentas.",
      },
      amount: {
        label: "Cantidad de créditos",
        description: "Introduce al menos 1 crédito. Usa solo números enteros.",
        placeholder: "p. ej., 25",
      },
      paymentReference: {
        label: "Pago",
        description:
          "Pago al que corresponden estos créditos: su ID o el número de factura o de compra. Después no se podrá abonar otra vez. Si no tienen que ver con un pago, escribe «none».",
        placeholder: "ID del pago o none",
      },
      payment: {
        alreadyCredited:
          "Este pago ya dio {{credits}} créditos. No se ha añadido nada.",
        notFound: "Esta cuenta no tiene ningún pago con ese ID.",
        notReceived:
          "Este pago no llegó a cobrarse o se reembolsó. No se han añadido créditos.",
        required:
          "Esta cuenta tiene pagos sin créditos: {{payments}}. Escribe el que corresponda o «none».",
      },
      reason: {
        label: "Motivo",
        description:
          "Por qué se dan estos créditos. Los informes separan así reembolsos y compensaciones de los regalos.",
      },
      packType: {
        label: "Tipo de paquete",
        description: "Tipo de paquete de créditos a añadir",
      },
      response: {
        message: {
          content: "Resultado",
        },
      },
      backButton: {
        label: "Atrás",
      },
      submitButton: {
        label: "Conceder créditos extra",
        loadingText: "Concediendo créditos…",
      },
      success: {
        title: "Créditos añadidos",
        description: "Se han añadido créditos a la cuenta de usuario",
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
          description: "Se requiere acceso de administrador",
        },
        notFound: {
          title: "No encontrado",
          description: "Usuario no encontrado",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudieron añadir los créditos",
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
  },
  email: {
    creditPack: {
      user: {
        subject: "¡Tus {{credits}} créditos ya están aquí!",
        title: "Agregamos créditos a tu cuenta",
        previewText: "Agregamos {{credits}} créditos a tu cuenta",
        greeting: "Hola, {{privateName}}:",
        body: "Tus {{credits}} créditos se han añadido a tu cuenta. Puedes usarlos ya. No tienen fecha de caducidad.",
        noExpiry: "Sin fecha de caducidad",
        cta: "Usar mis créditos",
        signoff: "¡Gracias por tu compra!\n\nEl equipo de {{appName}}",
      },
      admin: {
        labelUser: "Usuario",
        labelCredits: "Créditos",
        offer: "{{credits}} créditos",
      },
    },
  },
};
