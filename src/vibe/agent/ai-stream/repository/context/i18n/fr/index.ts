import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  switchModel:
    "Votre message, avec la place pour la réponse, demande environ {{needed}} tokens. {{model}} en lit {{window}} au maximum : il n'a donc pas été envoyé et rien ne vous a été facturé. {{models}} peut le lire en entier : changez de modèle et renvoyez-le, ou raccourcissez le message.",
  splitText:
    "Ce message fait environ {{needed}} tokens. Le plus grand modèle auquel vous avez accès en lit {{maxWindow}} : il n'a donc pas été envoyé et rien ne vous a été facturé. Découpez le texte en plusieurs parties et envoyez-les l'une après l'autre.",
  removeAttachment:
    "Ce message et ses pièces jointes font environ {{needed}} tokens. Le plus grand modèle auquel vous avez accès en lit {{maxWindow}} : rien n'a donc été envoyé ni facturé. Retirez la pièce jointe ou n'envoyez que le passage utile.",
};
