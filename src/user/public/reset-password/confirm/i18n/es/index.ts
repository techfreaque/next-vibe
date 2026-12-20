import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuarios",

  title: "Confirma el cambio de contraseña",
  description: "Confirma el restablecimiento eligiendo una nueva contraseña",
  tag: "Restablecimiento de contraseña",
  email: {
    title: "Contraseña restablecida",
    subject: "Contraseña restablecida en {{appName}}",
    previewText:
      "Restableciste tu contraseña de {{appName}}. Inicia sesión para chatear con {{modelCount}} modelos de IA.",
    greeting: "Hola, {{name}}:",
    successMessage:
      "Ya puedes iniciar sesión con tu nueva contraseña y seguir donde lo dejaste.",
    loginButton: "Iniciar sesión en {{appName}}",
    promoText: "{{modelCount}} modelos de IA. Sin censura. Sin sermones.",
    securityWarning:
      "¿No pediste cambiar tu contraseña? Contacta con soporte de inmediato. Tu cuenta podría estar en riesgo.",
  },
  groups: {
    verification: {
      title: "Verificación",
      description: "Verifica tu solicitud de restablecimiento de contraseña",
    },
    newPassword: {
      title: "Nueva contraseña",
      description: "Elige tu nueva contraseña",
    },
  },
  fields: {
    token: {
      label: "Token de restablecimiento",
      description: "El token de restablecimiento que recibiste por correo",
      placeholder: "Introduce el token de restablecimiento",
      help: "Busca el token de restablecimiento en tu correo e introdúcelo aquí",
      validation: {
        required: "El token de restablecimiento es obligatorio",
      },
    },
    email: {
      label: "Correo electrónico",
      description: "Tu correo electrónico",
      placeholder: "Introduce tu correo electrónico",
      validation: {
        invalid: "Introduce un correo electrónico válido",
      },
    },
    password: {
      label: "Nueva contraseña",
      description: "Tu nueva contraseña",
      placeholder: "Introduce tu nueva contraseña",
      help: "Elige una contraseña segura de al menos 8 caracteres con letras, números y símbolos",
      validation: {
        minLength: "La contraseña debe tener al menos 8 caracteres",
      },
    },
    confirmPassword: {
      label: "Confirmar contraseña",
      description: "Confirma tu nueva contraseña",
      placeholder: "Confirma tu nueva contraseña",
      validation: {
        minLength: "La contraseña debe tener al menos 8 caracteres",
      },
    },
  },
  validation: {
    passwords: {
      mismatch: "Las contraseñas no coinciden",
    },
  },
  response: {
    title: "Resultado del restablecimiento",
    description: "Respuesta de confirmación del restablecimiento de contraseña",
    message: {
      label: "Mensaje",
      description: "Mensaje de respuesta",
    },
    securityTip:
      "Activa la autenticación en dos pasos para proteger mejor tu cuenta",
    nextSteps: [
      "Inicia sesión con tu nueva contraseña",
      "Actualiza la contraseña guardada en tu navegador",
      "Activa la verificación en dos pasos para mayor seguridad",
    ],
  },
  errors: {
    title: "Error al restablecer la contraseña",
    no_email: "No se encontró ninguna cuenta con ese correo electrónico",
    validation: {
      title: "Error de validación",
      description: "Revisa los datos introducidos e inténtalo de nuevo",
      passwordsDoNotMatch: "Las contraseñas no coinciden",
    },
    unauthorized: {
      title: "Se requiere autenticación",
      description: "El token de restablecimiento no es válido o ha caducado",
    },
    internal: {
      title: "Error del servidor",
      description: "Se produjo un error interno en el servidor",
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
      description: "No tienes permiso para realizar esta acción",
    },
    notFound: {
      title: "No encontrado",
      description: "El token de restablecimiento no existe o ha caducado",
    },
    unsaved: {
      title: "Cambios sin guardar",
      description: "Hay cambios sin guardar",
    },
    conflict: {
      title: "Conflicto",
      description: "Se produjo un conflicto al procesar tu solicitud",
    },
  },
  success: {
    title: "Contraseña restablecida",
    description: "Tu contraseña se ha restablecido correctamente",
    message: "Contraseña restablecida correctamente",
    password_reset: "Tu contraseña se ha restablecido correctamente",
  },
  actions: {
    requestNewLink: "Pedir un nuevo enlace de restablecimiento",
  },
  emailTemplates: {
    confirm: {
      name: "Correo de confirmación de cambio de contraseña",
      description:
        "Correo enviado a los usuarios tras restablecer su contraseña",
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
      },
    },
  },
};
