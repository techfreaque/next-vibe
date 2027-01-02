import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  companyAudience:
    "Voici les personnes qui ont accepté de recevoir les lettres d’information de ton entreprise.",
  companyReaders: "Tous les abonnés",
  senderMissing:
    "Ajoute l’adresse de ton entreprise dans sa fiche pour l’afficher comme expéditrice.",
  companySendUnavailable:
    "L’envoi depuis ton entreprise est indisponible pour le moment. Tu peux prévisualiser le message et vérifier les destinataires.",
  title: "Rédiger une lettre d’information",
  description: "Envoie un essai à l’adresse vérifiée de ton compte.",
  subject: "Objet",
  body: "Message",
  subjectRequired: "Saisis un objet.",
  subjectTooLong: "Ramène l’objet à 180 caractères maximum.",
  bodyRequired: "Écris ton message.",
  bodyTooLong: "Ramène le message à 60 000 caractères maximum.",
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
  saveFailed:
    "Ce brouillon n’a pas pu être enregistré dans cet onglet. Copie l’objet et le message avant de recharger la page.",
  testSubject: "Essai : {{subject}}",
  previewTitle: "Aperçu de l’e-mail",
  previewAction: "Voir l’e-mail",
  previewAhead:
    "Écrivez votre message pour voir ici à quoi ressemblera l’e-mail.",
  editDraft: "Modifier le brouillon",
  from: "De {{sender}}",
  chooseRecipients: "Choisir les destinataires",
  recipientsAhead:
    "Ouvrez d’abord l’aperçu, puis choisissez qui recevra l’e-mail.",
  counting: "Comptage des destinataires…",
  countZero: "Aucun destinataire sélectionné.",
  countOne: "1 destinataire sélectionné.",
  countMany: "{{count}} destinataires sélectionnés.",
  nothingSent: "Aucun e-mail n’a été envoyé aux abonnés.",
  testOptions: "Plus : s’envoyer un essai",
  localTestOptions: "Essai sur cet appareil",
  localTestAction: "Enregistrer l’essai sur cet appareil",
  sendTitle: "Envoyer la lettre",
  sendUnavailable:
    "Les envois aux abonnés sont désactivés dans cet environnement de test.",
  sendNext:
    "Vérifiez une dernière fois l’objet et le nombre de destinataires avant l’envoi.",
  reviewSend: "Vérifier avant l’envoi",
  reviewTitle: "Vérification avant l’envoi",
  backToRecipients: "Revenir aux destinataires",
  confirmTitle: "Envoyer cette lettre ?",
  confirm:
    "Mettre « {{subject}} » en file d’attente pour {{count}} personnes ?",
  confirmOne: "Mettre « {{subject}} » en file d’attente pour 1 personne ?",
  cancel: "Annuler",
  confirmButton: "Confirmer la mise en file d’attente",
  audienceChanged:
    "Le nombre de destinataires a changé. Vérifiez la sélection avant l’envoi.",
  queueFailed: "Impossible de mettre la lettre en file d’attente. Réessayez.",
  queuedTitle: "Lettre en attente d’envoi",
  queued:
    "« {{subject}} » a été mise en file d’attente pour {{count}} destinataires.",
  queue: "Voir les e-mails en attente",
  tryAgain: "Réessayer",
  individual: "Choisir des adresses une par une",
  noAddresses: "Aucune adresse ne correspond à la recherche.",
  previous: "Adresses précédentes",
  nextPage: "Adresses suivantes",
  sharedAudience:
    "Il s’agit des abonnés de la plateforme. Pour joindre des clients précis, sélectionnez leurs adresses une par une.",
  everyone: "Tous les abonnés de la plateforme",
  bodyHint:
    "Sépare les paragraphes par une ligne vide. **gras**, > citation, [lien](https://…). Un lien en gras seul sur sa ligne devient un bouton. Commence par « Preview: … » pour choisir la ligne visible dans la boîte de réception. Pour plusieurs textes, mets au-dessus de chacun un titre comme « === fr active === » : la langue, puis active, churned ou never. Chaque langue demande un texte pour tous (« === fr === ») ou les trois.",
  testTo: "Envoyer l’essai à",
  testToHint: "Une autre adresse pour l’essai, sans suivi des liens.",
  textIncomplete:
    "Il manque des textes. Chaque langue demande un texte pour tous, ou un texte chacun pour active, churned et never.",
  linkModelUnknown:
    "Le texte renvoie vers un modèle qui n’existe pas : {{model}}.",
  version: "Texte affiché",
  groups: {
    active: "Abonnement en cours",
    churned: "Ont eu un abonnement",
    never: "Jamais abonnés",
  },
};
