import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Boletín",
  enum: {
    preferences: {
      marketing: "Marketing",
      productNews: "Noticias del producto",
      companyUpdates: "Actualizaciones de la empresa",
      industryInsights: "Insights Industry",
      events: "Eventos",
    },
    creditBonus: {
      active: "Bono activo",
      pendingConfirmation: "Confirma tu correo para desbloquear el bono",
      claimedElsewhere: "Ya reclamado por otra cuenta",
      accountRequired: "Cuenta gratuita requerida",
    },
  },
  tags: {
    newsletter: "Boletín",
    subscription: "Suscripción",
  },
  email: {
    label: "Dirección de correo electrónico",
    description:
      "Su dirección de correo electrónico para la suscripción a newsletter",
    placeholder: "user@example.com",
    helpText:
      "Usaremos esto para enviarle actualizaciones de boletín informativo",
  },
  name: {
    label: "Nombre",
    description: "Su nombre (opcional)",
    placeholder: "John Doe",
    helpText: "Ayúdanos a personalizar su experiencia de boletín informativo",
  },
  preferences: {
    label: "Preferencias del boletín",
    description: "Seleccione los tipos de boletines que desea recibir",
    placeholder: "Seleccione sus preferencias",
    helpText: "Usted puede cambiar estas preferencias en cualquier momento",
  },
  leadId: {
    label: "ID del contacto",
    description: "Identificador de contacto opcional",
    placeholder: "123e4567-e89b-12d3-a456-426614174000",
    helpText: "Uso interno únicamente",
  },
  response: {
    success: "Suscrito exitosamente al boletín informativo",
    message: "Mensaje de éxito",
    leadId: "Identificador del contacto",
    subscriptionId: "Suscripción ID",
    userId: "Usuario ID",
    creditBonus: "Bono de crédito libre",
    bonusCredits: "Créditos de bonificación por mes",
    alreadySubscribed:
      "Esta dirección de correo electrónico ya está suscrita a nuestro boletín informativo",
  },
  errors: {
    email_generation_failed: "Failed para generar correo electrónico",
    badRequest: {
      title: "Bad Request",
      description: "Parámetros de solicitud inválidos proporcionados",
    },
    internal: {
      title: "Error interno",
      description: "Se produjo un error al procesar su suscripción",
      detail: "Suscripción falló: {{error}}",
    },
  },
  post: {
    title: "Suscripción",
    titleShort: "Suscribirme",
    description:
      "Suscríbete a las actualizaciones y notificaciones del boletín informativo",
    form: {
      title: "Suscripción",
      description: "Configure sus preferencias de suscripción de newsletter",
    },
    response: {
      title: "Respuesta de suscripción",
      description: "Datos de confirmación de suscripción al boletín",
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
      internal: {
        title: "Error interno",
        description: "Se produjo un error al procesar su suscripción",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes acceso",
      },
      conflict: {
        title: "Ya tienes una suscripción",
        description:
          "Esta dirección de correo electrónico ya está suscrita a nuestro boletín informativo",
      },
      badRequest: {
        title: "Bad Request",
        description: "Parámetros de solicitud inválidos proporcionados",
      },
    },
    success: {
      title: "Suscrita exitosamente",
      description:
        "Usted ha sido suscrito con éxito a nuestro boletín de noticias",
    },
  },
  repository: {
    starting: "Inicio de la suscripción a newsletter",
    linking_to_lead: "Vinculación de la suscripción de newsletter a contacto",
    lead_found: "Se encontró el prospecto para la suscripción al boletín",
    lead_updated: "Lead actualizado con datos de suscripción de newsletter",
    lead_update_failed: "Failed to update lead with newsletter data",
    lead_not_found: "No se encontró el prospecto o no se puede actualizar",
    lead_linking_error:
      "Error durante el enlace de contacto desde el boletín informativo",
    missing_lead_id: "Intensión de suscripción al boletín sin leadId",
    already_subscribed: "Usuario ya suscrito al boletín informativo",
    reactivating: "Reactivación de la suscripción de newsletter",
    creating_new: "Creación de nueva suscripción a newsletters",
    created_successfully: "Sucesivamente creado boletín de noticias",
    subscription_failed: "La suscripción al boletín falló",
  },
  sms: {
    no_phone_number:
      "No hay número de teléfono disponible para newsletter welcome SMS",
    sending_welcome: "Enviar la bienvenida SMS a suscriptor de newsletter",
    welcome_error: "Boletines de envío de errores bienvenida SMS",
    no_admin_phone:
      "No hay número de teléfono administrador configurado, saltando la notificación SMS",
    sending_admin_notification:
      "Enviar notificación de administración SMS para suscripción a newsletter",
    admin_notification_error: "Aviso de envío de error SMS",
    welcome: {
      message:
        "¡Hola {{name}}! Bienvenido a nuestro boletín. ¡Manténganse atentos para las actualizaciones!",
    },
    admin_notification: {
      message:
        "Nueva suscripción a la newsletter: {{displayName}} ({{email}}) se ha suscrito",
    },
  },
  route: {
    sms_failed_continuing: "Las notificaciones SMS fallaron pero continuaron",
  },
  emailTemplates: {
    welcome: {
      name: "Boletín informativo",
      description:
        "Correo electrónico de bienvenida enviado a nuevos suscriptores de newsletter",
      category: "newsletter",
      preview: {
        email: {
          label: "Dirección de correo electrónico",
          description: "Dirección de correo electrónico del suscriptor",
        },
        name: {
          label: "Nombre del suscriptor",
          description: "Nombre del suscriptor (opcional)",
        },
        leadId: {
          label: "ID del contacto",
          description: "Identificador de seguimiento de contacto para análisis",
        },
        userId: {
          label: "Usuario ID",
          description: "Identificador de la cuenta de usuario (opcional)",
        },
      },
    },
  },
  emailTemplate: {
    welcome: {
      title: "IA sin censura, cero sermones. Ya estás dentro.",
      subject: "Ya estás dentro: nuevos modelos de IA sin censura primero",
      confirm_subject:
        "Confirma tu suscripción al boletín y asegura {{bonusCredits}} créditos extra al mes",
      preview: "Modelos nuevos, comparativas y novedades sobre funciones.",
      greeting_with_name: "Hola {{name}},",
      greeting: "Hola,",
      message:
        "¿Qué modelos de IA nuevos hay? ¿En qué se diferencian? ¿Cuáles responden también a preguntas polémicas? En el boletín de {{appName}} te contamos qué cambia en la plataforma y qué ventaja te da.",
      what_to_expect: "Esto es lo que recibirás:",
      benefit_1:
        "Nuevos modelos sin censura y de código abierto nada más salir",
      benefit_2:
        "Pruebas directas: dónde rechazan las IA mainstream y responden las nuestras",
      benefit_3: "Novedades sobre modelos y funciones",
      benefit_4: "Avisos sobre nuevas funciones del chat",
      frequency:
        "Recibes el boletín cuando hay novedades relevantes. Puedes darte de baja en cualquier momento con un clic.",
      unsubscribe_text: "¿No quieres recibir estos correos?",
      unsubscribe_link: "Darse de baja",
      confirm_title:
        "Tu ventaja: {{bonusCredits}} créditos gratis más cada mes",
      confirm_text:
        "Con una cuenta gratuita y una suscripción activa al boletín recibes {{bonusCredits}} créditos gratis extra cada mes, {{totalCredits}} en total. Confirma ahora tu suscripción al boletín.",
      confirm_button: "Confirmar boletín y asegurar créditos extra",
      confirm_ignore:
        "¿No te has suscrito a nuestro boletín? Entonces puedes ignorar este correo.",
    },
    admin_notification: {
      trends: "Comparar las altas y bajas recientes",
      confirmation: "Estado de confirmación",
      pending: "Pendiente de confirmación",
      title: "Nueva suscripción al boletín informativo",
      subject: "Nueva suscripción al boletín informativo",
      preview: "Un nuevo usuario se ha suscrito al boletín informativo",
      message: "Un nuevo usuario se ha suscrito al boletín informativo.",
      subscriber_details: "Detalles del suscriptor",
      email: "Correo electrónico",
      name: "Nombre",
      preferences: "Preferencias",
      view_in_admin: "Abrir el panel de administración",
    },
  },
};
