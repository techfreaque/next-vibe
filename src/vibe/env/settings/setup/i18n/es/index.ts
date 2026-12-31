import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Configura {{appName}}",
    description: "Primera configuración de tu instancia autoalojada.",
  },
  stepOf: "Paso {{current}} de {{total}}",
  back: "Atrás",
  continue: "Continuar",
  getKey: "Conseguir una clave",
  restart: {
    title: "Aplicando tus ajustes",
    reload: "Recargar la página",
  },
  welcome: {
    title: "Tu instancia está en marcha.",
    inProgress:
      "La configuración de esta instancia ya empezó. Inicia sesión como admin para terminarla.",
    start: "Empezar la configuración",
    signIn: "Iniciar sesión como admin",
  },
  readOnly: {
    title: "Aquí los ajustes son de solo lectura",
    body: "Esta instancia toma sus ajustes del entorno de despliegue, así que esta página no puede guardarlos. Configúralos donde despliegas y reinicia.",
  },
  admin: {
    title: "Crea la cuenta de administrador",
    shippedPassword:
      "Esta instalación seguía usando la contraseña de fábrica. Cualquiera puede encontrarla, así que ya no sirve. Pon la tuya y continúa. Tus datos se quedan.",
    body: "Esta cuenta gestiona toda la instalación. Elige tu propio correo y tu propia contraseña.",
    code: "Código de un solo uso",
    codeHint:
      "Está en el registro del servidor, junto al enlace a esta página. Cambia en cada arranque.",
    email: "Correo",
    password: "Contraseña",
    confirm: "Repite la contraseña",
    save: "Guardar y continuar",
    saving: "Creando la cuenta",
    created: "Administrador creado",
    log: "Esta instalación aún no es de nadie. Código de un solo uso: {{code}} Crea el administrador aquí: {{url}}",
    errors: {
      code: "El código no es correcto. Cópialo del registro del servidor.",
      newCode:
        "Demasiados intentos. El registro del servidor muestra ahora un código nuevo.",
      emailTaken: "Otra cuenta ya usa este correo. Elige otro.",
      closed: "Esta instalación ya tiene administrador. Inicia sesión.",
      failed:
        "No se pudo crear la cuenta. El motivo está en el registro del servidor.",
      email: "Escribe un correo válido.",
      passwordShort: "Usa al menos 8 caracteres.",
      passwordDefault: "Elige tu propia contraseña, no la de por defecto.",
      mismatch: "Las contraseñas no coinciden.",
    },
  },
  ai: {
    title: "¿Quién responde en el chat?",
    body: "El chat necesita un modelo que responda. Con una opción basta, puedes añadir más cuando quieras.",
    question: "Elige una opción",
    another: "Añadir otra opción",
    connected: "Conectado: {{names}}",
    problem: "No responde: {{names}}. Revisa allí la clave y el saldo.",
    provider: "¿Qué proveedor?",
    later: "Hacerlo más tarde",
    account: {
      title: "Una cuenta de unbottled.ai",
      hint: "Un solo inicio de sesión, todos los modelos, con los créditos de esa cuenta.",
    },
    key: {
      title: "Tu propia clave de un proveedor",
      hint: "Pagas directamente al proveedor.",
    },
    server: {
      title: "Tu propio servidor de IA",
      hint: "Los modelos funcionan en tu hardware. Nada sale de tu red.",
    },
    all: {
      title: "Ver todas las opciones",
      hint: "Claves para imágenes, voz y búsqueda web, suscripciones y otras instancias.",
    },
  },
  mail: {
    title: "¿Qué buzón envía los correos?",
    body: "Sin buzón nadie recibe contraseñas nuevas ni facturas por correo. Puedes hacerlo más tarde.",
  },
  extras: {
    skipFinish: "Saltar y terminar",
    finish: "Terminar la configuración",
    errors: {
      s3Incomplete:
        "El almacenamiento S3 necesita endpoint, región, bucket y las dos claves.",
    },
  },
  done: {
    title: "Todo listo.",
    body: "Tu instancia está configurada y es tuya.",
    admin: "Acceso admin: {{email}}",
    aiUnbottled: "IA: tu cuenta de unbottled.ai",
    aiKeys: "IA: tus propias claves de proveedores",
    aiClaude: "IA: Claude Code en este equipo",
    aiNone:
      "Todavía no hay ninguna IA conectada. Para chatear hace falta un proveedor. Añádelo cuando quieras en los ajustes de admin.",
    start: "Empezar a chatear",
    later: "Todo esto se puede cambiar después en los ajustes de admin.",
  },
};
