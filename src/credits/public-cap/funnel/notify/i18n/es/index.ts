import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Emails de capacidad gratis",
  action: "Enviar emails pendientes",
  description:
    "Escribe a los visitantes con sesión iniciada que pidieron un aviso cuando abra la próxima franja horaria de créditos gratis.",
  sent: "Emails enviados",
  skipped: "Omitidos",
  mail: {
    subject: "Vuelven los créditos gratis en {{appName}}",
    preview: "Acaba de abrir la próxima hora de capacidad gratis.",
    greeting: "Hola, {{name}}:",
    body: "Acaba de abrir la próxima hora de capacidad gratis en {{appName}}. Tus chats siguen donde los dejaste.",
    button: "Volver al chat",
    plan: "¿No quieres esperar más? Un plan se salta todos los límites gratis: {{planPrice}} al mes por {{planCredits}} créditos.",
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
