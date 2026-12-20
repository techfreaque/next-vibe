import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  initial: {
    subject: "hemos visto que te fuiste",
    previewText: "sin rencores, solo queríamos preguntar",
    greeting: "Hola,",
    noticed:
      "Hemos visto que tu suscripción ha terminado. Nada de ventas agresivas: solo queríamos escribirte una vez para saber si podríamos haber hecho algo mejor.",
    whatChanged:
      "Si te fuiste por algún motivo concreto, nos encantaría saberlo de verdad. Responde a este correo.",
    noHardFeelings:
      "Si simplemente no era lo que buscabas, no pasa nada. Solo enviaremos un par de mensajes más y luego te dejaremos tranquilo.",
    signature: "El equipo de unbottled.ai",
  },
  followup1: {
    subject: "esto es lo que ha cambiado desde que te fuiste",
    previewText: "un par de cosas que merece la pena saber",
    greeting: "Hola,",
    improvements:
      "Desde que cancelaste hemos lanzado varias mejoras importantes que quizá resuelvan lo que no te terminaba de convencer.",
    specificChange:
      "Las respuestas ahora son tres veces más rápidas. Hemos añadido nuevos modelos y reconstruido la interfaz a partir de los comentarios de los suscriptores.",
    openDoor:
      "Si algo de esto te interesa, tienes 14 días de prueba gratuita para antiguos suscriptores. Sin ataduras.",
    signature: "El equipo de unbottled.ai",
  },
  followup2: {
    subject: "oferta de bienvenida para tu vuelta",
    previewText: "30 % de descuento en tu primer mes de vuelta",
    greeting: "Hola,",
    specialOffer:
      "Queremos ponértelo fácil para volver y probar lo que hemos construido. Durante los próximos 7 días te ofrecemos un 30 % de descuento en tu primer mes como suscriptor que regresa.",
    offerDetails:
      "Usa el código COMEBACK30 al pagar. Sin compromiso: cancela cuando quieras, igual que antes.",
    signature: "El equipo de unbottled.ai",
  },
  followup3: {
    subject: "último mensaje nuestro",
    previewText: "después de este te dejamos tranquilo",
    greeting: "Hola,",
    lastAttempt:
      "Este es el último correo que te enviaremos para invitarte a volver a unbottled.ai. No queremos resultar pesados.",
    honesty:
      "Si algún día vuelves a querer acceso a una IA sin censura para crear contenido, investigar, escribir ficción o lo que necesites, aquí estaremos. La oferta de abajo sigue siempre disponible.",
    signature: "El equipo de unbottled.ai",
  },
  nurture: {
    subject: "gran actualización de unbottled.ai",
    previewText: "hemos recorrido un buen trecho",
    greeting: "Hola,",
    majorUpdate:
      "Hace tiempo que no eres suscriptor. Hemos hecho mejoras importantes: nuevos modelos, más velocidad, interfaz rediseñada y acceso a la API para usuarios avanzados.",
    gentleInvite:
      "Si andas buscando una IA capaz y sin restricciones, nos encantaría tenerte de vuelta. La prueba gratuita sigue disponible.",
    signature: "El equipo de unbottled.ai",
  },
  reactivation: {
    subject: "seguimos aquí si nos necesitas",
    previewText: "una última nota",
    greeting: "Hola,",
    longTime:
      "Ha pasado mucho tiempo desde que estuviste suscrito a unbottled.ai. Seguimos construyendo lo mismo: una plataforma de IA que respeta tu inteligencia y tu tiempo.",
    finalOffer:
      "Si alguna vez decides que vuelves a querer acceso a una IA sin restricciones, aquí estaremos. Sin presión y sin más correos después de este.",
    signature: "El equipo de unbottled.ai",
  },
};
