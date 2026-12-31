import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
  models: "Modelos en el catálogo",
  providers: "Proveedores de modelos",
  skills: "Habilidades de la comunidad publicadas",
  conversations: "Conversaciones nuevas",
  reported: "Habilidades denunciadas",
  clear: "No hay habilidades denunciadas.",
  unavailable: "Estado de moderación no disponible.",
  failed: "No se ha podido cargar la actividad de IA.",
  moderation: "Moderación",
  reportedTotal: "Habilidades denunciadas: {{count}}",
  reviewSkills: "Revisar habilidades denunciadas",
  reviewChats: "Abrir moderación de chats",
  conversationActivity: "Actividad de conversaciones",
  needsYou: "Pendiente",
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
    "Respuestas interrumpidas porque un proveedor rechaza tu cuenta: {{count}}",
  failedError: "Respuestas que terminaron con un error: {{count}}",
  failedErrorHint:
    "El registro de errores muestra el motivo. Si sigue pasando, ofrece otro modelo.",
  otherModels: "Otros modelos",
  openErrorLog: "Abrir registro de errores",
  failedRefused:
    "Peticiones rechazadas por las normas de un proveedor: {{count}}",
  failedRefusedHint: "Ofrece otro modelo para ellas.",
  openModels: "Abrir modelos",
};
