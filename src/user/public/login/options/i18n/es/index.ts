import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuarios",

  title: "Opciones de acceso",
  titleShort: "Opciones de acceso",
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
    socialAuthDescription: "Inicia sesión con tus cuentas de redes sociales",
    continueWithProvider: "Continuar con {{provider}}",
    twoFactorRequired: "Mayor seguridad: 2FA obligatoria",
    standardSecurity: "Requisitos de seguridad estándar",
    tryPasswordFirst: "Prueba primero con tu contraseña",
    useSocialLogin: "Usar acceso social",
    socialLoginFaster: "El acceso social es más rápido para nuevos usuarios",
  },
};
