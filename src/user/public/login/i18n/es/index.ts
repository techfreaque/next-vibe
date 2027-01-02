import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuarios",
  title: "Hola de nuevo",
  titleShort: "Iniciar sesión",
  description: "Accede a modelos de IA sin censura y a tu historial de chats.",
  accountIntro: "Entra con tu cuenta.",
  tag: "Autenticación",
  options: {
    category: "Usuarios",

    title: "Opciones de acceso",
    description: "Opciones de configuración de inicio de sesión",
    tag: "opciones-de-acceso",
    container: {
      title: "Configuración de acceso",
      description: "Configura los ajustes y opciones de inicio de sesión",
    },
    fields: {
      email: {
        label: "Correo electrónico",
        description: "Introduce tu correo electrónico",
        placeholder: "tu@correo.com",
      },
      allowPasswordAuth: {
        label: "Permitir acceso con contraseña",
        description: "Activar la autenticación mediante contraseña",
      },
      allowSocialAuth: {
        label: "Permitir acceso social",
        description: "Activar la autenticación con proveedores sociales",
      },
      maxAttempts: {
        label: "Intentos máximos de inicio de sesión",
        description: "Número máximo de intentos de acceso permitidos",
      },
      requireTwoFactor: {
        label: "Exigir autenticación en dos pasos",
        description: "Solicitar 2FA al iniciar sesión",
      },
      socialProviders: {
        label: "Proveedores sociales",
        description: "Proveedores de autenticación social disponibles",
      },
      socialProvider: {
        title: "Proveedor social",
        description: "Configuración del proveedor de autenticación social",
        enabled: {
          label: "Activado",
          description: "Indica si este proveedor está activado",
        },
        name: {
          label: "Nombre del proveedor",
          description: "Nombre del proveedor social",
        },
        providers: {
          label: "Opciones de proveedores",
          description: "Opciones de proveedores sociales disponibles",
        },
      },
    },
    response: {
      title: "Opciones de inicio de sesión",
      description: "Opciones de configuración de acceso disponibles",
      success: {
        badge: "Operación completada",
      },
      message: {
        content: "Mensaje de estado",
      },
      forUser: {
        content: "Correo electrónico",
      },
      loginMethods: {
        title: "Métodos de acceso",
        description: "Métodos de autenticación disponibles",
        password: {
          title: "Acceso con contraseña",
          description: "Autenticación estándar con contraseña",
          enabled: {
            badge: "Activado",
          },
        },
        social: {
          title: "Acceso social",
          description: "Opciones de autenticación con redes sociales",
          enabled: {
            badge: "Activado",
          },
          providers: {
            item: {
              title: "Proveedor social",
              description: "Proveedor de autenticación social",
            },
            name: {
              content: "Nombre del proveedor",
            },
            id: {
              content: "ID del proveedor",
            },
            enabled: {
              badge: "Disponible",
            },
            description: "Descripción del proveedor",
          },
        },
      },
      security: {
        title: "Ajustes de seguridad",
        description: "Requisitos de seguridad para la autenticación",
        maxAttempts: {
          content: "Intentos máximos de inicio de sesión",
        },
        requireTwoFactor: {
          badge: "2FA obligatoria",
        },
      },
      recommendations: {
        item: "Opción de acceso recomendada",
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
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
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Los cambios no se guardaron",
      },
    },
    success: {
      title: "Operación completada",
      description: "Opciones de acceso cargadas correctamente",
    },
    post: {
      title: "Opciones de acceso",
      description: "Obtener las opciones de acceso disponibles",
      response: {
        title: "Opciones de inicio de sesión",
        description: "Opciones de configuración de acceso disponibles",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Parámetros de solicitud no válidos",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Inicia sesión para continuar",
        },
        server: {
          title: "Error del servidor",
          description: "Se produjo un error interno en el servidor",
        },
        unknown: {
          title: "Error desconocido",
          description: "Se produjo un error desconocido",
        },
      },
      success: {
        description: "Opciones de acceso cargadas correctamente",
      },
    },
    enums: {
      socialProviders: {
        google: "Google",
        github: "GitHub",
        facebook: "Facebook",
      },
    },
    messages: {
      successMessage: "Opciones de acceso cargadas correctamente",
      passwordAuthDescription:
        "Inicia sesión con tu correo electrónico y contraseña",
      socialAuthDescription:
        "El acceso con redes sociales aún no está disponible. Usa tu correo electrónico y contraseña.",
      continueWithProvider: "Continuar con {{provider}}",
      twoFactorRequired: "Mayor seguridad: 2FA obligatoria",
      standardSecurity: "Requisitos de seguridad estándar",
      tryPasswordFirst: "Prueba primero con tu contraseña",
      useSocialLogin: "Usar acceso social",
      socialLoginFaster: "El acceso social es más rápido para nuevos usuarios",
    },
  },
  actions: {
    submit: "Iniciar sesión",
    submitting: "Iniciando sesión...",
  },
  fields: {
    email: {
      label: "Tu correo electrónico",
      description: "El correo con el que te registraste.",
      placeholder: "Introduce tu correo",
      validation: {
        required: "El correo electrónico es obligatorio",
        invalid: "Introduce un correo válido",
      },
    },
    password: {
      label: "Tu contraseña",
      description: "Introduce la contraseña que elegiste al registrarte.",
      placeholder: "Introduce tu contraseña",
      help: "Introduce la contraseña de tu cuenta",
      validation: {
        required: "La contraseña es obligatoria",
        minLength: "La contraseña debe tener al menos 8 caracteres",
      },
    },
    twoFactorCode: {
      label: "Código de autenticación",
      description: "Usa el código de tu app o un código de recuperación.",
      placeholder: "Código de 6 dígitos",
    },
    rememberMe: {
      label: "Mantener la sesión iniciada",
    },
  },
  emailCode: "Código de confirmación por correo",
  twoFactorStep: {
    title: "Verificación en dos pasos",
    helper: "Introduce el código de 6 dígitos de tu app de autenticación.",
    recoveryHelper:
      "Introduce uno de tus códigos de recuperación. Cada uno sirve una sola vez.",
    codeLabel: "Código de autenticación",
    recoveryLabel: "Código de recuperación",
    recoveryPlaceholder: "XXXXX-XXXXX",
    useRecovery: "Usar un código de recuperación",
    useApp: "Usar la app de autenticación",
    verify: "Verificar",
    verifying: "Verificando...",
    back: "Atrás",
  },
  groups: {
    credentials: {
      title: "Credenciales de acceso",
      description: "Introduce tus datos de acceso",
    },
    options: {
      title: "Opciones de acceso",
      description: "Preferencias y ajustes adicionales de acceso",
    },
    preferences: {
      title: "Preferencias de acceso",
      description: "Opciones de acceso adicionales",
    },
    advanced: {
      title: "Opciones avanzadas",
      description: "Ajustes de acceso avanzados",
    },
  },
  footer: {
    forgotPassword: "¿Olvidaste tu contraseña?",
    createAccount: "¿No tienes cuenta? Regístrate",
  },
  response: {
    title: "Resultado del inicio de sesión",
    description: "Datos de respuesta del inicio de sesión",
    success: "Sesión iniciada",
    message: "Mensaje de estado",
    user: {
      title: "Detalles del usuario",
      description: "Datos del usuario conectado",
      id: "ID de usuario",
      email: "Correo electrónico",
      firstName: "Nombre",
      lastName: "Apellido",
      privateName: "Nombre privado",
      publicName: "Nombre público",
      imageUrl: "Imagen de perfil",
    },
    sessionInfo: {
      title: "Información de la sesión",
      description: "Detalles de la sesión del usuario",
      expiresAt: "Vencimiento de la sesión",
      rememberMeActive: "Estado de sesión persistente",
      loginLocation: "Ubicación del inicio de sesión",
    },
    nextSteps: {
      title: "Siguientes pasos",
      item: "Siguientes pasos",
    },
  },
  errors: {
    title: "Error al iniciar sesión",
    account_suspended:
      "Cuenta suspendida. Si crees que hay un error, contacta con soporte.",
    account_locked:
      "Demasiados intentos fallidos. Vuelve a probar en {{minutes}} min o restablece tu contraseña. ¿Todavía no tienes cuenta? Regístrate.",
    account_locked_wait:
      "Demasiados intentos fallidos. Vuelve a probar en {{minutes}} min. ¿Todavía no tienes cuenta? Regístrate.",
    accountLocked: "Cuenta bloqueada",
    accountLockedDescription: "Tu cuenta está bloqueada. Contacta con soporte.",
    pendingEmail: "Confirma tu correo antes de iniciar sesión.",
    resendPending: "Reenviar el correo de confirmación",
    invalid_credentials:
      "Correo o contraseña incorrectos. ¿Todavía no tienes cuenta? Regístrate.",
    shippedPassword:
      "Esta contraseña viene con la aplicación y todo el mundo la conoce. Pon la tuya en la página de configuración.",
    shippedPasswordReset:
      "Esta contraseña viene con la aplicación y todo el mundo la conoce. Pon la tuya con el enlace para recuperar la contraseña.",
    two_factor_required: "Se requiere autenticación en dos pasos",
    invalid_two_factor_code: "Código de autenticación no válido",
    auth_error: "Error de autenticación para {{email}}: {{error}}",
    user_not_found: "No se encontró ningún usuario para {{userId}}",
    session_creation_failed:
      "No se pudo crear la sesión para {{userId}}: {{error}}",
    token_save_failed: "No se pudo guardar el token de autenticación",
    validation: {
      title: "Error de validación",
      description: "Revisa los datos introducidos",
    },
    unauthorized: {
      title: "No pudimos iniciar sesión",
      description: "Credenciales no válidas",
    },
    unknown: {
      title: "Error al iniciar sesión",
      description: "Se produjo un error al iniciar sesión",
    },
    network: {
      title: "Error de red",
      description: "La conexión falló",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No se permite el acceso",
    },
    notFound: {
      title: "Usuario no encontrado",
      description: "Cuenta de usuario no encontrada",
    },
    unsaved: {
      title: "Cambios sin guardar",
      description: "Los cambios no se guardaron",
    },
    conflict: {
      title: "Conflicto de acceso",
      description: "Se detectó un conflicto al iniciar sesión",
    },
    server: {
      title: "Error del servidor",
      description: "Se produjo un error interno en el servidor",
    },
  },
  success: {
    title: "Sesión iniciada",
    description: "Has iniciado sesión.",
    message: "¡Hola de nuevo! Has iniciado sesión correctamente.",
  },
  token: {
    save: {
      failed: "No se pudo guardar el token de autenticación",
      success: "Token de autenticación guardado correctamente",
    },
  },
  process: {
    failed: "No se pudo completar el inicio de sesión",
  },
  enums: {
    socialProviders: {
      google: "Google",
      github: "GitHub",
      facebook: "Facebook",
    },
  },
  dev: {
    quickLogin: "Acceso rápido (dev)",
  },
};
