import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Cuenta",
  title: "Verifica tu correo",
  titleShort: "Verificar correo",
  description:
    "Confirma tu correo con el enlace que te enviamos. Llama sin token para reenviar el enlace.",
  tag: "check-email",
  token: {
    label: "Token de verificación",
    description:
      "Viene en el enlace de tu correo de verificación. Déjalo vacío para reenviar el correo.",
    placeholder: "Token del correo",
  },
  response: {
    verified: "Verificado",
    message: "Estado",
    email: "Correo electrónico",
    emailChanged: "Correo electrónico cambiado",
  },
  widget: {
    heroTitle: "Confirma tu correo",
    heroDescription: "Verifica tu dirección con un clic.",
    confirmButton: "Verificar mi correo",
    confirming: "Verificando…",
    doneTitle: "Correo verificado",
    doneDescription: "Tu dirección está confirmada. Ya puedes continuar.",
    resend: "Enviarme otro enlace",
    continue: "Continuar",
    changedTitle: "Correo electrónico cambiado",
    changedDescription:
      "Ahora puedes iniciar sesión con {{email}}. La dirección anterior dejó de usarse.",
  },
  accountChallenge: {
    settings: "Ajustes de la cuenta",
    prompt:
      "Introduce el código de seis cifras que enviamos a {{email}}. Caduca en 30 minutos. También puedes abrir el enlace del correo y volver a iniciar sesión.",
    mail: "Confirma tu dirección con el enlace de abajo. Si estás iniciando sesión, también puedes introducir este código en los próximos 30 minutos.",
    notice:
      "Confirma tu dirección de correo {{email}}. Mientras tanto, puedes seguir usando tu cuenta.",
    undeliverable:
      "No pudimos entregar el correo a {{email}}. Si tienes la sesión abierta, revisa la dirección en Ajustes. También puedes contactar con soporte.",
    invalid:
      "El código es incorrecto o ha caducado. Revisa el último correo o pide otro código.",
    paced:
      "Tu proveedor de correo está recibiendo muchos mensajes nuestros ahora mismo. Vuelve a intentarlo en un minuto.",
    cooldown: "Espera cinco minutos antes de pedir otro correo.",
    dismiss: "Ocultar",
  },
  creditsPrompt: {
    titleCredits:
      "Confirma tu correo y recibe hasta {{count}} créditos gratis al mes",
    descriptionCredits:
      "Abre el enlace que te enviamos. ¿No te ha llegado? Pide otro.",
    title: "Confirmar mi correo",
    description:
      "Abre el enlace que te enviamos y consulta tus créditos disponibles.",
    resend: "Reenviar enlace",
    sending: "Enviando…",
    sent: "Enviamos el enlace a {{email}}. Revisa también el correo no deseado.",
  },
  email: {
    subject: "Confirma tu correo para {{appName}}",
    title: "Confirma tu correo",
    previewText:
      "Confirma tu correo para completar la configuración de tu cuenta.",
    greeting: "Hola, {{name}}:",
    body: "Después de confirmar tu correo, tu cuenta puede usar hasta {{credits}} créditos gratuitos al mes. No hace falta tarjeta.",
    newsletter:
      "Este enlace también confirma tu suscripción al boletín. Cuando inicies sesión, podrás comprobar si tu cuenta recibió el bono.",
    button: "Confirmar mi correo",
    reminder: {
      subject: "¿Aún no has confirmado tu correo?",
      previewText: "Usa el enlace para confirmar tu dirección.",
      body: "Usa el enlace para verificar tu cuenta de {{appName}} e inicia sesión para consultar tus créditos disponibles.",
    },
    expiry:
      "El enlace es válido por {{days}} días. Si no creaste una cuenta, ignora este correo.",
    signoff: "El equipo de {{appName}}",
  },
  changedNotice: {
    subject: "Ha cambiado la dirección de correo de tu cuenta de {{appName}}",
    title: "Tu dirección de correo ha cambiado",
    previewText: "Tu cuenta de {{appName}} ya no usa esta dirección.",
    greeting: "Hola, {{name}}:",
    body: "Tu cuenta de {{appName}} usa ahora {{email}}. Ya no puedes iniciar sesión con {{oldEmail}}, y los correos sobre tu cuenta llegarán a la nueva dirección.",
    notYouTitle: "¿No has sido tú?",
    notYou:
      "Puede que otra persona haya entrado en tu cuenta. Responde a este correo o escribe cuanto antes a soporte para que revisemos el cambio y protejamos tu cuenta.",
    button: "Contactar con soporte",
    signoff: "El equipo de {{appName}}",
  },
  emailTemplates: {
    name: "Verificación de correo electrónico",
    description:
      "Enviado después del registro y a petición de verificar el correo electrónico de la cuenta",
    category: "Cuenta",
  },
  errors: {
    emailTaken:
      "Otra cuenta ya usa esta dirección. Tu correo sigue siendo el mismo.",
    invalidToken:
      "El enlace de verificación no es válido o ya venció. Solicita otro en Configuración.",
    userNotFound: "No encontramos la cuenta.",
    failed: "No pudimos verificar el correo.",
    needLogin: "Inicia sesión para reenviar el correo de verificación.",
    validation: {
      title: "Error de validación",
      description: "Comprueba tu entrada e intenta de nuevo",
    },
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Inicia sesión para reenviar el correo de verificación",
    },
    server: {
      title: "Error del servidor",
      description: "La verificación falló debido a un error del servidor",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error inesperado",
    },
    network: {
      title: "Error de red",
      description: "La conexión de red falló",
    },
    forbidden: {
      title: "No tienes acceso",
      description: "No tienes permiso para hacer esto.",
    },
    notFound: {
      title: "Cuenta o sesión no encontradas",
      description: "No se puede encontrar una cuenta",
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
    title: "Listo",
    description: "Verificación de correo electrónico actualizada",
    verified: "Tu correo está verificado.",
    alreadyVerified: "Tu correo ya está verificado.",
    emailChanged: "Listo. Ahora tu correo es {{email}}.",
    sent: "Enviamos el correo de verificación. Revisa tu bandeja de entrada.",
  },
};
