import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Dar de baja a un suscriptor",
  description:
    "Introduce un correo electrónico para buscar la suscripción. La baja no envía ningún aviso.",
  failed: "No se pudo dar de baja la suscripción.",
  missing:
    "No hay ninguna suscripción con este correo. Comprueba que esté bien escrito y vuelve a intentarlo.",
  complete: "Ha terminado la comprobación de la baja.",
  email: "Correo del suscriptor",
  emailRequired: "Introduce el correo del suscriptor.",
  subscriptionId: "ID de la suscripción",
  dryRun: "Simulación",
  dryRunHelp: "Comprueba qué ocurriría sin modificar la suscripción.",
  wouldRemove: "Se daría de baja",
  removed: "Se dio de baja",
  widget: {
    match: "Suscripción encontrada",
    name: "Nombre",
    removing: "Tramitando la baja…",
    check: "Buscar suscripción",
    checking: "Comprobando la suscripción…",
    confirm: "Cancelar la suscripción",
    cancel: "Volver",
    eligible: "Revisa la dirección antes de darla de baja.",
    alreadyRemoved: "Esta dirección ya está dada de baja",
    confirmAddress: "¿Dar de baja a {{email}} sin enviar una notificación?",
    verifyAgain: "Vuelve a comprobar esta dirección antes de darla de baja.",
  },
};
