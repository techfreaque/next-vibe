import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  modelsNote:
    "{{total}} con todos los proveedores. Las voces de un motor cuentan una vez.",
  get: {
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description:
          "Debes estar conectado para acceder a habilidades personalizadas",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Usted no tiene permiso para acceder a este recurso",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró el recurso solicitado",
      },
      server: {
        title: "Error del servidor",
        description: "Se produjo un error al recuperar las habilidades",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Un conflicto ocurrió con el estado actual",
      },
    },
  },
  title: "Resumen de IA",
  description:
    "Consulta qué tienes pendiente, quién usa la IA y cuánto cuesta.",
  models: "Modelos disponibles",
  providers: "Proveedores conectados",
  skills: "Habilidades de la comunidad publicadas",
  conversations: "Chats nuevos",
  reported: "Habilidades denunciadas",
  clear: "No hay habilidades denunciadas.",
  unavailable: "Estado de moderación no disponible.",
  failed: "No se ha podido cargar la actividad de IA.",
  moderation: "Moderación",
  reportedTotal: "Habilidades denunciadas: {{count}}",
  reviewSkills: "Revisar habilidades denunciadas",
  reviewChats: "Abrir moderación de chats",
  conversationActivity: "Actividad en los chats",
  needsYou: "Pendiente, últimas 24 horas",
  nothingToDo: "Todo funciona. No hay nada que hacer.",
  noProvider: "No hay ningún proveedor de IA conectado",
  noProviderHint: "Conecta uno para que la gente pueda empezar.",
  openProviders: "Abrir proveedores",
  providerHint: {
    key: "Introduce una clave nueva.",
    balance: "Recarga el saldo.",
    account: "Comprueba allí el saldo y los límites de tu cuenta.",
  },
  failedAnswers: "Respuestas fallidas",
  failedAccount:
    "Un proveedor rechaza tu cuenta. Respuestas fallidas: {{count}}",
  failedAccountOf:
    "{{provider}} rechaza tu cuenta. Respuestas fallidas: {{count}}",
  failedProviderUnknown:
    "No quedó registrado qué proveedor fue. Comprueba el saldo de cada uno.",
  failedAgentAccount:
    "Una cuenta de programación no puede usar un modelo. Respuestas fallidas: {{count}}",
  failedNotSaved: "Respuestas que no se pudieron guardar: {{count}}",
  openErrors: "Abrir informes de errores",
  failedError: "Respuestas que terminaron con un error: {{count}}",
  failedRefused:
    "Peticiones rechazadas por las normas de un proveedor: {{count}}",
  failedMostly: "Sobre todo {{models}}.",
  failedLast: "Última vez: {{when}}.",
  moreToDo: "Otros puntos: {{count}}",
  openFailed: "Ver respuestas",
  openModels: "Abrir modelos",
  failures: {
    days: "Los días van de medianoche a medianoche UTC; las horas se muestran en tu zona horaria.",
    title: "Respuestas fallidas",
    description: "Qué respuestas fallaron, cuándo, con qué modelo y por qué.",
    all: "Todas",
    kind: "Qué pasó",
    kindHint: "Mostrar solo las respuestas que fallaron así.",
    at: "Hora",
    model: "Modelo",
    provider: "Proveedor",
    reason: "Motivo",
    total: "Fallidas",
    last: "Última vez",
    byModel: "Por modelo",
    answers: "Las respuestas",
    reasonsList: "Qué falló y por qué",
    next: "Siguiente paso",
    shown: "Se mostró: «{{text}}»",
    advice: {
      agentAccount:
        "Inicia sesión con una cuenta cuya suscripción incluya este modelo.",
      errorLog: "Mira los informes de errores de esta instalación.",
      passed: "Se pasa solo.",
      account: "Revisa el saldo y los límites con el proveedor.",
      otherModel: "Ofrece otro modelo.",
      wait: "Se pasa solo. Si sigue, ofrece otro modelo.",
    },
    notRecorded: "No registrado",
    none: "En este periodo no falló ninguna respuesta.",
    said: "El proveedor escribió: «{{text}}»",
    kinds: {
      account: "Cuenta rechazada",
      error: "Error",
      refused: "Petición rechazada",
    },
    reasons: {
      agentStopped:
        "El agente de programación se detuvo en mitad de la respuesta.",
      planLimit: "La suscripción del agente de programación llegó a su límite.",
      notInPlan:
        "La cuenta del agente de programación no puede usar este modelo.",
      account:
        "El proveedor rechazó tu cuenta, casi siempre por el saldo o un límite.",
      paused: "El proveedor pausó este grupo de modelos para tu cuenta.",
      modelDown: "El proveedor no pudo ejecutar este modelo.",
      busy: "El proveedor estaba saturado.",
      connection: "Se cortó la conexión con el proveedor.",
      empty: "El modelo se detuvo sin escribir nada.",
      outputLimit:
        "El modelo agotó su longitud antes de escribir una respuesta.",
      invalid: "El proveedor rechazó la petición por no ser válida.",
      refused: "El proveedor rechazó la petición según sus propias normas.",
      notSaved: "No se pudo guardar la respuesta en la base de datos.",
      timeout: "El proveedor tardó demasiado en responder.",
      restart: "El servidor se detuvo o se reinició mientras respondía.",
      unknown: "El proveedor no dio ningún motivo.",
    },
  },
};
