import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  bounceSync: {
    action:
      "Revisa los avisos de rechazo antes de reenviar. Si la red de envío está bloqueada, resuelve primero ese bloqueo.",
    openInbox: "Abrir la bandeja de la plataforma",
    alertSubject: "{{provider}} rechaza nuestros correos",
    alertBody:
      "{{provider}} ha rechazado correos a {{count}} destinatarios distintos de este grupo. Motivo SMTP: {{reason}}.",
    alertBlocklisted:
      "{{code}} (la IP o la red del remitente está en una lista de bloqueo)",
    alertPolicy: "{{code}} (política del proveedor del destinatario)",
    title: "Detección de correos de registro no entregados",
    description:
      "Busca en el buzón del sistema avisos de que un correo de confirmación de registro no se pudo entregar.",
    marked: "Registros actualizados",
    result: "Registros actualizados: {{count}}",
    productionOnly:
      "La sincronización de entregas de registro solo se ejecuta en producción.",
    mailboxUnavailable:
      "No se pudo revisar el buzón del sistema para correos de registro fallidos.",
  },
  events: {
    started: "Registro iniciado",
    emailSent: "Correo de confirmación enviado",
    sendFailed: "Falló el correo de confirmación",
    bounced: "Correo de confirmación rebotado",
    expired: "Confirmación caducada",
    confirmed: "Correo confirmado",
    reminderSent: "Recordatorio enviado",
  },
  reminder: {
    subject: "Confirma tu cuenta y asegura tus créditos gratis mensuales",
    hint: "Ya te registraste en {{appName}}. Solo falta confirmar tu correo electrónico. Tu cuenta gratuita incluye {{credits}} créditos gratis cada mes, sin tarjeta y sin suscripción.",
    button: "Activar cuenta gratuita",
    ignore:
      "¿No has pedido registrarte? Entonces puedes ignorar este correo. Sin tu confirmación no se activa ninguna cuenta.",
    validity:
      "El código y el enlace son válidos durante {{hours}} horas. Los datos de nuestro primer correo ya no sirven.",
  },
  confirmation: {
    linkSent:
      "Te enviamos un nuevo correo de confirmación. Abre el enlace del mensaje para iniciar sesión.",
    bouncedTitle: "No pudimos entregar el correo de confirmación",
    changeAddress: "Cambiar dirección de correo",
    description:
      "Completa tu registro con el código o el enlace que recibiste por correo.",
    title: "Revisa tu bandeja de entrada",
    sent: "Ingresa el código que enviamos a {{email}}. Vence en 30 minutos.",
    code: "Código de 6 dígitos",
    confirm: "Confirmar e iniciar sesión",
    change: "¿La dirección es incorrecta? Cámbiala",
    resend: "Reenviar código",
    countdown: "Reenviar en {{seconds}} s",
    microsoftDelay:
      "Outlook y Hotmail están entregando nuestros correos con retraso. Tu código puede tardar. Revisa la carpeta de spam o usa otra dirección. Un código nuevo anula el anterior.",
    save: "Enviar a esta dirección",
    cancel: "Cancelar",
    email: "Dirección de correo electrónico",
    hint: "Para terminar tu registro, confirma tu correo electrónico. Introduce el código de abajo en la página de registro o usa el botón.",
    codeLabel: "Tu código de confirmación:",
    validity: "El código y el enlace son válidos durante {{minutes}} minutos.",
    ignore: "¿No has pedido registrarte? Entonces puedes ignorar este correo.",
    greeting: "Hola {{name}}:",
    greetingPlain: "Hola:",
    bounce:
      "No pudimos entregar el correo de confirmación a {{email}}. Revisa la dirección o usa otra.",
    bouncePolicy:
      "Tu proveedor de correo ha rechazado nuestro mensaje. Prueba con otra dirección.",
    bounceMailboxMissing:
      "Tu proveedor indica que {{email}} no existe. Revisa la dirección o usa otra.",
    bounceMailboxFull:
      "El buzón de {{email}} está lleno. Usa otra dirección para recibir un código nuevo.",
    invalid:
      "El código o el enlace no es válido o ya venció. Solicita otro código.",
    heldTitle: "Tus datos están guardados",
    held: "Están llegando muchos registros a la vez y todavía no podemos enviarte el código. Podrás pedirlo aquí en unos {{minutes}} min, sin volver a escribir nada.",
    heldReady: "Ya podemos enviar tu código a {{email}}.",
    sendCode: "Enviar mi código",
    cooldown: "Demasiadas solicitudes. Espera antes de pedir otro código.",
    mailServiceFull:
      "Ahora mismo no podemos enviar más códigos a direcciones de {{domain}}. Regístrate con una dirección de Gmail u Outlook o inténtalo de nuevo en una hora.",
    domain: "Este dominio no puede recibir correo. Revisa la dirección.",
    sendFailed:
      "No pudimos enviar el correo a {{email}}. Revisa la dirección o vuelve a intentarlo.",
    doneDeferred:
      "Ya has iniciado sesión. Puedes verificar tu correo más adelante.",
    done: "Correo confirmado. Ya iniciaste sesión.",
    newsletter:
      "Al confirmar, también activas la suscripción al boletín que solicitaste.",
    link: "Confirmar mi correo",
    pendingId: "Referencia de inscripción",
    token: "Token del enlace de confirmación de correo",
    callback: "Ruta de retorno",
    suggestion: "¿Quisiste decir {{email}}?",
    expired: "El registro venció. Vuelve a empezar para recibir otro código.",
    retry: "Volver a registrarme",
    subject: "{{code}} es tu código de {{appName}}",
    wrongCode:
      "Código incorrecto. Usa el código del correo más reciente e inténtalo otra vez.",
    staleLink:
      "Este enlace es de un correo anterior. Abre el más reciente o escribe su código.",
    alreadyConfirmed:
      "Este correo ya está confirmado. Inicia sesión para continuar.",
    login: "Iniciar sesión",
  },
  category: "Usuarios",

  _components: {
    passwordStrength: {
      label: "Seguridad de la contraseña",
      weak: "Débil",
      fair: "Aceptable",
      good: "Buena",
      strong: "Fuerte",
      requirement: {
        minLength: {
          icon: "✗",
          text: "Al menos 8 caracteres",
        },
        uppercase: {
          icon: "✗",
          text: "Al menos una letra mayúscula",
        },
        lowercase: {
          icon: "✗",
          text: "Al menos una letra minúscula",
        },
        number: {
          icon: "✗",
          text: "Al menos un número",
        },
        special: {
          icon: "!",
          text: "Carácter especial (opcional, la hace más segura)",
        },
      },
    },
    post: {
      title: "_components",
      description: "Endpoint de _components",
      form: {
        title: "Configuración de _components",
        description: "Configurar los parámetros _components",
      },
      response: {
        title: "Respuesta",
        description: "Datos de respuesta _components",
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
      },
      success: {
        title: "Operación completada",
        description: "La operación se completó correctamente",
      },
    },
  },
  title: "Registro de Usuarios",
  titleShort: "Registrarse",
  description: "Endpoint de registro de usuarios",
  tag: "Autenticación",
  form: {
    title: "Crea tu cuenta",
    description: "Todos los modelos. Tus reglas. Gratis para empezar.",
    privacy:
      "Correo solo para iniciar sesión. Sin teléfono, sin tarjeta, sin rastreadores de terceros.",
  },
  actions: {
    submit: "Enviar código de confirmación",
    submitting: "Enviando código...",
  },
  fields: {
    privateName: {
      label: "Nombre privado",
      description: "Cómo te llama la IA. Nadie más lo ve.",
      placeholder: "p. ej. Alex",
      validation: {
        required: "El nombre privado es obligatorio",
        minLength: "El nombre debe tener al menos 2 caracteres",
        maxLength: "El nombre debe tener menos de 100 caracteres",
      },
    },
    publicName: {
      label: "Nombre público",
      description: "Se muestra en chats compartidos y foros.",
      placeholder: "p. ej. alex_crea",
      validation: {
        required: "El nombre público es obligatorio",
        minLength: "El nombre público debe tener al menos 2 caracteres",
        maxLength: "El nombre público debe tener menos de 100 caracteres",
      },
    },
    email: {
      label: "Correo electrónico",
      description: "Solo para iniciar sesión. Nunca se comparte.",
      placeholder: "tu@ejemplo.com",
      help: "Será tu correo para iniciar sesión y tu contacto principal",
      validation: {
        required: "El correo es obligatorio",
        invalid: "Introduce un correo válido",
      },
    },
    password: {
      label: "Contraseña",
      description:
        "8+ caracteres con mayúscula, minúscula y un número. Guárdala bien: llega el cifrado de extremo a extremo, y entonces un restablecimiento borrará tu historial.",
      placeholder: "Crea una contraseña",
      validation: {
        required: "Se requiere contraseña",
        minLength: "La contraseña debe tener al menos 8 caracteres",
        complexity:
          "La contraseña debe incluir mayúsculas, minúsculas y un número",
      },
    },
    confirmPassword: {
      label: "Confirma la contraseña",
      validation: {
        required: "Confirma tu contraseña",
        minLength: "La contraseña debe tener al menos 8 caracteres",
        mismatch: "Las contraseñas no coinciden",
      },
    },
    subscribeToNewsletter: {
      label: "Suscríbete al boletín y comprueba si puedes recibir el bono",
      description:
        "Si cumples los requisitos, la suscripción al boletín puede darte {{credits}} créditos extra al mes. Confirma tu correo para completar la suscripción.",
      checkboxLabel:
        "Suscríbete al boletín y comprueba si puedes recibir el bono",
      hint: "Nuevos modelos y novedades del producto cada pocas semanas. Cancela cuando quieras.",
      tooltip:
        "Si cumples los requisitos, la suscripción al boletín puede darte {{credits}} créditos extra al mes. Confirma tu correo para completar la suscripción.",
    },
    acceptTerms: {
      label:
        "Acepto las condiciones de uso y confirmo que tengo al menos 13 años.",
      description:
        "Acepto las condiciones de uso y confirmo que tengo al menos 13 años.",
      termsLink: "condiciones de uso",
      conditionsLink: "política de privacidad",
      descriptionPrefix: "Lee las",
      descriptionAnd: "y la",
      descriptionSuffix: ".",
      validation: {
        required:
          "Para continuar, acepta las condiciones de uso y confirma que tienes al menos 13 años.",
      },
    },
    referralCode: {
      label: "Código de referido (opcional)",
      description:
        "¿Un amigo te dio un código? Recibirá una recompensa cuando te suscribas.",
      placeholder: "Ingresa el código",
      labelPrefilled: "Código de referido",
      subscriptionBonus:
        "+{{credits}} créditos extra con tu primera suscripción.",
      descriptionPrefilled:
        "Tu amigo recibe una recompensa cuando creas tu cuenta.",
      validation: {
        invalid:
          "El código de referido no existe o ya no está activo. Corrígelo o deja el campo vacío.",
      },
    },
    supportedSkillId: {
      label: "Apoya a un creador",
      description:
        "Al registrarte, la persona que creó esta habilidad recibe un {{skillBonus}} extra de tus suscripciones.",
      selectorTitle: "Apoya a un creador",
      selectorDescription:
        "Agregaste a tus favoritos habilidades de creadores independientes. Elige a quién apoyar: recibirá un {{skillBonus}} extra de tus suscripciones. Puedes cambiar tu elección cuando quieras.",
      selectorNone: "Nadie (omitir)",
    },
    localFavorites: {
      label: "Favoritos locales",
    },
  },

  footer: {
    alreadyHaveAccount: "¿Ya tienes una cuenta? Inicia sesión",
  },
  errors: {
    title: "Error de registro",
    validation: {
      title: "Error de validación",
      description: "Revisa tus datos y vuelve a intentarlo",
    },
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Inicia sesión para continuar",
    },
    server: {
      title: "Error del servidor",
      description: "Ocurrió un error interno del servidor",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error inesperado",
    },
    conflict: {
      title: "La cuenta ya existe",
      description: "Ya existe una cuenta con este correo",
      detail: "Ya existe una cuenta con este correo. Inicia sesión.",
    },
    disposableEmail: {
      title: "Necesitas una dirección de correo permanente",
      detail:
        "No puedes registrarte con un correo temporal. Usa una dirección permanente.",
    },
    userNotFound: "No se ha encontrado ninguna cuenta para {{email}}",
    forbidden: {
      title: "Acceso denegado",
      description: "Acceso denegado",
    },
    network: {
      title: "Error de red",
      description: "Ocurrió un error de red",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el recurso",
    },
    unsaved: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
    autoLoginFailed:
      "Tu cuenta está lista, pero el inicio de sesión automático falló. Inicia sesión con tu nueva contraseña.",
    internal: {
      title: "Falló el registro de {{email}}: {{error}}",
      description: "Se produjo un error interno",
    },
  },
  emailCheck: {
    title: "Comprobación de correo",
    description: "Comprueba si el correo está disponible para registrarse",
    tag: "Correo electrónico",
    fields: {
      email: {
        label: "Dirección de correo electrónico",
        description: "Correo electrónico para comprobar",
        placeholder: "Introduce tu correo",
        validation: {
          invalid: "Formato de correo electrónico inválido",
        },
      },
    },
    response: {
      title: "Resultado de la comprobación del correo",
      description:
        "Resultado de comprobación de disponibilidad de correo electrónico",
      available: "Correo electrónico disponible",
      message: "Mensaje",
    },
    errors: {
      validation: {
        title: "Correo electrónico inválido",
        description: "Introduce un correo válido",
      },
      internal: {
        title: "No se pudo comprobar {{email}}: {{error}}",
        description: "Error al comprobar la disponibilidad del correo",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      conflict: {
        title: "Dirección de correo en uso",
        description: "Este correo electrónico ya está registrado",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para comprobar este correo",
      },
      network: {
        title: "Error de red",
        description: "Error de red al comprobar el correo electrónico",
      },
      notFound: {
        title: "Servicio no encontrado",
        description: "El servicio de comprobación de correo no está disponible",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description:
          "Autenticación requerida para comprobar el correo electrónico",
      },
      unsaved: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Comprobación del correo completada",
      description: "Disponibilidad de correo electrónico comprobada con éxito",
    },
  },
  post: {
    title: "Registro",
    description: "Endpoint de registro",
    form: {
      title: "Configuración de registro",
      description: "Configurar parámetros de registro",
    },
    response: {
      title: "Respuesta",
      description: "Datos de respuesta de registro",
      success: "Registro completado",
      message: "Mensaje de estado",
      userId: "ID de usuario",
      nextSteps: "Siguientes pasos",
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
      unsaved: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Operación completada",
      description: "La operación se completó correctamente",
      processing: "Registro procesado correctamente",
    },
  },
  response: {
    title: "Respuesta",
    description: "Datos de respuesta de registro",
    success: "Registro completado",
    message: "Mensaje de estado",
    user: {
      id: "ID de usuario",
      email: "Dirección de correo electrónico",
      firstName: "Nombre",
      lastName: "Apellido",
      privateName: "Nombre privado",
      publicName: "Nombre público",
      imageUrl: "URL de la imagen de perfil",
      verificationRequired: "Verificación requerida",
    },
    verificationInfo: {
      title: "Verificación de correo electrónico",
      description:
        "Detalles sobre el proceso de verificación de correo electrónico",
      emailSent: "Correo enviado",
      expiresAt: "La verificación vence el",
      checkSpamFolder: "Revisa también la carpeta de spam",
    },
    nextSteps: "Siguientes pasos",
  },
  success: {
    title: "Revisa tu bandeja de entrada",
    description: "Ingresa el código que recibiste por correo.",
  },
  email: {
    subject:
      "Tu cuenta gratuita de {{appName}} está activa. Pregunta a la IA que no se echa atrás.",
    previewText:
      "Hola {{privateName}}, tu cuenta está lista. Modelos sin censura, código abierto y además Claude, GPT, Gemini y DeepSeek ({{modelCount}} en total). Gratis, sin tarjeta.",
    headline: "Tu cuenta gratuita está activa. Sin sermones.",
    greeting: "Hola {{privateName}},",
    intro:
      "Preguntas incómodas, opiniones polémicas, temas tabú que nadie dice en voz alta: en {{appName}} decides tú de qué hablas. Elige entre modelos sin censura, código abierto, además de Claude, GPT, Gemini y DeepSeek en una sola cuenta.",
    models: {
      title: "{{modelCount}} modelos de IA en tres categorías",
      selection: "Una selección de los modelos disponibles:",
      uncensoredDesc:
        "Modelos que responden a las preguntas delicadas en lugar de esquivarlas.",
      openDesc: "Modelos con pesos de acceso público.",
      mainstreamDesc: "Modelos de proveedores conocidos.",
      mainstream: "Convencional",
      open: "Código abierto",
      uncensored: "Sin censura",
    },
    free: {
      title: "Esto te da tu cuenta gratuita:",
      credits:
        "Hasta {{freeCreditsSignedIn}} créditos gratuitos al mes con una cuenta verificada, o hasta {{freeCreditsMax}} con el bono del boletín.",
      allModels: "Acceso a los {{modelCount}} modelos de IA",
      uncensored:
        "Modelos de IA sin censura para debates críticos, preguntas polémicas y temas tabú",
      chatModes:
        "Cuatro modos de chat: Privado, Incógnito, Compartido y Público",
      noCard: "Sin tarjeta de crédito para el uso gratuito",
    },
    newsletter: {
      joinedWithBonus:
        "Ya recibes el boletín: {{newsletterBonus}} créditos extra al mes mientras mantengas la suscripción.",
      joined: "Ya recibes el boletín que marcaste al registrarte.",
      leave: "Darse de baja",
    },
    verify: {
      note: "Abre el enlace que te enviamos y consulta tus créditos disponibles.",
      cta: "Confirmar mi correo",
    },
    ctaButton: "Empieza a chatear",
    upgrade: {
      title: "Más créditos para usar la IA",
      desc: "Las suscripciones empiezan en {{subscriptionPrice}} al mes por {{subscriptionCredits}} créditos. Como suscriptor puedes añadir paquetes de créditos que nunca caducan.",
      cta: "Ver suscripciones",
    },
    signoff: "Que disfrutes tus chats,\nEl equipo de {{appName}}",
    psTitle: "Tus conversaciones en modo incógnito",
    ps: "En modo incógnito tus conversaciones se quedan solo en tu dispositivo. No las guardamos en nuestros servidores (los medios generados se guardan temporalmente por motivos técnicos). Para responder, tus mensajes siguen llegando al modelo de IA elegido y a su proveedor.",
  },
  emailTemplates: {
    welcome: {
      name: "Correo de bienvenida tras el registro",
      description:
        "Correo electrónico de bienvenida enviado a los usuarios después del registro exitoso",
      category: "Autenticación",
      preview: {
        privateName: {
          label: "Nombre privado",
          description: "Nombre privado del usuario",
        },
        userId: {
          label: "ID de usuario",
          description: "El identificador único del usuario",
        },
        leadId: {
          label: "ID del contacto",
          description: "El identificador de prospecto del usuario",
        },
      },
    },
  },
};
