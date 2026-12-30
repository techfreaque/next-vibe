import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  churnMail: {
    canceled: "cancelada",
    scheduled: "termina al final del periodo",
    protectiveIntro:
      "La protección contra el fraude con tarjetas puso fin a esta suscripción. Exclúyela de las estadísticas de bajas y omite los correos de opinión o recuperación.",
    disputedIntro:
      "El emisor de la tarjeta señaló o impugnó el pago. El importe se devolvió y el plan terminó. Omite los correos de opinión o recuperación. Este aviso sustituye a cualquier aviso anterior que omitiera el motivo.",
    plan: "Plan",
    provider: "Proveedor",
    status: "Estado",
    accessEnds: "Fin del acceso",
    subscribed: "Fecha de suscripción",
    gross: "Importe bruto pagado",
    refunded: "Importe reembolsado",
    net: "Ingresos netos",
    trigger: "Desencadenante",
    reason: "Motivo",
    feedback: "Opinión",
    comment: "Comentario",
    source: "Canal de notificación",
    case: "ID del caso",
    refund: "Reembolso por impugnación del emisor",
    user: "ID de usuario",
    subscription: "ID de suscripción",
    unknown: "sin motivo indicado",
    days: "{{count}} días",
    active: "hasta que termine el acceso",
    protective: "reembolso preventivo por fraude con tarjeta",
    actorAdmin: "por administración",
    actorCard: "automático por tarjeta bloqueada",
    actorRule:
      "automático según la regla de riesgo por un paquete de créditos en un plan nuevo sin usar",
  },
  // Import checkout translations
  checkout: {
    // Main checkout titles and descriptions
    title: "Crear pago de suscripción",
    description: "Crea una sesión de pago de Stripe para la suscripción",
    category: "Suscripción",

    // Tags
    tags: {
      subscription: "suscripción",
      checkout: "checkout",
      stripe: "stripe",
    },

    // Form configuration
    form: {
      title: "Configuración del pago",
      description: "Configura los parámetros de la sesión de pago",
      fields: {
        planId: {
          label: "Plan de suscripción",
          description: "Elige el plan",
          placeholder: "Elige un plan",
        },
        billingInterval: {
          label: "Frecuencia de facturación",
          description: "Selecciona la frecuencia de facturación",
          placeholder: "Elige la frecuencia de facturación",
        },
        provider: {
          label: "Proveedor de pagos",
          description: "Elige cómo pagar",
          placeholder: "Selecciona el proveedor de pagos",
        },
        metadata: {
          label: "Metadatos",
          description: "Metadatos adicionales de la sesión de pago",
          placeholder: "Introduce metadatos en JSON",
        },
      },
    },

    // Response fields
    response: {
      success: "Se creó la sesión de pago",
      sessionId: "ID de la sesión de Stripe",
      checkoutUrl: "URL de la página de pago",
      message: "Mensaje de estado",
    },

    // Error types
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      network: {
        title: "Error de red",
        description: "Error de conexión de red",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes acceso",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró el recurso",
      },
      serverError: {
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Hay un conflicto entre los datos",
      },
    },

    // Success types
    success: {
      title: "Operación completada",
      description: "Se creó la sesión de pago",
    },

    // POST endpoint specific translations
    post: {
      title: "Crear sesión de pago",
      description: "Crea una nueva sesión de pago para la suscripción",
      form: {
        title: "Configuración de la sesión de pago",
        description: "Configura los parámetros de la sesión de pago",
      },
      response: {
        title: "Respuesta de la sesión de pago",
        description: "Datos que devuelve la sesión de pago",
      },
      errors: {
        alreadySubscribed: {
          title: "Ya tienes una suscripción",
          description: "Ya tienes una suscripción activa",
        },
        validation: {
          title: "Error de validación",
          description: "Parámetros de pago no válidos",
          reason: {
            enterpriseCustomPricing:
              "El plan Enterprise requiere precio personalizado",
          },
        },
        network: {
          title: "Error de red",
          description: "Error de conexión de red",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Inicia sesión para continuar",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso",
        },
        notFound: {
          title: "No encontrado",
          description: "No se encontró la sesión de pago",
        },
        server: {
          title: "Error del servidor",
          description: "Ocurrió un error interno del servidor",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error desconocido",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
        conflict: {
          title: "Conflicto",
          description: "Hay un conflicto entre los datos",
        },
      },
      success: {
        title: "Operación completada",
        description: "Se creó la sesión de pago",
      },
    },

    // General error message
    error: "Ocurrió un error durante el pago",

    // Subscription plan labels
    plans: {
      starter: {
        title: "Starter",
      },
    },

    // Billing interval labels
    billing: {
      monthly: "Mensual",
      yearly: "Anual",
    },
  },

  // Main subscription domain
  category: "Facturación",

  // Tags
  tags: {
    subscription: "suscripción",
    billing: "facturación",
    get: "obtener",
    create: "crear",
    update: "actualizar",
    cancel: "cancelar",
  },

  // Subscription plans
  plans: {
    starter: {
      title: "Plan Starter",
    },
    professional: {
      title: "Plan Profesional",
    },
    premium: {
      title: "Plan Premium",
    },
    enterprise: {
      title: "Plan Enterprise",
    },
  },

  // Billing intervals
  billing: {
    monthly: "Mensual",
    yearly: "Anual",
  },

  // GET endpoint
  get: {
    title: "Suscripción",
    titleShort: "Mi suscripción",
    description: "Recuperar los datos de suscripción actuales",
    form: {
      title: "Detalles de la suscripción",
      description: "Consulta los datos de tu suscripción actual",
    },
  },

  // POST endpoint
  post: {
    title: "Crear suscripción",
    titleShort: "Suscribirse",
    description: "Crear una nueva suscripción",
    form: {
      title: "Creación de suscripciones",
      description: "Crear una nueva suscripción con el plan seleccionado",
    },
    errors: {
      validation: {
        title: "Entrada inválida",
        description: "Revisa los datos de tu suscripción y vuelve a intentarlo",
      },
      network: {
        title: "Error de conexión",
        description: "Sin conexión. Revisa tu conexión a Internet",
      },
      unauthorized: {
        title: "Inicia sesión para continuar",
        description: "Inicia sesión para suscribirte",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para crear una suscripción",
      },
      notFound: {
        title: "Plan no encontrado",
        description: "No encontramos el plan que elegiste",
      },
      server: {
        title: "Algo salió mal",
        description: "No pudimos crear tu suscripción. Vuelve a intentarlo.",
      },
      unknown: {
        title: "Error inesperado",
        description: "Algo salió mal. Vuelve a intentarlo.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Ya tienes una suscripción",
        description: "Ya tienes una suscripción activa",
      },
    },
    success: {
      title: "Suscripción activada",
      description: "Tu suscripción está activa",
    },
  },

  // PUT endpoint
  put: {
    title: "Actualizar suscripción",
    titleShort: "Cambiar plan",
    description: "Actualizar la suscripción existente",
    form: {
      title: "Actualización de la suscripción",
      description: "Cambia tu plan o la frecuencia de facturación",
    },
    errors: {
      validation: {
        title: "Actualización inválida",
        description: "Revisa tus cambios y vuelve a intentarlo",
      },
      network: {
        title: "Error de conexión",
        description: "No pudimos guardar tus cambios. Vuelve a intentarlo.",
      },
      unauthorized: {
        title: "Inicia sesión para continuar",
        description: "Inicia sesión para cambiar tu suscripción",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para cambiar esta suscripción",
      },
      notFound: {
        title: "Suscripción no encontrada",
        description: "No encontramos tu suscripción",
      },
      server: {
        title: "No se pudo actualizar",
        description: "No pudimos guardar tus cambios. Vuelve a intentarlo.",
      },
      unknown: {
        title: "Error inesperado",
        description: "Algo salió mal. Vuelve a intentarlo.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto al actualizar",
        description:
          "Tu suscripción cambió mientras tanto. Recarga la página y vuelve a intentarlo",
      },
    },
    submit: {
      label: "Actualizar suscripción",
      loading: "Actualizando...",
    },
    success: {
      title: "Suscripción actualizada",
      description: "Tu suscripción está actualizada",
    },
  },

  // DELETE endpoint
  delete: {
    title: "Cancelar suscripción",
    titleShort: "Cancelar",
    description: "Cancela tu suscripción",
    warning:
      "Si cancelas, tu acceso termina al final del período de facturación.",
    form: {
      title: "Cancelación de la suscripción",
      description: "Cancela tu suscripción, con ajustes opcionales",
    },
    errors: {
      validation: {
        title: "Solicitud inválida",
        description: "Revisa los datos de la cancelación y vuelve a intentarlo",
      },
      network: {
        title: "Error de conexión",
        description: "No pudimos procesar la cancelación. Vuelve a intentarlo.",
      },
      unauthorized: {
        title: "Inicia sesión para continuar",
        description: "Inicia sesión para cancelar tu suscripción",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para cancelar esta suscripción",
      },
      notFound: {
        title: "Suscripción no encontrada",
        description: "No encontramos tu suscripción",
      },
      server: {
        title: "Cancelación fallida",
        description: "No pudimos cancelar tu suscripción. Vuelve a intentarlo.",
      },
      unknown: {
        title: "Error inesperado",
        description: "Algo salió mal. Vuelve a intentarlo.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto de cancelación",
        description:
          "El estado de tu suscripción cambió. Recarga la página y vuelve a intentarlo",
      },
    },
    submit: {
      label: "Cancelar suscripción",
      loading: "Cancelando...",
    },
    success: {
      title: "Suscripción cancelada",
      description: "Tu suscripción está cancelada",
    },
  },

  // Form fields
  form: {
    fields: {
      planId: {
        label: "Plan de suscripción",
        description: "Elige tu plan",
        placeholder: "Elige un plan",
      },
      billingInterval: {
        label: "Frecuencia de facturación",
        description: "Selecciona la frecuencia de facturación",
        placeholder: "Elige la frecuencia de facturación",
      },
      payOnce: {
        label: "Un solo pago por 30 días",
        description:
          "UPI, solo en India. Un pago cubre 30 días de un plan mensual y nunca se renueva.",
      },
      prefillPaymentEmail: {
        label: "Rellenar mi email en la página de pago",
        description:
          "Solo para cripto y pago con tarjeta vía NOWPayments. Enviamos tu email confirmado a ChangeNOW, que gestiona esa página de pago, para que no tengas que escribirlo. Si lo desactivas, el campo aparece vacío.",
      },
      provider: {
        label: "Proveedor de pagos",
        description: "Elige cómo pagar",
      },
      catalogProductId: {
        label: "Producto del catálogo",
        description: "Enlace a un producto de catálogo para esta suscripción",
      },
      cancelAtPeriodEnd: {
        label: "Cancelar al final del período",
        description: "Cancela la suscripción al final del período actual",
      },
      reason: {
        label: "¿Por qué cancelas?",
        description: "Opcional. Elige lo que más se acerque.",
        placeholder: "Elige un motivo",
      },
      comment: {
        label: "¿Qué deberíamos arreglar?",
        description: "Opcional. Llega directo al equipo.",
        placeholder: "¿Qué te habría hecho quedarte?",
      },
    },
  },

  // Response fields
  response: {
    checkoutUrl: "URL de la página de pago",
    sessionId: "ID de sesión",
    hasSubscription: "Tiene suscripción",
    id: "ID de suscripción",
    userId: "ID de usuario",
    status: "Estado de la suscripción",
    planId: "ID del plan",
    billingInterval: "Frecuencia de facturación",
    currentPeriodStart: "Inicio del período actual",
    currentPeriodEnd: "Fin del período actual",
    renewalCharge: "Próximo cobro",
    accountCurrency: "Moneda de la cuenta",
    cancelAtPeriodEnd: "Cancelar al final del período",
    cancelAt: "Se cancela el",
    canceledAt: "Cancelada el",
    endedAt: "Finalizada el",
    gracePeriodEndsAt: "Fin del período de gracia",
    retryPaymentUrl: "Enlace para reintentar el pago",
    cardCountry: "País de la tarjeta",
    recentCardAuthFailure: "Fallo reciente de autenticación de la tarjeta",
    oneTime: "Pago único",
    canPayAgain: "Se puede volver a pagar",
    canKeep: "Se puede conservar",
    upiAvailable: "UPI disponible",
    checkoutProviders: "Métodos de pago disponibles",
    nowPaymentsAcceptsCards: "El pago cripto acepta tarjetas",
    cardPaymentsBlocked: "Pagos con tarjeta bloqueados",
    cryptoMinUsd: "Mínimo cripto (USD)",
    unpaidCheckout: "Pago sin terminar",
    trialStart: "Inicio del período de prueba",
    trialEnd: "Fin del período de prueba",
    success: "Operación completada",
    message: "Mensaje de estado",
    subscriptionId: "ID de suscripción",
    stripeCustomerId: "ID de cliente de Stripe",
    updatedFields: "Campos actualizados",
    endsAt: "Finaliza el",
    createdAt: "Creada el",
    updatedAt: "Actualizada el",
    provider: "Proveedor de pagos",
    providerSubscriptionId: "ID de suscripción del proveedor",
  },

  // Error types
  errors: {
    tierChange: {
      pastDue:
        "Tu última renovación sigue pendiente. Renueva tu plan primero y después cámbialo.",
      notActive: "Tu plan está inactivo. Activa uno nuevo.",
      oneTime: "Este plan se pagó una sola vez. Elige el nuevo cuando termine.",
      cryptoNotSupported:
        "Los planes pagados con criptomonedas solo se pueden cambiar al final del período. Elige tu nuevo plan cuando termine el actual.",
      paymentRequired:
        "Tu banco solicita que confirmes el cambio de plan. Abre la factura para completarlo: {{url}}",
      failed: "No pudimos cambiar el plan: {{error}}",
      upgraded:
        "Ya tienes el plan {{plan}}. Recibiste {{credits}} créditos extra para este período.",
      changed: "Cambiaste al plan {{plan}}.",
      downgraded:
        "Pasarás a {{plan}} en la próxima renovación. Hasta entonces conservas tus créditos actuales.",
      unchanged: "Ya tienes este plan.",
      yearlyAtRenewal:
        "Los planes anuales cambian al renovarse, así no pierdes ningún mes pagado. Elige tu nuevo plan cuando termine el año o escribe a soporte si lo quieres antes.",
      cardUnavailable:
        "El pago con tarjeta no está disponible ahora mismo. Inténtalo más tarde o escribe a soporte y cambiamos tu plan.",
      checkoutOpened: "Abriendo el pago de tu nuevo plan...",
    },
    validation: {
      title: "Error de validación",
      description: "Parámetros de suscripción inválidos",
    },
    network: {
      title: "Error de red",
      description: "Error de conexión de red",
    },
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Inicia sesión para continuar",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tienes acceso",
    },
    notFound: {
      title: "No encontrado",
      description: "Suscripción no encontrada",
    },
    not_found: "Suscripción no encontrada",
    not_found_description: "No se pudo encontrar la suscripción solicitada",
    server: {
      title: "Error del servidor",
      description: "Ocurrió un error interno del servidor",
    },
    serverError: {
      title: "Error del servidor",
      description: "Ocurrió un error interno del servidor",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error desconocido",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
    use_checkout_flow: "Compra tu suscripción desde la página de pago",
    use_checkout_flow_description:
      "Para activar una suscripción, completa la compra desde la página de pago.",
    conflict: {
      title: "Conflicto",
      description: "Hay un conflicto entre los datos",
    },
    sync_failed: "No se pudo sincronizar la suscripción con la base de datos",
    database_error: "Error de base de datos: {{error}}",
    create_crashed: "No se pudo crear la suscripción",
    cancel_failed: "No se pudo cancelar la suscripción: {{error}}",
    user_not_found: "Usuario no encontrado",
    stripe_customer_creation_failed: "No se pudo crear el cliente de Stripe",
    not_implemented_on_native:
      "{{method}} aún no está disponible en la app. Usa la versión web.",
    no_provider_id: "No se encontró el ID del proveedor de pagos",
  },

  sync: {
    failed: "No se pudo sincronizar la suscripción: {{error}}",
    stripe_error: "Error de sincronización con Stripe: {{error}}",
    success: "Suscripción sincronizada correctamente",
  },

  // Cancel operation
  cancel: {
    success: "Suscripción cancelada con éxito",
  },

  // Success types
  success: {
    title: "Operación completada",
    description: "La operación se completó correctamente",
  },

  // Status translations
  status: {
    incomplete: "Incompleta",
    incomplete_expired: "Incompleta y vencida",
    trialing: "En prueba",
    active: "Activa",
    pastDue: "Vencida",
    canceled: "Cancelada",
    unpaid: "Sin pagar",
    paused: "En pausa",
  },

  // Email translations
  payOnce: {
    picked: "{{plan}}: {{credits}} créditos para {{days}} días",
    credits: "{{credits}} créditos para {{days}} días",
    note: "Con UPI pagas una vez por {{days}} días y no se renueva solo. Con tarjeta se renueva cada mes.",
    status: "Pago único, activo hasta el {{date}}. No se renueva solo.",
    payAgain: "Pagar los próximos {{days}} días",
    payAgainHint:
      "Los nuevos {{days}} días empiezan el {{date}}: no pierdes ninguno.",
    nothingToCancel:
      "Este plan se pagó una sola vez y termina solo. No hay nada que cancelar.",
  },
  email: {
    success: {
      headline: "Ya tienes acceso. Sin censura, sin sermones.",
      subject: "Tu suscripción a {{appName}} está activa",
      previewText:
        "{{privateName}}, ya tienes acceso. {{subscriptionCredits}} créditos al mes, {{modelCount}} modelos de chat, cero restricciones.",
      activeBadge: "Activa",
      greeting: "Hola, {{privateName}}:",
      intro:
        "Tu suscripción a {{appName}} está activa. Desde ahora tienes los {{modelCount}} modelos de chat a tu disposición.",
      models: {
        title: "{{modelCount}} modelos de chat en tres categorías",
        sample: "Una selección de los modelos disponibles:",
        mainstream: "Convencional",
        mainstreamHint: "Modelos de IA de proveedores conocidos.",
        open: "Código abierto",
        openHint: "Modelos de IA con pesos publicados.",
        uncensored: "Sin censura",
        uncensoredHint: "Modelos de IA con menos restricciones de contenido.",
      },
      included: {
        title: "Tu suscripción incluye:",
        credits:
          "{{subscriptionCredits}} créditos al mes con renovación automática",
        creditsOnce: "{{subscriptionCredits}} créditos, listos para usar",
        ends: "Pago único, activo hasta el {{date}}. No se renueva solo",
        nolimits: "Sin límites diarios. Usa tus créditos cuando quieras",
        uncensored:
          "Acceso a modelos de IA sin censura para preguntas polémicas, debates críticos y temas tabú",
        cancel: "Cancela cuando quieras en los ajustes de tu cuenta",
      },
      cta: "Empieza a chatear",
      packs: {
        title: "Créditos adicionales, siempre disponibles",
        description:
          "Si necesitas créditos adicionales, puedes comprar {{packCredits}} créditos por {{packPrice}} cuando quieras. Se suman a tu saldo mensual y no caducan.",
      },
      manageOnce: "Consulta tu plan cuando quieras en",
      manage: "Gestiona o cancela tu suscripción en cualquier momento desde",
      manageLink: "la configuración de tu cuenta",
      signoff: "Que disfrutes tus chats,\nEl equipo de {{appName}}",
    },
  },

  // Email template metadata (for preview registry)
  emailTemplates: {
    success: {
      name: "Correo de confirmación de suscripción",
      description:
        "Correo electrónico de confirmación enviado cuando el usuario activa una suscripción",
      category: "suscripción",
      preview: {
        privateName: {
          label: "Nombre del usuario",
          description: "Nombre visible del usuario",
        },
        userId: {
          label: "ID de usuario",
          description: "El identificador único del usuario",
        },
        leadId: {
          label: "ID del contacto",
          description: "El identificador de contacto asociado",
        },
        planName: {
          label: "Nombre del plan",
          description: "El nombre del plan de suscripción",
        },
      },
    },
  },

  // Widget-specific keys (cancel confirmation dialog, etc.)
  widget: {
    renewal: {
      label: "Renovación automática",
      turnOff: "Desactivar la renovación automática",
      title: "¿Desactivar la renovación automática?",
      description:
        "Conservarás el acceso hasta que termine el período de facturación actual. Tu suscripción no se renovará.",
      keep: "Mantener la renovación automática",
    },
    back: "Atrás",
    confirm: {
      title: "¿Quieres cancelar tu suscripción?",
      description:
        "Perderás el acceso al final del período de facturación. La cancelación es definitiva.",
      cancel: "Mantener suscripción",
      proceed: "Sí, cancelar",
    },
  },

  // Widget display keys
  title: "Tu suscripción",
  description: "Gestiona tu suscripción y facturación",
  notAvailable: "N/A",
  canceledOn: "Cancelada el",
  endedOn: "Finalizó el",
  billingInterval: "Frecuencia de facturación",
  currentPeriodStart: "Inicio del período actual",
  endsOn: "Termina el",
  nextBillingDate: "Próxima fecha de facturación",
  cancellation: {
    title: "Cancelación programada",
    description:
      "Tu suscripción terminará el {{date}}. Conservas el acceso hasta ese día.",
    keep: {
      button: "Seguir con {{plan}}",
      note: "Si la mantienes, hoy no pagas nada y se renovará el {{date}}.",
      notePrice:
        "Si la mantienes, hoy no pagas nada y el {{date}} pagarás {{price}}.",
      failed:
        "No ha funcionado. {{plan}} sigue terminando en la fecha indicada. Inténtalo de nuevo.",
    },
  },
  canceled: {
    title: "Suscripción finalizada",
    description:
      "Tu suscripción terminó. Renuévala para recuperar el acceso a todas las funciones.",
  },
  pastDue: {
    renewalPaused: "Tu suscripción con tarjeta no se renovó",
    title: "Tu último pago no se completó",
    description:
      "Tu suscripción sigue activa hasta el {{date}}. Hasta entonces puedes comprar un paquete de créditos.",
    reason:
      "Muchas veces el banco retiene el pago hasta que lo apruebes (3D Secure o código OTP).",
    indiaMandate:
      "Tu tarjeta es de India: los bancos indios solo permiten cobros recurrentes con tarjeta si hay un e-mandato aprobado, y por encima de 15.000 ₹ cada cobro pide tu OTP. Antes de cada renovación, atento al SMS o aviso de la app de tu banco.",
    retry: "Aprobar o reintentar el pago",
    buyPack: "Recargar con un paquete de créditos",
    payCrypto: "Pagar con cripto",
  },
  checkoutTip: {
    title: "¿Tu tarjeta pide un código?",
    body: "Aprueba el OTP o la verificación 3D Secure en la app de tu banco o por SMS, y deja abierta la pestaña del pago hasta que se confirme.",
    india:
      "Tarjetas indias: los pagos internacionales en línea suelen venir desactivados. Actívalos en la app de tu banco (control de tarjeta) y vuelve a intentarlo.",
    other: "¿Sigue fallando? Prueba otra tarjeta o paga con cripto.",
  },
  planUnknown: {
    title: "Ahora mismo no podemos cargar tu plan",
    body: "Tu plan no ha cambiado. Podrás comprar en cuanto se cargue.",
    retry: "Intentar de nuevo",
  },
  noSubscription: {
    title: "Sin plan activo",
    description:
      "Un plan suma créditos cada mes para todos los modelos. Los créditos que ya tienes siguen hasta que caduquen.",
    cta: "Ver planes",
  },
  manage: {
    nowpayments: {
      info: "Contacta a soporte para gestionar tu suscripción a través de NowPayments.",
      button: "Gestionar suscripción",
    },
    stripe: {
      button: "Gestionar suscripción",
    },
    whop: {
      button: "Método de pago y facturas",
    },
    portal: {
      error: "No pudimos abrir el portal del cliente. Vuelve a intentarlo.",
    },
  },

  // Enum translations
  enums: {
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
    status: {
      incomplete: "Incompleta",
      incompleteExpired: "Incompleta y vencida",
      trialing: "En prueba",
      active: "Activa",
      pastDue: "Vencida",
      canceled: "Cancelada",
      unpaid: "Sin pagar",
      paused: "En pausa",
      canceling: "Pendiente de cancelación",
    },
    billing: {
      monthly: "Mensual",
      yearly: "Anual",
    },
    cancellation: {
      tooExpensive: "Demasiado caro",
      missingFeatures: "Faltan funciones",
      switchingService: "Me cambio a otro servicio",
      unused: "Casi no lo uso",
      customerService: "Atención al cliente",
      tooComplex: "Demasiado complicado",
      lowQuality: "Calidad insuficiente",
      technicalIssues: "Problemas técnicos",
      badExperience: "Mala experiencia",
      other: "Otro",
    },
    cancellationTrigger: {
      customerRequest: "Petición del cliente",
      paymentFailed: "Pago fallido",
      paymentDisputed: "Pago disputado",
      retentionPolicy: "Cancelación automática",
      issuerAlertRefund: "Reembolsado tras alerta de disputa del banco emisor",
      protectiveRefund: "Reembolso preventivo (protección contra fraude)",
    },
    cancellationSource: {
      provider: "Proveedor de pago",
      inApp: "En la app",
      admin: "Admin",
      system: "Sistema",
    },
    paymentProvider: {
      nowpayments: "NowPayments",
      stripe: "Stripe",
      whop: "Whop",
    },
  },

  // Buy / pricing page translations
  quickCheckout: {
    pack: {
      title: "{{credits}} créditos",
      note: "Recarga única. Los créditos nunca vencen.",
      aria: "Compra {{credits}} créditos por {{price}}. Pago único.",
    },
    plan: {
      title: "{{credits}} créditos al mes",
      note: "{{plan}}. Cancela cuando quieras.",
      perMonth: "/mes",
      aria: "Activa {{plan}}: {{credits}} créditos al mes por {{price}}",
    },
    upgrade: {
      title: "Subir al plan {{plan}}",
      note: "{{credits}} créditos al mes",
      aria: "Sube a {{plan}}: {{credits}} créditos al mes por {{price}}",
      confirm:
        "Pagas la diferencia por lo que queda del período y recibes los créditos extra al instante.",
      confirmButton: "Cambiar de plan ahora",
      confirmCheckout:
        "Se abre el pago con tarjeta del nuevo plan. Empieza hoy con todos sus créditos y conservas los que ya tienes.",
      cancel: "Cancelar",
      working: "Cambiando de plan…",
    },
    opening: "Abriendo la página de pago…",
    secure: "Tarjeta o cripto.",
    secureCard: "Pago con tarjeta, listo en segundos.",
    allPlans: "Todos los planes y criptomonedas",
    moreOptions: "Criptomonedas y otras opciones",
    error: "No pudimos abrir la página de pago. Vuelve a intentarlo.",
  },
  tiers: {
    timing: {
      cancelBeforeInterval:
        "Para cambiar la frecuencia de cobro, primero cancela el cambio programado en tu plan actual.",
      nextAfterCheckout:
        "Si pagas hoy, la próxima renovación está prevista para el {{date}} por {{price}}. Verás las condiciones definitivas al pagar.",
      replacesSchedule:
        "Al abrir la página de pago se cancelará el cambio que tienes programado.",
      checking: "Consultando el precio de renovación…",
      laterUpgrade: "Mejorar el plan el {{date}}",
      heading: "¿Cuándo quieres cambiar de plan?",
      downgradeHeading:
        "Tu nuevo plan empieza al terminar el periodo de facturación actual.",
      now: "Mejorar el plan ahora",
      nowBody:
        "Paga {{price}} hoy. El nuevo período de facturación empieza hoy con {{credits}} créditos. Los días que queden del plan actual se pierden. Los créditos que ya tienes conservan su fecha de vencimiento.",
      later: "Cambiar el {{date}}",
      laterBody:
        "Hoy no pagas nada. El {{date}} pagarás {{price}} y recibirás {{credits}} créditos. Hasta entonces conservas tu plan y tus créditos actuales.",
      planned: "Cambio a {{plan}} el {{date}} · {{price}}",
      nowInstead: "Mejorar el plan ahora",
      cancel: "Cancelar el cambio",
      canceled: "Se canceló el cambio programado.",
      unavailable: "El cambio al renovar no está disponible en este momento.",
      notPossible:
        "Este plan no puede cambiar solo. Cancélalo: lo conservas hasta el último día pagado. Después eliges aquí el nuevo. Hasta entonces no pagas nada.",
      cancelFailed:
        "Ahora mismo no ha funcionado. El cambio sigue programado. Inténtalo de nuevo en un momento.",
      keepCurrent: "Conservar mi plan actual",
    },
    examples: {
      heading: "Lo que te dan {{credits}} créditos al mes",
      subheading: "Mensajes al mes con algunos modelos populares.",
      perMessage: "unos {{credits}} créditos por mensaje",
      messages: "unos {{amount}} mensajes",
      note: "Medido en chats reales de nuestros suscriptores. Los chats largos cuestan más; las preguntas cortas, menos.",
    },
    faq: {
      heading: "Preguntas antes de pagar",
      credit: {
        question: "¿Cuánto vale un crédito?",
        answer:
          "Un crédito vale {{unitPrice}}. Los modelos ligeros cuestan menos de un crédito por mensaje; los punteros, más. Los ejemplos de arriba usan los precios reales de los modelos.",
      },
      unused: {
        question: "¿Qué pasa con los créditos que no uso?",
        answer:
          "Los créditos del plan cubren tu mes de facturación y se recargan al renovar. Los paquetes de créditos nunca caducan.",
      },
      cancel: {
        question: "¿Puedo cancelar?",
        answer:
          "Sí, cuando quieras, aquí mismo. Conservas tu plan y sus créditos hasta que termine el periodo pagado.",
      },
      free: {
        question: "¿Qué sigue siendo gratis?",
        answer:
          "Sin cuenta, puedes usar hasta {{freeCreditsGuest}} créditos gratuitos al mes. Hasta {{freeCreditsSignedIn}} créditos gratuitos al mes con una cuenta verificada, o hasta {{freeCreditsMax}} con el bono del boletín.",
      },
      api: {
        question: "¿Un plan incluye acceso a la API?",
        answer:
          "Sí. Cualquier plan o paquete de créditos habilita claves API para clientes compatibles con OpenAI y Anthropic. Los créditos gratis no.",
      },
      pay: {
        question: "¿Cómo puedo pagar?",
        answer:
          "Con tarjeta a través de Whop, o con cripto a través de NOWPayments.",
      },
      more: "Más respuestas en el centro de ayuda",
    },
    heading: "Elige tu plan",
    subheading:
      "Nuevos créditos cada mes para los {{modelCount}} modelos. Cancela cuando quieras.",
    changeHeading: "Cambiar de plan",
    changeSubheading: "Tienes el plan {{plan}}: {{credits}} créditos al mes.",
    recommended: "Recomendado",
    current: "Tu plan",
    perMonth: "/ mes",
    perYear: "/ año",
    creditsPerMonth: "créditos al mes",
    picked: "{{plan}}: {{credits}} créditos al mes",
    pickedNote:
      "Los {{modelCount}} modelos. Tus créditos se renuevan cada mes. Cancela cuando quieras.",
    cta: {
      start: "Elegir {{plan}}",
      upgrade: "Subir al plan {{plan}}",
      downgrade: "Cambiar a {{plan}} al renovar",
      intervalYearly: "Cambiar a {{plan}} anual",
      intervalMonthly: "Cambiar a {{plan}} con facturación mensual",
      current: "Tu plan actual",
    },
    signInHint: "Crea una cuenta gratis para activar un plan.",
    cryptoHint:
      "¿Pagas con criptomonedas? Plus, Pro y Ultra las aceptan con facturación mensual o anual. Starter solo con la anual.",
    confirm: {
      upgradeTitle: "¿Quieres subir a {{plan}}?",
      upgradeBody:
        "Pagas la diferencia por lo que queda del período y recibes los créditos extra al instante. Desde la próxima renovación pagarás {{price}} al mes por {{credits}} créditos.",
      upgradeButton: "Pagar y cambiar de plan",
      downgradeAt: "Cambiar el {{date}}",
      downgradeAtBody:
        "Conservas tu plan y tus créditos actuales hasta el {{date}}. Hoy no se cobra nada. A partir de esa fecha pagas {{price}} {{period}} y recibes {{credits}} créditos al mes en lugar de {{previousCredits}}. Mantienes el acceso a las mismas funciones.",
      downgradeTitle: "¿Quieres cambiar a {{plan}}?",
      downgradeBody:
        "El nuevo plan empieza el {{date}}, en tu próxima renovación. Hasta entonces conservas tu plan y tus créditos actuales. Desde ese día pagarás {{price}} al mes por {{credits}} créditos.",
      downgradeButton: "Cambiar al renovar",
      intervalTitle: "¿Quieres cambiar la facturación?",
      intervalBody:
        "Tu período de facturación vuelve a empezar hoy. Stripe ajusta la diferencia según el tiempo restante. Nuevo plan: {{plan}}, {{price}}{{period}}, {{credits}} créditos al mes.",
      intervalButton: "Cambiar facturación",
      checkoutNowBody:
        "Pagarás {{price}} {{period}} con tarjeta. El plan {{plan}} empieza hoy e incluye {{credits}} créditos al mes. Tus créditos actuales conservan su fecha de caducidad y tu plan anterior deja de renovarse.",
      checkoutLaterBody:
        "Pagarás hoy {{price}} {{period}} con tarjeta. El plan {{plan}} empieza el {{date}}, cuando termina tu periodo pagado. Hasta entonces conservas tu plan y tus créditos actuales.",
      checkoutButton: "Ir al pago",
      cancel: "Ahora no",
      working: "Cambiando…",
    },
    packsLocked: {
      title: "Paquetes de créditos: {{credits}} créditos por {{price}}",
      body: "Los paquetes recargan un plan activo. Activa un plan y añade paquetes cuando te queden pocos créditos. Nunca vencen.",
    },
    topUp: {
      heading: "Recargar",
      subheading:
        "¿Te quedan pocos créditos antes de renovar? Los paquetes se suman a tu plan y nunca vencen.",
    },
  },
  buy: {
    provider: {
      stripe: "Tarjeta, PayPal y billeteras digitales",
      stripeDescription:
        "Tarjeta, PayPal, Apple Pay y Google Pay a través de Stripe",
      nowpayments: "Criptomonedas (NowPayments)",
      nowpaymentsDescription:
        "Paga con Bitcoin, Ethereum y otras criptomonedas",
      cryptoAmountTooLow:
        "Este importe no llega al mínimo para cripto. Elige facturación anual o un plan mayor.",
    },
    login: "Iniciar sesión",
    signup: "Regístrate gratis",
  },

  // Page metadata
  meta: {
    subscription: {
      title: "Suscripción",
      description: "Gestiona tu suscripción y facturación",
    },
    buyCredits: {
      title: "Comprar créditos",
      description: "Compra créditos adicionales para tu cuenta",
    },
    history: {
      title: "Historial de facturación",
      description: "Consulta tu historial de facturación y transacciones",
    },
    overview: {
      title: "Resumen de la suscripción",
      description: "Consulta el estado y los detalles de tu suscripción",
    },
  },
};
