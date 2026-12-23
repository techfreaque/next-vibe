import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Emails de capacidad gratis",
  action: "Enviar emails pendientes",
  description:
    "Escribe a los visitantes con sesión iniciada que pidieron un aviso cuando abra la próxima franja horaria de créditos gratis.",
  sent: "Emails enviados",
  skipped: "Omitidos",
  mail: {
    subject: "Ya puedes chatear gratis en {{appName}}",
    preview: "Tus chats siguen donde los dejaste.",
    greeting: "Hola, {{name}}:",
    body: "El uso gratuito de {{appName}} vuelve a estar disponible. Puedes seguir tu chat donde lo dejaste.",
    button: "Seguir chateando gratis",
    plan: "¿Prefieres decidir tú cuándo chatear, en lugar de esperar a la próxima apertura gratuita? Con una suscripción de {{planPrice}} al mes tienes {{planCredits}} créditos y chateas sin depender de las esperas del uso gratuito. Sigues gastando créditos; cuántos depende del modelo.",
    planLink: "Ver suscripciones",
    footer: "Recibes este email una sola vez porque lo pediste en el chat.",
  },
  success: {
    title: "Emails enviados",
    description: "Salieron todos los avisos pendientes.",
  },
  errors: {
    failed: {
      title: "Error al enviar",
      description: "Revisa los logs del servidor para ver la causa.",
    },
  },
};
