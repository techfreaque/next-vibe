import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  initial: {
    subject: "gracias por suscribirte, estás en buena compañía",
    previewText: "una nota breve del equipo",
    greeting: "Hola,",
    thankYou:
      "Gracias por suscribirte a unbottled.ai. Tu apoyo financia directamente el desarrollo y nos mantiene independientes.",
    valueSummary:
      "Como suscriptor, tienes acceso prioritario a los {{modelCount}} modelos de chat, límites de uso más altos y acceso anticipado a las nuevas funciones.",
    whatIsNext:
      "Te escribiremos de vez en cuando con trucos, novedades destacadas y actualizaciones. Nada excesivo: solo lo que de verdad merece tu tiempo.",
    signature: "El equipo de unbottled.ai",
  },
  followup1: {
    subject: "una función nueva que quizá no has visto",
    previewText: "la lanzamos la semana pasada",
    greeting: "Hola,",
    newFeature:
      "Acabamos de lanzar una función en la que llevábamos tiempo trabajando: el modo de comparación de modelos. Lanza el mismo prompt a varios modelos a la vez y compara las respuestas.",
    howToUse:
      "La encontrarás en el selector de modelo: pulsa «Comparar» en lugar de elegir uno solo. Funciona genial en tareas creativas cuando quieres ver enfoques distintos.",
    encouragement:
      "Sigue explorando. Estás usando una de las pocas plataformas de IA que confía en que tú sabes lo que necesitas.",
    signature: "El equipo de unbottled.ai",
  },
  followup2: {
    subject: "le estás sacando más partido que la mayoría",
    previewText: "un truco rápido para ir más allá",
    greeting: "Hola,",
    milestone:
      "Los suscriptores como tú usan unbottled.ai bastante más que los usuarios gratuitos. Eso nos dice que le estás sacando valor real.",
    insiderTip:
      "Truco avanzado: guarda tus prompts de sistema más usados como preajustes. Ve a Ajustes → Preajustes de prompt y ahorrarás un montón de tiempo en tareas recurrentes.",
    signature: "El equipo de unbottled.ai",
  },
  followup3: {
    subject: "¿qué deberíamos construir ahora?",
    previewText: "de verdad leemos esto",
    greeting: "Hola,",
    roadmap:
      "Estamos planificando el próximo trimestre de desarrollo y queremos saber qué es lo más importante para los suscriptores. ¿Qué función haría que unbottled.ai fuera 10 veces más útil para ti?",
    feedback:
      "Responde a este correo con tu idea. Leemos cada respuesta y decide directamente qué priorizamos.",
    signature: "El equipo de unbottled.ai",
  },
  nurture: {
    subject: "un año sin sermones",
    previewText: "gracias por seguir aquí",
    greeting: "Hola,",
    appreciation:
      "Gracias por seguir con unbottled.ai. Cada suscriptor que se queda nos confirma que estamos construyendo algo que vale la pena.",
    exclusiveContent:
      "Próximamente para suscriptores veteranos: acceso anticipado a nuestra API y una función dedicada de ajuste fino de modelos. Serás el primero en enterarte.",
    signature: "El equipo de unbottled.ai",
  },
  reactivation: {
    subject: "una gran actualización que merece la pena ver",
    previewText: "no hemos parado",
    greeting: "Hola,",
    loyalty:
      "Llevas tiempo con nosotros y queremos asegurarnos de que conoces todo lo que hemos lanzado últimamente.",
    bigUpdate:
      "Grandes novedades: nuevo nivel de modelos sin censura, respuestas 3 veces más rápidas y una interfaz rediseñada que agiliza mucho el flujo de trabajo. Entra para verlo.",
    signature: "El equipo de unbottled.ai",
  },
};
