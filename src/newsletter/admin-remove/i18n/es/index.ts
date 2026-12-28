import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Dar de baja del boletín",
  description: "Da de baja una dirección del boletín sin enviarle un aviso.",
  failed: "No se pudo dar de baja la suscripción.",
  missing: "No se encontró la suscripción.",
  complete: "Ha terminado la comprobación de la baja.",
  email: "Correo del suscriptor",
  emailRequired: "Introduce el correo del suscriptor.",
  subscriptionId: "ID de la suscripción",
  dryRun: "Simulación",
  dryRunHelp: "Comprueba qué ocurriría sin modificar la suscripción.",
  wouldRemove: "Se daría de baja",
  removed: "Se dio de baja",
  widget: {
    check: "Comprobar la suscripción",
    checking: "Comprobando la suscripción…",
    confirm: "Cancelar la suscripción",
    cancel: "Volver",
    eligible: "Puedes dar de baja esta dirección",
    alreadyRemoved: "Esta dirección ya está dada de baja",
    confirmAddress: "¿Dar de baja a {{email}} sin enviar una notificación?",
    verifyAgain: "Vuelve a comprobar esta dirección antes de darla de baja.",
  },
};
