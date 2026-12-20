import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
      detail: "No se encontró ninguna cuenta para el usuario {{userId}}",
      title: "Usuario no encontrado",
      description: "No se encontró el usuario especificado",
    },
    customerCreationFailed: {
      detail:
        "No se pudo configurar tu registro de cliente de NOWPayments: {{error}} (usuario {{userId}})",
      title: "Error al crear el cliente",
      description: "No se pudo crear el cliente de NOWPayments: {{error}}",
    },
    productNotFound: {
      detail: "No existe ningún producto con este ID: {{productId}}",
      title: "Producto no encontrado",
      description: "No se encontró el producto especificado: {{productId}}",
    },
    userEmailRequired: {
      title: "Correo del usuario requerido",
      description:
        "Se necesita el correo del usuario para las suscripciones: {{userId}}",
    },
    checkoutCreationFailed: {
      detail: "No se pudo iniciar el pago con criptomonedas: {{error}}",
      title: "Error al crear el pago",
      description:
        "No se pudo crear la sesión de pago de NOWPayments: {{error}}",
    },
    invoiceCreationFailed: {
      detail: "No se pudo crear la factura de NOWPayments: {{error}}",
      title: "Error al crear la factura",
      description: "No se pudo crear la factura de NOWPayments: {{error}}",
    },
    invalidApiKey: {
      detail:
        "Clave API de NOWPayments no válida. Revisa NOWPAYMENTS_API_KEY en tu entorno y confírmala en https://nowpayments.io/app/dashboard",
      title: "Clave API no válida",
      description:
        "Clave API de NOWPayments no válida. Revisa tu configuración y asegúrate de tener una clave API válida en https://nowpayments.io/app/dashboard",
    },
    planCreationFailed: {
      title: "Error al crear el plan",
      description:
        "No se pudo crear el plan de suscripción de NOWPayments: {{error}}",
    },
    subscriptionCreationFailed: {
      title: "Error al crear la suscripción",
      description: "No se pudo crear la suscripción de NOWPayments: {{error}}",
    },
    subscriptionRetrievalFailed: {
      detail: "No se pudo cargar la suscripción de NOWPayments: {{error}}",
      title: "Error al obtener la suscripción",
      description:
        "No se pudo obtener la suscripción de NOWPayments: {{error}}",
    },
    subscriptionCancellationFailed: {
      detail: "No se pudo cancelar la suscripción de NOWPayments: {{error}}",
      title: "Error al cancelar la suscripción",
      description:
        "No se pudo cancelar la suscripción de NOWPayments: {{error}}",
    },
    subscriptionListFailed: {
      detail:
        "No se pudieron listar las suscripciones de NOWPayments: {{error}}",
      title: "Error al listar suscripciones",
      description:
        "No se pudieron listar las suscripciones de NOWPayments: {{error}}",
    },
    notConfigured: {
      title: "NOWPayments no está configurado",
      description:
        "NOWPayments no está configurado. Define NOWPAYMENTS_API_KEY y NOWPAYMENTS_IPN_SECRET en el archivo .env",
    },
    webhookVerificationFailed: {
      detail: "No se pudo verificar el webhook de NOWPayments: {{error}}",
      invalidSignature: "La firma del webhook no coincide",
      title: "Error al verificar el webhook",
      description:
        "No se pudo verificar la firma del webhook de NOWPayments: {{error}}",
    },
    paymentStatusFailed: {
      detail: "No se pudo leer el estado del pago de NOWPayments: {{error}}",
      title: "Error al obtener el estado del pago",
      description:
        "No se pudo obtener el estado del pago desde NOWPayments: {{error}}",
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
};
