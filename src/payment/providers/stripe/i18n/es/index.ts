import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Stripe CLI",
  titleShort: "Stripe CLI",
  description: "Escucha los webhooks de Stripe en local",
  category: "Integración de pagos",
  tags: {
    stripe: "Stripe",
    cli: "Línea de comandos",
    webhook: "Webhook",
  },

  form: {
    title: "Stripe CLI",
    description: "Reenvía eventos de webhook de Stripe a tu servidor local",
    fields: {
      port: {
        label: "Puerto",
        description:
          "Puerto local al que reenviar webhooks (por defecto: 3000)",
        placeholder: "3000",
      },
    },
  },

  status: {
    authenticated: "Autenticado y listo",
    not_authenticated: "No autenticado: ejecuta 'stripe login'",
    not_installed: "Stripe CLI no está instalado. {{instructions}}",
  },

  errors: {
    validation: {
      title: "Configuración no válida",
      description:
        "Revisa tu configuración de Stripe CLI y vuelve a intentarlo",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con Stripe",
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
      title: "No encontrado",
      description: "Stripe CLI no está instalado",
    },
    serverError: {
      detail: "Falló la escucha de Stripe CLI: {{error}}",
      title: "Error del servidor",
      description: "Ocurrió un error al ejecutar la escucha de Stripe",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error inesperado",
    },
    customerRetrievalFailed: {
      detail:
        "No se pudo cargar tu registro de cliente de Stripe: {{error}} (usuario {{userId}})",
      title: "Error al obtener el cliente",
      description: "No se pudo obtener la información del cliente de Stripe",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios de configuración sin guardar",
    },
    conflict: {
      title: "Conflicto de operación",
      description: "Ya hay otra operación de Stripe en curso",
    },
    execution_failed: "Falló la operación de Stripe CLI",
    userNotFound: {
      detail: "No se encontró ninguna cuenta para el usuario {{userId}}",
      title: "Usuario no encontrado",
      description: "No se encontró el usuario especificado",
    },
    customerCreationFailed: {
      detail:
        "No se pudo crear tu registro de cliente de Stripe: {{error}} (usuario {{userId}})",
      title: "Error al crear el cliente",
      description: "No se pudo crear el cliente de Stripe",
    },
    checkoutUnavailable: {
      detail:
        "El pago con tarjeta no funciona ahora mismo por un problema nuestro. Ya lo sabemos y lo estamos resolviendo. Inténtalo más tarde.",
    },
    checkoutCreationFailed: {
      detail: "No se pudo iniciar el pago: {{error}}",
      title: "Error al crear el pago",
      description: "No se pudo crear la sesión de pago de Stripe",
    },
    webhookVerificationFailed: {
      detail: "No se pudo verificar el webhook de Stripe: {{error}}",
      title: "Error al verificar el webhook",
      description: "No se pudo verificar la firma del webhook",
    },
    subscriptionRetrievalFailed: {
      detail: "No se pudo cargar la suscripción de Stripe: {{error}}",
      title: "Error al obtener la suscripción",
      description: "No se pudo obtener la suscripción desde Stripe",
    },
    subscriptionCancellationFailed: {
      detail: "No se pudo cancelar la suscripción: {{error}}",
      title: "Error al cancelar la suscripción",
      description: "No se pudo cancelar la suscripción en Stripe",
    },
    priceCreationFailed: {
      detail:
        "No se pudo crear el precio en Stripe: {{error}} (producto {{productId}})",
      title: "Error al crear el precio",
      description: "No se pudo crear el precio en Stripe",
    },
    notConfigured: {
      title: "Stripe no está configurado",
      description: "Define STRIPE_SECRET_KEY en el archivo .env",
    },
    stripeCliNotInstalled: "Stripe CLI no está instalado",
    listenerFailed: "No se pudo iniciar la escucha de webhooks de Stripe",
  },

  success: {
    title: "Escucha iniciada",
    description: "Stripe CLI está escuchando webhooks",
  },
};
