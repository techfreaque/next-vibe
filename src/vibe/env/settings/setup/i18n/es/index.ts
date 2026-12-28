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
    body: "Protégela con tu propio acceso admin, conecta una IA y a chatear. Son dos minutos.",
    inProgress:
      "La configuración de esta instancia ya empezó. Inicia sesión como admin para terminarla.",
    failed:
      "El acceso admin por defecto no funcionó. Si ya lo cambiaste, inicia sesión con el tuyo.",
    start: "Empezar la configuración",
    starting: "Empezando",
    signIn: "Iniciar sesión como admin",
  },
  readOnly: {
    title: "Aquí los ajustes son de solo lectura",
    body: "Esta instancia toma sus ajustes del entorno de despliegue, así que esta página no puede guardarlos. Configúralos donde despliegas y reinicia.",
  },
  admin: {
    confirm: "Repite la contraseña",
    save: "Guardar y continuar",
    errors: {
      email: "Escribe un correo válido.",
      passwordShort: "Usa al menos 8 caracteres.",
      passwordDefault: "Elige tu propia contraseña, no la de por defecto.",
      mismatch: "Las contraseñas no coinciden.",
    },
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
