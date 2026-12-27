import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Acortar chat",
  description: "Decide qué hacer antes de resumir los mensajes anteriores.",
  fields: {
    threadId: "ID del chat",
    id: "ID del aviso",
    save: "Guardar el estado antes de acortar",
    sent: "Opción enviada",
  },
  notice: {
    title: "Este chat está a punto de acortarse",
    body: "Los mensajes anteriores se sustituirán por un resumen. Puedes guardar antes el estado del trabajo en Cortex.",
    threshold: "Umbral para acortar: {{tokens}} tokens",
    change: "Cambiar umbral",
    save: "Guardar el estado primero",
    shorten: "Acortar ahora",
    saveFailed:
      "No se pudo guardar el estado del trabajo en Cortex. El chat sigue intacto.",
    chooseFailed: "No se pudo enviar tu elección. Inténtalo de nuevo.",
  },
  tags: {
    chat: "Chat",
  },
};
