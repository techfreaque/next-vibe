import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  guardianConsent:
    "Si eres menor de 18 años, necesitas el consentimiento de tu madre, padre o representante legal para hacer compras o contratar una suscripción.",
  // Main checkout titles and descriptions
  title: "Crear pago de suscripción",
  titleShort: "Pago",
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
        description: "Selecciona el plan de suscripción",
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
      planUnknown:
        "No pudimos leer tu plan actual, así que no abrimos ningún pago. No se te ha cobrado nada. Inténtalo de nuevo en un momento.",
      alreadySubscribed: {
        detail: "Ya tienes una suscripción activa (usuario {{userId}})",
        title: "Ya tienes una suscripción",
        description: "Ya tienes una suscripción activa",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de pago no válidos",
        reason: {
          yearlyNotAvailable:
            "La facturación anual solo está disponible para el plan {{plan}}. Elige la modalidad mensual.",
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
        detail: "No se ha encontrado ninguna cuenta para el usuario {{userId}}",
        title: "No encontrado",
        description: "No se encontró la sesión de pago",
      },
      server: {
        detail: "No se pudo iniciar el pago: {{error}}",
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
  errorDetail: "Falló el pago: {{error}}",

  // Subscription plan labels
  plans: {
    starter: {
      title: "Starter",
    },
    plus: {
      title: "Plus",
    },
    pro: {
      title: "Pro",
    },
    ultra: {
      title: "Ultra",
    },
  },

  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NowPayments",
      whop: "Whop",
    },
  },

  // Billing interval labels
  billing: {
    monthly: "Mensual",
    yearly: "Anual",
  },
  partialCrypto: {
    shortfall: "Faltan {{shortfall}} {{currency}}.",
    proportional: "Se añadieron {{credits}} de {{fullCredits}} créditos.",
    scheduled:
      "Se añadirán {{credits}} de {{fullCredits}} créditos cuando empiece el periodo pagado.",
    active:
      "Tu plan se activó por su periodo de facturación habitual. La próxima renovación será al precio completo.",
    remainderHelp: "Contactar con soporte para pagar el importe restante",
    credited: "Se añadieron {{credits}} créditos a tu saldo.",
    title: "Pago en criptomonedas incompleto",
    checkTitle: "Consulta tu pago en criptomonedas",
    reference: "Referencia de NOWPayments {{paymentId}}.",
    amounts: "Se recibieron {{received}} de {{expected}} {{currency}}.",
    body: "Estos pagos aún no han añadido créditos. Contacta con soporte antes de enviar más fondos.",
    checkBody:
      "El estado del pago puede tardar un momento en actualizarse. Actualiza esta página para verlo o contacta con soporte antes de enviar más fondos.",
    support: "Contactar con soporte",
    sendExact:
      "Si pagas con criptomonedas, asegúrate de que NOWPayments reciba el importe completo indicado al pagar. Si tu cartera o plataforma deduce una comisión de retiro, súmala al importe que envías.",
  },
  availability: {
    purchaseDeclined:
      "Este pedido no se puede pagar con tarjeta. Si necesitas ayuda, contacta con soporte desde tu cuenta.",
    purchaseDeclinedCrypto:
      "Este pedido no se puede pagar con tarjeta. Si aparece la opción al pagar, puedes usar criptomonedas. También puedes contactar con soporte desde tu cuenta.",
    purchaseDeclinedForNow:
      "Ahora mismo no se puede pagar con tarjeta. No se ha cobrado nada. Vuelve a intentarlo con tarjeta dentro de {{minutes}} minutos.",
    upiLabel: "UPI",
    upiDescription:
      "Un solo pago por {{days}} días. No se renueva solo. Pagas en rupias al tipo de cambio de Whop.",
    upiUnavailable:
      "UPI solo funciona en India y con planes mensuales. Elige otra forma de pago.",
    cardRenewsDescription:
      "Visa, Mastercard y más. Se renueva cada mes hasta que canceles.",
    whopCardLabel: "Tarjeta",
    whopCardDescription: "Visa, Mastercard y más. Pago seguro con Whop.",
    cardPaused:
      "Los pagos con tarjeta están en pausa por ahora. Con criptomonedas pagas al instante.",
    cardPausedError:
      "Los pagos con tarjeta están en pausa por ahora. Elige criptomonedas para completar la compra.",
    cardBlocked:
      "Los pagos con tarjeta están desactivados en esta cuenta para proteger contra el fraude con tarjetas robadas. Aún puedes pagar con criptomonedas.",
    cardBlockedNoCrypto:
      "Los pagos con tarjeta están desactivados en esta cuenta para proteger contra el fraude con tarjetas robadas.",
    cardBlockedAppeal: "Apelar esta decisión",
    prefillEmail:
      "Rellenar mi email en la página de pago (se envía a ChangeNOW)",
    continueToPayment: "Continuar al pago",
    nowpaymentsCardLabel: "Tarjeta o criptomonedas (NOWPayments)",
    nowpaymentsCardDescription:
      "Visa, Mastercard, Apple Pay, Google Pay o Bitcoin, Ethereum y más",
    cryptoAmountBelowMinimum:
      "Este importe no llega al mínimo para cripto. Añade un paquete o elige un plan mayor.",
    providerFailedError:
      "El pago con tarjeta no responde ahora mismo. Inténtalo en un minuto o paga con cripto.",
    cryptoFailedError:
      "El pago con cripto no responde ahora mismo. Inténtalo en un minuto.",
  },
  processing: {
    bankAlreadyPending:
      "Ya hay un débito bancario pendiente para esta compra. Espera a que se complete antes de volver a intentarlo.",
    failed: "El pago no se completó. Puedes probar con otro método.",
    title: "Pago en proceso",
    bank: "El débito bancario suele tardar de 2 a 5 días hábiles. Algunos bancos tardan más.",
    delayed:
      "Tu proveedor aún está procesando el pago. Puede tardar varios días hábiles.",
    plan: "Tu plan se activa automáticamente cuando se confirma el pago.",
    credits:
      "Los créditos se suman automáticamente cuando se confirma el pago.",
    switchCard: "Pagar ahora con tarjeta",
    switchHelp: "Si se completan los dos pagos, te devolveremos uno de ellos.",
    switchError:
      "No se pudo abrir el pago con tarjeta. Inténtalo de nuevo o espera a que se confirme tu pago.",
  },
  retry: {
    pendingItem: "{{item}}: aún sin pagar",
    failedItem: "{{item}}: el pago no se completó",
    failedTitle: "Tu pago no se completó",
    pendingTitle: "Tu pago no está terminado",
    nothingCharged: "No se ha cobrado nada.",
    confirmingTitle: "Confirmando tu pago",
    confirmingBody: "Tarda unos segundos.",
    confirmingSlow:
      "Seguimos confirmándolo. Te escribiremos en cuanto esté listo.",
    idCheck: "Solicitar verificación de identidad",
    pendingBody: "Sigue donde lo dejaste o paga de otra forma.",
    reason: {
      funds: "Tu banco indica que la tarjeta no tiene fondos suficientes.",
      bankDeclined: "Tu banco rechazó el pago.",
      notAllowed:
        "Tu tarjeta bloquea este tipo de compra. Los pagos online o internacionales suelen estar desactivados en la app del banco.",
      security:
        "Tu banco lo frenó por seguridad. Apruébalo en la app del banco o usa otra tarjeta.",
      cardDetails:
        "Los datos de la tarjeta no pasaron. Revisa el número, la fecha de caducidad y el CVC.",
      other: "El pago fue rechazado.",
      verificationFailed: "La verificación con tu banco quedó sin completar.",
      verificationExpired:
        "El plazo para verificar el pago con tu banco venció.",
      reviewVoided: "Nuestro control de seguridad frenó este pago.",
    },
    resumeCheckout: "Volver al pago",
    resumeCheckoutHint:
      "Conservamos tu selección. En la página de pago verás los métodos disponibles.",
    retryCard: "Reintentar con tarjeta",
    retryCardHint: "Otra tarjeta funciona en la misma página.",
    payCrypto: "Pagar con cripto",
    payCryptoHint:
      "Bitcoin, USDT, Ethereum y más de 100 monedas. Sin banco de por medio.",
    packMethods:
      "¿La tarjeta sigue fallando? En la misma página de pago también puedes usar Apple Pay, Google Pay y, en algunos países, domiciliación SEPA.",
    planMethods:
      "Los planes se renuevan cada periodo, así que necesitan tarjeta o cripto.",
    seePlans: "Ver planes",
    seePacks: "Comprar créditos",
    dismiss: "Ahora no",
    opening: "Abriendo el pago",
  },
};
