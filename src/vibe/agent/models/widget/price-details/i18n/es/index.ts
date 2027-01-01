import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  unit: {
    answer: "Créditos por respuesta",
    picture: "Créditos por imagen",
    clip: "Créditos por pista",
    video: "Créditos por vídeo",
    voice: "Créditos por leer en voz alta",
    sound: "Créditos por transcribir",
  },
  example: {
    chat: "Tu próximo mensaje aquí",
    short: "Una pregunta corta",
    long: "Una respuesta en un chat largo",
    tools: "Una tarea con búsqueda web o archivos",
    fixed: "Cualquier respuesta, corta o larga",
    fixedTools: "Una respuesta con una búsqueda web",
    picture: "Una imagen",
    pictures: "Diez imágenes",
    clip: "Una pista",
    clips: "Cinco pistas",
    seconds: "{{count}} segundos de vídeo",
    message: "Un mensaje corto",
    minuteSpeech: "Un minuto de voz",
    minuteSound: "Un minuto de audio",
    minutesSound: "Diez minutos de audio",
  },
  note: {
    answerCached:
      "Los chats largos cuestan más: el modelo vuelve a leerlo todo en cada respuesta. Lo que ya ha leído cuesta un {{percent}} menos.",
    answer:
      "Los chats largos cuestan más: el modelo vuelve a leerlo todo en cada respuesta.",
    fixed:
      "La longitud da igual. Cada búsqueda web o archivo es un paso más y vuelve a costar lo mismo.",
    picture: "Pagas por imagen. Da igual lo largo que sea tu texto.",
    clip: "Pagas por pista. Da igual lo largo que sea tu texto.",
    video: "Pagas por segundo. Una resolución mayor puede costar más.",
    voice: "Pagas por cada carácter leído en voz alta.",
    sound: "Pagas por segundo de audio.",
    soundVaries:
      "El precio final puede variar un poco: cobramos lo que indica el proveedor.",
    free: "Este modelo es gratis. No gasta créditos.",
    unknown: "No sabemos el precio de este modelo.",
  },
  rates: {
    title: "Por 1 millón de tokens (750.000 palabras)",
    reads: "Leer",
    cached: "Volver a leer",
    stores: "Guardar para volver a leer",
    writes: "Escribir",
    draws: "Dibujar",
    characters: "1000 caracteres",
  },
  unknown: "Precio desconocido",
};
