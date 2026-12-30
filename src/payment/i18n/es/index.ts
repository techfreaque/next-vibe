import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  anomalyMail: {
    member: "Segunda membresía de Whop en la misma cuenta ({{amount}})",
    checkoutTwice: "El mismo checkout de Whop se pagó dos veces ({{amount}})",
    sameCheckout:
      "Se volvió a pagar el mismo checkout de Whop y se abrió una segunda membresía.",
    activePlan:
      "Se pagó una segunda membresía de Whop en una cuenta que ya tenía un plan activo.",
    untrackedRenewal:
      "Whop volvió a cobrar una membresía que el plan actual no registra.",
    packIntro:
      "Whop recibió dos pagos en el mismo checkout. El segundo pago generó sus propios créditos.",
    account: "Cuenta",
    primary: "Membresía actual",
    extra: "Membresía adicional",
    payment: "Pago",
    checkout: "Checkout",
    credits: "Créditos por la membresía adicional",
    renewal: "Renovación automática",
    untracked: "Decide en Whop",
    stopped: "Desactivada al final del periodo",
    stopFailed: "No se pudo desactivar. Cancélala en Whop.",
    failed: "Checkouts fallidos en {{hours}} h",
    risk: "Antes de conservar el pago, comprueba si se estaban probando tarjetas.",
    action:
      "Decide en Whop si conservas o reembolsas el pago adicional. Al confirmarse el reembolso, se retiran sus créditos.",
    first: "Primer pago",
    second: "Segundo pago",
    unknown: "Sin datos",
  },
  reviewMail: {
    methodsSubject: "Riesgo alto en la cuenta {{id}}",
    methodsIntro:
      "Se usaron varios métodos de pago en {{minutes}} minutos. Revisa los intentos y el historial de la cuenta.",
    earlierPayments: "Compras pagadas anteriores",
    method: "Método de pago",
    action: "Qué hacer",
    decide:
      "Abre la revisión y decide qué pagos conservar y cuáles reembolsar.",
    verifyOutcome:
      "Abre el expediente del pago y comprueba el resultado registrado.",
    reviewList: "Pagos por revisar",
    automaticRefunds: "Reembolsos automáticos",
    amount: "Importe",
    account: "Cuenta",
    dossier: "Expediente",
    payment: "Pago",
    risk: "Riesgo",
    signals: "Señales",
    refund: "Reembolso",
    clearSubject: "Hay que decidir si se reembolsa el pago {{id}}",
    clearIntro:
      "Una regla antifraude marcó este cargo con tarjeta para revisión manual. No se ha emitido ningún reembolso.",
    issuer: "Emisor de la tarjeta",
    case: "Caso del Centro de resoluciones",
    flaggedSubject: "{{source}} ha marcado {{id}}. Pagos abiertos: {{count}}",
    flaggedIntro: "{{source}} ha marcado el pago {{id}}.",
    noReason: "Sin motivo indicado",
    started:
      "Se ha iniciado un reembolso preventivo para estos pagos de la misma cuenta. Cada reembolso confirmado se notificará por separado.",
    failed:
      "No se ha podido iniciar el reembolso preventivo de estos pagos de la misma cuenta. Reembólsalos manualmente.",
    pending: "Estos pagos están pendientes de una decisión de reembolso.",
    manual: "Para reembolsar manualmente, ejecuta un comando por cuenta:",
  },
  // Import sub-domain translations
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
          description: "Selecciona el plan de suscripción",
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
  invoice: {
    category: "Facturación",
    tags: {
      payment: "pago",
      invoice: "factura",
      transactions: "transacciones",
    },
    defaultItem: "Concepto de factura",
    success: {
      created: "Factura creada correctamente",
    },
    post: {
      title: "Factura",
      description: "Endpoint de facturación",
      form: {
        title: "Configuración de factura",
        description: "Configura los parámetros de la factura",
      },
      response: {
        success: "Factura creada correctamente",
        message: "Mensaje de estado",
        invoice: {
          title: "Detalles de la factura",
          description: "Información de la factura generada",
          id: "ID de factura",
          userId: "ID de usuario",
          stripeInvoiceId: "ID de factura de Stripe",
          invoiceNumber: "Número de factura",
          amount: "Importe",
          currency: "Moneda",
          status: "Estado",
          invoiceUrl: "URL de la factura",
          invoicePdf: "PDF de la factura",
          dueDate: "Fecha de vencimiento",
          paidAt: "Pagada el",
          createdAt: "Creada el",
          updatedAt: "Actualizada el",
        },
      },
      errors: {
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Inicia sesión para continuar",
        },
        validation: {
          title: "Error de validación",
          description: "Parámetros de solicitud no válidos",
        },
        server: {
          title: "Error del servidor",
          description: "Ocurrió un error interno del servidor",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error desconocido",
        },
        network: {
          title: "Error de red",
          description: "Ocurrió un error de red",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso",
        },
        notFound: {
          title: "No encontrado",
          description: "No se encontró el recurso",
        },
        conflict: {
          title: "Conflicto",
          description: "Hay un conflicto entre los datos",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Hay cambios sin guardar",
        },
      },
      success: {
        title: "Operación completada",
        description: "La operación se completó correctamente",
      },
      widget: {
        back: "Atrás",
      },
    },
    customerId: {
      label: "ID de cliente",
      description: "Identificador del cliente de Stripe",
      placeholder: "Introduce el ID de cliente",
    },
    amount: {
      label: "Importe",
      description: "Importe de la factura",
      placeholder: "Introduce el importe",
    },
    currency: {
      label: "Moneda",
      description: "Código de moneda",
      placeholder: "Selecciona la moneda",
      usd: "Dólar estadounidense (USD)",
      eur: "Euro (EUR)",
      pln: "Esloti polaco (PLN)",
    },
    description: {
      label: "Descripción",
      description: "Descripción de la factura",
      placeholder: "Escribe una descripción",
    },
    dueDate: {
      label: "Fecha de vencimiento",
      description: "Fecha límite de pago",
      placeholder: "Selecciona la fecha de vencimiento",
    },
    metadata: {
      label: "Metadatos",
      description: "Metadatos adicionales",
      placeholder: "Introduce metadatos en JSON",
    },
  },
  portal: {
    success: {
      created: "Sesión del portal de clientes creada correctamente",
    },
    post: {
      title: "Portal de clientes",
      description:
        "Crea una sesión del portal de clientes para gestionar la facturación",
      form: {
        title: "Configuración del portal",
        description: "Configura los parámetros del portal de clientes",
      },
      returnUrl: {
        label: "URL de retorno",
        description: "URL a la que redirigir tras cerrar el portal",
        placeholder: "https://example.com/dashboard",
      },
      response: {
        success: "Sesión del portal creada correctamente",
        message: "Mensaje de estado",
        customerPortalUrl: "URL del portal de clientes",
      },
      errors: {
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Inicia sesión para continuar",
        },
        validation: {
          title: "Error de validación",
          description: "Parámetros de solicitud no válidos",
        },
        server: {
          title: "Error del servidor",
          description: "Ocurrió un error interno del servidor",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error desconocido",
        },
        network: {
          title: "Error de red",
          description: "Ocurrió un error de red",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso",
        },
        notFound: {
          title: "No encontrado",
          description: "No se encontró el recurso",
        },
        conflict: {
          title: "Conflicto",
          description: "Hay un conflicto entre los datos",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Hay cambios sin guardar",
        },
      },
      success: {
        title: "Operación completada",
        description: "La operación se completó correctamente",
      },
    },
  },
  refund: {
    title: "Procesar reembolso",
    description: "Procesa un reembolso para una transacción de pago",
    category: "Reembolsos de pago",

    tags: {
      refund: "reembolso",
      transaction: "transacción",
    },

    success: {
      created: "Reembolso procesado correctamente",
    },

    reason: {
      requestedByCustomer: "Solicitado por el cliente",
    },

    form: {
      title: "Formulario de reembolso",
      description: "Introduce los datos del reembolso",
      fields: {
        transactionId: {
          label: "ID de transacción",
          description: "ID de la transacción a reembolsar",
          placeholder: "Introduce el ID de transacción",
        },
        amount: {
          label: "Importe del reembolso",
          description:
            "Importe a reembolsar (opcional; por defecto el importe completo)",
          placeholder: "Introduce el importe",
        },
        reason: {
          label: "Motivo del reembolso",
          description: "Motivo del reembolso",
          placeholder: "Introduce el motivo",
        },
        metadata: {
          label: "Metadatos",
          description: "Metadatos adicionales del reembolso",
          placeholder: "Introduce metadatos en JSON",
        },
      },
    },

    post: {
      title: "Procesar reembolso",
      description: "Procesa un reembolso de pago",
      response: {
        success: "Reembolso procesado correctamente",
        message: "Mensaje de estado",
        refund: {
          title: "Detalles del reembolso",
          description: "Información del reembolso procesado",
          id: "ID de reembolso",
          userId: "ID de usuario",
          transactionId: "ID de transacción",
          stripeRefundId: "ID de reembolso de Stripe",
          amount: "Importe del reembolso",
          currency: "Moneda",
          status: "Estado del reembolso",
          reason: "Motivo del reembolso",
          createdAt: "Creado el",
          updatedAt: "Actualizado el",
        },
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Parámetros de reembolso no válidos",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Inicia sesión para continuar",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "Permiso denegado",
        },
        notFound: {
          title: "No encontrado",
          description: "Transacción no encontrada",
        },
        server: {
          title: "Error del servidor",
          description: "Ocurrió un error interno del servidor",
        },
        network: {
          title: "Error de red",
          description: "Error de conexión de red",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        conflict: {
          title: "Conflicto",
          description: "Conflicto de reembolso detectado",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Hay cambios sin guardar",
        },
      },
      success: {
        title: "Operación completada",
        description: "Reembolso procesado correctamente",
      },
    },
  },
  providers: {
    stripe: {
      title: "Integración con Stripe CLI",
      description:
        "Gestiona las operaciones de Stripe CLI y la escucha de webhooks",
      category: "Integración de pagos",
      tags: {
        stripe: "Stripe",
        cli: "Línea de comandos",
        webhook: "Webhook",
      },

      operations: {
        check: "Comprobar instalación",
        install: "Instalar Stripe CLI",
        listen: "Iniciar escucha de webhooks",
        login: "Iniciar sesión en Stripe",
        status: "Comprobar estado",
      },

      form: {
        title: "Configuración de Stripe CLI",
        description: "Configura las operaciones de Stripe CLI y los webhooks",
        fields: {
          operation: {
            label: "Tipo de operación",
            description: "Selecciona la operación de Stripe CLI a ejecutar",
            placeholder: "Elige una operación...",
          },
          port: {
            label: "Número de puerto",
            description:
              "Número de puerto para el reenvío de webhooks (1000-65535)",
            placeholder: "4242",
          },
          events: {
            label: "Eventos de webhook",
            description:
              "Selecciona los eventos de Stripe que quieres escuchar",
            placeholder: "Selecciona eventos para monitorear...",
            paymentIntentSucceeded: "Intento de pago completado",
            paymentIntentFailed: "Intento de pago fallido",
            subscriptionCreated: "Suscripción creada",
            subscriptionUpdated: "Suscripción actualizada",
            invoicePaymentSucceeded: "Pago de factura completado",
            invoicePaymentFailed: "Pago de factura fallido",
          },
          forwardTo: {
            label: "Reenviar a URL",
            description: "Endpoint local para reenviar eventos de webhook",
            placeholder: "localhost:3000/api/webhooks/stripe",
          },
          skipSslVerify: {
            label: "Omitir verificación SSL",
            description:
              "Omite la verificación del certificado SSL en desarrollo",
          },
        },
      },

      response: {
        success: "La operación se completó correctamente",
        installed: "Estado de instalación de Stripe CLI",
        version: "Versión instalada de Stripe CLI",
        status: "Estado actual de la operación",
        output: "Salida del comando y registros",
        instructions: "Siguientes pasos e instrucciones",
        webhookEndpoint: "URL del endpoint de webhook",
      },

      login: {
        instructions:
          "Para autenticarte en Stripe, ejecuta 'stripe login' en tu terminal y sigue las instrucciones para conectar tu cuenta de Stripe.",
      },

      status: {
        authenticated: "Autenticado y listo",
        not_authenticated: "No autenticado: ejecuta 'stripe login'",
        not_installed: "Stripe CLI no está instalado",
      },

      errors: {
        validation: {
          title: "Configuración no válida",
          description:
            "Revisa tu configuración de Stripe CLI y vuelve a intentarlo",
        },
        network: {
          title: "Error de red",
          description: "No se pudo conectar a los servicios de Stripe",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "No tienes permiso para realizar esta operación",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "Esta operación no está permitida para tu cuenta",
        },
        notFound: {
          title: "Recurso no encontrado",
          description: "No se encontró el recurso solicitado en Stripe",
        },
        serverError: {
          title: "Error del servidor",
          description: "Ocurrió un error al procesar la operación de Stripe",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado con Stripe CLI",
        },
        customerRetrievalFailed: {
          title: "Error al obtener el cliente",
          description:
            "No se pudo obtener la información del cliente de Stripe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios de configuración sin guardar",
        },
        conflict: {
          title: "Conflicto de operación",
          description: "Ya hay otra operación de Stripe en curso",
        },
        execution_failed:
          "La operación de Stripe CLI no se ejecutó correctamente",
        userNotFound: {
          title: "Usuario no encontrado",
          description: "No se encontró el usuario especificado",
        },
        customerCreationFailed: {
          title: "Error al crear el cliente",
          description: "No se pudo crear el cliente de Stripe",
        },
        checkoutCreationFailed: {
          title: "Error al crear el pago",
          description: "No se pudo crear la sesión de pago de Stripe",
        },
        webhookVerificationFailed: {
          title: "Error al verificar el webhook",
          description: "No se pudo verificar la firma del webhook",
        },
        subscriptionRetrievalFailed: {
          title: "Error al obtener la suscripción",
          description: "No se pudo obtener la suscripción desde Stripe",
        },
        subscriptionCancellationFailed: {
          title: "Error al cancelar la suscripción",
          description: "No se pudo cancelar la suscripción en Stripe",
        },
        priceCreationFailed: {
          title: "Error al crear el precio",
          description: "No se pudo crear el precio en Stripe",
        },
        notConfigured: {
          title: "Stripe no está configurado",
          description:
            "Stripe no está configurado. Define STRIPE_SECRET_KEY en tu archivo .env",
        },
        stripeCliNotInstalled: "Stripe CLI no está instalado",
        listenerFailed: "No se pudo iniciar la escucha de webhooks de Stripe",
      },

      success: {
        title: "Operación completada",
        description: "La operación de Stripe CLI terminó correctamente",
      },

      installInstructions: {
        documentation:
          "Instala Stripe CLI siguiendo la documentación oficial en: https://docs.stripe.com/stripe-cli",
        quickInstallation: "Opciones de instalación rápida:",
        macOS: {
          title: "macOS (con Homebrew):",
          command: "brew install stripe/stripe-cli/stripe",
        },
        linux: {
          title: "Linux (con gestor de paquetes):",
          debian: {
            title: "Debian/Ubuntu",
          },
          fedora: {
            title: "CentOS/RHEL/Fedora",
          },
        },
        windows: {
          title: "Windows:",
          scoop: {
            title: "Con Scoop",
          },
          github: {
            title:
              "O descárgalo directamente desde los lanzamientos de GitHub:",
            url: "https://github.com/stripe/stripe-cli/releases",
          },
        },
        authentication: {
          title: "Después de instalar, autentícate con:",
          command: "stripe login",
        },
      },
    },
    nowpayments: {
      name: "NOWPayments",
      description:
        "Proveedor de pagos con criptomonedas con soporte para suscripciones",

      cli: {
        post: {
          title: "NOWPayments CLI",
          description: "Gestiona el túnel de webhooks de NOWPayments con ngrok",
          category: "Pago",
          tags: {
            nowpayments: "NOWPayments",
            cli: "CLI",
            webhook: "Webhook",
          },
          operations: {
            check: "Comprobar",
            install: "Instalar",
            tunnel: "Túnel",
            status: "Estado",
          },
          form: {
            title: "Operaciones de NOWPayments CLI",
            description:
              "Configura y gestiona el túnel ngrok para los webhooks de NOWPayments",
            fields: {
              operation: {
                label: "Operación",
                description: "Selecciona la operación a ejecutar",
                placeholder: "Elige una operación",
              },
              port: {
                label: "Puerto",
                description: "Puerto local del túnel (por defecto: 3000)",
                placeholder: "3000",
              },
            },
          },
          errors: {
            validationFailed: {
              title: "Error de validación",
              description: "Operación o parámetros no válidos",
            },
            networkError: {
              title: "Error de red",
              description: "La conexión de red falló",
            },
            unauthorized: {
              title: "Se requiere autenticación",
              description: "Inicia sesión para continuar",
            },
            forbidden: {
              title: "Acceso denegado",
              description: "Acceso denegado",
            },
            notFound: {
              title: "No encontrado",
              description: "No se encontró el recurso",
            },
            serverError: {
              title: "Error del servidor",
              description: "No se pudo ejecutar la operación",
            },
            unknownError: {
              title: "Error desconocido",
              description: "Ocurrió un error desconocido",
            },
            unsavedChanges: {
              title: "Cambios sin guardar",
              description: "Hay cambios sin guardar",
            },
            conflict: {
              title: "Conflicto",
              description: "Conflicto de recursos",
            },
          },
          response: {
            title: "Respuesta",
            description: "Resultado de la operación",
            fields: {
              success: "Operación completada",
              installed: "Instalado",
              version: "Versión",
              status: "Estado",
              output: "Salida",
              instructions: "Instrucciones",
              tunnelUrl: "URL del túnel",
              webhookUrl: "URL del webhook",
            },
          },
          success: {
            title: "Operación completada",
            description: "La operación se completó correctamente",
          },
        },
      },

      errors: {
        userNotFound: {
          title: "Usuario no encontrado",
          description: "No se encontró el usuario especificado",
        },
        customerCreationFailed: {
          title: "Error al crear el cliente",
          description: "No se pudo crear el cliente de NOWPayments: {error}",
        },
        productNotFound: {
          title: "Producto no encontrado",
          description: "No se encontró el producto especificado: {productId}",
        },
        userEmailRequired: {
          title: "Correo del usuario requerido",
          description:
            "Se necesita el correo del usuario para las suscripciones: {userId}",
        },
        checkoutCreationFailed: {
          title: "Error al crear el pago",
          description:
            "No se pudo crear la sesión de pago de NOWPayments: {error}",
        },
        invoiceCreationFailed: {
          title: "Error al crear la factura",
          description: "No se pudo crear la factura de NOWPayments: {error}",
        },
        invalidApiKey: {
          title: "Clave API no válida",
          description:
            "Clave API de NOWPayments no válida. Revisa tu configuración y asegúrate de tener una clave API válida en https://nowpayments.io/app/dashboard",
        },
        planCreationFailed: {
          title: "Error al crear el plan",
          description:
            "No se pudo crear el plan de suscripción de NOWPayments: {error}",
        },
        subscriptionCreationFailed: {
          title: "Error al crear la suscripción",
          description:
            "No se pudo crear la suscripción de NOWPayments: {error}",
        },
        subscriptionRetrievalFailed: {
          title: "Error al obtener la suscripción",
          description:
            "No se pudo obtener la suscripción de NOWPayments: {error}",
        },
        subscriptionCancellationFailed: {
          title: "Error al cancelar la suscripción",
          description:
            "No se pudo cancelar la suscripción de NOWPayments: {error}",
        },
        subscriptionListFailed: {
          title: "Error al listar suscripciones",
          description:
            "No se pudieron listar las suscripciones de NOWPayments: {error}",
        },
        notConfigured: {
          title: "NOWPayments no está configurado",
          description:
            "NOWPayments no está configurado. Define NOWPAYMENTS_API_KEY y NOWPAYMENTS_IPN_SECRET en tu archivo .env",
        },
        webhookVerificationFailed: {
          title: "Error al verificar el webhook",
          description:
            "No se pudo verificar la firma del webhook de NOWPayments: {error}",
        },
        paymentStatusFailed: {
          title: "Error al obtener el estado del pago",
          description:
            "No se pudo obtener el estado del pago desde NOWPayments: {error}",
        },
      },

      success: {
        invoiceCreated: {
          title: "Factura creada",
          description: "Factura de NOWPayments creada correctamente",
        },
        webhookVerified: {
          title: "Webhook verificado",
          description: "Webhook de NOWPayments verificado correctamente",
        },
        paymentStatusRetrieved: {
          title: "Estado del pago obtenido",
          description: "Estado del pago de NOWPayments obtenido correctamente",
        },
      },
    },
  },

  // Main payment domain
  category: "Facturación",

  // Main form configuration
  form: {
    title: "Configuración de pagos",
    description: "Configura los parámetros de pago",
  },

  // Tags
  tags: {
    payment: "pago",
    stripe: "stripe",
    checkout: "checkout",
    list: "lista",
    transactions: "transacciones",
    info: "info",
  },

  // Create payment endpoint
  create: {
    title: "Crear sesión de pago",
    titleShort: "Crear sesión",
    description: "Crea una nueva sesión de pago con Stripe",
    form: {
      title: "Configuración de pagos",
      description: "Configura los parámetros de la sesión de pago",
    },
    paymentMethodTypes: {
      label: "Métodos de pago",
      description: "Selecciona los métodos de pago aceptados",
    },
    successUrl: {
      label: "URL de éxito",
      description: "URL a la que redirigir tras un pago completado",
      placeholder: "https://example.com/success",
    },
    cancelUrl: {
      label: "URL de cancelación",
      description: "URL a la que redirigir si se cancela el pago",
      placeholder: "https://example.com/cancel",
    },
    customerEmail: {
      label: "Correo del cliente",
      description: "Correo electrónico del cliente para el pago",
      placeholder: "customer@example.com",
    },
    response: {
      success: "Sesión de pago creada correctamente",
      sessionId: "ID de la sesión de Stripe",
      sessionUrl: "URL de la sesión de Stripe",
      checkoutUrl: "URL de la página de pago",
      message: "Mensaje de estado",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de pago no válidos",
      },
      internal: {
        title: "Error interno",
        description: "Ocurrió un error interno",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Permiso denegado",
      },
      notFound: {
        detail: "No se encontró ninguna cuenta para el usuario {{userId}}",
        title: "No encontrado",
        description: "Sesión de pago no encontrada",
      },
      server: {
        detail: "No se pudo crear la sesión de pago: {{error}}",
        stripeNotConfigured:
          "Stripe todavía no está configurado. Añade STRIPE_SECRET_KEY a tu entorno.",
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      network: {
        title: "Error de red",
        description: "Error de conexión de red",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto de pago detectado",
      },
    },
    success: {
      title: "Operación completada",
      description: "Sesión de pago creada correctamente",
      message: "Sesión de pago creada correctamente",
    },
  },

  // Get payment endpoint
  get: {
    title: "Tus pagos",
    titleShort: "Pagos",
    description: "Hasta diez operaciones de pago recientes de tu cuenta.",
    summary: {
      empty: "Aún no hay pagos",
      emptyDescription: "Tus pagos aparecerán aquí.",
      loading: "Cargando tus pagos…",
      error: "No se han podido cargar tus pagos",
      retry: "Volver a intentar",
      amountUnavailable: "Importe no disponible",
    },
    form: {
      title: "Consulta de pagos",
      description: "Consulta la información de pagos",
    },
    response: {
      success: "Datos de pago obtenidos correctamente",
      sessionUrl: "URL de la sesión de pago",
      sessionId: "ID de la sesión de pago",
      message: "Mensaje de estado",
      transactions: "Operaciones de pago",
      paymentMethods: "Métodos de pago",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de consulta no válidos",
      },
      internal: {
        title: "Error interno",
        description: "Ocurrió un error interno",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Permiso denegado",
      },
      notFound: {
        title: "No encontrado",
        description: "Información de pago no encontrada",
      },
      server: {
        detail: "No se pudo cargar tu información de pago: {{error}}",
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      network: {
        title: "Error de red",
        description: "Error de conexión de red",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto de pago detectado",
      },
    },
    success: {
      title: "Operación completada",
      description: "Información de pago obtenida correctamente",
    },
  },

  // Top-level error handling
  errors: {
    validation: {
      title: "Error de validación",
      description: "Parámetros de pago no válidos",
    },
    notFound: {
      title: "No encontrado",
      description: "Pago no encontrado",
    },
    unauthorized: {
      signInRequired: "Inicia sesión para gestionar tus pagos",
      title: "Se requiere autenticación",
      description: "Inicia sesión para continuar",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "Permiso denegado",
    },
    server: {
      detail: "No se pudo procesar el webhook de pago: {{error}}",
      title: "Error del servidor",
      description: "Ocurrió un error interno del servidor",
    },
    network: {
      title: "Error de red",
      description: "Error de conexión de red",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error inesperado",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Hay cambios sin guardar",
    },
    conflict: {
      title: "Conflicto",
      description: "Conflicto de pago detectado",
    },
    notImplemented: {
      title: "No implementado",
      description:
        "Esta función del proveedor de pagos todavía no está implementada",
    },
    customerCreationFailed: "No se pudo crear el cliente de Stripe",
    customerNotFound: "Cliente de Stripe no encontrado",
    localMode: "El pago está desactivado en el modo de desarrollo local.",
    webhookVerificationFailed:
      "Error al verificar la firma del webhook: {{error}}",
  },

  // Top-level success
  success: {
    title: "Operación completada",
    description: "La operación se completó correctamente",
    sessionCreated: "Sesión de pago creada correctamente",
    infoRetrieved: "Información de pago obtenida correctamente",
  },

  // Field labels and descriptions
  amount: {
    label: "Importe",
    description: "Importe del pago en la moneda especificada",
    placeholder: "Introduce el importe",
  },
  currency: {
    label: "Moneda",
    description: "Moneda del pago",
    placeholder: "Selecciona la moneda",
    usd: "Dólar estadounidense (USD)",
    eur: "Euro (EUR)",
    pln: "Esloti polaco (PLN)",
  },
  mode: {
    label: "Modo de pago",
    description: "Tipo de sesión de pago",
    placeholder: "Selecciona el modo de pago",
  },
  successUrl: {
    label: "URL de éxito",
    description: "URL a la que redirigir tras un pago completado",
    placeholder: "https://example.com/success",
  },
  cancelUrl: {
    label: "URL de cancelación",
    description: "URL a la que redirigir si se cancela el pago",
    placeholder: "https://example.com/cancel",
  },
  metadata: {
    label: "Metadatos",
    description: "Metadatos adicionales para la sesión de pago",
    placeholder: "Introduce metadatos en JSON",
  },
  paymentId: {
    label: "ID de pago",
    description: "ID del pago específico a consultar",
    placeholder: "Introduce el ID de pago",
  },
  sessionId: {
    label: "ID de sesión",
    description: "ID de sesión de Stripe a consultar",
    placeholder: "Introduce el ID de sesión",
  },
  limit: {
    label: "Límite",
    description: "Número máximo de resultados a devolver",
    placeholder: "20",
  },
  offset: {
    label: "Desplazamiento",
    description: "Número de resultados a omitir",
    placeholder: "0",
  },
  priceId: {
    label: "ID de precio",
    description: "Identificador de precio de Stripe para el producto",
    placeholder: "price_1234567890",
  },
  provider: {
    label: "Proveedor de pagos",
    description: "Elige tu método de pago",
    placeholder: "Selecciona el proveedor de pagos",
  },

  // Enum translations
  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
    },
    paymentStatus: {
      pending: "Pendiente",
      processing: "En proceso",
      succeeded: "Completado",
      failed: "Fallido",
      canceled: "Cancelado",
      refunded: "Reembolsado",
      expired: "Caducado",
    },
    paymentMethodType: {
      card: "Tarjeta de crédito/débito",
      bankTransfer: "Transferencia bancaria",
      paypal: "PayPal",
      applePay: "Apple Pay",
      googlePay: "Google Pay",
      sepaDebit: "Domiciliación SEPA",
    },
    paymentIntentStatus: {
      requiresPaymentMethod: "Requiere método de pago",
      requiresConfirmation: "Requiere confirmación",
      requiresAction: "Requiere acción",
      processing: "En proceso",
      requiresCapture: "Requiere captura",
      canceled: "Cancelado",
      succeeded: "Completado",
    },
    checkoutMode: {
      payment: "Pago",
      subscription: "Suscripción",
      setup: "Configuración inicial",
    },
    refundStatus: {
      pending: "Pendiente",
      succeeded: "Completado",
      failed: "Fallido",
      canceled: "Cancelado",
    },
    disputeStatus: {
      warningNeedsResponse: "Aviso: requiere respuesta",
      warningUnderReview: "Aviso: en revisión",
      warningClosed: "Aviso: cerrado",
      needsResponse: "Requiere respuesta",
      underReview: "En revisión",
      chargeRefunded: "Cargo reembolsado",
      won: "Ganada",
      lost: "Perdida",
    },
    invoiceStatus: {
      draft: "Borrador",
      open: "Abierta",
      paid: "Pagada",
      void: "Anulada",
      uncollectible: "Incobrable",
    },
    taxStatus: {
      complete: "Completado",
      failed: "Fallido",
      requiresLocation: "Requiere ubicación",
    },
    paymentInterval: {
      month: "Mensual",
      year: "Anual",
      one_time: "Pago único",
    },
    manualPaymentMethod: {
      cash: "Efectivo",
      bankTransfer: "Transferencia bancaria",
      other: "Otro",
    },
    billStatus: {
      AWAITING_BANK: "Pagado, pendiente del banco",
      DRAFT: "Borrador",
      RECEIVED: "Recibida",
      APPROVED: "Aprobada",
      PAID: "Pagada",
      DISPUTED: "Disputada",
      VOIDED: "Anulada",
    },
    estimateStatus: {
      DRAFT: "Borrador",
      SENT: "Enviado",
      ACCEPTED: "Aceptado",
      DECLINED: "Rechazado",
      EXPIRED: "Caducado",
      CONVERTED: "Convertido",
    },
  },
};
