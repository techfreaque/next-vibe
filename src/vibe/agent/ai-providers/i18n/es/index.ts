import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    fiveHourQuotas: "Cuotas de cinco horas de planes de IA",
    weeklyQuotas: "Cuotas semanales de planes de IA",
  },
  tags: { providers: "Proveedores de IA" },
  "claude-code": "Claude Code",
  codex: "Codex",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  list: {
    removeKey: "Quitar clave",
    models: "Modelos: {{count}}.",
    more: "Más proveedores: {{group}}",
    connected: "Conectados",
    title: "Proveedores de IA",
    description:
      "Todos los proveedores de IA en un solo lugar: sesiones, cuotas, claves de API y saldos. Lo que requiere atención aparece primero.",
    refresh: "Comprobar de nuevo",
    refreshDescription:
      "Consulta a todos los proveedores en vez de usar los datos del último minuto.",
    subscriptions: "Suscripciones de programación en este servidor",
    subscriptionsHint:
      "Cuentas de Claude, Codex y Antigravity con las que trabajan los agentes del administrador.",
    servers: "Servidores de IA propios",
    facts: "Ubicación y contrato",
    editFacts: "Ubicación y contrato",
    quotas: "Cuotas",
    keys: "Claves de API",
    writable: "Aquí se pueden guardar claves",
    attention: "Requiere atención",
    rules: "Reglas de uso",
    back: "Volver",
    signedOut: "Sesión cerrada",
    signedIn: "Sesión iniciada",
    signIn: "Iniciar sesión",
    signInAgain: "Iniciar sesión otra vez",
    addAccount: "Añadir cuenta",
    addKey: "Añadir clave",
    replaceKey: "Cambiar clave",
    topUp: "Recargar saldo",
    moreActions: "Más sobre {{name}}",
    openAccount: "Abrir cuenta",
    readOnly: "Este servidor lee las claves de su entorno. Cámbialas allí.",
    balance: "Saldo {{amount}}",
    credits: "{{amount}} créditos",
    lowBelow: "Bajo con {{amount}} o menos",
    pausedUntil: "En pausa hasta {{time}}",
    asOf: "Leído {{time}}",
    search: "Buscar por proveedor o por lo que ofrece",
    noMatch: "Ningún proveedor coincide con la búsqueda.",
    states: {
      removed: "Quitada, en uso hasta reiniciar",
      rejected: "Clave rechazada",
      empty: "Saldo agotado",
      paused: "Rechazado por el proveedor",
      low: "Saldo bajo",
      unreachable: "No responde",
      restart: "Guardada, activa tras reiniciar",
      working: "Funciona",
      saved: "Guardada, sin comprobar",
      missing: "Sin clave",
    },
  },
  key: {
    remove: {
      done: "Clave quitada. Reinicia el servidor para que deje de usarla.",
      submit: "Quitar clave",
      description:
        "La clave se borra aquí. Tras el próximo reinicio dejan de responder los modelos que solo ofrece este proveedor. En el proveedor la clave sigue siendo válida hasta que la borres allí.",
      title: "Quitar la clave del proveedor",
    },
    bringsSome: "Modelos con esta clave: {{count}}, entre ellos {{models}}.",
    brings: "Esta clave trae: {{models}}.",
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
    checking: "Comprobando la clave…",
    saved: "Clave guardada.",
    savedWorks: "{{provider}} aceptó la clave. Ya está guardada.",
    savedUnchecked:
      "La clave de {{provider}} está guardada. Este proveedor no ofrece una prueba gratuita: la primera petición dirá si funciona.",
    restart: "Reinicia el servidor para usarla.",
    restartInSetup:
      "Al final de la configuración el servidor se reinicia y empieza a usarla. Ahora no tienes que hacer nada más.",
    getKey: "Conseguir una clave en {{provider}}",
    errors: {
      unknownProvider: "Ningún proveedor usa este ajuste.",
      rejected:
        "{{provider}} rechazó esta clave. No se ha cambiado nada. Comprueba que la copiaste entera.",
    },
  },
  accounts: {
    title: "Cuentas de Claude",
    description:
      "Muestra las cuentas de Claude que pueden usar los agentes, su cuota y cuál usará la próxima ejecución.",
    intro:
      "Cada ejecución usa la cuenta que hay que gastar más rápido para llegar al 100 % antes de su reinicio semanal. Una conversación en curso sigue en su cuenta mientras su caché esté activa.",
    refresh: "Medir de nuevo",
    refreshDescription:
      "Revisa las cuentas cuya última medición tiene al menos una hora. Cuesta una respuesta corta por cuenta. Un dato anterior a un reinicio se revisa de inmediato.",
    account: "Cuenta",
    email: "Correo",
    main: "Cuenta principal",
    numbered: "Cuenta {{number}}",
    add: "Añadir cuenta",
    next: "La próxima",
    signedOut: "Sin sesión iniciada",
    signInAgain: "Volver a iniciar sesión",
    unmeasured: "Sin medición en la última hora.",
    providers: {
      "claude-code": "Claude Code",
      codex: "Codex",
      antigravity: "Antigravity",
    },
    signIn: {
      newLink: "Pedir otro enlace",
      titleFor: "Iniciar sesión en {{provider}}",
      provider: "Suscripción",
      providerDescription:
        "Suscripción en la que iniciar sesión. Si se deja vacío, Claude Code.",
      finish: "Terminar el acceso",
      finishDescription:
        "Para Codex: actívalo después de introducir el código en la web.",
      introSingle:
        "Recibirás un enlace para iniciar sesión con tu cuenta. Si ya tienes una sesión abierta, la nueva la sustituye.",
      stepOpenSingle: "1. Abre el enlace e inicia sesión.",
      userCode: "Código para la web",
      stepUserCode: "2. Introduce este código en la página:",
      stepReturn: "3. Vuelve aquí cuando la página indique que has terminado.",
      signedInButton: "Ya he iniciado sesión",
      title: "Iniciar sesión en una suscripción",
      description:
        "Inicia sesión en Claude, Codex o Antigravity, o añade una cuenta de Claude. Sin código devuelve un enlace. Después, vuelve a llamarla con el código del navegador o, para Codex, con finish.",
      accountDescription:
        "Número de la cuenta en la que volver a iniciar sesión. Déjalo vacío para añadir una nueva.",
      intro:
        "Recibirás un enlace para iniciar sesión con la cuenta que quieres añadir. Las demás siguen conectadas.",
      getLink: "Obtener enlace",
      gettingLink: "Obteniendo el enlace…",
      stepOpen:
        "1. Abre el enlace e inicia sesión con la cuenta que quieres añadir.",
      openLink: "Abrir la página de acceso",
      stepCode: "2. Copia el código que muestra la página y pégalo aquí.",
      code: "Código",
      codeDescription:
        "El código del navegador. Sirve una vez y solo para el último enlace.",
      done: "{{account}} ya está conectada. Las próximas ejecuciones pueden usarla.",
    },
    remove: {
      title: "Quitar cuenta de Claude",
      description:
        "Cierra la sesión de la cuenta en este equipo y borra sus sesiones de agente guardadas. Los chats se conservan.",
      accountDescription: "Número de la cuenta que quieres quitar.",
      submit: "Quitar",
      done: "Cuenta quitada.",
    },
    errors: {
      waiting:
        "El acceso aún no ha terminado. Introduce el código en la página e inténtalo de nuevo.",
      unsupported:
        "Aquí no se puede iniciar sesión en Windows. Ejecuta el servidor en Linux o macOS.",
      noCli:
        "{{provider}} no está instalado en este equipo. Instálalo primero.",
      mainAccount:
        "La cuenta principal ya tiene la sesión iniciada. Para cambiarla, ejecuta `claude auth login` en una terminal.",
      unknownAccount: "Esta cuenta no existe.",
      noLink: "{{provider}} no devolvió ningún enlace. {{detail}}",
      expired: "Este enlace ha caducado. Pide uno nuevo.",
      rejected:
        "No se pudo iniciar sesión. {{detail}} Pide un enlace nuevo e inténtalo otra vez.",
      duplicate:
        "{{email}} ya está conectada. Cambia primero a la otra cuenta de Claude en el navegador.",
    },
  },
  usage: {
    title: "Cuotas de los agentes de código",
    description:
      "Consulta las cuotas semanales y de cinco horas, cuándo se renuevan y el objetivo de consumo. Identifica el proveedor con más cuota semanal disponible.",
    refresh: "Actualizar cuotas",
    refreshDescription:
      "Mide Antigravity al momento. Claude Code y Codex solo se comprueban si su última lectura tiene al menos una hora. Un dato anterior a un reinicio se revisa de inmediato.",
    weekly: "Semana",
    fiveHour: "Cinco horas",
    capturedAt: "Hora de la consulta",
    snapshotAgeHours: "Antigüedad de la lectura en horas",
    stale: "Lectura desactualizada",
    probeError: "Falló la última consulta de cuota",
    recommend: "Proveedor recomendado",
    unavailable: "Sin datos",
    windowSummary:
      "{{title}} · {{used}}% usado · objetivo {{target}} · renovación {{reset}}",
    windowReset: "{{title}} · reiniciado, aún sin medir",
    windowSummaryNoTarget: "{{title}} · {{used}}% usado · renovación {{reset}}",
    snapshot: "Registrado a las {{at}}",
    recommended: "Mayor cuota semanal disponible: {{provider}}",
    recommendOwner: "Recomendado para el propietario",
    recommendedOwner: "Recomendación interactiva del propietario: {{provider}}",
    evaluatedAt: "Evaluado en",
    policy: "Política de ritmo",
    reserve: "Reserva del propietario",
    reserveSummary: "{{percent}}% reserva",
    override: "Anulación activa",
    overrideActive: "{{mode}} hasta {{expiresAt}}",
    overrideNone: "Ninguna",
    status: "Estado",
    ceiling: "Techo autónomo {{ceiling}}%",
    manageProviders: "Proveedores de IA",
    managePolicy: "Configurar políticas",
    overrideModes: {
      "free-today": "Libre hoy",
      "burn-until-reset": "Consumir hasta reinicio",
      pause: "Pausado",
    },
    reasons: {
      eligible: "Disponible",
      paused: "Pausado",
      unknown: "Cuota desconocida",
      exhausted: "Agotado",
      reserve: "Reserva del propietario",
      pace: "Por encima del ritmo",
      source_weekly_budget: "Presupuesto semanal alcanzado",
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
