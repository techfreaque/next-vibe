import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuarios",
  title: "Solicitar restablecimiento de contraseña",
  description: "Solicita restablecer tu contraseña",
  tag: "Restablecimiento de contraseña",
  ui: {
    title: "Restablece tu contraseña",
    subtitle:
      "Introduce tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña",
    sendResetLink: "Enviar enlace de restablecimiento",
    alreadyHaveAccount: "¿Ya tienes una cuenta? Inicia sesión",
  },
  actions: {
    submitting: "Enviando…",
  },
  email: {
    title: "Restablece tu contraseña de {{appName}}",
    subject: "Solicitud para restablecer tu contraseña de {{appName}}",
    previewText:
      "Restablece tu contraseña de {{appName}}. El enlace es válido por {{hours}} horas.",
    greeting: "Hola, {{name}}:",
    requestInfo:
      "Se ha solicitado restablecer la contraseña de tu cuenta de {{appName}}. Si lo pediste tú, usa el botón de abajo para elegir una contraseña nueva.",
    buttonText: "Restablecer mi contraseña",
    expirationInfo: "Este enlace es válido durante {{hours}} horas.",
    ignoreTitle: "¿No pediste restablecer la contraseña?",
    ignoreInfo:
      "Entonces puedes ignorar este correo. Tu contraseña actual no cambia.",
    signoff: "El equipo de {{appName}}",
  },
  groups: {
    emailInput: {
      title: "Correo electrónico",
      description:
        "Introduce tu correo electrónico para recibir las instrucciones de restablecimiento",
    },
  },
  fields: {
    email: {
      label: "Correo electrónico",
      description: "Introduce tu correo electrónico",
      placeholder: "tu@correo.com",
      help: "Introduce el correo electrónico asociado a tu cuenta",
      validation: {
        invalid: "Introduce un correo electrónico válido",
      },
    },
  },
  response: {
    title: "Respuesta de la solicitud",
    description: "Respuesta de la solicitud de restablecimiento de contraseña",
    success: {
      message: "Enlace de restablecimiento enviado",
    },
    deliveryInfo: {
      estimatedTime: "en unos 5 minutos",
      expiresAt: "dentro de 4 horas",
    },
    nextSteps: {
      checkEmail: "Revisa tu bandeja de entrada y la carpeta de spam",
      clickLink: "Pulsa el enlace de restablecimiento en el correo",
      createPassword: "Crea una contraseña nueva y segura",
    },
  },
  errors: {
    title: "Error",
    validation: {
      title: "Error de validación",
      description: "Los datos introducidos no son válidos",
    },
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Solicitud no autorizada",
    },
    internal: {
      title: "Error interno",
      description: "Error interno del servidor",
    },
    unknown: {
      title: "Error desconocido",
      description: "Se produjo un error desconocido",
    },
    network: {
      title: "Error de red",
      description: "Error de conexión de red",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tienes acceso",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el recurso",
    },
    unsaved: {
      title: "Cambios sin guardar",
      description: "Los cambios no se guardaron",
    },
    conflict: {
      title: "Conflicto",
      description: "Hay un conflicto entre los datos",
    },
    no_email: "No se encontró ninguna cuenta para {{email}}",
    email_generation_failed:
      "No se pudo crear el correo de restablecimiento para {{email}}: {{errorMessage}}",
  },
  success: {
    title: "Solicitud enviada",
    description: "Enviamos la solicitud para restablecer tu contraseña",
  },
  post: {
    title: "Solicitud",
    description: "Endpoint de solicitud",
    form: {
      title: "Configuración de la solicitud",
      description: "Configura los parámetros de la solicitud",
    },
    response: {
      title: "Respuesta",
      description: "Datos de respuesta de la solicitud",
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
        description: "Se produjo un error interno en el servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Se produjo un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Se produjo un error de red",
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
  emailTemplates: {
    request: {
      name: "Correo para restablecer la contraseña",
      description:
        "Correo enviado a los usuarios con un enlace para restablecer su contraseña",
      category: "Autenticación",
      preview: {
        publicName: {
          label: "Nombre público",
          description: "El nombre público visible del usuario",
        },
        userId: {
          label: "ID de usuario",
          description: "El identificador único del usuario",
        },
        passwordResetUrl: {
          label: "URL de restablecimiento de contraseña",
          description: "La URL para restablecer la contraseña",
        },
      },
    },
  },
};
