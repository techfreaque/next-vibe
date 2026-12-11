import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Aviso de pago disputado",
    description:
      "Se envía una vez cuando el banco de la tarjeta disputa o marca un pago y el dinero se devuelve: créditos retirados, plan terminado",
    category: "Pagos",
    preview: {
      privateName: {
        label: "Nombre",
        description: "Nombre del cliente",
      },
      planEnded: {
        label: "Plan terminado",
        description: "Si el correo dice que el plan ha terminado",
      },
    },
  },

  email: {
    subject: "Tu pago a {{appName}} ha vuelto a tu tarjeta",
    previewText:
      "El banco de tu tarjeta disputó un pago. El dinero ha vuelto y los créditos de ese pago se han retirado.",
    headline: "Tu pago ha vuelto a tu tarjeta",
    greeting: "Hola {{privateName}}:",
    returned:
      "El banco de tu tarjeta abrió una disputa sobre un pago a {{appName}}, así que el dinero ha vuelto a tu tarjeta.",
    creditsRemoved: "Hemos retirado de tu cuenta los créditos de este pago.",
    planEnded: "Tu plan también ha terminado.",
    notYou: "Si no hiciste tú este pago, no tienes que hacer nada más.",
    wasYou:
      "Si fuiste tú, puedes volver a elegir un plan cuando quieras con la misma cuenta.",
    cta: "Ver planes",
    help: "¿Dudas? Responde a este correo.",
    signoff: "El equipo de {{appName}}",
  },
};
