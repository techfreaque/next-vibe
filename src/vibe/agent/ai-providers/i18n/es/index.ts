import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { providers: "Proveedores de IA" },
  list: {
    title: "Proveedores de IA",
    description:
      "Todos los proveedores de IA en un solo lugar: sesiones, cuotas, claves de API y saldos. Lo que requiere atención aparece primero.",
    refresh: "Comprobar de nuevo",
    refreshDescription:
      "Consulta a todos los proveedores en vez de usar los datos del último minuto.",
    subscriptions: "Suscripciones",
    quotas: "Cuotas",
    keys: "Claves de API",
    writable: "Aquí se pueden guardar claves",
    attention: "Requiere atención",
    rules: "Reglas de uso",
    back: "Volver",
    notInstalled: "No está instalado en este servidor",
    signedOut: "Sesión cerrada",
    signedIn: "Sesión iniciada",
    signIn: "Iniciar sesión",
    signInAgain: "Iniciar sesión otra vez",
    addAccount: "Añadir cuenta",
    addKey: "Añadir clave",
    replaceKey: "Cambiar clave",
    openAccount: "Abrir cuenta",
    readOnly: "Este servidor lee las claves de su entorno. Cámbialas allí.",
    balance: "Saldo {{amount}}",
    credits: "{{amount}} créditos",
    lowBelow: "Bajo por debajo de {{amount}}",
    pausedUntil: "En pausa hasta {{time}}",
    asOf: "Leído {{time}}",
    states: {
      rejected: "Clave rechazada",
      empty: "Saldo agotado",
      paused: "Rechazado por el proveedor",
      low: "Saldo bajo",
      unreachable: "No responde",
      restart: "Guardada, activa tras reiniciar",
      working: "Funciona",
      saved: "Guardada, sin prueba gratuita",
      missing: "Sin clave",
    },
  },
  key: {
    title: "Clave del proveedor",
    description:
      "Comprueba una clave de API con el proveedor y la guarda. Si la rechaza, no se guarda.",
    envKey: "Ajuste",
    envKeyDescription:
      "Nombre del ajuste de la clave, por ejemplo OPENROUTER_API_KEY.",
    apiKey: "Clave de API",
    apiKeyDescription:
      "Se comprueba con una petición gratuita antes de guardarla.",
    provider: "Proveedor",
    checked: "Comprobada por el proveedor",
    balance: "Saldo",
    submit: "Comprobar y guardar",
    saved: "Clave guardada.",
    savedWorks: "{{provider}} aceptó la clave. Ya está guardada.",
    savedUnchecked:
      "La clave de {{provider}} está guardada. Este proveedor no ofrece una prueba gratuita: la primera petición dirá si funciona.",
    restart: "Reinicia el servidor para usarla.",
    getKey: "Conseguir una clave en {{provider}}",
    errors: {
      unknownProvider: "Ningún proveedor usa este ajuste.",
      rejected:
        "{{provider}} rechazó esta clave. No se ha cambiado nada. Comprueba que la copiaste entera.",
    },
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Falta un valor o no es válido.",
    },
    network: {
      title: "Sin conexión",
      description: "No se pudo contactar con el servidor.",
    },
    unauthorized: {
      title: "Sin sesión",
      description: "Inicia sesión para gestionar proveedores.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Solo los administradores pueden gestionar proveedores.",
    },
    notFound: {
      title: "No encontrado",
      description: "Este proveedor no existe.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudieron cargar o guardar los proveedores.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ha ocurrido algo inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Los ajustes cambiaron mientras tanto. Recarga e inténtalo de nuevo.",
    },
  },
};
