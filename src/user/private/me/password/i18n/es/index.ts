import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Perfil de usuario",

  title: "Cambiar contraseña",
  titleShort: "Cambiar contraseña",
  description: "Confirma tu contraseña actual y elige una nueva.",
  tag: "cambio-de-contraseña",
  debug: {
    updatingPassword: "Actualizando contraseña",
    errorUpdatingPassword: "Error al actualizar la contraseña",
    settingPassword: "Configurando contraseña",
    errorSettingPassword: "Error al configurar la contraseña",
  },
  groups: {
    currentCredentials: {
      title: "Contraseña actual",
      description: "Confirma tu contraseña actual para continuar",
    },
    newCredentials: {
      title: "Nueva contraseña",
      description: "Elige una contraseña segura para tu cuenta",
    },
  },
  currentPassword: {
    label: "Contraseña actual",
    description: "Introduce tu contraseña actual",
    placeholder: "Tu contraseña actual",
    help: "Introduce tu contraseña actual para verificar tu identidad antes de cambiarla",
  },
  newPassword: {
    label: "Nueva contraseña",
    description: "Al menos 8 caracteres.",
    placeholder: "Al menos 8 caracteres",
    help: "Elige una contraseña segura de al menos 8 caracteres con letras, números y símbolos",
  },
  confirmPassword: {
    label: "Repetir nueva contraseña",
    description: "Confirma tu nueva contraseña",
    placeholder: "Escríbela otra vez",
    help: "Vuelve a escribir tu nueva contraseña para comprobar que coincide",
  },
  twoFactorCode: {
    label: "Código de dos factores",
    description:
      "Introduce tu código de autenticación en dos pasos si está activo",
    placeholder: "Introduce el código 2FA",
  },
  response: {
    title: "Resultado del cambio de contraseña",
    description: "Respuesta de la operación de cambio de contraseña",
    success: "Contraseña cambiada",
    message: "Mensaje de estado",
    securityTip: "Consejo de seguridad",
    nextSteps: {
      item: "Siguientes pasos",
    },
  },
  validation: {
    currentPassword: {
      minLength: "La contraseña actual debe tener al menos 8 caracteres",
    },
    newPassword: {
      minLength: "La nueva contraseña debe tener al menos 8 caracteres",
    },
    confirmPassword: {
      minLength:
        "La confirmación de la contraseña debe tener al menos 8 caracteres",
    },
    passwords: {
      mismatch: "Las contraseñas no coinciden",
    },
  },
  errors: {
    passwords_do_not_match: "Las contraseñas no coinciden",
    user_not_found: "Usuario {{userId}} no encontrado",
    incorrect_password: "Contraseña incorrecta",
    update_failed: "No se pudo actualizar la contraseña",
    token_creation_failed: "No se pudo crear el token de contraseña",
    two_factor_code_required:
      "Se requiere el código de autenticación en dos pasos",
    invalid_two_factor_code: "Código de autenticación en dos pasos no válido",
    invalid_request: {
      title: "Solicitud no válida",
      description: "La solicitud de cambio de contraseña no es válida",
    },
    validation: {
      title: "Error de validación",
      description: "Revisa los datos introducidos e inténtalo de nuevo",
    },
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Debes iniciar sesión para cambiar tu contraseña",
    },
    server: {
      title: "Error del servidor",
      description:
        "No se pudo actualizar la contraseña por un error del servidor",
    },
    unknown: {
      title: "Error desconocido",
      description: "Se produjo un error inesperado al actualizar la contraseña",
    },
    network: {
      title: "Error de red",
      description: "La conexión de red falló",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tienes permiso para realizar esta acción",
    },
    notFound: {
      title: "Usuario no encontrado",
      description: "No se pudo encontrar la cuenta de usuario",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar que se perderán",
    },
    conflict: {
      title: "Conflicto de datos",
      description: "Se produjo un conflicto al actualizar la contraseña",
    },
  },
  success: {
    updated: "Contraseña actualizada correctamente",
    securityTip: "Para mayor seguridad, activa la autenticación en dos pasos",
    nextSteps: {
      logoutOther:
        "Se cerró la sesión en todos los demás dispositivos. Usa la nueva contraseña la próxima vez.",
      enable2fa:
        "Activa la autenticación en dos pasos para proteger mejor tu cuenta",
    },
    title: "Contraseña actualizada",
    description: "Tu contraseña se ha actualizado correctamente",
  },
  update: {
    success: {
      title: "Contraseña actualizada",
      description: "Tu contraseña se ha actualizado correctamente",
    },
    errors: {
      unknown: {
        title: "Error desconocido",
        description:
          "Se produjo un error inesperado al actualizar la contraseña",
      },
    },
  },
  widget: {
    back: "Atrás",
    submit: "Actualizar contraseña",
    submitting: "Actualizando...",
  },
};
