import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  switchModel:
    "Tu mensaje, con espacio para la respuesta, necesita unos {{needed}} tokens. {{model}} lee como máximo {{window}}, así que no se envió y no se te cobró nada. {{models}} puede leerlo entero: cambia de modelo y vuelve a enviarlo, o acorta el mensaje.",
  splitText:
    "Este mensaje ocupa unos {{needed}} tokens. El modelo más grande que puedes usar lee {{maxWindow}}, así que no se envió y no se te cobró nada. Divide el texto en partes más pequeñas y envíalas de una en una.",
  removeAttachment:
    "El mensaje y sus adjuntos suman unos {{needed}} tokens. El modelo más grande que puedes usar lee {{maxWindow}}, así que no se envió nada y no se te cobró nada. Quita el adjunto o envía solo la parte que necesitas.",
  switchModelFile:
    "Solo {{file}} ocupa unos {{fileTokens}} tokens ({{fileChars}} caracteres). {{model}} lee como máximo {{window}}, así que tu mensaje no se envió y no se te cobró nada. {{models}} puede leerlo entero: cambia a uno de ellos y vuelve a enviarlo, o adjunta solo la parte que necesitas.",
  removeAttachmentFile:
    "Solo {{file}} ocupa unos {{fileTokens}} tokens ({{fileChars}} caracteres). El modelo más grande que puedes usar lee {{maxWindow}}, así que tu mensaje no se envió y no se te cobró nada. Adjunta solo la parte que necesitas, por ejemplo un capítulo, una hoja o un rango de filas.",
};
