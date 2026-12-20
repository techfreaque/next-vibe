import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Perfil de usuario",
  title: "Autenticación en dos pasos",
  titleShort: "Dos factores",
  description:
    "Protege tu cuenta con un código de un solo uso desde una app de autenticación. Configúrala, desactívala o regenera tus códigos de recuperación.",
  tag: "dos-factores",
  enums: {
    action: {
      status: "Estado",
      setup: "Iniciar configuración",
      enable: "Confirmar y activar",
      disable: "Desactivar",
      regenerate: "Regenerar códigos de recuperación",
    },
  },
  fields: {
    action: {
      label: "Acción",
      description:
        "status, setup, enable, disable o regenerate. Setup devuelve una clave secreta; luego enable la confirma con un código.",
    },
    code: {
      label: "Código de autenticación",
      description:
        "Código de 6 dígitos de tu app de autenticación o un código de recuperación.",
      placeholder: "123456",
    },
    password: {
      label: "Contraseña",
      description:
        "La contraseña de tu cuenta (alternativa al código para desactivar).",
      placeholder: "Tu contraseña",
    },
  },
  response: {
    enabled: "Autenticación en dos pasos activada",
    message: "Estado",
    recoveryCodesRemaining: "Códigos de recuperación restantes",
    otpauthUri: "URI del autenticador",
    secret: "Clave secreta",
    qrDataUri: "Código QR",
    recoveryCodes: "Códigos de recuperación",
  },
  widget: {
    back: "Atrás",
    statusOn: "Activada",
    statusOff: "Desactivada",
    offIntro:
      "Añade un segundo paso al iniciar sesión. Aunque alguien consiga tu contraseña, no podrá entrar sin el código de tu teléfono.",
    startSetup: "Configurar autenticación en dos pasos",
    setupStep1:
      "1. Escanea este código QR con una app de autenticación (Google Authenticator, Aegis, 1Password, Authy).",
    setupStep2: "¿No puedes escanearlo? Introduce esta clave manualmente:",
    setupStep3:
      "2. Introduce el código de 6 dígitos que muestra la app para confirmar.",
    confirm: "Confirmar y activar",
    confirming: "Confirmando…",
    cancelSetup: "Cancelar",
    onIntro:
      "Al iniciar sesión se pide un código de tu app de autenticación. Códigos de recuperación restantes: {{count}}.",
    recoveryTitle: "Guarda tus códigos de recuperación",
    recoveryHint:
      "Cada código sirve una sola vez si pierdes tu teléfono. Solo se muestran ahora. Guárdalos en un lugar seguro.",
    recoveryCopy: "Copiar códigos",
    recoveryCopied: "Copiados",
    recoveryDone: "Ya los guardé",
    manageTitle: "Gestionar",
    manageHint:
      "Introduce un código actual del autenticador (o un código de recuperación) para cambiar los ajustes.",
    regenerate: "Regenerar códigos de recuperación",
    disable: "Desactivar autenticación en dos pasos",
    disablePasswordHint: "O confirma con tu contraseña:",
    working: "Procesando...",
  },
  errors: {
    notConfigured:
      "La autenticación en dos pasos requiere una clave del servidor (JWT_SECRET_KEY) que no está configurada.",
    alreadyEnabled:
      "La autenticación en dos pasos ya está activada. Desactívala primero para configurarla de nuevo.",
    notEnabled: "La autenticación en dos pasos no está activada.",
    noPendingSetup: "No hay ninguna configuración en curso. Iníciala primero.",
    codeRequired: "Introduce el código de 6 dígitos.",
    invalidCode:
      "Ese código no es válido. Comprueba la hora de tu teléfono e inténtalo de nuevo.",
    credentialRequired:
      "Introduce un código actual, un código de recuperación o tu contraseña.",
    invalidPassword: "Contraseña incorrecta.",
    tooManyAttempts:
      "Demasiados intentos incorrectos. Espera unos minutos y vuelve a intentarlo.",
    userNotFound: "No encontramos la cuenta.",
    failed: "No se pudo actualizar la configuración de dos pasos.",
    validation: {
      title: "Error de validación",
      description: "Revisa los datos introducidos e inténtalo de nuevo",
    },
    unauthorized: {
      title: "Se requiere autenticación",
      description:
        "Debes iniciar sesión para gestionar la autenticación en dos pasos",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo actualizar la autenticación en dos pasos",
    },
    unknown: {
      title: "Error desconocido",
      description: "Se produjo un error inesperado",
    },
    network: {
      title: "Error de red",
      description: "La conexión de red falló",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tienes permiso para hacer esto.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró la cuenta",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
    conflict: {
      title: "Conflicto",
      description: "Se produjo un conflicto",
    },
  },
  success: {
    title: "Autenticación en dos pasos actualizada",
    description: "Se guardaron tus ajustes de dos pasos",
    status: "Estado de la autenticación en dos pasos cargado.",
    setupStarted:
      "Escanea el código QR y confirma con un código para activarla.",
    enabled:
      "Autenticación en dos pasos activada. Guarda tus códigos de recuperación ahora: solo se muestran una vez.",
    disabled: "Autenticación en dos pasos desactivada.",
    regenerated:
      "Nuevos códigos de recuperación generados. Los anteriores ya no funcionan.",
  },
};
