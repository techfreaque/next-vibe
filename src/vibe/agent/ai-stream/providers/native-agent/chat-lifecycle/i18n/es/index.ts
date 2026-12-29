import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  steerUnknown:
    "Es posible que el agente local haya recibido el mensaje. Revisa el chat antes de volver a enviarlo.",
  steerUnavailable:
    "El agente local no puede recibir el mensaje ahora. Espera a que termine de responder.",
  steerConflict: "Este identificador ya corresponde a otro mensaje.",
  cancelUnknown:
    "Es posible que el agente local haya recibido la solicitud de detenerse. Revisa el chat antes de intentarlo de nuevo.",
  cancelUnavailable:
    "No se pudo contactar con el agente local para detener la respuesta.",
  lost: "Se perdió la conexión con el agente local. Se guardó la parte de la respuesta generada hasta ahora.",
};
