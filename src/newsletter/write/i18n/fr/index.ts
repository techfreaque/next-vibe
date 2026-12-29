import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Rédiger une lettre d’information",
  description: "Envoie un essai à l’adresse vérifiée de ton compte.",
  subject: "Objet",
  body: "Message",
  subjectRequired: "Saisis un objet.",
  subjectTooLong: "Ramène l’objet à 180 caractères maximum.",
  bodyRequired: "Écris ton message.",
  bodyTooLong: "Ramène le message à 20 000 caractères maximum.",
  send: "M’envoyer un essai",
  sending: "Envoi de ton essai…",
  complete: "Essai envoyé",
  capturedTitle: "Essai enregistré sur ce serveur",
  captured:
    "L’essai « {{subject}} » pour {{email}} a été enregistré sur ce serveur. Aucun courriel n’est parti.",
  sent: "L’essai « {{subject}} » a été envoyé à {{email}}.",
  next: "Tes abonnés n’ont rien reçu. Vérifie qui recevrait la lettre.",
  recipients: "Voir les destinataires",
  recipient: "Destinataire",
  capturedLabel: "Enregistré sur ce serveur",
  failed: "L’envoi de l’essai a échoué. Réessaie.",
  missingAddress: "Confirme l’adresse de ton compte avant d’envoyer un essai.",
  localOnly:
    "Ton essai reste dans cet environnement de test. Aucun e-mail n’en sortira.",
  draftSaved: "Brouillon enregistré dans cet onglet.",
  testSubject: "Essai : {{subject}}",
};
